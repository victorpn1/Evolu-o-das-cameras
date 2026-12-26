// Rodas que giram. Os carros prontos são uma malha só, com cada vértice marcado (atributo _roda: 0 lataria, 1 a 4 rodas;
// ferramentas/rodas-dos-carros.mjs). Quem gira é a placa de vídeo, no próprio desenho do carro: nenhuma chamada de desenho a mais.
// O giro sai do quanto o carro andou desde o último quadro, então vale para qualquer trajeto e para sozinho quando o carro para.
// Em velocidade os raios da roda borram, como o olho vê; sem isso, a roda pareceria girar para trás.
import * as THREE from "three";

const _p = new THREE.Vector3(), _f = new THREE.Vector3(), suave = THREE.MathUtils.smoothstep;
const GIRAR = (v) => `if (_roda > .5) { vec2 q = uRodas[int(_roda + .5) - 1].xy; ${v} }`;

// Prepara um modelo já clonado. Troca o material por uma cópia (mesmas texturas), porque o ângulo é de cada carro.
export function rodar(o) {
  o.traverse(m => {
    const d = m.userData; if (!m.isMesh || !d.rodas || !m.geometry.attributes._roda) return;
    // os centros vêm em metros; a malha é guardada comprimida, em outra escala
    const inv = 1 / m.scale.y, centros = d.rodas.map(([y, z, r]) => new THREE.Vector3((y - m.position.y) * inv, (z - m.position.z) * inv, r * inv)), aneis = []; for (let i = 0; i < d.aneis.length; i += 3) aneis.push(new THREE.Vector3(...d.aneis.slice(i, i + 3)));
    const u = { uRodas: { value: centros }, uAneis: { value: aneis }, uGiro: { value: 0 }, uBorrao: { value: 0 } }, raio = d.rodas[0][2], mat = m.material = m.material.clone();
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nattribute float _roda; uniform vec3 uRodas[4]; uniform float uGiro; varying float vRaio; varying vec3 vEixo;`)
        .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>\nfloat rc = cos(uGiro), rs = sin(uGiro); ${GIRAR("objectNormal.yz = mat2(rc, rs, -rs, rc) * objectNormal.yz;")}`)
        .replace("#include <begin_vertex>", `#include <begin_vertex>\nvRaio = -1.; vEixo = normalize(normalMatrix * vec3(sign(position.x), 0., 0.)); ${GIRAR("vec2 e = transformed.yz - q; vRaio = length(e) / uRodas[0].z; transformed.yz = q + mat2(rc, rs, -rs, rc) * e;")}`);
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nuniform vec3 uAneis[${aneis.length}]; uniform float uBorrao; varying float vRaio; varying vec3 vEixo;`)
        .replace("#include <color_fragment>", `#include <color_fragment>\nfloat bo = vRaio >= 0. ? uBorrao : 0.; if (bo > 0.) { float k = clamp(vRaio * ${aneis.length}. - .5, 0., ${aneis.length - 1}.); int i = int(k); diffuseColor.rgb = mix(diffuseColor.rgb, diffuse * mix(uAneis[i], uAneis[min(i + 1, ${aneis.length - 1})], fract(k)), bo); }`)
        .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, .25, bo); roughnessFactor = mix(roughnessFactor, .5, bo);") // o relevo dos raios some junto com a cor
        .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nif (bo > 0. && dot(normal, vEixo) > -.2 && vRaio < .97) normal = normalize(mix(normal, vEixo, bo));");
    };
    mat.customProgramCacheKey = () => "rodas";
    let x = null, z = 0, quando = 0;
    m.onBeforeRender = () => { // só roda quando o carro aparece na tela; reflexo e outras passadas do mesmo quadro não contam
      const agora = performance.now(), dt = (agora - quando) / 1000; _p.setFromMatrixPosition(m.matrixWorld); if (x === null) { x = _p.x; z = _p.z; quando = agora; return; }
      const dx = _p.x - x, dz = _p.z - z; if (!dx && !dz && dt < .1) return; x = _p.x; z = _p.z; quando = agora; if (Math.hypot(dx, dz) > 3 || dt > .5) return; // reapareceu em outro lugar
      _f.setFromMatrixColumn(m.matrixWorld, 2).normalize(); const s = dx * _f.x + dz * _f.z; u.uGiro.value = (u.uGiro.value + s / raio) % (Math.PI * 2); u.uBorrao.value += (suave(Math.abs(s) / Math.max(dt, .004), 3, 9) * .85 - u.uBorrao.value) * Math.min(1, dt * 6);
    };
    d.giro = u;
  });
  return o;
}
