// Liga tudo: laço principal, controles, interface e progresso salvo.
import { criarMundo, METADE, QUADRA, quadraPos, N, BECO } from './mundo.js';
import { criarJogo, CFG, VEICULOS, PRECO_CASA, PRECO_PIZZARIA } from './regras.js';
import { criarCena } from './cena.js';
import { retrato } from './retratos.js';
import { som, toca, ligar } from './som.js';
import { criarAjuda } from './ajuda.js';

const $ = s => document.querySelector(s), { sin, cos, hypot, min, max, atan2, PI } = Math;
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
const tecla = new Set(), ACOES = { ShiftLeft: 'turbo', ShiftRight: 'turbo', Space: 'ataca', KeyQ: 'lanca', KeyT: 'linha', KeyF: 'bike' };
const stick = { id: null, x: 0, y: 0, ox: 0, oy: 0 }, olho = { id: null, x: 0, y: 0, t: -9 };
let agora = 0;
const age = a => { if (!jogando || painel) return; if (a === 'ataca') return ajuda.ataca(); eu.input[a] = true; if (a === 'lanca') eu.input.mira = C.yaw; };
const usa = () => { if (!jogando || painel) return; const c = J.agir(eu); if (!c) return; if (['mural', 'oficina', 'venda', 'casa'].includes(c.tipo)) abre(c.tipo, c.z); };
addEventListener('keydown', e => {
  if (e.code === 'Escape' || e.code === 'KeyP') { if (jogando) painel ? fecha() : abre('menu'); return; }
  if (!jogando || e.target.matches?.('input')) return;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code) && !painel) e.preventDefault();
  if (e.repeat) return; tecla.add(e.code);
  if (e.code === 'KeyC') return fone();
  if (aberto && /^Digit[1-3]$/.test(e.code)) return pede(+e.code[5] - 1);
  if (e.code === 'KeyM') return painel === 'mapa' ? fecha() : abre('mapa');
  if (e.code === 'KeyE' || (e.code === 'Enter' && !painel)) { if (painel) fecha(); else usa(); return; }
  if (ACOES[e.code]) age(ACOES[e.code]);
});
addEventListener('keyup', e => tecla.delete(e.code)); addEventListener('blur', () => tecla.clear());
const tela = $('#tela'), preso = () => document.pointerLockElement === tela;
const gira = (dx, dy, k) => { C.yaw -= dx * k; C.pitch = max(-.12, min(1.1, C.pitch + dy * k * .8)); olho.t = agora; };
tela.addEventListener('contextmenu', e => e.preventDefault());
tela.addEventListener('pointerdown', e => {
  if (!jogando || painel) return; ligar();
  if (e.pointerType === 'mouse') {
    if (preso()) { age(e.button === 2 ? 'lanca' : 'ataca'); return; }
    olho.id = e.pointerId; olho.x = e.clientX; olho.y = e.clientY;
    try { tela.requestPointerLock()?.catch?.(() => 0); } catch { /* sem travar o mouse: arrastar continua valendo */ }
  } else if (stick.id === null && e.clientX < innerWidth * .5) {
    toque = true;
    Object.assign(stick, { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: 0, y: 0 }); const s = $('#stick'); s.style.cssText = `display:block;left:${e.clientX}px;top:${e.clientY}px`; s.firstChild.style.transform = ''; $('#base').style.visibility = 'hidden';
  } else if (olho.id === null) { olho.id = e.pointerId; olho.x = e.clientX; olho.y = e.clientY; }
  try { tela.setPointerCapture(e.pointerId); } catch { /* ponteiro já solto */ }
});
addEventListener('pointermove', e => {
  if (e.pointerId === stick.id) {
    const R = 50; let dx = e.clientX - stick.ox, dy = e.clientY - stick.oy, d = hypot(dx, dy) || 1; const S = $('#stick');
    if (d > R * 1.3) { const k = (d - R * 1.3) / d; stick.ox += dx * k; stick.oy += dy * k; S.style.left = stick.ox + 'px'; S.style.top = stick.oy + 'px'; dx = e.clientX - stick.ox; dy = e.clientY - stick.oy; d = hypot(dx, dy) || 1; } // o controle segue o polegar
    const m = min(1, d / R); stick.x = dx / d * m; stick.y = dy / d * m; S.firstChild.style.transform = `translate(${dx}px,${dy}px)`;
  } else if (preso()) { if (!painel) gira(e.movementX, e.movementY, .0026); }
  else if (e.pointerId === olho.id) { gira(e.clientX - olho.x, e.clientY - olho.y, e.pointerType === 'mouse' ? .005 : .0068); olho.x = e.clientX; olho.y = e.clientY; }
});
const solta = e => { if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; $('#stick').style.display = 'none'; $('#base').style.visibility = ''; } if (e.pointerId === olho.id) olho.id = null; };
addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
document.querySelectorAll('#acoes button').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); ligar(); age(b.dataset.a); }));
$('#contexto').addEventListener('click', e => { usa(); e.currentTarget.blur(); }); $('#menu').onclick = () => abre('menu'); $('#mapa').onclick = () => abre('mapa');
// ---- app de pedidos: não pausa nem prende o controle ----
let aberto = false;
function fone(v = !aberto) { aberto = v; ligar(); toca.clique(); $('#fone').hidden = !v; $('#app').setAttribute('aria-expanded', v); $('#app').blur(); if (v) telaFone(); }
function pede(i) { const z = J.pizz[i]; if (!z || eu.senha) return; J.pedirSenha(eu, z); fone(false); }
function telaFone() {
  const m = p => Math.round(hypot(p.x - eu.x, p.z - eu.z)) + ' m', s = eu.senha, rua = J.pedidos.filter(o => o.dono && o.dono !== eu).sort((a, b) => hypot(a.x - eu.x, a.z - eu.z) - hypot(b.x - eu.x, b.z - eu.z));
  let h = s ? `<h3>Sua senha é ${s.num}</h3><p>${s.z.nome}, a ${m(s.z.p.balcao)}. ${s.z.chamada?.a === eu ? 'É a sua vez: chegue no balcão e o pedido é seu.' : 'O app avisa quando chamar.'}</p><button class="sair" data-sai="1">Desistir da senha</button>`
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

function leControles(dt) {
  const k = c => tecla.has(c); let x = stick.x, y = -stick.y;
  if (!painel) { x += (k('KeyD') || k('ArrowRight')) - (k('KeyA') || k('ArrowLeft')); y += (k('KeyW') || k('ArrowUp')) - (k('KeyS') || k('ArrowDown')); } else x = y = 0;
  const m = hypot(x, y); if (m > 1) { x /= m; y /= m; }
  const s = sin(C.yaw), c = cos(C.yaw), i = eu.input; i.mx = s * y - c * x; i.mz = c * y + s * x; ajuda.passo(dt, C.yaw);
  // câmera acompanha a bike quando ninguém está mexendo nela
  if (eu.v > 2 && agora - olho.t > (preso() ? 1.6 : .9) && y > -.4) { const b = ajuda.alvo, foco = b?.pedido && !eu.pedido ? atan2(b.x - eu.x, b.z - eu.z) : eu.rumo; let d = (foco - C.yaw) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; const f = min(1, eu.v / 10) * (eu.modo === 'bike' ? 2.4 : 1.3); C.yaw += d * (1 - Math.exp(-f * dt)); C.pitch += (.27 - C.pitch) * (1 - Math.exp(-1.2 * dt)); }
}

// ---------------- avisos e som a partir dos eventos ----------------
function avisa(t, c = '') { const p = document.createElement('p'); p.textContent = t; p.className = c; const A = $('#avisos'); A.append(p); while (A.children.length > 3) A.firstChild.remove(); setTimeout(() => p.remove(), 2600); }
const vibra = t => { try { navigator.vibrate?.(t); } catch { /* sem vibração */ } };
const LINHAS = { chute: 'te chutou', pau: 'te acertou com um pau', linha: 'te pegou numa linha' };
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
      case 'turbo': if (m) { toca.turbo(); vibra(30); C.tremor = .3; } break;
      case 'chute': if (d < 30) toca.chute(); break;
      case 'acertou': { const q = hypot(e.alvo.x - eu.x, e.alvo.z - eu.z); if (q < 60) { toca.pancada(); V.estouro(e.alvo.x, 1, e.alvo.z, ['#e5352b', '#ffc93c', '#fff8ea'], 16, 6); } if (e.alvo === eu) { C.tremor = 1; vibra(200); avisa(`${e.quem.nome} ${LINHAS[e.tipo]}!`, 'ruim'); } else if (e.quem === eu) { C.tremor = .4; vibra(50); avisa(e.tipo === 'linha' ? `${e.alvo.nome} caiu na sua linha!` : `Derrubou ${e.alvo.nome}!`, 'bom'); } break; }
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
      case 'chamouBike': if (m) avisa('Chamando a bike…'); break;
      case 'comprou': if (m) { toca.dinheiro(); salva(); } break;
    }
  }
  J.eventos.length = 0;
}

