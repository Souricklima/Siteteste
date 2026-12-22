// Confere pulo, empinada e drift isoladamente.  Uso: node testes/manobras.mjs
import { criarMundo } from '../js/mundo.js';
import { criarJogo } from '../js/regras.js';
let ruim = 0; const ok = (t, v) => { console.log(v ? 'ok    ' : 'FALHOU', t); if (!v) ruim++; };
const novo = () => { const J = criarJogo(criarMundo()); J.atores.splice(2); J.guardas.length = 0; J.atores[1].bot = null; J.atores[1].x = J.atores[1].z = 150; return J; };
const anda = (J, s, fn) => { for (let k = 0; k < s * 60; k++) { fn?.(k); J.passo(1 / 60); } };
const M = criarMundo(), rua = M.nos[24]; // cruzamento central
const curva = drift => { const J = novo(), e = J.eu; Object.assign(e, { x: rua.x, z: rua.z - 20, rumo: 0, rumoV: 0, v: 13 }); let t = 0; anda(J, 1.6, k => { if (k < 20) Object.assign(e.input, { mx: 0, mz: 1 }); else Object.assign(e.input, { mx: 1, mz: 0, drift }); if (k >= 20 && !t && Math.abs(e.rumoV - Math.PI / 2) < 0.15) t = (k - 20) / 60; }); return { t, v: e.v }; };
{ const a = curva(false), b = curva(true); console.log(`curva de 90 graus: normal ${a.t.toFixed(2)}s, drift ${b.t.toFixed(2)}s`); ok('drift fecha a curva mais rápido', b.t && b.t < a.t * 0.8); }
{ const linha = pula => { const J = novo(), e = J.eu; Object.assign(e, { x: -26 - 52, z: -95, rumo: 0, v: 10 }); J.linhas.push({ x0: -80.25, x1: -75.75, z0: -88, z1: -88, a: J.atores[1], t: 50 }); anda(J, 1.2, () => { Object.assign(e.input, { mx: 0, mz: 1 }); if (pula && e.z > -91 && e.z < -90) e.input.pula = true; }); return e.stats.tombos; }; ok('sem pular, a linha derruba', linha(false) === 1); ok('pulando, passa por cima', linha(true) === 0); }
{ const J = novo(), e = J.eu; Object.assign(e, { x: rua.x, z: rua.z - 50, rumo: 0, v: 9, turbo: 0 }); anda(J, 1.9, () => Object.assign(e.input, { mx: 0, mz: 1, empina: true })); ok(`empinar enche o turbo (${Math.round(e.turbo * 100)}% em 1,9s)`, e.turbo > 0.6 && e.stats.tombos === 0); anda(J, 1.2, () => Object.assign(e.input, { mx: 0, mz: 1, empina: true })); ok('exagerar derruba', e.stats.tombos === 1); }
{ const J = novo(), e = J.eu, b = J.atores[1]; Object.assign(b, { x: rua.x, z: rua.z, rumo: 0 }); Object.assign(e, { x: rua.x + 1.5, z: rua.z }); const bate = () => { b.cdChute = 0; b.input.chuta = true; J.passo(1 / 60); }; e.input.pula = true; anda(J, 0.2); bate(); ok('pulo escapa do chute', e.stats.tombos === 0 && e.stats.esquivas === 1); anda(J, 1.5); bate(); ok('no chão o chute pega', e.stats.tombos === 1); ok('bater à toa vira denúncia', b.denuncias === 1); anda(J, 7); Object.assign(e, { x: b.x + 1.5, z: b.z }); e.revide = null; b.revide = null; bate(); ok('na segunda, ficha suja', b.ficha === 1); ok('ficha suja não pega senha', !J.pedirSenha(b, J.pizz[0])); anda(J, 26); ok('com o tempo a ficha limpa', b.ficha === 0 && J.pedirSenha(b, J.pizz[0])); }
{ // embalo e fuga de quem foi cercado
  const reta = segura => { const J = novo(), e = J.eu; Object.assign(e, { x: rua.x, z: rua.z - 70, v: 10 }); e.input.turbo = true; anda(J, 1.6, () => Object.assign(e.input, { mx: 0, mz: 1 })); anda(J, 3, k => Object.assign(e.input, { mx: 0, mz: segura || k > 60 ? 1 : 0 })); return e.v; };
  const s = reta(true), n = reta(false); console.log(`3s depois do turbo: segurando ${s.toFixed(1)} m/s, tendo soltado ${n.toFixed(1)} m/s`); ok('segurar para a frente mantém o embalo', s > 11.8 && n < 10.8);
  const foge = usa => { const J = novo(), e = J.eu, b = J.atores[1]; Object.assign(e, { x: rua.x, z: rua.z - 40, v: 0, pizzas: 4, turbo: 1 }); Object.assign(b, { x: rua.x + 1.2, z: rua.z - 40, v: 5, turbo: 0 }); for (let k = 0; k < 240; k++) { Object.assign(e.input, { mx: 0, mz: 1 }); if (usa && k === 6) e.input.pula = true; if (usa && k === 8) e.input.turbo = true; const d = Math.hypot(e.x - b.x, e.z - b.z) || 1; Object.assign(b.input, { mx: (e.x - b.x) / d, mz: (e.z - b.z) / d, corre: true }); if (k === 20 || k === 60 || k === 110) b.input.chuta = true; J.passo(1 / 60); } return e.stats.tombos; };
  ok('cercado e sem reagir, cai', foge(false) === 1); ok('cercado, pulo + turbo escapa', foge(true) === 0);
}
{ // teclado: dois toques no A ou D, com a curva varrida; rodinha controla a empinada
  const G = 180 / Math.PI, kart = (arco, abre, t, v = 12) => { // entra na esquina, atravessa, solta e segue segurando para a frente
    const J = novo(), e = J.eu; Object.assign(e, { x: J.mundo.campo.x, z: J.mundo.campo.z, rumo: 0, rumoV: 0, v, turbo: 0 }); let lado = 0, n = 0; const x0 = e.x, z0 = e.z;
    anda(J, t, () => { Object.assign(e.input, { mx: 0, mz: 1, drift: true, arco, abre }); lado = Math.max(lado, Math.abs(e.rumo - e.rumoV)); }); const dur = e.rumoV * G; Object.assign(e.input, { drift: false, arco: 0 }); J.eventos.length = 0;
    J.passo(1 / 60); n = J.eventos.find(q => q.tipo === 'impulso')?.n ?? 0; anda(J, .35, () => Object.assign(e.input, { mx: 0, mz: 1 })); return { dur, lado: lado * G, sai: e.rumoV * G, reta: Math.abs(e.rumo - e.rumoV) * G, n, larg: Math.abs(e.x - x0), prof: e.z - z0, v: e.v };
  };
  const w = kart(1, 1, 1.1), d = kart(-1, 1, 1.1), cedo = kart(1, 1, .7), lon = kart(1, 1, 1.8), f = kart(1, 0, 1.8), c = kart(1, 2, .9), m = q => `vai ${q.dur.toFixed(0)}, sai ${q.sai.toFixed(0)}`;
  console.log(`drift: atravessa ${w.lado.toFixed(0)} graus; 1,1s ${m(w)}; 0,7s ${m(cedo)}; 1,8s ${m(lon)}; fechado ${m(f)}; contra ${m(c)}; avanço até virar ${w.prof.toFixed(1)}m; velocidade na saída ${w.v.toFixed(1)}`);
  ok('a bike fica de lado, apontando para outro rumo', w.lado > 45 && w.lado < 65); ok('soltar deixa reto na rua nova', [w, cedo, lon].every(q => Math.abs(q.sai - 90) < 4 && q.reta < 4) && Math.abs(d.sai + 90) < 4);
  ok('com W para na rua nova, sem W continua fechando, contra abre', Math.abs(lon.dur - 90) < 2 && f.dur > 150 && c.dur < w.dur); ok('a esquina cabe na rua', w.prof < 9); ok('soltar dá impulso', w.n === 2 && lon.n === 3 && w.v > 13);
  { const J = novo(), e = J.eu, b = J.atores[1]; Object.assign(e, { x: rua.x, z: rua.z, v: 8 }); Object.assign(b, { x: rua.x + 1.5, z: rua.z }); b.input.chuta = true; J.passo(1 / 60); const caiu = e.caido > 0; let ape = 0; anda(J, 1.6, () => { Object.assign(e.input, { mx: 0, mz: 1 }); if (e.caido <= 0 && e.modo !== 'bike') ape++; }); ok('caiu, levanta já montado, sem nenhum passo a pé', caiu && ape === 0 && e.modo === 'bike' && e.v > 0); }
  const J = novo(), e = J.eu; const poe = () => Object.assign(e, { x: rua.x, z: rua.z - 60, rumo: 0, rumoV: 0, v: 9, turbo: 0, emp: 0, roda: false }); const reta = { mx: 0, mz: 1, drift: false, arco: 0, empina: false };
  poe(); e.input.puxa = .9; anda(J, .3, () => Object.assign(e.input, reta)); const alto = e.emp; anda(J, 2.5, () => Object.assign(e.input, reta)); ok(`rodinha sobe a frente (${alto.toFixed(2)}) e ela desce sozinha`, alto > .6 && e.emp === 0 && e.stats.tombos === 0);
  poe(); anda(J, 4, () => { Object.assign(e.input, reta); if (e.emp < 1.5) e.input.puxa = .3; if (e.emp > 1.9) e.input.puxa = -.3; }); ok(`dá para manter empinada controlando (turbo ${Math.round(e.turbo * 100)}%)`, e.emp > .8 && e.turbo > .9 && e.stats.tombos === 0);
  poe(); anda(J, 2, () => { Object.assign(e.input, reta); if (!e.stats.tombos) e.input.puxa = 1; }); ok('puxar demais derruba', e.stats.tombos === 1);
}
{ // drift carrega impulso, estilo kart
  const J = novo(), e = J.eu; Object.assign(e, { x: rua.x, z: rua.z - 20, v: 13, turbo: 0 }); const ev = []; const solta = t => { Object.assign(e, { x: J.mundo.campo.x, z: J.mundo.campo.z, rumo: 0, rumoV: 0, v: 12, mini: 0, embalo: 0, lento: 0 }); let pico = 0; anda(J, t + .5, k => { const g = k / 60 < t; const r = e.rumo + (g ? 1.2 : 0); Object.assign(e.input, { mx: Math.sin(r), mz: Math.cos(r), drift: g }); if (!g) pico = Math.max(pico, e.v); for (const q of J.eventos) if (q.tipo === 'impulso') ev.push(q.n); J.eventos.length = 0; }); return pico; };
  const p = [.2, .5, 1, 1.7].map(solta); console.log('pico depois de soltar o drift: ' + p.map(v => v.toFixed(1)).join(', ') + ' m/s; níveis ' + ev.join(', ')); ok('drift curto não dá impulso, e quanto mais longo maior o nível', ev.join() === '1,2,3' && p[1] > p[0] + 2);
}
{ // fornada e pilha
  const J = novo(), e = J.eu; J.festa.t = 0; J.passo(1 / 60); J.festa.t = 0; J.passo(1 / 60); const vai = z => { Object.assign(e, { x: z.p.coleta.x, z: z.p.coleta.z }); anda(J, .3); };
  vai(J.pizz[0]); vai(J.pizz[0]); ok('uma pizzaria dá 10 e só depois renova', e.pizzas === 10); J.pizz.slice(1).forEach(vai); ok('as cinco enchem a pilha até 50', e.pizzas === 50);
}
{ // destino do bolo muda quando junta gente
  const J = criarJogo(criarMundo()); J.guardas.length = 0; J.atores.splice(6); J.atores.forEach(a => a.bot = null); J.festa.tipo = 'bolo'; J.festa.t = 0; J.passo(1 / 60); J.festa.t = 0; J.passo(1 / 60); const de = J.festa.local;
  J.atores.slice(1).forEach((a, i) => Object.assign(a, { x: de.x - 4 + i * 2, z: de.z + 9 })); Object.assign(J.eu, { x: de.x, z: de.z - 12 }); J.bolo.x = J.eu.x; J.bolo.z = J.eu.z; J.bolo.dono = J.eu; J.eu.bolo = true; anda(J, 2.2); ok(`com gente em volta, a entrega saiu de ${de.nome} para ${J.festa.local.nome}`, de !== J.festa.local); const l = J.festa.local; Object.assign(J.eu, { x: l.x, z: l.z }); anda(J, 3); ok('sem gente, entrega normal', !J.bolo && J.eu.dinheiro > 0);
}
process.exit(ruim ? 1 : 0);
