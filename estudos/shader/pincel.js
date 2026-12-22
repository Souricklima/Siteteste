// Shader de desenho: transforma qualquer imagem (ou quadro 3D) em ilustração.
// Passos: direção das formas -> limpeza (Kuwahara) -> traço -> pinceladas, cor chapada, retícula na luz e hachura na sombra.
const VERT = `#version 300 es
void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;
const TOPO = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D A, B, C; uniform vec2 R; uniform float U;
float lum(vec3 c){ return dot(c, vec3(.299, .587, .114)); }
float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + 1.), f.x), f.y); }
// direção ao longo da forma (xy), força da borda (z) e quanto ela é definida (w)
vec4 eixo(vec3 t){ float d = sqrt(max((t.x - t.z) * (t.x - t.z) + 4. * t.y * t.y, 0.)), g = .5 * (t.x + t.z + d), m = .5 * (t.x + t.z - d);
  vec2 v = vec2(g - t.x, -t.y); if (dot(v, v) < 1e-12) v = t.x >= t.z ? vec2(0, 1) : vec2(1, 0); return vec4(normalize(v), sqrt(max(g, 0.)), (g - m) / (g + m + 1e-4)); }
`;

const DIRECAO = TOPO + `void main(){ vec2 p = gl_FragCoord.xy, e = vec2(U, 0.);
  #define S(x, y) texture(A, (p + vec2(x, y) * U) / R).rgb
  vec3 gx = (S(1, -1) + 2. * S(1, 0) + S(1, 1) - S(-1, -1) - 2. * S(-1, 0) - S(-1, 1)) * .25, gy = (S(-1, 1) + 2. * S(0, 1) + S(1, 1) - S(-1, -1) - 2. * S(0, -1) - S(1, -1)) * .25;
  o = vec4(dot(gx, gx), dot(gx, gy), dot(gy, gy), 1.); }`;

const BORRA = TOPO + `uniform vec2 D; uniform float G; void main(){ vec4 s = vec4(0.); float w = 0.;
  for (int i = -12; i <= 12; i++) { float x = float(i) / 12. * 2.5, k = exp(-.5 * x * x); s += k * texture(A, (gl_FragCoord.xy + D * x * G * U) / R); w += k; } o = s / w; }`;

// Kuwahara anisotrópico: apaga textura miúda e guarda as bordas, já no sentido da forma
const LIMPA = TOPO + `uniform float RAIO; void main(){
  vec2 p = gl_FragCoord.xy; vec4 e = eixo(texture(B, p / R).xyz); float r = max(RAIO * U, 1.), a = r * (1. + e.w), b = r / (1. + e.w);
  vec4 m[8]; vec3 s[8]; for (int k = 0; k < 8; k++) { m[k] = vec4(0.); s[k] = vec3(0.); }
  const int N = 7;
  for (int j = -N; j <= N; j++) for (int i = -N; i <= N; i++) {
    vec2 v = vec2(i, j) / float(N); float q = dot(v, v); if (q > 1.) continue;
    vec3 c = texture(A, (p + e.xy * v.x * a + vec2(-e.y, e.x) * v.y * b) / R).rgb; float g = exp(-3.125 * q), w[8], t = 0.; vec2 u = v * 2.;
    float vx = .33 - .377 * u.x * u.x, vy = .33 - .377 * u.y * u.y, z;
    z = max(0., u.y + vx); t += w[0] = z * z; z = max(0., -u.x + vy); t += w[2] = z * z; z = max(0., -u.y + vx); t += w[4] = z * z; z = max(0., u.x + vy); t += w[6] = z * z;
    u = .70710678 * vec2(u.x - u.y, u.x + u.y); vx = .33 - .377 * u.x * u.x; vy = .33 - .377 * u.y * u.y;
    z = max(0., u.y + vx); t += w[1] = z * z; z = max(0., -u.x + vy); t += w[3] = z * z; z = max(0., -u.y + vx); t += w[5] = z * z; z = max(0., u.x + vy); t += w[7] = z * z;
    for (int k = 0; k < 8; k++) { float f = w[k] * g / t; m[k] += vec4(c * f, f); s[k] += c * c * f; } }
  vec4 f = vec4(0.); for (int k = 0; k < 8; k++) { vec3 c = m[k].rgb / m[k].w, d = abs(s[k] / m[k].w - c * c); float w = 1. / (1. + pow(900. * (d.r + d.g + d.b), 4.)); f += vec4(c * w, w); }
  o = vec4(f.rgb / f.w, 1.); }`;

