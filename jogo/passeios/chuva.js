// Dia de chuva: os riscos que caem, o chão molhado que devolve o neon e o jeito da chuva em cada foto.
// Serve aos passeios, ao templo, à rua da loja e à varanda. Como em base.js, tudo é função do tempo (TEMPO), nunca de "quanto passou".
import * as THREE from "three";
import { gerador } from "../estoque.js";
import { TEMPO } from "./base.js";
import { Q as qualidade, fotografando } from "../qualidade.js";

const CAI = 8.5; // metros por segundo
// O que o olho vê: riscos de uns 40 cm. A foto troca estes valores (naFoto) e devolve no fim (noOlho).
const RISCO = { value: .38 }, FORCA = { value: .5 }, FLASH = { value: 0 }, PERTO = { value: 1 }, LENTE = { value: new THREE.Vector2(0, 5) }; // PERTO: aperta o bloco de chuva em volta da câmera; LENTE: raio da abertura e distância do foco, em metros
export function noOlho() { RISCO.value = .38; FORCA.value = .5; FLASH.value = 0; PERTO.value = 1; }
// t: exposição em segundos. Tempo curto congela a gota, e ela sai pequena e forte; tempo longo risca e, mais longo ainda, vira véu.
// flash: força da luz nesta passada (0 = sem). As gotas perto da câmera acendem, e as fora de foco viram discos.
export function naFoto({ t, flash = 0, raio = 0, foco = 5 }) {
  RISCO.value = flash ? .02 : THREE.MathUtils.clamp(CAI * t, .05, .3); FORCA.value = Math.min(1, .17 / RISCO.value); FLASH.value = flash; PERTO.value = flash ? .32 : .7; LENTE.value.set(raio, foco);
}

