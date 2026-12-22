// Um "polegar" desajeitado persegue quem tem pedido: aponta com atraso e erro, e aperta atacar de vez em quando.
// Compara o jogo com e sem a assistência.  Uso: node testes/controles.mjs
import { criarMundo, sorteador } from '../js/mundo.js';
import { criarJogo, dist, CFG } from '../js/regras.js';
import { criarAjuda } from '../js/ajuda.js';
for (const com of [false, true]) {
  let caças = 0, tomou = 0, tempo = 0;
  for (let s = 1; s <= 4; s++) {
    const rnd = sorteador(s * 77), J = criarJogo(criarMundo(), { rnd }), A = criarAjuda(J), eu = J.eu; let ang = 0, erro = 0;
    for (let n = 0; n < 12; n++) {
      let o; for (let k = 0; k < 9000 && !(o = J.pedidos.find(o => o.dono && o.dono !== eu && !J.naPizzaria(o.dono) && dist(o, o.casa.porta) > 60)); k++) J.passo(1 / 60);
      if (!o) break; const t = o.dono; Object.assign(eu, { x: t.x - Math.sin(t.rumo) * 9, z: t.z - Math.cos(t.rumo) * 9, rumo: t.rumo, v: 9, folego: 1, paus: 1, pedido: null, caido: 0, lento: 0, imune: 0, modo: 'bike', monta: 0 }); J.mundo.resolver(eu, .6); caças++; ang = t.rumo;
      for (let k = 0; k < 720; k++) {
        if (k % 15 === 0) { erro = (rnd() - .5) * .7; const p = o.dono || o; ang = Math.atan2(p.x - eu.x, p.z - eu.z) + erro; }
        Object.assign(eu.input, { mx: Math.sin(ang), mz: Math.cos(ang), corre: !com && eu.folego > .2 });
        if (com) { A.passo(1 / 60, eu.rumo, true); if (k % 70 === 69) A.ataca(); }
        else if (k % 70 === 34) eu.input.rouba = true; else if (k % 70 === 69) eu.input[dist(eu, o) > 5 ? 'lanca' : 'chuta'] = true;
        J.passo(1 / 60); J.eventos.length = 0;
        if (eu.pedido) { tomou++; tempo += k / 60; J.pedidos.splice(J.pedidos.indexOf(eu.pedido), 1); eu.pedido = null; break; }
        if (!J.pedidos.includes(o)) break;
      }
      eu.input.mx = eu.input.mz = 0;
    }
  }
  console.log(`${com ? 'com' : 'sem'} assistência: tomou o pedido em ${tomou} de ${caças} perseguições (${Math.round(100 * tomou / caças)}%), em média ${(tempo / tomou || 0).toFixed(1)}s`);
}
