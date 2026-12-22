// Visual de desenho: luz em degraus, contorno grosso e formas juntas numa malha só.
import * as THREE from '../vendor/three.module.min.js';
const { PI, max, min } = Math;

// ---- luz em degraus ----
const DEGRAUS = new THREE.DataTexture(new Uint8Array([70, 70, 70, 70, 175, 255, 255, 255]), 8, 1, THREE.RedFormat); DEGRAUS.minFilter = DEGRAUS.magFilter = THREE.NearestFilter; DEGRAUS.needsUpdate = true;
export const toon = (o = {}) => new THREE.MeshToonMaterial({ gradientMap: DEGRAUS, ...o });
// cor por vértice, e o brilho noturno respeita essa cor
export const toonVivo = () => { const m = toon({ vertexColors: true }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= vColor.rgb;'); }; m.customProgramCacheKey = () => 'vivo'; return m; };

// ---- contorno: a mesma forma, inflada e vista por dentro ----
// "borda" é a direção em que cada canto cresce. Somar as normais das faces vizinhas evita frestas nas quinas.
export function comBorda(geo) {
  const p = geo.attributes.position, n = geo.attributes.normal, cantos = new Map(), ch = i => [0, 1, 2].map(k => Math.round(p.getComponent(i, k) * 500)).join();
  for (let i = 0; i < p.count; i++) { const k = ch(i), l = cantos.get(k) ?? cantos.set(k, []).get(k), v = new THREE.Vector3().fromBufferAttribute(n, i); if (!l.some(o => o.dot(v) > .97)) l.push(v); }
  const b = new Int8Array(p.count * 4), s = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { s.set(0, 0, 0); cantos.get(ch(i)).forEach(v => s.add(v)); s.clampLength(0, 1.74); b.set([s.x * 63, s.y * 63, s.z * 63, 0], i * 4); }
  geo.setAttribute('borda', new THREE.BufferAttribute(b, 4, true)); return geo;
}
export const contorno = (grossura, maximo) => new THREE.ShaderMaterial({
  side: THREE.BackSide, fog: true, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), cor: { value: new THREE.Color(0x1d1626) }, g: { value: grossura }, m: { value: maximo } },
  vertexShader: `attribute vec3 borda; uniform float g, m;
#include <fog_pars_vertex>
void main() {
  mat4 M = modelMatrix;
  #ifdef USE_INSTANCING
  M = M * instanceMatrix;
  #endif
  vec4 w = M * vec4(position, 1.);
  vec3 d = mat3(normalize(M[0].xyz + 1e-6), normalize(M[1].xyz + 1e-6), normalize(M[2].xyz + 1e-6)) * borda * 2.;
  w.xyz += d * clamp(distance(w.xyz, cameraPosition) * g, .012, m);
  vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`,
  fragmentShader: `uniform vec3 cor;
#include <fog_pars_fragment>
void main() { gl_FragColor = vec4(cor, 1.);
#include <colorspace_fragment>
#include <fog_fragment>
}`,
});
export const TRACO = contorno(.0036, .1), TRACO_FINO = contorno(.0026, .09);

// ---- formas ----
const g = geo => comBorda(geo.index ? geo.toNonIndexed() : geo);
export const BOX = g(new THREE.BoxGeometry(1, 1, 1)), CIL = g(new THREE.CylinderGeometry(1, 1, 1, 12)), TRONCO = g(new THREE.CylinderGeometry(.78, 1, 1, 12)), CONE = g(new THREE.CylinderGeometry(0, 1, 1, 7)), BOLA = g(new THREE.IcosahedronGeometry(1, 1)), BOLONA = g(new THREE.IcosahedronGeometry(1, 2)), ARO = g(new THREE.TorusGeometry(.36, .085, 6, 16).rotateY(PI / 2));
const reto = geo => { const q = geo.toNonIndexed(); q.computeVertexNormals(); return comBorda(q); };
export const CONE4 = reto(new THREE.CylinderGeometry(0, 1, 1, 4, 1).rotateY(PI / 4)), TELHA4 = reto(new THREE.CylinderGeometry(.7, 1, 1, 4, 1).rotateY(PI / 4));
export const PRISMA = (() => { // empena de telhado de duas águas
  const e = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-.5, 0), new THREE.Vector2(.5, 0), new THREE.Vector2(0, 1)]), { depth: 1, bevelEnabled: false }); e.translate(0, 0, -.5); return g(e);
})();
export const tom = (cor, f) => new THREE.Color(cor).multiplyScalar(f).getHex();

// Junta centenas de formas numa malha só, com cor por vértice.
export const VIDRO = 0x3d5168, JANELAS = [];
export class Lote3D {
  constructor(vidro = false) { this.p = []; this.n = []; this.c = []; this.b = []; this.vidro = vidro; this.traco = undefined; }
  põe(geo, x, y, z, sx, sy, sz, cor, ry = 0, rx = 0, rz = 0) {
    if (cor === VIDRO && !this.vidro) return JANELAS[JANELAS.n++ % 3 ? 0 : 1].põe(geo, x, y, z, sx, sy, sz, 0xffffff, ry, rx, rz); // janelas vão para malhas próprias, que acendem à noite
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sx, sy, sz));
    const f = geo.clone().applyMatrix4(m), P = f.attributes.position.array, N = f.attributes.normal.array, k = new THREE.Color(cor), B = geo.attributes.borda.array, v = new THREE.Vector3();
    const risca = this.traco ?? !(sy < .13 || min(sx, sy, sz) < .09); // pintura no chão e tinta na parede não levam contorno
    for (let i = 0; i < P.length; i++) { this.p.push(P[i]); this.n.push(N[i]); }
    for (let i = 0; i < P.length / 3; i++) { this.c.push(k.r, k.g, k.b); if (risca) { v.set(B[i * 4], B[i * 4 + 1], B[i * 4 + 2]).applyQuaternion(q); this.b.push(v.x, v.y, v.z, 0); } else this.b.push(0, 0, 0, 0); }
  }
  caixa(x, y, z, w, h, d, cor, ry, rx, rz) { this.põe(BOX, x, y + h / 2, z, w, h, d, cor, ry, rx, rz); }
  cil(x, y, z, r, h, cor, rx = 0, rz = 0) { this.põe(CIL, x, y + h / 2, z, r, h, r, cor, 0, rx, rz); }
  bola(x, y, z, rx, ry, rz, cor) { this.põe(BOLA, x, y, z, rx, ry, rz, cor); }
  malha(mat, traco = null) {
    const g = new THREE.BufferGeometry(), F = (n, a) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, 3)); F('position', this.p); F('normal', this.n); F('color', this.c); g.setAttribute('borda', new THREE.BufferAttribute(new Int8Array(this.b), 4, true));
    const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; this.p = this.n = this.c = this.b = null;
    if (traco) { const o = m.traco = new THREE.Mesh(g, traco); o.matrixAutoUpdate = false; m.add(o); } return m;
  }
}
JANELAS.push(new Lote3D(true), new Lote3D(true)); JANELAS.n = 0;
