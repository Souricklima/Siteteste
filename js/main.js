// Liga tudo: laço principal, controles, interface e progresso salvo.
import { criarMundo, METADE, QUADRA, quadraPos, N, BECO } from './mundo.js';
import { criarJogo, CFG, VEICULOS, PRECO_CASA, PRECO_PIZZARIA } from './regras.js';
import { criarCena } from './cena.js';
import { retrato } from './retratos.js';
import { som, toca, ligar, circo } from './som.js';
import { criarAjuda } from './ajuda.js';

const $ = s => document.querySelector(s), { sin, cos, hypot, min, max, abs, atan2, PI } = Math;
const CHAVE = 'fdr-progresso-1';
const le = () => { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch { return {}; } };
const reais = n => 'R$ ' + Math.round(n).toLocaleString('pt-BR');
const mundo = criarMundo(), J = criarJogo(mundo, { salvo: le() }), eu = J.eu, ajuda = criarAjuda(J);
let toque = matchMedia('(pointer:coarse)').matches;
const salva = () => { try { localStorage.setItem(CHAVE, JSON.stringify({ dinheiro: eu.dinheiro, veic: eu.veic, casa: eu.casa, pizz: J.pizz.filter(z => z.dono === eu).map(z => z.id) })); } catch { /* sem armazenamento: joga sem salvar */ } };

// as placas e nomes são desenhados com a fonte do jogo; espera ela, mas não para sempre
await Promise.race([document.fonts.load('64px "Lilita One"').catch(() => 0), new Promise(r => setTimeout(r, 2500))]);
const V = criarCena($('#tela'), J), C = V.C;
let jogando = false, pausado = false, painel = null;

// ---------------- controles ----------------
const tecla = new Set(), ACOES = { ShiftLeft: 'turbo', ShiftRight: 'turbo', Space: 'pula', KeyT: 'linha' };
const stick = { id: null, x: 0, y: 0, ox: 0, oy: 0 }, olho = { id: null, x: 0, y: 0, t: -9 };
let agora = 0;
const age = a => { if (!jogando || painel) return; if (a === 'ataca') return ajuda.ataca(); eu.input[a] = true; if (a === 'lanca') eu.input.mira = atan2(C.x + C.ox + sin(C.yaw) * 14 - eu.x, C.z + C.oz + cos(C.yaw) * 14 - eu.z); };
let mirando = false; // botão direito do mouse mira; E derrapa quando não há nada para usar
const mira = v => { mirando = ajuda.mirando = C.mira = v; if (v && !eu.paus) avisa('Sem pau. Pegue um no chão'); };
const usa = () => { if (!jogando || painel) return; const c = J.agir(eu); if (!c) return; if (['mural', 'oficina', 'venda', 'casa'].includes(c.tipo)) abre(c.tipo, c.z); };
const VIRA = { KeyA: 1, ArrowLeft: 1, KeyD: -1, ArrowRight: -1 }, toque1 = { c: '', t: 0 }; let derrapa = '';
addEventListener('keydown', e => {
  if (e.code === 'Escape' || e.code === 'KeyP') { if (jogando) painel ? fecha() : abre('menu'); return; }
  if (!jogando || e.target.matches?.('input')) return;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code) && !painel) e.preventDefault();
  if (e.repeat) return; tecla.add(e.code);
  if (VIRA[e.code]) { const t = e.timeStamp; if (toque1.c === e.code && t - toque1.t < 320) derrapa = e.code; toque1.c = e.code; toque1.t = t; } // dois toques no mesmo lado: drift enquanto segurar
  if (e.code === 'KeyC') return fone();
  if (aberto && /^Digit[1-9]$/.test(e.code)) return pede(+e.code[5] - 1);
  if (e.code === 'KeyM') return painel === 'mapa' ? fecha() : abre('mapa');
  if (e.code === 'KeyE' || (e.code === 'Enter' && !painel)) { if (painel) fecha(); else { const c = J.contexto(eu); if (c && c.tipo !== 'nada') { tecla.delete(e.code); usa(); } } return; }
  if (ACOES[e.code]) age(ACOES[e.code]);
});
addEventListener('keyup', e => { tecla.delete(e.code); if (e.code === derrapa) derrapa = ''; }); addEventListener('blur', () => { tecla.clear(); mira(false); });
const tela = $('#tela'), preso = () => document.pointerLockElement === tela;
const gira = (dx, dy, k) => { C.yaw -= dx * k; C.pitch = max(-.12, min(1.1, C.pitch + dy * k * .8)); olho.t = agora; };
// rodinha para trás puxa o guidão e sobe a frente; para a frente, abaixa
tela.addEventListener('wheel', e => { if (!jogando || painel || e.ctrlKey) return; e.preventDefault(); eu.input.puxa = max(-1, min(1, (eu.input.puxa || 0) + max(-1.2, min(1.2, e.deltaY * (e.deltaMode ? 33 : 1) / 100)) * .45)); }, { passive: false });
tela.addEventListener('contextmenu', e => e.preventDefault());
tela.addEventListener('pointerdown', e => {
  if (!jogando || painel) return; ligar();
  if (e.pointerType === 'mouse') {
    if (preso()) return;
    olho.id = e.pointerId; olho.x = olho.x0 = e.clientX; olho.y = olho.y0 = e.clientY; olho.t0 = e.button === 0 ? performance.now() : 0;
    try { tela.requestPointerLock()?.catch?.(() => 0); } catch { /* sem travar o mouse: arrastar continua valendo */ }
  } else if (e.preventDefault(), stick.id === null && e.clientX < innerWidth * .5) {
    toque = true;
    Object.assign(stick, { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: 0, y: 0 }); const s = $('#stick'); s.style.cssText = `display:block;left:${e.clientX}px;top:${e.clientY}px`; s.firstChild.style.transform = ''; $('#base').style.visibility = 'hidden';
  } else if (olho.id === null) { olho.id = e.pointerId; olho.x = e.clientX; olho.y = e.clientY; }
  try { tela.setPointerCapture(e.pointerId); } catch { /* ponteiro já solto */ }
});
// Botões do mouse: os dois podem estar apertados ao mesmo tempo, e só os eventos de mouse avisam do segundo
tela.addEventListener('mousedown', e => { if (!jogando || painel) return; if (e.button === 2) mira(true); else if (e.button === 0 && (mirando || preso())) { olho.t0 = 0; age(mirando ? 'lanca' : 'ataca'); } });
addEventListener('mouseup', e => { if (e.button === 2 && mirando) mira(false); });
addEventListener('pointermove', e => {
  if (e.pointerId === stick.id) {
    const R = 50; let dx = e.clientX - stick.ox, dy = e.clientY - stick.oy, d = hypot(dx, dy) || 1; const S = $('#stick');
    if (d > R * 1.3) { const k = (d - R * 1.3) / d; stick.ox += dx * k; stick.oy += dy * k; S.style.left = stick.ox + 'px'; S.style.top = stick.oy + 'px'; dx = e.clientX - stick.ox; dy = e.clientY - stick.oy; d = hypot(dx, dy) || 1; } // o controle segue o polegar
    const m = min(1, d / R); stick.x = dx / d * m; stick.y = dy / d * m; S.firstChild.style.transform = `translate(${dx}px,${dy}px)`;
  } else if (preso()) { if (!painel && abs(e.movementX) < 250) gira(e.movementX, e.movementY, .0026); }
  else if (e.pointerId === olho.id) { gira(e.clientX - olho.x, e.clientY - olho.y, e.pointerType === 'mouse' ? .005 : .0068); olho.x = e.clientX; olho.y = e.clientY; }
});
const solta = e => {
  if (e.type === 'pointerup' && e.pointerId === olho.id && e.pointerType === 'mouse' && olho.t0 && performance.now() - olho.t0 < 250 && hypot(e.clientX - olho.x0, e.clientY - olho.y0) < 6) age('ataca'); // clique sem arrastar ataca mesmo quando o navegador não prende o mouse
  if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; $('#stick').style.display = 'none'; $('#base').style.visibility = ''; } if (e.pointerId === olho.id) olho.id = null; };
addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
document.querySelectorAll('#acoes button').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); ligar(); const a = b.dataset.a; if (a !== 'drift') age(a === 'pulo' ? 'pula' : a); }));
$('#contexto').addEventListener('click', e => { usa(); e.currentTarget.blur(); }); $('#menu').onclick = () => abre('menu'); $('#mapa').onclick = () => abre('mapa');
// ---- app de pedidos: não pausa nem prende o controle ----
let aberto = false;
function fone(v = !aberto) { aberto = v; ligar(); toca.clique(); $('#fone').hidden = !v; $('#app').setAttribute('aria-expanded', v); $('#app').blur(); if (v) telaFone(); }
function pede(i) { const z = J.pizz[i]; if (!z || eu.senha) return; J.pedirSenha(eu, z); fone(false); }
const limpaEm = () => eu.tFicha + (eu.ficha - 1) * CFG.limpaFicha;
function telaFone() {
  const m = p => Math.round(hypot(p.x - eu.x, p.z - eu.z)) + ' m', s = eu.senha, rua = J.pedidos.filter(o => o.dono && o.dono !== eu).sort((a, b) => hypot(a.x - eu.x, a.z - eu.z) - hypot(b.x - eu.x, b.z - eu.z));
  let h = eu.ficha ? `<h3>Ficha suja</h3><p>Você bateu em gente à toa. O app volta a dar senha em ${Math.ceil(limpaEm())} s.</p>` : J.rolando() ? '<h3>Hora da Pizza</h3><p>As senhas voltam depois da festa. Passe na frente das pizzarias, cada uma dá 10 por vez.</p>' : s ? `<h3>Sua senha é ${s.num}</h3><p>${s.z.nome}, a ${m(s.z.p.balcao)}. ${s.z.chamada?.a === eu ? 'É a sua vez: chegue no balcão e o pedido é seu.' : 'O app avisa quando chamar.'}</p><button class="sair" data-sai="1">Desistir da senha</button>`
    : '<h3>Pegar senha</h3>' + J.pizz.map((z, i) => { const f = z.fila.length + (z.chamada ? 1 : 0); return `<button data-z="${i}" style="--c:${z.p.css}"><u></u><span><strong>${toque ? '' : i + 1 + '. '}${z.nome}</strong>${f ? f + ' na fila' : 'Sem fila'}</span><em>${m(z.p.balcao)}</em></button>`; }).join('');
  h += '<h3>Na rua agora</h3>' + (rua.length ? rua.map(o => `<button class="rua" data-o="${o.id}"><img alt="" src="${retrato(o.casa.foto).url}"><span><strong>${o.dono.nome}</strong>leva para ${o.casa.nome}</span><em>${ajuda.marcado === o ? 'Seguindo' : m(o)}</em></button>`).join('') : '<p>Ninguém com pedido neste momento.</p>');
  muda($('#fone'), h);
}
$('#app').onclick = () => fone();
let toqueFone = null; // a lista se atualiza sozinha, então guarda o item no começo do toque
$('#fone').addEventListener('pointerdown', e => { const b = e.target.closest('button'); toqueFone = b ? { ...b.dataset } : null; });
$('#fone').addEventListener('click', e => {
  const d = e.detail ? toqueFone : e.target.closest('button')?.dataset; toqueFone = null; if (!d) return;
  if (d.z) pede(+d.z); if (d.sai) { J.largaSenha(eu); telaFone(); }
  if (d.o) { const o = J.pedidos.find(o => o.id === +d.o); if (o?.dono) { ajuda.marcado = o; avisa(`Atrás de ${o.dono.nome}!`, 'ouro'); fone(false); } }
});
$('#cartao').addEventListener('pointerdown', e => { if (e.target.closest('.meta,.senha')) { e.preventDefault(); fone(); } });

let puxando = false;
function leControles(dt) {
  const k = c => tecla.has(c); let x = stick.x, y = -stick.y;
  if (!painel) { x += (k('KeyD') || k('ArrowRight')) - (k('KeyA') || k('ArrowLeft')); y += (k('KeyW') || k('ArrowUp')) - (k('KeyS') || k('ArrowDown')); } else x = y = 0;
  let emp = false;
  const m = hypot(x, y); if (m > 1) { x /= m; y /= m; }
  const s = sin(C.yaw), c = cos(C.yaw), i = eu.input; i.mx = s * y - c * x; i.mz = c * y + s * x; i.drift = !painel && !!derrapa && k(derrapa);
  // no drift, W faz a esquina e sai reto na rua, o lado contrário abre a curva, e sem nenhum dos dois ela continua fechando
  i.arco = i.drift ? VIRA[derrapa] : 0; i.abre = !i.drift ? 0 : Object.keys(VIRA).some(c => VIRA[c] === -i.arco && k(c)) ? 2 : k('KeyW') || k('ArrowUp') ? 1 : 0; if (i.drift && !hypot(x, y)) i.mx = sin(eu.rumo), i.mz = cos(eu.rumo);
  // no toque, puxar o controle para trás com a bike embalada empina em vez de dar meia-volta
  if (toque && stick.id !== null && eu.modo === 'bike' && hypot(i.mx, i.mz) > .7) {
    let d = abs((atan2(i.mx, i.mz) - eu.rumo) % (2 * PI)); if (d > PI) d = 2 * PI - d;
    if (puxando ? d > 2 && eu.v > 3 : d > 2.6 && eu.v > 6) { puxando = emp = true; i.mx = sin(eu.rumo); i.mz = cos(eu.rumo); } else puxando = false;
  } else puxando = false;
  i.empina = emp; ajuda.passo(dt, C.yaw, toque && !mirando); if (mirando) olho.t = agora;
  // no drift a câmera olha para onde a bike vai, não para onde aponta, e na saída já termina alinhada com a rua
  if (!mirando && (eu.lado || eu.tSai > 0)) { let d = ((eu.lado ? eu.rumoV : eu.rumoSai) - C.yaw) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; C.yaw += d * (eu.lado ? 1 - Math.exp(-7 * dt) : min(1, 3 * dt / max(eu.tSai, dt))); }
  // câmera acompanha a bike quando ninguém está mexendo nela
  else if (eu.v > 2 && agora - olho.t > (preso() ? 1.6 : .9) && y > -.4) { const b = ajuda.alvo, foco = b && J.roubavel(eu, b) && !eu.pizzas ? atan2(b.x - eu.x, b.z - eu.z) : eu.rumo; let d = (foco - C.yaw) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; const f = min(1, eu.v / 10) * (eu.modo === 'bike' ? 2.4 : 1.3); C.yaw += d * (1 - Math.exp(-f * dt)); C.pitch += (.27 - C.pitch) * (1 - Math.exp(-1.2 * dt)); }
}

