// Détection de hauteur (YIN) — partagé navigateur / tests Node
(function (g) {
  function yin(buf, sr, fmin, fmax, thr) {
    thr = thr || 0.12;
    const tauMin = Math.max(2, Math.floor(sr / fmax));
    const tauMax = Math.min(Math.floor(sr / fmin), buf.length >> 1);
    const W = buf.length - tauMax;
    const d = new Float32Array(tauMax + 2);
    for (let tau = 1; tau <= tauMax + 1; tau++) {
      let s = 0;
      for (let i = 0; i < W; i++) { const x = buf[i] - buf[i + tau]; s += x * x; }
      d[tau] = s;
    }
    let run = 0; d[0] = 1;
    for (let tau = 1; tau <= tauMax + 1; tau++) { run += d[tau]; d[tau] = run ? d[tau] * tau / run : 1; }
    let tau = -1;
    for (let t = tauMin; t <= tauMax; t++) {
      if (d[t] < thr) { while (t + 1 <= tauMax && d[t + 1] < d[t]) t++; tau = t; break; }
    }
    if (tau < 0) {
      let m = Infinity, mi = -1;
      for (let t = tauMin; t <= tauMax; t++) if (d[t] < m) { m = d[t]; mi = t; }
      if (m > 0.3) return null;
      tau = mi;
    }
    let b = tau;
    const a = d[tau - 1], c = d[tau + 1], v = d[tau], den = a + c - 2 * v;
    if (den > 0) b = tau + (a - c) / (2 * den);
    return { f: sr / b, conf: 1 - v };
  }
  function rms(buf) { let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i]; return Math.sqrt(s / buf.length); }
  // Corde pincée Karplus-Strong : période réelle = L + 0,5 échantillon (recaler par playbackRate)
  function ks(P, len) {
    const L = Math.max(2, Math.floor(P - 0.5)), line = new Float32Array(L), out = new Float32Array(len);
    for (let k = 0; k < L; k++) line[k] = Math.random() * 2 - 1;
    let prev = 0;
    for (let k = 0; k < len; k++) {
      const j = k % L, y = line[j];
      line[j] = 0.997 * 0.5 * (y + prev); prev = y;
      out[k] = y * 0.6;
    }
    return out;
  }
  g.DSP = { yin, rms, ks };
  if (typeof module !== 'undefined') module.exports = g.DSP;
})(typeof window !== 'undefined' ? window : globalThis);
