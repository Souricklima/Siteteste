// Regras do jogo. Não conhece tela nem teclado: recebe "input" de cada jogador e avança o tempo.
// Um bot e uma pessoa usam exatamente o mesmo input, o que facilita trocar bots por rede depois.
import { RAIO_VISTA, RAIO_SEGURO } from './mundo.js';
import { pensar, dirigir } from './bots.js';

// ------- números para ajustar o equilíbrio -------
export const CFG = {
  agressao: 1,             // multiplica a chance de golpe dos bots
  maxPedidos: 4,            // pedidos vivos ao mesmo tempo (são 9 jogadores)
  novoPedido: [12, 18],      // segundos entre pedidos em cada pizzaria
  tempoChamada: 35,         // para voltar ao balcão quando a senha é chamada
  chancePremium: 0.75,
  pesoCarga: 0.8,          // quem carrega pedido anda mais devagar: dá para alcançar
  folegoCarga: 1.7,         // e cansa mais rápido
  turboVel: 1.75, turboDura: 1.6, turboRecarga: 8, // arranque da bike; pegar um pedido recarrega na hora
  distMin: 100,              // distância mínima da pizzaria até o cliente
  tombo: 1.2, lento: 3, imune: 1.8, lentidao: 0.5,
  chuteAPe: 3, chuteBike: 2.5, esperaChute: 1.1,
  alcanceRoubo: 3, velRoubo: 4.5, esperaRoubo: 1.4, protecaoRoubo: 1.6,
  dano: { chute: 24, pau: 18, linha: 30, roubo: 8 }, // tira da barra do pedido
  velPau: 23, maxPaus: 3,
  bravo: 6, avisos: 2,      // segundos de porta fechada; brigas na porta até cancelar
  entrega: 1.1, pedidoNoChao: 45,
  parteDono: 0.25,          // quanto o dono da pizzaria ganha de cada entrega
};
export const PRATOS = [
  { nome: 'Calzone', vida: 140, gorjeta: 20, cor: 0xd99a4e, dica: 'aguenta pancada' },
  { nome: 'Pizza família', vida: 100, gorjeta: 32, cor: 0xe8d3ae, dica: 'resistência média' },
  { nome: 'Pizza doce', vida: 70, gorjeta: 46, cor: 0xf58fb0, dica: 'delicada' },
  { nome: 'Bolo de festa', vida: 45, gorjeta: 72, cor: 0xffffff, dica: 'muito frágil' },
];
export const VEICULOS = [
  { nome: 'Bike velha', vel: 10.6, acel: 8, preco: 0, cor: 0x8a8f98 },
  { nome: 'Bike de marcha', vel: 11.8, acel: 10, preco: 180, cor: 0x2f6fd0 },
  { nome: 'Bike elétrica', vel: 13, acel: 13, preco: 450, cor: 0x1fb58a },
  { nome: 'Motoneta', vel: 14.6, acel: 14, preco: 1000, cor: 0xe5352b, motor: true },
];
export const PRECO_CASA = 700, PRECO_PIZZARIA = 1600;

const BOTS = [
  ['Juninho', 0xff7a1a, 'honesto'], ['Tati', 0xff4fa0, 'ladrao'], ['Bigode', 0x7a4a2a, 'emboscador'], ['Paçoca', 0xe0b050, 'honesto'],
  ['Nando', 0x3b6fe0, 'ladrao'], ['Lu', 0x8a5bd6, 'emboscador'], ['Marreta', 0x34313f, 'ladrao'], ['Kikão', 0x35a56a, 'honesto'],
];

const { hypot, atan2, sin, cos, min, max, abs, PI } = Math;
export const dif = (a, b) => { let d = (a - b) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; };
export const dist = (a, b) => hypot(a.x - b.x, a.z - b.z);

