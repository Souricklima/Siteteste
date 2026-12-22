// Pintura à mão das texturas: a mesma receita da cabeça do personagem.
// Base em degradê, sombra vinho de borda dura, lascas de luz e traço escuro afinado.
let s=7; export const semeia=n=>{s=n}; let lp=0; export const limpa=v=>{lp=v}; // limpa: sem rachadura nem mofo
 export const R=(a=0,b=1)=>{s=(s*16807)%2147483647;return a+(b-a)*(s/2147483647)};
const VI=a=>`rgba(58,16,40,${a})`, LU=a=>`rgba(255,228,176,${a})`;
const poli=(c,p,cor)=>{c.fillStyle=cor;c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.fill()};
export function risco(c,x,y,L,ang,w,cor,curva=0){ // traço que nasce e morre fino
  c.save();c.translate(x,y);c.rotate(ang);c.fillStyle=cor;c.beginPath();c.moveTo(0,0);
  c.quadraticCurveTo(L*.5,curva-w,L,0);c.quadraticCurveTo(L*.5,curva+w*.6,0,0);c.fill();c.restore();
}
export function lasca(c,x,y,L,ang,w,a=.6){ // brilho pontudo, como no nariz dele
  c.save();c.translate(x,y);c.rotate(ang);poli(c,[[0,0],[L*.3,-w],[L*.52,-w*.35],[L,-w*.2],[L*.5,w*.35],[L*.22,w*.3]],LU(a));c.restore();
}
export function mancha(c,x,y,rx,ry,cor,n=7){const p=[];for(let i=0;i<n;i++){const a=i/n*6.283+R(-.25,.25),k=R(.7,1.15);p.push([x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k])}poli(c,p,cor)}
const nevoa=(c,x,y,r,cor)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,cor);g.addColorStop(1,cor.replace(/[\d.]+\)$/,'0)'));c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
const faixa=(c,w,h,y0,y1,a0,a1,f=VI)=>{const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,f(a0));g.addColorStop(1,f(a1));c.fillStyle=g;c.fillRect(-9,-9,w+18,h+18)};
export function base(c,w,h,cor,{topo=.25,pe=.35,n=8,dir=0,tr=26,q=1}={}){
  c.fillStyle=cor;c.fillRect(-9,-9,w+18,h+18);const m=Math.min(w,h);
  for(let i=0;i<n;i++)nevoa(c,R(0,w),R(0,h),R(.25,.6)*m,i%2?LU(.16):VI(.13));
  for(let i=0;i<n*q;i++)mancha(c,R(0,w),R(0,h),R(.08,.26)*w,R(.05,.16)*h,i%3?VI(R(.04,.09)):LU(R(.06,.13)));
  for(let i=0;i<tr;i++)risco(c,R(-.1,.9)*w,R(0,h),R(.12,.45)*Math.max(w,h),dir+R(-.08,.08),R(.004,.014)*m+.6,i%2?VI(R(.08,.2)):LU(R(.08,.22)),R(-6,6));
  if(topo)faixa(c,w,h,0,h*.45,topo,0);if(pe)faixa(c,w,h,h*.55,h,0,pe);
}
export function borda(c,w,h,a=.55,e=5){ // quina gasta e iluminada
  for(const [x,y,L,an] of [[0,e*.6,w,0],[e*.6,0,h,Math.PI/2],[w-e*.6,0,h,Math.PI/2]])
    for(let t=R(0,.05);t<.96;){const d=R(.08,.3);risco(c,x+Math.cos(an)*L*t,y+Math.sin(an)*L*t,L*Math.min(d,1-t),an,e*R(.5,1.1),LU(a*R(.6,1)));t+=d+R(.01,.06)}
  for(let t=0;t<1;t+=.2)risco(c,w*t,h-e*.5,w*.22,0,e*.9,VI(a*.8));
}
export function racha(c,x,y,L,ang,g=3,f=1){if(lp)return;
  let p=[[x,y]];const k=6;for(let i=0;i<k;i++){ang+=R(-.75,.75);x+=Math.cos(ang)*L/k;y+=Math.sin(ang)*L/k;p.push([x,y]);if(f&&i>1&&R()>.62)racha(c,x,y,L*.35,ang+R(.6,1.1)*(R()>.5?1:-1),g*.6,0)}
  const lado=(o,cor,gg)=>{const a=[],b=[];p.forEach((q,i)=>{const e=gg*(1-i/k);a.push([q[0]-e+o,q[1]+o]);b.unshift([q[0]+e+o,q[1]+e*.4+o])});poli(c,a.concat(b),cor)};
  lado(g*.9,LU(.4),g*.8);lado(0,'#3a1428',g);
}
export function tijolo(c,x,y,w,h,lw=74,lh=30){
  c.fillStyle='#8d4a3c';c.fillRect(x,y,w,h);
  for(let j=0,yy=y;yy<y+h;j++,yy+=lh)for(let xx=x-(j%2?lw*.5:0);xx<x+w;xx+=lw){
    const q=[[xx+3+R(-1,2),yy+3+R(-1,2)],[xx+lw-4,yy+3+R(-2,2)],[xx+lw-4+R(-2,2),yy+lh-4],[xx+4,yy+lh-4+R(-2,1)]];
    poli(c,q,['#d9734a','#c9603f','#e2875a','#b9543c'][R(0,3.99)|0]);
    poli(c,[q[3],q[2],[xx+lw-5,yy+lh*.62],[xx+5,yy+lh*.74]],VI(.22));risco(c,xx+6,yy+5,lw*R(.4,.8),0,2,LU(.6));
  }
}
export function descasca(c,x,y,rx,ry,dentro){ // reboco caído
  const p=[],n=13;for(let i=0;i<n;i++){const a=i/n*6.283,k=R(.72,1.12);p.push([x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k])}
  const cx=(q,k,o=0)=>q.map(([a,b])=>[x+(a-x)*k+o,y+(b-y)*k+o]);
  poli(c,cx(p,1.09,1),LU(.55));poli(c,cx(p,1.03,-1),'#3a1428');poli(c,p,'#d8bd98');
  c.save();c.beginPath();cx(p,.86,3).forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath();c.clip();dentro();
  poli(c,[[x-rx*1.3,y-ry*1.3],[x+rx*1.3,y-ry*1.3],[x+rx*1.3,y-ry*.55],[x+rx*.2,y-ry*.42],[x-rx*.55,y-ry*.2],[x-rx*.7,y+ry],[x-rx*1.3,y+ry]],VI(.38));c.restore();
}
export function parede(c,w,h,cor,bar,{jan=[],falhas=[],rachas=[],esc=1}={}){
  base(c,w,h,cor,{topo:.1,pe:.22,n:14,dir:Math.PI/2,tr:20});
  if(bar){const y=h*.76;c.fillStyle=bar;c.beginPath();c.moveTo(-9,y+4);for(let i=0;i<=8;i++)c.lineTo(w*i/8,y+R(-5,5));c.lineTo(w+9,h+9);c.lineTo(-9,h+9);c.fill();
    for(let i=0;i<9;i++)mancha(c,R(0,w),R(y+20,h),w*R(.05,.14),h*R(.03,.07),i%2?VI(.1):LU(.12));
    for(let i=0;i<8;i++)risco(c,w*i/8,y+R(-2,3),w*.13,0,3.4,LU(.6));for(let i=0;i<8;i++)risco(c,w*i/8,y-6+R(-2,3),w*.14,0,2.4,VI(.4));
    for(let i=0;i<16;i++){const x=R(0,w),l=h*R(.05,.15);poli(c,[[x,h+9],[x+R(10,26),h-l],[x+R(30,70),h+9]],lp?VI(.10):'rgba(92,40,44,.33)')}}
  // sombra dura do beiral, como a pálpebra dele
  const z=[[-9,-9],[w+9,-9]];for(let i=7;i>=0;i--)z.push([w*i/7,h*(.125+(i%2?.035:0)+R(-.012,.012))]);poli(c,z,VI(.34));
  for(const [x,y,ww,hh] of jan){ // olheira embaixo da janela
    poli(c,[[x-ww*.62,y+hh*.56],[x+ww*.62,y+hh*.56],[x+ww*.5,y+hh*.74],[x+ww*.12,y+hh*.82],[x-ww*.4,y+hh*.72]],VI(.24));
    poli(c,[[x+ww*.52,y-hh*.6],[x+ww*.72,y-hh*.42],[x+ww*.68,y+hh*.5],[x+ww*.52,y+hh*.6]],VI(.24));
    lasca(c,x-ww*.5,y+hh*.93,ww*.55,.05,8*esc,.6);lasca(c,x+ww*.1,y+hh*.96,ww*.4,-.1,6*esc,.5);
    for(let i=0;i<5;i++)risco(c,x+ww*R(-.5,.5),y+hh*.6,hh*R(.3,.7),Math.PI/2+R(-.05,.05),4*esc,VI(.2));
  }
  for(const [x,y,rx,ry] of falhas)descasca(c,w*x,h*y,w*rx,h*ry,()=>tijolo(c,w*x-w*rx*1.3,h*y-h*ry*1.3,w*rx*2.6,h*ry*2.6,74*esc,32*esc));
  for(const [x,y,L,a] of rachas)racha(c,w*x,h*y,h*L,a,3.6*esc);
  for(let i=0;i<9;i++)lasca(c,R(.03,.9)*w,R(.22,.72)*h,R(26,80)*esc,R(-.3,.3),R(3,7)*esc,R(.25,.5));
  borda(c,w,h,.6,7*esc);
}
export function telha(c,w,h,cor){ // u atravessa a curva, v desce a telha
  base(c,w,h,cor,{topo:.55,pe:.05,n:6,dir:Math.PI/2,tr:16});
  const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,VI(.5));g.addColorStop(.3,VI(0));g.addColorStop(.62,VI(0));g.addColorStop(1,VI(.6));c.fillStyle=g;c.fillRect(-9,-9,w+18,h+18);
  poli(c,[[w*.3,h*.3],[w*.42,h*.24],[w*.47,h*.62],[w*.43,h*.97],[w*.31,h*.94],[w*.34,h*.6]],LU(.3));
  lasca(c,w*.4,h*.96,h*.5,-Math.PI/2,7,.65);for(let i=0;i<3;i++)risco(c,w*R(.1,.85),h*R(.3,.6),h*.4,Math.PI/2,2.5,VI(.35));
  if(R()>.4&&!lp)mancha(c,w*R(.2,.8),h*R(.5,.9),w*.12,h*.05,'rgba(84,96,58,.45)');
  for(let t=0;t<1;t+=.17)risco(c,w*t,h-5,w*.2,0,6,LU(.75));if(R()>.5)racha(c,w*R(.3,.7),h,h*.4,-1.57,2.6,0);
}
export function madeira(c,w,h,cor){
  base(c,w,h,cor,{topo:.1,pe:.35,n:6,tr:34});
  for(let i=0;i<5;i++){const y=h*(i+.6)/5.4;risco(c,R(-.05,.3)*w,y,w*R(.4,.8),R(-.02,.02),3,VI(.6),R(-7,7));risco(c,R(0,.4)*w,y+4,w*R(.2,.5),0,2,LU(.38))}
  const x=w*R(.25,.75),y=h*.5;for(let k=3;k;k--){c.strokeStyle=VI(.5);c.lineWidth=2.4;c.beginPath();c.ellipse(x,y,k*h*.13,k*h*.07,.1,0,6.3);c.stroke()}
  borda(c,w,h,.6,5);
}
export function porta(c,w,h,cor){
  base(c,w,h,cor,{topo:.45,pe:.3,n:8,dir:1.57,tr:22});
  for(let i=1;i<4;i++){const x=w*i/4+R(-3,3);risco(c,x,-4,h*1.02,1.57+R(-.01,.01),7,'#4a1226');risco(c,x+7,h*.04,h*.9,1.57,3,LU(.55))}
  for(const y of [.18,.8]){poli(c,[[0,h*y],[w,h*(y-.012)],[w,h*(y+.085)],[0,h*(y+.095)]],VI(.4));poli(c,[[0,h*(y-.012)],[w,h*(y-.022)],[w,h*(y+.062)],[0,h*(y+.07)]],cor);risco(c,0,h*(y-.01),w,-.01,5,LU(.75));for(const x of [.12,.37,.63,.88]){c.fillStyle='#4a1226';c.beginPath();c.arc(w*x,h*(y+.03),6,0,7);c.fill()}}
  poli(c,[[-9,-9],[w+9,-9],[w+9,h*.1],[w*.55,h*.13],[w*.2,h*.1],[w*.12,h*.95],[-9,h]],VI(.33));
  lasca(c,w*.6,h*.62,h*.24,-1.45,9,.55);racha(c,w*.3,h,h*.16,-1.4,4,0);borda(c,w,h,.6,7);
}
export function vidro(c,w,h){
  const g=c.createLinearGradient(0,0,w*.3,h);g.addColorStop(0,'#4a2444');g.addColorStop(.5,'#7a3f4c');g.addColorStop(1,'#c9764a');c.fillStyle=g;c.fillRect(-9,-9,w+18,h+18);
  // cortina e luz quente dentro
  nevoa(c,w*.62,h*.8,w*.6,'rgba(255,190,96,.95)');
  poli(c,[[-9,-9],[w*.46,-9],[w*.38,h*.4],[w*.16,h*.72],[w*.1,h+9],[-9,h+9]],'#f0d9b0');poli(c,[[w*.3,-9],[w*.46,-9],[w*.38,h*.4],[w*.16,h*.72],[w*.24,h*.34]],'#c99a86');
  for(const x of [.06,.15,.24])risco(c,w*x,0,h*(.95-x*2),1.6,5,VI(.4));
  poli(c,[[-9,-9],[w+9,-9],[w+9,h*.24],[w*.6,h*.17],[w*.14,h*.27],[w*.09,h],[-9,h]],VI(.5));
  poli(c,[[w*.6,h*.2],[w*.74,h*.18],[w*.5,h*.95],[w*.38,h*.96]],'rgba(200,225,240,.22)');poli(c,[[w*.8,h*.2],[w*.85,h*.2],[w*.63,h*.9],[w*.59,h*.9]],'rgba(200,225,240,.22)');
}
export function cobogo(c,w,h){base(c,w,h,'#e9c896',{n:6});const n=3,m=w/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=(i+.5)*m,y=(j+.5)*m,r=m*.4;poli(c,[[x,y-r],[x+r,y],[x,y+r],[x-r,y]],'#3a1428');poli(c,[[x,y+r],[x+r,y],[x+r*.62,y],[x,y+r*.62]],'#c08a62');poli(c,[[x-r,y],[x,y+r],[x,y+r*.72],[x-r*.72,y]],LU(.7))}borda(c,w,h,.6,6)}
export function folha(c,w,h,cor){base(c,w,h,cor,{topo:.35,pe:.2,n:5,tr:8});c.fillStyle=VI(.28);c.fillRect(-9,h*.52,w+18,h);risco(c,0,h*.5,w,0,5,LU(.8));for(let i=0;i<9;i++){risco(c,w*i/9,h*.5,h*.6,-.8,3,LU(.35));risco(c,w*i/9,h*.52,h*.6,.8,3,VI(.45))}}
export function piso(c,w,h,cor,linhas){base(c,w,h,cor,{topo:0,pe:0,n:16,tr:22});for(const x of linhas){risco(c,w*x,-6,h*1.03,1.57+R(-.02,.02),7,'#4a2638');risco(c,w*x+8,0,h,1.57,3,LU(.6))}for(let i=0;i<4;i++)racha(c,R(.1,.9)*w,R(0,1)*h,h*.6,R(0,6),3);for(let i=0;i<12;i++)lasca(c,R(0,.9)*w,R(0,1)*h,R(30,90),R(-.3,.3),6,.4);borda(c,w,h,.6,8)}
