// Os entregadores: cabeça grande, mão grande, tênis grande, e cada um com uma silhueta que se reconhece de costas.
import * as THREE from '../vendor/three.module.min.js';
import { Lote3D, toonVivo, TRACO, BOX, CIL, TRONCO, CONE, BOLA, BOLONA, ARO, tom } from './estilo.js';
const { PI, sin, cos } = Math, NANQUIM = 0x1d1626, BRANCO = 0xffffff;

// alt e larg esticam o corpo; olho muda o tamanho do olho; bravo inclina a sobrancelha
const GENTE = {
  'Você': { pele: 0xe0a070, cabelo: 0x3a2320, corte: 'bone', chapeu: 0xffc93c, calca: 0x2b3f8f, tenis: 0xffffff, faixa: 0xfff8ea, boca: 'sorriso' },
  Juninho: { pele: 0xf0c09a, cabelo: 0xd8481c, corte: 'topete', calca: 0x26324f, tenis: 0x2fd0c0, faixa: 0xffd23f, alt: 1.1, larg: .84, boca: 'dentao', extra: 'fone' },
  Tati: { pele: 0xb9764a, cabelo: 0xff4fa0, corte: 'cachos', calca: 0x5a2fb0, tenis: 0xffe14a, faixa: 0xffffff, alt: .96, boca: 'sorriso', extra: 'brinco' },
  Bigode: { pele: 0xd99a6c, cabelo: 0x2a1a16, corte: 'careca', calca: 0x3a4a3a, tenis: 0x8a5a3c, faixa: 0xf2e2c0, larg: 1.22, bravo: .3, extra: 'bigode' },
  'Paçoca': { pele: 0x8a5636, cabelo: 0x1f1512, corte: 'cuia', calca: 0xb5402c, tenis: 0xffffff, faixa: 0xc0632c, alt: .84, larg: 1.1, olho: 1.15, boca: 'lingua' },
  Nando: { pele: 0xf0c8a4, cabelo: 0x20d0ff, corte: 'moicano', calca: 0x1f1c2a, tenis: 0xe5352b, faixa: 0x9be22d, bravo: .2, boca: 'risco', extra: 'escuro' },
  Lu: { pele: 0xd99a6c, cabelo: 0x4a1fa0, corte: 'rabo', calca: 0x2a2440, tenis: 0xff8fd0, faixa: 0x9be22d, bravo: .25, larg: .92, boca: 'sorriso' },
  Marreta: { pele: 0xb9764a, cabelo: 0xe5352b, corte: 'capacete', calca: 0x5b5566, tenis: 0x1d1a24, faixa: 0xe5352b, alt: 1.08, larg: 1.32, olho: .75, bravo: .45, boca: 'risco' },
  'Kikão': { pele: 0x6f4329, cabelo: 0x1f1512, corte: 'black', chapeu: 0xffe14a, calca: 0x1c4fb0, tenis: 0xffffff, faixa: 0xffe14a, alt: 1.14, larg: .94, boca: 'sorriso' },
  Deise: { pele: 0xf0c8a4, cabelo: 0x1f9a8a, corte: 'marias', calca: 0xff7a5a, tenis: 0xffffff, faixa: 0xffffff, alt: .92, olho: 1.1, boca: 'sorriso', extra: 'oculos' },
  'Zóio': { pele: 0xe0a070, cabelo: 0x7a4a2a, corte: 'gorro', chapeu: 0x7a3fd0, calca: 0x4a4458, tenis: 0xff8a3c, faixa: 0x7a3fd0, larg: .88, olho: 1.5, boca: 'o' },
  guarda: { pele: 0xd99a6c, cabelo: 0x2a1a16, corte: 'quepe', chapeu: 0x14285f, calca: 0x14285f, tenis: 0x1d1a24, larg: 1.12, bravo: .3, boca: 'risco', extra: 'bigode' },
};

