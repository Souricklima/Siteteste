// Modela a casa: poucas faces, topo largo, base estreita, telhado com jeito de topete.
import * as T from 'three'; import {MeshBVH} from 'three-mesh-bvh'; import * as P from './pintura.js';
const {R}=P, V=(x,y,z)=>new T.Vector3(x,y,z), {min,max,sin,cos,PI,abs}=Math, lim=(x,a,b)=>min(b,max(a,x));
const AT=4096, tela=document.createElement('canvas'); tela.width=tela.height=AT; const c=tela.getContext('2d'); const ret={}; let px=12,py=12,lin=0;
function azu(nome,w,h,f){ if(px+w+24>AT){px=12;py+=lin+24;lin=0} if(py+h>AT)throw Error('atlas cheio '+nome);
  c.save();c.translate(px,py);c.beginPath();c.rect(-9,-9,w+18,h+18);c.clip();f(c,w,h);c.restore(); ret[nome]=[px/AT,1-(py+h)/AT,w/AT,h/AT];px+=w+24;lin=max(lin,h)}
const TEAL='#3fae9f',TEALE='#1f7f80',CREME='#f3ddb0',VERM='#ee4b38',MAD='#8a4b34',TERRA='#e06f3c';
function pintaTudo(){ P.semeia(11);
  const W=5.2,H=3.5,k=310, jan=(l)=>l.map(([x,y,w,h])=>[(x+W/2)*k,(H-y)*k,w*k,h*k]);
  azu('frente',1612,1085,(c,w,h)=>P.parede(c,w,h,TEAL,TEALE,{jan:jan([[-1.35,1.9,1.55,1.25],[1.95,2.05,.72,.8]]),falhas:[[.93,.8,.065,.13],[.045,.36,.05,.12]],rachas:[[.44,.16,.34,1.4],[.78,.5,.2,2]],esc:1.15}));
  azu('lado',1300,1085,(c,w,h)=>P.parede(c,w,h,TEAL,TEALE,{falhas:[[.72,.55,.13,.17]],rachas:[[.3,.14,.4,1.3]],esc:1.15}));
  azu('puxa',760,840,(c,w,h)=>{P.parede(c,w,h,'#eab765',null,{falhas:[[.25,.86,.42,.2],[.93,.25,.14,.2]],rachas:[[.6,.15,.3,1.8]],esc:1.1})});
  azu('puxalado',900,840,(c,w,h)=>P.parede(c,w,h,'#eab765',null,{falhas:[[.5,.6,.34,.3]],rachas:[],esc:1.1}));
  [TERRA,'#d8602f','#ea8148','#c9562f','#e27a50'].forEach((x,i)=>azu('telha'+i,230,360,(c,w,h)=>P.telha(c,w,h,x)));
  azu('telhaV',230,360,(c,w,h)=>P.telha(c,w,h,'#4f86c6'));
  azu('labio',230,60,(c,w,h)=>{P.base(c,w,h,'#7a2d2a',{n:4});P.borda(c,w,h,.6,5)});
  azu('porta',420,840,(c,w,h)=>P.porta(c,w,h,VERM)); azu('vidro',620,520,P.vidro); azu('vidrinho',320,360,P.vidro);
  [MAD,'#6d3830','#9c5a3a'].forEach((x,i)=>azu('mad'+i,620,130,(c,w,h)=>P.madeira(c,w,h,x)));
  [CREME,'#ead0a2'].forEach((x,i)=>azu('creme'+i,560,110,(c,w,h)=>{P.base(c,w,h,x,{pe:.3,n:6,tr:14});P.lasca(c,w*.2,h*.4,w*.3,0,6,.8);P.racha(c,w*.7,0,h*.8,1.4,2.5,0);P.borda(c,w,h,.8,5)}));
  azu('muro',1300,230,(c,w,h)=>{P.parede(c,w,h,'#eab765',null,{falhas:[[.2,.62,.09,.3],[.83,.4,.06,.26]],rachas:[[.5,.1,.8,1.4]],esc:.8})});
  azu('pilar',210,520,(c,w,h)=>{P.parede(c,w,h,TEAL,TEALE,{falhas:[[.7,.7,.26,.1]],rachas:[[.35,.15,.3,1.4]],esc:.8})});
  azu('caixa',760,340,(c,w,h)=>{P.base(c,w,h,'#3f78d0',{topo:.2,pe:.4,n:10});for(const y of [.3,.62]){P.risco(c,-5,h*y,w+10,0,7,'rgba(40,14,60,.55)');P.risco(c,0,h*y+9,w,0,4,'rgba(220,235,255,.6)')}for(let i=0;i<9;i++)P.lasca(c,w*i/9,h*R(.1,.8),h*.35,-1.4,7,.45)});
  azu('prato',360,360,(c,w,h)=>{P.base(c,w,h,'#f4e6d2',{topo:0,pe:.45,n:8});for(let i=0;i<8;i++)P.risco(c,w*i/8,0,h,1.57,4,'rgba(80,30,60,.4)');P.risco(c,0,h*.5,w,0,4,'rgba(80,30,60,.4)');for(let i=0;i<7;i++)P.lasca(c,w*i/7,h*.3,h*.4,1.5,7,.8)});
  azu('ferro',300,50,(c,w,h)=>{P.base(c,w,h,'#4b2b45',{n:4,tr:10});P.borda(c,w,h,.55,6)});
  azu('cinza',560,220,(c,w,h)=>{P.base(c,w,h,'#b59c92',{n:8});P.racha(c,w*.3,h*.1,h*.9,1,3);P.borda(c,w,h,.6,6)});
  azu('cobo',330,330,P.cobogo); azu('vaso',260,160,(c,w,h)=>{P.base(c,w,h,'#cf5a35',{pe:.4,n:6});P.lasca(c,w*.2,h*.7,h*.5,-1.4,7,.7);P.borda(c,w,h,.7,6)});
  ['#5e9a3c','#3f7d42','#86b548'].forEach((x,i)=>azu('folha'+i,300,120,(c,w,h)=>P.folha(c,w,h,x)));
  azu('chao',900,700,(c,w,h)=>P.piso(c,w,h,'#d3ab84',[.19,.4,.6,.81])); azu('grama',700,600,(c,w,h)=>{P.base(c,w,h,'#8ba04a',{topo:0,pe:0,n:20,tr:0});for(let i=0;i<130;i++)P.risco(c,R(0,w),R(0,h),R(16,44),-1.57+R(-.5,.5),4,i%2?'rgba(210,210,110,.5)':'rgba(56,50,50,.4)')});
  azu('terra',900,120,(c,w,h)=>{P.base(c,w,h,'#7d4238',{topo:.1,pe:.5,n:10});for(let i=0;i<12;i++)P.mancha(c,R(0,w),R(20,h),R(14,34),R(8,16),i%2?'#a8624a':'#5c2a34',6);P.borda(c,w,h,.5,6)});
  azu('preto',60,30,(c,w,h)=>{c.fillStyle='#34182c';c.fillRect(-9,-9,w+18,h+18)}); azu('tenis2',160,120,(c,w,h)=>{P.base(c,w,h,'#ff7a4a',{n:5,tr:6,pe:.2});P.lasca(c,w*.2,h*.3,w*.5,.1,8,.8);P.borda(c,w,h,.7,5)}); azu('tenis',160,90,(c,w,h)=>{P.base(c,w,h,VERM,{n:4});c.fillStyle='#fff0d4';c.fillRect(-9,h*.66,w+18,h)});
}
// ---------- peças
const pos=[],nor=[],uv=[],idx=[]; let W0=true;
function torce(p){ if(!W0)return p; const t=lim(p.y/3.1,0,1), k=.83+.25*t*(2-t)*.99, x=p.x-.1; p.x=.1+x*k-.05*p.y+.012*p.y*p.y; p.z*=.9+.13*t; return p }
function poe(g,m,pre){ const b=pos.length/3, ps=g.p.map(q=>{let v=q.clone();if(m)v.applyMatrix4(m);if(pre)v=pre(v)||v;return torce(v)});
  const mapa={},ch=ps.map(q=>`${Math.round(q.x*500)},${Math.round(q.y*500)},${Math.round(q.z*500)}`); const e=V(0,0,0),f=V(0,0,0);
  for(let i=0;i<g.i.length;i+=3){const [a,b2,d]=[g.i[i],g.i[i+1],g.i[i+2]];e.subVectors(ps[b2],ps[a]);f.subVectors(ps[d],ps[a]);const n=e.clone().cross(f);for(const j of [a,b2,d])(mapa[ch[j]]??=V(0,0,0)).add(n)}
  ps.forEach((q,i)=>{const n=(mapa[ch[i]]||V(0,1,0)).clone().normalize();pos.push(q.x,q.y,q.z);nor.push(n.x,n.y,n.z);uv.push(...g.u[i])});g.i.forEach(i=>idx.push(b+i)) }
