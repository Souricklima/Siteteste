// Monta a rua com as peças do kit. Cada lote só sabe a própria largura; a ordem pode mudar.
import * as T from 'three'; import {ELENCO,abre,sorteia} from './gente.js';
const SOL=new T.Vector3(-.52,.80,.60).normalize(),NEV=new T.Color('#a9d8f5');
const VERT=`varying vec2 vU;varying vec3 vN,vP;varying float vA;
 #include <common>
 #include <shadowmap_pars_vertex>
 void main(){vU=uv;vA=color.r;
 #include <beginnormal_vertex>
 #include <defaultnormal_vertex>
 #include <begin_vertex>
 #include <project_vertex>
 #include <worldpos_vertex>
 #include <shadowmap_vertex>
 vN=normalize(mat3(modelMatrix)*normal);vP=(modelMatrix*vec4(position,1.)).xyz;}`;
const mat=(mapa,brilho)=>new T.ShaderMaterial({lights:true,vertexColors:true,side:T.DoubleSide,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.lights),mapa:{value:mapa},lim:{value:brilho},sol:{value:SOL},nev:{value:new T.Vector3(.63,.84,.97)}},vertexShader:VERT,fragmentShader:`uniform sampler2D mapa;uniform float lim;uniform vec3 sol,nev;varying vec2 vU;varying vec3 vN,vP;varying float vA;
 #include <common>
 #include <packing>
 #include <lights_pars_begin>
 #include <shadowmap_pars_fragment>
 #include <shadowmask_pars_fragment>
 void main(){vec3 c=texture2D(mapa,vU).rgb,n=normalize(vN);float d=dot(n,sol),l=smoothstep(.0,.13,d)*smoothstep(.25,.75,getShadowMask()),ao=smoothstep(.0,.85,vA);
 vec3 claro=vec3(1.07,1.03,.95)*(.90+.14*smoothstep(.1,.95,d)),escuro=mix(vec3(.70,.62,.84),vec3(.70,.66,.93),clamp(n.y*.5+.5,0.,1.))+vec3(.06,.02,.0)*max(0.,1.-vP.y*.3)+vec3(.17,.14,.03)*max(0.,-n.z);
 vec3 k=c*mix(escuro,claro,l);k*=mix(mix(vec3(.55,.42,.68),vec3(.72,.60,.78),l),vec3(1.),ao);
 if(vU.y>lim)k=c*mix(.80,1.03,ao);
 float q=length(cameraPosition-vP);k=mix(k,nev,.72*(1.-exp(-max(0.,q-34.)*.011)));gl_FragColor=vec4(k,1.);}`});
