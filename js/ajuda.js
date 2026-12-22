// Assistência de controle da pessoa: escolhe o alvo, puxa o pedido ao encostar, decide o golpe
// e corrige um pouco a direção. Só mexe no input, as regras são as mesmas dos bots.
import { CFG, dif, dist } from './regras.js';
const { atan2, sin, cos, abs, hypot, min, max } = Math;

export function criarAjuda(J) {
  const eu = J.eu, A = { alvo: null, puxa: 0, espera: 0, golpe: 'chute', marcado: null, ima: 0.6, mirando: false };
  const alcance = () => eu.modo === 'pe' ? CFG.chuteAPe : CFG.chuteBike;
  const para = b => atan2(b.x - eu.x, b.z - eu.z);
  const adianta = (b, vel) => { const t = min(1, dist(eu, b) / vel); return atan2(b.x + b.vx * t - eu.x, b.z + b.vz * t - eu.z); };

  function escolhe(yaw) {
    let m = null, mp = 1e9;
    for (const b of J.atores) {
      if (b === eu || b.caido > 0 || J.seguro(b) || J.naPizzaria(b)) continue;
      const d = dist(eu, b), rb = J.roubavel(eu, b), presa = rb && !(eu.pizzas > 4 && d > 8);
      if (d > (presa ? 26 : J.carga(eu) ? 13 : 5)) continue;
      if (!presa && b.imune > 0) continue;
      const p = d + abs(dif(para(b), yaw)) * 5 - (presa ? 14 : 0) - (b === A.alvo ? 3 : 0) - (b.pedido && b.pedido === A.marcado ? 10 : 0);
      if (p < mp) { mp = p; m = b; }
    }
    return m;
  }

  // Botão de ataque. Perto chuta, longe joga o pau, e se faltar pouco guarda o chute por um instante.
  A.ataca = () => {
    const b = A.alvo, d = b ? dist(eu, b) : 99;
    if (A.golpe === 'pau') { eu.input.lanca = true; eu.input.mira = adianta(b, CFG.velPau); }
    else if (d > alcance() && d < 6) A.espera = 0.5;
    else eu.input.chuta = true;
  };

  A.passo = (dt, yaw, toque) => {
    const i = eu.input, b = A.alvo = eu.caido > 0 ? null : escolhe(yaw), d = b ? dist(eu, b) : 99;
    if (A.marcado && (!J.pedidos.includes(A.marcado) || A.marcado.dono === eu)) A.marcado = null;
    // no toque um botão decide sozinho; no mouse, o botão direito mira e o esquerdo arremessa
    A.golpe = !toque ? (A.mirando ? 'pau' : 'chute') : b && d > 5 && d < 21 && eu.paus > 0 && b.imune <= 0 && J.mundo.livre(eu.x, eu.z, b.x, b.z, 0.15) ? 'pau' : 'chute';
    if (A.espera > 0) { A.espera -= dt; if (b && d <= alcance()) { i.chuta = true; A.espera = 0; } }

    // encostou correndo em quem tem pedido: puxa
    const o = b && J.roubavel(eu, b), pode = o && d <= CFG.alcanceRoubo && eu.v >= CFG.velRoubo && o.prot <= 0 && eu.cdRoubo <= 0 && eu.monta <= 0 && abs(dif(para(b), eu.rumo)) < 2.1;
    A.puxa = pode ? A.puxa + dt / 0.22 : max(0, A.puxa - dt * 5);
    if (A.puxa >= 1) { i.rouba = true; A.puxa = 0; }

    // ímã de direção na perseguição: só ajuda se a pessoa já está apontando para lá
    const mag = hypot(i.mx, i.mz);
    // no toque, virar forte em velocidade já vira drift; no teclado tem tecla própria
    if (toque) { const e = hypot(i.mx, i.mz) > 0.6 ? abs(dif(atan2(i.mx, i.mz), eu.rumo)) : 0; i.drift = eu.drift ? e > 0.22 : e > 0.75; }
    A.crime = !!b && J.aToa(eu, b);
    if (o && !eu.pizzas && d < 16 && mag > 0.4 && J.mundo.livre(eu.x, eu.z, b.x, b.z, 0.5)) {
      const q = atan2(i.mx, i.mz), e = dif(adianta(b, 13), q);
      if (abs(e) < 0.9) { const n = q + e * A.ima; i.mx = sin(n) * mag; i.mz = cos(n) * mag; }
    }
    // corre sozinho quando vale a pena e poupa fôlego no resto do tempo
    i.corre = mag > 0.85 && (!!o || (J.carga(eu) && J.atores.some(x => x !== eu && x.caido <= 0 && !x.pedido && dist(eu, x) < 11)) || (J.rolando() && eu.folego > 0.5) || (eu.senha && eu.senha.z.chamada?.a === eu && !eu.pedido));
  };
  return A;
}