// ---------------- mapa ----------------
const base = document.createElement('canvas'), E = 4, LADO = METADE * 2; base.width = base.height = LADO * E;
{ const g = base.getContext('2d'); g.scale(E, E); g.translate(METADE, METADE); g.fillStyle = '#7b7488'; g.fillRect(-METADE, -METADE, LADO, LADO);
  for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { const x = quadraPos(a), z = quadraPos(b), v = (x === mundo.praca.x && z === mundo.praca.z) || (x === mundo.campo.x && z === mundo.campo.z); g.fillStyle = v ? '#8cc266' : '#e9dcc4'; g.fillRect(x - 20, z - 20, QUADRA, QUADRA); if (!v) { g.fillStyle = '#a79fb0'; g.fillRect(x - BECO / 2, z - 20, BECO, QUADRA); g.fillRect(x - 20, z - BECO / 2, QUADRA, BECO); } }
  g.fillStyle = '#c4b193'; for (const c of [...mundo.casas.map(c => c.corpo), ...mundo.predios.map(p => p.c)]) g.fillRect(c.x0, c.z0, c.x1 - c.x0, c.z1 - c.z0);
  for (const p of mundo.pizzarias) { g.fillStyle = p.css; g.fillRect(p.area.x0, p.area.z0, p.area.x1 - p.area.x0, p.area.z1 - p.area.z0); } }
