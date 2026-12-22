// Bots: decidem 5 vezes por segundo (pensar) e dirigem a cada quadro (dirigir).
// Papéis: honesto pega fila, ladrão persegue, emboscador já decorou as casas e espera perto delas.
import { CFG, dif, dist } from './regras.js';
import { RAIO_VISTA, quadraPos } from './mundo.js';

const { hypot, atan2, sin, cos, abs, min } = Math;

function irPara(J, a, noId, chave) {
  const b = a.bot; if (b.chave === chave && b.rota.length && b.tRota > 0) return;
  b.chave = chave; b.tRota = 6 + J.rnd() * 3;
  b.rota = J.mundo.rota(J.mundo.noPerto(a.x, a.z), noId, 0.45 + J.rnd() * 0.9);
}
function irAte(J, a, p, chave) { // ponto qualquer: rota até o nó mais perto e depois direto
  const b = a.bot; if (b.chave === chave && b.tRota > 0) return;
  b.chave = chave; b.tRota = 0.9; const M = J.mundo;
  b.rota = M.livre(a.x, a.z, p.x, p.z) ? [p] : [...M.rota(M.noPerto(a.x, a.z), M.noPerto(p.x, p.z)), p];
}
const muda = (b, est, t = 0, mais = {}) => { b.est = est; b.t = t; b.rota = []; b.chave = ''; b.perto = 0; Object.assign(b, mais); };

const cacadores = (J, o) => J.atores.filter(a => a.bot && a.bot.est === 'caca' && a.bot.alvo === o).length;
const maxCac = (J, o) => o.dono === J.eu ? 2 : 3;

function golpes(J, a, alvo, o) {
  const b = a.bot, r = J.rnd, d = dist(a, alvo), ang = abs(dif(atan2(alvo.x - a.x, alvo.z - a.z), a.rumo));
  if (alvo.imune > 0 && o.protegido > 0) return;
  const f = (alvo === J.eu ? 0.6 : 1) * CFG.agressao; // contra a pessoa, erram um pouco mais
  if (d < 2.6 && ang < 2) {
    b.perto += 0.2; if (b.perto < 0.3) return; const x = r();
    const naPorta = dist(alvo, o.casa.porta) < RAIO_VISTA + 1; // perto da casa preferem puxar: briga cancela
    const pRoubo = (naPorta ? 0.42 : 0.26) * f, pChute = (naPorta ? 0.12 : 0.42) * f;
    if (x < pRoubo && o.protegido <= 0) a.input.rouba = true; else if (x < pRoubo + pChute && alvo.imune <= 0) a.input.chuta = true;
  } else {
    b.perto = 0;
    if (a.turbo >= 1 && d > 5 && d < 15 && ang < 0.35 && r() < 0.1 * f && J.mundo.livre(a.x, a.z, alvo.x, alvo.z)) a.input.turbo = true;
    if (a.paus && d > 5 && d < 15 && ang < 0.4 && alvo.imune <= 0 && r() < 0.14 * f && J.mundo.livre(a.x, a.z, alvo.x, alvo.z, 0.2)) { a.input.lanca = true; a.input.mira = a.rumo; }
  }
}