// ---------------- avisos e som a partir dos eventos ----------------
function avisa(t, c = '') { const p = document.createElement('p'); p.textContent = t; p.className = c; const A = $('#avisos'); A.append(p); while (A.children.length > 3) A.firstChild.remove(); setTimeout(() => p.remove(), 2600); }
const vibra = t => { try { navigator.vibrate?.(t); } catch { /* sem vibração */ } };
const LINHAS = { chute: 'te chutou', pau: 'te acertou com um pau', linha: 'te pegou numa linha' };
const ESQUIVA = { chute: 'Pulou o chute!', linha: 'Pulou a linha!', puxao: 'Escapou do puxão!' }, NO = { 'praça': 'na praça', campinho: 'no campinho' };
const FALAS = ['Valeu! Chegou bonitinho.', 'Tá sujo, hein? A comida tá ótima.', 'Cadê seu braço? Enfim, obrigado.', 'Sem os dois braços e entregou. Respeito.'];
function eventos() {
  for (const e of J.eventos) {
    const m = e.a === eu, d = e.a ? hypot(e.a.x - eu.x, e.a.z - eu.z) : 99;
    switch (e.tipo) {
      case 'senha': if (m) { toca.senha(); avisa(`Senha ${e.num} na ${e.z.nome}`); } break;
      case 'chamou': if (m) { toca.sino(); vibra(80); avisa(`Senha ${e.num}! Sua vez na ${e.z.nome}`, 'ouro'); } break;
      case 'perdeuSenha': if (m) { toca.ruim(); avisa('Demorou: sua senha passou para o próximo', 'ruim'); } break;
      case 'retirou': if (m) { toca.pega(); avisa(`Leve para ${e.o.casa.nome}`, 'bom'); } else if (d < 45) avisa(`${e.a.nome} saiu com pedido`); break;
      case 'pegou': if (m) { toca.pega(); avisa(e.antes === eu ? 'Recuperou o pedido!' : `Pegou! Leve para ${e.o.casa.nome}`, 'bom'); } else if (e.antes === eu) avisa(`${e.a.nome} pegou seu pedido!`, 'ruim'); break;
      case 'roubou': if (m) { toca.rouba(); vibra(40); C.tremor = .25; avisa(`Roubou de ${e.de.nome}! Leve para ${e.o.casa.nome}`, 'ouro'); } else if (e.de === eu) { toca.ruim(); vibra(120); avisa(`${e.a.nome} puxou seu pedido!`, 'ruim'); } if (d < 60) V.estouro(e.a.x, 1.4, e.a.z, ['#ffffff', '#ffc93c'], 8, 3); break;
      case 'vazio': if (m) avisa('Encoste em quem tem pedido'); break;
      case 'parado': if (m) avisa('Passe correndo para roubar'); break;
      case 'pulou': if (m) toca.pulo(); break;
      case 'pousou': if (m) { toca.pousa(); C.tremor = max(C.tremor, .15); } break;
      case 'tombou': if (m) { puxando = false; C.tremor = 1; vibra(200); toca.pancada(); avisa('Exagerou na empinada!', 'ruim'); } if (d < 60) V.estouro(e.a.x, 1, e.a.z, ['#ffc93c', '#fff8ea'], 12, 5); break;
      case 'esquivou': if (m) { toca.rouba(); avisa(ESQUIVA[e.golpe], 'ouro'); } else if (e.quem === eu && e.golpe !== 'linha') avisa(`${e.a.nome} pulou!`); break;
      case 'carregou': if (m) { toca.carga(e.n); vibra(15); } break;
      case 'impulso': if (m) { toca.impulso(e.n); vibra(25 * e.n); C.tremor = max(C.tremor, .12 * e.n); } break;
      case 'denuncia': if (m) { toca.ruim(); avisa('Bateu à toa. Na próxima, sua ficha suja', 'ruim'); } break;
      case 'fichado': if (m) { toca.sirene(); vibra([80, 60, 80]); avisa(e.visto ? 'O guarda viu você bater à toa!' : 'Denunciaram você!', 'ruim'); avisa('Ficha suja: sem pedidos por um tempo'); } else if (d < 50) avisa(`${e.a.nome} sujou a ficha`); break;
      case 'multou': if (m) { toca.ruim(); C.tremor = .8; vibra(200); avisa(e.v ? `Multa de ${reais(e.v)}` : 'O guarda te parou', 'ruim'); avisa('Ficha limpa de novo'); salva(); } else if (e.vit === eu) { toca.dinheiro(); avisa(`+ ${reais(e.parte)} de indenização de ${e.a.nome}`, 'bom'); salva(); } else if (d < 45) avisa(`O guarda multou ${e.a.nome}`); break;
      case 'limpo': if (m) { toca.sino(); avisa('Ficha limpa. Já pode pegar pedido', 'bom'); } break;
      case 'semSenha': if (m) { toca.ruim(); avisa('Com a ficha suja o app não dá senha', 'ruim'); } break;
      case 'festaAviso': toca.sino(); avisa(J.festa.tipo === 'pizza' ? `Hora da Pizza ${NO[J.festa.local.nome]}!` : 'Pedido especial chegando!', 'ouro'); break;
      case 'festaComeca': toca.festa(); vibra([60, 40, 60]); avisa('Hora da Pizza!', 'ouro'); avisa(eu.pedido ? 'Entregue o seu pedido e corra para a festa' : 'Passe na frente das pizzarias: cada uma dá 10'); break;
      case 'festaFim': { const i = e.placar.findIndex(p => p.a === eu), p = e.placar[i]; toca.festa(); if (p.p) { avisa(`${i + 1}º lugar: + ${reais(p.p)}`, 'ouro'); V.estouro(eu.x, 1.6, eu.z, ['#ffc93c', '#2fd07a', '#ffffff'], 30, 7); salva(); } else avisa('Acabou a festa'); break; }
      case 'empilhou': if (m) toca.pizza(eu.pizzas); break;
      case 'fornada': if (m) { for (let q = 0; q < 5; q++) setTimeout(() => toca.pizza(eu.pizzas - 8 + q * 2), q * 55); vibra(40); C.tremor = .2; avisa(`+${e.n} pizzas da ${e.z.nome}`, 'bom'); } if (d < 60) V.estouro(e.a.x, 1.6, e.a.z, ['#ffc93c', '#fff8ea'], 6, 3); break;
      case 'boloMudou': toca.sino(); vibra([50, 40, 50]); avisa(`Muita gente ${e.de.para.replace(/^a /, 'na ').replace(/^o /, 'no ')}!`, 'ruim'); avisa(`Entrega mudou para ${e.para.para}`, 'ouro'); break;
      case 'serviu': if (m) { toca.pizza(eu.festa); V.estouro(eu.x, 1.4, eu.z, ['#ffc93c', '#e5352b'], 2, 3); } break;
      case 'puxouPilha': if (m) { toca.rouba(); vibra(40); C.tremor = .3; avisa(`Puxou ${e.n} ${e.n > 1 ? 'pizzas' : 'pizza'} de ${e.de.nome}!`, 'ouro'); } else if (e.de === eu) { toca.ruim(); vibra(120); avisa(`${e.a.nome} levou ${e.n} ${e.n > 1 ? 'pizzas' : 'pizza'} suas!`, 'ruim'); } break;
      case 'espalhou': if (d < 70) { V.estouro(e.a.x, 1.6, e.a.z, ['#ffc93c', '#fff8ea', '#e5352b'], min(24, 6 + e.n), 7); V.mancha(e.a.x, e.a.z, ['#e5352b', '#ffc93c'], min(8, 2 + e.n), 3); } if (!m && d < 40 && e.n > 3) avisa(`${e.n} pizzas no chão!`, 'ouro'); break;
      case 'boloComeca': toca.festa(); vibra([60, 40, 60]); avisa('O bolo especial está na rua!', 'ouro'); avisa('3 minutos. Só recebe quem entregar'); break;
      case 'boloPegou': if (m) { toca.pega(); vibra(60); C.tremor = .3; avisa(`O bolo é seu! Leve para ${J.festa.local.para}`, 'ouro'); } else { if (e.antes === eu) { toca.ruim(); vibra(120); } avisa(e.antes === eu ? `${e.a.nome} tomou o bolo de você!` : `${e.a.nome} está com o bolo`, e.antes === eu ? 'ruim' : ''); } break;
      case 'boloCaiu': if (m || d < 60) avisa('O bolo caiu!', m ? 'ruim' : 'ouro'); break;
      case 'boloFim': if (m) { toca.dinheiro(); toca.festa(); vibra([40, 40, 80]); V.estouro(eu.x, 1.6, eu.z, ['#ffc93c', '#ff8fb8', '#ffffff'], 40, 8); avisa(`+ ${reais(e.p)} pelo bolo!`, 'ouro'); salva(); } else { toca.ruim(); avisa(e.a ? `${e.a.nome} entregou o bolo e levou ${reais(e.p)}` : 'O tempo acabou e ninguém entregou o bolo'); } break;
      case 'turbo': if (m) { toca.turbo(); vibra(30); C.tremor = .3; } break;
      case 'chute': if (d < 30) toca.chute(); break;
      case 'acertou': { const q = hypot(e.alvo.x - eu.x, e.alvo.z - eu.z); if (q < 60) { toca.pancada(); V.estouro(e.alvo.x, 1, e.alvo.z, ['#e5352b', '#ffc93c', '#fff8ea'], 16, 6); V.mancha(e.alvo.x, e.alvo.z, ['#e5352b', '#ffc93c', '#ff6a3c'], 4); } if (e.alvo === eu) { C.tremor = 1; vibra(200); avisa(`${e.quem.nome} ${LINHAS[e.golpe]}!`, 'ruim'); } else if (e.quem === eu) { C.tremor = .4; vibra(50); avisa(e.golpe === 'linha' ? `${e.alvo.nome} caiu na sua linha!` : `Derrubou ${e.alvo.nome}!`, 'bom'); } break; }
      case 'bravo': if (e.quem === eu || e.alvo === eu || e.o.dono === eu) { toca.ruim(); avisa(`${e.o.casa.nome} viu a briga e fechou a porta`, 'ruim'); } break;
      case 'cancelou': if (e.quem === eu || e.alvo === eu || m) { toca.ruim(); avisa(`${e.o.casa.nome} cancelou o pedido por causa da bagunça`, 'ruim'); } break;
      case 'destruiu': if (m) { toca.ruim(); avisa('O pedido virou papa', 'ruim'); } break;
      case 'bateu': if (m) { toca.pancada(); C.tremor = .5; vibra(60); } break;
      case 'entregou': if (m) { toca.dinheiro(); vibra([40, 40, 80]); V.estouro(eu.x, 1.6, eu.z, ['#ffc93c', '#2fd07a', '#ffffff'], 30, 7); avisa(`+ ${reais(e.g)}`, 'ouro'); avisa(FALAS[min(3, e.a.estrago)]); salva(); } break;
      case 'comissao': if (m) { avisa(`+ ${reais(e.c)} da ${e.z.nome}`, 'bom'); salva(); } break;
      case 'armou': if (m) { toca.clique(); avisa('Linha armada atrás de você', 'bom'); } break;
      case 'foraBeco': if (m) avisa('A linha precisa de um beco, entre dois muros'); break;
      case 'semLinha': if (m) avisa('Sem linha agora. Ela volta quando a outra sumir'); break;
      case 'pegouPau': if (m) { toca.clique(); avisa('Pegou um pau'); } break;
      case 'comprou': if (m) { toca.dinheiro(); salva(); } break;
    }
  }
  J.eventos.length = 0;
}