function desenhaMapa(cv, yaw, raio, cx, cz, nomes) {
  const g = cv.getContext('2d'), W = cv.width, k = W / 2 / raio, s = sin(yaw), c = cos(yaw); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#5f9e4a'; g.fillRect(0, 0, W, W);
  const e = k / E; g.setTransform(-c * e, -s * e, s * e, -c * e, W / 2 + (c * (METADE + cx) - s * (METADE + cz)) * k, W / 2 + (s * (METADE + cx) + c * (METADE + cz)) * k); g.drawImage(base, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0);
  const u = W / 320, pt = (x, z, prende, fn) => { let dx = x - cx, dz = z - cz, a = (-c * dx + s * dz) * k, b = (-s * dx - c * dz) * k; const L = W / 2 - 17 * u, f = max(Math.abs(a), Math.abs(b)) / L; if (f > 1) { if (!prende) return; a /= f; b /= f; } fn(W / 2 + a, W / 2 + b); };
  const bola = (r, cor, borda = '#fff') => (x, y) => { g.beginPath(); g.arc(x, y, r * u, 0, 7); g.fillStyle = cor; g.fill(); g.lineWidth = 3 * u; g.strokeStyle = borda; g.stroke(); };
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const letra = (cor, t, r = 14) => (x, y) => { bola(r, cor)(x, y); g.fillStyle = '#fff'; g.font = `${19 * u}px "Lilita One", sans-serif`; g.fillText(t, x, y + u); };
  pt(mundo.oficina.x, mundo.oficina.z, false, letra('#2f6fd0', 'O')); if (!eu.casa) pt(mundo.venda.seguro.x, mundo.venda.seguro.z, false, letra('#2bb3b0', 'C')); else pt(mundo.venda.seguro.x, mundo.venda.seguro.z, false, letra('#2a2030', 'C'));
  for (const z of J.pizz) pt(z.p.balcao.x, z.p.balcao.z, true, letra(z.p.css, 'P'));
  if (eu.modo === 'pe') pt(eu.bike.x, eu.bike.z, true, bola(7, '#8a8f98'));
  for (const l of J.linhas) if (l.a === eu) pt((l.x0 + l.x1) / 2, (l.z0 + l.z1) / 2, false, bola(5, '#ffc93c', '#2a2030'));
  for (const o of J.pedidos) { if (o.noBalcao || o.dono === eu) continue; pt(o.x, o.z, true, (x, y) => { g.save(); g.beginPath(); g.arc(x, y, 14 * u, 0, 7); g.lineWidth = 6 * u; g.strokeStyle = o.dono ? '#e5352b' : '#ffc93c'; g.stroke(); g.clip(); g.drawImage(retrato(o.casa.foto), x - 14 * u, y - 14 * u, 28 * u, 28 * u); g.restore(); }); }
  if (eu.pedido) pt(eu.pedido.casa.seguro.x, eu.pedido.casa.seguro.z, true, bola(12, '#2fd07a'));
  pt(eu.x, eu.z, true, (x, y) => { g.save(); g.translate(x, y); const h = eu.rumo - yaw; g.rotate(-h); g.beginPath(); g.moveTo(0, -15 * u); g.lineTo(11 * u, 11 * u); g.lineTo(0, 5 * u); g.lineTo(-11 * u, 11 * u); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 4 * u; g.strokeStyle = '#2a2030'; g.lineJoin = 'round'; g.stroke(); g.restore(); });
  if (nomes) { g.font = `${15 * u}px "Lilita One", sans-serif`; g.lineWidth = 5 * u; g.strokeStyle = '#fff8ea'; g.lineJoin = 'round'; for (const [p, t] of [...J.pizz.map(z => [z.p.balcao, z.nome]), [mundo.oficina, 'Oficina'], [mundo.venda.seguro, eu.casa ? 'Sua casa' : 'Casa à venda']]) pt(p.x, p.z, false, (x, y) => { x = max(48 * u, min(W - 48 * u, x)); g.strokeText(t, x, y + 25 * u); g.fillStyle = '#2a2030'; g.fillText(t, x, y + 25 * u); }); }
}

