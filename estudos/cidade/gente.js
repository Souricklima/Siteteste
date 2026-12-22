// Gente da cidade: mesmo corpo base dos entregadores, com peças que se somam (chapéu, bigode, coque, avental).
// Para criar alguém novo basta uma linha em ELENCO. O gerador base é o pacote Entregadores.
import * as T from 'three';
const tinta=(cor,f)=>{const o=document.createElement('canvas');o.width=o.height=256;const c=o.getContext('2d');c.scale(2.56,2.56);c.fillStyle=cor;c.fillRect(0,0,100,100);f?.(c);return o};
const {sin,cos,PI,abs,sign}=Math,pot=(n,k)=>sign(n)*Math.pow(abs(n),k);
const anel=(n,f)=>Array.from({length:n},(_,i)=>f(i*2*PI/n));
const PECAS={
 chef({shell}){shell('Chapeu',[[1.06,-3],[1.08,25],[1.36,33],[1.42,58],[.95,74]].map(([r,h])=>anel(10,a=>{const x=52*r*sin(a-PI),z=58*r*cos(a-PI);return [x,h+24+.31*z,z-8]})),tinta('#fff6e6',c=>{c.fillStyle='#d8cfe6';c.fillRect(0,24,100,3);for(let i=0;i<10;i++){c.fillStyle='rgba(120,90,150,.16)';c.fillRect(i*10,30,3,70)}}),false,true,true)},
 palha({shell}){const m=tinta('#efc66a',c=>{c.fillStyle='#b8433a';c.fillRect(0,48,100,12);for(let i=0;i<24;i++){c.fillStyle='rgba(120,70,30,.14)';c.fillRect(0,i*4.3,100,1.4)}});shell('Chapeu',[[1.9,-7],[1.08,0],[1.0,24],[.72,33],[.05,33]].map(([r,h])=>anel(10,a=>{const x=52*r*sin(a-PI),z=57*r*cos(a-PI);return [x,h+25+.24*z,z-8]})),m,false,true,false)},
 bigode({lock}){for(const s of [-1,1])lock('Bigode'+s,[[1,-35,54,3,3],[9,-36,53,6,5],[20,-39,46,5.5,4],[29,-38,38,3,3],[36,-31,32,.5,1]].map(([x,y,z,w,d])=>[s*x,y,z,w,d]))},
 coque({part,shell,colorMap}){shell('Raiz',[[20,66,-38],[36,55,-30],[45,36,-24],[47,14,-20]].map(([r,y,z])=>anel(8,a=>[r*sin(a),y-r*.3*cos(a),z+r*cos(a)])),colorMap);const g=new T.SphereGeometry(25,7,5);g.scale(1.1,.95,1);g.translate(0,84,-34);part('Coque',g,colorMap)},
 topo({lock}){lock('Topo',[[-34,46,18,8,10],[-22,60,22,14,18],[2,66,24,15,20],[24,60,20,11,15],[36,48,14,1,2]])},
 avental({p,part}){const k=18+49*(p.legs??68)/100,F=[[-150,58,46,-4,.66,'tee'],[-184,64,45,-3,.8,'tee'],[-219+k*.25,66,46,-4,1.25,'tee'],[-257+k*.48,71,48,-4,1.3,'tee'],[-292+k*.65,77,50,-4,1.32,'tee'],[-326+k*.75,84,55,-4,1.3,'belt'],[-380+k,94,60,-5,1.22,'belt'],[-440+k,99,62,-3,1.15,'belt']];const b=(p.belly??0)/100,B=[8,26,36,38,34,25,12,4],n=8,P=[],uv=[],re=[],id=[];
  F.forEach(([y,w,d,z,ab,r],j)=>{for(let i=0;i<=n;i++){const a=(i/n*2-1)*ab;P.push((w+3)*pot(sin(a),.9),y,z+(d+5)*pot(cos(a),.92)+B[j]*b*cos(a)**2);uv.push(i/n,j/(F.length-1));re.push(r);if(i&&j){const q=j*(n+1)+i;id.push(q-n-2,q-1,q,q-n-2,q,q-n-1)}}});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(id);g.computeVertexNormals();g.userData.regions=re;
  part('Avental',g,tinta(p.avental,c=>{c.fillStyle='rgba(60,30,90,.16)';c.fillRect(0,56,100,4);c.fillRect(24,64,52,22);c.fillStyle=p.avental;c.fillRect(24,62,52,21);c.fillStyle=p.fita||'#ffc93a';c.fillRect(0,0,100,4);c.fillRect(0,95,100,5);c.fillRect(24,62,52,3);c.fillRect(47,65,2,18)}))}
};
// penteados: cada um lista as peças de cabeça; bigode e avental entram por opção
const CABELO={simples:['topo'],coque:['coque'],chef:['chef'],palha:['palha'],raspado:[]};
export const ELENCO={
 raio:{nome:'Raio',papel:'Entregador',v:{person:'raio',bag:true}},
 sol:{nome:'Sol',papel:'Entregadora',v:{person:'sol'}},
 bento:{nome:'Bento',papel:'Entregador',v:{person:'bento'}},
 ze:{nome:'Zé',papel:'Pizzaiolo',v:{person:'raio',hairStyle:'chef',bigode:true,avental:'#fff3e0',fita:'#d9362f',shirt:'#d9362f',top:'polo',skin:'#e59a6e',locks:'#3a2224',belly:55,chin:58,nose:118,bag:false,badge:false}},
 nena:{nome:'Nena',papel:'Atendente',v:{person:'sol',hairStyle:'coque',avental:'#1c8a86',fita:'#ffc93a',shirt:'#ffc93a',top:'polo',skin:'#c47a4e',locks:'#5b2a20',bag:false,hoops:true}},
 lurdes:{nome:'Dona Lurdes',papel:'Moradora',e:.93,v:{person:'sol',hairStyle:'coque',glasses:true,shirt:'#b06bc4',top:'varsity',bottom:'chino',pants:'#3f7f8c',skin:'#b06a45',locks:'#d9d0d6',belly:70,legs:45,bag:false,smile:60}},
 nilo:{nome:'Seu Nilo',papel:'Morador',e:.98,v:{person:'bento',hairStyle:'palha',bigode:true,glasses:false,shirt:'#f2b53a',top:'polo',bottom:'chino',pants:'#5a6f9a',skin:'#8a4a30',locks:'#e4dcd8',belly:85,legs:50,nose:105,bag:false,open:0,smile:70}},
 duda:{nome:'Duda',papel:'Morador',e:.8,v:{person:'raio',hairStyle:'simples',shirt:'#2f9d63',top:'varsity',bottom:'jogger',pants:'#27407c',skin:'#a9623d',locks:'#241820',legs:20,chin:40,nose:62,bag:false}}
};
const PELE=['#f0b08a','#db8355','#c47a4e','#a9623d','#8a4a30','#6b3a28'],CAB=['#241820','#5b2a20','#ae3917','#d9d0d6','#d9a23c'],ROUPA=['#e4493a','#f2b53a','#2f9d63','#3b7fd4','#b06bc4','#fff3e0','#ef7f5a','#1c8a86'],CALCA=['#534175','#274a4a','#69324e','#27407c','#8a6a58'];
export function sorteia(R){const e=a=>a[Math.floor(R()*a.length)],h=e(['simples','coque','palha','raspado','curto','onda']);return {nome:'',papel:'Morador',e:.84+R()*.17,v:{person:e(['raio','sol','bento']),hairStyle:h,bigode:h!='coque'&&!['curto','onda'].includes(h)&&R()<.4,glasses:R()<.3,hoops:R()<.3,top:e(['street','varsity','polo']),bottom:e(['cargo','jogger','chino']),shoes:e(['skate','court','retro']),shirt:e(ROUPA),pants:e(CALCA),skin:e(PELE),locks:e(CAB),belly:R()<.5?0:R()*90,legs:25+R()*65,chin:45+R()*50,nose:65+R()*60,bag:false,badge:R()<.3}}}
export async function abre(raiz,tam){const E=await import(raiz+'entregadores/entregadores.js');for(const k in CABELO)E.registerHair(k,o=>{for(const q of CABELO[k])PECAS[q](o);if(o.p.bigode)PECAS.bigode(o);if(o.p.avental)PECAS.avental(o)});
 return d=>{const a=E.createCourier(d.v),o=Object.values(a.parts)[0].material.map;if(tam<2048){const c=document.createElement('canvas');c.width=c.height=tam;c.getContext('2d').drawImage(o.image,0,0,tam,tam);for(const p of Object.values(a.parts)){p.material.map.image=c;p.material.map.needsUpdate=true}}
  for(const p of Object.values(a.parts)){p.receiveShadow=true;p.material.map.anisotropy=4}a.root.scale.setScalar(1.08*(d.e||1));return a}}
