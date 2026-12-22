// Luz neutra de meio-dia, sombra azul de borda dura e traço fino de desenho.
import * as T from 'three';
export const SOL=[-.52,.95,.62];
export function material(mapa){ const m=new T.ShaderMaterial({lights:true,vertexColors:true,uniforms:T.UniformsUtils.merge([T.UniformsLib.lights,{mapa:{value:null},sol:{value:new T.Vector3(...SOL).normalize()}}]),
  vertexShader:`varying vec2 vU;varying vec3 vN,vP,vC;
  #include <common>
  #include <shadowmap_pars_vertex>
  void main(){vU=uv;vC=color;
  #include <beginnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #include <project_vertex>
  #include <worldpos_vertex>
  #include <shadowmap_vertex>
  vN=normalize(normal);vP=(modelMatrix*vec4(position,1.)).xyz;}`,
  fragmentShader:`uniform sampler2D mapa;uniform vec3 sol;varying vec2 vU;varying vec3 vN,vP,vC;
  #include <common>
  #include <packing>
  #include <lights_pars_begin>
  #include <shadowmap_pars_fragment>
  #include <shadowmask_pars_fragment>
  void main(){vec3 n=normalize(vN),c=texture2D(mapa,vU).rgb;float d=dot(n,sol),l=smoothstep(.06,.14,d)*smoothstep(.35,.65,getShadowMask());
    float ao=smoothstep(.05,.85,vC.r);
    vec3 sombra=mix(vec3(.55,.60,.76),vec3(.64,.70,.86),.5+.5*n.y),luz=mix(vec3(.93,.95,.98),vec3(1.06,1.05,1.02),smoothstep(.1,.8,d));
    vec3 k=c*mix(sombra,luz,l)*mix(vec3(.66,.69,.82),vec3(1.),ao);
    gl_FragColor=vec4(k,1.);}`}); mapa.colorSpace=T.NoColorSpace;mapa.anisotropy=8;mapa.needsUpdate=true;m.uniforms.mapa.value=mapa;return m }
export async function cria(raiz,{w,h,dpr=1}){ const re=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});re.outputColorSpace=T.LinearSRGBColorSpace;re.setPixelRatio(dpr);re.shadowMap.enabled=true;re.shadowMap.type=T.PCFShadowMap;re.autoClear=true;
  const pega=async u=>{const r=await fetch(raiz+u);if(!r.ok)throw Error(u);return r};
  const [bin,foto]=await Promise.all([pega('rua.bin').then(r=>r.arrayBuffer()),pega('rua.jpg').then(r=>r.blob()).then(b=>createImageBitmap(b,{imageOrientation:'flipY'}))]);
  const d=new DataView(bin),n=d.getUint32(0,true),ni=d.getUint32(4,true);let o=8;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(bin,o,n*3),3));o+=n*12;const no=new Int8Array(bin,o,n*4),nor=new Float32Array(n*3),cor=new Float32Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++){nor[i*3+k]=no[i*4+k]/127;cor[i*3+k]=(no[i*4+3]&255)/255}o+=n*4;
  g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('color',new T.BufferAttribute(cor,3));g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(bin,o,n*2),2,true));o+=n*4;g.setIndex(new T.BufferAttribute(new Uint32Array(bin,o,ni),1));
  const tx=new T.Texture(foto);tx.flipY=false;const cena=new T.Scene(),m=new T.Mesh(g,material(tx));m.castShadow=m.receiveShadow=true;cena.add(m);
  const s=new T.DirectionalLight(0xffffff,1);s.position.fromArray(SOL).normalize().multiplyScalar(34);s.position.x-=1;s.target.position.set(-1,0,1);cena.add(s.target);s.castShadow=true;s.shadow.mapSize.set(4096,4096);Object.assign(s.shadow.camera,{left:-19,right:19,top:16,bottom:-16,near:1,far:70});s.shadow.normalBias=.04;s.shadow.bias=-.0004;cena.add(s);re.shadowMap.autoUpdate=false;re.shadowMap.needsUpdate=true;
  const cam=new T.PerspectiveCamera(20,1,1,200),aux=new T.ShaderMaterial({vertexShader:'varying vec3 n;varying float z;void main(){n=normal;vec4 p=modelViewMatrix*vec4(position,1.);z=-p.z;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n;varying float z;void main(){gl_FragColor=vec4(normalize(n)*.5+.5,z/100.);}'});
  const A=new T.WebGLRenderTarget(4,4,{samples:4,minFilter:T.LinearFilter,magFilter:T.LinearFilter}),B=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter});A.texture.colorSpace=T.NoColorSpace;
  const fim=new T.ShaderMaterial({depthTest:false,uniforms:{a:{value:A.texture},b:{value:B.texture},p:{value:new T.Vector2()},g:{value:1},traco:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`uniform sampler2D a,b;uniform vec2 p;uniform float g,traco;varying vec2 u;
   float aresta(vec2 q){vec4 c=texture2D(b,q);vec2 x=vec2(p.x*g,0.),y=vec2(0.,p.y*g);vec4 l=texture2D(b,q-x),r=texture2D(b,q+x),t=texture2D(b,q+y),k=texture2D(b,q-y);vec3 n=c.xyz*2.-1.;
     float dn=max(max(1.-dot(n,l.xyz*2.-1.),1.-dot(n,r.xyz*2.-1.)),max(1.-dot(n,t.xyz*2.-1.),1.-dot(n,k.xyz*2.-1.)));
     float dz=max(abs(l.w+r.w-2.*c.w),abs(t.w+k.w-2.*c.w))*100.; if(c.w<.001)dn=0.;
     return max(smoothstep(.35,.75,dn)*.55,smoothstep(.10,.32,dz)*.9);}
   void main(){vec3 c=texture2D(a,u).rgb;float e=0.;vec2 h=p*.5;e+=aresta(u+h)+aresta(u-h)+aresta(u+vec2(h.x,-h.y))+aresta(u+vec2(-h.x,h.y));e*=.25*traco;gl_FragColor=vec4(mix(c,c*vec3(.30,.30,.42)+vec3(.03,.035,.07),clamp(e,0.,1.)),1.);}`});
  const tri=new T.Mesh(new T.PlaneGeometry(2,2),fim);tri.frustumCulled=false;const pos=new T.Scene();pos.add(tri);const fundo=new T.Color(),chao=new T.Color(.42,.43,.46),ceu=new T.Color(.66,.80,.88);
  const T2={re,cena,cam,fim,mede(w,h,dpr){re.setPixelRatio(dpr);re.setSize(w,h);const f=dpr<1.6?2:1.25,W=w*dpr*f|0,H=h*dpr*f|0;A.setSize(W,H);B.setSize(W,H);fim.uniforms.p.value.set(1/W,1/H);fim.uniforms.g.value=Math.max(1,.62*dpr*f);cam.aspect=w/h;cam.updateProjectionMatrix()},
    desenha(extra){const el=Math.asin(cam.getWorldDirection(new T.Vector3()).y*-1);fundo.copy(ceu).lerp(chao,Math.min(1,Math.max(0,(el-.2)/.25)));re.setClearColor(fundo,1);re.setRenderTarget(A);re.render(cena,cam);cena.overrideMaterial=aux;re.setClearColor(0,0);const v=extra?.visible;if(extra)extra.visible=false;re.setRenderTarget(B);re.render(cena,cam);if(extra)extra.visible=v;cena.overrideMaterial=null;re.setRenderTarget(null);re.render(pos,cam)}};
  T2.mede(w,h,dpr);return T2 }