export function pensar(J, a, dt) {
  const b = a.bot, r = J.rnd, M = J.mundo; b.tRota = (b.tRota || 0) - dt; b.t -= dt;
  if (a.caido > 0) return;

  if (a.pedido) { // com pedido na mão, só pensa em entregar
    if (b.est !== 'entrega') muda(b, 'entrega');
    irPara(J, a, a.pedido.casa.no, 'casa' + a.pedido.id);
    if (b.fuga && a.linhas && r() < 0.12 && M.beco(a.x, a.z)) a.input.linha = true; // fecha o beco atrás de si
    if (a.turbo >= 1 && r() < 0.25 && J.atores.some(x => x !== a && x.caido <= 0 && !x.pedido && dist(a, x) < 5.5)) a.input.turbo = true;
    b.fuga = J.atores.some(x => x !== a && x.caido <= 0 && dist(a, x) < 6);
    return;
  }
  if (b.est === 'entrega') muda(b, 'ocioso');

  const chamado = a.senha && a.senha.z.chamada?.a === a;
  if (b.est !== 'buscar') { // pedido caído por perto vale mais que qualquer plano
    const solto = J.pedidos.find(o => !o.dono && !o.noBalcao && dist(a, o) < (o.ultimo === a ? 30 : b.papel === 'honesto' ? 14 : 40));
    if (solto && b.est !== 'pegar' && r() < 0.5) muda(b, 'pegar', 12, { alvo: solto });
  }
  if (chamado && b.est !== 'pegar') { if (b.est !== 'buscar') muda(b, 'buscar', 30); }

  switch (b.est) {
    case 'ocioso': {
      if (b.t > 0) break;
      const x = r(), soltos = J.pedidos.filter(o => o.dono && o.dono !== a && cacadores(J, o) < maxCac(J, o));
      const alvo = soltos.filter(o => dist(a, o.dono) < 75).sort((p, q) => dist(a, p.dono) - dist(a, q.dono))[0];
      const emb = soltos.find(o => o.casa.premium && b.sabe && dist(o, o.casa.porta) > 40);
      if (b.papel === 'emboscador' && emb && x < 0.9) { muda(b, a.linhas && r() < 0.6 ? 'armar' : 'emboscada', 40, { alvo: emb, lugar: null }); break; }
      if (b.papel === 'ladrao' && alvo && x < 0.92) { muda(b, 'caca', 34, { alvo }); break; }
      if (a.senha) { muda(b, 'espera', 8); break; }
      if (x < (b.papel === 'honesto' ? 0.95 : 0.3)) {
        const z = [...J.pizz].sort((p, q) => dist(a, p.p.balcao) + p.fila.length * 45 - dist(a, q.p.balcao) - q.fila.length * 45)[r() < 0.75 ? 0 : 1];
        J.pedirSenha(a, z); muda(b, 'espera', 6 + r() * 6);
      } else muda(b, 'espera', 9);
      break;
    }
    case 'buscar': { // o balcão entrega sozinho quando o dono da senha chega
      const z = a.senha?.z; if (!z || b.t <= 0) { muda(b, 'ocioso', 1); break; }
      irPara(J, a, z.p.no, b.est + z.id);
      break;
    }
    case 'espera': { // passeia perto; quem não é honesto fica de olho em quem passa
      if (b.papel !== 'honesto' || r() < 0.02) {
        const o = J.pedidos.find(o => o.dono && o.dono !== a && dist(a, o.dono) < 45 && cacadores(J, o) < maxCac(J, o));
        if (o && r() < 0.5) { muda(b, 'caca', 14, { alvo: o }); break; }
      }
      if (b.t <= 0) { muda(b, a.senha && r() < 0.6 ? 'espera' : 'ocioso', a.senha ? 7 : 0.5); break; }
      if (!b.rota.length) { const c = M.nos.filter(n => n.tipo !== 'porta' && n.tipo !== 'balcao' && dist(n, a) < 60 && dist(n, a) > 15 && (b.papel === 'honesto' || J.pizz.some(z => dist(n, z.p.balcao) < 34))); if (c.length) irPara(J, a, c[Math.floor(r() * c.length)].id, 'p' + r()); else irPara(J, a, J.pizz[Math.floor(r() * 3)].p.noRua, 'z' + r()); }
      break;
    }
    case 'pegar': {
      const o = b.alvo; if (!J.pedidos.includes(o) || o.dono || b.t <= 0) { muda(b, o.dono && b.papel !== 'honesto' && J.pedidos.includes(o) ? 'caca' : 'ocioso', o.dono ? 12 : 0.5); break; }
      irAte(J, a, o, 'solto' + o.id); break;
    }
    case 'caca': {
      const o = b.alvo, t = o.dono; if (!J.pedidos.includes(o) || !t || t === a || b.t <= 0) { muda(b, 'ocioso', 2 + r() * 3); break; }
      if (J.seguro(t)) { muda(b, 'ocioso', 2); break; }
      const d = dist(a, t), k = min(1.1, d / 14), p = { x: t.x + t.vx * k, z: t.z + t.vz * k };
      irAte(J, a, M.livre(t.x, t.z, p.x, p.z) ? p : { x: t.x, z: t.z }, 'c' + Math.floor(J.t / 0.4)); b.tRota = 0.4;
      golpes(J, a, t, o); break;
    }
    case 'armar': { // estica a linha num beco do quarteirão do cliente
      const o = b.alvo; if (!J.pedidos.includes(o) || !o.dono || b.t <= 0 || !a.linhas) { muda(b, 'emboscada', 25, { alvo: o }); break; }
      if (!b.lugar) { const L = o.casa.L, s = r() < 0.5; b.lugar = { x: quadraPos(L.bi) + (s ? L.sx * 9 : 0), z: quadraPos(L.bj) + (s ? 0 : L.sz * 9) }; }
      irAte(J, a, b.lugar, 'arma' + o.id);
      if (dist(a, b.lugar) < 1.6) { a.input.linha = true; muda(b, 'emboscada', 25, { alvo: o }); }
      break;
    }
    case 'emboscada': {
      const o = b.alvo; if (!J.pedidos.includes(o) || !o.dono || o.dono === a || b.t <= 0) { muda(b, 'ocioso', 1); break; }
      if (dist(o.dono, a) < 26) { muda(b, 'caca', 14, { alvo: o }); break; }
      const c = o.casa, n = M.nos[c.noRua], [i, j] = c.L.eixo === 'x' ? [0, 1] : [1, 0];
      irAte(J, a, { x: n.x + i * 13 * -c.L.sx, z: n.z + j * 13 * -c.L.sz }, 'emb' + o.id); break;
    }
  }
}