// Traço: procura a borda atravessando a forma e junta ao longo dela, para sair linha comprida de pincel
const TRACO = TOPO + `uniform float GROSSO; void main(){
  vec2 p = gl_FragCoord.xy; float soma = 0., peso = 0.;
  for (int s = -1; s <= 1; s += 2) { vec2 q = p, ant = eixo(texture(B, p / R).xyz).xy * float(s);
    for (int k = 0; k < 9; k++) { vec4 e = eixo(texture(B, q / R).xyz); vec2 t = dot(e.xy, ant) < 0. ? -e.xy : e.xy, n = vec2(-t.y, t.x); ant = t;
      float c = 0., f = 0., wc = 0., wf = 0.; float g = GROSSO * U * (.7 + .7 * ruido(q / (46. * U)));
      for (int i = -6; i <= 6; i++) { float x = float(i) * .5; vec3 z = texture(A, (q + n * x * g) / R).rgb; float l = lum(z) * .8 + z.g * .2, a = exp(-.5 * x * x), b = exp(-.5 * x * x / 2.56); c += l * a; wc += a; f += l * b; wf += b; }
      float w = exp(-float(k * k) / 40.); soma += w * (c / wc - .985 * f / wf); peso += w; q += t * 1.6 * U; } }
  float d = soma / peso, linha = d > .004 ? 0. : 1. - exp(-pow((.004 - d) * 62., 2.)); o = vec4(linha, 0., 0., 1.); }`;

const FINAL = TOPO + `uniform sampler2D T, F, L; uniform float TRAMA, PONTO, TAM, FORCA, CHAPADO, TINTA, COR;
  vec3 satura(vec3 c, float k){ return clamp(mix(vec3(lum(c)), c, k), 0., 1.); }
  // luz em poucos degraus, como tinta que já vem pronta do pote
  vec3 chapa(vec3 c, float n){ float v = max(c.r, max(c.g, c.b)), q = v * 5.5 + n, d = (floor(q) + smoothstep(.38, .62, fract(q)) - .02) / 5.5; return c * mix(1., clamp(d, .07, 1.) / max(v, .02), CHAPADO); }
  // uma camada de pinceladas: cada célula tem uma, com cor de um ponto só da imagem
  vec4 camada(vec2 p, float cel, float comp, float larg, float sem, out float alt){
    vec2 g = floor(p / cel); float melhor = -1.; vec4 r = vec4(0.); alt = .5;
    for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
      vec2 c = g + vec2(i, j), k = h2(c + sem), s = (c + .15 + .7 * k) * cel; vec4 e = eixo(texture(B, s / R).xyz);
      float solto = (ruido(s / (190. * U)) - .5) * 2.6 + .5, quer = smoothstep(.02, .09, e.z); vec2 livre = vec2(cos(solto), sin(solto)); if (dot(livre, e.xy) < 0.) livre = -livre;
      vec2 t = normalize(mix(livre, e.xy, quer)), d = p - s; float giro = (k.x - .5) * .5; t = mat2(cos(giro), sin(giro), -sin(giro), cos(giro)) * t;
      float encolhe = mix(1., .62, smoothstep(.08, .3, e.z)), u = dot(d, t) / (comp * encolhe), v = dot(d, vec2(-t.y, t.x)) / (larg * encolhe);
      float cerda = ruido(vec2(v * 6. + k.x * 90., u * 1.3 + k.y * 50.)); float m = max(abs(v) + (cerda - .5) * .35, abs(u) + (cerda - .5) * .75 + v * v * .25);
      float ordem = h1(c * 1.7 + sem + 9.); if (m < .92 && ordem > melhor) { melhor = ordem; alt = cerda * .75 + (1. - abs(v)) * .25; vec3 z = texture(A, clamp(s / R, 0., 1.)).rgb; r = vec4(chapa(z, (k.y - .5) * .35) * (1. + (k.x - .5) * .11 * FORCA), 1.); } }
    return r; }
  void main(){
    vec2 p = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y); vec3 fino = texture(A, p / R).rgb, cru = texture(F, p / R).rgb; fino = mix(fino, cru, smoothstep(.16, .34, distance(cru, fino))); // pupila e detalhe pequeno voltam
    vec3 base = chapa(fino, (ruido(p / (9. * U)) - .5) * .25); vec4 e = eixo(texture(B, p / R).xyz);
    float k = TAM * U, a1, a2; vec4 grande = camada(p, 15. * k, 27. * k, 9.5 * k, 0., a1), miuda = camada(p, 6.5 * k, 12. * k, 4. * k, 40., a2);
    // pincel grande só onde a cor dele bate com a do lugar; perto de detalhe entra o pincel fino, e no miúdo fica o desenho limpo
    float eg = grande.a * (1. - smoothstep(.10, .24, distance(grande.rgb, base))), em = miuda.a * (1. - smoothstep(.13, .30, distance(miuda.rgb, base)));
    vec3 c = mix(base, miuda.rgb, em * FORCA); float alt = mix(.5, a2, em); c = mix(c, grande.rgb, eg * FORCA); alt = mix(alt, a1, eg);
    c *= 1. + (alt - .5) * .26 * FORCA; c = satura(c, COR);
    // trama de ilustração: na foto, luz e sombra saem da comparação com a vizinhança; no motor 3D viriam direto da luz da cena
    float perto = lum(fino), longe = lum(texture(L, p / R).rgb), dif = (perto - longe) / (longe + .12), brilho = max(fino.r, max(fino.g, fino.b));
    float luz = smoothstep(-.12, .35, dif) * smoothstep(.3, .55, brilho), sombra = clamp(smoothstep(.03, .36, -dif) + .22 * smoothstep(.55, .25, brilho), 0., 1.) * smoothstep(.05, .16, brilho), passo = PONTO * U;
    vec2 q = mat2(.7071, .7071, -.7071, .7071) * p / passo, m = fract(q) - .5; float raio = mix(.2, .36, luz), af = .75 / passo;
    float ponto = 1. - smoothstep(raio - af, raio + af, length(m)); c = mix(c, 1. - (1. - c) * (1. - vec3(.40, .36, .28)), ponto * luz * TRAMA);
    float onda = abs(fract(q.y * .92 + (ruido(p / (30. * U)) - .5) * .25) - .5) * 2., risca = 1. - smoothstep(.24 + .26 * sombra - 2. * af, .24 + .26 * sombra + 2. * af, onda);
    c = mix(c, c * c * vec3(.72, .42, .46) + c * vec3(.22, .10, .14), risca * smoothstep(.12, .55, sombra) * .85 * TRAMA);
    float l = texture(T, p / R).r, seco = ruido(vec2(dot(p, e.xy) / 14., dot(p, vec2(-e.y, e.x)) / 1.6) / U); l = smoothstep(.22, .55, l * (.72 + .5 * seco)) * TINTA;
    vec3 nanquim = mix(vec3(.09, .04, .12), c * vec3(.42, .34, .38), .6 + .25 * TRAMA); c = mix(c, nanquim, clamp(l, 0., 1.));
    c *= 1. + (ruido(p / (1.7 * U)) - .5) * .05 * FORCA; o = vec4(c, 1.); }`;

