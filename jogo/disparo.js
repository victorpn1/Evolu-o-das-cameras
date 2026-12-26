// A foto: redesenha a cena várias vezes durante a exposição e soma tudo, como o filme faz com a luz.
//
// Cada passada olha de um ponto diferente do vidro da lente (desfoque de verdade), num instante diferente (borrão de
// movimento, rastro de carro, água lisa) e com a mão tremendo um pouco. Depois vêm o filme ou o sensor: exposição, cor,
// grão ou ruído, vinheta e os defeitos da câmera. O visor usa a mesma conta numa passada só.
import * as THREE from "three";
import { TEMPO } from "./passeios/base.js";
import { naFoto, noOlho } from "./passeios/chuva.js";
import { evCamera } from "./camera-foto.js";
import { antesDoQuadro } from "./qualidade.js";

const VERT = `varying vec2 q; void main(){ q = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
const quadroTela = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), cenaTela = new THREE.Scene(), camTela = new THREE.Camera(); quadroTela.frustumCulled = false; cenaTela.add(quadroTela);
function pintar(r, m, alvo) { quadroTela.material = m; const a = r.autoClear; r.setRenderTarget(alvo); r.autoClear = false; r.render(cenaTela, camTela); r.autoClear = a; }
const passe = (uniforms, frag, extra = {}) => new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: frag, depthTest: false, depthWrite: false, toneMapped: false, ...extra });

const PROF = `uniform sampler2D prof; uniform float perto, longe; float dist(vec2 p){ float z = texture2D(prof, p).r; return perto * longe / max(longe - z * (longe - perto), 1e-6); }`;
// raio do disco de desfoque, em frações da altura da imagem. k = f² / (2 N (s - f) h), tudo em metros
const DISCO = `uniform float k, foco; float disco(float d){ return k * (d - foco) / d; }`;
const DESFOQUE = `const float OURO = 2.39996; vec3 borrar(sampler2D m, vec2 p, float asp, float maxr, float giro){
  float dc = dist(p), rc = clamp(abs(disco(dc)), 0., maxr); vec3 s = min(texture2D(m, p).rgb, vec3(60.)); float w = 1.;
  for (int i = 1; i < TAPS; i++) { float a = float(i) * OURO + giro, r = sqrt(float(i) / float(TAPS)) * maxr; vec2 u = p + vec2(cos(a) / asp, sin(a)) * r; float d = dist(u), ru = clamp(abs(disco(d)), 0., maxr); if (d > dc) ru = min(ru, max(rc, .0)); float o = smoothstep(r - maxr * .12 - .0006, r + .0004, ru); s += min(texture2D(m, u).rgb, vec3(60.)) * o; w += o; }
  return s / w; }`;
const ACES = `vec3 aces(vec3 c){ c *= 1. / .6; c = mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777) * c; vec3 a = c * (c + .0245786) - .000090537, b = c * (.983729 * c + .4329510) + .238081; c = a / b; return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602) * c, 0., 1.); }
  vec3 srgb(vec3 c){ return mix(pow(max(c, 0.), vec3(.41666)) * 1.055 - .055, c * 12.92, vec3(lessThanEqual(c, vec3(.0031308)))); }
  float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }`;

const alvoHDR = (w, h, prof = true) => { const a = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 0 }); if (prof) { a.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); } return a; };
export const GRADE = { w: 48, h: 32 };

// focal em mm; quadro w x h em mm; devolve a abertura vertical em graus
const fovDe = (altMm, focal) => 2 * Math.atan(altMm / (2 * focal)) * 180 / Math.PI;
const kDisco = (focal, n, foco, altMm) => { const f = focal / 1000, s = Math.max(foco, f * 1.05); return f * f / (2 * n * (s - f) * altMm / 1000); };

export function criarDisparo({ renderer, lugar, cena, camera }) {
  const u = { cor: { value: null }, prof: { value: null }, perto: { value: camera.near }, longe: { value: camera.far }, k: { value: 0 }, foco: { value: 5 }, asp: { value: 1.5 }, maxr: { value: .03 }, giro: { value: 0 }, ganho: { value: 1 } };
  // ---------- visor ----------
  const uv = { ...u, modo: { value: 0 }, escuro: { value: 0 }, prisma: { value: 0 }, ruido: { value: 0 }, tempo: TEMPO, sujo: { value: 0 }, pb: { value: 0 }, medir: { value: 1 } };
  const mVisor = passe(uv, `#define TAPS 40\nvarying vec2 q; uniform sampler2D cor; uniform float asp, maxr, giro, ganho, escuro, prisma, ruido, tempo, sujo, pb; uniform int modo; ${PROF} ${DISCO} ${DESFOQUE} ${ACES}
    void main(){ vec2 p = q; vec3 c; vec2 z = (q - .5) * vec2(asp, 1.);
      if (modo == 2) { c = texture2D(cor, p).rgb; // telemétrica: a imagem dupla no retângulo do meio
        if (abs(z.x) < .075 && abs(z.y) < .045) { float d = dist(vec2(.5)), e = clamp((1. / dist(p) - 1. / foco) * .045, -.07, .07); c = mix(c, texture2D(cor, p + vec2(e / asp, 0.)).rgb, .5) * vec3(1.12, 1.06, .72) * 1.05; } }
      else if (modo == 1) { c = texture2D(cor, p).rgb; }
      else { c = borrar(cor, p, asp, maxr, giro);
        if (modo == 3) { float r = length(z); if (r < .062) { float e = clamp(disco(dist(p)) * 1.3, -.05, .05); c = texture2D(cor, p + vec2((q.y > .5 ? e : -e) / asp, 0.)).rgb; } if (abs(r - .062) < .0012) c *= .45; if (abs(r - .105) < .0012) c *= .6; if (r > .062 && r < .105) { float g = h(floor(z * 260.)) - .5; c = texture2D(cor, p + g * abs(disco(dist(p))) * .8).rgb; } } }
      c *= ganho; if (sujo > 0.) c = mix(c, vec3(dot(c, vec3(.33))) + .12, sujo * .45);
      c = aces(c); if (ruido > 0.) c += (h(q * 913. + fract(tempo)) - .5) * ruido;
      if (prisma > 0.) c *= 1. - .82 * smoothstep(.07, .0, abs(q.x - .34 - .05 * sin(q.y * 7.))) - .3 * smoothstep(.5, .8, n2(q * 5.));
      if (pb > 0.) c = vec3(dot(c, vec3(.3, .59, .11)));
      c *= 1. - escuro * dot(z, z) * 1.1; gl_FragColor = vec4(srgb(max(c, 0.)), 1.); }`);
  // ---------- fotômetro e distância: uma grade pequena, lida de volta ----------
  const grade = new THREE.WebGLRenderTarget(GRADE.w, GRADE.h, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
  const mGrade = passe(u, `varying vec2 q; uniform sampler2D cor; ${PROF} void main(){ vec3 s = vec3(0.); for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) s += min(texture2D(cor, q + (vec2(float(i), float(j)) - 1.5) / 4. / vec2(${GRADE.w}., ${GRADE.h}.)).rgb, vec3(8.)); gl_FragColor = vec4(dot(s / 16., vec3(.2126, .7152, .0722)), dist(q), 0., 1.); }`, { blending: THREE.NoBlending });
  const lido = new Float32Array(GRADE.w * GRADE.h * 4); let lendo = false;
  const leitura = { ev: lugar.ev, dist: 5 };
  function interpretar() {
    let s = 0, w = 0; for (let j = 0; j < GRADE.h; j++) for (let i = 0; i < GRADE.w; i++) { const x = (i + .5) / GRADE.w - .5, y = (j + .5) / GRADE.h - .5, p = Math.exp(-(x * x + y * y) * 7), l = lido[(j * GRADE.w + i) * 4]; s += Math.log2(Math.max(l, 1e-4)) * p; w += p; }
    // como fotômetro de verdade, ele quer tudo cinza-médio; a metade do caminho deixa a noite com cara de noite
    leitura.ev = lugar.ev + THREE.MathUtils.clamp((s / w - Math.log2(.17)) * .55, -2.2, 2.2);
    const c = []; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 0; i++) c.push(lido[((GRADE.h / 2 + j) * GRADE.w + GRADE.w / 2 + i) * 4 + 1]); c.sort((a, b) => a - b); leitura.dist = c[1];
  }
  let vis = null, quadros = 0;
  // Prepara a câmera 3D para a foto: ângulo, meia quadro virado, etc.
  const cam = new THREE.PerspectiveCamera(50, 1.5, camera.near, camera.far);
  // Desenha o visor num retângulo da tela (pixels CSS). v: { rx, ry, rw, rh, focal, altMm, asp, n, foco, modo, folga, ... }
  function visor(v) {
    const pr = renderer.getPixelRatio(), W = Math.max(64, Math.round(v.rw * pr)), H = Math.max(64, Math.round(v.rh * pr)); if (!vis || vis.width !== W || vis.height !== H) { vis?.depthTexture.dispose(); vis?.dispose(); vis = alvoHDR(W, H); }
    cam.position.copy(camera.position); cam.quaternion.copy(camera.quaternion); cam.fov = fovDe(v.altMm, v.focal) * 1; if (v.folga) cam.fov = 2 * Math.atan(Math.tan(cam.fov * Math.PI / 360) * v.folga) * 180 / Math.PI; cam.aspect = v.asp; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    antesDoQuadro(renderer, cena, cam, quadros++); for (const e of lugar.espelhos) e.refletir(renderer, cam);
    renderer.setRenderTarget(vis); renderer.clear(); renderer.render(cena, cam);
    u.cor.value = vis.texture; u.prof.value = vis.depthTexture; u.asp.value = v.asp; u.foco.value = v.foco; u.k.value = kDisco(v.focal, v.n, v.foco, v.altMm); u.maxr.value = Math.min(.05, Math.max(.001, u.k.value * 1.2, Math.abs(u.k.value * (v.foco - .8) / .8))); u.giro.value = 0;
    uv.modo.value = v.modo; uv.ganho.value = v.ganho; uv.escuro.value = v.escuro; uv.prisma.value = v.prisma ? 1 : 0; uv.ruido.value = v.ruido || 0; uv.sujo.value = v.sujo || 0; uv.pb.value = 0;
    if (!lendo && v.medir) { lendo = true; pintar(renderer, mGrade, grade); renderer.readRenderTargetPixelsAsync(grade, 0, 0, GRADE.w, GRADE.h, lido).then(interpretar).catch(() => {}).finally(() => { lendo = false; }); }
    renderer.setRenderTarget(null); renderer.setViewport(0, 0, innerWidth, innerHeight); renderer.setClearColor(0x050505); renderer.clear();
    renderer.setViewport(v.rx, innerHeight - v.ry - v.rh, v.rw, v.rh); pintar(renderer, mVisor, null); renderer.setViewport(0, 0, innerWidth, innerHeight);
  }
  // Espera a leitura do fotômetro (para a primeira medida ao erguer a câmera)
  function medirJa() { if (!vis) return; pintar(renderer, mGrade, grade); renderer.readRenderTargetPixels(grade, 0, 0, GRADE.w, GRADE.h, lido); renderer.setRenderTarget(null); interpretar(); }

  // ---------- a foto ----------
  const flash = new THREE.PointLight(0xf4f8ff, 0, 0, 2); cena.add(flash);
  const mSub = passe({ ...u, peso: { value: 1 } }, `#define TAPS 14\nvarying vec2 q; uniform sampler2D cor; uniform float asp, maxr, giro, peso; ${PROF} ${DISCO} ${DESFOQUE} void main(){ gl_FragColor = vec4(borrar(cor, q, asp, maxr, giro) * peso, 1.); }`, { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
  const uf = { soma: { value: null }, asp: u.asp, px: { value: new THREE.Vector2() }, ganho: { value: 1 }, vinheta: { value: 0 }, grao: { value: 0 }, tamGrao: { value: 1 }, corGrao: { value: 0 }, look: { value: 0 }, sem: { value: 0 }, brilho: { value: 0 }, vaza: { value: 0 }, manchas: { value: 0 }, macio: { value: 0 } };
  const mFinal = passe(uf, `varying vec2 q; uniform sampler2D soma; uniform vec2 px; uniform float asp, ganho, vinheta, grao, tamGrao, corGrao, sem, brilho, vaza, manchas, macio; uniform int look; ${ACES}
    vec3 ler(vec2 p){ return texture2D(soma, p).rgb; } vec3 halo(float r){ vec3 s = vec3(0.); for (int i = 0; i < 28; i++) { float a = float(i) * 2.39996, d = sqrt((float(i) + .5) / 28.) * r; s += min(ler(clamp(q + vec2(cos(a) / asp, sin(a)) * d, .002, .998)), vec3(30.)); } return s / 28.; }
    void main(){ vec2 z = (q - .5) * vec2(asp, 1.); float r2 = dot(z, z) / (.25 * (asp * asp + 1.));
      vec3 c = ler(q); if (macio > 0.) { vec2 e = px * macio * (.4 + r2); c = c * .4 + (ler(q + vec2(e.x, 0.)) + ler(q - vec2(e.x, 0.)) + ler(q + vec2(0., e.y)) + ler(q - vec2(0., e.y))) * .15; }
      c = mix(c, halo(.03), .05 + brilho * .22); if (brilho > 0.) c = mix(c, halo(.16), brilho * .4) + brilho * .035;
      if (look > 1) { float v = max(0., dot(halo(.02), vec3(.33)) * ganho - 1.6); c += vec3(1., .28, .08) * min(v, 3.) * .06 / max(ganho, 1e-6); } // halação do filme
      c *= ganho * mix(1., pow(max(1. - r2 * .55, 0.), 2.), vinheta);
      if (vaza > 0.) { float f = smoothstep(.2, 0., q.x + .08 * sin(q.y * 6. + sem)) + .7 * smoothstep(.1, 0., 1. - q.y + .05 * sin(q.x * 9. + sem)); c += vec3(1.5, .5, .12) * f * vaza; }
      float lum; 
      if (look == 1) { c = min(c, vec3(1.25)); } // CCD: estoura seco
      c = aces(c); vec3 g = srgb(c); lum = dot(g, vec3(.299, .587, .114));
      if (look == 1) { g = mix(vec3(lum), g, 1.2); g = (g - .5) * 1.1 + .5; g += vec3(.012, 0., .02) * (1. - lum); }
      else if (look == 2) { g = mix(vec3(lum), g, 1.28); g = mix(g, g * g * (3. - 2. * g), .5); g *= vec3(1.02, 1., .97); } // cor 100
      else if (look == 3) { g = mix(vec3(lum), g, 1.05); g = g * .93 + .045; g += vec3(.03, .012, -.03) * lum + vec3(-.012, .01, .012) * (1. - lum); } // cor 400
      else if (look == 4) { g = mix(vec3(lum), g, .92); g = (g - .5) * 1.14 + .52; g += vec3(-.02, .035, .015) * (1. - lum) + vec3(.03, .005, -.04) * lum; } // cor 1600
      else if (look == 5) { float m = dot(srgb(c * vec3(1.05, .95, .8)), vec3(.38, .47, .15)); m = mix(m, m * m * (3. - 2. * m), .75); g = vec3(m) * vec3(1.01, 1., .975); } // preto e branco
      else if (look == 6) { g = mix(vec3(lum), g, .82); g = g * .84 + vec3(.1, .095, .1); g += vec3(.02, .015, -.045) * lum + vec3(-.02, .02, .045) * (1. - lum); } // instantânea
      vec2 pg = q / px / tamGrao + sem; float a = (n2(pg) + n2(pg * 1.9 + 31.) * .6) / 1.6 - .5; vec3 gg = vec3(a) + corGrao * (vec3(n2(pg * .8 + 7.), n2(pg * .8 + 51.), n2(pg * .8 + 93.)) - .5) * .9; g += gg * grao * (look > 1 ? .35 + 1.3 * lum * (1. - lum) * 2. : 1.2 - lum * .7);
      if (manchas > 0.) for (int i = 0; i < 7; i++) { vec2 m = vec2(h(vec2(float(i), 3.)), h(vec2(float(i), 9.))), d = (q - m) * vec2(asp, 1.); g *= 1. - .5 * manchas * smoothstep(.013, .005, length(d)); }
      gl_FragColor = vec4(clamp(g, 0., 1.), 1.); }`, { blending: THREE.NoBlending });
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  const eixo = new THREE.Vector3(), base = new THREE.Vector3(), qBase = new THREE.Quaternion(), qDelta = new THREE.Quaternion(), eDelta = new THREE.Euler(0, 0, 0, "YXZ");

  // o: { perfil, focal, n, t, iso, foco, flash, tripe, retrato, filme, T, giro: [guinada, arfagem] em rad/s, dia: texto do carimbo, lado }
  // aoPasso(i, K): chamado entre as passadas, para a tela não travar. Devolve { canvas, notas }.
  async function fotografar(o, aoPasso = null) {
    const p = o.perfil, asp0 = p.w / p.h, vira = o.retrato, asp = vira ? 1 / asp0 : asp0, altMm = vira ? p.w : p.h, lado = o.lado || (p.tipo === "digital" && p.mp < 2 ? 900 : 1200);
    const W = Math.round(asp >= 1 ? lado : lado * asp), H = Math.round(asp >= 1 ? lado / asp : lado), t = p.defeitos.has("lentas") && o.t >= 1 / 30 ? o.t * 2.8 : o.t, def = p.defeitos;
    const sub = alvoHDR(W, H), soma = alvoHDR(W, H, false), saida = new THREE.WebGLRenderTarget(W, H, { depthBuffer: false });
    const c = new THREE.PerspectiveCamera(fovDe(altMm, o.focal), asp, camera.near, camera.far); base.copy(camera.position); qBase.copy(camera.quaternion);
    const raio = o.focal / 2000 / o.n, k1 = kDisco(o.focal, o.n, o.foco, altMm), grande = k1 * Math.max(1, Math.abs(o.foco - 1) / 1);
    const K = o.passadas || (t > 1 / 4 ? 64 : grande > .012 || t > 1 / 30 ? 40 : 20), sobra = lugar.ev - evCamera(o.n, t, o.iso),
      // negativo aguenta luz de sobra, e o laboratório corrige na cópia; sombra que não entrou no filme não volta
      ganho = Math.pow(2, p.tipo === "filme" ? sobra > 0 ? sobra * .38 : sobra * .85 : sobra), gn = p.gn || 11, dFlash = o.distFlash || o.foco,
      // o flash que mede a própria luz corta antes, quando o assunto está perto; o da descartável solta tudo sempre
      potencia = p.dosa ? Math.min(1, (dFlash * o.n) ** 2 / (gn * gn * o.iso / 100)) : 1;
    const treme = o.tripe ? 0 : .02 * Math.pow(2, -p.lente.is) * (.7 + Math.random() * .6), ang = Math.random() * 6.28, ondas = [Math.random() * 6, Math.random() * 6], pan = o.giro && !o.tripe ? o.giro : [0, 0];
    const antigaLimpa = renderer.getClearColor(new THREE.Color()), sombra = renderer.shadowMap;
    renderer.setRenderTarget(soma); renderer.setClearColor(0, 0); renderer.clear(); renderer.setRenderTarget(null);
    let grelha = null;
    for (let i = 0; i < K; i++) {
      const f = (i + .5) / K, dt = f * t; TEMPO.value = o.T + dt; lugar.posicionar(o.T + dt); if (i === 0 || t > 1 / 60 && i % 4 === 0) sombra.needsUpdate = true;
      const rr = Math.sqrt(halton(i + 1, 2)) * raio, aa = halton(i + 1, 3) * 6.2832, dx = Math.cos(aa) * rr, dy = Math.sin(aa) * rr, s = Math.max(o.foco, .1);
      const lim = Math.min(dt, .6), sx = Math.sin(ang) * treme * dt + Math.sin(dt * 9 + ondas[0]) * treme * .06 * Math.min(1, dt * 9), sy = Math.cos(ang) * treme * dt * .8 + Math.sin(dt * 7 + ondas[1]) * treme * .06 * Math.min(1, dt * 7);
      c.quaternion.copy(qBase).multiply(qDelta.setFromEuler(eDelta.set(Math.max(-.12, Math.min(.12, sy)), Math.max(-.12, Math.min(.12, sx)), 0))); if (pan[0] || pan[1]) { qDelta.setFromAxisAngle(eixo.set(0, 1, 0), pan[0] * lim); c.quaternion.premultiply(qDelta); }
      c.position.copy(base).add(eixo.set(dx, dy, 0).applyQuaternion(c.quaternion)); c.updateProjectionMatrix();
      const e = c.projectionMatrix.elements; e[8] += -e[0] * dx / s + (halton(i + 1, 5) - .5) * 2 / W; e[9] += -e[5] * dy / s + (halton(i + 1, 7) - .5) * 2 / H; c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.updateMatrixWorld();
      if (o.flash && i === 0) { flash.position.copy(base).add(eixo.set(.06, .1, 0).applyQuaternion(qBase)); flash.intensity = 2.4 * potencia * gn * gn * (o.iso / 100) / (o.n * o.n) / Math.max(ganho, 1e-6) * K; } else flash.intensity = 0; naFoto({ t, flash: flash.intensity * .5, raio, foco: Math.max(o.foco, .1) }); // a chuva congela, risca ou acende
      if (i === 0 || t > 1 / 60) for (const m of lugar.espelhos) m.refletir(renderer, c);
      renderer.setRenderTarget(sub); renderer.setClearColor(0, 1); renderer.clear(); renderer.render(cena, c);
      u.cor.value = sub.texture; u.prof.value = sub.depthTexture; u.asp.value = asp; u.foco.value = o.foco; u.k.value = k1 / Math.sqrt(K) * 1.6; u.maxr.value = Math.min(.03, Math.max(.0004, u.k.value * Math.max(1, Math.abs(o.foco - .6) / .6))); u.giro.value = i * 1.7;
      if (i === (o.flash ? 1 : 0)) { pintar(renderer, mGrade, grade); grelha = new Float32Array(GRADE.w * GRADE.h * 4); renderer.readRenderTargetPixels(grade, 0, 0, GRADE.w, GRADE.h, grelha); }
      mSub.uniforms.peso.value = 1 / K; pintar(renderer, mSub, soma); renderer.setRenderTarget(null);
      if (aoPasso && i % 2 === 1) await aoPasso(i + 1, K);
    }
    flash.intensity = 0; noOlho();
    // filme ou sensor
    const area = p.w * p.h, sigma = .021 * Math.sqrt(o.iso / 100 * .5 / Math.max(area / 864, .02)), filme = o.filme;
    const look = p.tipo === "instantanea" ? 6 : p.tipo === "filme" ? { cor100: 2, cor400: 3, cor1600: 4, pb400: 5 }[filme] || 3 : p.ccd || p.ano < 2006 ? 1 : 0, moderno = p.tipo === "digital" ? Math.max(.35, 1.5 - (p.ano - 2000) * .045) : 1;
    Object.assign(uf.soma, { value: soma.texture }); uf.px.value.set(1 / W, 1 / H); uf.ganho.value = ganho; uf.vinheta.value = Math.min(1, p.lente.vinheta * Math.min(1.3, 1.4 * p.lente.abMax(o.focal) / o.n)); uf.look.value = look; uf.sem.value = Math.random() * 90;
    uf.grao.value = Math.min(.55, p.tipo === "filme" ? sigma * 3.1 * (look === 5 ? 1.15 : 1) : p.tipo === "instantanea" ? .05 : sigma * 2.6 * moderno); uf.tamGrao.value = p.tipo === "digital" ? 1 : Math.max(.9, Math.min(2.6, 1.15 * Math.sqrt(o.iso / 200) / Math.pow(area / 864, .4))) * lado / 1200; uf.corGrao.value = p.tipo === "digital" ? 1 : look === 5 ? 0 : .35;
    uf.brilho.value = Math.min(1, (def.has("fungo") ? .45 : 0) + (def.has("nevoa") ? .8 : 0) + (def.has("balsamo") ? .4 : 0) + (def.has("oleo") ? .15 : 0) + (def.has("risco") ? .2 : 0) + (lugar.chuva ? .12 : 0)); /* a umidade no ar abre um halo nas luzes */ uf.vaza.value = def.has("vedacao") && p.tipo === "filme" ? .35 + Math.random() * .5 : 0; uf.manchas.value = def.has("sensor") ? 1 : 0; uf.macio.value = p.id === "descartavel" || /Caixa/.test(p.tipoNome) ? 3 : p.tipo === "instantanea" ? 1.6 : p.mp < 4 ? 1.4 : p.ano < 1960 ? 1 : 0;
    pintar(renderer, mFinal, saida); const bytes = new Uint8ClampedArray(W * H * 4); renderer.readRenderTargetPixels(saida, 0, 0, W, H, bytes); renderer.setRenderTarget(null); renderer.setClearColor(antigaLimpa, 1);
    // de baixo para cima no WebGL
    const linha = W * 4, img = new ImageData(W, H); for (let y = 0; y < H; y++) img.data.set(bytes.subarray((H - 1 - y) * linha, (H - y) * linha), y * linha);
    let sl = 0, claro = 0, preto = 0; for (let i = 0; i < img.data.length; i += 64) { const l = img.data[i] * .3 + img.data[i + 1] * .59 + img.data[i + 2] * .11; sl += l; claro += l > 250; preto += l < 6; } const n = img.data.length / 64;
    let canvas = document.createElement("canvas"); canvas.width = W; canvas.height = H; const g = canvas.getContext("2d"); g.putImageData(img, 0, 0);
    if (p.carimbo && o.dia) { const tam = Math.round(Math.min(W, H) * .042); g.save(); if (vira) { g.translate(W, H); g.rotate(-Math.PI / 2); g.translate(0, 0); } const X = vira ? H : W, Y = vira ? 0 : H; g.font = `700 ${tam}px "Courier New", monospace`; g.textAlign = "right"; g.fillStyle = "rgba(255,126,30,.92)"; g.shadowColor = "#ff5a00"; g.shadowBlur = tam * .5; g.fillText(o.dia, X - tam * 1.3, Y - tam * 1.1); g.restore(); }
    if (p.tipo === "instantanea") { const m = Math.min(W, H) * .07, b = m * 3.1, q = document.createElement("canvas"); q.width = W + m * 2; q.height = H + m + b; const x = q.getContext("2d"); x.fillStyle = "#f6f4ee"; x.fillRect(0, 0, q.width, q.height); x.drawImage(canvas, m, m); x.strokeStyle = "rgba(0,0,0,.16)"; x.strokeRect(m, m, W, H); canvas = q; }
    for (const a of [sub, soma, saida]) { a.depthTexture?.dispose(); a.dispose(); }
    // o que a nota precisa saber. tremor: quanto a mão borrou, em mil avos da altura
    const kf = o.focal / altMm, borra = o.tripe ? 0 : Math.min(treme * t, .12) * kf * 1000;
    return { canvas, w: canvas.width, h: canvas.height, medidas: { media: sl / n / 255, claro: claro / n, preto: preto / n, ganho, tremor: borra, k: k1, grade: grelha, asp, altMm, focal: o.focal, foco: o.foco, t, flash: !!o.flash,
      // a luz média num pedaço do quadro: x e y de -1 a 1, r em frações da altura
      luzEm(x, y, r) { let s = 0, k = 0; const cx = (x + 1) / 2 * W, cy = (1 - y) / 2 * H, a = Math.max(3, r * H), pulo = Math.max(1, a / 12 | 0); for (let j = Math.max(0, cy - a | 0); j < Math.min(H, cy + a); j += pulo) for (let i = Math.max(0, cx - a * .6 | 0); i < Math.min(W, cx + a * .6); i += pulo) { const q = (j * W + i) * 4; s += img.data[q] * .3 + img.data[q + 1] * .59 + img.data[q + 2] * .11; k++; } return k ? s / k / 255 : 0; } } };
  }
  function descartar() { vis?.depthTexture.dispose(); vis?.dispose(); grade.dispose(); for (const m of [mVisor, mGrade, mSub, mFinal]) m.dispose(); }
  return { visor, medirJa, fotografar, leitura, descartar };
}