export function criarJogo(mundo, { rnd = Math.random, salvo = {} } = {}) {
  const J = {
    mundo, rnd, t: 0, atores: [], pedidos: [], linhas: [], voando: [], eventos: [], proxPedido: 1,
    pizz: mundo.pizzarias.map((p, i) => ({ p, id: i, nome: p.nome, fila: [], prox: 1 + Math.floor(rnd() * 40), pronto: null, chamada: null, t: 1 + i * 2.5, dono: null })),
    totais: { pedidos: 0, entregas: 0, roubadas: 0, cancelados: 0, destruidos: 0, perdidos: 0, chutes: 0, roubos: 0, paus: 0, linhas: 0 },
  };
  const emite = (tipo, d = {}) => J.eventos.push({ tipo, ...d });

  const novoAtor = (nome, cor, x, z, bot) => ({
    id: J.atores.length, nome, cor, x, z, rumo: 0, v: 0, vx: 0, vz: 0, kx: 0, kz: 0, modo: 'bike', veic: 0,
    folego: 1, cansado: false, turbo: 1, tTurbo: 0, querBike: true, caido: 0, lento: 0, imune: 0, monta: 0, cdChute: 0, cdRoubo: 0, cdPau: 0, cdLinha: 0, cdBatida: 0,
    paus: 1, linhas: 1, maxLinhas: 1, estrago: 0, tEstrago: 0, pedido: null, senha: null, entrega: 0,
    dinheiro: 0, casa: false, bike: { x, z, rumo: 0 }, bot, anim: { chute: 0, pau: 0, roubo: 0 },
    input: { mx: 0, mz: 0, corre: false }, stats: { proprias: 0, roubadas: 0, ganho: 0, tombos: 0, tentou: 0, turbos: 0, roubos: 0, derrubou: 0, senhas: 0, tEspera: 0, tCarga: 0, tTotal: 0 },
  });
  const ini = mundo.pizzarias[0].L.P(19, 4);
  const eu = novoAtor('Você', 0xffffff, ini[0], ini[1], null);
  Object.assign(eu, { dinheiro: salvo.dinheiro || 0, veic: min(salvo.veic || 0, VEICULOS.length - 1), casa: !!salvo.casa });
  if (eu.casa) eu.linhas = eu.maxLinhas = 2;
  J.atores.push(eu); J.eu = eu;
  (salvo.pizz || []).forEach(i => { if (J.pizz[i]) J.pizz[i].dono = eu; });
  BOTS.forEach(([nome, cor, papel], i) => {
    const n = mundo.nos.filter(n => n.tipo === 'cruz')[(i * 7 + 3) % 25];
    const a = novoAtor(nome, cor, n.x + (i % 2 ? 2 : -2), n.z, { papel, est: 'ocioso', t: i * 0.4, tick: i * 0.025, rota: [], perto: 0, sabe: papel === 'emboscador' || rnd() < 0.4 });
    a.veic = papel === 'ladrao' ? 1 : 0; J.atores.push(a);
  });

  // ---------- pedidos e pizzarias ----------
  const ativos = () => J.pedidos.length;
  function novoPedido(pz) {
    const usados = new Set(J.pedidos.map(o => o.casa.id));
    const longe = mundo.casas.filter(c => !c.aVenda && !usados.has(c.id) && dist(c.porta, pz.p.balcao) > CFG.distMin);
    const prem = longe.filter(c => c.premium), lista = rnd() < CFG.chancePremium && prem.length ? prem : longe.filter(c => !c.premium);
    const casa = lista[Math.floor(rnd() * lista.length)];
    const r = rnd(), prato = PRATOS[r < 0.22 ? 0 : r < 0.6 ? 1 : r < 0.84 ? 2 : 3];
    const d = dist(casa.porta, pz.p.balcao);
    const o = { id: J.proxPedido++, casa, prato, vida: prato.vida, max: prato.vida, base: prato.gorjeta * (0.55 + d / 220) * (casa.premium ? 1.25 : 1), pz, dono: null, tirou: null, ultimo: null, roubado: false, x: pz.p.balcao.x, z: pz.p.balcao.z, vx: 0, vz: 0, chao: 0, bravo: 0, brigas: 0, protegido: 0, noBalcao: true };
    J.pedidos.push(o); J.totais.pedidos++; return o;
  }
  J.gorjeta = o => max(1, Math.round(o.base * max(0.15, o.vida / o.max)));
  const some = o => { if (o.dono) { o.dono.pedido = null; o.dono.entrega = 0; } J.pedidos.splice(J.pedidos.indexOf(o), 1); };

  function pizzariaPasso(z, dt) {
    if (!z.pronto && ativos() < CFG.maxPedidos) {
      z.t -= dt;
      if (z.t <= 0) { z.pronto = novoPedido(z); z.t = CFG.novoPedido[0] + rnd() * (CFG.novoPedido[1] - CFG.novoPedido[0]); emite('pronto', { z }); }
    }
    if (z.pronto && !z.chamada && z.fila.length) { const s = z.fila.shift(); z.chamada = { ...s, t: CFG.tempoChamada }; emite('chamou', { a: s.a, z, num: s.num }); }
    if (z.chamada) {
      const c = z.chamada.a; if (!c.pedido && c.caido <= 0 && dist(c, z.p.balcao) < 3.4) return retira(z);
      z.chamada.t -= dt;
      if (z.chamada.t <= 0) { const a = z.chamada.a; a.senha = null; z.chamada = null; emite('perdeuSenha', { a, z }); }
    }
  }
  // Senha pelo app: de qualquer lugar do bairro, uma por vez.
  J.pedirSenha = (a, z) => {
    if (a.senha) return false;
    a.senha = { z, num: z.prox++ }; z.fila.push({ a, num: a.senha.num }); a.stats.senhas++; emite('senha', { a, z, num: a.senha.num }); return true;
  };
  function retira(z) { // chegou no balcão com a senha chamada: sai com o pedido, sem apertar nada
    const a = z.chamada.a, o = z.pronto; z.pronto = null; z.chamada = null; a.senha = null; o.noBalcao = false; o.tirou = a; pega(o, a); a.imune = max(a.imune, 3); o.protegido = 3; emite('retirou', { a, o, z });
  }
  const largaSenha = a => { if (!a.senha) return; const z = a.senha.z; z.fila = z.fila.filter(s => s.a !== a); if (z.chamada?.a === a) z.chamada = null; a.senha = null; };

  // Ação disponível onde o jogador está (botão de contexto).
  J.contexto = a => {
    if (a.caido > 0) return null;
    for (const p of mundo.pontos) {
      if (hypot(p.x - a.x, p.z - a.z) > p.r) continue;
      if (p.tipo === 'balcao') {
        const z = J.pizz[p.pz.id];
        if (a.senha?.z === z) return { tipo: 'nada', txt: a.pedido && z.chamada?.a === a ? 'Entregue antes o que você já tem' : `Senha ${a.senha.num}: aguarde` };
        if (!a.senha && !a.pedido) return { tipo: 'senha', z, txt: 'Pegar senha' };
      }
      if (p.tipo === 'mural') return { tipo: 'mural', z: J.pizz[p.pz.id], txt: 'Ver mural de clientes' };
      if (p.tipo === 'oficina') return { tipo: 'oficina', txt: 'Abrir oficina' };
      if (p.tipo === 'venda') { const z = J.pizz[p.pz.id]; if (z.dono !== a) return { tipo: 'venda', z, txt: `Comprar pizzaria · R$ ${PRECO_PIZZARIA}` }; }
      if (p.tipo === 'casa' && !a.casa) return { tipo: 'casa', txt: `Comprar casa · R$ ${PRECO_CASA}` };
    }
    return null;
  };
  J.agir = a => {
    const c = J.contexto(a); if (!c) return null;
    if (c.tipo === 'senha') J.pedirSenha(a, c.z);
    return c;
  };
  J.comprar = (a, o, i) => {
    const preco = o === 'veiculo' ? VEICULOS[i].preco : o === 'casa' ? PRECO_CASA : PRECO_PIZZARIA;
    if (a.dinheiro < preco) return false;
    if (o === 'veiculo') { if (i <= a.veic) return false; a.veic = i; }
    if (o === 'casa') { if (a.casa) return false; a.casa = true; a.maxLinhas = 2; a.linhas++; }
    if (o === 'pizzaria') { if (J.pizz[i].dono === a) return false; J.pizz[i].dono = a; }
    a.dinheiro -= preco; emite('comprou', { a, o, i }); return true;
  };

  function pega(o, a) { o.dono = a; a.pedido = o; a.turbo = 1; o.ultimo = a; o.chao = 0; a.entrega = 0; if (o.tirou !== a) o.roubado = true; }
  function estraga(o, n, motivo) {
    o.vida = max(0, o.vida - n); emite('estragou', { o, a: o.dono || o.ultimo, n, motivo });
    if (o.vida <= 0) { J.totais.destruidos++; emite('destruiu', { o, a: o.dono || o.ultimo }); some(o); }
  }
  function larga(a, fx, fz) {
    const o = a.pedido; if (!o) return;
    a.pedido = null; a.entrega = 0; o.dono = null; o.x = a.x; o.z = a.z; o.vx = fx; o.vz = fz; o.chao = 0; o.protegido = 0;
  }
  J.seguro = a => !!a.pedido && dist(a, a.pedido.casa.seguro) < RAIO_SEGURO;
  const naPizzaria = a => mundo.pizzarias.some(p => a.x > p.area.x0 && a.x < p.area.x1 && a.z > p.area.z0 && a.z < p.area.z1);
  J.naPizzaria = naPizzaria;

  // Morador olhando: briga perto da porta fecha a casa; na segunda, cancela.
  function bagunca(alvo, quem) {
    for (const o of [...J.pedidos]) {
      if (o.noBalcao || dist(alvo, o.casa.porta) > RAIO_VISTA) continue;
      if (o.dono && J.seguro(o.dono)) continue;
      o.brigas++; o.bravo = CFG.bravo;
      if (o.brigas >= CFG.avisos) { J.totais.cancelados++; emite('cancelou', { o, a: o.dono || o.ultimo, quem, alvo }); some(o); }
      else emite('bravo', { o, quem, alvo });
    }
  }

  function acerta(quem, alvo, tipo) {
    if (alvo.caido > 0 || alvo.imune > 0 || J.seguro(alvo) || naPizzaria(alvo)) return false;
    const dx = alvo.x - quem.x, dz = alvo.z - quem.z, d = hypot(dx, dz) || 1, f = tipo === 'linha' ? 0 : 5;
    const fx = tipo === 'linha' ? sin(alvo.rumo) * 6 : dx / d * f, fz = tipo === 'linha' ? cos(alvo.rumo) * 6 : dz / d * f;
    if (alvo.modo === 'bike') { alvo.bike = { x: alvo.x, z: alvo.z, rumo: alvo.rumo }; alvo.modo = 'pe'; }
    const o = alvo.pedido;
    alvo.caido = CFG.tombo; alvo.lento = CFG.tombo + CFG.lento; alvo.imune = CFG.tombo + CFG.lento + CFG.imune; alvo.monta = 0;
    alvo.kx = fx; alvo.kz = fz; alvo.v = 0; alvo.tTurbo = 0; alvo.estrago = min(3, alvo.estrago + 1); alvo.tEstrago = 25; alvo.stats.tombos++; quem.stats.derrubou++;
    if (o) { larga(alvo, fx * 1.3 + (rnd() - 0.5) * 3, fz * 1.3 + (rnd() - 0.5) * 3); }
    emite('acertou', { quem, alvo, tipo, o });
    if (o) estraga(o, CFG.dano[tipo], 'queda');
    bagunca(alvo, quem);
    return true;
  }

  // ---------- golpes ----------
  function melhorAlvo(a, alcance, cone, filtro) {
    let m = null, md = 1e9;
    for (const b of J.atores) {
      if (b === a || b.caido > 0 || (filtro && !filtro(b))) continue;
      const d = dist(a, b); if (d > alcance) continue;
      if (d > 1 && abs(dif(atan2(b.x - a.x, b.z - a.z), a.rumo)) > cone) continue;
      const p = d - (b.pedido ? 5 : 0); if (p < md) { md = p; m = b; }
    }
    return m;
  }
  function chuta(a) {
    if (a.cdChute > 0 || a.caido > 0 || a.monta > 0) return;
    a.stats.tentou++; a.cdChute = CFG.esperaChute; a.anim.chute = 0.35; emite('chute', { a });
    const alvo = melhorAlvo(a, a.modo === 'pe' ? CFG.chuteAPe : CFG.chuteBike, 1.9);
    if (alvo) { a.anim.lado = dif(atan2(alvo.x - a.x, alvo.z - a.z), a.rumo) > 0 ? 1 : -1; if (acerta(a, alvo, 'chute')) J.totais.chutes++; }
  }
  function rouba(a) {
    if (a.cdRoubo > 0 || a.caido > 0 || a.monta > 0 || a.pedido) return;
    a.cdRoubo = CFG.esperaRoubo; a.anim.roubo = 0.35;
    const alvo = melhorAlvo(a, CFG.alcanceRoubo, 2.2, b => b.pedido);
    if (!alvo) return emite('vazio', { a });
    if (a.v < CFG.velRoubo) return emite('parado', { a });
    const o = alvo.pedido;
    if (o.protegido > 0 || J.seguro(alvo) || naPizzaria(alvo)) return emite('vazio', { a });
    alvo.pedido = null; alvo.entrega = 0; pega(o, a); o.protegido = CFG.protecaoRoubo; a.stats.roubos++; J.totais.roubos++;
    alvo.cdRoubo = max(alvo.cdRoubo, 1); emite('roubou', { a, de: alvo, o }); estraga(o, CFG.dano.roubo, 'puxão');
  }
  function lanca(a, mira) {
    if (a.cdPau > 0 || a.paus < 1 || a.caido > 0 || a.monta > 0) return;
    a.stats.tentou++; a.paus--; a.cdPau = 0.8; a.anim.pau = 0.35;
    let ang = mira ?? a.rumo, m = null, mp = 0.42;
    for (const b of J.atores) { // ajuda na mira: puxa para o alvo mais central, já descontando o movimento
      if (b === a || b.caido > 0) continue; const d = dist(a, b); if (d > 22) continue;
      const t = d / CFG.velPau, e = atan2(b.x + b.vx * t - a.x, b.z + b.vz * t - a.z), p = abs(dif(e, ang)) - (b.pedido ? 0.2 : 0);
      if (p < mp && abs(dif(e, ang)) < 0.5) { mp = p; m = e; }
    }
    if (m !== null) ang = m;
    J.voando.push({ a, x: a.x + sin(ang) * 0.8, z: a.z + cos(ang) * 0.8, vx: sin(ang) * CFG.velPau, vz: cos(ang) * CFG.velPau, t: 1.05 });
    emite('lancou', { a });
  }
  function daTurbo(a) {
    if (a.turbo < 1 || a.modo !== 'bike' || a.caido > 0 || a.monta > 0 || a.lento > 0) return;
    a.turbo = 0; a.tTurbo = CFG.turboDura; a.stats.turbos++; emite('turbo', { a });
  }
  function armaLinha(a) {
    if (a.caido > 0 || a.monta > 0) return;
    if (a.linhas < 1) return emite('semLinha', { a });
    // solta a linha logo atrás, sem descer da bike: serve de armadilha e de fuga
    const l = mundo.beco(a.x - sin(a.rumo) * 1.2, a.z - cos(a.rumo) * 1.2); if (!l) return emite('foraBeco', { a });
    a.linhas--; J.linhas.push({ ...l, a, t: 100 }); emite('armou', { a });
  }
  function alternaBike(a) {
    if (a.caido > 0 || a.monta > 0) return;
    if (a.modo === 'bike') { a.querBike = false; a.modo = 'pe'; a.bike = { x: a.x, z: a.z, rumo: a.rumo }; a.v = min(a.v, 5); emite('desceu', { a }); }
    else { a.querBike = true; const perto = dist(a, a.bike) < 3.5; a.monta = perto ? 0.3 : 1.6; emite(perto ? 'subiu' : 'chamouBike', { a }); }
  }

  // ---------- movimento ----------
  function move(a, dt) {
    const i = a.input, ox = a.x, oz = a.z;
    let mag = min(1, hypot(i.mx, i.mz)); if (a.caido > 0 || a.monta > 0) mag = 0;
    const quer = atan2(i.mx, i.mz);
    let corre = i.corre && mag > 0.5 && !a.cansado && a.folego > 0;
    a.folego = corre ? max(0, a.folego - dt / 4.5 * (a.pedido ? CFG.folegoCarga : 1)) : min(1, a.folego + dt / 6);
    if (a.folego <= 0) a.cansado = true; if (a.folego > 0.3) a.cansado = false; a.correndo = corre;
    const peso = (a.lento > 0 ? CFG.lentidao : 1);
    if (a.modo === 'bike') {
      const V = VEICULOS[a.veic], tb = a.tTurbo > 0, topo = V.vel * (tb ? CFG.turboVel : (corre ? 1.32 : 1) * peso * (a.pedido ? CFG.pesoCarga : 1));
      let alvoV = tb ? topo : topo * mag;
      if (mag > 0.05) {
        const d = dif(quer, a.rumo), gira = 5 - 2.4 * min(1, a.v / 14);
        a.rumo += max(-gira * dt, min(gira * dt, d)); a.curva = d;
        if (abs(d) > 1) alvoV *= 0.4; else if (abs(d) > 0.5) alvoV *= 0.75;
      } else a.curva = 0;
      a.v += max(-(mag > 0.05 || tb ? 16 : 9) * dt, min(V.acel * (tb ? 4 : 1) * dt, alvoV - a.v));
    } else {
      const topo = (corre ? 8.8 : 6.2) * peso;
      if (mag > 0.05) a.rumo += max(-12 * dt, min(12 * dt, dif(quer, a.rumo)));
      a.v += max(-40 * dt, min(34 * dt, topo * mag - a.v));
    }
    a.x += (sin(a.rumo) * a.v + a.kx) * dt; a.z += (cos(a.rumo) * a.v + a.kz) * dt;
    const k = Math.exp(-4 * dt); a.kx *= k; a.kz *= k;
    const n = mundo.resolver(a, a.modo === 'bike' ? 0.6 : 0.5);
    if (n) {
      const imp = -(sin(a.rumo) * n.x + cos(a.rumo) * n.z) * a.v;
      if (a.modo === 'bike' && imp > 7.5 && a.cdBatida <= 0) {
        a.cdBatida = 0.9; a.v *= 0.25; emite('bateu', { a, imp });
        if (a.pedido) estraga(a.pedido, Math.round(imp * 1.3), 'batida');
      } else if (imp > 0) a.v = max(0, a.v - imp * min(1, 6 * dt));
    }
    a.vx = (a.x - ox) / dt; a.vz = (a.z - oz) / dt;
    if (a.modo === 'bike') { // linhas invisíveis
      for (const l of J.linhas) {
        if (l.a === a) continue;
        const horiz = l.z0 === l.z1;
        const cruzou = horiz ? (oz - l.z0) * (a.z - l.z0) <= 0 && oz !== a.z && a.x > l.x0 - 0.3 && a.x < l.x1 + 0.3 : (ox - l.x0) * (a.x - l.x0) <= 0 && ox !== a.x && a.z > l.z0 - 0.3 && a.z < l.z1 + 0.3;
        if (cruzou && acerta(l.a, a, 'linha')) { J.totais.linhas++; l.t = 0; break; }
      }
    }
  }

  // ---------- passo ----------
  J.passo = dt => {
    J.t += dt;
    for (const z of J.pizz) pizzariaPasso(z, dt);
    for (const a of J.atores) {
      for (const k of ['caido', 'lento', 'imune', 'cdChute', 'cdRoubo', 'cdPau', 'cdBatida', 'tEstrago', 'tTurbo']) if (a[k] > 0) a[k] -= dt;
      for (const k in a.anim) if (k !== 'lado' && a.anim[k] > 0) a.anim[k] -= dt;
      if (a.tTurbo <= 0) a.turbo = min(1, a.turbo + dt / CFG.turboRecarga);
      if (a.tEstrago <= 0) a.estrago = 0;
      if (a.linhas + J.linhas.filter(l => l.a === a).length < a.maxLinhas) { a.cdLinha += dt; if (a.cdLinha > 8) { a.linhas++; a.cdLinha = 0; } }
      if (a.monta > 0) { a.monta -= dt; if (a.monta <= 0) { a.monta = 0; a.modo = 'bike'; } }
      if (a.bot) { a.bot.tick -= dt; if (a.bot.tick <= 0) { a.bot.tick = 0.2; pensar(J, a, 0.2); } dirigir(J, a, dt); }
      if (a.modo === 'pe' && a.querBike && a.caido <= 0 && a.monta <= 0) alternaBike(a); // levantou, já sobe na bike
      const i = a.input;
      if (i.bike) alternaBike(a); if (i.chuta) chuta(a); if (i.rouba) rouba(a); if (i.lanca) lanca(a, i.mira); if (i.linha) armaLinha(a); if (i.turbo) daTurbo(a);
      i.bike = i.chuta = i.rouba = i.lanca = i.linha = i.turbo = false;
      move(a, dt);
      a.stats.tTotal += dt; if (a.pedido) a.stats.tCarga += dt; else if (a.senha) a.stats.tEspera += dt;
    }
    for (const p of mundo.paus) { // pegar pau do chão
      if (p.t > 0) { p.t -= dt; continue; }
      const a = J.atores.find(a => a.paus < CFG.maxPaus && a.caido <= 0 && dist(a, p) < 1.7);
      if (a) { a.paus++; p.t = 20; emite('pegouPau', { a }); }
    }
    for (const v of J.voando) {
      v.t -= dt; const px = v.x, pz = v.z; v.x += v.vx * dt; v.z += v.vz * dt;
      if (mundo.raio(px, pz, v.x, v.z, 0.05) < 1) { v.t = 0; continue; }
      const b = J.atores.find(b => b !== v.a && b.caido <= 0 && hypot(b.x - v.x, b.z - v.z) < 1);
      if (b) { v.t = 0; if (acerta(v.a, b, 'pau')) J.totais.paus++; }
    }
    J.voando = J.voando.filter(v => v.t > 0);
    for (const l of J.linhas) l.t -= dt; J.linhas = J.linhas.filter(l => l.t > 0);

    for (const o of [...J.pedidos]) {
      if (o.bravo > 0) o.bravo -= dt; if (o.protegido > 0) o.protegido -= dt;
      if (o.noBalcao) continue;
      if (!o.dono) {
        o.chao += dt; o.x += o.vx * dt; o.z += o.vz * dt; const k = Math.exp(-4 * dt); o.vx *= k; o.vz *= k; mundo.resolver(o, 0.5);
        if (o.chao > CFG.pedidoNoChao) { J.totais.perdidos++; emite('sumiu', { o, a: o.ultimo }); some(o); continue; }
        if (o.chao > 0.45) {
          let m = null, md = 1.7; for (const a of J.atores) { if (a.pedido || a.caido > 0 || a.monta > 0) continue; const d = dist(a, o); if (d < md) { md = d; m = a; } }
          if (m) { const antes = o.ultimo; pega(o, m); o.protegido = 0.6; emite('pegou', { a: m, o, antes }); }
        }
        continue;
      }
      const a = o.dono; o.x = a.x; o.z = a.z;
      if (J.seguro(a) && o.bravo <= 0 && a.caido <= 0) {
        a.entrega += dt;
        if (a.entrega >= CFG.entrega) {
          const g = J.gorjeta(o), propria = o.tirou === a; a.dinheiro += g; a.stats.ganho += g; a.stats[propria ? 'proprias' : 'roubadas']++;
          J.totais.entregas++; if (!propria) J.totais.roubadas++;
          if (o.pz.dono) { const c = Math.round(g * CFG.parteDono) || 1; o.pz.dono.dinheiro += c; emite('comissao', { a: o.pz.dono, c, z: o.pz }); }
          emite('entregou', { a, o, g, propria }); some(o); a.estrago = 0;
        }
      } else a.entrega = max(0, a.entrega - dt * 2);
    }
  };
  J.largaSenha = largaSenha; J.novoBeco = a => mundo.beco(a.x - sin(a.rumo) * 1.2, a.z - cos(a.rumo) * 1.2);
  return J;
}