// ---------------- HUD ----------------
const corVida = v => v > .6 ? '#1f9a55' : v > .3 ? '#f0a020' : '#e5352b';
const muda = (el, h) => { if (el.h !== h) { el.h = h; el.innerHTML = h; } }; // só recebe textos do próprio jogo
let grana = -1, chamariz = null;
function hud() {
  if (eu.dinheiro !== grana) { const G = $('#grana'); G.textContent = reais(eu.dinheiro); if (grana >= 0 && eu.dinheiro > grana) { G.classList.remove('pulo'); void G.offsetWidth; G.classList.add('pulo'); } grana = eu.dinheiro; }
  const o = eu.pedido, s = eu.senha; let h = '';
  if (o) { const v = o.vida / o.max, st = o.bravo > 0 ? `Porta fechada: espere ${Math.ceil(o.bravo)}s sem briga` : J.seguro(eu) ? 'Entregando…' : `${o.prato.nome}, ${o.prato.dica}${o.brigas ? '. Mais uma briga na porta e cancela' : ''}`; h += `<div class="pedido ${o.bravo > 0 ? 'bravo' : ''}"><img alt="" src="${retrato(o.casa.foto).url}"><strong>${o.casa.nome}</strong><em>${reais(J.gorjeta(o))}</em><div class="vida" style="--c:${corVida(v)}"><i style="width:${Math.round(v * 100)}%"></i></div><small>${st}</small></div>`; }
  if (s) { const vez = s.z.chamada?.a === eu, f = s.z.fila.findIndex(q => q.a === eu) + (s.z.chamada ? 1 : 0); h += `<div class="senha ${vez ? 'vez' : ''}" style="--c:${s.z.p.css}"><b>${s.num}</b><span><strong>${vez ? `Sua vez! Volte em ${Math.ceil(s.z.chamada.t)}s` : f ? `${f} na sua frente` : 'Você é o próximo'}</strong>${s.z.nome}</span></div>`; }
  if (!o && !s) h = `<button class="meta"><b>Pegar senha no app</b>${eu.stats.roubos ? 'Ou tome o pedido de alguém.' : 'Ou encoste correndo em quem tem pedido: você puxa sozinho.'}</button>`; else if (!o && !(s.z.chamada?.a === eu) && eu.stats.senhas < 3) h += '<div class="meta">Enquanto espera, veja o mural e decore as casas dos clientes.</div>';
  muda($('#cartao'), h);
  const c = J.contexto(eu), B = $('#contexto'); B.hidden = !c || !!painel; if (c) { B.className = c.tipo === 'nada' ? 'nada' : ''; muda(B, (c.tipo === 'nada' ? '' : '<kbd>E</kbd> ') + c.txt); }
  const bt = a => document.querySelector(`#acoes [data-a=${a}]`), pau = ajuda.golpe === 'pau';
  bt('ataca').style.setProperty('--cd', max(0, pau ? eu.cdPau / .8 : eu.cdChute / CFG.esperaChute)); bt('ataca').className = pau ? 'pau' : ''; $('#tAtaca').textContent = pau ? 'Jogar pau' : 'Chutar'; $('#nPau').textContent = eu.paus; $('#nPau').hidden = !eu.paus;
  bt('turbo').style.setProperty('--cd', eu.tTurbo > 0 ? 0 : 1 - eu.turbo); bt('turbo').className = eu.modo !== 'bike' || eu.lento > 0 ? 'fora' : eu.turbo >= 1 ? 'cheio' : '';
  bt('linha').className = !eu.linhas ? 'fora' : J.novoBeco(eu) ? 'pronto' : ''; $('#tBike').textContent = eu.modo === 'bike' ? 'A pé' : 'Bike';
  $('#folego').firstChild.style.transform = `scaleX(${eu.folego})`; $('#folego').className = eu.cansado ? 'cansado' : '';
}
const setas = Array.from({ length: 3 }, () => { const d = document.createElement('div'); $('#setas').append(d); return d; });
function apontar() {
  const l = [], o = eu.pedido; chamariz = null;
  if (o) l.push([o.casa.seguro, o.casa.nome, '#1f9a55']);
  if (eu.senha?.z.chamada?.a === eu) { const z = eu.senha.z; if (!o) chamariz = z.p.balcao; l.push([z.p.balcao, z.nome, z.p.css]); }
  const q = ajuda.marcado; if (q && !o) l.push([q, q.dono ? q.dono.nome : 'Pedido no chão', '#e5352b']);
  const meu = J.pedidos.find(q => !q.dono && q.ultimo === eu && !q.noBalcao); if (meu) l.push([meu, 'Seu pedido', '#e5352b']);
  const W = innerWidth, H = innerHeight, toque = matchMedia('(pointer:coarse)').matches, dir = toque && W > H ? 270 : 0, y0 = H * (toque && W > H ? .5 : .32), y1 = toque ? (W > H ? H * .72 : H - 310) : H * .62; // longe dos cartões e dos botões
  setas.forEach((d, i) => { const a = l[i]; d.hidden = !a || !!painel; if (!a) return; const [p, t, cor] = a, m = Math.round(hypot(p.x - eu.x, p.z - eu.z)); if (m < 9) { d.hidden = true; return; } d.style.setProperty('--c', cor); d.textContent = `${t} · ${m} m`; const q = V.projeta(p.x, 3.4, p.z); let x = q.x * W, y = q.y * H; if (q.atras) { x = W - x; y = H; } const w = d.offsetWidth / 2 + 10; x = max(w, min(W - w - dir, x)); y = max(y0, min(y1, y)); d.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; });
}