// ---------- a nota: 0 a 100, com o porquê ----------
const v3 = new THREE.Vector3();
export function julgar(lugar, camera, m) {
  const c = new THREE.PerspectiveCamera(fovDe(m.altMm, m.focal), m.asp, camera.near, camera.far); c.position.copy(camera.position); c.quaternion.copy(camera.quaternion); c.updateMatrixWorld();
  const vistos = [];
  for (const a of lugar.assuntos) {
    if (a.some) continue; v3.set(...a.p); const d = v3.distanceTo(c.position); v3.applyMatrix4(c.matrixWorldInverse); if (v3.z > -.1) continue; v3.applyMatrix4(c.projectionMatrix); if (Math.abs(v3.x) > .96 || Math.abs(v3.y) > .96) continue;
    const tam = a.r * 2 / d * m.focal / m.altMm, gx = Math.floor((v3.x + 1) / 2 * GRADE.w), gy = Math.floor((v3.y + 1) / 2 * GRADE.h), al = Math.max(1, Math.round(tam * GRADE.h * .28)); let ok = 0, n = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = gx + i * al, Y = gy + j * al; if (X < 0 || Y < 0 || X >= GRADE.w || Y >= GRADE.h) continue; n++; if (a.luz || m.grade[(Y * GRADE.w + X) * 4 + 1] > d - a.r * 1.25 - d * .02) ok++; }
    if (!n || ok / n < .45 || tam < .045) continue;
    const disco = m.k * Math.abs(d - m.foco) / d; // em frações da altura
    vistos.push({ a, tam, nitido: Math.exp(-Math.pow(disco / .0045, 2)), x: v3.x, y: v3.y });
  }
  const valor = (s) => (s.a.unico ? 1.7 : s.a.retrato ? 1.1 : 1) * Math.min(1, s.tam / .3) * (.35 + .65 * s.nitido) * (s.tam > 2.6 ? .7 : 1); vistos.sort((a, b) => valor(b) - valor(a));
  const p = vistos[0], assuntos = [...new Set(vistos.filter(s => s.nitido > .35).map(s => s.a.nome))].slice(0, 4), noite = lugar.ceu.noite;
  // num retrato, o que tem de estar claro é a pessoa: fundo escuro atrás de um flash não é defeito
  const pessoa = p?.a.retrato && m.luzEm && m.luzEm(p.x, p.y, Math.min(.5, p.tam * .3)), luz = m.media, piso = noite ? .2 : .26, erro = pessoa ? pessoa < .28 ? Math.min(1, (.28 - pessoa) / .16) : pessoa > .8 ? Math.min(1, (pessoa - .8) / .14) : 0 : luz < piso ? Math.min(1, (piso - luz) / (noite ? .13 : .18)) : luz > .68 ? Math.min(1, (luz - .68) / .22) : 0;
  const tr = Math.max(0, 1 - Math.max(0, m.tremor - .7) / 4.5), terco = p ? Math.max(0, 1 - Math.min(Math.abs(Math.abs(p.x) - .33), Math.abs(p.x)) * 3) : 0;
  let nota = p ? 10 + 30 * Math.min(1, valor(p) / 1.3) + 14 * p.nitido + 16 * (1 - erro) + 8 * tr + 8 * terco + Math.min(4, (assuntos.length - 1) * 2) + (vistos.some(s => s.a.unico && s.nitido > .35) ? 12 : 0) : 8 + 12 * (1 - erro) + 6 * tr; if (erro > .85) nota *= .45; if (tr < .25) nota *= .7;
  nota = Math.round(Math.max(3, Math.min(100, nota)));
  const dica = !p ? "Falta um assunto: aponte para algo que conte a história do lugar." : erro > .5 ? (pessoa || luz) > .5 ? m.flash ? "O flash estourou: afaste-se um pouco ou feche o diafragma." : "Clara demais: feche o diafragma ou use um tempo mais curto." : pessoa ? `${p.a.nome}: rosto escuro. Use o flash (F), abra o diafragma ou demore mais.` : "Escura demais: abra o diafragma, demore mais ou use outro ISO." : p.nitido < .4 ? `${p.a.nome}: fora de foco.` : tr < .55 ? "A mão tremeu: use tripé (T) ou um tempo mais curto." : p.tam < .13 ? `${p.a.nome} ficou pequeno no quadro: chegue mais perto.` : nota >= 85 ? "Uma foto para o mural." : nota >= 65 ? "Boa foto. Um momento único valeria mais." : "Dá para melhorar: tente outro ângulo.";
  return { nota, assuntos, principal: p?.a.nome || null, unico: !!vistos.find(s => s.a.unico && s.nitido > .35), dica };
}
