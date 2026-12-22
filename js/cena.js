// Desenha o estado do jogo com three.js. Não altera nenhuma regra.
import * as THREE from '../vendor/three.module.min.js';
import { METADE, QUADRA, RUA, N, BECO, LOTE, RAIO_VISTA, RAIO_SEGURO, ruaPos, quadraPos } from './mundo.js';
import { retrato } from './retratos.js';
import { toon, TRACO, TRACO_FINO, BOX, CIL, BOLA, CONE4, TELHA4, PRISMA, JANELAS, Lote3D, tom } from './estilo.js';
import { fazBoneco, fazBike as bike3D } from './bonecos.js';
import { VEICULOS, CFG } from './regras.js';

const { sin, cos, PI, max, min, hypot, atan2 } = Math;
const texto = (txt, { cor = '#fff', fundo = null, w = 512, h = 128, fonte = '64px "Lilita One", sans-serif' } = {}) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  if (fundo) { g.fillStyle = fundo; g.fillRect(0, 0, w, h); }
  g.font = fonte; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = cor;
  if (!fundo) { g.lineWidth = 12; g.lineJoin = 'round'; g.strokeStyle = 'rgba(30,20,40,.85)'; g.strokeText(txt, w / 2, h / 2); }
  g.fillText(txt, w / 2, h / 2 + 3); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};

