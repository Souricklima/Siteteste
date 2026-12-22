// Efeitos sonoros sintetizados. Só liga depois do primeiro toque.
let c = null, vol = null; export const som = { mudo: false };
export function ligar() { try { c ??= new (window.AudioContext || window.webkitAudioContext)(); if (!vol) { vol = c.createGain(); vol.gain.value = .25; vol.connect(c.destination); } if (c.state === 'suspended') c.resume(); } catch { c = null; } }
function nota(f, t = 0, d = .12, tipo = 'square', v = .5, f2 = f) { if (!c || som.mudo) return; const o = c.createOscillator(), g = c.createGain(), T = c.currentTime + t; o.type = tipo; o.frequency.setValueAtTime(f, T); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), T + d); g.gain.setValueAtTime(v, T); g.gain.exponentialRampToValueAtTime(.001, T + d); o.connect(g).connect(vol); o.start(T); o.stop(T + d + .02); }
function chiado(d = .15, v = .6, f = 900) { if (!c || som.mudo) return; const n = c.sampleRate * d, b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = c.createBufferSource(), k = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; k.type = 'lowpass'; k.frequency.value = f; g.gain.value = v; s.connect(k).connect(g).connect(vol); s.start(); }
// Hora da Pizza: galope de circo em laço. Chamar a cada quadro enquanto a festa rola; parou de chamar, a música para.
const MEL = [84, 0, 83, 0, 82, 83, 82, 81, 80, 0, 79, 0, 78, 0, 79, 0, 76, 0, 75, 0, 74, 75, 74, 73, 72, 0, 71, 0, 70, 0, 71, 0, 72, 0, 71, 72, 74, 0, 73, 74, 76, 0, 75, 76, 79, 0, 78, 79, 81, 0, 79, 0, 77, 0, 74, 0, 72, 0, 79, 0, 72, 0, 0, 0];
const ACO = [[48, 64, 55, 67], [48, 64, 55, 67], [48, 64, 55, 67], [43, 62, 50, 65], [43, 62, 50, 65], [48, 64, 55, 67], [41, 65, 43, 65], [48, 64, 43, 67]], hz = m => 440 * 2 ** ((m - 69) / 12);
let prox = 0, passo = 0;
export function circo(rapido) {
  if (!c || som.mudo || c.state !== 'running') { prox = 0; return; }
  if (prox < c.currentTime) { if (c.currentTime - prox > .6) passo = 0; prox = c.currentTime + .05; }
  while (prox < c.currentTime + .2) {
    const t = prox - c.currentTime, d = rapido ? .082 : .104, sobe = passo % 128 >= 64 ? 5 : 0, i = passo % 64, m = MEL[i], a = ACO[i >> 3];
    if (m) { nota(hz(m + sobe), t, d * 1.5, 'square', .16); nota(hz(m + sobe - 12), t, d * 1.5, 'triangle', .3); }
    if (i % 2 === 0) { const k = (i % 8) / 2; if (k % 2) { nota(hz(a[1] + sobe), t, .07, 'triangle', .28); nota(hz(a[3] + sobe), t, .07, 'triangle', .28); } else nota(hz(a[k] + sobe), t, .13, 'triangle', .6); }
    prox += d; passo++;
  }
}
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
  carga: n => nota(500 + n * 180, 0, .09, 'square', .35, 700 + n * 260),
  impulso: n => { chiado(.2 + n * .1, .5, 2600); nota(240 + n * 60, 0, .22 + n * .08, 'sawtooth', .3, 700 + n * 200); },
  pulo: () => nota(260, 0, .16, 'triangle', .6, 620),
  pousa: () => chiado(.07, .4, 500),
  pizza: n => nota(420 + Math.min(n, 20) * 38, 0, .06, 'square', .3),
  sirene: () => [0, .3, .6].forEach(t => { nota(700, t, .15, 'square', .4, 980); nota(980, t + .15, .15, 'square', .4, 700); }),
  festa: () => [523, 659, 784, 659, 784, 1047].forEach((f, i) => nota(f, i * .11, .16, 'square', .5)),
  puxa: () => nota(640, 0, .05, 'triangle', .5, 900),
  clique: () => nota(500, 0, .05, 'square', .3),
};
