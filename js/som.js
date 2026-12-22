// Efeitos sonoros sintetizados. Só liga depois do primeiro toque.
let c = null, vol = null; export const som = { mudo: false };
export function ligar() { try { c ??= new (window.AudioContext || window.webkitAudioContext)(); if (!vol) { vol = c.createGain(); vol.gain.value = .25; vol.connect(c.destination); } if (c.state === 'suspended') c.resume(); } catch { c = null; } }
function nota(f, t = 0, d = .12, tipo = 'square', v = .5, f2 = f) { if (!c || som.mudo) return; const o = c.createOscillator(), g = c.createGain(), T = c.currentTime + t; o.type = tipo; o.frequency.setValueAtTime(f, T); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), T + d); g.gain.setValueAtTime(v, T); g.gain.exponentialRampToValueAtTime(.001, T + d); o.connect(g).connect(vol); o.start(T); o.stop(T + d + .02); }
function chiado(d = .15, v = .6, f = 900) { if (!c || som.mudo) return; const n = c.sampleRate * d, b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = c.createBufferSource(), k = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; k.type = 'lowpass'; k.frequency.value = f; g.gain.value = v; s.connect(k).connect(g).connect(vol); s.start(); }
export const toca = {
  sino: () => [880, 1175, 1568].forEach((f, i) => nota(f, i * .12, .3, 'triangle', .8)),
  senha: () => { nota(600, 0, .07); nota(900, .08, .1); },
  pega: () => { nota(420, 0, .08, 'square', .5, 700); nota(760, .08, .12, 'square', .5); },
  rouba: () => { chiado(.12, .5, 3000); nota(300, 0, .16, 'sawtooth', .4, 1100); },
  chute: () => chiado(.09, .35, 1600),
  pancada: () => { chiado(.18, 1, 700); nota(160, 0, .2, 'square', .7, 50); },
  dinheiro: () => [784, 988, 1175, 1568].forEach((f, i) => nota(f, i * .07, .16, 'square', .45)),
  ruim: () => { nota(330, 0, .18, 'sawtooth', .45, 260); nota(220, .18, .32, 'sawtooth', .45, 120); },
  turbo: () => { chiado(.45, .7, 2400); nota(180, 0, .4, 'sawtooth', .35, 760); },
  pulo: () => nota(260, 0, .16, 'triangle', .6, 620),
  pousa: () => chiado(.07, .4, 500),
  pizza: n => nota(420 + Math.min(n, 20) * 38, 0, .06, 'square', .3),
  sirene: () => [0, .3, .6].forEach(t => { nota(700, t, .15, 'square', .4, 980); nota(980, t + .15, .15, 'square', .4, 700); }),
  festa: () => [523, 659, 784, 659, 784, 1047].forEach((f, i) => nota(f, i * .11, .16, 'square', .5)),
  puxa: () => nota(640, 0, .05, 'triangle', .5, 900),
  clique: () => nota(500, 0, .05, 'square', .3),
};
