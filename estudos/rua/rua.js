// Um pedaço de quadra: mercadinho em sobrado, água e gás, casa térrea e a pizzaria da esquina.
import * as P from './pintura.js'; import {V,M,azu,poe,onde,caixa,varre,torno,tubo,agua,quad,fecha,tela,usado} from './pecas.js';
const {R}=P,{sin,cos,PI}=Math;
const COR={azul:'#7fa0c4',menta:'#8cc7b4',tijolo:'#c2694c',creme:'#e8dcc4',areia:'#dcc7a2',branco:'#f3f2ec',telha:'#c4684a',madeira:'#8a5b43',cinza:'#a9aeb2',grafite:'#434b5a',verde:'#5f9a6b',verdec:'#86bb7a',verm:'#d8503f'};
function pinta(){ P.semeia(5);const pr=(n,w,h,cor,bar)=>azu(n,w*95|0,h*95|0,(c,a,b)=>P.parede(c,a,b,cor,bar,95));
  pr('merc',5.6,6.2,COR.azul,'#5f80a8');pr('mercL',6.4,6.2,COR.azul,'#5f80a8');pr('gas',3.2,3.4,COR.creme,'#c9b695');pr('casa',5.2,3.2,COR.menta,'#5f9f90');pr('casaL',6,3.2,COR.menta,'#5f9f90');
  azu('piz',560,620,(c,w,h)=>P.tijolinho(c,w,h,COR.tijolo));azu('pizL',640,620,(c,w,h)=>P.tijolinho(c,w,h,COR.tijolo));
  for(const [n,w,h,k] of [['branco',300,60,COR.branco],['creme',300,60,COR.creme],['madeira',300,60,COR.madeira],['grafite',300,60,COR.grafite],['cinza',300,120,COR.cinza],['laje',500,500,'#b4b9bb'],['verm',200,100,COR.verm],['guia',300,40,'#dcddd8'],['muro',500,110,COR.creme],['azulc',300,200,'#4f8fcf'],['galao',90,120,'#5aa4dc'],['amar',120,120,'#edbb4a'],['laranja',120,120,'#e8824a'],['orelhao',200,200,'#3f7fc4'],['tronco',90,120,'#7d5c4e'],['base',900,90,'#7f8288'],['grama',400,300,'#8fb173'],['verdeLixo',100,120,'#4c7f6a']])azu(n,w,h,(c,a,b)=>{P.base(c,a,b,k,{n:3,a:.04});P.luz(c,a,b,.3,3)});
  ['#c96f4e','#bf6347','#d07a57'].forEach((k,i)=>azu('telha'+i,96,130,(c,w,h)=>P.telha(c,w,h,k)));azu('labio',60,30,(c,w,h)=>P.ret(c,-9,-9,w+18,h+18,'#6f3d3a'));
  azu('vidro',240,220,(c,w,h)=>P.vidro(c,w,h));azu('vidroC',240,220,(c,w,h)=>P.vidro(c,w,h,{cort:1}));azu('vitrine',620,300,(c,w,h)=>{P.vidro(c,w,h);for(let i=0;i<4;i++){P.ret(c,w*(.08+i*.24),h*.66,w*.14,h*.05,'#e9d6ad');P.ret(c,w*(.1+i*.24),h*.71,w*.1,h*.3,P.TR(.35))}});
  azu('porta',200,420,(c,w,h)=>P.porta(c,w,h,COR.verm));azu('portaM',200,420,(c,w,h)=>P.porta(c,w,h,COR.madeira));azu('aco',560,420,(c,w,h)=>P.aco(c,w,h,'#c8ced2'));
  azu('sPiz',1000,190,(c,w,h)=>P.placa(c,w,h,COR.verm,'PIZZARIA DO ZÉ','#fff4dc'));azu('sMerc',1000,190,(c,w,h)=>P.placa(c,w,h,'#f0c04f','MERCADINHO','#28406e',{borda:'#28406e'}));azu('sGas',560,150,(c,w,h)=>P.placa(c,w,h,'#2f6fb4','ÁGUA E GÁS','#fff'));azu('sV',150,520,(c,w,h)=>P.placa(c,w,h,'#2b3350','PIZZA','#ffd35c',{rot:1,borda:'#ffd35c'}));
  azu('ar',240,160,P.ar);azu('copa',320,320,(c,w,h)=>P.copa(c,w,h,COR.verde,COR.verdec));azu('copa2',320,320,(c,w,h)=>P.copa(c,w,h,'#4f8a72','#74ab84'));
  for(let i=0;i<3;i++){azu('asf'+i,330,330,P.asfalto);azu('cal'+i,250,250,P.calcada)} azu('faixa',200,200,(c,w,h)=>P.base(c,w,h,'#eceeed',{n:5,a:.06}));
  azu('kL',820,320,P.kombiL);azu('kR',820,320,(c,w,h)=>{c.translate(w,0);c.scale(-1,1);P.kombiL(c,w,h)});azu('kF',340,320,P.kombiF);azu('kT',300,150,(c,w,h)=>P.base(c,w,h,'#f1efe6',{n:3}));
  azu('pneu',60,60,(c,w,h)=>P.ret(c,-9,-9,w+18,h+18,'#343947'));azu('luzV',40,40,(c,w,h)=>P.ret(c,-9,-9,w+18,h+18,'#ff5a45'));azu('luzA',40,40,(c,w,h)=>P.ret(c,-9,-9,w+18,h+18,'#ffc94a'));azu('luzG',40,40,(c,w,h)=>P.ret(c,-9,-9,w+18,h+18,'#58c98a'));
}
function janela(x,y,z,w,h,{v='vidro',mold='branco',div=1,grade,sol}={}){ poe(caixa(w,h,.06,[null,null,null,null,v,null],.005),M(x,y,z+.02));const e=.11;
  poe(caixa(w+.34,.12,.24,mold),M(x,y-h/2-.05,z+.08));poe(caixa(w+.2,e,.15,mold),M(x,y+h/2+.04,z+.05));for(const s of [-1,1])poe(caixa(e,h,.15,mold),M(x+s*(w/2+.045),y,z+.05));
  for(let i=1;i<=div;i++)poe(caixa(.06,h,.1,mold,.01),M(x-w/2+w*i/(div+1),y,z+.05));
  if(grade){for(let i=1;i<7;i++)poe(caixa(.03,h,.03,'grafite',.004),M(x-w/2+w*i/7,y,z+.15));for(const k of [-.3,.3])poe(caixa(w+.1,.035,.03,'grafite',.004),M(x,y+h*k,z+.15))}
  if(sol)poe(caixa(w+.5,.1,.5,mold),M(x,y+h/2+.16,z+.22)) }