const ESPETO = (L, x, y, z, r, h, cor, rx = 0, rz = 0) => L.põe(CONE, x, y, z, r, h, r, cor, 0, rx, rz);
function cabelo(L, v, roupa) {
  const c = v.cabelo, k = v.chapeu, cuia = (cor, r = .45) => L.põe(BOLONA, 0, 2.04, -.07, r, .33, r * .96, cor);
  switch (v.corte) {
    case 'bone': L.bola(0, 1.86, -.12, .43, .3, .38, c); cuia(k, .46); L.caixa(0, 1.98, .46, .56, .09, .42, k); L.bola(0, 2.38, -.07, .07, .05, .07, 0xe5352b); break;
    case 'topete': cuia(c); for (const [x, y, z, a, b] of [[0, 2.42, .16, .75, 0], [-.2, 2.38, .06, .5, .35], [.2, 2.38, .06, .5, -.35], [0, 2.42, -.18, -.5, 0]]) ESPETO(L, x, y, z, .19, .5, c, a, b); break;
    case 'cachos': for (const [x, y, z, r] of [[0, 2.4, -.05, .34], [-.38, 2.22, -.05, .29], [.38, 2.22, -.05, .29], [-.48, 1.88, -.14, .27], [.48, 1.88, -.14, .27], [0, 2.1, -.4, .36], [-.3, 1.76, -.36, .27], [.3, 1.76, -.36, .27], [0, 2.3, .26, .2]]) L.bola(x, y, z, r, r, r, c); break;
    case 'careca': for (const s of [-1, 1]) L.bola(s * .37, 1.86, -.12, .12, .2, .26, c); L.bola(0, 1.76, -.33, .34, .16, .14, c); break;
    case 'cuia': L.põe(BOLONA, 0, 2.02, -.05, .5, .38, .48, c); break;
    case 'moicano': for (let i = 0; i < 5; i++) { const a = -.7 + i * .5; ESPETO(L, 0, 1.92 + cos(a) * .55, -sin(a) * .5, .15, .46, c, -a); } break;
    case 'rabo': cuia(c, .46); L.cil(0, 2.02, -.5, .12, .14, v.faixa, PI / 2); L.bola(0, 2.05, -.72, .22, .24, .24, c); L.bola(0, 1.76, -.86, .18, .28, .18, c); ESPETO(L, 0, 1.42, -.84, .13, .44, c, PI); break;
    case 'capacete': L.põe(BOLONA, 0, 2, -.08, .54, .48, .54, c); L.caixa(0, 2.24, .4, .72, .16, .3, NANQUIM, 0, -.4); L.caixa(0, 2.5, -.08, .16, .1, .7, BRANCO); break;
    case 'black': L.põe(BOLONA, 0, 2.22, -.14, .66, .56, .58, c); L.cil(0, 1.99, 0, .43, .13, k); break;
    case 'marias': cuia(c, .46); for (const s of [-1, 1]) { L.bola(s * .54, 2.22, -.1, .26, .26, .26, c); L.bola(s * .66, 1.94, -.1, .17, .24, .17, c); L.bola(s * .4, 2.16, -.08, .1, .1, .1, 0xffe14a); } break;
    case 'gorro': cuia(k, .47); L.põe(CIL, 0, 2.04, -.03, .47, .15, .46, tom(k, 1.5)); L.bola(0, 2.44, -.07, .15, .15, .15, 0xffe14a); break;
    case 'quepe': L.bola(0, 1.9, -.12, .42, .26, .36, c); L.cil(0, 2.02, -.02, .43, .16, tom(k, .7)); L.põe(CIL, 0, 2.24, .02, .56, .16, .56, k); L.caixa(0, 2, .44, .5, .07, .26, NANQUIM); L.caixa(0, 2.1, .42, .16, .16, .06, 0xffc93c); break;
  }
}