const M=(x,y,z,rx=0,ry=0,rz=0,s=1)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V(s,s,s));
const U=(t,a,b)=>{const r=ret[t];if(!r)throw Error(t);return [r[0]+lim(a,0,1)*r[2],r[1]+lim(b,0,1)*r[3]]};
function caixa(w,h,d,t,b=.05,seg=.45){ const g={p:[],u:[],i:[]},D=[w,h,d],ty=typeof t==='string'?[t,t,t,t,t,t]:t; b=min(b,min(w,h,d)*.45);
  const lst=L=>{const a=[-L/2,-L/2+b],n=max(1,Math.round((L-2*b)/seg));for(let i=1;i<n;i++)a.push(-L/2+b+(L-2*b)*i/n);a.push(L/2-b,L/2);return a};
  [[2,-1,1,1,0,1],[2,1,1,1,0,-1],[0,1,2,-1,1,1],[0,1,2,1,1,-1],[0,1,1,1,2,1],[0,-1,1,1,2,-1]].forEach(([ua,us,va,vs,na,ns],f)=>{
    const A=lst(D[ua]),B=lst(D[va]),o=g.p.length; for(const v of B)for(const u of A){const q=[0,0,0];q[ua]=u*us;q[va]=v*vs;q[na]=D[na]/2*ns;const n=q.map((x,i)=>lim(x,-D[i]/2+b,D[i]/2-b)),r=q.map((x,i)=>x-n[i]),l=Math.hypot(...r);
      g.p.push(V(...q.map((_,i)=>n[i]+r[i]/l*b*(r.filter(x=>x).length>1?1:1))));g.u.push(U(ty[f],u/D[ua]+.5,v/D[va]+.5))}
    const nA=A.length;for(let j=0;j<B.length-1;j++)for(let i=0;i<nA-1;i++){const a=o+j*nA+i;g.i.push(a,a+1,a+nA+1,a,a+nA+1,a+nA)}});
  return g }