function predio(w,h,d,f,l,t='laje',b=.03){poe(caixa(w,h,d,[l,l,t,null,f,l],b,.55),M(0,h/2,-d/2))}
function platibanda(w,d,h,y,t){const e=.2;poe(caixa(w+.12,h,e,t),M(0,y+h/2,-e/2+.06));poe(caixa(w+.12,h,e,t),M(0,y+h/2,-d+e/2-.06));for(const s of [-1,1])poe(caixa(e,h,d,t),M(s*(w/2-e/2+.06),y+h/2,-d/2))}
function toldo(w,y,z,prof=1.05,cai=.42){const n=Math.round(w/.42);for(let i=0;i<n;i++){const a=-w/2+w*i/n,b=a+w/n,t=i%2?'branco':'laranja';poe(quad(V(a,y-cai,z+prof),V(b,y-cai,z+prof),V(b,y,z),V(a,y,z),t));poe(quad(V(b,y-cai-.03,z+prof),V(a,y-cai-.03,z+prof),V(a,y-.03,z),V(b,y-.03,z),t));poe(caixa(w/n,.24,.035,t,.012),M((a+b)/2,y-cai-.11,z+prof))}for(const s of [-1,1])poe(varre([V(s*w/2,y-.05,z),V(s*w/2,y-cai,z+prof),V(s*w/2,y-cai,z)],.04,.04,'grafite',V(1,0,0)))}
const arcond=(x,y,z)=>{poe(caixa(.95,.62,.4,['branco','branco','branco','branco','ar','branco'],.03),M(x,y,z+.26));for(const s of [-.3,.3])poe(caixa(.05,.05,.44,'grafite',.005),M(x+s,y-.34,z+.22))};
const caixaDagua=(x,y,z,r=.72)=>{poe(caixa(r*2.2,.14,r*2.2,'cinza'),M(x,y+.07,z));poe(torno([[0,0],[r*.84,0],[r,r*1.15],[r*1.06,r*1.17],[r*1.06,r*1.28],[r*.55,r*1.45],[0,r*1.47]],16,'azulc'),M(x,y+.14,z))};
const empena=(w,y0,alt,d,t,x)=>{for(const s of [-1,1]){const a=V(s*w/2,y0,0),b=V(s*w/2,y0,-d),k=V(s*w/2,y0+alt,-d/2),g=quad(s>0?a:b,s>0?b:a,k,k,t,1,1,[0,.6,1,.95]);poe(g)}};
function telhado(w,d,y,alt,bei=.45){const L=w+bei*2,m=d/2+bei,dy=alt*bei/(d/2);for(const s of [1,-1]){const o=V(-s*L/2,y-dy+.06,s>0?bei:-d-bei),X=V(s*L,0,0),S=V(0,alt+dy,-s*m);poe(agua(o,X,S,'telha'));const a=o.clone().add(V(0,-.02,0)),b=a.clone().add(X);poe(quad(a,b,b.clone().add(S),a.clone().add(S),'labio',6,2));const q=V(0,-.1,0);poe(quad(b.clone().add(q),a.clone().add(q),a.clone().add(S).add(q),b.clone().add(S).add(q),'branco'));poe(caixa(L,.2,.07,'branco'),M(0,o.y-.06,o.z));for(const e of [-1,1])poe(varre([V(e*L/2,o.y-.06,o.z),V(e*L/2,o.y-.06+alt+dy,-d/2)],.08,.22,'branco'))}
  for(let i=0,n=Math.round(L/.7);i<n;i++)poe(torno([[.17,0],[.2,.72]],8,'telha'+(i%3),{a0:0,a1:PI}),M(-L/2+i*L/n,y+alt+.02,-d/2,0,0,-PI/2).multiply(M(0,0,0,0,-PI/2,0)))}
