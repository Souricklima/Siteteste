// A primeira casa, agora reta: nada curvo, só linha reta e corte na diagonal. Medidas em metros.
import * as P from '../casa/pintura.js'; import {V,M,azu,poe,onde,caixa,varre,torno,agua,quad,fecha,tela,usado,U} from '../rua/pecas.js';
const {R}=P,{sin,cos,PI,hypot}=Math;
const TEAL='#3fae9f',TEALE='#1f7f80',CREME='#f3ddb0',VERM='#ee4b38',OCRE='#eab765';
function pinta(){P.semeia(11);P.limpa(1);
  const k=300,W=5.8,H=2.95;azu('frente',W*k,H*k,(c,w,h)=>P.parede(c,w,h,TEAL,TEALE,{jan:[[-1.55,1.62,1.5,1.2],[2.0,1.75,.8,.9]].map(([x,y,a,b])=>[(x+W/2)*k,(H-y)*k,a*k,b*k])}));
  azu('lado',1260,885,(c,w,h)=>P.parede(c,w,h,TEAL,TEALE));azu('oitao',900,420,(c,w,h)=>P.parede(c,w,h,TEAL));azu('puxa',660,700,(c,w,h)=>P.parede(c,w,h,OCRE,'#c98a45'));azu('puxaL',800,700,(c,w,h)=>P.parede(c,w,h,OCRE,'#c98a45'));
  ['#e06f3c','#d8602f','#e87d46'].forEach((x,i)=>azu('telha'+i,190,260,(c,w,h)=>P.telha(c,w,h,x)));azu('labio',120,40,(c,w,h)=>P.base(c,w,h,'#7a2d2a',{n:3}));
  azu('porta',420,840,(c,w,h)=>P.porta(c,w,h,VERM));azu('vidro',620,500,P.vidro);azu('vidrinho',340,380,P.vidro);
  ['#8a4b34','#6d3830','#9c5a3a'].forEach((x,i)=>azu('mad'+i,620,130,(c,w,h)=>P.madeira(c,w,h,x)));azu('forro',900,300,(c,w,h)=>P.madeira(c,w,h,'#7a4436'));
  [CREME,'#ead0a2'].forEach((x,i)=>azu('creme'+i,560,110,(c,w,h)=>{P.base(c,w,h,x,{pe:.3,n:6,tr:14});P.lasca(c,w*.2,h*.4,w*.3,0,6,.8);P.borda(c,w,h,.8,5)}));
  azu('venez',260,420,(c,w,h)=>{P.base(c,w,h,'#e9a13c',{n:6,tr:10});for(let i=1;i<9;i++){const y=h*(.06+i*.095);P.risco(c,w*.12,y,w*.76,0,8,'rgba(58,16,40,.55)');P.risco(c,w*.12,y+9,w*.76,0,4,'rgba(255,228,176,.7)')}P.borda(c,w,h,.7,8)});
  azu('muro',1200,220,(c,w,h)=>P.parede(c,w,h,OCRE,'#c98a45',{esc:.8}));azu('pilar',210,420,(c,w,h)=>P.parede(c,w,h,TEAL,TEALE,{esc:.8}));
  azu('caixa',600,300,(c,w,h)=>{P.base(c,w,h,'#3f78d0',{topo:.2,pe:.4,n:10});for(let i=0;i<8;i++)P.lasca(c,w*i/8,h*R(.2,.8),h*.4,-1.4,7,.5)});azu('prato',300,300,(c,w,h)=>{P.base(c,w,h,'#f4e6d2',{topo:0,pe:.4,n:8});for(let i=0;i<8;i++)P.risco(c,w*i/8,0,h,1.57,4,'rgba(80,30,60,.35)')});
  azu('ferro',300,50,(c,w,h)=>{P.base(c,w,h,'#4b2b45',{n:4,tr:10});P.borda(c,w,h,.55,6)});azu('cinza',560,220,(c,w,h)=>{P.base(c,w,h,'#bda9a0',{n:8});P.borda(c,w,h,.6,6)});azu('poste',160,900,(c,w,h)=>P.base(c,w,h,'#b3a09a',{n:10,dir:1.57}));
  azu('cobo',330,330,P.cobogo);azu('vaso',260,160,(c,w,h)=>{P.base(c,w,h,'#cf5a35',{pe:.4,n:6});P.lasca(c,w*.2,h*.7,h*.5,-1.4,7,.7);P.borda(c,w,h,.7,6)});['#5e9a3c','#3f7d42','#86b548'].forEach((x,i)=>azu('folha'+i,300,120,(c,w,h)=>P.folha(c,w,h,x)));azu('flor',60,60,(c,w,h)=>P.base(c,w,h,VERM,{n:3,tr:0}));
  azu('chao',1000,300,(c,w,h)=>P.piso(c,w,h,'#d9c6b2',[.2,.4,.6,.8]));azu('laje',420,420,(c,w,h)=>{P.base(c,w,h,'#d9c6b2',{n:10,topo:0,pe:.1});P.borda(c,w,h,.6,8)});azu('grama',900,600,(c,w,h)=>{P.base(c,w,h,'#8cb552',{topo:0,pe:0,n:20,tr:0});for(let i=0;i<150;i++)P.risco(c,R(0,w),R(0,h),R(16,40),-1.57+R(-.4,.4),4,i%2?'rgba(214,220,112,.5)':'rgba(50,64,54,.35)')});
  azu('asfalto',1300,330,(c,w,h)=>{P.base(c,w,h,'#85808c',{topo:0,pe:0,n:22,tr:30})});azu('faixa',300,50,(c,w,h)=>P.base(c,w,h,'#f6ead2',{topo:0,pe:.1,n:4}));azu('terra',900,120,(c,w,h)=>{P.base(c,w,h,'#7d4a44',{topo:.1,pe:.5,n:10});P.borda(c,w,h,.5,6)});
}
// polígono convexo com espessura: é daqui que saem os cortes na diagonal
function prisma(q,d,t,tl=t){const g={p:[],u:[],i:[]},n=q.length,xs=q.map(a=>a[0]),ys=q.map(a=>a[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0,h=Math.max(...ys)-y0;
  for(const s of [1,-1]){const o=g.p.length;for(const [x,y] of q){g.p.push(V(x,y,s*d/2));g.u.push(U(t,(x-x0)/w,(y-y0)/h))}for(let i=1;i<n-1;i++)s>0?g.i.push(o,o+i,o+i+1):g.i.push(o,o+i+1,o+i)}
  for(let i=0;i<n;i++){const a=q[i],b=q[(i+1)%n],o=g.p.length;g.p.push(V(a[0],a[1],d/2),V(a[0],a[1],-d/2),V(b[0],b[1],-d/2),V(b[0],b[1],d/2));g.u.push(U(tl,0,.05),U(tl,0,.95),U(tl,1,.95),U(tl,1,.05));g.i.push(o,o+1,o+2,o,o+2,o+3)}return g}
const barra=(a,b,l,t,cima)=>poe(varre([a,b],l,l,t,cima||(Math.abs(b.y-a.y)>hypot(b.x-a.x,b.z-a.z)?V(0,0,1):V(0,1,0))));
function folha(b,m,p,w,t){const s=p.clone().sub(b).cross(V(0,1,0));if(s.length()<.01)s.set(1,0,0);s.normalize().multiplyScalar(w/2);const e=m.clone().add(s).add(V(0,-w*.22,0)),d=m.clone().sub(s).add(V(0,-w*.22,0));const k=V(0,-.012,0),v=[b,e,m,d,p],g={p:[...v,...v.map(q=>q.clone().add(k))],u:[],i:[0,1,2,0,2,3,1,4,2,2,4,3,5,7,6,5,8,7,6,7,9,7,8,9]};const u=[U(t,.05,.5),U(t,.5,.96),U(t,.5,.55),U(t,.5,.04),U(t,.96,.5)];g.u=[...u,...u];poe(g)}
const tufo=(x,y,z,n,L,w,ab=1,t0=0)=>{for(let i=0;i<n;i++){const a=t0+i/n*2*PI+R(-.25,.25),l=L*R(.8,1.15),X=cos(a)*l*ab,Z=sin(a)*l*ab;folha(V(x,y,z),V(x+X*.5,y+l*.72,z+Z*.5),V(x+X,y+l*(ab>.8?.45:.95),z+Z),w,'folha'+(i%3))}};
export function monta(){pinta();P.semeia(23);const y0=.18;
  // ---------- corpo da casa
  const W=5.8,H=2.95,D=4.4,A=1.32,B=.5,f=A*B/(D/2);onde(M(0,y0,0));
  poe(caixa(W,H,D,['lado','lado',null,null,'frente','lado'],.04,.6),M(0,H/2,-D/2));poe(caixa(W+.14,.26,D+.14,'cinza',.04),M(0,.05,-D/2));
  for(const s of [1,-1])poe(prisma([[-D/2,0],[D/2,0],[0,A]],.1,'oitao'),M(s*(W/2-.05),H,-D/2,0,s*PI/2,0));
  // telhado: duas águas lisas, telha pequena
  const L=W+.9;for(const s of [1,-1]){const o=V(-s*L/2,H-f+.1,s>0?B:-D-B),X=V(s*L,0,0),S=V(0,A+f,-s*(D/2+B));poe(agua(o,X,S,'telha',{lc:.36,lr:.5}));const q=V(0,-.07,0),a=o.clone().add(q),b=a.clone().add(X),e=b.clone().add(S),g=a.clone().add(S);poe(quad(a,b,e,g,'labio'));const j=V(0,-.05,0);poe(quad(b.clone().add(j),a.clone().add(j),g.clone().add(j),e.clone().add(j),'forro',4,2));
    poe(caixa(L,.17,.08,'mad1',.02),M(0,H-f-.02,s>0?B+.01:-D-B-.01));for(const x of [-1,1])poe(varre([V(x*(L/2+.01),H-f-.02,s>0?B+.05:-D-B-.05),V(x*(L/2+.01),H+A+.05,-D/2)],.09,.24,'mad0'));
    if(s>0)for(let i=0;i<13;i++){const x=-L/2+.25+i*(L-.5)/12;if(Math.abs(x-.55)>1.1)poe(prisma([[0,0],[.42,0],[.42,.1],[0,.2]].map(([a,b])=>[a,b]),.1,'mad2'),M(x,H-f-.2+.02,.03,0,-PI/2,0))}}
  poe(agua(V(-L/2-.03,H+A+.15,-D/2-.2),V(0,0,.4),V(L+.06,0,0),'telha',{lc:.4,lr:.46}));
  poe(caixa(L-.1,.26,.24,'labio',.02),M(0,H+A+.1,-D/2));
  // janelas: moldura reta e verga cortada na diagonal
  const jan=(x,y,w,h,t)=>{poe(caixa(w,h,.06,[null,null,null,null,t,null],.01),M(x,y,.01));for(const s of [-1,1])poe(caixa(.13,h+.06,.16,'creme0',.025),M(x+s*(w/2+.04),y,.05));poe(caixa(w+.4,.13,.24,'creme1',.03),M(x,y-h/2-.06,.09));
    poe(prisma([[-w/2-.12,0],[w/2+.12,0],[w/2+.26,.24],[-w/2-.26,.24]],.22,'mad0'),M(x,y+h/2+.01,.09))};
  jan(-1.55,1.62,1.45,1.15,'vidro');for(let i=0;i<=6;i++){const x=-1.55-.66+i*.22;barra(V(x,1.06,.16),V(x,2.18,.16),.032,'ferro')}for(const y of [1.28,1.62,1.96])barra(V(-2.27,y,.16),V(-.83,y,.16),.036,'ferro');
  jan(2.0,1.75,.72,.9,'vidrinho');barra(V(2.0,1.32,.07),V(2.0,2.18,.07),.05,'creme0');barra(V(1.66,1.78,.07),V(2.34,1.78,.07),.05,'creme0');for(const s of [-1,1])poe(caixa(.4,1.0,.06,['mad2','mad2','mad2','mad2','venez','mad2'],.012),M(2.0+s*.63,1.75,.09,0,s*-.22,0));
  poe(prisma([[-.74,0],[.74,0],[.82,.22],[-.82,.22]],.26,'mad2'),M(-1.55,.7,.2));for(let i=0;i<7;i++){tufo(-2.18+i*.21,.9,.22,5,.22,.09,.8,i);if(i%2===0)poe(torno([[0,-.05],[.06,0],[0,.06]],5,'flor'),M(-2.18+i*.21,1.13,.27,0,i,0));else poe(torno([[0,-.05],[.05,0],[0,.05]],5,'creme0'),M(-2.18+i*.21,1.08,.29,0,i,0))}
  // porta com telhadinho de duas águas e mão-francesa
  {const x=.55;poe(caixa(.95,2.05,.08,[null,null,null,null,'porta',null],.01),M(x,1.05,.03));for(const s of [-1,1])poe(caixa(.14,2.16,.2,'creme0',.03),M(x+s*.54,1.08,.07));poe(caixa(1.3,.16,.22,'creme1',.03),M(x,2.17,.08));poe(torno([[0,-.045],[.045,0],[0,.045]],6,'creme0'),M(x+.34,1.02,.11,PI/2,0,0));
    const hw=.92,r=.62,y=2.36,z=.78,b=-.35;for(const s of [1,-1]){const o=V(x+s*hw,y,s>0?z:b),X=V(0,0,s>0?b-z:z-b),S=V(-s*hw,r,0);poe(agua(o,X,S,'telha',{lc:.33,lr:.4}));const q=V(0,-.07,0),a=o.clone().add(q),e=a.clone().add(X);poe(quad(a,e,e.clone().add(S),a.clone().add(S),'labio'));poe(quad(e.clone().add(q),a.clone().add(q),a.clone().add(S).add(q),e.clone().add(S).add(q),'forro'));poe(varre([V(x+s*(hw+.03),y-.09,z+.02),V(x,y+r-.03,z+.02)],.08,.17,'creme0'));
      barra(V(x+s*.68,1.72,.02),V(x+s*.68,2.3,.54),.1,'mad0',V(1,0,0));poe(caixa(.11,.11,.72,'mad1',.015),M(x+s*.68,2.32,.36));poe(caixa(.13,.8,.1,'mad1',.015),M(x+s*.68,1.98,.04))}
    poe(prisma([[-.74,0],[.74,0],[0,.48]],.06,'creme1'),M(x,y-.02,.63));poe(prisma([[-.13,.13],[0,.0],[.13,.13],[0,.26]],.05,'mad0'),M(x,y+.05,.67));poe(caixa(1.62,.1,.1,'mad1',.015),M(x,y-.06,.65));poe(agua(V(x-.17,y+r+.0,b),V(.34,0,0),V(0,0,-1),'telha',{lc:.34,lr:.4}));
    for(let i=0;i<3;i++){const g=agua(V(x+.17,y+r+.01,z+.05-i*.44+0),V(-.34,0,0),V(0,0,-.44),'telha',{lc:.34,lr:.44});for(let k=0;k<g.i.length;k+=3)[g.i[k+1],g.i[k+2]]=[g.i[k+2],g.i[k+1]];const e=y+r+.01;g.p.forEach(v=>{v.y=2*e-v.y});poe(g)}
    poe(caixa(1.7,.16,.95,'laje',.03),M(x,-.02,.5));poe(caixa(.15,.24,.13,'creme0',.03),M(x+.95,1.75,.09))}
  // puxadinho, laje e caixa-d'água
  onde(M(-3.95,y0,-.75));{const w=2.1,h=2.45,d=3.1;poe(caixa(w,h,d,['puxaL','puxaL',null,null,'puxa','puxaL'],.04,.6),M(0,h/2,-d/2));poe(caixa(w+.1,.24,d+.1,'cinza',.04),M(0,.05,-d/2));poe(caixa(w+.3,.2,d+.3,'creme1',.04),M(0,h+.06,-d/2));
    poe(caixa(.9,.9,.1,[null,null,null,null,'cobo',null],.01),M(-.1,1.5,.01));for(const s of [-1,1])poe(caixa(.1,1.1,.14,'creme0',.02),M(-.1+s*.5,1.5,.04));for(const s of [-1,1])poe(caixa(1.14,.1,.16,'creme1',.02),M(-.1,1.5+s*.5,.05));
    for(const x of [-.4,.4])for(const z of [-1.9,-1.1])poe(caixa(.16,.3,.16,'cinza',.02),M(x,h+.3,z));poe(caixa(1.15,.1,1.15,'mad1',.02),M(0,h+.48,-1.5));poe(torno([[0,0],[.45,0],[.55,.7],[.6,.72],[.6,.82],[.3,.96],[0,.97]],8,'caixa'),M(0,h+.53,-1.5,0,.39,0));}
  onde();barra(V(-2.95,.2,-.62),V(-2.95,2.6,-.62),.08,'creme0');
  // parabólica de oito lados na lateral
  {const m=M(W/2+.62,2.55,-.7,1.05,.5,-.5);barra(V(W/2,2.3,-.75),V(W/2+.5,2.45,-.72),.07,'ferro');poe(torno([[0,0],[.3,.06],[.52,.2],[.56,.2],[.32,.0],[0,-.06]].reverse(),8,'prato'),m);const a=q=>V(...q).applyMatrix4(m);for(const [x,z] of [[.5,0],[-.25,.43],[-.25,-.43]])barra(a([x,.19,z]),a([0,.58,0]),.025,'ferro');poe(torno([[0,-.07],[.06,0],[0,.08]],6,'flor'),m.clone().multiply(M(0,.58,0)))}
  // ---------- terreno e rua
  const X0=-6.2,X1=5.4,w=X1-X0,cx=(X0+X1)/2;poe(caixa(w,.5,8.9,['terra','terra','grama',null,'terra','terra'],.05,.35),M(cx,-.1,-2.15));
  for(let i=0;i<8;i++)poe(caixa(w/8-.025,.2,1.75,['cinza','cinza','laje',null,'laje',null],.03),M(X0+(i+.5)*w/8,.06,3.18));poe(caixa(w,.2,.22,'creme1',.04),M(cx,.05,4.16));
  poe(caixa(w,.4,3.6,['terra','terra','asfalto',null,'terra',null],.04,2),M(cx,-.2,6.05));for(let i=0;i<3;i++)poe(quad(V(X0+1+i*3.9,.006,6.5),V(X0+3.1+i*3.9,.006,6.5),V(X0+3.1+i*3.9,.006,6.33),V(X0+1+i*3.9,.006,6.33),'faixa'));
  for(let i=0;i<2;i++)poe(caixa(1.25,.1,.6,'laje',.03),M(.55,.13,1.28+i*.68));
  // muro baixo, pilares e portão com trava na diagonal
  const muro=(a,b)=>{poe(caixa(b-a,.62,.2,'muro',.02,.8),M((a+b)/2,.46,2.2));poe(caixa(b-a,.1,.32,'creme1',.025),M((a+b)/2,.81,2.2))};muro(X0+.1,-.3);muro(1.4,X1-.1);
  for(const x of [-.36,1.46]){poe(caixa(.32,1.0,.34,'pilar',.025),M(x,.62,2.2));poe(caixa(.44,.1,.46,'creme0',.025),M(x,1.16,2.2));poe(prisma([[-.18,0],[.18,0],[0,.16]],.36,'creme1'),M(x,1.21,2.2))}
  {const m=M(-.2,.2,2.24,0,1.15,0),a=(x,y)=>V(x,y,0).applyMatrix4(m);for(let i=0;i<6;i++)barra(a(.05+i*.27,.02),a(.05+i*.27,.8),.035,'ferro');for(const y of [.12,.72])barra(a(0,y),a(1.45,y),.045,'ferro');barra(a(.05,.12),a(1.4,.72),.04,'ferro')}
  // plantas de folha facetada
  const vaso=(x,z,r)=>{poe(torno([[0,0],[r*.7,0],[r,r*1.1],[r*1.14,r*1.1],[r*1.14,r*1.35],[0,r*1.35]],6,'vaso'),M(x,.16,z,0,R(0,1),0))};
  vaso(1.75,.55,.2);tufo(1.75,.42,.55,8,.6,.15,.75);vaso(-.45,.5,.16);tufo(-.45,.36,.5,7,.38,.12,.9);tufo(-3.4,.15,1.5,9,.5,.15,.9);tufo(3.3,.15,1.4,9,.55,.15,.9);tufo(4.5,.15,1.2,8,.42,.13,1);
  {const x=-5.3,z=1.0;poe(varre([V(x,.1,z),V(x+.05,1.5,z)],.2,.2,'folha1',V(0,0,1)));for(let i=0;i<8;i++){const a=i*.8+.3,l=R(.95,1.3),X=cos(a)*l,Z=sin(a)*l;folha(V(x+.05,1.45,z),V(x+.05+X*.55,2.0+(i%2)*.25,z+Z*.55),V(x+.05+X,1.5+(i%2)*.4,z+Z),.36,'folha'+(i%3))}}
  for(let i=0;i<16;i++)tufo(i%2?R(3.4,5.2):R(-6,-4.9),.15,R(-6,1.6),4,.2,.05,.5);
  // poste
  {const x=-4.6,z=3.72,h=6.4;poe(varre([V(x,.1,z),V(x,h*.5,z),V(x,h,z)],.24,.24,'poste',V(0,0,1)));poe(caixa(1.5,.13,.13,'mad0',.02),M(x,h-.4,z+.02));for(const s of [-1,1])barra(V(x,h-1.0,z+.1),V(x+s*.5,h-.42,z+.1),.05,'ferro');poe(caixa(.36,.55,.34,'cinza',.05),M(x+.3,h-1.5,z));
    for(const s of [-.65,0,.65]){poe(torno([[0,0],[.05,0],[.04,.14],[0,.16]],6,'creme0'),M(x+s,h-.34,z));const a=V(x+s,h-.2,z);for(const b of [V(X0-.0,h-.45,z-.1)]){barra(a,b,.03,'ferro')}}
    const a=V(x+.65,h-.2,z),b=V(-2.6,2.62,.6),m=a.clone().lerp(b,.5).add(V(0,-.35,0));barra(a,m,.03,'ferro');barra(m,b,.03,'ferro')}
  return {...fecha(1.3,40),tela,usado:usado()};
}