// ---------------- painéis ----------------
function abre(t, z) {
  painel = t; pausado = t === 'menu'; tecla.clear(); if (preso()) document.exitPointerLock(); const P = $('#corpo'); toca.clique();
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
  return { 'Você': [['Tempo de jogo', `${Math.floor(t / 60)} min ${Math.floor(t % 60)} s`], ['Entregas da sua senha', s.proprias], ['Entregas de pedido tomado', s.roubadas], ['Gorjeta média', n ? reais(s.ganho / n) : '–'], ['Golpes certos', s.tentou ? `${s.derrubou} de ${s.tentou}` : '–'], ['Pedidos puxados', s.roubos], ['Vezes que caiu', s.tombos], ['Turbos usados', s.turbos], ['Tempo com pedido na mão', p(s.tCarga)], ['Tempo esperando senha', p(s.tEspera)], ['Tempo livre ou caçando', p(t - s.tCarga - s.tEspera)]],
    'Bairro': [['Pedidos emitidos', T.pedidos], ['Entregues', T.entregas], ['Entregues por quem não retirou', T.roubadas], ['Cancelados por bagunça', T.cancelados], ['Destruídos', T.destruidos], ['Puxões / chutes / paus / linhas', `${T.roubos} / ${T.chutes} / ${T.paus} / ${T.linhas}`]] };
}
function menu(P) {
  const r = relatorio(), aj = [['maxPedidos', 'Pedidos ao mesmo tempo', 1, 8, 1, v => v], ['agressao', 'Agressividade dos bots', 0, 2.5, .1, v => Math.round(v * 100) + '%'], ['turboRecarga', 'Recarga do turbo', 2, 16, 1, v => v + ' s'], ['pesoCarga', 'Velocidade de quem carrega', .6, 1.1, .02, v => Math.round(v * 100) + '%']];
  P.innerHTML = `<h2>Pausa</h2><p>Protótipo para validar o loop. Os números abaixo contam só esta sessão.</p><div class="duas">${Object.entries(r).map(([t, l]) => `<div><h3>${t}</h3><dl>${l.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></div>`).join('')}</div><div class="duas"><div><h3>Ajustes de teste</h3>${aj.map(([k, t, a, b, s, f]) => `<label>${t}<output>${f(CFG[k])}</output><input type="range" id="aj-${k}" min="${a}" max="${b}" step="${s}" value="${CFG[k]}"></label>`).join('')}</div><div><h3>Como funciona</h3><dl class="pcs"><dt>Roubar</dt><dd>encoste correndo, é automático</dd><dt>Atacar</dt><dd>perto chuta, longe joga o pau</dd><dt>Turbo</dt><dd>pegar pedido recarrega na hora</dd><dt>Linha</dt><dd>solta atrás de você no beco</dd><dt>A pé</dt><dd>chuta mais longe e vê linhas</dd><dt>Círculo amarelo</dt><dd>o morador vê brigas</dd><dt>Círculo verde</dt><dd>entrega garantida</dd></dl></div></div><div class="linhaBot"><button class="bot" id="copiar">Copiar relatório</button><button class="bot leve" id="som">${som.mudo ? 'Ligar som' : 'Desligar som'}</button><button class="bot leve" id="zerar">Zerar progresso</button></div>`;
  aj.forEach(([k, , , , , f]) => { const i = $('#aj-' + k); i.oninput = () => { CFG[k] = +i.value; i.previousElementSibling.textContent = f(CFG[k]); }; });
  $('#copiar').onclick = async e => { const b = e.currentTarget, t = Object.entries(relatorio()).map(([t, l]) => t + '\n' + l.map(x => '  ' + x.join(': ')).join('\n')).join('\n') + `\nAjustes: pedidos ${CFG.maxPedidos}, agressividade ${CFG.agressao}, carga ${CFG.pesoCarga}, turbo ${CFG.turboRecarga}s`; try { await navigator.clipboard.writeText(t); b.textContent = 'Copiado'; } catch { b.textContent = 'Não deu para copiar aqui'; } };
  $('#som').onclick = e => { ligar(); som.mudo = !som.mudo; e.currentTarget.textContent = som.mudo ? 'Ligar som' : 'Desligar som'; };
  let certeza = false; $('#zerar').onclick = e => { if (!certeza) { certeza = true; e.currentTarget.textContent = 'Toque de novo para zerar tudo'; return; } Object.assign(eu, { dinheiro: 0, veic: 0, casa: false, maxLinhas: 1, linhas: min(1, eu.linhas) }); J.pizz.forEach(z => { if (z.dono === eu) z.dono = null; }); salva(); fecha(); };
}

// ---------------- laço ----------------
const FIXO = 1 / 60; let ant = performance.now(), sobra = 0, tMapa = 0, tHud = 0, tSalva = 0;
function laco(t) {
  requestAnimationFrame(laco); const dt = min(.1, (t - ant) / 1000); ant = t; agora += dt;
  if (!pausado) { if (jogando) leControles(dt); sobra += dt; let n = 0; while (sobra >= FIXO && n++ < 6) { J.passo(FIXO); sobra -= FIXO; } if (n > 6) sobra = 0; if (jogando) eventos(); else J.eventos.length = 0; }
  V.quadro(pausado ? 0 : dt, jogando ? chamariz : null, jogando ? ajuda : null);
  if (!jogando) return;
  if ((tHud -= dt) < 0) { tHud = .1; hud(); if (aberto) telaFone(); } apontar();
  if ((tMapa -= dt) < 0) { tMapa = .05; const m = $('#mapao'); if (painel === 'mapa' && m) desenhaMapa(m, PI, METADE + 4, 0, 0, true); else if (!painel) desenhaMapa($('#mini'), C.yaw, 48, eu.x, eu.z); }
  if ((tSalva += dt) > 5) { tSalva = 0; salva(); }
}
$('#jogar').onclick = () => { ligar(); toca.sino(); jogando = true; C.titulo = false; C.yaw = eu.rumo = atan2(mundo.pizzarias[0].balcao.x - eu.x, mundo.pizzarias[0].balcao.z - eu.z); C.x = eu.x; C.z = eu.z; document.body.classList.remove('no-titulo'); $('#jogar').blur(); };
requestAnimationFrame(laco);
$('#jogar').disabled = false; $('#jogar').textContent = eu.dinheiro || eu.veic ? 'Continuar' : 'Jogar';
window.jogo = { J, V, CFG, ajuda }; // para testes no console