function varre(pts,w,h,t,{esc=()=>1,cima=V(0,1,0),ponta=true,rep=1}={}){ // viga que segue uma curva
  const g={p:[],u:[],i:[]},n=pts.length,b=.22,S=[[-.5,-.5+b],[-.5,.5-b],[-.5+b,.5],[.5-b,.5],[.5,.5-b],[.5,-.5+b],[.5-b,-.5],[-.5+b,-.5]];
  const an=pts.map((p,i)=>{const t=pts[min(n-1,i+1)].clone().sub(pts[max(0,i-1)]).normalize(),s=t.clone().cross(cima).normalize(),u=s.clone().cross(t),e=esc(i/(n-1)),[ex,ey]=e.length?e:[e,e];return S.map(([a,c])=>p.clone().addScaledVector(s,a*w*ex).addScaledVector(u,c*h*ey))});
  for(let k=0;k<8;k++){const o=g.p.length,l=(k+1)%8,largo=k%2===0;an.forEach((r,i)=>{const x=(i/(n-1)*rep)%1.0001;g.p.push(r[k],r[l]);g.u.push(U(t,x,largo?.08:.93),U(t,x,largo?.92:.99))});for(let i=0;i<n-1;i++){const a=o+i*2;g.i.push(a,a+1,a+3,a,a+3,a+2)}}
  if(ponta)[[0,1],[n-1,-1]].forEach(([q,s])=>{const o=g.p.length,m=V(0,0,0);an[q].forEach(v=>m.addScaledVector(v,1/8));g.p.push(m);g.u.push(U(t,.5,.5));an[q].forEach((v,k)=>{g.p.push(v);g.u.push(U(t,.5+S[k][0]*.4,.5+S[k][1]))});for(let k=0;k<8;k++){const a=o+1+k,b=o+1+(k+1)%8;s>0?g.i.push(o,b,a):g.i.push(o,a,b)}});
  return g }