// A chuva acompanha a câmera: cai num bloco em volta dela, e por isso basta para o lugar inteiro.
// piso: altura do chão, ou segue: true quando o chão sobe e desce; coberto: [[x0, x1, z0, z1, teto], ...], onde não chove abaixo do teto (até 6).
export function chover(cena, { n = 5200, area = [26, 11, 26], piso = 0, coberto = [], luz = .8, cor = 0xc9d6e6, segue = false } = {}) {
  const r = gerador(4391 + n), geo = new THREE.InstancedBufferGeometry(), s = new Float32Array(n * 4); for (let i = 0; i < s.length; i++) s[i] = r();
  geo.setAttribute("position", new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); geo.setIndex([0, 1, 2, 0, 2, 3]); geo.setAttribute("sorte", new THREE.InstancedBufferAttribute(s, 4)); geo.instanceCount = n;
  const q = [...Array(6)].map((_, i) => new THREE.Vector4(...(coberto[i] || [0, 0, 0, 0]).slice(0, 4))), tetos = [...Array(6)].map((_, i) => coberto[i]?.[4] ?? -1e3);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { tempo: TEMPO, risco: RISCO, forca: FORCA, flash: FLASH, perto: PERTO, lente: LENTE, area: { value: new THREE.Vector3(...area) }, piso: { value: piso }, coberto: { value: q }, tetos: { value: tetos }, cor: { value: new THREE.Color(cor).multiplyScalar(luz) } },
    vertexShader: `attribute vec4 sorte; uniform float tempo, risco, forca, flash, perto, piso, tetos[6]; uniform vec2 lente; uniform vec3 area; uniform vec4 coberto[6]; varying vec2 q; varying float a, brilho;
      void main(){ q = position.xy * 2.; vec2 lado = area.xz * perto; float v = ${CAI.toFixed(1)} * (.85 + .3 * sorte.w), caiu = tempo * v + sorte.y * area.y; vec3 rumo = normalize(vec3(.1, -1., .05));
        vec3 p; p.y = area.y - mod(caiu, area.y); p.xz = cameraPosition.xz + mod(sorte.xz * lado + rumo.xz * caiu - cameraPosition.xz, lado) - lado * .5; ${segue ? "p.y = cameraPosition.y - 4. + mod(-caiu - cameraPosition.y, area.y);" : "p.y += piso;"}
        a = 1.; for (int i = 0; i < 6; i++) if (p.x > coberto[i].x && p.x < coberto[i].y && p.z > coberto[i].z && p.z < coberto[i].w && p.y < tetos[i]) a = 0.;
        vec3 olho = p - cameraPosition; float d = length(olho), L = risco * (.7 + .6 * sorte.x), foraDeFoco = flash > 0. ? .008 + 3. * lente.x * abs(d - lente.y) / lente.y : 0.;
        float larg = max(.0035, d * .0011) + foraDeFoco; p += rumo * position.y * (L + foraDeFoco) + normalize(cross(rumo, olho)) * position.x * larg;
        a *= smoothstep(.35, 1.1, d) * smoothstep(.5, .36, length(p.xz - cameraPosition.xz) / lado.x) * clamp(.0035 / larg * 2.2, .35, 1.); brilho = flash / (d * d + .3);
        gl_Position = a < .01 ? vec4(2., 2., 2., 1.) : projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: `uniform vec3 cor; uniform float forca, flash; varying vec2 q; varying float a, brilho;
      void main(){ float o = flash > 0. ? smoothstep(1., .75, length(q)) * .8 : (1. - q.x * q.x) * (1. - q.y * q.y) * forca * 1.7; if (o * a < .004) discard; gl_FragColor = vec4(cor * (.7 + forca) + vec3(brilho), min(1., o * a));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const o = new THREE.Mesh(geo, m); o.frustumCulled = false; o.renderOrder = 5; o.name = "chuva"; cena.add(o); return o;
}

// ---------- a cena vista por baixo de um plano ----------
// Quem usa: a água (espelho, em base.js) e o chão molhado. mt leva um ponto do mundo para a imagem; refletir() refaz a imagem.
export function criarReflexo(cena, y, { res = 1024, borrado = false } = {}) {
  const alvo = new THREE.WebGLRenderTarget(res, res, { type: THREE.HalfFloatType, samples: 0, ...(borrado ? { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter } : {}) }), cam = new THREE.PerspectiveCamera(), mt = new THREE.Matrix4();
  const plano = new THREE.Plane(), pc = new THREE.Vector4(), q = new THREE.Vector4(), n = new THREE.Vector3(0, 1, 0), alvoOlhar = new THREE.Vector3(), up = new THREE.Vector3(); let vez = 0, tem = false;
  function refletir(renderer, camera, escondidos, novo = y) {
    const ql = qualidade(), lado = res * ql.espelho, foto = fotografando(); if (alvo.width !== lado) { alvo.setSize(lado, lado); tem = false; }
    if (tem && !foto && novo === y && ++vez % ql.vez) return true; // a imagem de um ou dois quadros atrás ainda serve: mt guarda de onde ela foi vista
    y = novo;
    camera.updateMatrixWorld(); const wp = camera.position; if (wp.y < y) return tem = false; tem = !foto; vez = 0;
    // câmera espelhada no plano
    alvoOlhar.set(0, 0, -1).applyQuaternion(camera.quaternion); up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    cam.position.set(wp.x, 2 * y - wp.y, wp.z); alvoOlhar.y *= -1; up.y *= -1; cam.up.copy(up).negate(); cam.lookAt(alvoOlhar.add(cam.position)); cam.updateMatrixWorld();
    cam.projectionMatrix.copy(camera.projectionMatrix); cam.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    mt.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    // corta o que está abaixo do plano (plano oblíquo)
    plano.setFromNormalAndCoplanarPoint(n, up.set(0, y - .02, 0)).applyMatrix4(cam.matrixWorldInverse); pc.set(plano.normal.x, plano.normal.y, plano.normal.z, plano.constant);
    const e = cam.projectionMatrix.elements; q.set((Math.sign(pc.x) + e[8]) / e[0], (Math.sign(pc.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); pc.multiplyScalar(2 / pc.dot(q)); e[2] = pc.x; e[6] = pc.y; e[10] = pc.z + 1; e[14] = pc.w;
    const antes = renderer.getRenderTarget(), sm = renderer.shadowMap.needsUpdate; renderer.shadowMap.needsUpdate = false;
    const v = escondidos.map(x => x.visible); escondidos.forEach(x => { x.visible = false; });
    renderer.setRenderTarget(alvo); renderer.clear(); renderer.render(cena, cam);
    renderer.setRenderTarget(antes); escondidos.forEach((x, i) => { x.visible = v[i]; }); renderer.shadowMap.needsUpdate = sm; return true;
  }
  return { alvo, mt, refletir };
}

// ---------- chão molhado ----------
// Um reflexo só para a rua e as calçadas perto da altura y. molhar(material) põe água por cima do material que o chão já tem:
// poças lisas, onde o neon aparece inteiro, e entre elas o piso úmido, onde a luz se estica. pinga: anéis das gotas nas poças.
// y: a altura do piso, ou (x, z) => altura quando há mais de um nível; vale a do lugar onde está a câmera.
// Devolve o que os passeios esperam de um espelho (refletir e descartar).
export function chaoMolhado(cena, y, { pinga = true, forca = 1, res = 1024, esconde = [] } = {}) {
  const R = criarReflexo(cena, 0, { res, borrado: true }), seco = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); seco.needsUpdate = true;
  const u = { reflexo: { value: seco }, paraReflexo: { value: R.mt }, tempoAgua: TEMPO, forcaAgua: { value: forca } }; // força 0: piso molhado sem reflexo (qualidade baixa)
  function molhar(...materiais) {
    for (const m of materiais) {
      m.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, u);
        s.vertexShader = "varying vec3 vMundo;\n" + s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n vMundo = (modelMatrix * vec4(transformed, 1.)).xyz;");
        s.fragmentShader = `varying vec3 vMundo; uniform sampler2D reflexo; uniform mat4 paraReflexo; uniform float tempoAgua, forcaAgua;
          float hA(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
          float nA(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hA(i), hA(i+vec2(1,0)), f.x), mix(hA(i+vec2(0,1)), hA(i+vec2(1,1)), f.x), f.y); }
          vec2 anel(vec2 p, float k){ vec2 c = floor(p), f = fract(p) - .5; float t = tempoAgua * (1.1 + .5 * hA(c + k)) + hA(c + k + 3.) * 9., vez = floor(t), v = fract(t); f -= (vec2(hA(c + vez + k), hA(c - vez + k + 7.)) - .5) * .5;
            float d = length(f), r = v * .3, o = (d - r) * 55.; return f / max(d, .001) * sin(clamp(o, -3.14, 3.14)) * (1. - v) * (1. - v) * step(d, .48); }
        ` + s.fragmentShader.replace("#include <opaque_fragment>", `{
          vec3 deCima = normalize(cross(dFdx(vMundo), dFdy(vMundo))); if (abs(deCima.y) > .9) {
            vec3 paraOlho = cameraPosition - vMundo; float longe = length(paraOlho); paraOlho /= longe;
            float poca = smoothstep(.5, .6, nA(vMundo.xz * .5) * .62 + nA(vMundo.xz * 1.9 + 5.) * .38);
            vec2 mexe = ${pinga ? "(anel(vMundo.xz * 3.1, 0.) + anel(vMundo.xz * 4.7 + 2.3, 11.)) * mix(.35, 1., poca) / (1. + longe * longe * .03)" : "vec2(0.)"};
            vec3 r = vec3(0.); float f = 0.; if (forcaAgua > 0.) { vec4 c = paraReflexo * vec4(vMundo, 1.); vec2 p = c.xy / c.w + mexe * .014; float estica = mix(.085, .004, poca), nivel = mix(4.2, .7, poca);
            float soma = 0.; for (int i = -4; i <= 4; i++) { float k = float(i) / 4., w = 1. - .75 * k * k; r += min(textureLod(reflexo, clamp(p + vec2(0., k * estica), .002, .998), nivel).rgb, vec3(6.)) * w; soma += w; } r /= soma;
            float raso = 1. - max(dot(paraOlho, vec3(0., 1., 0.)), 0.); f = clamp((.05 + .95 * raso * raso * raso) * mix(.62, 1.05, poca) * forcaAgua, 0., .95); }
            outgoingLight = outgoingLight * mix(.62, .4, poca) * (1. - f) + r * f + r * max(0., length(mexe) - .25) * .5; } }
          #include <opaque_fragment>`);
      };
      m.customProgramCacheKey = () => "molhado" + pinga; m.needsUpdate = true;
    }
  }
  const escondidos = [...esconde];
  return { molhar, descartar() { R.alvo.dispose(); seco.dispose(); },
    refletir(renderer, camera) { // enquanto a imagem é refeita, o chão não pode ler dela
      const liga = qualidade().poca; u.forcaAgua.value = liga ? forca : 0; u.reflexo.value = seco; if (!liga) return; const chuva = cena.getObjectByName("chuva"); if (R.refletir(renderer, camera, chuva ? [...escondidos, chuva] : escondidos, typeof y === "function" ? y(camera.position.x, camera.position.z) : y)) u.reflexo.value = R.alvo.texture;
    } };
}
