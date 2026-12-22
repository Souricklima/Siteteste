// Fotos dos clientes, desenhadas em canvas: cabeça de cilindro, como os personagens.
const cache = new Map();
export function retrato(foto, T = 128) {
  if (cache.has(foto)) return cache.get(foto);
  const c = document.createElement('canvas'); c.width = c.height = T; const g = c.getContext('2d'); g.scale(T / 100, T / 100);
  const f = foto, cor = (k, fn, risca) => { g.fillStyle = k; g.beginPath(); fn(); g.fill(); if (risca) { g.strokeStyle = '#1d1626'; g.lineWidth = 3; g.stroke(); } }, ret = (k, x, y, w, h, r = 0) => cor(k, () => g.roundRect(x, y, w, h, r), w < 100 && w > 25 && h > 9), bola = (k, x, y, r) => cor(k, () => g.arc(x, y, r, 0, 7), r > 10);
  ret(f.fundo, 0, 0, 100, 100);
  if (f.corte === 'longo') ret(f.cabelo, 23, 18, 54, 62, 18);
  if (f.corte === 'cacheado') for (const [x, y] of [[28, 30], [38, 20], [50, 16], [62, 20], [72, 30], [24, 42], [76, 42], [26, 54], [74, 54]]) bola(f.cabelo, x, y, 12);
  if (f.corte === 'coque') bola(f.cabelo, 50, 14, 11);
  ret(f.roupa, 18, 78, 64, 30, 14); ret(f.pele, 42, 66, 16, 18, 4); g.globalAlpha = .18; ret('#000', 42, 70, 16, 6); g.globalAlpha = 1;
  ret(f.pele, 30, 22, 40, 50, 14);
  if (['curto', 'coque', 'longo', 'cacheado'].includes(f.corte)) ret(f.cabelo, 29, 19, 42, 14, [12, 12, 3, 3]);
  if (f.corte === 'lateral') { ret(f.cabelo, 29, 18, 42, 12, [12, 12, 0, 8]); ret(f.cabelo, 27, 24, 7, 20, 3); }
  if (f.corte === 'bone') { ret('#2c8a50', 28, 16, 44, 16, [14, 14, 0, 0]); ret('#1d6b3a', 28, 29, 54, 5, 3); }
  if (f.corte === 'moicano') ret(f.cabelo, 44, 5, 12, 26, 4);
  if (f.corte === 'lenco') { ret('#e5352b', 27, 15, 46, 20, [16, 16, 4, 4]); for (const x of [36, 48, 60]) bola('#fff', x, 24, 2.4); ret(f.cabelo, 30, 33, 40, 5, 2); }
  for (const x of [41, 59]) { cor('#fff', () => g.ellipse(x, 45, 6.5, 7.5, 0, 0, 7), true); bola('#1d1626', x + (x < 50 ? 1 : -1), 46, 3.6); bola('#fff', x + 1.5, 44, 1.3); }
  g.strokeStyle = '#231a18'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.arc(50, 56, 6, .25, Math.PI - .25); g.stroke();
  if (f.extra === 'barba') { ret(f.cabelo, 30, 54, 40, 19, [4, 4, 14, 14]); ret(f.pele, 43, 57, 14, 5, 2.5); }
  if (f.extra === 'bigode') ret(f.cabelo, 39, 51, 22, 6, 3);
  if (f.extra === 'oculos') { g.lineWidth = 2.6; for (const x of [41, 59]) { g.beginPath(); g.arc(x, 45, 7.5, 0, 7); g.stroke(); } }
  if (f.extra === 'escuro') { ret('#15131c', 32, 40, 16, 10, 3); ret('#15131c', 52, 40, 16, 10, 3); ret('#15131c', 46, 42, 8, 3); }
  if (f.extra === 'brinco') { bola('#ffc93c', 29, 56, 3.2); bola('#ffc93c', 71, 56, 3.2); }
  if (f.extra === 'gravata') { ret('#fff', 40, 78, 20, 24); cor('#d8392b', () => { g.moveTo(50, 80); g.lineTo(55, 100); g.lineTo(45, 100); }); }
  c.url = c.toDataURL(); cache.set(foto, c); return c;
}
