// Luz de cenário pintado: cada horário é uma paleta (sol, sombra, céu, névoa e luz das janelas).
import * as T from 'three';
export const LUZES={
 manha:{nome:'Manhã',sol:[-.75,.62,.62],luz:[1.17,1.10,.90],som:[.60,.58,.88],bat:[.10,.09,.02],ceu:['#8fb6e6','#c5dcea','#ffeeb4'],nuv:['#fff8e6','#c9b9dc'],nev:'#f1e6c4',ne:.72,janela:0},
 dia:{nome:'Dia',sol:[-.5,.88,.62],luz:[1.13,1.09,1.02],som:[.52,.53,.86],bat:[.08,.05,.05],ceu:['#2468cf','#4f9be6','#bfe2f6'],nuv:['#fff7ea','#b9b9e4'],nev:'#a9cdf0',ne:.66,janela:0},
 tarde:{nome:'Fim de tarde',sol:[-.86,.46,.55],luz:[1.22,.93,.80],som:[.56,.41,.72],bat:[.13,.03,.06],ceu:['#8d4d8c','#ee6f63','#ffd98c'],nuv:['#ffa23c','#b45a80'],nev:'#f29a78',ne:.78,janela:.8},
 noite:{nome:'Noite',sol:[.55,.8,.6],luz:[.72,.68,1.04],som:[.36,.32,.70],bat:[.04,.0,.08],ceu:['#2f3596','#6b55b4','#e49ab4'],nuv:['#a88fd6','#5d53a8'],nev:'#8b72c0',ne:.8,janela:1}};
const cor=h=>{const n=parseInt(h.slice(1),16);return new T.Vector3((n>>16)/255,(n>>8&255)/255,(n&255)/255)};
const RUIDO=`float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
 float pincel(vec2 p){return vn(p*vec2(1.3,7.))*.55+vn(p*vec2(3.1,19.)+7.)*.45;}`;
const comum={luz:{value:new T.Vector3()},som:{value:new T.Vector3()},bat:{value:new T.Vector3()},nev:{value:new T.Vector3()},sol:{value:new T.Vector3()},ne:{value:0},janela:{value:0}};
const VERT=`varying vec2 vU;varying vec3 vN,vP,vC;
 #include <common>
 #include <shadowmap_pars_vertex>
 void main(){vU=uv;vC=color;
 #include <beginnormal_vertex>
 #include <defaultnormal_vertex>
 #include <begin_vertex>
 #include <project_vertex>
 #include <worldpos_vertex>
 #include <shadowmap_vertex>
 vN=normalize(mat3(modelMatrix)*normal);vP=(modelMatrix*vec4(position,1.)).xyz;}`;
const FC=`uniform vec3 luz,som,bat,nev,sol;uniform float ne,janela;varying vec2 vU;varying vec3 vN,vP,vC;
 #include <common>
 #include <packing>
 #include <lights_pars_begin>
 #include <shadowmap_pars_fragment>
 #include <shadowmask_pars_fragment>
 ${RUIDO}
 vec3 lampadas(vec3 p,vec3 n){vec3 r=vec3(0.);vec3 L[4];L[0]=vec3(6.7,1.7,1.9);L[1]=vec3(-2.2,2.0,-1.4);L[2]=vec3(2.55,5.2,4.7);L[3]=vec3(-6.,2.,.2);for(int i=0;i<4;i++){vec3 d=L[i]-p;float q=length(d);r+=vec3(1.,.62,.28)*max(0.,.25+.75*dot(n,d/q))*(i==2?7.:i==0?5.:3.)/(3.+q*q*1.6);}return r*janela;}`;
function material(mapa,info){const m=new T.ShaderMaterial({lights:true,vertexColors:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.lights),...comum,mapa:{value:mapa},lim:{value:info.brilho},salto:{value:info.salto}},vertexShader:VERT,
 fragmentShader:`uniform sampler2D mapa;uniform float lim,salto;${FC}
 void main(){vec3 n=normalize(vN);bool ac=vU.y>lim;vec2 u=vU;if(ac&&janela<.5)u.y-=salto;vec3 c=texture2D(mapa,u).rgb;
  vec3 a=abs(n);vec2 q=a.y>a.x&&a.y>a.z?vP.xz:a.x>a.z?vP.zy:vP.xy;float dist=length(cameraPosition-vP);
  float b=pincel(vec2(q.x+q.y*.35,q.y-q.x*.2)*.8),b2=pincel(q.yx*.45+3.);
  float d=dot(n,sol),s=getShadowMask();s=smoothstep(.30,.70,s+(b-.5)*.42);
  float l=smoothstep(-.02,.16,d+(b2-.5)*.10)*s;
  // facho de luz pintado, na diagonal
  float fx=vP.x*.55-vP.y*.42+vP.z*.2,fa=smoothstep(.60,.66,vn(vec2(fx*.55,2.)))*.075;
  float ao=smoothstep(.0,.80,vC.r);
  vec3 cl=luz*(.90+.13*smoothstep(.1,.9,d)+fa),cs=som*(1.+.10*n.y)+bat*max(0.,1.-vP.y*.28)*(1.-.5*n.y)*1.4;
  vec3 k=c*mix(cs,cl,l);k*=mix(mix(vec3(.55,.40,.66),som+.25,.35),vec3(1.),ao);k*=.955+.09*b;
  k+=c*lampadas(vP,n);
  if(ac&&janela>.5)k=mix(k,texture2D(mapa,vU).rgb*vec3(1.06,.98,.86),.92);
  float g=ne*(1.-exp(-max(0.,dist-26.)*.016));k=mix(k,nev,g);
  gl_FragColor=vec4(k,1.);}`});return m}
