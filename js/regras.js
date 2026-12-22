// Regras do jogo. Não conhece tela nem teclado: recebe "input" de cada jogador e avança o tempo.
// Um bot e uma pessoa usam exatamente o mesmo input, o que facilita trocar bots por rede depois.
import { RAIO_VISTA, RAIO_SEGURO } from './mundo.js';
import { pensar, pensarGuarda, dirigir } from './bots.js';

// ------- números para ajustar o equilíbrio -------
export const CFG = {
  agressao: 1,             // multiplica a chance de golpe dos bots
  maxPedidos: 6,            // pedidos vivos ao mesmo tempo (são 11 jogadores)
  novoPedido: [12, 18],      // segundos entre pedidos em cada pizzaria
  tempoChamada: 45,         // para voltar ao balcão quando a senha é chamada
  chancePremium: 0.65,
  pesoCarga: 0.8,          // quem carrega pedido anda mais devagar: dá para alcançar
  folegoCarga: 1.7,         // e cansa mais rápido
  turboVel: 1.75, turboDura: 1.6, turboRecarga: 8, // arranque da bike; pegar um pedido recarrega na hora
  // manobras: pular passa por cima de linha e chute; empinar enche o turbo; derrapar carrega um impulso que solta no fim da curva
  pulo: 6.4, gravidade: 18, alturaEsquiva: 0.35, empinaSegura: 2, empinaCai: 2.7, empinaTurbo: 0.34, driftVel: 7, driftGiro: 2.1, driftNivel: [0.32, 0.85, 1.5], arco: [2.6, 1.9, 0.7], lado: [1.05, 0.95, 0.75], ima: 0.5, saida: 0.4, rodaCai: 0.45, rodaTomba: 0.9, miniDura: [0.6, 1.1, 1.7], miniVel: 1.5,
  segPorHora: 30, // relógio do bairro
  // embalo: quem segura para a frente depois do turbo continua acima da velocidade normal
  embalo: 0.42, embaloFica: 0.16, embaloDura: 5,
  distMin: 100, distMax: 190,              // distância mínima da pizzaria até o cliente
  tombo: 1.2, lento: 3, imune: 1.8, lentidao: 0.5,
  chute: 2.5, esperaChute: 1.1,
  alcanceRoubo: 3, velRoubo: 4.5, esperaRoubo: 1.4, protecaoRoubo: 1.6,
  dano: { chute: 24, pau: 18, linha: 30, roubo: 8 }, // tira da barra do pedido
  velPau: 23, maxPaus: 3,
  bravo: 6, avisos: 2,      // segundos de porta fechada; brigas na porta até cancelar
  entrega: 1.1, pedidoNoChao: 45,
  // guardas: só ligam para agressão à toa. Vista por eles suja a ficha na hora; escondida, na segunda denúncia
  guardas: 3, visaoGuarda: 24, limpaFicha: 25, multa: 0.08, multaMin: 15, multaMax: 200,
  // Hora da Pizza
  festaIntervalo: 110, festaAviso: 15, festaDura: 110, raioFesta: 6.5, maxPilha: 50, porPizzaria: 10, renova: 30, raioColeta: 4.6,
  pesoPizza: 0.012, puxaPilha: 0.5, premios: [250, 120, 60], porPizza: 2,
  // Pedido especial: um bolo só, pesado, para a mansão
  boloDura: 180, boloPeso: 0.68, boloTurbo: 1.2, boloEntrega: 2.5, boloGente: 3, boloLota: 1.6, boloMudas: 6, boloRaio: 4, boloBase: 200, boloSegundo: 3, boloTeto: 90,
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
  ['Deise', 0x20b5c0, 'honesto'], ['Zóio', 0xb5c334, 'honesto'],
];

const { hypot, atan2, sin, cos, min, max, abs, PI } = Math;
export const dif = (a, b) => { let d = (a - b) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; };
export const dist = (a, b) => hypot(a.x - b.x, a.z - b.z);