// ---------------- mapa ----------------
const base = document.createElement('canvas'), E = 4, LADO = METADE * 2; base.width = base.height = LADO * E;
{ const g = base.getContext('2d'); g.scale(E, E); g.translate(METADE, METADE); g.fillStyle = '#7b7488'; g.fillRect(-METADE, -METADE, LADO, LADO);
  for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { const x = quadraPos(a), z = quadraPos(b), v = [mundo.praca, mundo.campo, mundo.mansao].some(q => q.x === x && q.z === z); g.fillStyle = v ? '#8cc266' : '#e9dcc4'; g.fillRect(x - 20, z - 20, QUADRA, QUADRA); if (!v) { g.fillStyle = '#a79fb0'; g.fillRect(x - BECO / 2, z - 20, BECO, QUADRA); g.fillRect(x - 20, z - BECO / 2, QUADRA, BECO); } }
  g.fillStyle = '#c4b193'; for (const c of [...mundo.casas.map(c => c.corpo), ...mundo.predios.map(p => p.c), mundo.mansao.corpo, ...mundo.muros.filter(m => m.mansao)]) g.fillRect(c.x0, c.z0, c.x1 - c.x0, c.z1 - c.z0);
  for (const p of mundo.pizzarias) { g.fillStyle = p.css; g.fillRect(p.area.x0, p.area.z0, p.area.x1 - p.area.x0, p.area.z1 - p.area.z0); } }