export function fazBoneco(nome, cor, guarda) {
  const v = GENTE[guarda ? 'guarda' : nome] ?? GENTE['Você'], mat = toonVivo(), corpo = new THREE.Group(), pele = v.pele, parte = (fn, pai = corpo) => { const L = new Lote3D(); fn(L); const m = L.malha(mat, TRACO); pai.add(m); return m; };
  corpo.scale.set(v.larg ?? 1, v.alt ?? 1, v.larg ?? 1);
  parte(L => {
    L.põe(TRONCO, 0, 1.14, 0, .38, .72, .32, cor); L.traco = false; L.põe(CIL, 0, 1.2, 0, .352, .13, .3, v.faixa ?? 0xffc93c); L.traco = undefined; L.põe(CIL, 0, .78, 0, .37, .16, .31, v.calca);
    L.põe(BOLONA, 0, 1.86, 0, .43, .42, .4, pele); for (const s of [-1, 1]) L.bola(s * .42, 1.84, 0, .1, .13, .08, pele); L.bola(0, 1.76, .41, .08, .07, .08, tom(pele, .82));
    cabelo(L, v, cor); L.traco = false;
    const b = v.boca, y = 1.6; // boca
    if (b === 'sorriso') { L.caixa(0, y - .02, .36, .24, .1, .06, 0x5a1420); L.caixa(0, y + .04, .37, .22, .04, .06, BRANCO); } else if (b === 'dentao') { L.caixa(0, y, .36, .24, .08, .06, 0x5a1420); L.caixa(0, y - .05, .38, .12, .12, .05, BRANCO); } else if (b === 'lingua') { L.caixa(0, y, .36, .24, .07, .06, 0x5a1420); L.bola(.05, y - .02, .39, .07, .09, .04, 0xff5a7a); } else if (b === 'o') L.bola(0, y + .02, .37, .07, .09, .04, 0x5a1420); else L.caixa(0, y, .37, .2, .05, .05, 0x5a1420);
    L.traco = true;
    if (v.extra === 'bigode') for (const s of [-1, 1]) L.põe(BOLA, s * .15, 1.67, .4, .2, .09, .1, v.cabelo, 0, 0, s * -.3);
    if (v.extra === 'fone') { for (const s of [-1, 1]) L.põe(CIL, s * .46, 1.86, 0, .17, .14, .17, 0x2fd0c0, 0, 0, PI / 2); for (let i = 0; i < 7; i++) { const a = PI * i / 6; L.caixa(cos(a) * .47, 1.92 + sin(a) * .42, -.02, .14, .1, .1, 0x26324f, 0, 0, a + PI / 2); } }
    if (v.extra === 'brinco') for (const s of [-1, 1]) L.bola(s * .46, 1.66, .06, .08, .08, .04, 0xffe14a);
    if (guarda) { L.caixa(.16, 1.24, .33, .15, .17, .06, 0xffc93c); L.põe(CIL, 0, .86, 0, .385, .08, .325, NANQUIM); }
  });
  const e = v.olho ?? 1, olhos = parte(L => {
    if (v.extra === 'escuro') { L.traco = true; for (const s of [-1, 1]) L.caixa(s * .18, 1.82, .38, .3, .18, .12, NANQUIM); L.caixa(0, 1.92, .38, .5, .05, .1, NANQUIM); L.traco = false; for (const s of [-1, 1]) L.caixa(s * .18 - .06, 1.92, .445, .08, .04, .02, 0x9adfff, 0, 0, .3); return; }
    for (const s of [-1, 1]) {
      const x = s * .165; L.traco = true; L.põe(BOLONA, x, 1.89, .33, .145 * e, .175 * e, .09 * e, BRANCO); L.traco = false;
      L.bola(x - s * .02, 1.88, .33 + .075 * e, .075, .1, .04, NANQUIM); L.bola(x - s * .02 + .03, 1.93, .36 + .085 * e, .026, .03, .02, BRANCO);
      L.traco = true; L.caixa(x, 1.89 + .19 * e, .37, .24, .06, .07, tom(v.cabelo, .7), 0, 0, s * (v.bravo ?? -.15)); L.traco = undefined;
      if (v.extra === 'oculos') L.põe(ARO, x, 1.89, .42, .5, .52, .52, 0xe5352b, PI / 2);
    }
  });
  const tonto = parte(L => { L.traco = false; for (const s of [-1, 1]) for (const r of [-1, 1]) L.caixa(s * .17, 1.86, .4, .28, .07, .06, NANQUIM, 0, 0, r * PI / 4); }); tonto.visible = false; // olho em X no chão
  const membro = (x, y, fn) => { const p = new THREE.Group(); p.position.set(x, y, 0); parte(fn, p); corpo.add(p); return p; };
  const braco = L => { L.põe(TRONCO, 0, -.13, 0, .17, .32, .17, cor); L.cil(0, -.52, 0, .095, .3, pele); L.bola(0, -.6, .02, .16, .16, .15, pele); };
  const perna = L => { L.põe(CIL, 0, -.16, 0, .18, .34, .18, v.calca); L.cil(0, -.56, 0, .11, .28, pele); L.cil(0, -.6, 0, .125, .14, BRANCO); L.bola(0, -.63, .08, .18, .14, .3, v.tenis); L.traco = true; L.caixa(0, -.77, .08, .34, .08, .58, v.tenis === BRANCO ? 0xe5352b : BRANCO); };
  return { corpo, mat, olhos, tonto, bE: membro(.43, 1.42, braco), bD: membro(-.43, 1.42, braco), pE: membro(.19, .8, perna), pD: membro(-.19, .8, perna) };
}