export function dirigir(J, a, dt) {
  const b = a.bot, i = a.input, M = J.mundo; i.mx = i.mz = 0; i.corre = false;
  if (a.caido > 0) return;
  if (a.pedido && J.seguro(a) && dist(a, a.pedido.casa.seguro) < 1.4) { b.parado = 0; return; }
  // corta caminho quando já enxerga o ponto seguinte
  b.tVe = (b.tVe || 0) - dt;
  if (b.tVe <= 0) { b.tVe = 0.15; while (b.rota.length > 1 && (hypot(b.rota[0].x - a.x, b.rota[0].z - a.z) < 2.2 || M.livre(a.x, a.z, b.rota[1].x, b.rota[1].z, 0.8))) b.rota.shift(); }
  const p = b.rota[0]; if (!p) { b.parado = 0; return; }
  const dx = p.x - a.x, dz = p.z - a.z, d = hypot(dx, dz), fim = b.rota.length === 1;
  if (d < (fim ? 0.9 : 2.2)) { b.rota.shift(); return; }
  let ang = atan2(dx, dz);
  // travou? sai de lado por um instante
  b.parado = hypot(a.vx, a.vz) < 0.8 && a.monta <= 0 ? (b.parado || 0) + dt : 0;
  if (b.parado > 0.9) { b.travou = (b.travou || 0) + 1; b.desvio = 0.5; b.lado = J.rnd() < 0.5 ? 2 : -2; b.parado = 0; b.tRota = 0; }
  if (b.desvio > 0) { b.desvio -= dt; ang += b.lado; }
  const freia = fim && b.est !== 'caca' ? min(1, d / 4 + 0.2) : 1, cap = 0.96 * freia;
  i.mx = sin(ang) * cap; i.mz = cos(ang) * cap;
  i.corre = (b.est === 'caca' && a.folego > 0.05) || (!!a.pedido && b.fuga) || b.est === 'buscar';
}