function desenhaMapa(cv, yaw, raio, cx, cz, nomes) {
  const g = cv.getContext('2d'), W = cv.width, k = W / 2 / raio, s = sin(yaw), c = cos(yaw); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#5f9e4a'; g.fillRect(0, 0, W, W);
  const e = k / E; g.setTransform(-c * e, -s * e, s * e, -c * e, W / 2 + (c * (METADE + cx) - s * (METADE + cz)) * k, W / 2 + (s * (METADE + cx) + c * (METADE + cz)) * k); g.drawImage(base, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0);
  const u = W / 320, pt = (x, z, prende, fn) => { let dx = x - cx, dz = z - cz, a = (-c * dx + s * dz) * k, b = (-s * dx - c * dz) * k; const L = W / 2 - 17 * u, f = max(Math.abs(a), Math.abs(b)) / L; if (f > 1) { if (!prende) return; a /= f; b /= f; } fn(W / 2 + a, W / 2 + b); };
  const bola = (r, cor, borda = '#fff') => (x, y) => { g.beginPath(); g.arc(x, y, r * u, 0, 7); g.fillStyle = cor; g.fill(); g.lineWidth = 3 * u; g.strokeStyle = borda; g.stroke(); };
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const letra = (cor, t, r = 14) => (x, y) => { bola(r, cor)(x, y); g.fillStyle = '#fff'; g.font = `${19 * u}px "Lilita One", sans-serif`; g.fillText(t, x, y + u); };
  const F = J.festa, roda = F.fase !== 'espera' && F.fase !== 'podio';
  if (roda) pt(F.local.x, F.local.z, true, (x, y) => { bola(17, F.tipo === 'pizza' ? '#2fd07a' : '#ff8fb8', '#2a2030')(x, y); g.fillStyle = '#2a2030'; g.font = `${20 * u}px "Lilita One", sans-serif`; g.fillText('!', x, y + u); }); else pt(mundo.mansao.x, mundo.mansao.z, false, letra('#7a3fd0', 'M'));
  for (const o of mundo.oficinas) pt(o.x, o.z, false, letra('#2f6fd0', 'O')); if (!eu.casa) pt(mundo.venda.seguro.x, mundo.venda.seguro.z, false, letra('#2bb3b0', 'C')); else pt(mundo.venda.seguro.x, mundo.venda.seguro.z, false, letra('#2a2030', 'C'));
  for (const z of J.pizz) pt(z.p.balcao.x, z.p.balcao.z, true, letra(z.p.css, 'P'));
  for (const l of J.linhas) if (l.a === eu) pt((l.x0 + l.x1) / 2, (l.z0 + l.z1) / 2, false, bola(5, '#ffc93c', '#2a2030'));
  for (const o of J.pedidos) { if (o.noBalcao || o.dono === eu) continue; pt(o.x, o.z, true, (x, y) => { g.save(); g.beginPath(); g.arc(x, y, 14 * u, 0, 7); g.lineWidth = 6 * u; g.strokeStyle = o.dono ? '#e5352b' : '#ffc93c'; g.stroke(); g.clip(); g.drawImage(retrato(o.casa.foto), x - 14 * u, y - 14 * u, 28 * u, 28 * u); g.restore(); }); }
  if (J.rolando()) for (const a of J.atores) if (a !== eu && a.pizzas > 2) pt(a.x, a.z, false, letra('#e5352b', a.pizzas, 9 + a.pizzas * .5));
  if (J.bolo && !eu.bolo) pt(J.bolo.x, J.bolo.z, true, bola(13, '#ff8fb8', '#2a2030'));
  for (const a of J.guardas) pt(a.x, a.z, a.bot.alvo === eu, letra(a.bot.alvo ? '#e5352b' : '#1c3f8f', 'G', 11));
  if (eu.pedido) pt(eu.pedido.casa.seguro.x, eu.pedido.casa.seguro.z, true, bola(12, '#2fd07a'));
  pt(eu.x, eu.z, true, (x, y) => { g.save(); g.translate(x, y); const h = eu.rumo - yaw; g.rotate(-h); g.beginPath(); g.moveTo(0, -15 * u); g.lineTo(11 * u, 11 * u); g.lineTo(0, 5 * u); g.lineTo(-11 * u, 11 * u); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 4 * u; g.strokeStyle = '#2a2030'; g.lineJoin = 'round'; g.stroke(); g.restore(); });
  if (nomes) { g.font = `${15 * u}px "Lilita One", sans-serif`; g.lineWidth = 5 * u; g.strokeStyle = '#fff8ea'; g.lineJoin = 'round'; for (const [p, t] of [...J.pizz.map(z => [z.p.balcao, z.nome]), ...mundo.oficinas.map(o => [o, 'Oficina']), [mundo.mansao, 'Mansão'], [mundo.venda.seguro, eu.casa ? 'Sua casa' : 'Casa à venda']]) pt(p.x, p.z, false, (x, y) => { x = max(48 * u, min(W - 48 * u, x)); g.strokeText(t, x, y + 25 * u); g.fillStyle = '#2a2030'; g.fillText(t, x, y + 25 * u); });
    for (const [p, t] of [[mundo.praca, 'Praça'], [mundo.campo, 'Campo']]) pt(p.x, p.z, false, (x, y) => { g.strokeText(t, x, y); g.fillText(t, x, y); }); }
}