// alambrado e rede do gol: losangos no próprio shader, somem na distância sem piscar
const rede=(cor,passo,esp)=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{cor:{value:new T.Color(cor).convertLinearToSRGB()}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform vec3 cor;varying vec2 u;void main(){vec2 p=vec2(u.x+u.y,u.x-u.y)/${passo.toFixed(3)},w=fwidth(p),f=abs(fract(p)-.5);vec2 a=smoothstep(vec2(${esp.toFixed(3)})+w,vec2(${esp.toFixed(3)}),f);float g=max(a.x,a.y);g=mix(g,${(esp*3.4).toFixed(3)},smoothstep(.35,1.,max(w.x,w.y)));gl_FragColor=vec4(cor,g*.9);}`});
const pano=(a,b,c,d,m)=>{const g=new T.BufferGeometry(),A=new T.Vector3(...a),L=A.distanceTo(new T.Vector3(...b)),H=A.distanceTo(new T.Vector3(...d));g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...d],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,L,0,L,H,0,H],2));g.setIndex([0,1,2,0,2,3]);return new T.Mesh(g,m)};
export const LARG={pizzaria:12,sobradoA:8,sobradoB:8,casa134:16,casinhaA:8,casinhaB:8,casinhaC:8,lanches:12,quadra:24,praca:8,beco:3};
const ABERTO=['praca','quadra','beco'];
export const PADRAO=[['casinhaC','beco','sobradoA','pizzaria','beco','casa134','casinhaA'],['sobradoB','beco','lanches','praca','beco','quadra']];
export function embaralha(R=Math.random){const mix=a=>{a=a.slice();for(let i=a.length-1;i;i--){const j=R()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a},o=mix(['sobradoA','casinhaA','casinhaC','sobradoB','praca']);
 // lado de cá: 12+16+8+8+8; lado de lá: 12+24+8+8. Sempre 58 m com dois becos, nunca na ponta nem encostados
 const lado=l=>{l=mix(l);const v=mix([...Array(l.length-1).keys()]).slice(0,2).sort((a,b)=>b-a);v.forEach(i=>l.splice(i+1,0,'beco'));return l};return [lado(['pizzaria','casa134',...o.slice(0,3)]),lado(['lanches','quadra',...o.slice(3)])]}
export async function cria(raiz,{celular}){
 const re=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});re.shadowMap.enabled=true;re.shadowMap.type=T.PCFSoftShadowMap;re.shadowMap.autoUpdate=false;
 const pega=async u=>{const r=await fetch(raiz+u);if(!r.ok)throw Error(u);return r},tex=async u=>{const t=new T.Texture(await createImageBitmap(await(await pega(u)).blob(),{imageOrientation:'flipY',premultiplyAlpha:'none'}));t.flipY=false;t.colorSpace=T.NoColorSpace;t.anisotropy=8;t.needsUpdate=true;return t};
 const [bin,info,tx,tc,faz]=await Promise.all([pega('cidade.bin').then(r=>r.arrayBuffer()),pega('cidade.json').then(r=>r.json()),tex('cidade.jpg'),tex('ceu.jpg'),abre(raiz,1024).catch(e=>{console.warn('sem personagens',e.message);return null})]);
 const n=new DataView(bin).getUint32(0,true),oN=8+n*12,oU=oN+n*4,oI=oU+n*4,G={};
 for(const k in info.pecas){const [v,q,i,m]=info.pecas[k],g=new T.BufferGeometry(),b=new Int8Array(bin,oN+v*4,q*4),no=new Float32Array(q*3),co=new Float32Array(q*3);for(let j=0;j<q;j++)for(let e=0;e<3;e++){no[j*3+e]=b[j*4+e]/127;co[j*3+e]=(b[j*4+3]&255)/255}
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(bin,8+v*12,q*3),3));g.setAttribute('normal',new T.BufferAttribute(no,3));g.setAttribute('color',new T.BufferAttribute(co,3));g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(bin,oU+v*4,q*2),2,true));g.setIndex(new T.BufferAttribute(new Uint32Array(bin,oI+i*4,m),1));g.computeBoundingSphere();G[k]=g}
 const cena=new T.Scene(),M=mat(tx,info.brilho),arame=rede('#ff8a4a',.17,.07),gol=rede('#ffffff',.13,.05);
 const sol=new T.DirectionalLight(0xfff0d8,2.5);sol.castShadow=true;const tam=celular?2048:4096;sol.shadow.mapSize.set(tam,tam);Object.assign(sol.shadow.camera,{left:-46,right:46,top:27,bottom:-27,near:1,far:130});sol.shadow.normalBias=.05;sol.shadow.bias=-.0004;sol.shadow.radius=celular?1.2:1.6;sol.target.position.set(0,1,6.5);sol.position.copy(sol.target.position).addScaledVector(SOL,65);cena.add(sol,sol.target,new T.HemisphereLight(0xd9d6ff,0xc99bb0,2.0));
 const peca=(k,pai,x=0,y=0,z=0,ry=0,somb=true)=>{const m=new T.Mesh(G[k],M);m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=somb;m.receiveShadow=true;pai.add(m);return m};
 // chão fixo: rua, cruzamentos, fundos e morros
 const fixo=new T.Group(),PI=Math.PI;cena.add(fixo);const base=new T.Mesh(new T.CircleGeometry(150,40),new T.MeshBasicMaterial({color:'#7fb765'}));base.rotation.x=-PI/2;base.position.y=-.25;fixo.add(base);const sub=new T.Mesh(new T.PlaneGeometry(70,46),new T.MeshBasicMaterial({color:'#75607c'}));sub.rotation.x=-PI/2;sub.position.set(0,-.03,6.55);fixo.add(sub);
 for(let i=0;i<8;i++)peca(i==3||i==4?i==3?'faixa':'rua':'rua',fixo,-32.05+4.00625+i*8.0125,0,6.55,0,false).scale.x=1.0016;
 for(const s of [-1,1]){peca('cruza',fixo,s*35.55,0,6.55,0,false);for(const l of [-1,1])for(let i=0;i<5;i++)peca(i?'rua':'faixa',fixo,s*35.55,0,6.55+l*(7.5+i*8),PI/2,false);for(let i=0;i<9;i++){const L=peca('longe'+(i*3+(s>0?1:0))%4,fixo,s*42.1,0,6.55+(i-4)*8,-s*PI/2,false);if(i%4==2)peca('palmeira',L,3.6,0,2.2,0,false)}}
 for(const l of [0,1])for(let i=0;i<8;i++)peca('longe'+(i*3+l*2)%4,fixo,-28+i*8,0,l?29.1:-16,l?PI:0,false);
 for(const [x,z,r] of [[0,-32,0],[0,45,PI],[-58,6,PI/2],[58,6,-PI/2]])peca('morro',fixo,x,-.4,z,r,false);peca('predios',fixo,-34,0,-66,.2,false);peca('predios',fixo,96,0,-22,-PI/2,false);
 const ceu=new T.Mesh(new T.SphereGeometry(230,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{t:{value:tc}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D t;varying vec3 p;void main(){vec3 v=normalize(p);float a=fract(atan(v.x,-v.z)/6.2831853+.5),y=clamp(asin(v.y)/.82,.002,.998);gl_FragColor=vec4(textureGrad(t,vec2(a,y),dFdx(v.xy)*.2,dFdy(v.xy)*.2).rgb,1.);}'}));ceu.renderOrder=-1;ceu.frustumCulled=false;cena.add(ceu);
 const lados=[new T.Group(),new T.Group()];lados[1].position.z=13.1;lados[1].rotation.y=PI;cena.add(...lados);const lugar={};
 function rua(ordem){lados.forEach((g,l)=>{g.clear();let x=-29;const o=ordem[l];o.forEach((k,i)=>{const w=LARG[k],c=x+w/2,m=peca(k,g,c);x+=w;const e=o[i-1],d=o[i+1];
   if(k=='beco'){if(!ABERTO.includes(e)&&!ABERTO.includes(d))peca('varal',g,c)}else if(e&&e!='beco'){const q=peca('poste',g,x-w,0,2.5)}
   if(k=='quadra'){for(const [a,b] of [[-11.84,-1.77],[1.77,11.84]])m.add(pano([a,.62,-.17],[b,.62,-.17],[b,3.54,-.17],[a,3.54,-.17],arame));for(const s of [-1,1]){const a=s*10.8,b=s*11.62;m.add(pano([b,.16,-7.9],[b,.16,-4.86],[a,2.15,-4.86],[a,2.15,-7.9],gol))}}
   if(k!='beco'||!lugar.beco||lugar.beco[2]!==ordem)lugar[k]=[l?-c:c,l,ordem]});peca('pontaE',g,-29);peca('pontaD',g,29)});re.shadowMap.needsUpdate=true}
 // gente: [peça, x, z, giro] no espaço do lote
 const ONDE={ze:['pizzaria',.25,-1.15,0],nena:['lanches',2.4,-1.15,0],lurdes:['casa134',-1.75,.75,.15],nilo:['praca',-.4,1.2,-.35],duda:['quadra',-.6,1.0,.3],raio:['pizzaria',-2.0,4.7,.3],sol:['pizzaria',3.5,4.3,-.3],bento:['casa134',3.6,4.3,-.3]};
 const at={};if(faz)for(const k in ELENCO){at[k]=faz(ELENCO[k]);cena.add(at[k].root)}
 function poe(){for(const k in at){const [p,x,z,r]=ONDE[k],[c,l]=lugar[p],g=at[k].root;at[k].lado=z>3.05?-1:l;g.position.set(c+(l?-x:x),z>3.05?.0:.15,l?13.1-z:z);g.rotation.y=r+(l?PI:0)}re.shadowMap.needsUpdate=true}
 function fila(x=0,z=5.2){const o=['ze','nena','raio','sol','bento','lurdes','nilo','duda'];o.forEach((k,i)=>{if(at[k]){at[k].lado=-1;at[k].root.position.set(x+(i-3.5)*1.12,0,z-(i%2)*.0);at[k].root.rotation.y=-(i-3.5)*.05}});re.shadowMap.needsUpdate=true}
 function novos(){if(!faz)return;for(const k of ['lurdes','nilo','duda']){at[k].dispose();at[k]=faz(sorteia(Math.random));cena.add(at[k].root)}}
 const cam=new T.PerspectiveCamera(38,1,.3,600);
 return {re,cena,cam,rua,poe,fila,novos,lugar,at,mede(w,h,d){re.setPixelRatio(d);re.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()},
  desenha(dt=0){for(const k in at)at[k].update(dt);const {y,z}=cam.position,alto=y>11;lados[1].visible=alto||z<12.4;lados[0].visible=alto||z>.7;for(const k in at)at[k].root.visible=!(at[k].lado>=0)||lados[at[k].lado].visible;ceu.position.copy(cam.position);re.render(cena,cam)}}}