export function criarCena(canvas, J) {
  const M = J.mundo, R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  let escala = min(devicePixelRatio || 1, 2); R.setPixelRatio(escala);
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(62, 1, 0.1, 420);
  S.fog = new THREE.Fog(0xffd9a8, 90, 300);
  const hemi = new THREE.HemisphereLight(0xcfe8ff, 0xc78a5a, 1.7); S.add(hemi);
  const sol = new THREE.DirectionalLight(0xffe2b0, 2.6); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 160 }); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.1;
  S.add(sol, sol.target); const DIR = new THREE.Vector3(38, 52, 24);

  // céu de fim de tarde
  { const g = new THREE.SphereGeometry(380, 20, 12), p = g.attributes.position, c = []; const a = new THREE.Color(0xffd9a8), b = new THREE.Color(0xff9e7a), d = new THREE.Color(0x4aa3d8);
    for (let i = 0; i < p.count; i++) { const h = p.getY(i) / 380, k = new THREE.Color(); if (h < .12) k.copy(a); else if (h < .3) k.lerpColors(a, b, (h - .12) / .18 * .5); else k.lerpColors(b, d, min(1, (h - .3) / .35 + .35)); c.push(k.r, k.g, k.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const ceu = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); ceu.renderOrder = -1; ceu.name = 'ceu'; S.add(ceu); S.userData.ceu = ceu; }

  const mat = toon({ vertexColors: true });
  const chao = new Lote3D(), qd = []; for (let i = 0; i < N * N; i++) qd.push(new Lote3D());
  const doLote = (x, z) => qd[max(0, min(N - 1, Math.floor((x + METADE - RUA / 2) / (QUADRA + RUA)))) * N + max(0, min(N - 1, Math.floor((z + METADE - RUA / 2) / (QUADRA + RUA))))];

  // ---- ruas ----
  chao.caixa(0, -1.02, 0, METADE * 2 + 6, 1, METADE * 2 + 6, 0x5b5566);
  for (let i = 0; i <= N; i++) for (let b = 0; b < N; b++) for (let k = -3; k <= 3; k++) { chao.caixa(ruaPos(i), -.02, quadraPos(b) + k * 6, .22, .03, 2.6, 0xf6e6c4); chao.caixa(quadraPos(b) + k * 6, -.02, ruaPos(i), 2.6, .03, .22, 0xf6e6c4); }
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) for (const s of [-1, 1]) for (let k = -2; k <= 2; k++) {
    if (Math.abs(ruaPos(i) + s * 7.4) < METADE - 3) chao.caixa(ruaPos(i) + s * 7.4, -.02, ruaPos(j) + k * 2, 2, .03, .9, 0xf2ead9);
    if (Math.abs(ruaPos(j) + s * 7.4) < METADE - 3) chao.caixa(ruaPos(i) + k * 2, -.02, ruaPos(j) + s * 7.4, .9, .03, 2, 0xf2ead9);
  }
  // borda do bairro: muro verde e prédios ao longe
  for (const s of [-1, 1]) { chao.caixa(s * (METADE + 1.5), 0, 0, 3, 2.4, METADE * 2 + 6, 0x5f9e4a); chao.caixa(0, 0, s * (METADE + 1.5), METADE * 2 + 6, 2.4, 3, 0x5f9e4a); }
  chao.caixa(0, -1.6, 0, 1100, 1, 1100, 0x9bbf62);
  { let k = 7; const r = () => (k = (k * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) { const a = i / 90 * PI * 2, d = (METADE + 22 + r() * 50) / max(Math.abs(cos(a)), Math.abs(sin(a))), w = 10 + r() * 14, h = 10 + r() * 34; chao.caixa(cos(a) * d, 0, sin(a) * d, w, h, w, [0xe8a888, 0xd99a86, 0xf0c09a, 0xc99aa0][i % 4], a); } }

  // ---- quarteirões ----
  for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) {
    const x = quadraPos(a), z = quadraPos(b), L = qd[a * N + b], praca = M.praca.x === x && M.praca.z === z, campo = M.campo.x === x && M.campo.z === z, mansao = M.mansao.x === x && M.mansao.z === z;
    L.caixa(x, -.1, z, QUADRA + .5, .12, QUADRA + .5, 0xd9cdb8);
    if (mansao) {
      L.caixa(x, -.05, z, QUADRA - 1, .1, QUADRA - 1, 0x6fb552); L.caixa(x, -.04, z, 6.4, .12, QUADRA, 0xf2e2c0); L.cil(x, 0, z, 6, .1, 0xf2e2c0); L.caixa(x + 5, -.04, z, 8, .12, 5, 0xf2e2c0);
      const c = M.mansao.corpo, w = c.x1 - c.x0, d = c.z1 - c.z0, mx = (c.x0 + c.x1) / 2; L.caixa(mx, 0, z, w, 9, d, 0xfdf6e4); L.caixa(mx, 9, z, w + 1.4, .8, d + 1.4, 0xffc93c); L.põe(CONE4, mx, 11.6, z, w * .62, 3.6, d * .6, 0x7a3fd0);
      for (let k = -2; k <= 2; k++) { L.cil(c.x0 - .7, 0, z + k * 4.6, .45, 8.9, 0xffffff); for (const y of [1.6, 5.4]) if (k || y > 2) L.caixa(c.x0, y, z + k * 4.6 + (k ? 0 : 0), .3, 2, 1.8, 0x3d5168); } L.caixa(c.x0, 0, z, .4, 3.6, 2.6, 0x7a3fd0);
      L.cil(x - 11, 0, z, 3, .9, 0xe9d6b0); L.cil(x - 11, .1, z, 2.6, .85, 0x4fb7dc); L.cil(x - 11, 0, z, .45, 3, 0xe9d6b0); L.põe(BOLA, x - 11, 3.4, z, .7, .7, .7, 0xffc93c);
      for (const s of [-1, 1]) for (const t of [-1, 1]) { L.caixa(x + t * 4.1, 0, z + s * 19, 1.1, 4.2, 1.1, 0xffc93c); L.põe(BOLA, x + t * 4.1, 4.8, z + s * 19, .6, .6, .6, 0xfdf6e4); }
    } else if (praca || campo) {
      L.caixa(x, -.05, z, QUADRA - 4, .1, QUADRA - 4, campo ? 0x6fb552 : 0x86bf5e);
      if (praca) { L.caixa(x, -.04, z, 5, .1, QUADRA, 0xe9d6b0); L.caixa(x, -.04, z, QUADRA, .1, 5, 0xe9d6b0); L.cil(x + 9, 0, z + 9, 3.4, .8, 0xd9cdb8); L.cil(x + 9, .1, z + 9, 3, .75, 0x4fb7dc); L.cil(x + 9, 0, z + 9, .5, 2.6, 0xe9d6b0); }
      else for (const s of [-1, 1]) { for (const t of [-1, 1]) { L.cil(x + t * 3.6, 0, z + s * 15, .12, 2.5, 0xffffff); L.caixa(x + t * 13, -.02, z, .25, .08, 30, 0xf4f6e8); } L.caixa(x, 2.4, z + s * 15, 7.4, .2, .2, 0xffffff); L.caixa(x, -.02, z + s * 15, 26, .08, .25, 0xf4f6e8); }
      if (campo) { L.caixa(x, -.02, z, 26, .08, .25, 0xf4f6e8); }
    } else { L.caixa(x, -.04, z, BECO, .08, QUADRA, 0x8f8794); L.caixa(x, -.04, z, QUADRA, .08, BECO, 0x8f8794); }
  }
  for (const m of M.muros) doLote((m.x0 + m.x1) / 2, (m.z0 + m.z1) / 2).caixa((m.x0 + m.x1) / 2, 0, (m.z0 + m.z1) / 2, m.x1 - m.x0, m.h, m.z1 - m.z0, m.mansao ? 0xfdf6e4 : 0xbd9a80);
  for (const c of M.carros) { const L = doLote(c.x, c.z), w = c.vert ? 1.9 : 4, d = c.vert ? 4 : 1.9; L.caixa(c.x, .35, c.z, w, .7, d, c.cor); L.caixa(c.x, 1.05, c.z, c.vert ? 1.6 : 2, .55, c.vert ? 2 : 1.6, 0x2b3a4c); for (const s of [-1, 1]) for (const t of [-1, 1]) L.põe(CIL, c.x + (c.vert ? s * .9 : t * 1.25), .36, c.z + (c.vert ? t * 1.25 : s * .9), .36, .2, .36, 0x1d1a24, 0, c.vert ? 0 : PI / 2, c.vert ? PI / 2 : 0); }
  for (const t of M.arvores) { const L = doLote(t.x, t.z), s = t.s; L.cil(t.x, 0, t.z, .28 * s, 2.4 * s, 0x8a5a3c); L.põe(BOLA, t.x, 3.4 * s, t.z, 1.7 * s, 1.5 * s, 1.7 * s, 0x4f9a48); L.põe(BOLA, t.x + .7 * s, 4.3 * s, t.z + .3, 1.1 * s, 1 * s, 1.1 * s, 0x6db556); }
  for (const p of M.predios) { const c = p.c, x = (c.x0 + c.x1) / 2, z = (c.z0 + c.z1) / 2, L = doLote(x, z), w = c.x1 - c.x0; L.caixa(x, 0, z, w, p.h, w, p.cor); L.caixa(x, p.h, z, w + .5, .6, w + .5, 0xf2ead9); L.cil(x + 3, p.h, z + 3, 1.3, 2.2, 0x3f7fd0); for (let y = 2; y < p.h - 1; y += 3) for (let k = -1; k <= 1; k++) for (const s of [-1, 1]) { L.caixa(x + s * w / 2, y, z + k * 3.8, .15, 1.4, 1.7, 0x3d5168); L.caixa(x + k * 3.8, y, z + s * w / 2, 1.7, 1.4, .15, 0x3d5168); } }

  // ---- casas ----
  function casa3D(c) {
    const { P, eixo, rumo, fora } = c.L, L = doLote(...P(6, 6)), k = c.casa, [mx, mz] = P(c.prof / 2, c.larg / 2), W = eixo === 'x' ? c.prof : c.larg, D = eixo === 'x' ? c.larg : c.prof, h = c.alt;
    // peça(f, l, y, comprimento na frente, largura, altura)
    const peca = (f, l, y, df, dl, a, cor) => { const [x, z] = P(f, l); L.caixa(x, y, z, eixo === 'x' ? df : dl, a, eixo === 'x' ? dl : df, cor); };
    const cil = (f, l, y, r, a, cor) => { const [x, z] = P(f, l); L.cil(x, y, z, r, a, cor); };
    peca(LOTE / 2, LOTE / 2, -.05, LOTE - .2, LOTE - .2, .1, c.premium || c.aVenda ? 0x8cc266 : 0xa3b872);
    const n = c.id, bola = (f, l, y, r, cor) => { const [x, z] = P(f, l); L.bola(x, y, z, r, r, r, cor); };
    peca((c.prof + LOTE) / 2, c.larg / 2, -.02, LOTE - c.prof, 2.2, .1, 0xe9d6b0);
    L.caixa(mx, 0, mz, W, h, D, k.parede); L.caixa(mx, 0, mz, W + .14, .75, D + .14, tom(k.parede, .62)); // barrado
    const claro = new THREE.Color(k.parede).getHSL({}).l > .8 ? 0x8fb8cc : 0xfdf6e4;
    peca(c.prof, c.larg / 2, 0, .3, 1.9, 2.7, claro); peca(c.prof + .05, c.larg / 2, 0, .34, 1.4, 2.4, k.teto === 0xffffff || k.teto === 0xf2efe6 ? 0x8a5a3c : k.teto);
    for (const s of [-1, 1]) {
      const l = c.larg / 2 + s * 3.6; peca(c.prof, l, 1.1, .24, 2.1, 1.5, claro); peca(c.prof + .05, l, 1.25, .26, 1.8, 1.2, 0x3d5168);
      for (const g of [-.6, 0, .6]) peca(c.prof + .24, l + g, 1.25, .06, .07, 1.2, 0x2a2433); peca(c.prof + .24, l, 1.8, .06, 1.8, .07, 0x2a2433); // grade
      if ((n + (s > 0)) % 3) { peca(c.prof + .35, l, .85, .5, 1.9, .3, 0xb5563c); for (const g of [-.6, 0, .6]) bola(c.prof + .4, l + g, 1.25, .26, 0x4fa04a); bola(c.prof + .55, l + .3, 1.4, .1, [0xff5a8a, 0xffd23f, 0xffffff][n % 3]); } // floreira
      peca(c.prof, c.larg / 2 + s * (1.7 + n % 2 * 3.8), 1.9 + n % 3 * .35, .06, .9, .45, tom(k.parede, .8)); peca(c.prof, c.larg / 2 + s * (1.9 + n % 2 * 3.4), 1.65 + n % 3 * .35, .07, .5, .35, tom(k.parede, .8)); // tinta descascada
    }
    peca(c.prof + .65, c.larg / 2, 2.85, 1.4, 2.8, .2, k.teto); { const s = n % 2 ? 1 : -1; peca(c.prof + .9, c.larg / 2 + s * 1.6, 0, .55, .55, .5, 0xb5563c); bola(c.prof + .9, c.larg / 2 + s * 1.6, .85, .45, 0x3f8f44); }
    if (k.tipo === 'piramide') { const a = (W + 1.8) * .7071, b = (D + 1.8) * .7071; [1, .77, .54].forEach((q, i) => L.põe(TELHA4, mx, h + .4 + i * .78, mz, a * q, .8, b * q, i % 2 ? tom(k.teto, .84) : k.teto)); L.põe(CONE4, mx, h + 2.85, mz, a * .33, .9, b * .33, tom(k.teto, .84)); } // telhas em camadas
    if (k.tipo === 'laje') { L.caixa(mx, h, mz, W + .9, .55, D + .9, k.teto); L.caixa(mx, h + .55, mz, W * .5, 1.2, D * .4, k.parede); L.caixa(mx, h + 1.75, mz, W * .55, .3, D * .45, k.teto); }
    if (k.tipo === 'duas') { // duas águas com fiadas de telha
      L.põe(PRISMA, mx, h, mz, c.larg, 2.9, c.prof - .1, k.parede, rumo); const la = c.larg / 2 + .9, ag = Math.atan2(3.1, la), co = hypot(la, 3.1), fx = sin(rumo), fz = cos(rumo);
      for (const s of [-1, 1]) { const px = mx + fz * s * la / 2, pz = mz - fx * s * la / 2; L.põe(BOX, px, h + 1.5, pz, co, .3, c.prof + 1.5, k.teto, rumo, 0, -s * ag); const nf = Math.round((c.prof + 1.4) / 1.05); for (let i = 0; i < nf; i++) { const o = (i - (nf - 1) / 2) * 1.05; L.põe(BOX, px + fx * o + fz * s * sin(ag) * .17, h + 1.5 + cos(ag) * .17, pz + fz * o - fx * s * sin(ag) * .17, co, .16, .46, tom(k.teto, .84), rumo, 0, -s * ag); } }
    }
    if (n % 3 === 0 && k.tipo !== 'torre') { const [x, z] = P(c.prof * .3, c.larg * .72); L.cil(x, h, z, .07, 4.4, 0x5b5566); for (let i = 0; i < 4; i++) peca(c.prof * .3, c.larg * .72, h + 3 + i * .36, .06, 1.5 - i * .28, .07, 0x5b5566); } // antena
    if (k.tipo === 'torre') { L.caixa(mx, h, mz, W + .7, .45, D + .7, k.teto); const [tx, tz] = P(c.prof * .4, c.larg * .35); L.caixa(tx, h + .45, tz, 5.6, 3.2, 5.6, k.parede); L.põe(CONE4, tx, h + 4.8, tz, 4.6, 2.4, 4.6, k.teto); peca(c.prof * .4 + 2.8, c.larg * .35, h + 1.4, .2, 2, 1.3, 0x3d5168); }
    // capacho: todo mundo tem, mas só fica verde para quem entrega
    peca(c.prof + 1, c.larg / 2, .02, 1.1, 1.9, .08, 0x9a6a45);
    const f0 = c.prof + 4.6, l0 = c.larg + 3; // canto do jardim para o enfeite
    switch (k.enfeite) {
      case 'varal': for (const a of [0, 1]) { const f = f0 - a * 1.9; cil(f, .6, 0, .1, 2.6, 0x8a5a3c); cil(f, 5.2, 0, .1, 2.6, 0x8a5a3c); peca(f, 2.9, 2.5, .05, 4.6, .05, 0x2a2433); [0xe5352b, 0xffffff, 0xffd23f, 0x2fb8d0, 0xff8a3c].slice(a).forEach((q, i) => { const l = 1.1 + i * .9, d = i % 2 ? 1.2 : .95; peca(f, l, 2.5 - d, .12, .72, d, q); if (i % 2 === 0) peca(f, l, 2.1, .12, 1, .38, q); }); } break;
      case 'parabolica': { const [x, z] = P(2.5, 3); L.cil(x, h + .5, z, .2, 2.4, 0x8a8f98); L.bola(x + fora[0] * 1.5, h + 4.1, z + fora[1] * 1.5, .3, .3, .3, 0xe5352b); L.põe(CIL, x + fora[0] * .3, h + 3.6, z + fora[1] * .3, 2.7, .25, 2.7, 0xf4f4f4, 0, eixo === 'z' ? c.L.sz * 1.05 : 0, eixo === 'x' ? -c.L.sx * 1.05 : 0); break; }
      case 'piscina': peca(c.prof - 3, l0 + 1.2, 0, 6.6, 4, .35, 0xf2efe6); peca(c.prof - 3, l0 + 1.2, .3, 5.8, 3.2, .1, 0x3cc4e8); cil(c.prof - 3, l0 + .8, .38, .7, .25, 0xff4fa0); break;
      case 'bandeira': cil(f0, 2, 0, .1, 6.4, 0xf2efe6); peca(f0, 3.25, 4.7, .08, 2.4, 1.6, 0xffd23f); peca(f0, 3.25, 5.2, .1, 1, .6, 0x2f6fd0); break;
      case 'coqueiro': { const [x, z] = P(f0, 2.2); for (let i = 0; i < 5; i++) L.cil(x + i * .12, i * 1.2, z, .26 - i * .02, 1.25, i % 2 ? 0x8a5a3c : 0x9c6b48); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; L.caixa(x + .6 + cos(a) * 1.3, 5.6, z + sin(a) * 1.3, 2.7, .14, .6, 0x3f9a4a, -a, 0, -.35); } break; }
      case 'som': for (const l of [1.8, 9.6]) { peca(f0 - 1.2, l, 0, 1.4, 2, 2.9, 0x2a2736); peca(f0 - 1.3, l + .2, 2.9, 1.2, 1.7, 1.5, 0x2a2736); for (const y of [.5, 1.8, 3.3]) { const [x, z] = P(f0 - .5, l); L.põe(CIL, x, y + .3, z, .55, .16, .55, 0x9be22d, 0, eixo === 'z' ? PI / 2 : 0, eixo === 'x' ? PI / 2 : 0); } } break;
      case 'gnomos': [.9, 1.9, 2.9, 3.9, 8.4, 9.4, 10.4, 11.3].forEach((l, i) => { const [x, z] = P(f0 - 1 + (i % 2) * .8, l); L.cil(x, 0, z, .32, .8, [0xe5352b, 0x2f6fd0, 0x3fae6a, 0xffd23f][i % 4]); L.cil(x, .8, z, .24, .35, 0xf0c8a4); L.põe(CONE4, x, 1.5, z, .34, .8, .34, [0xe5352b, 0xffd23f][i >> 2]); L.bola(x + fora[0] * .2, .85, z + fora[1] * .2, .2, .26, .2, 0xffffff); }); break;
      case 'cactos': [1.4, 3.4, 9.6].forEach((l, i) => { cil(f0 - 1, l, 0, .4, 1.8 + i * .5, 0x3f9a4a); peca(f0 - 1, l + .55, 1, .3, .9, .3, 0x3f9a4a); cil(f0 - 1, l + .95, 1, .18, .8, 0x3f9a4a); }); break;
      case 'caixa': { const [x, z] = P(2.6, 2.6); L.cil(x, h, z, 1.1, 3.2, 0x3f7fd0); break; }
      case 'placa': cil(f0, 2.4, 0, .09, 2.6, 0x8a5a3c); peca(f0, 2.4, 1.6, .14, 2.8, 1.5, 0xffc93c); break;
    }
  }
  M.casas.forEach(casa3D);

  // ---- pizzarias (abertas para a rua, dá para entrar) e oficina ----
  const loader = new THREE.Group(); S.add(loader);
  function plano(tex, w, h, x, y, z, ry, basico) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basico ? new THREE.MeshBasicMaterial({ map: tex, transparent: true }) : toon({ map: tex })); m.position.set(x, y, z); m.rotation.y = ry; loader.add(m); return m; }
  const giros = [];
  for (const p of M.pizzarias) {
    const { P, eixo, rumo, sx, sz } = p.L, L = doLote(...P(6, 6)); const peca = (f, l, y, df, dl, a, cor) => { const [x, z] = P(f, l); L.caixa(x, y, z, eixo === 'x' ? df : dl, a, eixo === 'x' ? dl : df, cor); };
    peca(LOTE / 2, LOTE / 2, -.05, LOTE, LOTE, .1, 0xd9cdb8); for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) peca(1 + i * 2, .95 + j * 1.87, 0, 2, 1.87, .08, (i + j) % 2 ? 0xfdf6e4 : p.cor);
    peca(.3, 7.5, 0, .6, 15, 4.6, 0xfdf0d2); peca(5.5, .3, 0, 11, .6, 4.6, 0xfdf0d2); peca(3.2, 8.75, 0, 1.2, 7.5, 1.1, 0x8a5a3c); peca(3.2, 8.75, 1.1, 1.5, 7.8, .14, 0xfdf6e4);
    peca(1.5, 4.4, 0, 1.6, 2.6, 2.4, 0xb5563c); peca(2.3, 4.4, .8, .1, 1.3, .8, 0xffa030); // forno
    peca(2.2, 1.7, 0, 3.1, 1.9, 1.15, 0x8a5a3c); peca(2.2, 1.7, 1.15, 2.2, 1.3, .7, 0xd99a4e); // caixotes
    for (let i = 0; i < 8; i++) peca(2.4, .95 + i * 1.87, 3.9, 4.6, 1.87, .3, i % 2 ? 0xfdf6e4 : p.cor); // toldo
    { const [x, z] = P(3.2, 11), q = L; q.caixa(x, 1.25, z, 1, .22, 1, 0xe8d3ae); q.caixa(x, 1.47, z, 1, .22, 1, 0xe8d3ae); }
    { const [x, z] = P(1.7, 8.6); L.cil(x, 0, z, .45, 1.3, 0xffffff); L.cil(x, 1.3, z, .3, .5, 0xd99a6c); L.cil(x, 1.8, z, .42, .5, 0xffffff); } // pizzaiolo
    peca(13.6, 14.4, 0, .12, .12, 1.6, 0x8a5a3c); peca(13.6, 14.4, 1, .14, 1.9, 1, 0xffc93c);
    const [nx, nz] = P(4.85, 8); plano(texto(p.nome, { fundo: p.css, fonte: '78px "Lilita One", sans-serif' }), 9, 2.2, nx, 5.1, nz, rumo, true); const [vx, vz] = P(4.8, 8); L.caixa(vx, 3.95, vz, eixo === 'x' ? .06 : 9.3, 2.35, eixo === 'x' ? 9.3 : .06, 0x2a2030);
    // pizza gigante girando no poste, visível de longe
    const [gx, gz] = P(1.2, 1.2); L.cil(gx, 4.6, gz, .3, 7.4, 0x6f6a72);
    const g = new THREE.Group(), pm = (geo, c, r, h, y) => { const m = new THREE.Mesh(geo, toon({ color: c })); m.scale.set(r, h, r); m.position.y = y; g.add(m); return m; };
    const C24 = new THREE.CylinderGeometry(1, 1, 1, 24); pm(C24, 0xd99a4e, 3.3, .5, 0); pm(C24, 0xffc93c, 2.85, .56, 0); for (let i = 0; i < 7; i++) { const a = i * 2.4, m = pm(C24, 0xd8392b, .5, .66, 0); m.position.x = cos(a) * (i ? 1.8 : 0); m.position.z = sin(a) * (i ? 1.8 : 0); }
    g.rotation.x = PI / 2; const gg = new THREE.Group(); gg.add(g); gg.position.set(gx, 14.6, gz); S.add(gg); giros.push(gg);
    // mural com as fotos de verdade na parede
    const c = document.createElement('canvas'); c.width = 1024; c.height = 400; const k = c.getContext('2d'); k.fillStyle = '#9a6a45'; k.fillRect(0, 0, 1024, 400); k.fillStyle = '#fdf0d2'; k.font = '44px "Lilita One", sans-serif'; k.textAlign = 'center'; k.fillText('Clientes premium', 512, 50);
    M.casas.filter(c => c.premium).forEach((o, i) => { const x = 40 + (i % 4) * 242, y = 70 + Math.floor(i / 4) * 164; k.fillStyle = '#fff'; k.fillRect(x, y, 218, 152); k.drawImage(retrato(o.foto), x + 47, y + 6, 124, 112); k.fillStyle = '#2a2030'; k.font = '24px "Lilita One", sans-serif'; k.fillText(o.nome, x + 109, y + 142); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const [ux, uz] = P(6.8, .66); plano(t, 7.2, 2.8, ux, 2.1, uz, eixo === 'x' ? (sz > 0 ? 0 : PI) : (sx > 0 ? PI / 2 : -PI / 2), true);
  }
  for (const of of M.oficinas) { const L0 = of.L, L = doLote(...L0.P(6, 6)), peca = (f, l, y, df, dl, a, cor) => { const [x, z] = L0.P(f, l); L.caixa(x, y, z, L0.eixo === 'x' ? df : dl, a, L0.eixo === 'x' ? dl : df, cor); };
    peca(LOTE / 2, LOTE / 2, -.05, LOTE, LOTE, .1, 0xc9bda8); peca(3.5, 7, 0, 7, 14, 5, 0x2f6fd0); peca(3.5, 7, 5, 7.6, 14.6, .5, 0xffc93c); peca(7, 7, 0, .3, 7, 3.4, 0x26304a); peca(10, 7, 0, 5, 5, .06, 0xffc93c);
    const [x, z] = L0.P(7.25, 7); plano(texto('Oficina', { fundo: '#ffc93c', cor: '#26304a' }), 6, 1.4, x, 4.25, z, L0.rumo, true); }
  { const c = M.venda, [x, z] = c.L.P(c.prof + 4.72, 2.4); const m = plano(texto('À venda', { fundo: '#ffc93c', cor: '#2a2030', w: 300, h: 160 }), 2.6, 1.3, x, 2.35, z, c.L.rumo, true); S.userData.placaCasa = m; }

  // ---- postes ----
  const POSTES = [], luz = new Lote3D(); luz.vidro = true;
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) for (const [s, t] of [[1, 1], [-1, -1]]) { const x = ruaPos(i) + s * 7, z = ruaPos(j) + t * 7; if (max(Math.abs(x), Math.abs(z)) > METADE - 2) continue; const L = doLote(x, z); L.cil(x, 0, z, .11, 5.2, 0x3b3646); L.caixa(x - s * .7, 5.1, z - t * .7, 1.5, .1, .1, 0x3b3646, -Math.atan2(t, s)); luz.caixa(x - s * 1.25, 4.9, z - t * 1.25, .55, .22, .55, 0xffffff); POSTES.push([x - s * 2, z - t * 2]); }
  { const p = [], fio = (x0, z0, x1, z1, y, b) => { let a = null; for (let k = 0; k <= 10; k++) { const t = k / 10, q = [x0 + (x1 - x0) * t, y - b * 4 * t * (1 - t), z0 + (z1 - z0) * t]; if (a) p.push(...a, ...q); a = q; } }, dentro = v => Math.abs(v) < METADE - 2;
    let c = 0; for (let i = 0; i <= N; i++) for (let j = 0; j < N; j++) for (const s of [1, -1]) { const u = ruaPos(i) + s * 7, v0 = ruaPos(j) + s * 7, v1 = ruaPos(j + 1) + s * 7; if (!dentro(u) || !dentro(v0) || !dentro(v1)) continue;
      for (const [y, b] of [[5.3, .9], [5.15, 1.3], [4.95, 1]]) { fio(u, v0, u, v1, y, b); fio(v0, u, v1, u, y, b); }
      if (c++ % 5 === 0) for (const k of [-.18, .18]) { const L = doLote(u, (v0 + v1) / 2), z = (v0 + v1) / 2 + k; L.caixa(u, 3.3, z, .03, .6, .03, 0xffffff); L.bola(u, 3.2 - k, z, .16, .14, .3, [0xe5352b, 0x2fb8d0, 0xffd23f][c % 3]); L.caixa(u, 3.02 - k, z, .3, .07, .56, 0xffffff); } } // tênis pendurado
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); S.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x1d1626, transparent: true, opacity: .55 }))); }
  const mJan = JANELAS.map((j, i) => { const m = toon({ color: 0x3d5168, emissive: i ? 0x000000 : 0xffc25a }); const o = j.malha(m); o.castShadow = false; S.add(o); return m; }), mLuz = new THREE.MeshBasicMaterial({ color: 0xffffff }); { const o = luz.malha(mLuz); o.castShadow = false; S.add(o); }
  // manchas de luz no chão: postes e farol das bikes
  const brilho = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.45, '#8a8a8a'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const PL = new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), mPoca = new THREE.MeshBasicMaterial({ map: brilho, color: 0xffb860, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), mFarol = mPoca.clone(); mFarol.color.set(0xfff0c0);
  const pocas = new THREE.InstancedMesh(PL, mPoca, POSTES.length), farois = new THREE.InstancedMesh(PL, mFarol, J.atores.length + J.guardas.length); pocas.frustumCulled = farois.frustumCulled = false; S.add(pocas, farois);
  { const m = new THREE.Matrix4(); POSTES.forEach(([x, z], i) => { m.makeScale(17, 1, 17).setPosition(x, .16, z); pocas.setMatrixAt(i, m); }); }

  // ---- hora do dia ----
  // [hora, horizonte, meio, topo, cor do sol, força, céu, chão, força ambiente, noite]
  const DIA = [[0, 0x232c5e, 0x1a2350, 0x0b1030, 0x9db4ff, 1, 0x9aaaf0, 0x6a6080, 1.75, 1], [4.8, 0x232c5e, 0x1a2350, 0x0b1030, 0x9db4ff, 1, 0x9aaaf0, 0x6a6080, 1.75, 1], [6.3, 0xffb98a, 0xf09aa0, 0x5a7ac8, 0xffb988, 1.7, 0xc4ccff, 0xb08060, 1.4, .35], [8, 0xc4ebff, 0x7ccbfa, 0x2c8ee8, 0xffefd2, 2.6, 0xd8ecff, 0xc7a070, 1.7, 0], [15.5, 0xc4ebff, 0x7ccbfa, 0x2c8ee8, 0xffefd2, 2.6, 0xd8ecff, 0xc7a070, 1.7, 0], [17.3, 0xffd9a8, 0xff9e7a, 0x4aa3d8, 0xffe2b0, 2.6, 0xcfe8ff, 0xc78a5a, 1.7, 0], [18.7, 0xe07a62, 0xa05c88, 0x34407e, 0xff9a6a, 1.6, 0xa8a4e6, 0x7a5a60, 1.35, .6], [20, 0x232c5e, 0x1a2350, 0x0b1030, 0x9db4ff, 1, 0x9aaaf0, 0x6a6080, 1.75, 1], [24, 0x232c5e, 0x1a2350, 0x0b1030, 0x9db4ff, 1, 0x9aaaf0, 0x6a6080, 1.75, 1]];
  let horaV = -9, noite = 0; const kA = new THREE.Color(), kB = new THREE.Color(), kC = new THREE.Color(), kM = new THREE.Color(), kT = new THREE.Color(), VIDRO = new THREE.Color(0x3d5168);
  function aplicaHora(h) {
    if (Math.abs(h - horaV) < .02) return; horaV = h; let i = 0; while (DIA[i + 1][0] < h) i++; const a = DIA[i], b = DIA[i + 1], k = (h - a[0]) / (b[0] - a[0]), mistura = (c, n) => c.set(a[n]).lerp(kT.set(b[n]), k), num = n => a[n] + (b[n] - a[n]) * k;
    mistura(kA, 1); mistura(kB, 2); mistura(kC, 3); mistura(sol.color, 4); sol.intensity = num(5); mistura(hemi.color, 6); mistura(hemi.groundColor, 7); hemi.intensity = num(8); noite = num(9); S.fog?.color.copy(kA);
    const g = S.userData.ceu.geometry, p = g.attributes.position, c = g.attributes.color; for (let v = 0; v < p.count; v++) { const y = p.getY(v) / 380; if (y < .12) kM.copy(kA); else if (y < .3) kM.lerpColors(kA, kB, (y - .12) / .18 * .5); else kM.lerpColors(kB, kC, min(1, (y - .3) / .35 + .35)); c.setXYZ(v, kM.r, kM.g, kM.b); } c.needsUpdate = true;
    const t = h / 24 * 2 * PI + 2.2; DIR.set(42 * cos(t), 46 + 8 * cos(h / 6 * PI), 42 * sin(t)); mJan[0].emissiveIntensity = noite; mLuz.color.set(0xcfc8b8).lerp(kT.set(0xffe6a0), noite); mPoca.opacity = noite * .55; mFarol.opacity = noite * .5; pocas.visible = farois.visible = noite > .05;
  }
  S.add(chao.malha(mat)); chao.p = null; const tracos = qd.map(l => { const m = l.malha(mat, TRACO_FINO); S.add(m); return m.traco; });

  // ---- personagens ----
  const lam = c => toon({ color: c }), mk = (g, geo, m, x, y, z, sx, sy, sz) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; o.add(new THREE.Mesh(geo, TRACO)); g.add(o); return o; };
  const C12 = CIL, CX = BOX;
  const TXPROC = texto('Ficha suja', { cor: '#ffb0a0', w: 256, h: 64, fonte: '40px "Lilita One", sans-serif' });
  const PELES = [0xe8b48c, 0xb9764a, 0xf0c8a4, 0x8a5636, 0xd99a6c], fazBike = i => bike3D(VEICULOS[i], i);
  const GENTE = [...J.atores, ...J.guardas];
  const figs = GENTE.map((a, i) => {
    const g = new THREE.Group(), b3 = fazBoneco(a.nome, a === J.eu ? 0xe5352b : a.cor, a.guarda), corpo = b3.corpo; g.add(corpo); const f = { g, ...b3, fase: i };
    if (a.guarda) f.luzes = [-.13, .13].map((x, k) => mk(corpo, CX, new THREE.MeshBasicMaterial({ color: k ? 0x2f6fff : 0xff3020 }), x, 2.42, 0, .22, .16, .2));
    f.bolsa = mk(corpo, CX, lam(0xffffff), 0, 1.3, -.56, .72, .62, .52); f.tampa = mk(corpo, CX, lam(0xe5352b), 0, 1.64, -.56, .76, .08, .56);
    f.sombra = null; S.add(g); f.bike = fazBike(a.veic); S.add(f.bike); f.bike.veic = a.veic;
    if (a !== J.eu) { const t = new THREE.Sprite(new THREE.SpriteMaterial({ map: texto(a.nome, { w: 256, h: 64, fonte: '40px "Lilita One", sans-serif' }), depthTest: true, transparent: true })); t.scale.set(2.4, .6, 1); S.add(t); f.nome = t; }
    const pr = new THREE.Sprite(new THREE.SpriteMaterial({ map: TXPROC, transparent: true, depthTest: false })); pr.scale.set(3, .75, 1); pr.visible = false; S.add(pr); f.proc = pr;
    // balão de quem carrega: foto do cliente + barra do pedido
    const c = document.createElement('canvas'); c.width = 128; c.height = 160; const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    f.balao = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthTest: false })); f.balao.c = c; f.balao.renderOrder = 5; f.balao.visible = false; S.add(f.balao); return f;
  });
  const barra = v => v > .6 ? '#1f9a55' : v > .3 ? '#f0a020' : '#e5352b';
  function pintaBalao(sp, o) {
    const k = o.id + ':' + Math.round(o.vida); if (sp.k === k) return; sp.k = k; const g = sp.c.getContext('2d'); g.clearRect(0, 0, 128, 160);
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(8, 4, 112, 132, 18); g.fill(); g.beginPath(); g.moveTo(50, 134); g.lineTo(78, 134); g.lineTo(64, 156); g.fill();
    g.save(); g.beginPath(); g.roundRect(18, 14, 92, 92, 12); g.clip(); g.drawImage(retrato(o.casa.foto), 18, 14, 92, 92); g.restore();
    g.fillStyle = '#d8d0c4'; g.beginPath(); g.roundRect(18, 113, 92, 14, 7); g.fill(); g.fillStyle = barra(o.vida / o.max); g.beginPath(); g.roundRect(18, 113, max(8, 92 * o.vida / o.max), 14, 7); g.fill(); sp.material.map.needsUpdate = true;
  }

  // ---- coisas soltas ----
  const pool = (faz) => { const l = []; return { l, usa(arr, fn) { while (l.length < arr.length) { const o = faz(); S.add(o); l.push(o); } l.forEach((o, i) => { o.visible = i < arr.length; if (o.visible) fn(o, arr[i]); }); } }; };
  const caixaPedido = () => { const g = new THREE.Group(); g.m = lam(0xffffff); mk(g, CX, g.m, 0, .2, 0, 1, .34, 1); mk(g, CX, lam(0xe5352b), 0, .39, 0, 1.04, .06, 1.04); const c = document.createElement('canvas'); c.width = 128; c.height = 160; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; g.sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); g.sp.c = c; g.sp.scale.set(1.5, 1.9, 1); g.sp.position.y = 2; g.add(g.sp); return g; };
  const soltos = pool(caixaPedido), madeira = lam(0x9a6238);
  const paus = pool(() => { const g = new THREE.Group(); mk(g, C12, madeira, 0, .22, 0, .1, 1.3, .1).rotation.z = PI / 2; mk(g, C12, madeira, .3, .3, .1, .05, .5, .05).rotation.x = .8; return g; });
  const voando = pool(() => { const g = new THREE.Group(); mk(g, C12, madeira, 0, 0, 0, .1, 1.2, .1).rotation.z = PI / 2; return g; });
  const linhas = pool(() => new THREE.Mesh(CX, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })));
  const disco = (r, cor, op, dentro = 0) => { const m = new THREE.Mesh(new THREE.RingGeometry(dentro, r, 48).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, depthWrite: false })); m.position.y = .13; m.visible = false; S.add(m); return m; };
  const dSeguro = disco(RAIO_SEGURO, 0x2fd07a, .6), dVista = disco(RAIO_VISTA, 0xffc93c, .5, RAIO_VISTA - .35), dPonto = disco(1.6, 0xffc93c, .7, 1.2), dMira = disco(1.25, 0xe5352b, .95, .95), dPuxa = disco(.95, 0xffffff, .75);
  const feixe = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 40, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0x2fd07a, transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide, fog: false })); feixe.visible = false; S.add(feixe);
  // pilhas de pizza: carregadas e caídas, tudo numa malha instanciada
  const NZ = 760, caixas = new THREE.InstancedMesh(CX, toon(), NZ), COR = [new THREE.Color(0xfff8ea), new THREE.Color(0xe5352b)]; caixas.castShadow = true; caixas.frustumCulled = false; const caixasT = new THREE.InstancedMesh(CX, TRACO, NZ); caixasT.instanceMatrix = caixas.instanceMatrix; caixasT.frustumCulled = false; S.add(caixas, caixasT);
  const pq = new THREE.Quaternion(), pe = new THREE.Vector3(), pz = new THREE.Vector3(), EY = new THREE.Vector3(0, 1, 0); for (let i = 0; i < NZ; i++) caixas.setColorAt(i, COR[i % 2]);
  function pilhas(t) {
    let n = 0; const poe = (x, y, z, ry, s, c) => { if (n >= NZ) return; mm.compose(pz.set(x, y, z), pq.setFromAxisAngle(EY, ry), pe.set(s, .11, s)); caixas.setMatrixAt(n, mm); caixas.setColorAt(n++, COR[c % 2]); };
    for (let i = 0; i < J.atores.length; i++) { const a = J.atores[i], r = figs[i].r ?? 0; for (let k = 0; k < a.pizzas; k++) { const b = sin(t * 5 + i) * .0022 * (k % 10) ** 2, d = -.62 - (k % 10) * .012; const q = Math.floor(k / 10), h = k % 10, l = b + [0, .72, -.72, .36, -.36][q], f = d - [0, 0, 0, .72, .72][q]; poe(a.x + sin(r) * f + cos(r) * l, a.y + (a.modo === 'bike' ? 1.12 : 1) + h * .125, a.z + cos(r) * f - sin(r) * l, r + sin(k * 2.1) * .1, .68, k); } } // colunas de dez, para a pilha não tapar a visão
    J.chao.forEach((c, k) => { if (c.t > 23 && Math.floor(t * 8) % 2) return; poe(c.x, max(.08, 1.4 + c.t * 4 - c.t * c.t * 14) + (c.t > .6 ? .06 + Math.abs(sin(t * 4 + k)) * .1 : 0), c.z, c.g + (c.t < .6 ? c.t * 9 : t), .8, k); });
    caixas.material.emissive.setRGB(noite * .12, noite * .06, noite * .05); caixas.count = caixasT.count = n; caixas.instanceMatrix.needsUpdate = true; if (n) caixas.instanceColor.needsUpdate = true;
  }
  // o bolo da mansão
  const bolo = new THREE.Group(); { mk(bolo, C12, lam(0xf2e2c0), 0, .06, 0, .85, .12, .85); mk(bolo, C12, lam(0xff8fb8), 0, .4, 0, .72, .56, .72); mk(bolo, C12, lam(0xfff8ea), 0, .9, 0, .52, .46, .52); mk(bolo, C12, lam(0xff8fb8), 0, 1.3, 0, .32, .36, .32); mk(bolo, C12, lam(0xffc93c), 0, 1.62, 0, .06, .3, .06); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; mk(bolo, CX, lam(0xe5352b), cos(a) * .62, .72, sin(a) * .62, .13, .13, .13); } bolo.visible = false; S.add(bolo); }
  // a festa: mesa, luzes e o círculo onde entrega
  const festa = new THREE.Group(); { mk(festa, CX, lam(0xe5352b), 0, .5, 0, 5, 1, 1.6); mk(festa, CX, lam(0xfff8ea), 0, 1.03, 0, 5.2, .08, 1.8); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2, x = cos(a) * 6.5, z = sin(a) * 6.5; mk(festa, C12, lam(0xf2efe6), x, 1.9, z, .09, 3.8, .09); mk(festa, CX, lam([0xe5352b, 0xffc93c, 0x2f6fd0, 0x2fd07a][i % 4]), x, 3.9, z, .5, .5, .5); }
    festa.povo = [0xffc93c, 0x2f6fd0, 0x7a3fd0, 0x2fd07a, 0xff8fb8, 0xff8a3c].map((c, i) => { const g = new THREE.Group(), x = (i % 3 - 1) * 1.6, z = i < 3 ? -1.7 : 1.7; mk(g, C12, lam(c), 0, .65, 0, .36, 1.3, .32); mk(g, BOLA, lam(PELES[i % 5]), 0, 1.68, 0, .42, .42, .4); mk(g, CONE4, lam([0xe5352b, 0xffc93c][i % 2]), 0, 2.3, 0, .28, .6, .28); g.position.set(x, 0, z); festa.add(g); return g; }); festa.visible = false; S.add(festa); }
  const dFesta = disco(CFG.raioFesta, 0x2fd07a, .45), dEvento = disco(CFG.boloRaio, 0xff8fb8, .6), rondas = J.guardas.map(() => disco(CFG.visaoGuarda, 0x2f6fff, .35, CFG.visaoGuarda - .3));
  const dColeta = J.pizz.map(() => disco(CFG.raioColeta, 0xffc93c, .55, CFG.raioColeta - .6));
  // morador na porta
  const morador = new THREE.Group(); { morador.r = lam(0xffffff); morador.p = lam(0xffffff); morador.h = lam(0xffffff); mk(morador, C12, morador.r, 0, .68, 0, .4, 1.36, .36); mk(morador, BOLA, morador.p, 0, 1.76, 0, .44, .43, .41); mk(morador, BOLA, morador.h, 0, 2.02, -.07, .47, .3, .45); for (const s of [-1, 1]) { mk(morador, BOLA, lam(0xffffff), s * .16, 1.8, .34, .13, .16, .08); mk(morador, BOLA, lam(0x1d1626), s * .15, 1.79, .42, .06, .08, .03); } morador.visible = false; S.add(morador); }
  const humor = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false })); humor.scale.set(5.6, 1.4, 1); humor.visible = false; S.add(humor); const humores = {};

  // molho espirrado: fica no chão por um tempo depois de cada tombo
  const NM = 48, FORMA = (() => { const p = [], n = [], gota = (x, z, r) => { for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2, b = (i + 1) / 14 * PI * 2; p.push(x, 0, z, x + cos(b) * r, 0, z + sin(b) * r, x + cos(a) * r, 0, z + sin(a) * r); n.push(0, 1, 0, 0, 1, 0, 0, 1, 0); } }; gota(0, 0, .62); [[.62, .24, .2], [1.5, .16, .4], [2.4, .27, .28], [3.3, .14, .5], [4, .26, .24], [5.1, .2, .38], [5.8, .12, .5]].forEach(([a, r, d]) => { gota(cos(a) * (.5 + d * .3), sin(a) * (.5 + d * .3), r); gota(cos(a) * (.75 + d), sin(a) * (.75 + d), r * .5); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return g; })();
  const manchas = new THREE.InstancedMesh(FORMA, toon({ polygonOffset: true, polygonOffsetFactor: -2 }), NM), ms = []; manchas.frustumCulled = false; manchas.receiveShadow = true; manchas.count = 0; manchas.setColorAt(0, new THREE.Color()); S.add(manchas);
  function mancha(x, z, cores, n = 3, f = 1.6) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, d = i ? Math.random() * f + .5 : 0; ms.push({ x: x + cos(a) * d, z: z + sin(a) * d, r: a, s: i ? .3 + Math.random() * .5 : 1.1 + Math.random() * .4, t: 0, cor: cores[i % cores.length] }); } while (ms.length > NM) ms.shift(); }
  function pintaManchas(dt) { ms.forEach(m => m.t += dt); while (ms[0]?.t > 25) ms.shift(); manchas.count = ms.length; ms.forEach((m, i) => { const s = m.s * min(1, m.t * 9) * min(1, (25 - m.t) / 3); mm.compose(pz.set(m.x, .125 + i * .0006, m.z), pq.setFromAxisAngle(EY, m.r), pe.set(s, 1, s)); manchas.setMatrixAt(i, mm); manchas.setColorAt(i, cc.set(m.cor)); }); if (ms.length) { manchas.instanceMatrix.needsUpdate = true; manchas.instanceColor.needsUpdate = true; } }

  // risco de pneu: uma tira curta a cada pedaço de rua que a bike escorrega de lado
  const NR = 420, riscos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0x1d1626, transparent: true, opacity: .55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }), NR), rs = []; riscos.frustumCulled = false; riscos.count = 0; S.add(riscos);
  function risca(f, a, atr, dc) {
    if (!atr || a.y > 0 || dc > 70) { f.risco = null; return; } const pts = [-.62, .62].map(k => [a.x + sin(f.r) * k, a.z + cos(f.r) * k]), ant = f.risco; if (!ant) { f.risco = pts; return; }
    if (hypot(pts[0][0] - ant[0][0], pts[0][1] - ant[0][1]) < .3) return;
    pts.forEach(([x, z], k) => { const [u, w] = ant[k], l = hypot(x - u, z - w); if (l < 3) rs.push({ x: (x + u) / 2, z: (z + w) / 2, r: atan2(x - u, z - w), l: l + .06, s: k ? .1 : .2, t: 0 }); }); while (rs.length > NR) rs.shift(); f.risco = pts;
  }
  function pintaRiscos(dt) { rs.forEach(q => q.t += dt); while (rs[0]?.t > 9) rs.shift(); riscos.count = rs.length; rs.forEach((q, i) => { mm.compose(pz.set(q.x, .122, q.z), pq.setFromAxisAngle(EY, q.r), pe.set(q.s * min(1, (9 - q.t) / 2), 1, q.l)); riscos.setMatrixAt(i, mm); }); if (rs.length) riscos.instanceMatrix.needsUpdate = true; }

  // partículas em blocos
  const NP = 160, parts = new THREE.InstancedMesh(CX, toon(), NP), pp = Array.from({ length: NP }, () => ({ t: 0 })); parts.frustumCulled = false; S.add(parts); let ip = 0; const mm = new THREE.Matrix4(), cc = new THREE.Color(); for (let i = 0; i < NP; i++) { mm.makeScale(0, 0, 0); parts.setMatrixAt(i, mm); parts.setColorAt(i, cc); }
  const FAISCA = [['#e9dfd0', '#cfc4b8'], ['#5fd0ff', '#ffffff'], ['#ff9a2e', '#ffe08a'], ['#d05cff', '#ffc0ff']];
  function estouro(x, y, z, cores, n = 12, f = 5) { for (let i = 0; i < n; i++) { const p = pp[ip], a = Math.random() * 6.3; Object.assign(p, { x, y, z, vx: cos(a) * f * Math.random(), vy: 2 + Math.random() * f, vz: sin(a) * f * Math.random(), t: .7 + Math.random() * .4, s: .12 + Math.random() * .16 }); parts.setColorAt(ip, cc.set(cores[i % cores.length])); ip = (ip + 1) % NP; } parts.instanceColor.needsUpdate = true; }

  // ---- câmera ----
  const C = { yaw: 0, mira: false, om: 0, ox: 0, oz: 0, pitch: .3, d: 8, tremor: 0, y: 0, x: J.eu.x, z: J.eu.z, titulo: true };
  const alvoV = new THREE.Vector3();
  function camera(dt) {
    const e = J.eu;
    if (C.titulo) { const t = J.t * .06 + 2.2; cam.position.set(-10 + cos(t) * 62, 34, -40 + sin(t) * 62); cam.lookAt(-10, 3, -40); C.x = -10; C.z = -40; return; }
    const k = 1 - Math.exp(-14 * dt); C.x += (e.x - C.x) * k; C.z += (e.z - C.z) * k; if (hypot(C.x - e.x, C.z - e.z) > 12) { C.x = e.x; C.z = e.z; }
    const vert = cam.aspect < 1, quer = (e.modo === 'bike' ? 8.2 + e.v * .12 : 6.8) * (vert ? 1.15 : 1) * (C.mira ? .72 : 1), h = 1.9; C.om += ((C.mira ? 1.5 : 0) - C.om) * (1 - Math.exp(-12 * dt)); const om = C.om * M.raio(C.x, C.z, C.x - cos(C.yaw) * 1.5, C.z + sin(C.yaw) * 1.5, .2, h, h), ox = -cos(C.yaw) * om, oz = sin(C.yaw) * om; C.ox = ox; C.oz = oz;
    const cp = cos(C.pitch), dx = -sin(C.yaw) * cp, dz = -cos(C.yaw) * cp, dy = sin(C.pitch); C.y += ((e.y || 0) * .55 - C.y) * (1 - Math.exp(-12 * dt));
    const fr = M.raio(C.x, C.z, C.x + dx * quer, C.z + dz * quer, .3, h, h + dy * quer), alvo = max(1.6, fr * quer - .15);
    C.d += (alvo - C.d) * (alvo < C.d ? 1 - Math.exp(-25 * dt) : 1 - Math.exp(-4 * dt)); C.tremor *= Math.exp(-7 * dt); const tr = () => (Math.random() - .5) * C.tremor;
    cam.position.set(C.x + ox + dx * C.d + tr(), max(.5, h + C.y + dy * C.d + tr()), C.z + oz + dz * C.d + tr()); cam.lookAt(C.x + ox, h + C.y, C.z + oz);
    const fov = (vert ? 72 : 62) + max(0, e.v - 11) * 1.4 - (C.mira ? 8 : 0); if (Math.abs(cam.fov - fov) > .1) { cam.fov += (fov - cam.fov) * min(1, 5 * dt); cam.updateProjectionMatrix(); }
  }

  // ---- quadro ----
  let tq = 0, nq = 0, nivel = 0;
  function qualidade(dt) { if (document.hidden) return; tq += dt; nq++; if (nq < 100) return; const m = tq / nq; tq = nq = 0; if (m > .027 && nivel < 3) { nivel++; if (nivel === 1) { escala = min(escala, 1.25); } if (nivel === 2) { sol.shadow.mapSize.set(1024, 1024); sol.shadow.map?.dispose(); sol.shadow.map = null; escala = 1; } if (nivel === 3) { R.shadowMap.enabled = false; mat.needsUpdate = true; tracos.forEach(t => t.visible = false); escala = .8; } R.setPixelRatio(escala); tamanho(); } }
  function tamanho() { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  const ang = (a, b, k) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return a + d * k; };

  function quadro(dt, chamariz, aj) {
    const e = J.eu, t = performance.now() / 1000; camera(dt);
    aplicaHora(C.titulo ? 17.3 : J.hora); if (farois.visible) { farois.count = 0; GENTE.forEach((a, i) => { if (a.modo !== 'bike' || a.caido > 0) return; const r = figs[i].r ?? a.rumo; mm.compose(pz.set(a.x + sin(r) * 4, .18, a.z + cos(r) * 4), pq.setFromAxisAngle(EY, r), pe.set(4.4, 1, 8)); farois.setMatrixAt(farois.count++, mm); }); farois.instanceMatrix.needsUpdate = true; }
    S.userData.ceu.position.set(cam.position.x, 0, cam.position.z);
    sol.target.position.set(C.x, 0, C.z); sol.position.copy(sol.target.position).add(DIR);
    giros.forEach((g, i) => g.rotation.y = t * .8 + i);
    GENTE.forEach((a, i) => {
      const f = figs[i], bike = a.modo === 'bike' || a.caido < .25, dc = hypot(a.x - cam.position.x, a.z - cam.position.z);
      if (f.bike.veic !== a.veic) { S.remove(f.bike); f.bike = fazBike(a.veic); f.bike.veic = a.veic; S.add(f.bike); }
      const atr = a.lado ? a.lado * a.desl : a.drift ? Math.sign(a.curva) * .7 : 0; f.r = ang(f.r ?? a.rumo, a.lado ? a.rumo : a.rumo + atr, min(1, 18 * dt)); // de lado no drift
      // empinada gira em volta da roda de trás; no pulo a frente acompanha a subida
      const we = a.roda ? min(1.15, a.emp * .42) : a.emp > 0 ? min(.8, a.emp * 3) + max(0, a.emp - CFG.empinaSegura) * .7 : a.y > 0 ? max(-.3, min(.35, a.vy * .06)) : 0; f.w = (f.w || 0) + (we - (f.w || 0)) * min(1, 14 * dt); const wy = a.emp > 0 ? .62 * sin(f.w) : 0;
      f.g.position.set(a.x, a.y + wy, a.z); f.g.rotation.set(0, f.r, 0); if (bike) f.g.rotateX(-f.w); f.inc = (f.inc || 0) + ((bike ? a.drift ? -Math.sign(atr) * .5 : max(-.45, min(.45, -(a.curva || 0) * a.v * .06)) : 0) - (f.inc || 0)) * min(1, 9 * dt);
      f.deita = (f.deita || 0) + ((a.caido > .25 ? 1 : 0) - (f.deita || 0)) * min(1, 14 * dt); f.fase += a.v * dt * (bike ? 1.1 : 1.9);
      const s = sin(f.fase * 1.6), c = f.corpo; c.rotation.set(-f.deita * 1.5 + (bike ? .28 : a.v * .015), 0, f.inc); c.position.y = bike ? .32 : f.deita * .3 + Math.abs(s) * min(.09, a.v * .012); c.position.z = bike ? -.3 : 0;
      f.pE.rotation.x = bike ? -.95 + s * .45 : s * min(.9, a.v * .13); f.pD.rotation.x = bike ? -.95 - s * .45 : -s * min(.9, a.v * .13);
      f.bE.rotation.x = bike ? -1.25 : -s * min(.8, a.v * .11); f.bD.rotation.x = bike ? -1.25 : s * min(.8, a.v * .11); f.bE.rotation.z = f.bD.rotation.z = 0; f.pE.rotation.z = f.pD.rotation.z = 0;
      if (atr && a.y === 0) { const p = atr > 0 ? f.pE : f.pD; p.rotation.x = -.75; p.rotation.z = Math.sign(atr) * .95; } // pé no chão, do lado de dentro
      f.bike.rodas[0].rotation.y += (-atr * .75 - f.bike.rodas[0].rotation.y) * min(1, 14 * dt); if (dt) risca(f, a, atr, dc);
      if (a.anim.chute > 0) { const p = a.anim.lado > 0 ? f.pE : f.pD; p.rotation.x = bike ? -.4 : -1.5; p.rotation.z = (a.anim.lado > 0 ? 1 : -1) * 1.3; }
      if (a.anim.roubo > 0) { f.bE.rotation.z = 1.4; f.bD.rotation.z = -1.4; } if (a.anim.pau > 0) f.bD.rotation.x = -3 + (0.35 - a.anim.pau) * 6;
      f.bE.visible = a.estrago < 2; f.bD.visible = a.estrago < 3; f.mat.color.set(0xffffff); if (a.estrago) f.mat.color.lerp(cc.set(0xb0644c), a.estrago * .16); f.mat.emissive.setScalar(noite * .35); f.tonto.visible = a.caido > 0; f.olhos.visible = !f.tonto.visible; // à noite o boneco se destaca
      f.bolsa.visible = f.tampa.visible = !!a.pedido; if (a.pedido) f.bolsa.material.color.set(a.pedido.prato.cor);
      if ((a.tTurbo > 0 || a.mini > 0) && dt && Math.random() < dt * 45) estouro(a.x - sin(a.rumo) * .9, .35, a.z - cos(a.rumo) * .9, [Math.random() < .5 ? '#ffffff' : '#5fd0ff'], 1, 2);
      if (a.drift && dt && dc < 60 && Math.random() < dt * 50) estouro(a.x - sin(a.rumo) * .7, .15, a.z - cos(a.rumo) * .7, FAISCA[J.nivelDrift(a)], J.nivelDrift(a) ? 2 : 1, 1.6 + J.nivelDrift(a));
      if (f.luzes) { const l = a.bot.alvo ? Math.floor(t * 6) % 2 : 2; f.luzes.forEach((m, k) => m.scale.y = l === 2 ? .16 : l === k ? .34 : .06); }
      f.proc.visible = a.ficha > 0 && dc < 60 && !C.titulo && a !== e; if (f.proc.visible) f.proc.position.set(a.x, 3.8, a.z);
      const b = f.bike; if (bike) { b.position.set(a.x, a.y + wy, a.z); b.rotation.set(0, f.r, 0); b.rotateX(-f.w); b.rotateZ(f.inc); } else { b.position.set(a.bike.x, .1, a.bike.z); b.rotation.set(0, a.bike.rumo, 0); b.rotateZ(1.35 * f.deita); } b.rodas.forEach(r => { if (!VEICULOS[a.veic].motor) r.rotation.x += a.v * dt * 2.4; });
      if (f.nome) { f.nome.visible = dc < 30 && !C.titulo; f.nome.position.set(a.x, 3.15 + a.y + a.pizzas * .06, a.z); }
      const m = f.balao, mostra = a.pedido && a !== e && dc < 120 && !C.titulo; m.visible = !!mostra; if (mostra) { pintaBalao(m, a.pedido); const k = max(1, dc / 18); m.scale.set(1.5 * k, 1.9 * k, 1); m.position.set(a.x, 3.3 + .95 * k, a.z); }
    });
    soltos.usa(J.pedidos.filter(o => !o.dono && !o.noBalcao), (g, o) => { g.position.set(o.x, Math.abs(sin(t * 5)) * .15, o.z); g.rotation.y = t * 2; g.m.color.set(o.prato.cor); pintaBalao(g.sp, o); });
    paus.usa(M.paus.filter(p => p.t <= 0), (g, p) => { g.position.set(p.x, .1, p.z); g.rotation.y = p.x + t * .6; });
    voando.usa(J.voando, (g, v) => { g.position.set(v.x, 1.3, v.z); g.rotation.y = t * 22; });
    linhas.usa(J.linhas, (m, l) => { m.position.set((l.x0 + l.x1) / 2, .55, (l.z0 + l.z1) / 2); m.scale.set(max(.035, l.x1 - l.x0), .035, max(.035, l.z1 - l.z0)); const d = hypot(m.position.x - e.x, m.position.z - e.z); m.material.color.set(l.a === e ? 0xffc93c : 0xffffff); m.material.opacity = l.a === e ? .95 : max(0, .16 - d * .02); });
    // ---- eventos ----
    const F = J.festa, roda = F.fase === 'rolando', pizza = F.tipo === 'pizza', on = F.fase !== 'espera' && F.local && !C.titulo; pilhas(t);
    festa.visible = !!on && pizza; dFesta.visible = festa.visible && roda; dEvento.visible = !!on && !pizza && F.fase !== 'podio';
    if (on && pizza) { festa.position.set(F.local.x, 0, F.local.z); dFesta.position.x = F.local.x; dFesta.position.z = F.local.z; festa.povo.forEach((g, i) => { g.position.y = Math.abs(sin(t * 5 + i)) * .35; g.rotation.y = t + i; }); }
    if (dEvento.visible) { dEvento.position.x = F.local.x; dEvento.position.z = F.local.z; dEvento.scale.setScalar(1 + sin(t * 4) * .05); }
    const B = J.bolo; bolo.visible = !!B; if (B) { const d = B.dono; bolo.position.set(B.x, d ? d.y + (d.modo === 'bike' ? 2.4 : 2.1) : .05 + Math.abs(sin(t * 4)) * .2, B.z); bolo.rotation.y = d ? d.rumo : t * 1.5; bolo.scale.setScalar(d ? .85 : 1.3); }
    dColeta.forEach((m, i) => { const z = J.pizz[i]; m.visible = roda && pizza && !C.titulo; if (!m.visible) return; const ok = J.temPizza(e, z); m.position.x = z.p.coleta.x; m.position.z = z.p.coleta.z; m.material.color.set(ok ? 0xffc93c : 0x8a8494); m.material.opacity = ok ? .8 : .35; m.scale.setScalar(ok ? 1 + sin(t * 5) * .06 : 1); });
    rondas.forEach((m, i) => { const g = J.guardas[i]; m.visible = !C.titulo && !(roda && pizza) && hypot(g.x - e.x, g.z - e.z) < CFG.visaoGuarda + 14; m.position.x = g.x; m.position.z = g.z; m.material.color.set(g.bot.alvo ? 0xe5352b : 0x2f6fff); });
    const al = aj?.alvo; dMira.visible = !!al; dPuxa.visible = !!al && aj.puxa > .05; if (al) { dMira.position.x = dPuxa.position.x = al.x; dMira.position.z = dPuxa.position.z = al.z; dMira.scale.setScalar(1 + sin(t * 8) * .06); dMira.material.color.set(aj.crime ? 0x9a93a6 : aj.golpe === 'pau' ? 0xffc93c : 0xe5352b); dPuxa.scale.setScalar(max(.05, min(1, aj.puxa))); }
    const o = e.pedido, v = !!o && !C.titulo; dSeguro.visible = dVista.visible = feixe.visible = v; dPonto.visible = false;
    if (v) { const s = o.casa.seguro, p = o.casa.porta; dSeguro.position.x = feixe.position.x = s.x; dSeguro.position.z = feixe.position.z = s.z; dVista.position.x = p.x; dVista.position.z = p.z; const br = o.bravo > 0; dVista.material.color.set(br ? 0xe5352b : 0xffc93c); dSeguro.material.color.set(br ? 0xf0a020 : 0x2fd07a); dSeguro.scale.setScalar(1 + sin(t * 4) * .04); feixe.position.y = 20; feixe.material.opacity = min(.34, hypot(e.x - s.x, e.z - s.z) * .012); }
    else if (chamariz) { dPonto.visible = true; dPonto.position.x = chamariz.x; dPonto.position.z = chamariz.z; dPonto.scale.setScalar(1 + sin(t * 5) * .1); feixe.visible = true; feixe.position.set(chamariz.x, 20, chamariz.z); feixe.material.opacity = min(.34, hypot(e.x - chamariz.x, e.z - chamariz.z) * .012); }
    feixe.material.color.set(v ? 0x2fd07a : chamariz?.cor ?? 0xffc93c);
    // o morador só aparece na porta quando a entrega está chegando
    const ch = J.pedidos.filter(o => o.dono && hypot(o.x - o.casa.porta.x, o.z - o.casa.porta.z) < 22).sort((a, b) => hypot(a.x - e.x, a.z - e.z) - hypot(b.x - e.x, b.z - e.z))[0];
    morador.visible = !!ch; humor.visible = !!ch && !C.titulo;
    if (ch) { const p = ch.casa.L.P(ch.casa.prof + .8, ch.casa.larg / 2 + 1.4), F = ch.casa.foto; morador.rotation.y = ch.casa.L.rumo; morador.position.set(p[0], ch.bravo > 0 ? Math.abs(sin(t * 14)) * .25 : 0, p[1]); morador.r.color.set(F.roupa); morador.p.color.set(F.pele); morador.h.color.set(F.cabelo); const h = ch.bravo > 0 ? 'Que bagunça é essa?!' : 'Minha comida!'; humores[h] ??= texto(h, { cor: ch.bravo > 0 ? '#ffb0a0' : '#ffffff', fonte: '46px "Lilita One", sans-serif' }); humor.material.map = humores[h]; humor.position.set(p[0], 3.3, p[1]); }
    for (let i = 0; i < NP; i++) { const p = pp[i]; if (p.t <= 0 && !p.viva) continue; p.t -= dt; p.viva = p.t > 0; p.vy -= 14 * dt; p.x += p.vx * dt; p.y = max(.1, p.y + p.vy * dt); p.z += p.vz * dt; const s = p.viva ? p.s : 0; mm.makeScale(s, s, s).setPosition(p.x, p.y, p.z); parts.setMatrixAt(i, mm); } parts.instanceMatrix.needsUpdate = true;
    pintaManchas(dt); pintaRiscos(dt);
    if (S.userData.placaCasa) S.userData.placaCasa.visible = !e.casa;
    R.render(S, cam); qualidade(dt);
  }

  // Foto da fachada para o mural: renderiza a casa de verdade num alvo pequeno.
  const fotos = new Map();
  function fotoCasa(c) {
    if (fotos.has(c.id)) return fotos.get(c.id);
    const W = 320, H = 200, rt = new THREE.WebGLRenderTarget(W, H, { samples: 4 }), k = new THREE.PerspectiveCamera(50, W / H, .5, 420), P = c.L.P(c.prof + 15, c.larg / 2 + 5), nevoa = S.fog, oc = [], hv = horaV; aplicaHora(10);
    S.traverse(o => { if (o.visible && (o.isSprite || o === feixe || o === dSeguro || o === dVista || o === morador || o === bolo || o === festa || o === caixas || o === caixasT || o === manchas || o === riscos || o === dFesta || o === dEvento || rondas.includes(o) || dColeta.includes(o) || figs.some(f => f.g === o || f.bike === o))) { o.visible = false; oc.push(o); } });
    const [ax, az] = c.L.P(c.prof / 2, c.larg / 2 + .6); k.position.set(P[0], 7.5, P[1]); k.lookAt(ax, 2.6, az); S.fog = null; sol.target.position.set(ax, 0, az); const fd = hypot(P[0] - ax, P[1] - az); sol.position.set(ax + (P[0] - ax) / fd * 40, 46, az + (P[1] - az) / fd * 40); sol.target.updateMatrixWorld(); // sol sempre de frente para a fachada
    S.userData.ceu.position.set(P[0], 0, P[1]); R.setRenderTarget(rt); R.render(S, k); const b = new Uint8Array(W * H * 4); R.readRenderTargetPixels(rt, 0, 0, W, H, b); R.setRenderTarget(null); rt.dispose(); S.fog = nevoa; horaV = -9; aplicaHora(hv); oc.forEach(o => o.visible = true);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), im = g.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = ((H - 1 - y) * W + x) * 4, j = (y * W + x) * 4; for (let q = 0; q < 3; q++) { const v = b[i + q] / 255; im.data[j + q] = 255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055); } im.data[j + 3] = 255; }
    g.putImageData(im, 0, 0); const u = cv.toDataURL('image/jpeg', .85); fotos.set(c.id, u); return u;
  }
  // posição na tela (0..1) para as setas de destino
  function projeta(x, y, z) { alvoV.set(x, y, z).project(cam); return { x: alvoV.x * .5 + .5, y: .5 - alvoV.y * .5, atras: alvoV.z > 1 }; }
  tamanho(); addEventListener('resize', tamanho);
  return { quadro, C, estouro, mancha, fotoCasa, projeta, tamanho, R, get nivel() { return nivel; } };
}