// ---------------- HUD ----------------
const corVida = v => v > .6 ? '#1f9a55' : v > .3 ? '#f0a020' : '#e5352b';
const muda = (el, h) => { if (el.h !== h) { el.h = h; el.innerHTML = h; } }; // só recebe textos do próprio jogo
const relogio = t => `${Math.floor(max(0, t) / 60)}:${String(Math.floor(max(0, t) % 60)).padStart(2, '0')}`;
function evento() {
  const F = J.festa, pizza = F.tipo === 'pizza'; if (F.fase === 'espera') return '';
  const caixa = (t, r, txt, c = '') => `<div class="evento ${pizza ? '' : 'bolo'} ${c}"><strong>${t}</strong><em>${r}</em><small>${txt}</small></div>`;
  if (F.fase === 'aviso') return caixa(pizza ? 'Hora da Pizza' : 'Pedido especial', relogio(F.t), pizza ? `Festa ${NO[F.local.nome]}. Leve o máximo de pizzas que puder.` : 'Um bolo só para o bairro todo. Vai aparecer na rua.');
  if (F.fase === 'podio') return caixa(pizza ? 'Pódio da festa' : 'Pedido especial', '', pizza ? F.placar.filter(p => p.n).slice(0, 3).map((p, i) => `<span class="${p.a === eu ? 'eu' : ''}">${i + 1}º ${p.a.nome}, ${p.n} pizzas <b>${reais(p.p)}</b></span>`).join('') : F.venceu ? `${F.venceu.nome} entregou e levou ${reais(F.placar[0].p)}.` : 'Ninguém entregou. O bolo estragou.');
  if (!pizza) { const d = J.bolo?.dono; return caixa(d === eu ? `Leve para ${F.local.para}` : 'Bolo especial', relogio(F.t), d === eu ? (J.bolo.prog > 0 ? `Entregando… ${Math.ceil(CFG.boloEntrega - J.bolo.prog)}` : `Vale ${reais(J.premioBolo(eu))} e sobe enquanto você segura.`) : d ? `${d.nome} está com ele. Encoste correndo ou derrube.` : 'Está no chão. Quem pegar, pegou.', d === eu ? 'meu' : ''); }
  const l = J.placar(), i = l.indexOf(eu), k = l[0] === eu ? l[1] : l[0];
  return caixa('Hora da Pizza', relogio(F.t), `<span class="eu">${i + 1}º Você, ${eu.festa}${eu.pizzas ? ` + ${eu.pizzas} na pilha` : ''}</span><span>${l[0] === eu ? '2º' : '1º'} ${k.nome}, ${k.festa}</span>`);
}
let avisouEmp = false, grana = -1, chamariz = null;
function hud() {
  if (eu.dinheiro !== grana) { const G = $('#grana'); G.textContent = reais(eu.dinheiro); if (grana >= 0 && eu.dinheiro > grana) { G.classList.remove('pulo'); void G.offsetWidth; G.classList.add('pulo'); } grana = eu.dinheiro; }
  const o = eu.pedido, s = eu.senha, ev = evento(); let h = ev;
  if (eu.ficha) h += `<div class="ficha"><b>${'★'.repeat(eu.ficha)}</b><span><strong>Ficha suja</strong>Sem pedidos por ${Math.ceil(limpaEm())} s. Fuja do guarda.</span></div>`;
  if (o) { const v = o.vida / o.max, st = o.bravo > 0 ? `Porta fechada: espere ${Math.ceil(o.bravo)}s sem briga` : J.seguro(eu) ? 'Entregando…' : `${o.prato.nome}, ${o.prato.dica}${o.brigas ? '. Mais uma briga na porta e cancela' : ''}`; h += `<div class="pedido ${o.bravo > 0 ? 'bravo' : ''}"><img alt="" src="${retrato(o.casa.foto).url}"><strong>${o.casa.nome}</strong><em>${reais(J.gorjeta(o))}</em><div class="vida" style="--c:${corVida(v)}"><i style="width:${Math.round(v * 100)}%"></i></div><small>${st}</small></div>`; }
  if (s && !J.rolando()) { const vez = s.z.chamada?.a === eu, f = s.z.fila.findIndex(q => q.a === eu) + (s.z.chamada ? 1 : 0); h += `<div class="senha ${vez ? 'vez' : ''}" style="--c:${s.z.p.css}"><b>${s.num}</b><span><strong>${vez ? `Sua vez! Volte em ${Math.ceil(s.z.chamada.t)}s` : f ? `${f} na sua frente` : 'Você é o próximo'}</strong>${s.z.nome}</span></div>`; }
  if (ev || eu.ficha) { /* o cartão do evento já diz o que fazer */ } else if (!o && !s) h = `<button class="meta"><b>Pegar senha no app</b>${eu.stats.roubos ? 'Ou tome o pedido de alguém.' : 'Ou encoste correndo em quem tem pedido: você puxa sozinho.'}</button>`; else if (!o && !(s.z.chamada?.a === eu) && eu.stats.senhas < 3) h += '<div class="meta">Enquanto espera, veja o mural e decore as casas dos clientes.</div>';
  muda($('#cartao'), h);
  const c = J.contexto(eu), B = $('#contexto'); B.hidden = !c || !!painel; if (c) { B.className = c.tipo === 'nada' ? 'nada' : ''; muda(B, (c.tipo === 'nada' ? '' : '<kbd>E</kbd> ') + c.txt); }
  $('#relogio').textContent = `${String(Math.floor(J.hora)).padStart(2, '0')}:${String(Math.floor(J.hora % 1 * 6) * 10).padStart(2, '0')}`; $('#mira').hidden = !mirando || !!painel; $('#mira').className = eu.paus ? '' : 'vazio';
  const bt = a => document.querySelector(`#acoes [data-a=${a}]`), pau = ajuda.golpe === 'pau';
  bt('ataca').style.setProperty('--cd', max(0, pau ? eu.cdPau / .8 : eu.cdChute / CFG.esperaChute)); bt('ataca').className = pau ? 'pau' : ''; $('#tAtaca').textContent = pau ? 'Jogar pau' : 'Chutar'; $('#nPau').textContent = eu.paus; $('#nPau').hidden = !eu.paus;
  bt('turbo').style.setProperty('--cd', eu.tTurbo > 0 ? 0 : 1 - eu.turbo); bt('turbo').className = eu.modo !== 'bike' || eu.lento > 0 ? 'fora' : eu.turbo >= 1 ? 'cheio' : '';
  bt('pulo').style.setProperty('--cd', eu.emp > .1 ? min(1, eu.emp / CFG.empinaCai) : 0); bt('pulo').className = eu.emp > CFG.empinaSegura - .4 ? 'perigo' : eu.emp > .1 ? 'empina' : ''; if (eu.emp > CFG.empinaSegura - .4 && !avisouEmp) { avisouEmp = true; vibra(60); avisa(eu.roda ? 'Rode para a frente!' : 'Solta!', 'ruim'); } if (!eu.emp) avisouEmp = false; $('#tPulo').textContent = !eu.roda && eu.emp > CFG.empinaSegura - .4 ? 'Solta!' : 'Pulo'; bt('drift').className = ['', 'cheio', 'n2', 'n3'][eu.drift ? max(1, J.nivelDrift(eu)) : 0];
  bt('linha').className = !eu.linhas ? 'fora' : J.novoBeco(eu) ? 'pronto' : '';
  $('#folego').firstChild.style.transform = `scaleX(${eu.folego})`; $('#folego').className = eu.cansado ? 'cansado' : '';
}
const setas = Array.from({ length: 3 }, () => { const d = document.createElement('div'); $('#setas').append(d); return d; });
function apontar() {
  const l = [], o = eu.pedido; chamariz = null;
  if (o) l.push([o.casa.seguro, o.casa.nome, '#1f9a55']);
  if (eu.senha?.z.chamada?.a === eu) { const z = eu.senha.z; if (!o) chamariz = z.p.balcao; l.push([z.p.balcao, z.nome, z.p.css]); }
  const F = J.festa, perto = (l, f) => l.filter(f).sort((a, b) => hypot(a.x - eu.x, a.z - eu.z) - hypot(b.x - eu.x, b.z - eu.z))[0];
  if (J.rolando() && !o) {
    const z = perto(J.pizz.filter(z => J.temPizza(eu, z)).map(z => ({ x: z.p.coleta.x, z: z.p.coleta.z, n: z.nome, cor: z.p.css })), () => true), rico = perto(J.atores, a => a !== eu && a.pizzas > 5 && !J.naFesta(a)), cheia = eu.pizzas >= CFG.maxPilha || (eu.pizzas > 0 && F.t < 25);
    if (eu.pizzas) l.push([F.local, 'Festa', '#1f9a55']); if (z && !cheia) l.push([z, z.n, z.cor]); if (rico) l.push([rico, `${rico.nome}, ${rico.pizzas} pizzas`, '#e5352b']);
    chamariz = eu.pizzas > 29 || cheia || (eu.pizzas > 9 && z && hypot(z.x - eu.x, z.z - eu.z) > hypot(F.local.x - eu.x, F.local.z - eu.z)) || !z ? { x: F.local.x, z: F.local.z, cor: 0x2fd07a } : z;
    if (chamariz === z) chamariz = { x: z.x, z: z.z };
  }
  if (J.bolo && !o) { const p = eu.bolo ? F.local : J.bolo; l.push([p, eu.bolo ? F.local.nome : J.bolo.dono ? J.bolo.dono.nome + ' com o bolo' : 'Bolo no chão', '#c2407a']); chamariz = { x: p.x, z: p.z, cor: 0xff8fb8 }; }
  const g = J.guardas.find(g => g.bot.alvo === eu); if (g) l.push([g, 'Guarda', '#1c3f8f']);
  const q = ajuda.marcado; if (q && !o) l.push([q, q.dono ? q.dono.nome : 'Pedido no chão', '#e5352b']);
  const meu = J.pedidos.find(q => !q.dono && q.ultimo === eu && !q.noBalcao); if (meu) l.push([meu, 'Seu pedido', '#e5352b']);
  const W = innerWidth, H = innerHeight, toque = matchMedia('(pointer:coarse)').matches, dir = toque && W > H ? 270 : 0, y0 = H * (toque && W > H ? .5 : .32), y1 = toque ? (W > H ? H * .72 : H - 310) : H * .62; // longe dos cartões e dos botões
  setas.forEach((d, i) => { const a = l[i]; d.hidden = !a || !!painel; if (!a) return; const [p, t, cor] = a, m = Math.round(hypot(p.x - eu.x, p.z - eu.z)); if (m < 9) { d.hidden = true; return; } d.style.setProperty('--c', cor); d.textContent = `${t} · ${m} m`; const q = V.projeta(p.x, 3.4, p.z); let x = q.x * W, y = q.y * H; if (q.atras) { x = W - x; y = H; } const w = d.offsetWidth / 2 + 10; x = max(w, min(W - w - dir, x)); y = max(y0, min(y1, y)); d.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; });
}