function torno(pf,n,t,rep=1){const g={p:[],u:[],i:[]},m=pf.length;for(let j=0;j<m;j++)for(let i=0;i<=n;i++){const a=i/n*2*PI;g.p.push(V(cos(a)*pf[j][0],pf[j][1],sin(a)*pf[j][0]));g.u.push(U(t,(i/n*rep)%1.0001,j/(m-1)))}for(let j=0;j<m-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;g.i.push(a,a+n+1,a+n+2,a,a+n+2,a+1)}return g}
function telha(L,wb,wt,al,t){const g={p:[],u:[],i:[]},K=6,N=3,pt=(k,z,e=1)=>{const a=PI*(1-k/K),w=(wt+(wb-wt)*z)/2;return V(cos(a)*w*e,sin(a)*al*e*(1+.12*z)+.05*z*z,(z-.5)*L)};
  const grade=(f,nm,flip,A,B)=>{const o=g.p.length;for(let j=0;j<=B;j++)for(let k=0;k<=A;k++){const [p,u,v]=f(k,j);g.p.push(p);g.u.push(U(nm,u,v))}for(let j=0;j<B;j++)for(let k=0;k<A;k++){const a=o+j*(A+1)+k,q=[a,a+A+1,a+A+2,a,a+A+2,a+1];if(flip)q.reverse();g.i.push(...q)}};
  grade((k,j)=>[pt(k,j/N),k/K,1-j/N],t,false,K,N);grade((k,j)=>[pt(k,1,j?.7:1),k/K,1-j],'labio',false,K,1);grade((k,j)=>[pt(k,j/N,.7),k/K,.2],'labio',true,K,N);return g}