// Bikes: quadro grosso, pneu gordo e cesta na frente
export function fazBike(v, i) {
  const g = new THREE.Group(), mat = toonVivo(), c = v.cor, junta = fn => { const L = new Lote3D(); fn(L); return L.malha(mat, TRACO); };
  g.rodas = [.62, -.62].map(z => { const r = new THREE.Group(); r.position.set(0, .4, z); r.rotation.order = 'YXZ'; r.add(junta(L => { if (v.motor) { L.põe(CIL, 0, 0, 0, .38, .24, .38, NANQUIM, 0, 0, PI / 2); L.põe(CIL, 0, 0, 0, .18, .28, .18, 0xf2efe6, 0, 0, PI / 2); return; } L.põe(ARO, 0, 0, 0, 1.12, 1.08, 1.08, 0x2a2433); L.traco = false; for (const a of [0, PI / 3, -PI / 3]) L.caixa(0, -.025, 0, .035, .05, .68, 0xe8e2d4, 0, a); L.bola(0, 0, 0, .09, .09, .09, 0xffc93c); })); g.add(r); return r; });
  g.add(junta(L => {
    const cx = (x, y, z, sx, sy, sz, cor, rx) => L.põe(BOX, x, y, z, sx, sy, sz, cor, 0, rx);
    if (v.motor) { cx(0, .5, 0, .46, .2, 1, c); cx(0, .76, -.42, .5, .5, .72, c); cx(0, 1.05, -.36, .44, .14, .74, NANQUIM); cx(0, .86, .56, .52, .8, .16, c); L.põe(BOLA, 0, 1.18, .66, .16, .16, .12, 0xffe9a0); cx(0, .72, -.8, .3, .12, .06, 0xffb020); }
    else { L.traco = true; cx(0, .76, .05, .11, .12, .98, c); cx(0, .6, -.22, .11, .5, .11, c, -.2); cx(0, .52, .16, .11, .11, .84, c, -.55); cx(0, .46, -.4, .1, .09, .5, c, .1); L.põe(BOLA, 0, .99, -.28, .17, .08, .24, NANQUIM); cx(0, .92, .84, .46, .3, .36, i ? 0xffc93c : 0xb98a52); if (i === 2) cx(0, .58, .1, .2, .26, .44, 0xffe14a); }
    L.traco = true; cx(0, 1.12, .52, .74, .09, .09, NANQUIM); cx(0, .82, .57, .09, .6, .09, c); for (const s of [-1, 1]) L.bola(s * .38, 1.12, .5, .07, .07, .1, 0xe5352b);
  })); return g;
}
