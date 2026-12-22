// Material: luz quente macia, sombra vinho de borda dura, hachura fina só na sombra. Sem contorno preto.
import * as T from 'three';
export const SOL=[-.42,.6,.78];
export function tinta(mapa,{luz=[1.24,1.14,.99],baixo=[.58,.36,.46],alto=[.80,.62,.68]}={}){const m=new T.ShaderMaterial({lights:true,vertexColors:true,
  uniforms:T.UniformsUtils.merge([T.UniformsLib.lights,{mapa:{value:null},sol:{value:new T.Vector3(...SOL).normalize()},hach:{value:1},luz:{value:new T.Vector3(...luz)},baixo:{value:new T.Vector3(...baixo)},alto:{value:new T.Vector3(...alto)}}]),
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
  vN=normalize(mat3(modelMatrix)*normal);vP=(modelMatrix*vec4(position,1.)).xyz;}`,
  fragmentShader:`uniform sampler2D mapa;uniform vec3 sol,luz,baixo,alto;uniform float hach;varying vec2 vU;varying vec3 vN,vP,vC;
  #include <common>
  #include <packing>
  #include <lights_pars_begin>
  #include <shadowmap_pars_fragment>
  #include <shadowmask_pars_fragment>
  void main(){vec3 n=normalize(vN),o=normalize(cameraPosition-vP),c=texture2D(mapa,vU).rgb;
    float s=getShadowMask(),d=dot(n,sol),l=smoothstep(-.35,.95,d)*.55+smoothstep(.02,.2,d)*.45; l=min(l,mix(.2+.25*max(0.,n.y),1.,s));
    float ao=pow(clamp(vC.r,0.,1.),1.25);
    vec3 sombra=mix(baixo,alto,.5+.5*n.y);
    vec3 k=c*mix(sombra,luz,l); k*=mix(vec3(.44,.20,.28),vec3(1.),smoothstep(0.,.82,ao));
    vec3 a=abs(n);vec2 q=a.z>a.x&&a.z>a.y?vP.xy:a.x>a.y?vP.zy:vP.xz; float h=sin((q.x*.72+q.y)*96.),aa=fwidth((q.x*.72+q.y)*96.);
    k*=1.-hach*.11*smoothstep(.0,.5,h)*(1.-smoothstep(1.2,2.6,aa))*(1.-smoothstep(.3,.72,l*ao));
    float r=pow(1.-max(0.,dot(n,o)),3.);k+=r*(.10*vec3(1.,.55,.42)*(1.-l)+.13*vec3(1.,.86,.62)*l)*ao;
    float y=dot(k,vec3(.3,.59,.11));k=mix(vec3(y),k,1.1);
    gl_FragColor=vec4(k,1.);}`});mapa.colorSpace=T.NoColorSpace;mapa.anisotropy=8;mapa.needsUpdate=true;m.uniforms.mapa.value=mapa;return m}