// ---------- a casa
export function monta(){ pintaTudo(); P.semeia(23);
  const y0=.22, F=2.1;
  poe(caixa(5.2,3.55,4.2,['lado','lado','cinza','cinza','frente','lado'],.09,.3),M(0,1.775+y0-.05,0));
  // telhado: côncavo como chapéu, com a cumeeira subindo de um lado feito topete
  const A=2.86, teto=(u,s,l)=>V(u*3.08*(1-.1*s)+.55*max(0,u)*s*s, y0+3.2+2.05*Math.pow(s,1.25)+.2*u*u+(.95*Math.pow(max(0,u),2.2)-.12*sin((u+1)*PI*.5))*s, l*A*(1-s));
  const base=(u,s,l)=>{const p=teto(u,s,l),du=teto(u+.02,s,l).sub(p),ds=teto(u,max(0,s-.02),l).sub(p),X=du.normalize(),Z=ds.normalize();if(l<0)X.negate();const Y=Z.clone().cross(X).normalize();X.crossVectors(Y,Z);return new T.Matrix4().makeBasis(X,Y,Z).setPosition(p)};
  for(const l of [1,-1]){ const g={p:[],u:[],i:[]},n=14,m=8; for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){g.p.push(teto(-1+2*i/n,j/m,l).add(V(0,-.02,0)));g.u.push(U('mad1',i/n,j/m))} for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,q=[a,a+1,a+n+2,a,a+n+2,a+n+1];if(l<0)q.reverse();g.i.push(...q);} poe(g);
    const g2={p:g.p.map(v=>v.clone().add(V(0,-.12,0))),u:g.u,i:[...g.i].reverse()};poe(g2);
    const C=8,Q=4;for(let r=0;r<Q;r++)for(let k=0;k<C;k++){ const u=-1+(k+.5)*2/C,s=(r+.42)/Q, some=l>0&&r===2&&k===2; if(some)continue; const t=(l>0&&r===1&&k===5)?'telhaV':'telha'+(R(0,4.99)|0), solta=l>0&&r===0&&k===6;
      const m=base(u,min(.97,s),l).multiply(M(R(-.03,.03),.02+R(0,.03),R(-.05,.05)+(solta?.22:0),R(-.03,.05),R(-.06,.06)+(solta?.22:0),R(-.05,.05)));
      poe(telha(3.75/Q*1.28,.86*R(.95,1.06),.66,.25*R(.9,1.15),t),m)} }
  for(let k=0;k<7;k++){const u=-1.03+(k+.5)*2.06/7,p=teto(u,1,1),q=teto(u+.05,1,1).sub(p).normalize(),Z=q.clone().negate(),Y=V(0,1,0).addScaledVector(Z,-Z.y).normalize(),X=Y.clone().cross(Z);
    poe(telha(1.2,.78,.62,.36,'telha'+(k%5)),new T.Matrix4().makeBasis(X,Y,Z).setPosition(p.add(V(0,-.06+.02*(k%2),0))).multiply(M(0,0,0,0,0,R(-.06,.06))))}
  // oitões e tabeiras
  for(const l of [-1,1]){const u=l*.87,x=l*2.56,g={p:[],u:[],i:[]},n=10,m=4;for(let i=0;i<=n;i++){const z=-F+2*F*i/n,s=max(0,1-abs(z)/A),yt=teto(u,s,1).y-.12;for(let j=0;j<=m;j++){const y=y0+3.25+(yt-y0-3.25)*j/m;g.p.push(V(x+.55*max(0,l)*0,y,z));g.u.push(U('lado',l>0?1-i/n:i/n,.12+.5*j/m*(yt-3.1)/2))}}for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,q=[a,a+m+1,a+m+2,a,a+m+2,a+1];if(l>0)q.reverse();g.i.push(...q)}poe(g);
    for(const d of [1,-1]){const pts=[];for(let j=0;j<=6;j++)pts.push(teto(l*1.02,j/6*1.0,d).add(V(l*.02,-.1,0)));poe(varre(pts,.13,.34,'mad'+(d>0?0:2),{esc:t=>[1,1.15-.35*t]}))}}
  {const pts=[];for(let i=0;i<=8;i++)pts.push(teto(-1+i/4,0,1).add(V(0,-.13,-.04)));poe(varre(pts,.12,.24,'mad2'));}
  for(let i=0;i<7;i++){const u=-.86+i*.287,p=teto(u,.1,1);poe(caixa(.17,.2,1.0,'mad'+(i%3),.04),M(p.x,p.y-.29,p.z-.18,.5,0,R(-.06,.06)))}
  // janelas
  const janela=(x,y,w,h,tz,rz,grade)=>{const z=F+.02,e=.17;
    poe(caixa(w,h,.05,tz,.01),M(x,y,z,0,0,rz));
    poe(caixa(w+.36,e,.2,'creme1',.04),M(x,y-h/2-.02,z+.05,0,0,rz));poe(caixa(e,h+.16,.19,'creme0',.04),M(x-w/2-.02,y,z+.05,0,0,rz+.035));poe(caixa(e,h+.16,.19,'creme0',.04),M(x+w/2+.02,y,z+.05,0,0,rz-.03));
    // verga grossa, com cara de sobrancelha
    const q=[];for(let i=0;i<=5;i++){const t=i/5;q.push(V(x-(w/2+.3)+(w+.6)*t,y+h/2+.13+sin(t*PI)*.1+(rz>0?1:-1)*(t-.5)*.26,z+.1))}poe(varre(q,.26,.3,'mad1',{esc:t=>[1,(rz>0?.55+.6*t:1.15-.6*t)]}));
    for(let i=1;i<=grade;i++){const xx=x-w/2+w*i/(grade+1);poe(varre([V(xx,y-h/2+.05,z+.13),V(xx+R(-.02,.02),y,z+.19),V(xx,y+h/2,z+.13)],.05,.05,'ferro',{cima:V(0,0,1)}))}
    for(const k of [-.2,.22])poe(varre([V(x-w/2,y+h*k,z+.15),V(x+w/2,y+h*k+w*rz,z+.15)],.05,.055,'ferro'))};
  janela(-1.35,2.1,1.5,1.25,'vidro',-.035,5); janela(1.95,2.25,.7,.82,'vidrinho',.05,2);
  // floreira
  poe(caixa(1.66,.27,.34,'mad2',.05),M(-1.35,1.27,F+.3,0,0,-.035));
  const folhas=(x,y,z,n,L,lg,ab=1,t0=0)=>{for(let i=0;i<n;i++){const a=t0+i/n*2*PI+R(-.3,.3),l=L*R(.75,1.15),q=[];for(let k=0;k<=4;k++){const t=k/4;q.push(V(x+cos(a)*l*ab*t*(.5+.5*t),y+l*(1.15*t-.95*t*t*ab),z+sin(a)*l*ab*t*(.5+.5*t)))}poe(varre(q,lg,lg*.24,'folha'+(i%3),{esc:t=>[.35+1.5*sin(PI*min(1,t*.86+.1)),.8],cima:V(0,1,0)}))}};
  for(let i=0;i<5;i++){folhas(-2.0+i*.33,1.38,F+.32,5,.34,.13,1,i);} for(let i=0;i<6;i++)poe(torno([[0,-.07],[.075,-.03],[.09,.03],[.05,.07],[0,.08]],6,i%2?'tenis':'creme0'),M(-2.05+i*.28,1.66+R(-.05,.08),F+.42));
  // porta
  poe(caixa(1.0,2.0,.1,['mad1','mad1','mad1','mad1','porta','mad1'],.03),M(.5,y0+1.02,F+.05,0,0,.012));
  poe(caixa(.19,2.2,.24,'creme0',.05),M(-.07,y0+1.05,F+.06,0,0,.03));poe(caixa(.19,2.2,.24,'creme1',.05),M(1.08,y0+1.05,F+.06,0,0,-.025));
  poe(varre([V(-.36,y0+2.13,F+.12),V(.1,y0+2.27,F+.13),V(.55,y0+2.33,F+.13),V(1.0,y0+2.29,F+.13),V(1.4,y0+2.1,F+.12)],.34,.3,'mad0',{esc:t=>[1,.6+.6*sin(PI*t)]}));
  poe(torno([[0,-.06],[.07,-.03],[.08,.03],[0,.07]],7,'creme0'),M(.84,y0+1.0,F+.17));
  poe(torno([[.02,.16],[.1,.08],[.12,-.04],[.02,-.08]],7,'creme0'),M(1.36,y0+1.85,F+.24)); poe(varre([V(1.36,y0+2.02,F),V(1.36,y0+2.06,F+.16),V(1.36,y0+1.98,F+.24)],.05,.05,'ferro',{cima:V(1,0,0)}));
  // puxadinho com laje, vergalhão e caixa-d'água
  poe(caixa(1.95,2.3,3.0,['puxalado','puxalado','cinza','cinza','puxa','puxalado'],.08,.3),M(-3.42,1.15+y0-.05,-.45));
  poe(caixa(2.3,.27,3.35,'cinza',.07),M(-3.45,2.55,-.45,0,0,.035));
  poe(caixa(.86,.86,.12,['creme1','creme1','creme1','creme1','cobo','creme1'],.03),M(-3.5,1.62,1.08,0,0,-.04));
  for(const [x,z] of [[-4.35,.9],[-4.2,1.0],[-4.4,-1.8],[-2.7,1.0]])poe(varre([V(x,2.6,z),V(x+R(-.03,.03),2.95,z),V(x+R(-.12,.02),3.2,z+R(-.05,.05))],.045,.045,'ferro',{cima:V(0,0,1)}));
  for(const [x,z] of [[-3.85,-.95],[-3.0,-.95],[-3.85,-.1],[-3.0,-.1]])poe(caixa(.24,.42,.24,'puxalado',.03),M(x,2.86,z));
  poe(torno([[0,0],[.62,0],[.7,.08],[.8,.55],[.86,.98],[.93,1.0],[.93,1.12],[.84,1.16],[.5,1.32],[.18,1.38],[.16,1.47],[0,1.48]],11,'caixa'),M(-3.42,3.06,-.5,.02,.3,-.07));
  poe(varre([V(-2.62,3.3,-.5),V(-2.42,3.3,-.35),V(-2.4,3.0,-.1),V(-2.42,2.6,.4),V(-2.36,2.3,1.15),V(-2.38,1.2,1.12),V(-2.38,.3,1.12)],.09,.09,'creme0',{cima:V(.3,.2,1)}));
  // parabólica no lugar da orelha
  {const m=M(3.18,3.0,1.1,1.0,.55,-.5,1.0);poe(varre([V(2.5,2.6,.9),V(2.8,2.55,.95),V(3.05,2.9,1.02)],.1,.1,'ferro'));
   poe(torno([[0,0],[.35,.05],[.62,.17],[.8,.34],[.86,.38],[.86,.32],[.66,.08],[.36,-.05],[0,-.1]].reverse(),12,'prato'),m);
   const a=q=>V(...q).applyMatrix4(m);for(const [x,z] of [[.75,0],[-.37,.65],[-.37,-.65]])poe(varre([a([x,.33,z]),a([0,.95,0])],.035,.035,'ferro',{cima:V(.2,.3,1)}));poe(torno([[0,-.1],[.1,-.08],[.1,.1],[0,.13]],7,'tenis'),m.clone().multiply(M(0,.95,0)))}
  // ---------- terreno, sem torcer
  W0=false;
  poe(caixa(10.4,.7,8.6,['terra','terra','grama','terra','terra','terra'],.16,.4),M(-.3,-.35,.9),v=>{const k=1-.09*max(0,-v.y);v.x*=k;v.z=.9+(v.z-.9)*k;v.y+=v.y>-.2?R(-.012,.012):0;return v});
  poe(caixa(10.5,.2,1.75,['cinza','cinza','chao','cinza','chao','cinza'],.07,.5),M(-.3,.06,4.35)); poe(caixa(1.35,.13,1.6,'chao',.04),M(.42,.05,2.9,0,.04,0)); poe(caixa(1.75,.24,.62,'cinza',.06),M(.42,.1,2.3,0,-.03,0));
  // murinho torto e portão
  const muro=(x0,x1,h0,h1,t)=>{const n=max(2,Math.round((x1-x0)/.45)),p=[];for(let i=0;i<=n;i++)p.push(V(x0+(x1-x0)*i/n,.1+(h0+(h1-h0)*i/n)/2,3.42));poe(varre(p,.24,1,t,{esc:u=>[1,h0+(h1-h0)*u]}));poe(varre(p.map((v,i)=>v.clone().setY(.13+(h0+(h1-h0)*i/n)+sin(i*2)*.02)),.38,.13,'creme1'))};
  muro(-5.0,-.55,.62,.82,'muro');muro(1.55,4.4,.82,.58,'muro');
  for(const [x,h,r] of [[-.45,1.12,.05],[1.42,1.05,-.06]]){poe(caixa(.36,h,.38,'pilar',.05),M(x,h/2+.1,3.42,0,0,r));poe(caixa(.5,.14,.52,'creme0',.04),M(x-r*h*.5,h+.15,3.42,0,0,r))}
  {const m=M(-.22,.5,3.46,0,-.62,.02),a=(x,y)=>V(x,y,0).applyMatrix4(m);for(let i=0;i<5;i++)poe(varre([a(.08+i*.3,-.3),a(.08+i*.3,.35+.14*sin(PI*i/4))],.05,.05,'ferro',{cima:V(0,0,1)}));poe(varre([a(0,-.22),a(1.36,-.22)],.055,.06,'ferro'));poe(varre([0,1,2,3,4].map(i=>a(.02+i*.33,.32+.14*sin(PI*i/4))),.06,.075,'ferro'))}
  // vasos e bananeira
  const vaso=(x,z,r)=>poe(torno([[0,0],[r*.68,0],[r*.98,r*1.05],[r*1.16,r*1.08],[r*1.16,r*1.36],[r*.94,r*1.36],[r*.9,r*1.1],[0,r*1.1]],9,'vaso'),M(x,.02,z,0,R(0,3),R(-.05,.05)));
  vaso(1.62,2.72,.3);folhas(1.62,.4,2.72,8,.95,.2,1); vaso(2.28,2.95,.2);folhas(2.28,.25,2.95,6,.5,.13,.7); vaso(-.95,2.75,.22);folhas(-.95,.3,2.75,7,.42,.16,1.1);
  {const x=-4.72,z=2.35;poe(varre([V(x,0,z),V(x+.06,.8,z),V(x-.05,1.7,z)],.3,.3,'folha1',{cima:V(0,0,1),esc:t=>1.1-.5*t}));for(let i=0;i<7;i++){const a=i*.9+.4,l=R(1.25,1.8),q=[];for(let k=0;k<=6;k++){const t=k/6;q.push(V(x-.05+cos(a)*l*t,1.6+l*(1.25*t-1.25*t*t),z+sin(a)*l*.8*t))}poe(varre(q,.42,.08,'folha'+(i%3),{esc:t=>[.18+1.05*Math.pow(sin(PI*min(1,t*.9+.07)),.8),1.1-.7*t]}))}}
  for(let i=0;i<26;i++){const x=R(-5,4.6),z=i<16?3.12+R(0,.12):R(-2.6,-3),n=5;for(let k=0;k<n;k++){const a=R(0,6.28),l=R(.2,.42);poe(varre([V(x,0,z),V(x+cos(a)*l*.3,l*.7,z+sin(a)*l*.2),V(x+cos(a)*l*.8,l,z+sin(a)*l*.4)],.09,.03,'folha'+(k%3),{esc:t=>1.1-t}))}}
  // poste
  const px=-4.95,pz=4.1,pt=[];for(let i=0;i<=6;i++){const t=i/6;pt.push(V(px-.5*t*t+.1*t,6.5*t,pz-.1*t))}poe(varre(pt,.34,.34,'cinza',{cima:V(0,0,1),esc:t=>1.15-.45*t,rep:2}));
  poe(caixa(1.9,.17,.18,'mad0',.04),M(px-.36,6.05,pz-.1,0,.45,.13));poe(caixa(.42,.62,.4,'cinza',.07),M(px-.16,5.0,pz+.16,0,.3,.1));
  {const topo=[[-.75,-.1],[0,.02],[.75,.1]].map(([d,h])=>V(px-.36+d*cos(.45),6.22+h,pz-.1-d*sin(.45)));topo.forEach((p,i)=>{poe(torno([[0,-.1],[.07,-.08],[.05,0],[.08,.06],[0,.12]],7,'creme0'),M(p.x,p.y,p.z));const f=i===2?V(-2.9,4.55,.6):V(-8.2,5.7-.2*i,5.2-.9*i),q=[];for(let k=0;k<=12;k++){const t=k/12,v=p.clone().lerp(f,t);v.y-=(i===2?.75:.5)*4*t*(1-t)*.8;q.push(v)}poe(varre(q,.045,.045,'preto'));
     if(i===2){const v=q[6];[[-.17,.62,.5],[.2,.92,-.4]].forEach(([d,h,gi])=>{const y=v.y-h,x=v.x+d,m=M(x,y,v.z,0,gi,-.5);poe(varre([v,V(v.x+d*.6,v.y-h*.5,v.z),V(x,y+.1,v.z)],.028,.028,'creme0',{cima:V(0,0,1)}));
       poe(caixa(.2,.26,.2,'tenis2',.05),m);poe(varre([[-.12,-.2],[.1,-.19],[.28,-.22],[.42,-.25]].map(([a,b])=>V(a,b,0).applyMatrix4(m)),.23,.22,'tenis2',{cima:V(.4,1,0),esc:t=>[1+.2*t,1.15-.4*t]}));poe(varre([[-.15,-.34],[.15,-.34],[.48,-.35]].map(([a,b])=>V(a,b,0).applyMatrix4(m)),.29,.09,'creme0',{cima:V(.4,1,0)}))})}})}
  // ---------- sombra de contato, calculada uma vez
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx.slice());
  const gb=new T.BufferGeometry();gb.setAttribute('position',g.attributes.position.clone());gb.setIndex(idx.slice());const bvh=new MeshBVH(gb),ray=new T.Ray(),N=40,dirs=[];
  for(let i=0;i<N;i++){const r=Math.sqrt((i+.5)/N),a=i*2.39996;dirs.push([cos(a)*r,sin(a)*r,Math.sqrt(1-r*r)])}
  const cor=new Float32Array(pos.length),n=V(0,0,0),t1=V(0,0,0),t2=V(0,0,0),Lm=2.4;
  for(let i=0;i<pos.length/3;i++){n.fromArray(nor,i*3);t1.set(abs(n.y)>.9?1:0,abs(n.y)>.9?0:1,0).cross(n).normalize();t2.crossVectors(n,t1);let oc=0;for(const [a,b,d] of dirs){ray.direction.set(0,0,0).addScaledVector(t1,a).addScaledVector(t2,b).addScaledVector(n,d);ray.origin.fromArray(pos,i*3).addScaledVector(n,.025);const h=bvh.raycastFirst(ray,T.DoubleSide,0,Lm);if(h)oc+=1-h.distance/Lm}const v=lim(1-oc/N*1.15,0,1);cor[i*3]=cor[i*3+1]=cor[i*3+2]=v}
  g.setAttribute('color',new T.BufferAttribute(cor,3));
  const tx=new T.CanvasTexture(tela);tx.colorSpace=T.SRGBColorSpace;tx.userData.mimeType='image/jpeg';
  return {g,tx,tri:idx.length/3,vert:pos.length/3,usado:py+lin};
}