export function criarJogo(mundo, { rnd = Math.random, salvo = {} } = {}) {
  const J = {
    mundo, rnd, t: 0, hora: 8, atores: [], guardas: [], chao: [], pedidos: [], linhas: [], voando: [], eventos: [], proxPedido: 1,
    pizz: mundo.pizzarias.map((p, i) => ({ p, id: i, nome: p.nome, fila: [], prox: 1 + Math.floor(rnd() * 40), pronto: null, chamada: null, t: 1 + i * 2.5, dono: null })),
    totais: { pedidos: 0, entregas: 0, roubadas: 0, cancelados: 0, destruidos: 0, perdidos: 0, chutes: 0, roubos: 0, paus: 0, linhas: 0, multas: 0, fichas: 0, festas: 0, pizzas: 0, bolos: 0, bolosEntregues: 0, boloMudou: 0 },
    bolo: null, festa: { tipo: 'pizza', fase: 'espera', t: 100, local: null, total: 0, vez: 0, placar: [] },
  };
  const emite = (tipo, d = {}) => J.eventos.push({ tipo, ...d });

  const novoAtor = (nome, cor, x, z, bot) => ({
    id: J.atores.length, nome, cor, x, z, rumo: 0, v: 0, vx: 0, vz: 0, kx: 0, kz: 0, modo: 'bike', veic: 0,
    folego: 1, cansado: false, turbo: 1, tTurbo: 0, y: 0, vy: 0, cdPulo: 0, emp: 0, drift: false, giro: 0, lado: 0, desl: 0, varreu: 0, rumoSai: 0, tSai: 0, mini: 0, rumoV: 0, embalo: 0, caido: 0, lento: 0, imune: 0, cdChute: 0, cdRoubo: 0, cdPau: 0, cdLinha: 0, cdBatida: 0,
    paus: 1, linhas: 1, maxLinhas: 1, estrago: 0, tEstrago: 0, pedido: null, senha: null, entrega: 0, pizzas: 0, festa: 0, tPizza: 0, protPizza: 0, peg: [], bolo: false, tBolo: 0, ficha: 0, tFicha: 0, denuncias: 0, vitima: null, revide: null,
    dinheiro: 0, casa: false, bike: { x, z, rumo: 0 }, bot, anim: { chute: 0, pau: 0, roubo: 0 },
    input: { mx: 0, mz: 0, corre: false, empina: false, drift: false }, stats: { proprias: 0, roubadas: 0, ganho: 0, tombos: 0, tentou: 0, turbos: 0, pulos: 0, drifts: 0, esquivas: 0, multas: 0, festas: 0, bolos: 0, fichas: 0, roubos: 0, derrubou: 0, senhas: 0, tEspera: 0, tCarga: 0, tTotal: 0 },
  });
  const ini = mundo.pizzarias[0].L.P(19, 4);
  const eu = novoAtor('Você', 0xffffff, ini[0], ini[1], null);
  Object.assign(eu, { dinheiro: salvo.dinheiro || 0, veic: min(salvo.veic || 0, VEICULOS.length - 1), casa: !!salvo.casa });
  if (eu.casa) eu.linhas = eu.maxLinhas = 2;
  J.atores.push(eu); J.eu = eu;
  (salvo.pizz || []).forEach(i => { if (J.pizz[i]) J.pizz[i].dono = eu; });
  BOTS.forEach(([nome, cor, papel], i) => {
    const cz = mundo.nos.filter(n => n.tipo === 'cruz'), n = cz[(i * 19 + 5) % cz.length];
    const a = novoAtor(nome, cor, n.x + (i % 2 ? 2 : -2), n.z, { papel, est: 'ocioso', t: i * 0.4, tick: i * 0.025, rota: [], perto: 0, sabe: papel === 'emboscador' || rnd() < 0.4 });
    a.veic = papel === 'ladrao' ? 1 : 0; J.atores.push(a);
  });

  for (let i = 0; i < CFG.guardas; i++) {
    const n = mundo.nos.filter(n => n.tipo === 'cruz')[[10, 25, 37][i % 3]], g = novoAtor('Guarda', 0x1c3f8f, n.x, n.z, { papel: 'guarda', est: 'ronda', t: 0, tick: i * 0.1, rota: [], alvo: null });
    g.id = 'g' + i; g.guarda = true; g.veic = 1; J.guardas.push(g);
  }
  J.carga = a => !!a.pedido || a.pizzas > 0 || a.bolo;
  // O que "a" pode tomar de "b" agora (prot é a proteção que ainda resta)
  J.roubavel = (a, b) => b.bolo ? (J.carga(a) ? null : { prot: J.bolo.prot }) : b.pizzas > 0 ? (a.pedido || a.bolo ? null : { prot: b.protPizza }) : b.pedido && !J.carga(a) ? { prot: b.pedido.protegido } : null;
  const rolando = J.rolando = () => J.festa.fase === 'rolando' && J.festa.tipo === 'pizza';
  J.naFesta = a => rolando() && dist(a, J.festa.local) < CFG.raioFesta;
  // Algum guarda de serviço está vendo este lugar?
  J.vigia = p => rolando() ? null : J.guardas.find(g => g.caido <= 0 && dist(g, p) < CFG.visaoGuarda && mundo.livre(g.x, g.z, p.x, p.z, 0.1)) || null;
  // Agressão à toa: ninguém carregava nada, não havia nada caído por perto e não era revide.
  J.aToa = (quem, alvo) => !rolando() && !quem.guarda && !alvo.guarda && !J.carga(quem) && !J.carga(alvo) && !(quem.revide?.a === alvo && J.t - quem.revide.t < 8)
    && !J.pedidos.some(o => !o.dono && !o.noBalcao && dist(o, alvo) < 10) && !(J.bolo && !J.bolo.dono && dist(J.bolo, alvo) < 12);
  function crime(quem, vitima) {
    const visto = J.vigia(quem) || J.vigia(vitima);
    if (!visto && ++quem.denuncias < 2) return emite('denuncia', { a: quem });
    quem.denuncias = 0; quem.ficha = min(3, quem.ficha + 1); quem.tFicha = CFG.limpaFicha; quem.vitima = vitima; quem.stats.fichas++; J.totais.fichas++;
    const g = visto || J.guardas.filter(g => !g.bot.alvo && dist(g, quem) < 110).sort((p, q) => dist(p, quem) - dist(q, quem))[0];
    if (g && !g.bot.alvo) { g.bot.alvo = quem; g.bot.pega = 25; } emite('fichado', { a: quem, g, visto: !!visto });
  }
  J.multar = (g, a) => {
    const v = Math.round(min(a.dinheiro, CFG.multaMax, max(CFG.multaMin, a.dinheiro * CFG.multa) * a.ficha)), parte = Math.round(v / 2), vit = a.vitima;
    a.dinheiro -= v; if (vit) vit.dinheiro += parte; a.ficha = 0; a.vitima = null; g.bot.alvo = null; a.stats.multas++; J.totais.multas++;
    if (a.modo === 'bike') { a.bike = { x: a.x, z: a.z, rumo: a.rumo }; a.modo = 'chao'; }
    if (a.pedido) larga(a, (rnd() - 0.5) * 3, (rnd() - 0.5) * 3); if (a.bolo) soltaBolo(a);
    a.caido = 1.8; a.lento = 2.5; a.imune = 4; a.v = 0; a.tTurbo = a.mini = a.giro = 0; emite('multou', { a, g, v, parte, vit });
  };

  // ---------- pedidos e pizzarias ----------
  const ativos = () => J.pedidos.length;
  function novoPedido(pz) {
    const usados = new Set(J.pedidos.map(o => o.casa.id));
    const longe = mundo.casas.filter(c => !c.aVenda && !usados.has(c.id) && dist(c.porta, pz.p.balcao) > CFG.distMin && dist(c.porta, pz.p.balcao) < CFG.distMax);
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
    if (rolando()) return; // na festa as senhas ficam guardadas
    if (!z.pronto && !(J.festa.fase === 'aviso' && J.festa.tipo === 'pizza') && ativos() < CFG.maxPedidos) {
      z.t -= dt;
      if (z.t <= 0) { z.pronto = novoPedido(z); z.t = CFG.novoPedido[0] + rnd() * (CFG.novoPedido[1] - CFG.novoPedido[0]); emite('pronto', { z }); }
    }
    if (z.pronto && !z.chamada && z.fila.length) { const s = z.fila.shift(); z.chamada = { ...s, t: CFG.tempoChamada }; emite('chamou', { a: s.a, z, num: s.num }); }
    if (z.chamada) {
      const c = z.chamada.a; if (!J.carga(c) && !c.ficha && c.caido <= 0 && dist(c, z.p.balcao) < 3.4) return retira(z);
      z.chamada.t -= dt;
      if (z.chamada.t <= 0) { const a = z.chamada.a; a.senha = null; z.chamada = null; emite('perdeuSenha', { a, z }); }
    }
  }
  // Senha pelo app: de qualquer lugar do bairro, uma por vez.
  J.pedirSenha = (a, z) => {
    if (a.senha) return false; if (a.ficha) { emite('semSenha', { a }); return false; }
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
        if (!a.senha && !a.pedido && !rolando()) return { tipo: 'senha', z, txt: 'Pegar senha' };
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
  J.seguro = a => (!!a.pedido && dist(a, a.pedido.casa.seguro) < RAIO_SEGURO) || J.naFesta(a);
  const naPizzaria = a => !rolando() && mundo.pizzarias.some(p => a.x > p.area.x0 && a.x < p.area.x1 && a.z > p.area.z0 && a.z < p.area.z1);
  J.naPizzaria = naPizzaria;

  // Morador olhando: briga perto da porta fecha a casa; na segunda, cancela.
  function bagunca(alvo, quem) {
    for (const o of [...J.pedidos]) {
      if (o.noBalcao || dist(alvo, o.casa.porta) > RAIO_VISTA) continue;
      if (rolando() || (o.dono && J.seguro(o.dono))) continue;
      o.brigas++; o.bravo = CFG.bravo;
      if (o.brigas >= CFG.avisos) { J.totais.cancelados++; emite('cancelou', { o, a: o.dono || o.ultimo, quem, alvo }); some(o); }
      else emite('bravo', { o, quem, alvo });
    }
  }

  function acerta(quem, alvo, tipo, semCulpa) {
    if (alvo.caido > 0 || alvo.imune > 0 || J.seguro(alvo) || naPizzaria(alvo)) return false;
    if (alvo.y > CFG.alturaEsquiva && tipo !== 'pau') { alvo.stats.esquivas++; emite('esquivou', { a: alvo, quem, golpe: tipo }); return false; }
    const dx = alvo.x - quem.x, dz = alvo.z - quem.z, d = hypot(dx, dz) || 1, f = tipo === 'linha' ? 0 : 5;
    const fx = tipo === 'linha' ? sin(alvo.rumo) * 6 : dx / d * f, fz = tipo === 'linha' ? cos(alvo.rumo) * 6 : dz / d * f;
    if (alvo.modo === 'bike') { alvo.bike = { x: alvo.x, z: alvo.z, rumo: alvo.rumo }; alvo.modo = 'chao'; }
    const o = alvo.pedido, culpa = tipo !== 'linha' && !semCulpa && J.aToa(quem, alvo); alvo.revide = { a: quem, t: J.t };
    alvo.caido = CFG.tombo; alvo.lento = CFG.tombo + CFG.lento; alvo.imune = CFG.tombo + CFG.lento + CFG.imune; 
    alvo.kx = fx; alvo.kz = fz; alvo.v = 0; alvo.tTurbo = 0; alvo.emp = 0; alvo.giro = alvo.mini = 0; alvo.estrago = min(3, alvo.estrago + 1); alvo.tEstrago = 25; alvo.stats.tombos++; quem.stats.derrubou++;
    if (o) { larga(alvo, fx * 1.3 + (rnd() - 0.5) * 3, fz * 1.3 + (rnd() - 0.5) * 3); }
    emite('acertou', { quem, alvo, golpe: tipo, o });
    if (o) estraga(o, CFG.dano[tipo], 'queda');
    espalha(alvo); if (alvo.bolo) soltaBolo(alvo);
    bagunca(alvo, quem); if (culpa) crime(quem, alvo);
    return true;
  }

  // Caiu sozinho: exagerou na empinada.
  function tomba(a) {
    a.bike = { x: a.x, z: a.z, rumo: a.rumo }; a.modo = 'chao'; a.caido = CFG.tombo; a.lento = CFG.tombo + 1; a.imune = CFG.tombo + 2; a.kx = sin(a.rumo) * 4; a.kz = cos(a.rumo) * 4; a.v = 0; a.emp = 0; a.stats.tombos++;
    const o = a.pedido; if (o) larga(a, a.kx, a.kz); espalha(a); if (a.bolo) soltaBolo(a); emite('tombou', { a }); if (o) estraga(o, CFG.dano.chute, 'queda');
  }
  function pula(a) { if (a.y > 0 || a.cdPulo > 0 || a.caido > 0) return; a.vy = CFG.pulo * (a.bolo ? 0.75 : 1); a.y = 0.01; a.cdPulo = 1; a.emp = 0; a.stats.pulos++; emite('pulou', { a }); }
  function espalha(a) { // a pilha inteira vai para o chão, cada pizza para um lado
    for (let i = 0; i < a.pizzas; i++) { const g = rnd() * PI * 2, f = 3 + rnd() * 9; J.chao.push({ x: a.x, z: a.z, vx: a.kx + sin(g) * f, vz: a.kz + cos(g) * f, t: 0, g }); }
    if (a.pizzas) emite('espalhou', { a, n: a.pizzas }); a.pizzas = 0;
  }

  // ---------- pedido especial: o bolo da mansão ----------
  function soltaBolo(a) { const b = J.bolo; a.bolo = false; if (!b) return; b.dono = null; b.x = a.x; b.z = a.z; b.vx = a.kx * 1.2; b.vz = a.kz * 1.2; b.chao = 0; b.prog = 0; emite('boloCaiu', { a }); }
  function pegaBolo(a) { const b = J.bolo, antes = b.dono; if (antes) antes.bolo = false; b.dono = a; a.bolo = true; b.prot = 2.5; b.prog = 0; a.turbo = 1; a.emp = 0; emite('boloPegou', { a, antes }); }
  J.premioBolo = a => CFG.boloBase + Math.round(min(CFG.boloTeto, a.tBolo) * CFG.boloSegundo);
  function boloPasso(dt) {
    const b = J.bolo; if (!b) return;
    if (b.prot > 0) b.prot -= dt;
    // juntou gente na porta de quem espera o bolo: a entrega muda de lugar e todo mundo tem que correr
    const F = J.festa, gente = dist(b, F.local) < 26 ? J.atores.filter(x => x !== b.dono && dist(x, F.local) < 20).length : 0;
    F.lota = gente >= CFG.boloGente ? F.lota + dt : max(0, F.lota - dt);
    if (F.lota > CFG.boloLota && F.mudas < CFG.boloMudas && F.t > 20) {
      const de = F.local, l = DESTINOS.filter(p => p !== de && dist(p, de) > 75 && dist(p, de) < 190); F.local = l[Math.floor(rnd() * l.length)]; F.lota = 0; F.mudas++; b.prog = 0;
      if (b.dono) { b.prot = 3; b.dono.turbo = 1; } J.totais.boloMudou++; emite('boloMudou', { de, para: F.local });
    }
    const a = b.dono;
    if (!a) {
      b.chao += dt; b.x += b.vx * dt; b.z += b.vz * dt; const k = Math.exp(-4 * dt); b.vx *= k; b.vz *= k; mundo.resolver(b, 0.7);
      const c = b.chao > 0.7 && J.atores.filter(c => !J.carga(c) && c.caido <= 0 && dist(c, b) < 2).sort((p, q) => dist(p, b) - dist(q, b))[0]; if (c) pegaBolo(c); return;
    }
    b.x = a.x; b.z = a.z; a.tBolo += dt;
    if (dist(a, J.festa.local) < CFG.boloRaio) { b.prog += dt; if (b.prog >= CFG.boloEntrega) fimBolo(a); } else b.prog = 0;
  }
  function fimBolo(a) {
    const F = J.festa, p = a ? J.premioBolo(a) : 0; if (a) { a.dinheiro += p; a.stats.ganho += p; a.stats.bolos++; J.totais.bolosEntregues++; }
    F.placar = [...J.atores].filter(x => x.tBolo > 0.5).sort((x, y) => (y === a) - (x === a) || y.tBolo - x.tBolo).map(x => ({ a: x, n: Math.round(x.tBolo), p: x === a ? p : 0 }));
    F.fase = 'podio'; F.t = 8; F.venceu = a; J.bolo = null; for (const x of J.atores) { x.bolo = false; if (x.bot?.est === 'caca' || x.bot?.est === 'bolo') Object.assign(x.bot, { est: 'ocioso', t: rnd() * 2, rota: [], chave: '' }); }
    emite('boloFim', { a, p });
  }

  // ---------- Hora da Pizza ----------
  const DESTINOS = [mundo.mansao, mundo.praca, mundo.campo, ...mundo.casas.filter(c => c.premium).map(c => ({ nome: 'Casa de ' + c.nome, para: 'a casa de ' + c.nome, x: c.seguro.x, z: c.seguro.z, no: c.no }))];
  const LOCAIS = [mundo.praca, mundo.campo];
  J.temPizza = (a, z) => (a.peg[z.id] || 0) <= J.t;
  J.placar = () => [...J.atores].sort((a, b) => b.festa - a.festa);
  J.chamaFesta = tipo => { if (J.festa.fase !== 'espera') return false; J.festa.tipo = tipo; J.festa.t = 0; return true; };
  function festaPasso(dt) {
    const F = J.festa; F.t -= dt;
    if (F.fase === 'espera' && F.t <= 0) { F.fase = 'aviso'; F.t = CFG.festaAviso; F.local = F.tipo === 'bolo' ? mundo.mansao : LOCAIS[F.vez++ % LOCAIS.length]; emite('festaAviso'); }
    else if (F.fase === 'aviso' && F.t <= 0 && F.tipo === 'bolo') {
      const n = mundo.nos.filter(n => n.tipo === 'cruz' && dist(n, mundo.mansao) > 150 && dist(n, mundo.mansao) < 230), c = n[Math.floor(rnd() * n.length)];
      F.fase = 'rolando'; F.t = CFG.boloDura; F.lota = F.mudas = 0; J.totais.bolos++; J.bolo = { x: c.x, z: c.z, vx: 0, vz: 0, dono: null, prot: 0, prog: 0, chao: 0 };
      for (const a of J.atores) { a.tBolo = 0; a.bolo = false; if (a.bot) a.bot.querBolo = rnd() < { honesto: 0.15, ladrao: 0.85, emboscador: 0.7 }[a.bot.papel]; }
      emite('boloComeca');
    }
    else if (F.fase === 'aviso' && F.t <= 0) {
      F.fase = 'rolando'; F.t = CFG.festaDura; F.total = 0; J.totais.festas++; J.chao = [];
      for (const a of J.atores) { a.festa = a.pizzas = 0; a.ficha = 0; a.turbo = 1; a.peg = []; } for (const g of J.guardas) g.bot.alvo = null;
      emite('festaComeca');
    } else if (F.fase === 'rolando' && F.tipo === 'bolo') { boloPasso(dt); if (J.bolo && F.t <= 0) fimBolo(null); }
    else if (F.fase === 'rolando' && F.t <= 0) {
      F.placar = J.placar().map((a, i) => { const p = a.festa ? (CFG.premios[i] || 0) + a.festa * CFG.porPizza : 0; a.dinheiro += p; a.stats.ganho += p; if (!i && a.festa) a.stats.festas++; return { a, n: a.festa, p }; });
      F.fase = 'podio'; F.t = 9; J.chao = []; for (const a of J.atores) { a.pizzas = 0; if (a.bot) Object.assign(a.bot, { est: 'ocioso', t: rnd() * 2, rota: [], chave: '', presa: null, levando: false }); }
      emite('festaFim', { placar: F.placar });
    } else if (F.fase === 'podio' && F.t <= 0) { F.fase = 'espera'; F.t = CFG.festaIntervalo; F.tipo = F.tipo === 'pizza' ? 'bolo' : 'pizza'; }
    if (!rolando()) return;
    for (const a of J.atores) {
      a.tPizza -= dt; if (a.caido > 0 || a.pedido || a.tPizza > 0) continue;
      if (a.pizzas && J.naFesta(a)) { a.pizzas--; a.festa++; F.total++; J.totais.pizzas++; a.tPizza = 0.05; emite('serviu', { a }); continue; }
      // passou na porta: leva a fornada inteira de uma vez, e só volta a ter ali depois de um tempo
      const z = a.pizzas < CFG.maxPilha && J.pizz.find(z => J.temPizza(a, z) && dist(a, z.p.coleta) < CFG.raioColeta);
      if (z) { const n = min(CFG.porPizzaria, CFG.maxPilha - a.pizzas); a.pizzas += n; a.peg[z.id] = J.t + CFG.renova; a.protPizza = max(a.protPizza, 1.2); emite('fornada', { a, z, n }); }
    }
    for (const c of J.chao) {
      c.t += dt; c.x += c.vx * dt; c.z += c.vz * dt; const k = Math.exp(-3.5 * dt); c.vx *= k; c.vz *= k; if (c.t < 1.5) mundo.resolver(c, 0.4);
      if (c.t < 0.5) continue;
      const a = J.atores.find(a => !a.pedido && a.caido <= 0 && a.pizzas < CFG.maxPilha && dist(a, c) < 1.8);
      if (a) { a.pizzas++; c.t = 99; emite('empilhou', { a }); }
    }
    J.chao = J.chao.filter(c => c.t < 28);
  }

  // ---------- golpes ----------
  function melhorAlvo(a, alcance, cone, filtro) {
    let m = null, md = 1e9;
    for (const b of J.atores) {
      if (b === a || b.caido > 0 || (filtro && !filtro(b))) continue;
      const d = dist(a, b); if (d > alcance) continue;
      if (d > 1 && abs(dif(atan2(b.x - a.x, b.z - a.z), a.rumo)) > cone) continue;
      const p = d - (J.carga(b) ? 5 : 0); if (p < md) { md = p; m = b; }
    }
    return m;
  }
  function chuta(a) {
    if (a.cdChute > 0 || a.caido > 0) return;
    a.stats.tentou++; a.cdChute = CFG.esperaChute; a.anim.chute = 0.35; emite('chute', { a });
    const alvo = melhorAlvo(a, CFG.chute, 1.9);
    if (alvo) { a.anim.lado = dif(atan2(alvo.x - a.x, alvo.z - a.z), a.rumo) > 0 ? 1 : -1; if (acerta(a, alvo, 'chute')) J.totais.chutes++; }
  }
  function rouba(a) {
    if (a.cdRoubo > 0 || a.caido > 0 || a.pedido || a.bolo) return;
    a.cdRoubo = CFG.esperaRoubo; a.anim.roubo = 0.35;
    const alvo = melhorAlvo(a, CFG.alcanceRoubo, 2.2, b => J.roubavel(a, b));
    if (!alvo) return emite('vazio', { a });
    if (a.v < CFG.velRoubo) return emite('parado', { a });
    if (alvo.y > CFG.alturaEsquiva) { alvo.stats.esquivas++; return emite('esquivou', { a: alvo, quem: a, golpe: 'puxao' }); }
    if (alvo.bolo) { if (J.bolo.prot > 0) return emite('vazio', { a }); a.stats.roubos++; J.totais.roubos++; alvo.cdRoubo = max(alvo.cdRoubo, 1.6); return pegaBolo(a); }
    if (alvo.pizzas > 0) { // leva metade da pilha
      if (alvo.protPizza > 0 || J.seguro(alvo) || naPizzaria(alvo)) return emite('vazio', { a });
      const n = min(CFG.maxPilha - a.pizzas, Math.ceil(alvo.pizzas * CFG.puxaPilha)); if (n < 1) return;
      alvo.pizzas -= n; a.pizzas += n; a.turbo = 1; a.protPizza = alvo.protPizza = CFG.protecaoRoubo; alvo.cdRoubo = max(alvo.cdRoubo, 1.6); a.stats.roubos++; J.totais.roubos++;
      return emite('puxouPilha', { a, de: alvo, n });
    }
    const o = alvo.pedido;
    if (o.protegido > 0 || J.seguro(alvo) || naPizzaria(alvo)) return emite('vazio', { a });
    alvo.pedido = null; alvo.entrega = 0; pega(o, a); o.protegido = CFG.protecaoRoubo; a.stats.roubos++; J.totais.roubos++;
    alvo.cdRoubo = max(alvo.cdRoubo, 1); emite('roubou', { a, de: alvo, o }); estraga(o, CFG.dano.roubo, 'puxão');
  }
  function lanca(a, mira) {
    if (a.cdPau > 0 || a.paus < 1 || a.caido > 0) return;
    a.stats.tentou++; a.paus--; a.cdPau = 0.8; a.anim.pau = 0.35;
    let ang = mira ?? a.rumo, m = null, mp = 0.42, certo = false;
    for (const b of J.atores) { // ajuda na mira: puxa para o alvo mais central, já descontando o movimento
      if (b === a || b.caido > 0) continue; const d = dist(a, b); if (d > 22) continue;
      const t = d / CFG.velPau, e = atan2(b.x + b.vx * t - a.x, b.z + b.vz * t - a.z), p = abs(dif(e, ang)) - (J.carga(b) ? 0.2 : 0);
      if (p < mp && abs(dif(e, ang)) < 0.5) { mp = p; m = e; certo = J.carga(b); }
    }
    if (m !== null) ang = m;
    J.voando.push({ a, x: a.x + sin(ang) * 0.8, z: a.z + cos(ang) * 0.8, vx: sin(ang) * CFG.velPau, vz: cos(ang) * CFG.velPau, t: 1.05, certo });
    emite('lancou', { a });
  }
  function daTurbo(a) {
    if (a.turbo < 1 || a.modo !== 'bike' || a.caido > 0 || a.lento > 0) return;
    a.turbo = 0; a.tTurbo = CFG.turboDura; a.stats.turbos++; emite('turbo', { a });
  }
  function armaLinha(a) {
    if (a.caido > 0) return;
    if (a.linhas < 1) return emite('semLinha', { a });
    // solta a linha logo atrás, sem descer da bike: serve de armadilha e de fuga
    const l = mundo.beco(a.x - sin(a.rumo) * 1.2, a.z - cos(a.rumo) * 1.2); if (!l) return emite('foraBeco', { a });
    a.linhas--; J.linhas.push({ ...l, a, t: 100 }); emite('armou', { a });
  }
  const levanta = a => { if (a.modo !== 'bike' && a.caido <= 0) a.modo = 'bike'; }; // ninguém anda a pé: levantou, já está montado

  // ---------- movimento ----------
  const eixo = r => Math.round(r / (PI / 2)) * PI / 2; // as ruas são todas retas em cruz
  J.nivelDrift = a => CFG.driftNivel.filter(t => a.giro >= t).length;
  function move(a, dt) {
    const i = a.input, ox = a.x, oz = a.z;
    let mag = min(1, hypot(i.mx, i.mz)); if (a.caido > 0) mag = 0;
    const quer = atan2(i.mx, i.mz);
    let corre = i.corre && !a.bolo && mag > 0.5 && !a.cansado && a.folego > 0;
    a.folego = corre ? max(0, a.folego - dt / 4.5 * (J.carga(a) ? CFG.folegoCarga : 1)) : min(1, a.folego + dt / 6);
    if (a.folego <= 0) a.cansado = true; if (a.folego > 0.3) a.cansado = false; a.correndo = corre;
    const peso = (a.lento > 0 ? CFG.lentidao : 1);
    // no ar
    if (a.y > 0) { a.vy -= CFG.gravidade * dt; a.y += a.vy * dt; if (a.y <= 0) { a.y = a.vy = 0; emite('pousou', { a }); } } else if (a.cdPulo > 0) a.cdPulo -= dt;
    // empinada: enche o turbo, mas passar do ponto derruba
    const podeEmp = a.modo === 'bike' && a.v > 3 && a.y === 0 && a.caido <= 0 && a.lento <= 0 && a.tTurbo <= 0 && a.mini <= 0, emp = i.empina && podeEmp;
    // na rodinha do mouse quem controla a altura é o jogador: a frente desce sozinha, mas depois do ponto de equilíbrio tomba para trás
    if (a.roda && i.drift) a.emp = 0;
    if ((i.puxa || a.roda) && podeEmp && !i.drift) {
      const q = max(-5 * dt, min(5 * dt, i.puxa || 0)); i.puxa = abs(i.puxa - q) < 1e-6 ? 0 : i.puxa - q;
      a.emp = max(0, a.emp + q + (a.emp > CFG.empinaSegura ? CFG.rodaTomba : -CFG.rodaCai) * dt); a.roda = a.emp > 0; if (!a.roda) i.puxa = max(0, i.puxa);
      if (a.emp > 0.25) a.turbo = min(1, a.turbo + CFG.empinaTurbo * dt); if (a.emp > CFG.empinaCai) { a.roda = false; i.puxa = 0; tomba(a); return; }
    } else if (a.roda = false, i.puxa = 0, emp) { a.emp += dt; if (a.emp > 0.25) a.turbo = min(1, a.turbo + CFG.empinaTurbo * dt); if (a.emp > CFG.empinaCai) { tomba(a); return; } } else a.emp = max(0, min(a.emp, 1) - dt * 5);
    if (a.tTurbo > 0 || a.mini > 0) a.embalo = 1;
    else if (a.embalo > 0) a.embalo = a.modo !== 'bike' || a.caido > 0 || a.lento > 0 || a.v < 4 ? 0 : mag > 0.85 ? max(0.01, a.embalo - dt / CFG.embaloDura) : max(0, a.embalo - dt * 1.5);
    // drift: começa virando com a tecla e dura enquanto ela fica apertada; soltar com carga dá um impulso
    const dq = mag > 0.05 ? dif(quer, a.rumo) : 0, pode = i.drift && a.modo === 'bike' && a.v > (a.drift ? 4 : CFG.driftVel) && a.y === 0 && a.emp === 0 && a.caido <= 0 && a.lento <= 0, vinha = a.drift;
    // i.arco (teclado): 1 esquerda, -1 direita. A bike atravessa de lado e escorrega: rumoV é para onde ela vai, rumo é para onde aponta
    a.drift = pode && (vinha || !!i.arco || abs(dq) > 0.2);
    if (a.drift) { if (!vinha) { a.giro = a.varreu = 0; a.lado = i.arco || 0; a.tSai = 0; } const antes = J.nivelDrift(a); if (i.arco || abs(dq) > 0.12) a.giro += dt; if (J.nivelDrift(a) > antes) emite('carregou', { a, n: antes + 1 }); }
    else if (vinha) {
      const n = J.nivelDrift(a); a.giro = 0;
      if (a.lado && a.modo === 'bike' && a.caido <= 0 && a.v > 4) { const r = a.rumoV + a.lado * 0.3, q = eixo(r); a.rumoSai = abs(dif(q, r)) < CFG.ima ? q : r; a.tSai = CFG.saida; } // solta já alinhado com a rua
      a.lado = 0;
      if (n && a.modo === 'bike' && a.caido <= 0 && a.lento <= 0) { a.mini = CFG.miniDura[n - 1]; a.stats.drifts++; emite('impulso', { a, n }); }
    }
    if (a.tSai > 0) a.tSai = a.modo === 'bike' && a.caido <= 0 ? a.tSai - dt : 0;
    if (a.modo === 'bike') {
      const V = VEICULOS[a.veic], mt = a.mini > 0, tb = a.tTurbo > 0 || mt, topo = V.vel * (a.bolo ? CFG.boloPeso * peso * (tb ? CFG.boloTurbo : 1) : tb ? (a.tTurbo > 0 ? CFG.turboVel : CFG.miniVel) : max(corre ? 1.32 : 1, a.embalo > 0 ? 1 + CFG.embaloFica + (CFG.embalo - CFG.embaloFica) * a.embalo : 1) * peso * (a.pedido ? CFG.pesoCarga : max(0.6, 1 - a.pizzas * CFG.pesoPizza)));
      let alvoV = tb ? topo : topo * mag;
      if (mag > 0.05) {
        const d = a.drift && a.lado ? a.lado * 0.6 : a.tSai > 0 ? dif(a.rumoSai, a.rumo) : dq;
        const gira = (5 - 2.4 * min(1, a.v / 14)) * (a.drift ? CFG.driftGiro : 1) * (a.y > 0 ? 0.35 : a.emp > 0.2 ? 0.5 : 1);
        if (a.drift && a.lado) { // a traseira sai e a bike segue escorregando pela curva
          const falta = a.lado * dif(eixo(a.rumoV), a.rumoV); let g = CFG.arco[i.abre || 0] * min(1, 0.4 + a.giro * 3) * dt;
          if (i.abre && a.varreu > 0.6 && falta > -0.02 && falta < 0.4) g = min(g, max(0, falta)); // fez a esquina: desliza reto na rua nova
          a.rumoV += a.lado * g; a.varreu += g; a.desl += (CFG.lado[i.abre || 0] - a.desl) * (1 - Math.exp(-11 * dt)); a.rumo = a.rumoV + a.lado * a.desl;
        } else if (a.tSai > 0) a.rumo += d * (1 - Math.exp(-13 * dt)); else a.rumo += max(-gira * dt, min(gira * dt, d));
        a.curva = d;
        if (a.drift) alvoV *= 0.92; else if (a.tSai > 0) alvoV *= 1; else if (abs(d) > 1) alvoV *= 0.4; else if (abs(d) > 0.5) alvoV *= 0.75;
      } else a.curva = 0;
      a.v += max(-(mag > 0.05 || tb ? 16 : 9) * dt, min(V.acel * (tb ? 4 : 1) * dt, alvoV - a.v));
    } else { a.v = 0; const p = 1 - Math.exp(-5 * dt); a.bike.x += (a.x - a.bike.x) * p; a.bike.z += (a.z - a.bike.z) * p; } // no chão: a bike escorrega junto
    if (!(a.drift && a.lado)) a.desl = 0;
    if (a.tSai > 0) a.rumoV += dif(a.rumoSai, a.rumoV) * (1 - Math.exp(-13 * dt)); else if (!a.desl) a.rumoV += dif(a.rumo, a.rumoV) * (1 - Math.exp(-(a.drift ? abs(dif(a.rumo, a.rumoV)) > 0.5 ? 9 : 14 : 22) * dt)); // no drift a bike aponta antes de ir
    a.x += (sin(a.rumoV) * a.v + a.kx) * dt; a.z += (cos(a.rumoV) * a.v + a.kz) * dt;
    const k = Math.exp(-4 * dt); a.kx *= k; a.kz *= k;
    const n = mundo.resolver(a, a.modo === 'bike' ? 0.6 : 0.5);
    if (n) {
      const imp = -(sin(a.rumoV) * n.x + cos(a.rumoV) * n.z) * a.v;
      if (a.modo === 'bike' && imp > 7.5 && a.cdBatida <= 0) {
        a.cdBatida = 0.9; a.v *= 0.25; a.embalo = a.giro = a.mini = 0; emite('bateu', { a, imp });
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
    J.t += dt; J.hora = (J.hora + dt / CFG.segPorHora) % 24; festaPasso(dt);
    for (const g of J.guardas) {
      for (const k of ['caido', 'lento', 'imune', 'cdBatida']) if (g[k] > 0) g[k] -= dt;
      levanta(g);
      g.bot.tick -= dt; if (g.bot.tick <= 0) { g.bot.tick = 0.2; pensarGuarda(J, g, 0.2); } dirigir(J, g, dt); move(g, dt);
    }
    for (const z of J.pizz) pizzariaPasso(z, dt);
    for (const a of J.atores) {
      for (const k of ['caido', 'lento', 'imune', 'cdChute', 'cdRoubo', 'cdPau', 'cdBatida', 'tEstrago', 'tTurbo', 'mini', 'protPizza']) if (a[k] > 0) a[k] -= dt;
      for (const k in a.anim) if (k !== 'lado' && a.anim[k] > 0) a.anim[k] -= dt;
      if (a.tTurbo <= 0) a.turbo = min(1, a.turbo + dt / CFG.turboRecarga);
      if (a.tEstrago <= 0) a.estrago = 0;
      if (a.ficha && (a.tFicha -= dt) <= 0) { a.ficha--; a.tFicha = CFG.limpaFicha; if (!a.ficha) emite('limpo', { a }); }
      if (a.linhas + J.linhas.filter(l => l.a === a).length < a.maxLinhas) { a.cdLinha += dt; if (a.cdLinha > 8) { a.linhas++; a.cdLinha = 0; } }
      if (a.bot) { a.bot.tick -= dt; if (a.bot.tick <= 0) { a.bot.tick = 0.2; pensar(J, a, 0.2); } dirigir(J, a, dt); }
      levanta(a);
      const i = a.input;
      if (i.chuta) chuta(a); if (i.rouba) rouba(a); if (i.lanca) lanca(a, i.mira); if (i.linha) armaLinha(a); if (i.turbo) daTurbo(a); if (i.pula) pula(a);
      i.chuta = i.rouba = i.lanca = i.linha = i.turbo = i.pula = false;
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
      if (b) { v.t = 0; if (acerta(v.a, b, 'pau', v.certo)) J.totais.paus++; }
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
          let m = null, md = 1.7; for (const a of J.atores) { if (J.carga(a) || a.caido > 0) continue; const d = dist(a, o); if (d < md) { md = d; m = a; } }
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