// ---------------- painéis ----------------
function abre(t, z) {
  mira(false); painel = t; pausado = t === 'menu'; tecla.clear(); if (preso()) document.exitPointerLock(); const P = $('#corpo'); toca.clique();
  if (t === 'mural') { P.innerHTML = `<h2>Mural da ${z.nome}</h2><p>Estes oito pedem toda hora. O endereço não aparece em lugar nenhum: decore a casa e procure no bairro. Quem conhece a casa sabe onde o entregador vai passar.</p><div class="mural">${mundo.casas.filter(c => c.premium).map(c => `<figure><img class="casa" alt="Casa de ${c.nome}" src="${V.fotoCasa(c)}"><figcaption><img class="rosto" alt="" src="${retrato(c.foto).url}">${c.nome}</figcaption></figure>`).join('')}</div>`; }
  if (t === 'oficina') { P.innerHTML = `<h2>Oficina</h2><p>Você tem ${reais(eu.dinheiro)}.</p><div class="lista">${VEICULOS.map((v, i) => `<div style="--c:#${v.cor.toString(16).padStart(6, '0')}"><u></u><span><strong>${v.nome}</strong>Velocidade ${Math.round(v.vel * 3.6)} km/h</span><button data-v="${i}" ${i <= eu.veic || eu.dinheiro < v.preco ? 'disabled' : ''}>${i === eu.veic ? 'É a sua' : i < eu.veic ? 'Já passou' : reais(v.preco)}</button></div>`).join('')}</div>`; P.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { if (J.comprar(eu, 'veiculo', +b.dataset.v)) { avisa(`${VEICULOS[eu.veic].nome} nova!`, 'ouro'); fecha(); } }); }
  if (t === 'casa' || t === 'venda') { const casa = t === 'casa', preco = casa ? PRECO_CASA : PRECO_PIZZARIA; P.innerHTML = `<h2>${casa ? 'Casa à venda' : z.nome}</h2><p>${casa ? 'Sua primeira casa no bairro. Com ela você guarda mais material e passa a carregar duas linhas de armadilha.' : `Vire dono da ${z.nome}. Você recebe ${CFG.parteDono * 100}% de toda gorjeta de pedido que sair daqui, não importa quem entregue.`}</p><p>Você tem ${reais(eu.dinheiro)}.</p><button class="bot" id="compra" ${eu.dinheiro < preco ? 'disabled' : ''}>${eu.dinheiro < preco ? `Faltam ${reais(preco - eu.dinheiro)}` : `Comprar por ${reais(preco)}`}</button>`; $('#compra').onclick = () => { if (J.comprar(eu, casa ? 'casa' : 'pizzaria', z?.id)) { avisa(casa ? 'A casa é sua!' : `A ${z.nome} é sua!`, 'ouro'); fecha(); } }; }
  if (t === 'mapa') { P.innerHTML = '<h2>Mapa do bairro</h2><p>As casas dos clientes não estão marcadas. As fotos com borda vermelha são pedidos na rua.</p><canvas id="mapao" width="900" height="900"></canvas>'; }
  if (t === 'menu') menu(P);
  $('#painel').hidden = false; $('#painel section').scrollTop = 0; $('#fechar').focus({ preventScroll: true });
}
function fecha() { painel = null; pausado = false; $('#painel').hidden = true; document.activeElement?.blur?.(); }
$('#fechar').onclick = fecha; $('#painel').addEventListener('pointerdown', e => { if (e.target.id === 'painel') fecha(); });
function relatorio() {
  const s = eu.stats, T = J.totais, t = s.tTotal || 1, n = s.proprias + s.roubadas, p = v => Math.round(100 * v / t) + '%';
  return { 'Você': [['Tempo de jogo', `${Math.floor(t / 60)} min ${Math.floor(t % 60)} s`], ['Entregas da sua senha', s.proprias], ['Entregas de pedido tomado', s.roubadas], ['Gorjeta média', n ? reais(s.ganho / n) : '–'], ['Golpes certos', s.tentou ? `${s.derrubou} de ${s.tentou}` : '–'], ['Pedidos puxados', s.roubos], ['Vezes que caiu', s.tombos], ['Turbos, impulsos, pulos e esquivas', `${s.turbos} / ${s.drifts} / ${s.pulos} / ${s.esquivas}`], ['Horas da Pizza vencidas', s.festas], ['Bolos entregues', s.bolos], ['Fichas sujas e multas', `${s.fichas} / ${s.multas}`], ['Tempo com pedido na mão', p(s.tCarga)], ['Tempo esperando senha', p(s.tEspera)], ['Tempo livre ou caçando', p(t - s.tCarga - s.tEspera)]],
    'Bairro': [['Pedidos emitidos', T.pedidos], ['Entregues', T.entregas], ['Entregues por quem não retirou', T.roubadas], ['Cancelados por bagunça', T.cancelados], ['Destruídos', T.destruidos], ['Horas da Pizza', T.festas], ['Pizzas servidas', T.pizzas], ['Bolos entregues', `${T.bolosEntregues} de ${T.bolos}`], ['Fichas sujas e multas', `${T.fichas} / ${T.multas}`], ['Puxões / chutes / paus / linhas', `${T.roubos} / ${T.chutes} / ${T.paus} / ${T.linhas}`]] };
}
function menu(P) {
  const r = relatorio(), aj = [['maxPedidos', 'Pedidos ao mesmo tempo', 1, 12, 1, v => v], ['agressao', 'Agressividade dos bots', 0, 2.5, .1, v => Math.round(v * 100) + '%'], ['turboRecarga', 'Recarga do turbo', 2, 16, 1, v => v + ' s'], ['pesoCarga', 'Velocidade de quem carrega', .6, 1.1, .02, v => Math.round(v * 100) + '%'], ['festaIntervalo', 'Tempo entre eventos', 20, 300, 10, v => v + ' s'], ['segPorHora', 'Duração de uma hora', 2, 60, 1, v => v + ' s']];
  P.innerHTML = `<h2>Pausa</h2><p>Protótipo para validar o loop. Os números abaixo contam só esta sessão.</p><div class="linhaBot eventos"><button class="bot" data-ev="pizza">Começar a Hora da Pizza</button><button class="bot" data-ev="bolo">Começar o pedido especial</button></div><div class="duas">${Object.entries(r).map(([t, l]) => `<div><h3>${t}</h3><dl>${l.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></div>`).join('')}</div><div class="duas"><div><h3>Ajustes de teste</h3>${aj.map(([k, t, a, b, s, f]) => `<label>${t}<output>${f(CFG[k])}</output><input type="range" id="aj-${k}" min="${a}" max="${b}" step="${s}" value="${CFG[k]}"></label>`).join('')}</div><div><h3>Como funciona</h3><dl class="pcs"><dt>Roubar</dt><dd>encoste correndo, é automático</dd><dt>Atacar</dt><dd>${toque ? 'perto chuta, longe joga o pau' : 'esquerdo chuta, direito mira o pau'}</dd><dt>Turbo</dt><dd>segure para a frente e mantenha o embalo</dd><dt>Pulo</dt><dd>escapa de chute, puxão e linha</dd><dt>Empinar</dt><dd>${toque ? 'puxe o controle para trás' : 'rode a rodinha do mouse para trás'}: enche o turbo</dd><dt>Drift</dt><dd>${toque ? 'vire forte em velocidade' : 'dois toques no A ou no D e segure'} e ganhe impulso</dd><dt>Guarda</dt><dd>só pega quem bate à toa (mira cinza)</dd><dt>Linha</dt><dd>solta atrás de você no beco</dd><dt>Círculo amarelo</dt><dd>o morador vê brigas</dd><dt>Círculo verde</dt><dd>entrega garantida</dd></dl></div></div><div class="linhaBot"><button class="bot" id="copiar">Copiar relatório</button><button class="bot leve" id="som">${som.mudo ? 'Ligar som' : 'Desligar som'}</button><button class="bot leve" id="zerar">Zerar progresso</button></div>`;
  P.querySelectorAll('[data-ev]').forEach(b => { b.disabled = J.festa.fase !== 'espera'; b.onclick = () => { J.chamaFesta(b.dataset.ev); fecha(); }; });
  aj.forEach(([k, , , , , f]) => { const i = $('#aj-' + k); i.oninput = () => { CFG[k] = +i.value; if (k === 'festaIntervalo' && J.festa.fase === 'espera') J.festa.t = min(J.festa.t, CFG[k]); i.previousElementSibling.textContent = f(CFG[k]); }; });
  $('#copiar').onclick = async e => { const b = e.currentTarget, t = Object.entries(relatorio()).map(([t, l]) => t + '\n' + l.map(x => '  ' + x.join(': ')).join('\n')).join('\n') + `\nAjustes: pedidos ${CFG.maxPedidos}, agressividade ${CFG.agressao}, carga ${CFG.pesoCarga}, turbo ${CFG.turboRecarga}s`; try { await navigator.clipboard.writeText(t); b.textContent = 'Copiado'; } catch { b.textContent = 'Não deu para copiar aqui'; } };
  $('#som').onclick = e => { ligar(); som.mudo = !som.mudo; e.currentTarget.textContent = som.mudo ? 'Ligar som' : 'Desligar som'; };
  let certeza = false; $('#zerar').onclick = e => { if (!certeza) { certeza = true; e.currentTarget.textContent = 'Toque de novo para zerar tudo'; return; } Object.assign(eu, { dinheiro: 0, veic: 0, casa: false, maxLinhas: 1, linhas: min(1, eu.linhas) }); J.pizz.forEach(z => { if (z.dono === eu) z.dono = null; }); salva(); fecha(); };
}

// ---------------- laço ----------------
const FIXO = 1 / 60; let ant = performance.now(), sobra = 0, tMapa = 0, tHud = 0, tSalva = 0;
function laco(t) {
  requestAnimationFrame(laco); const dt = min(.1, (t - ant) / 1000); ant = t; agora += dt;
  if (!pausado) { if (jogando) leControles(dt); sobra += dt; let n = 0; while (sobra >= FIXO && n++ < 6) { J.passo(FIXO); sobra -= FIXO; } if (n > 6) sobra = 0; if (jogando) eventos(); else J.eventos.length = 0; }
  if (jogando && !pausado && J.rolando()) circo(J.festa.t < 25);
  V.quadro(pausado ? 0 : dt, jogando ? chamariz : null, jogando ? ajuda : null);
  if (!jogando) return;
  if ((tHud -= dt) < 0) { tHud = .1; hud(); if (aberto) telaFone(); } apontar();
  if ((tMapa -= dt) < 0) { tMapa = .05; const m = $('#mapao'); if (painel === 'mapa' && m) desenhaMapa(m, PI, METADE + 4, 0, 0, true); else if (!painel) desenhaMapa($('#mini'), C.yaw, 48, eu.x, eu.z); }
  if ((tSalva += dt) > 5) { tSalva = 0; salva(); }
}
$('#jogar').onclick = () => { ligar(); toca.sino(); jogando = true; J.hora = 8; C.titulo = false; C.yaw = eu.rumo = atan2(mundo.pizzarias[0].balcao.x - eu.x, mundo.pizzarias[0].balcao.z - eu.z); C.x = eu.x; C.z = eu.z; document.body.classList.remove('no-titulo'); $('#jogar').blur(); };
requestAnimationFrame(laco);
$('#jogar').disabled = false; $('#jogar').textContent = eu.dinheiro || eu.veic ? 'Continuar' : 'Jogar';
window.jogo = { J, V, CFG, ajuda }; // para testes no console