const arvore=(x,z,h=3,r=1.15,t='copa')=>{poe(tubo(.17,h*.62,7,'tronco',.12),M(x,.15,z));const bola=(a,b,k,q)=>poe(torno([[0,-1],[.62,-.78],[.96,-.2],[.93,.32],[.6,.8],[0,1]].map(([u,v])=>[u*q,v*q*.88]),9,t),M(x+a,h*.62+b,z+k,0,R(0,6),0));bola(0,r*.75,0,r);bola(-r*.7,r*.35,.2,r*.66);bola(r*.68,r*.4,-.1,r*.7);bola(.1,r*.3,r*.62,r*.6)};
const canteiro=(x,z,w,d=.7)=>{poe(caixa(w,.34,d,'creme'),M(x,.32,z));const n=Math.round((w-.16)/.9),l=(w-.16)/n;for(let i=0;i<n;i++)poe(caixa(l*1.02,.5+(i%2)*.05,d-.12,i%3?'copa':'copa2',.13,.6),M(x-w/2+.08+l*(i+.5),.66,z))};
export function monta(){ pinta();P.semeia(31);
  // ---------- chão: rua da frente, rua do lado e calçadas de canto redondo
  const X0=-15,X1=16.5,Z0=-9.6,Z1=11.4,CX=9.8,CZ=3.2;
  poe(caixa(X1-X0,1,Z1-Z0,['base','base',null,null,'base','base'],.05,2),M((X0+X1)/2,-.51,(Z0+Z1)/2));
  for(let x=X0,i=0;x<X1-.1;x+=3.5,i++)for(let z=Z0,j=0;z<Z1-.1;z+=3.5,j++)poe(quad(V(x,0,z+3.5),V(x+3.5,0,z+3.5),V(x+3.5,0,z),V(x,0,z),'asf'+((i*2+j*3)%3),5,5));
  const RQ=2,cel=(x0,x1,z0,z1,canto)=>{for(let x=x0,i=0;x<x1-.05;x+=RQ,i++)for(let z=z1-RQ,j=0;z>z0-RQ+.05;z-=RQ,j++){const a=Math.min(x+RQ,x1),b=Math.max(z,z0),t='cal'+((i*5+j*3+i*j)%3);if(canto&&x+RQ>x1-.05&&j===0){const g={p:[V(x,.15,z)],u:[[0,0]],i:[]};g.u[0]=quad(V(0,0,0),V(1,0,0),V(1,0,0),V(0,0,0),t).u[2];const U4=quad(V(0,0,0),V(1,0,0),V(1,1,0),V(0,1,0),t,1,1).u;const m=(u,v)=>[U4[0][0]+(U4[1][0]-U4[0][0])*u,U4[0][1]+(U4[2][1]-U4[0][1])*v];g.u[0]=m(0,1);for(let k=0;k<=8;k++){const q=k/8*PI/2;g.p.push(V(x+sin(q)*RQ,.15,z+cos(q)*RQ));g.u.push(m(sin(q),1-cos(q)))}for(let k=1;k<=8;k++)g.i.push(0,k,k+1);poe(g)}else poe(quad(V(x,.15,z+RQ),V(a,.15,z+RQ),V(a,.15,b),V(x,.15,b),t,4,4))}};
  cel(X0+.8,CX,Z0+.8,CZ,true);const arco=[V(X0+.8,.075,CZ)];for(let k=0;k<=8;k++){const q=k/8*PI/2;arco.push(V(CX-RQ+sin(q)*RQ,.075,CZ-RQ+cos(q)*RQ))}arco.push(V(CX,.075,Z0+.8));poe(varre(arco,.2,.19,'guia'));
  cel(X0+.8,X1-.8,9.2,Z1-.2,false);poe(varre([V(X0+.8,.075,9.2),V(X1-.8,.075,9.2)],.2,.19,'guia'));
  // sinalização
  const tinta=(x,z,w,d)=>poe(quad(V(x-w/2,.012,z+d/2),V(x+w/2,.012,z+d/2),V(x+w/2,.012,z-d/2),V(x-w/2,.012,z-d/2),'faixa',2,2));
  for(let i=0;i<7;i++)tinta(3.9,3.95+i*.78,2.6,.42);for(let i=0;i<4;i++)tinta(-13+i*3.7,6.2,2.1,.17);tinta(1.9,7.7,.3,2.7);for(let i=0;i<6;i++)tinta(10.75+i*.95,-.3,.46,2.4);for(let i=0;i<3;i++)tinta(13.1,-3.3-i*2.4,.17,1.5);
  // ---------- mercadinho
  onde(M(-11.1,.15,0));predio(5.6,6.2,6.4,'merc','mercL','laje');telhado(5.6,6.4,6.2,1.25);empena(5.6,6.2,1.25,6.4,'mercL');
  poe(caixa(3.3,2.45,.08,[null,null,null,null,'aco',null],.01),M(-.95,1.25,.03));for(const x of [-2.68,.78])poe(caixa(.16,2.6,.16,'branco'),M(x,1.3,.06));poe(caixa(3.6,.2,.18,'branco'),M(-.95,2.6,.07));
  poe(caixa(1.05,2.25,.08,[null,null,null,null,'portaM',null],.01),M(1.75,1.13,.03));for(const x of [1.16,2.34])poe(caixa(.12,2.35,.14,'branco'),M(x,1.18,.05));poe(caixa(1.3,.12,.14,'branco'),M(1.75,2.36,.05));
  poe(agua(V(-2.8,2.92,1.0),V(5.6,0,0),V(0,.42,-1.0),'telha'));poe(caixa(5.6,.12,.08,'branco'),M(0,2.86,.98));poe(quad(V(2.8,2.84,1),V(-2.8,2.84,1),V(-2.8,3.26,0),V(2.8,3.26,0),'branco'));for(const x of [-2.7,2.7])poe(varre([V(x,2.4,.03),V(x,2.86,.85)],.07,.09,'madeira'));
  poe(caixa(4.3,.8,.12,['verm','verm','verm','verm','sMerc','verm'],.02),M(0,3.82,.09));janela(-1.55,5.1,0,1.3,1.1,{v:'vidroC'});janela(1.55,5.1,0,1.3,1.1);poe(caixa(5.7,.12,.12,'branco'),M(0,6.12,.03));
  for(const [x,y] of [[2.1,.3],[2.1,.62]]){}for(const [x,z,t] of [[-2.1,1.35,'laranja'],[-1.35,1.4,'verdeq'],[-.6,1.35,'verm']]){poe(caixa(.62,.3,.5,'madeira'),M(x,.42,z,.18));for(let i=0;i<8;i++)poe(torno([[0,-.1],[.1,0],[0,.1]],7,t==='verdeq'?'copa':t),M(x-.2+(i%4)*.135,.61-(i>3?.05:0),z-.1+(i>3?.2:0)));poe(caixa(.06,.35,.4,'madeira',.01),M(x-.22,.17,z));poe(caixa(.06,.35,.4,'madeira',.01),M(x+.22,.17,z))}
  // ---------- água e gás
  onde(M(-6.55,.15,-.9));predio(3.2,3.4,5,'gas','gas','laje');platibanda(3.2,5,.45,3.4,'creme');poe(caixa(2.3,2.3,.08,[null,null,null,null,'vitrine',null],.01),M(0,1.18,.02));for(const x of [-1.2,1.2])poe(caixa(.14,2.4,.14,'branco'),M(x,1.2,.05));poe(caixa(2.54,.14,.14,'branco'),M(0,2.42,.05));
  poe(caixa(2.7,.66,.14,['azulc','azulc','azulc','azulc','sGas','azulc'],.02),M(0,2.98,.1));caixaDagua(-.4,3.4,-2.6);
  const galao=(x,y,z)=>poe(torno([[0,0],[.17,0],[.19,.05],[.19,.34],[.09,.44],[.07,.54],[0,.54]],9,'galao'),M(x,y,z));for(let i=0;i<5;i++)for(let j=0;j<2;j++)galao(-.95+i*.42,.02,.5+j*.42);for(let i=0;i<4;i++)galao(-.74+i*.42,.55,.6);
  for(let i=0;i<2;i++)poe(torno([[0,0],[.2,0],[.24,.12],[.24,.42],[.17,.54],[.12,.56],[.12,.68],[0,.68]],10,'cinza'),M(1.22,.02,.42+i*.5));
  // ---------- casa térrea, bonitinha
  onde(M(-1.75,.15,-1.7));predio(5.2,3.2,6,'casa','casaL');telhado(5.2,6,3.2,1.5,.5);empena(5.2,3.2,1.5,6,'casaL');
  poe(caixa(1.0,2.2,.1,[null,null,null,null,'porta',null],.01),M(-.1,1.12,.03));for(const x of [-.68,.48])poe(caixa(.14,2.34,.18,'branco'),M(x,1.17,.06));poe(caixa(1.34,.15,.2,'branco'),M(-.1,2.38,.07));poe(caixa(1.7,.14,.8,'cinza'),M(-.1,.04,.45));poe(torno([[0,-.05],[.05,0],[0,.05]],8,'amar'),M(.25,1.1,.12));
  janela(-1.75,1.75,0,1.25,1.15,{v:'vidroC',grade:1});janela(1.6,1.75,0,1.25,1.15,{grade:1});for(const x of [-1.75,1.6]){poe(caixa(1.4,.24,.3,'madeira'),M(x,.98,.24));for(let i=0;i<6;i++){poe(torno([[0,-.12],[.13,0],[0,.14]],7,'copa'),M(x-.55+i*.22,1.15,.25));poe(torno([[0,-.07],[.075,0],[0,.07]],6,i%2?'verm':'amar'),M(x-.55+i*.22,1.29,.3))}}
  poe(caixa(5.2,.03,2.5,'grama',.005,.6),M(0,.01,1.45));poe(caixa(1.2,.06,2.6,'laje',.01),M(-.1,.02,1.4));
  const mz=2.75;for(const [a,b] of [[-2.7,-.85],[.65,2.7]]){poe(caixa(b-a,.72,.18,'muro',.02,.7),M((a+b)/2,.36,mz));poe(caixa(b-a+.06,.09,.28,'branco'),M((a+b)/2,.76,mz))}for(const x of [-.85,.65]){poe(caixa(.3,1.15,.3,'muro'),M(x,.57,mz));poe(caixa(.42,.1,.42,'branco'),M(x,1.18,mz))}for(let i=0;i<7;i++)poe(caixa(.04,.92,.04,'grafite',.004),M(-.58+i*.16,.52,mz));for(const y of [.14,.9])poe(caixa(1.2,.05,.05,'grafite',.004),M(-.1,y,mz));
  for(const [x,z] of [[-2.1,1.0],[2.05,1.1]]){poe(torno([[0,-.45],[.45,-.3],[.55,.05],[.35,.4],[0,.5]],9,'copa2'),M(x,.42,z))}
  // ---------- pizzaria da esquina
  onde(M(4.35,.15,0));predio(5.6,6.2,6.4,'piz','pizL','laje');platibanda(5.6,6.4,.6,6.2,'creme');poe(caixa(5.76,.16,6.56,'creme'),M(0,3.28,-3.2));
  const loja=(w,p)=>{poe(caixa(w-1.7,1.75,.08,[null,null,null,null,'vitrine',null],.01),M(-.65,1.5,.03));poe(caixa(w-1.5,.14,.24,'branco'),M(-.65,.58,.08));for(const x of [-(w-1.7)/2-.65,(w-1.7)/2-.65,-.65])poe(caixa(.11,1.85,.15,'branco'),M(x,1.5,.06));if(p){poe(caixa(.95,2.25,.08,[null,null,null,null,'porta',null],.01),M(w/2-.85,1.13,.03));for(const s of [-.53,.53])poe(caixa(.11,2.35,.15,'branco'),M(w/2-.85+s,1.18,.05))}};
  loja(5.4,true);toldo(5.2,2.95,.02);poe(caixa(4.7,.86,.13,['verm','verm','verm','verm','sPiz','verm'],.02),M(0,3.92,.1));for(const x of [-1.75,0,1.75])janela(x,5.3,0,1.05,1.05,{mold:'creme',v:x?'vidro':'vidroC'});
  poe(caixa(.16,2.1,.62,['sV','sV','grafite','grafite','grafite','grafite'],.02),M(-2.55,4.95,.55));
  onde(M(4.35+2.8,.15,-3.2,0,PI/2,0));loja(5.2,false);toldo(5.0,2.95,.02);janela(-1.7,5.0,0,1.05,1.2,{mold:'creme'});janela(1.7,5.0,0,1.05,1.2,{mold:'creme',v:'vidroC'});arcond(0,4.6,0);
  onde(M(4.35,.15,0));caixaDagua(1.2,6.2,-4.4,.8);poe(caixa(1.1,.7,.9,['cinza','cinza','cinza','cinza','ar','cinza'],.03),M(-1.3,6.55,-3.6));poe(tubo(.2,1.3,10,'cinza'),M(-1.5,6.2,-5.3));poe(torno([[0,.25],[.34,0],[.34,-.05],[0,-.05]].reverse(),10,'grafite'),M(-1.5,7.6,-5.3));
  // mesinhas
  for(const x of [-1.8,-.1]){poe(tubo(.05,.75,6,'grafite'),M(x,0,1.75));poe(tubo(.42,.06,12,'verm'),M(x,.75,1.75));for(const s of [-1,1]){poe(caixa(.36,.05,.36,'branco',.01),M(x+s*.68,.45,1.75));poe(caixa(.05,.5,.36,'branco',.01),M(x+s*.86,.7,1.75));for(const [a,b] of [[-.14,-.14],[.14,-.14],[-.14,.14],[.14,.14]])poe(caixa(.04,.45,.04,'branco',.004),M(x+s*.68+a,.22,1.75+b))}}
  onde();
  // ---------- rua: postes, fios, semáforo, orelhão, árvores, cones, kombi
  const poste=(x,z)=>{poe(tubo(.17,7.6,9,'cinza',.12),M(x,.1,z));poe(caixa(1.9,.13,.13,'madeira'),M(x,7.1,z,0,PI/2,0));for(const s of [-.8,0,.8])poe(tubo(.05,.2,7,'branco'),M(x,7.17,z+s));poe(tubo(.24,.62,10,'cinza'),M(x+.34,5.9,z));poe(varre([V(x,6.4,z),V(x,6.75,z+.7),V(x,6.75,z+1.5)],.07,.07,'cinza',V(1,0,0)));poe(caixa(.3,.12,.62,'grafite'),M(x,6.72,z+1.7))};
  const ps=[-14,-4.75,1.35];ps.forEach(x=>poste(x,2.35));for(const [a,b] of [[0,1],[1,2]])for(const s of [-.8,0,.8]){const q=[];for(let i=0;i<=10;i++){const t=i/10;q.push(V(ps[a]+(ps[b]-ps[a])*t,7.37-2.2*t*(1-t),2.35+s))}poe(varre(q,.035,.035,'grafite'))}
  {const x=9.2,z=1.0;poe(tubo(.09,4.6,8,'grafite'),M(x,.12,z));poe(varre([V(x,4.55,z),V(x,4.7,z+3.1)],.09,.09,'grafite',V(1,0,0)));poe(caixa(.34,.98,.34,'grafite'),M(x,4.25,z+2.9));['luzV','luzA','luzG'].forEach((t,i)=>{poe(tubo(.1,.05,10,t),M(x-.17,4.55-i*.3,z+2.9,0,0,PI/2));poe(tubo(.1,.05,10,t),M(x+.17,4.55-i*.3,z+2.9,0,0,-PI/2))})}
  {const x=6.9,z=2.2;poe(tubo(.06,1.3,8,'grafite'),M(x+.3,.15,z-.3));poe(torno([[.3,1.15],[.52,1.35],[.62,1.75],[.5,2.15],[.22,2.38],[0,2.42]],12,'orelhao',{a0:PI*.9,a1:PI*2.1,dois:1}),M(x+.3,.05,z-.05,0,-.35,0));poe(caixa(.24,.36,.16,'cinza'),M(x+.3,1.6,z-.35))}
  arvore(-8.6,2.0,3.1,1.0);arvore(-3.55,2.15,2.8,.8);arvore(-12.6,10.2,2.7,.95,'copa2');arvore(12.6,10.2,3,1.05);arvore(8.7,-7.2,3,1);arvore(8.7,-3.6,2.8,.9);canteiro(-7.2,10.2,5.4);canteiro(-.6,10.2,5.2);canteiro(6.2,10.2,5.4);
  for(const [x,z] of [[13.4,3.4],[14.4,3.7],[15.4,3.4]]){poe(caixa(.42,.05,.42,'laranja',.01),M(x,.03,z));poe(torno([[.16,.05],[.11,.27],[.115,.27],[.08,.42],[.075,.42],[.03,.62],[0,.62]],10,'laranja'),M(x,0,z));poe(torno([[.125,.25],[.09,.4]],10,'branco'),M(x,0,z))}
  poe(tubo(.24,.8,10,'verdeLixo'),M(2.0,.15,2.5));
  {onde(M(-8.6,0,4.55));poe(caixa(4.3,1.62,1.75,['kF','kF','kT','pneu','kL','kR'],.2,.8),M(0,1.12,0));poe(caixa(3.7,.1,1.35,'kT',.05),M(0,1.96,0));for(const x of [-1.35,1.35])for(const s of [-1,1]){poe(tubo(.36,.24,14,'pneu'),M(x,.37,s*.82-(s>0?.12:-.12)*1,PI/2,0,0).multiply(M(0,-.12,0)));poe(tubo(.19,.04,12,'branco'),M(x,.37,s*.87,s*PI/2,0,0))}onde()}
  const r=fecha();return {...r,tela,usado:usado()};
}
