// O bairro: só dados e geometria 2D (x, z). Sem three.js, para rodar também em teste no Node.
// Grade de 6x6 quarteirões. Cada quarteirão é cortado por dois becos em cruz,
// que formam 4 lotes, e a frente de cada lote dá para a rua.

export const QUADRA = 40, RUA = 12, BECO = 4.5, N = 6;
export const PASSO = QUADRA + RUA;
export const METADE = (N * QUADRA + (N + 1) * RUA) / 2; // 162
export const LOTE = (QUADRA - BECO) / 2;
export const RAIO_VISTA = 14;   // o que o morador enxerga da porta
export const RAIO_SEGURO = 3;   // entrou aqui com o pedido, ninguém tira

export const ruaPos = i => -METADE + RUA / 2 + PASSO * i;
export const quadraPos = i => -METADE + RUA + QUADRA / 2 + PASSO * i;

export function sorteador(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Clientes premium: estão no mural das pizzarias. A casa de cada um é única no bairro.
const PREMIUM = [
  { nome: 'Dona Zuleide', q: [0, 0, 1, 1, 'x'], casa: { parede: 0xf58fb0, teto: 0x2f6fd0, tipo: 'piramide', enfeite: 'varal' },
    foto: { fundo: '#9fd8ff', pele: '#e8b48c', cabelo: '#c9c9d6', corte: 'coque', extra: 'oculos', roupa: '#d2447a' } },
  { nome: 'Seu Osvaldo', q: [3, 0, -1, 1, 'z'], casa: { parede: 0x3fae6a, teto: 0xf2efe6, tipo: 'laje', enfeite: 'parabolica' },
    foto: { fundo: '#ffd873', pele: '#b9764a', cabelo: '#3a2a22', corte: 'bone', extra: 'bigode', roupa: '#2c8a50' } },
  { nome: 'Kelly Cristina', q: [5, 1, -1, -1, 'z'], casa: { parede: 0x8a5bd6, teto: 0xffd23f, tipo: 'torre', enfeite: 'piscina' },
    foto: { fundo: '#c9f2d0', pele: '#d99a6c', cabelo: '#ff4fa0', corte: 'longo', extra: 'brinco', roupa: '#6a3fc0' } },
  { nome: 'Professor Nilo', q: [0, 3, 1, -1, 'z'], casa: { parede: 0xf7f4ec, teto: 0xd8392b, tipo: 'duas', enfeite: 'bandeira' },
    foto: { fundo: '#f7b38c', pele: '#8a5636', cabelo: '#1f1a18', corte: 'curto', extra: 'barba', roupa: '#f4f0e4' } },
  { nome: 'Tia Cida', q: [1, 5, 1, 1, 'x'], casa: { parede: 0xffd23f, teto: 0xf07a22, tipo: 'piramide', enfeite: 'coqueiro' },
    foto: { fundo: '#b9a5ff', pele: '#6f4329', cabelo: '#2a1a14', corte: 'cacheado', extra: 'brinco', roupa: '#ffb020' } },
  { nome: 'Magrão', q: [5, 3, 1, 1, 'x'], casa: { parede: 0x33303f, teto: 0x9be22d, tipo: 'laje', enfeite: 'som' },
    foto: { fundo: '#ff8f7a', pele: '#eec39c', cabelo: '#7ed321', corte: 'moicano', extra: 'escuro', roupa: '#1c1a24' } },
  { nome: 'Dr. Peixoto', q: [3, 4, 1, -1, 'x'], casa: { parede: 0x8fd6f0, teto: 0x1d2f6b, tipo: 'duas', enfeite: 'gnomos' },
    foto: { fundo: '#d8e0ea', pele: '#f0c8a4', cabelo: '#8a6a44', corte: 'lateral', extra: 'gravata', roupa: '#24365f' } },
  { nome: 'Vó Nair', q: [1, 1, -1, 1, 'x'], casa: { parede: 0xf07a22, teto: 0xffffff, tipo: 'torre', enfeite: 'cactos' },
    foto: { fundo: '#8fe0d2', pele: '#c98d62', cabelo: '#ffffff', corte: 'lenco', extra: 'oculos', roupa: '#1f9a8a' } },
];

const PIZZARIAS = [
  { nome: 'Dom Fornalha', q: [2, 1, 1, 1, 'z'], cor: 0xe5352b, css: '#e5352b' },
  { nome: 'Massa Bruta', q: [4, 0, 1, 1, 'z'], cor: 0x1f9a55, css: '#1f9a55' },
  { nome: 'Borda Dupla', q: [2, 3, 1, 1, 'x'], cor: 0x7a3fd0, css: '#7a3fd0' },
  { nome: 'Quatro Cantos', q: [0, 4, 1, 1, 'x'], cor: 0x1c7fd0, css: '#1c7fd0' },
  { nome: 'Dona Brasa', q: [4, 4, -1, 1, 'z'], cor: 0xd96a10, css: '#d96a10' },
];
const OFICINAS = [[0, 1, 1, -1, 'x'], [4, 2, 1, 1, 'x']];
const CASA_VENDA = [3, 5, -1, -1, 'z'];
const PRACA = [3, 2], CAMPO = [1, 4], MANSAO = [5, 5]; // quarteirões inteiros
const aberto = (a, b) => [PRACA, CAMPO, MANSAO].some(q => q[0] === a && q[1] === b);
const PREDIOS = [[1, 0, -1, -1], [3, 0, 1, -1], [4, 1, -1, 1], [2, 2, -1, 1], [5, 0, 1, 1], [0, 2, -1, 1], [5, 4, -1, 1], [1, 1, 1, -1], [3, 3, 1, -1], [2, 5, 1, 1], [4, 5, -1, -1], [0, 5, -1, 1], [1, 3, 1, 1], [4, 3, -1, 1], [2, 0, -1, 1], [1, 2, -1, -1]];

const COMUNS = ['Beto', 'Sandra', 'Edu', 'Marlene', 'Caio', 'Jussara', 'Toninho', 'Bia', 'Valdir', 'Rosana', 'Léo', 'Neide', 'Wagner', 'Paty', 'Ivo', 'Regina', 'Guga', 'Lurdes', 'Alan', 'Fátima', 'Rui', 'Solange', 'Zeca', 'Dalva', 'Igor', 'Marta', 'Ciro', 'Telma', 'Raul', 'Vera', 'Dudu', 'Célia', 'Hugo', 'Inês', 'Nico', 'Odete', 'Téo', 'Lia', 'Davi', 'Rute'];
const PAREDES = [0xe9dfcf, 0xd9c7ae, 0xc9d3cf, 0xd8b9a4, 0xbfc9d6, 0xe3d7b8, 0xcdbfd0];
const TETOS = [0xa8563f, 0x8f4a38, 0x6f6a72, 0x96705a, 0x5f6b78];

export function criarMundo() {
  const rnd = sorteador(20261);
  const caixas = [], circulos = [], casas = [], pizzarias = [], predios = [], pontos = [], arvores = [], carros = [];
  const lotes = new Map();

  const addCaixa = (a, b, h) => {
    const c = { x0: Math.min(a[0], b[0]), z0: Math.min(a[1], b[1]), x1: Math.max(a[0], b[0]), z1: Math.max(a[1], b[1]), h };
    caixas.push(c); return c;
  };
  const addArvore = (x, z, s = 1) => { arvores.push({ x, z, s }); circulos.push({ x, z, r: 0.4 * s, h: 3 }); };

  // ---- navegação: cruzamentos, meio de rua, centro de quarteirão, frente de lote ----
  const nos = [];
  const no = (x, z, tipo) => { nos.push({ id: nos.length, x, z, tipo, viz: [] }); return nos.length - 1; };
  const liga = (a, b, beco) => {
    const d = Math.hypot(nos[a].x - nos[b].x, nos[a].z - nos[b].z);
    nos[a].viz.push([b, d, beco]); nos[b].viz.push([a, d, beco]);
  };
  const cruz = [], meioH = [], meioV = [], centro = [];
  for (let i = 0; i <= N; i++) { cruz[i] = []; for (let j = 0; j <= N; j++) cruz[i][j] = no(ruaPos(i), ruaPos(j), 'cruz'); }
  for (let b = 0; b < N; b++) { meioH[b] = []; for (let j = 0; j <= N; j++) { meioH[b][j] = no(quadraPos(b), ruaPos(j), 'meio'); liga(meioH[b][j], cruz[b][j]); liga(meioH[b][j], cruz[b + 1][j]); } }
  for (let i = 0; i <= N; i++) { meioV[i] = []; for (let b = 0; b < N; b++) { meioV[i][b] = no(ruaPos(i), quadraPos(b), 'meio'); liga(meioV[i][b], cruz[i][b]); liga(meioV[i][b], cruz[i][b + 1]); } }
  for (let a = 0; a < N; a++) { centro[a] = []; for (let b = 0; b < N; b++) {
    const c = centro[a][b] = no(quadraPos(a), quadraPos(b), 'beco');
    const mansao = a === MANSAO[0] && b === MANSAO[1]; // só tem portão ao norte e ao sul
    for (const m of [meioH[a][b], meioH[a][b + 1], ...(mansao ? [] : [meioV[a][b], meioV[a + 1][b]])]) liga(c, m, true);
  } }

  // Transforma (frente, lado) do lote em coordenada do mundo. frente=0 e lado=0 é o canto dos becos.
  function lote([bi, bj, sx, sz, eixo]) {
    const cx = quadraPos(bi) + sx * BECO / 2, cz = quadraPos(bj) + sz * BECO / 2;
    const P = (f, l) => eixo === 'x' ? [cx + sx * f, cz + sz * l] : [cx + sx * l, cz + sz * f];
    const fora = eixo === 'x' ? [sx, 0] : [0, sz];
    return { bi, bj, sx, sz, eixo, P, fora, rumo: Math.atan2(fora[0], fora[1]) };
  }
  // Nó na rua em frente ao lote, ligado ao cruzamento e ao meio da mesma rua.
  function noFrente(L, lado) {
    const [x, z] = L.P(LOTE + RUA / 2, lado), n = no(x, z, 'frente');
    if (L.eixo === 'x') { const i = L.bi + (L.sx > 0 ? 1 : 0); liga(n, meioV[i][L.bj]); liga(n, cruz[i][L.bj + (L.sz > 0 ? 1 : 0)]); }
    else { const j = L.bj + (L.sz > 0 ? 1 : 0); liga(n, meioH[L.bi][j]); liga(n, cruz[L.bi + (L.sx > 0 ? 1 : 0)][j]); }
    return n;
  }
  const muros = [];
  function muro(L, de, ate) {
    const c = addCaixa(L.P(...de), L.P(...ate), 1.9); muros.push(c);
  }

  function criarCasa(q, dados) {
    const L = lote(q), prof = 9 + Math.floor(rnd() * 3) * 0.6, larg = 11 + Math.floor(rnd() * 3) * 0.8;
    const alt = dados.casa.tipo === 'torre' ? 3.8 : 3.6 + rnd() * 0.8;
    const corpo = addCaixa(L.P(0, 0), L.P(prof, larg), alt + 1.5);
    muro(L, [prof, 0], [LOTE - 2.5, 0.35]); muro(L, [0, larg], [0.35, LOTE - 2.5]);
    const meio = larg / 2, porta = L.P(prof, meio), seguro = L.P(prof + 2.7, meio);
    const casa = { id: casas.length, L, prof, larg, alt, corpo, porta: { x: porta[0], z: porta[1] }, seguro: { x: seguro[0], z: seguro[1] }, ...dados };
    casa.noRua = noFrente(L, meio);
    casa.no = no(seguro[0], seguro[1], 'porta'); liga(casa.no, casa.noRua);
    const a = L.P(prof + 5, LOTE - 2); if (!dados.premium && rnd() < 0.7) addArvore(a[0], a[1], 0.8 + rnd() * 0.5);
    casas.push(casa); lotes.set(q.slice(0, 4).join(), casa);
    return casa;
  }

  PREMIUM.forEach(c => criarCasa(c.q, { nome: c.nome, foto: c.foto, casa: c.casa, premium: true }));

  PIZZARIAS.forEach((p, i) => {
    const L = lote(p.q), larg = 15;
    addCaixa(L.P(0, 0), L.P(0.6, larg), 4.6);       // parede do fundo
    addCaixa(L.P(0, 0), L.P(11, 0.6), 4.6);         // parede do mural
    addCaixa(L.P(0.6, 0.6), L.P(3.8, 12.5), 1.2);     // balcão, forno e cozinha: ninguém entra
    muro(L, [11, 0], [LOTE - 2.5, 0.35]); muro(L, [0, larg], [0.35, LOTE - 2.5]);
    const b = L.P(6, 8.8), m = L.P(8.2, 2.4), v = L.P(13.6, 14.4);
    const pz = { id: i, ...p, L, larg, chao: [L.P(0, 0), L.P(12, larg)], balcao: { x: b[0], z: b[1] } };
    const [a0, a1] = pz.chao;
    pz.area = { x0: Math.min(a0[0], a1[0]), z0: Math.min(a0[1], a1[1]), x1: Math.max(a0[0], a1[0]), z1: Math.max(a0[1], a1[1]) };
    { const q = L.P(LOTE + 2.6, larg / 2); pz.coleta = { x: q[0], z: q[1] }; } // na Hora da Pizza, retira passando na rua
    pz.noRua = noFrente(L, 8.8); pz.no = no(b[0], b[1], 'balcao'); liga(pz.no, pz.noRua);
    pontos.push({ tipo: 'balcao', x: b[0], z: b[1], r: 3, pz }, { tipo: 'mural', x: m[0], z: m[1], r: 2.4, pz }, { tipo: 'venda', x: v[0], z: v[1], r: 2.2, pz });
    pizzarias.push(pz); lotes.set(p.q.slice(0, 4).join(), pz);
  });

  const oficinas = OFICINAS.map(q => {
    const Lo = lote(q), op = Lo.P(10, 7), o = { L: Lo, x: op[0], z: op[1] };
    addCaixa(Lo.P(0, 0), Lo.P(7, 14), 5);
    muro(Lo, [7, 0], [LOTE - 2.5, 0.35]); muro(Lo, [0, 14], [0.35, LOTE - 2.5]);
    pontos.push({ tipo: 'oficina', x: op[0], z: op[1], r: 3.2 }); lotes.set(q.slice(0, 4).join(), o); return o;
  });

  const venda = criarCasa(CASA_VENDA, { nome: 'Casa à venda', casa: { parede: 0x2bb3b0, teto: 0xffffff, tipo: 'torre', enfeite: 'placa' }, foto: null, aVenda: true });
  pontos.push({ tipo: 'casa', x: venda.seguro.x, z: venda.seguro.z, r: 3 });

  PREDIOS.forEach(q => {
    const L = lote([...q, 'x']), h = 11 + Math.floor(rnd() * 4) * 3, c = addCaixa(L.P(0, 0), L.P(13, 13), h);
    muro(L, [13, 0], [LOTE - 2.5, 0.35]); muro(L, [0, 13], [0.35, LOTE - 2.5]);
    predios.push({ c, h, cor: [0xc98f6b, 0x9fb4c4, 0xd6c08a, 0xb58fa8][Math.floor(rnd() * 4)] }); lotes.set(q.join(), c);
  });

  // Praça e campinho ocupam o quarteirão inteiro e ficam abertos.
  const bloco = ([a, b], nome) => ({ nome, x: quadraPos(a), z: quadraPos(b), no: centro[a][b] });
  const praca = bloco(PRACA, 'praça'), campo = bloco(CAMPO, 'campinho'), mansao = bloco(MANSAO, 'Mansão');
  { // mansão: muro alto em volta e dois portões
    const { x, z } = mansao, w = 19, p = 3.6, m = (a, b) => { const c = addCaixa(a, b, 2.8); c.mansao = true; muros.push(c); };
    for (const s of [-1, 1]) { m([x + s * w - 0.3, z - w], [x + s * w + 0.3, z + w]); m([x - w, z + s * w - 0.3], [x - p, z + s * w + 0.3]); m([x + p, z + s * w - 0.3], [x + w, z + s * w + 0.3]); }
    mansao.para = 'a mansão'; praca.para = 'a praça'; campo.para = 'o campinho';
    mansao.corpo = addCaixa([x + 8, z - 12], [x + 17, z + 12], 9); circulos.push({ x: x - 11, z, r: 3, h: 1 });
  }
  circulos.push({ x: praca.x + 9, z: praca.z + 9, r: 3.4, h: 1 });
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2 + 0.2, r = 13 + (k % 3) * 2; const x = praca.x + Math.cos(a) * r, z = praca.z + Math.sin(a) * r; if (Math.abs(x - praca.x) > 3 && Math.abs(z - praca.z) > 3 && Math.hypot(x - praca.x - 9, z - praca.z - 9) > 5) addArvore(x, z, 1 + (k % 4) * 0.15); }

  // Casas comuns nos lotes que sobraram.
  let c = 0;
  for (let bi = 0; bi < N; bi++) for (let bj = 0; bj < N; bj++) {
    if (aberto(bi, bj)) continue;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      if (lotes.has([bi, bj, sx, sz].join())) continue;
      const pick = a => a[Math.floor(rnd() * a.length)];
      const nome = COMUNS[c++ % COMUNS.length];
      criarCasa([bi, bj, sx, sz, rnd() < 0.5 ? 'x' : 'z'], {
        nome, casa: { parede: pick(PAREDES), teto: pick(TETOS), tipo: pick(['piramide', 'laje', 'duas']), enfeite: pick(['caixa', 'nada', 'nada', 'caixa']) },
        foto: { fundo: pick(['#d5dbe2', '#e6dcc8', '#d7e3d5']), pele: pick(['#f0c8a4', '#d99a6c', '#a9683f', '#6f4329']), cabelo: pick(['#1f1a18', '#5a3a22', '#8a6a44', '#c9c9d6']), corte: pick(['curto', 'longo', 'lateral', 'cacheado', 'bone']), extra: pick(['', '', 'oculos', 'bigode', 'brinco', 'barba']), roupa: pick(['#6d7f92', '#927a6d', '#7a926d']) },
      });
    }
  }

  // Carros estacionados: blocos encostados no meio-fio, longe do eixo da rua.
  const CORES = [0xd8392b, 0xf2efe6, 0x2f6fd0, 0x33303f, 0xffd23f, 0x7d8a96];
  for (let k = 0; k < 54; k++) {
    const vert = rnd() < 0.5, r = ruaPos(Math.floor(rnd() * (N + 1))), t = quadraPos(Math.floor(rnd() * N)) + (rnd() < 0.5 ? -1 : 1) * (7 + rnd() * 8), lado = rnd() < 0.5 ? -4.7 : 4.7;
    const x = vert ? r + lado : t, z = vert ? t : r + lado, lx = vert ? 1 : 2.1, lz = vert ? 2.1 : 1;
    if (carros.some(o => Math.hypot(o.x - x, o.z - z) < 7)) continue;
    if (nos.some(n => n.tipo === 'frente' && Math.hypot(n.x - x, n.z - z) < 6.4)) continue;
    if (pizzarias.some(p => Math.hypot(p.balcao.x - x, p.balcao.z - z) < 20)) continue;
    carros.push({ x, z, vert, cor: CORES[k % CORES.length] }); caixas.push({ x0: x - lx, z0: z - lz, x1: x + lx, z1: z + lz, h: 1.5 });
  }

  // Pedaços de pau espalhados: em becos, na praça e no campinho.
  const paus = [];
  for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) {
    if (a === MANSAO[0] && b === MANSAO[1]) continue;
    const d = rnd() < 0.5 ? [0, 11] : [11, 0], s = rnd() < 0.5 ? 1 : -1;
    paus.push({ x: quadraPos(a) + d[0] * s, z: quadraPos(b) + d[1] * s, t: 0 });
  }

  // ---- consultas ----
  function resolver(o, r) { // empurra para fora do que estiver encostando; devolve a normal ou null
    let n = null;
    for (const c of caixas) {
      if (o.x < c.x0 - r || o.x > c.x1 + r || o.z < c.z0 - r || o.z > c.z1 + r) continue;
      const px = Math.max(c.x0, Math.min(o.x, c.x1)), pz = Math.max(c.z0, Math.min(o.z, c.z1));
      let dx = o.x - px, dz = o.z - pz, d = Math.hypot(dx, dz);
      if (d >= r) continue;
      if (d > 1e-4) { dx /= d; dz /= d; o.x = px + dx * r; o.z = pz + dz * r; }
      else {
        const e = [o.x - c.x0, c.x1 - o.x, o.z - c.z0, c.z1 - o.z], k = e.indexOf(Math.min(...e));
        dx = k === 0 ? -1 : k === 1 ? 1 : 0; dz = k === 2 ? -1 : k === 3 ? 1 : 0;
        if (k === 0) o.x = c.x0 - r; if (k === 1) o.x = c.x1 + r; if (k === 2) o.z = c.z0 - r; if (k === 3) o.z = c.z1 + r;
      }
      n = { x: dx, z: dz };
    }
    for (const c of circulos) {
      const dx = o.x - c.x, dz = o.z - c.z, R = c.r + r, d = Math.hypot(dx, dz);
      if (d < R && d > 1e-4) { o.x = c.x + dx / d * R; o.z = c.z + dz / d * R; n = { x: dx / d, z: dz / d }; }
    }
    const M = METADE - r;
    if (o.x < -M) { o.x = -M; n = { x: 1, z: 0 }; } if (o.x > M) { o.x = M; n = { x: -1, z: 0 }; }
    if (o.z < -M) { o.z = -M; n = { x: 0, z: 1 }; } if (o.z > M) { o.z = M; n = { x: 0, z: -1 }; }
    return n;
  }

  // Fração do segmento até o primeiro obstáculo (1 = caminho livre). y0/y1 ligam o teste de altura (câmera).
  function raio(ax, az, bx, bz, r = 0, y0 = 0.5, y1 = 0.5) {
    const dx = bx - ax, dz = bz - az; let best = 1;
    for (const c of caixas) {
      let t0 = 0, t1 = best;
      if (Math.abs(dx) < 1e-6) { if (ax < c.x0 - r || ax > c.x1 + r) continue; }
      else { let a = (c.x0 - r - ax) / dx, b = (c.x1 + r - ax) / dx; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) continue; }
      if (Math.abs(dz) < 1e-6) { if (az < c.z0 - r || az > c.z1 + r) continue; }
      else { let a = (c.z0 - r - az) / dz, b = (c.z1 + r - az) / dz; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) continue; }
      if (Math.min(y0 + (y1 - y0) * t0, y0 + (y1 - y0) * t1) > c.h) continue;
      best = t0;
    }
    const L2 = dx * dx + dz * dz || 1e-6;
    for (const c of circulos) {
      const t = Math.max(0, Math.min(1, ((c.x - ax) * dx + (c.z - az) * dz) / L2));
      if (t < best && y0 + (y1 - y0) * t < 1.2 && Math.hypot(ax + dx * t - c.x, az + dz * t - c.z) < c.r + r) best = t;
    }
    return best;
  }
  const livre = (ax, az, bx, bz, r = 0.7) => raio(ax, az, bx, bz, r) >= 1;

  function noPerto(x, z) {
    const o = nos.map(n => [(n.x - x) ** 2 + (n.z - z) ** 2, n.id]).sort((a, b) => a[0] - b[0]);
    for (let i = 0; i < o.length; i++) { const n = nos[o[i][1]]; if (livre(x, z, n.x, n.z, 0.45)) return n.id; }
    return o[0][1];
  }
  // Dijkstra simples (menos de 200 nós). fatorBeco > 1 evita becos.
  function rota(de, para, fatorBeco = 1) {
    const D = new Float64Array(nos.length).fill(Infinity), V = new Int16Array(nos.length).fill(-1), F = new Uint8Array(nos.length);
    D[de] = 0;
    for (;;) {
      let u = -1, m = Infinity;
      for (let i = 0; i < D.length; i++) if (!F[i] && D[i] < m) { m = D[i]; u = i; }
      if (u < 0 || u === para) break;
      F[u] = 1;
      for (const [v, d, beco] of nos[u].viz) { const c = m + d * (beco ? fatorBeco : 1); if (c < D[v]) { D[v] = c; V[v] = u; } }
    }
    const r = []; for (let u = para; u >= 0; u = V[u]) r.push(nos[u]); return r.reverse();
  }

  // Está num beco? Devolve onde a linha seria esticada, de muro a muro.
  function beco(x, z, rumo) {
    for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) {
      if (aberto(a, b)) continue;
      const dx = x - quadraPos(a), dz = z - quadraPos(b), m = BECO / 2, lim = QUADRA / 2 - 3;
      if (Math.abs(dx) > lim || Math.abs(dz) > lim) continue;
      const v = Math.abs(dx) < m, h = Math.abs(dz) < m; if (!v && !h) continue;
      if (v && h) return null; // no miolo não há parede para amarrar
      return v ? { x0: quadraPos(a) - m, z0: z, x1: quadraPos(a) + m, z1: z } : { x0: x, z0: quadraPos(b) - m, x1: x, z1: quadraPos(b) + m };
    }
    return null;
  }

  return { casas, pizzarias, oficinas, venda, mansao, predios, muros, arvores, carros, paus, pontos, praca, campo, caixas, circulos, nos, centro, resolver, raio, livre, noPerto, rota, beco };
}