export function criaPincel(canvas) {
  const gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false });
  if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) return null;
  const programa = fonte => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, fonte]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); return p;
  };
  const P = { direcao: programa(DIRECAO), borra: programa(BORRA), limpa: programa(LIMPA), traco: programa(TRACO), final: programa(FINAL) };
  gl.bindVertexArray(gl.createVertexArray());
  let W = 0, H = 0, un = 1, foto = null, alvos = {}, sujo = true, traco = -1;
  const textura = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  const alvo = () => { const t = textura(), f = gl.createFramebuffer(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, W, H, 0, gl.RGBA, gl.HALF_FLOAT, null); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f }; };
  function roda(p, para, tex, nums = {}) {
    gl.useProgram(p); gl.bindFramebuffer(gl.FRAMEBUFFER, para ? para.f : null); gl.viewport(0, 0, W, H); const L = n => gl.getUniformLocation(p, n);
    Object.entries(tex).forEach(([n, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(L(n), i); });
    gl.uniform2f(L('R'), W, H); gl.uniform1f(L('U'), un); for (const [n, v] of Object.entries(nums)) Array.isArray(v) ? gl.uniform2f(L(n), ...v) : gl.uniform1f(L(n), v);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  return {
    imagem(img, unidade = img.height / 941) { // unidade: 1 quando a imagem tem 941 de altura
      un = unidade;
      if (img.width !== W || img.height !== H) { W = canvas.width = img.width; H = canvas.height = img.height; for (const a of Object.values(alvos)) { gl.deleteTexture(a.t); gl.deleteFramebuffer(a.f); } alvos = { a: alvo(), b: alvo(), fino: alvo(), limpo: alvo(), longe: alvo(), traco: alvo() }; }
      if (foto) gl.deleteTexture(foto); foto = textura(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); sujo = true;
    },
    pinta(v) { // v: trama, ponto, tam, forca, contorno, chapado, cor
      const { a, b, fino, limpo } = alvos;
      if (sujo) {
        const flui = (de, g) => { roda(P.direcao, a, { A: de }); roda(P.borra, b, { A: a.t }, { D: [1, 0], G: g }); roda(P.borra, a, { A: b.t }, { D: [0, 1], G: g }); };
        flui(foto, 2.2); roda(P.limpa, fino, { A: foto, B: a.t }, { RAIO: 3.2 }); flui(fino.t, 3); roda(P.limpa, limpo, { A: fino.t, B: a.t }, { RAIO: 3.4 }); roda(P.borra, b, { A: limpo.t }, { D: [1, 0], G: 26 }); roda(P.borra, alvos.longe, { A: b.t }, { D: [0, 1], G: 26 }); sujo = false; traco = -1;
      }
      const g = 0.65 + v.contorno * 1.05; if (traco !== g) { roda(P.traco, alvos.traco, { A: limpo.t, B: a.t }, { GROSSO: g }); traco = g; }
      roda(P.final, null, { A: limpo.t, B: a.t, T: alvos.traco.t, F: foto, L: alvos.longe.t }, { TRAMA: v.trama, PONTO: v.ponto, TAM: v.tam, FORCA: v.forca, CHAPADO: v.chapado, TINTA: Math.min(1, v.contorno * 2), COR: v.cor });
    },
  };
}