export async function cria(raiz,{w,h,dpr=1}){const re=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});re.outputColorSpace=T.LinearSRGBColorSpace;re.shadowMap.enabled=true;re.shadowMap.type=T.PCFSoftShadowMap;re.shadowMap.autoUpdate=false;
 const pega=async u=>{const r=await fetch(raiz+u);if(!r.ok)throw Error(u);return r},tex=async(u,rep)=>{const t=new T.Texture(await createImageBitmap(await(await pega(u)).blob(),{imageOrientation:'flipY',premultiplyAlpha:'none'}));t.flipY=false;t.colorSpace=T.NoColorSpace;t.anisotropy=8;if(rep)t.wrapS=T.RepeatWrapping;t.needsUpdate=true;return t};
 const [bin,info,tx,tc,...ps]=await Promise.all([pega('bairro.bin').then(r=>r.arrayBuffer()),pega('bairro.json').then(r=>r.json()),tex('bairro.jpg'),tex('ceu.jpg',1),...['frente','frente_n','lado','lado_n'].map(n=>tex(n+'.webp').catch(()=>null))]);
 const d=new DataView(bin),n=d.getUint32(0,true),ni=d.getUint32(4,true);let o=8;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(bin,o,n*3),3));o+=n*12;const no=new Int8Array(bin,o,n*4),nor=new Float32Array(n*3),co=new Float32Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++){nor[i*3+k]=no[i*4+k]/127;co[i*3+k]=(no[i*4+3]&255)/255}o+=n*4;
 g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('color',new T.BufferAttribute(co,3));g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(bin,o,n*2),2,true));o+=n*4;g.setIndex(new T.BufferAttribute(new Uint32Array(bin,o,ni),1));
 const cena=new T.Scene(),m=new T.Mesh(g,material(tx,info));m.castShadow=m.receiveShadow=true;cena.add(m);
 const s=new T.DirectionalLight(0xffffff,1);s.castShadow=true;s.shadow.mapSize.set(4096,4096);Object.assign(s.shadow.camera,{left:-22,right:22,top:17,bottom:-17,near:1,far:90});s.shadow.normalBias=.05;s.shadow.bias=-.0005;s.shadow.radius=2.2;cena.add(s,s.target);s.target.position.set(1,1,0);
 // céu
 const cu={c0:{value:0},c1:{value:0},c2:{value:0},n0:{value:0},n1:{value:0},t:{value:tc},luz:comum.luz},ceu=new T.Mesh(new T.SphereGeometry(180,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:cu,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 c0,c1,c2,n0,n1,luz;uniform sampler2D t;varying vec3 p;${RUIDO}
  void main(){vec3 v=normalize(p);float y=asin(v.y)/1.5708,a=atan(v.x,-v.z)/6.2832+.5;float b=pincel(vec2(a*9.,y*5.))-.5;float e=clamp(y*1.9+b*.09,0.,1.);vec3 k=mix(c2,c1,smoothstep(0.,.36,e));k=mix(k,c0,smoothstep(.30,.95,e));
   float yy=clamp(y/.62,0.,1.);vec4 q=texture2D(t,vec2(a,yy));vec3 nv=mix(n1,n0,smoothstep(.05,.95,q.r));nv=mix(nv,c2,.35*(1.-smoothstep(.05,.45,yy)));k=mix(k,nv,q.g*(y>0.?1.:0.)*.96);k=mix(k,vec3(.455,.408,.557)*luz,smoothstep(-.02,-.05,y));gl_FragColor=vec4(k,1.);}`}));ceu.renderOrder=-1;ceu.frustumCulled=false;cena.add(ceu);
 // personagem: as vistas que você mandou, com relevo para receber a luz do lugar
 const pessoa=new T.Group(),H=1,tem=ps.every(Boolean);if(!tem){const v=new T.DataTexture(new Uint8Array(4),1,1);v.needsUpdate=true;ps.fill(v)} // sem as artes, a rua abre sem o personagem
 const mk=(t,nm)=>new T.Mesh(new T.PlaneGeometry(H*t.image.width/t.image.height,H,1,1).translate(0,H/2,0),new T.ShaderMaterial({transparent:true,uniforms:{...comum,t:{value:t},nm:{value:nm},vira:{value:1}},vertexShader:'varying vec2 u;varying vec3 x,y,z,p;void main(){u=uv;x=normalize(modelMatrix[0].xyz);y=vec3(0.,1.,0.);z=normalize(modelMatrix[2].xyz);p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
  fragmentShader:`uniform sampler2D t,nm;uniform vec3 luz,som,bat,sol;uniform float janela,vira;varying vec2 u;varying vec3 x,y,z,p;${RUIDO}
  void main(){vec4 c=texture2D(t,u);if(c.a<.04)discard;vec3 q=texture2D(nm,u).xyz*2.-1.;vec3 n=normalize(x*q.x*1.5+y*q.y*1.2+z*q.z);float b=pincel(u*vec2(3.,5.));
   float l=smoothstep(-.12,.42,dot(n,sol)+(b-.5)*.16);vec3 k=c.rgb*mix((som*.5+.5*luz)+bat*(1.-u.y)*1.2,luz,l);
   float r=smoothstep(.45,.9,1.-q.z)*smoothstep(.1,.6,dot(n,sol));k+=r*.22*luz*(c.rgb+.25);
   k*=mix(vec3(.62,.50,.70),vec3(1.),smoothstep(0.,.10,u.y));
   vec3 d=vec3(2.55,5.2,4.7)-p;k+=c.rgb*vec3(1.,.62,.28)*janela*max(0.,.3+.7*dot(n,normalize(d)))*8./(3.+dot(d,d)*1.6);d=vec3(6.7,1.7,1.9)-p;k+=c.rgb*vec3(1.,.62,.28)*janela*max(0.,.3+.7*dot(n,normalize(d)))*6./(3.+dot(d,d)*1.6);
   gl_FragColor=vec4(k,c.a);}`}));
 const fr=mk(ps[0],ps[1]),la=mk(ps[2],ps[3]);pessoa.add(fr,la);const sb=new T.Mesh(fr.geometry,new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}));sb.castShadow=true;sb.customDepthMaterial=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{t:{value:ps[0]}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'#include <packing>\nuniform sampler2D t;varying vec2 u;void main(){if(texture2D(t,u).a<.5)discard;gl_FragColor=packDepthToRGBA(gl_FragCoord.z);}'});pessoa.add(sb);
 const po=new T.Mesh(new T.CircleGeometry(.5,24).rotateX(-PI2()),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{som:comum.som},vertexShader:'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 som;varying vec2 u;void main(){gl_FragColor=vec4(som*.32,.62*smoothstep(.5,.12,length(u)));}'}));po.scale.set(.42,1,.2);po.position.y=.012;pessoa.add(po);pessoa.visible=tem;cena.add(pessoa);
 function PI2(){return Math.PI/2}
 const cam=new T.PerspectiveCamera(30,1,.3,400);
 const A={re,cena,cam,pessoa,frenteAng:.12,mede(w,h,dpr){re.setPixelRatio(dpr);re.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()},
  luz(q){const L=LUZES[q];const v=new T.Vector3(...L.sol).normalize();comum.sol.value.copy(v);comum.luz.value.set(...L.luz);comum.som.value.set(...L.som);comum.bat.value.set(...L.bat);comum.nev.value.copy(cor(L.nev));comum.ne.value=L.ne;comum.janela.value=L.janela;cu.c0.value=cor(L.ceu[0]);cu.c1.value=cor(L.ceu[1]);cu.c2.value=cor(L.ceu[2]);cu.n0.value=cor(L.nuv[0]);cu.n1.value=cor(L.nuv[1]);s.position.copy(s.target.position).addScaledVector(v,45);sb.rotation.y=Math.atan2(v.x,v.z)*.6;re.shadowMap.needsUpdate=true},
  boneco(x,z,alt,y=.17){pessoa.position.set(x,y,z);pessoa.scale.setScalar(alt);re.shadowMap.needsUpdate=true},
  desenha(){const p=pessoa.position,a=Math.atan2(cam.position.x-p.x,cam.position.z-p.z);let r=a-A.frenteAng;r=Math.atan2(Math.sin(r),Math.cos(r));const de=Math.abs(r)>.8;fr.visible=!de;la.visible=de;(de?la:fr).rotation.y=a;la.scale.x=r>0?-1:1;ceu.position.copy(cam.position);ceu.position.y=0;re.render(cena,cam)}};
 A.mede(w,h,dpr);A.luz('dia');return A}
