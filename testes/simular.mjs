// Roda o bairro sem tela e mostra como o loop se comporta.  Uso: node testes/simular.mjs [minutos] [semente] [papel do jogador: honesto|ladrao|emboscador] [semturbo]
import { criarMundo, sorteador } from '../js/mundo.js';
import { criarJogo } from '../js/regras.js';
const MIN = +process.argv[2] || 20, s = +process.argv[3] || 1;
{
  const J = criarJogo(criarMundo(), { rnd: sorteador(s * 991) }); // sem papel, o jogador humano fica parado
  if (process.argv[4]) J.eu.bot = { papel: process.argv[4], est: 'ocioso', t: 0, tick: 0, rota: [], perto: 0, sabe: true };
  const ev = {}, esperas = [], vidas = []; const sen = new Map(); let travado = 0, maior = 0, tb = 0; const est = {}; let dur = [], ini = new Map();
  const linhasArm = () => ev.armou || 0;
  for (let k = 0; k < MIN * 3600; k++) {
    if (process.argv[5]) J.eu.turbo = 0;
    J.passo(1 / 60);
    for (const e of J.eventos) {
      ev[e.tipo] = (ev[e.tipo] || 0) + 1;
      if (e.tipo === 'senha') sen.set(e.a, J.t); if (e.tipo === 'chamou') esperas.push(J.t - sen.get(e.a));
      if (e.tipo === 'retirou') ini.set(e.o, J.t);
      if (e.tipo === 'festaFim') console.log('  festa: ' + e.placar.slice(0, 5).map(p => `${p.a.nome} ${p.n}`).join(', ')); if (e.tipo === 'espalhou') maior = Math.max(maior, e.n); if (e.tipo === 'boloFim') console.log('  bolo: ' + (e.a ? `${e.a.nome} entregou por R$${e.p}, faltando ${(180 - (J.t - tb)).toFixed(0)}s` : 'ninguém entregou')); if (e.tipo === 'boloComeca') tb = J.t;
      if (e.tipo === 'entregou') { vidas.push(e.o.vida / e.o.max); dur.push(J.t - ini.get(e.o)); }
    }
    J.eventos.length = 0;
    for (const a of J.atores) { if (!Number.isFinite(a.x + a.z + a.v)) throw new Error('posição inválida: ' + a.nome); if (a.bot && a.bot.papel !== 'honesto' && k % 30 === 0) est[a.bot.est] = (est[a.bot.est] || 0) + 1; }
  }
  for (const a of J.atores) travado += a.bot?.travou || 0;
  const T = J.totais, m = v => (v.reduce((a, b) => a + b, 0) / v.length || 0).toFixed(1);
  console.log(`\nsemente ${s}, ${MIN} min | pedidos ${T.pedidos} entregas ${T.entregas} (${(T.entregas / MIN).toFixed(1)}/min) por quem não retirou ${(100 * T.roubadas / T.entregas).toFixed(0)}% | cancelados ${T.cancelados} destruídos ${T.destruidos} perdidos ${T.perdidos}`);
  console.log(`  golpes: puxão ${T.roubos} chute ${T.chutes} pau ${T.paus} linha ${T.linhas} (armadas ${linhasArm()}) | espera da senha ${m(esperas)}s, entrega leva ${m(dur)}s, vida média ${(m(vidas.map(v => v * 100)))}% | senhas perdidas ${ev.perdeuSenha || 0} | batidas ${ev.bateu || 0} | travadas ${travado} | morador bravo ${ev.bravo || 0} | fichas sujas ${T.fichas}, multas ${T.multas} | Horas da Pizza ${T.festas}, ${T.pizzas} pizzas, pilhas puxadas ${ev.puxouPilha || 0}, espalhadas ${ev.espalhou || 0} | bolos ${T.bolos}, entregues ${T.bolosEntregues}, trocou de mão ${ev.boloPegou || 0}, mudou de lugar ${T.boloMudou}`);
  console.log('  ' + J.atores.filter(a => a.bot).map(a => `${a === J.eu ? '>>' : ''}${a.nome}(${a.bot.papel.slice(0, 3)}) R$${a.dinheiro} ${a.stats.proprias}+${a.stats.roubadas} caiu ${a.stats.tombos}`).join('  '));
  console.log('  maior pilha derrubada: ' + maior);
  const tot = Object.values(est).reduce((a, b) => a + b, 0);
  console.log('  tempo de ladrão/emboscador: ' + Object.entries(est).map(([k, v]) => `${k} ${(100 * v / tot).toFixed(0)}%`).join(', '));
}
