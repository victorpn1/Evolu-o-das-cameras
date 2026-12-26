// Luz gravada: o Blender calcula de antemão como a luz bate, volta e faz sombra na casa, uma vez para cada hora, e aqui ela só é posta de volta.
// Peças grandes (parede, tatame, tampo) leem uma imagem (casa-<hora>.webp); as pequenas trazem a luz em cada vértice (casa-<hora>.json).
// Quem grava: ferramentas/casa/gravar.sh. A luz vale para a arrumação em que foi gravada: mudou, tirou ou incluiu peça parada, grave de novo.
// Se a peça não bate com a gravação, a casa volta sozinha para a luz calculada na hora (e o console avisa).
import * as THREE from "three";

const AQUI = (n) => new URL(`./luz/${n}`, import.meta.url).href, guardado = new Map();

// Dá nome às peças paradas, na ordem em que foram montadas (o código é sempre o mesmo, então a ordem também é).
export function marcar(raiz, prefixo) { let n = 0; raiz.traverse(o => { if (o.isMesh && o.material.visible !== false) o.userData.luz ||= `${prefixo}${n++}`; }); return n; }

async function abrir(nome) {
  const r = await fetch(AQUI(nome)); if (!r.ok) throw new Error(`${nome}: ${r.status}`); const j = await r.json(), cru = Uint8Array.from(atob(j.dados), c => c.charCodeAt(0));
  j.bytes = await new Response(new Blob([cru]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(); delete j.dados; return j;
}
// hora: "tarde" ou "noite". Devolve null se não houver gravação que se possa usar.
export function carregarLuz(hora) {
  if (!guardado.has(hora)) guardado.set(hora, (async () => {
    const [uv, cor, mapa] = await Promise.all([abrir("casa-uv.json"), abrir(`casa-${hora}.json`), new THREE.TextureLoader().loadAsync(AQUI(`casa-${hora}.webp`))]);
    if (uv.versao !== cor.versao) throw new Error("as gravações são de arrumações diferentes");
    mapa.flipY = false; mapa.channel = 1; mapa.colorSpace = THREE.NoColorSpace; mapa.anisotropy = 4; return { uv, cor, mapa };
  })().catch(e => { console.warn("Sem luz gravada:", e.message); guardado.delete(hora); return null; }));
  return guardado.get(hora);
}

// Acerto de tom por cima da gravação, para a casa conversar com a loja e com a rua. Mudar aqui não pede gravar de novo.
// cor: 1 é a cor gravada, 0 é luz branca. contraste: abaixo de 1, abre a sombra e segura o sol em torno do meio. tinta: esfria ou esquenta tudo.
const TOM = {
  tarde: { cor: .5, contraste: .72, meio: 1.6, tinta: [.93, 1, 1.13] },
  noite: { cor: .45, contraste: .72, meio: 1.6, tinta: [.92, 1, 1.15] },
};

const semLampadas = THREE.ShaderChunk.lights_fragment_begin.replace(/#if \( NUM_(DIR|POINT|SPOT|RECT_AREA|HEMI)_LIGHTS > 0 \)/g, "#if 0");
const somaLuz = (deOnde) => THREE.ShaderChunk.lights_fragment_maps.replace(/iblIrradiance \+= getIBLIrradiance\( geometryNormal \);/, "").replace("#include <lightmap_pars_fragment>", "") + `
  { vec3 gravada = ${deOnde}; gravada *= gravada * luzForca;
    float claro = max( dot( gravada, vec3( .2126, .7152, .0722 ) ), 1e-4 );
    gravada = mix( vec3( claro ), gravada, luzTom.x ) * pow( claro / luzTom.z, luzTom.y - 1.0 ) * luzTinta;
    float relevo = clamp( 1.0 + .9 * dot( geometryNormal - normalize( vNormal ), normalize( ( viewMatrix * vec4( luzDe, 0.0 ) ).xyz ) ), .4, 1.7 );
    irradiance += gravada * relevo;
    #if defined( RE_IndirectSpecular )
      radiance *= clamp( dot( gravada, vec3( .333 ) ) * .5 + .04, 0.0, 1.0 ); // canto escuro não brilha
    #endif
  }`;

export function criarLuz({ uv, cor, mapa }, hora) {
  const T = TOM[hora], tom = { value: new THREE.Vector3(T.cor, T.contraste, T.meio) }, tinta = { value: new THREE.Vector3(...T.tinta) };
  const trocas = new Map(), ZONAS = [new Map(), new Map(), new Map()]; // sala, corredor e banheiro refletem cada um o seu
  const forca = { value: Math.PI * cor.topo * cor.ganho }, forcaMapa = { value: Math.PI * cor.topoMapa * cor.ganho }, de = { value: new THREE.Vector3(...cor.de) }, faltou = [];
  function material(m, tipo, zona) {
    const k = ZONAS[zona], chave = m.uuid + tipo; if (k.has(chave)) return k.get(chave);
    const n = m.clone(), antes = m.onBeforeCompile, antesKey = m.customProgramCacheKey(); n.userData = { ...m.userData }; n.emissiveIntensity = m.emissiveIntensity; k.set(chave, n);
    n.onBeforeCompile = (s, r) => {
      antes?.call(m, s, r); s.uniforms.luzForca = tipo === "L" ? forcaMapa : forca; s.uniforms.luzDe = de; s.uniforms.luzTom = tom; s.uniforms.luzTinta = tinta; if (tipo === "L") s.uniforms.luzMapa = { value: mapa };
      const passa = tipo === "L" ? "vec2" : "vec3";
      s.vertexShader = `attribute ${passa} luzv;\nvarying ${passa} vLuz;\n` + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vLuz = luzv;");
      s.fragmentShader = `uniform float luzForca; uniform vec3 luzDe; uniform vec3 luzTom; uniform vec3 luzTinta; varying ${passa} vLuz;${tipo === "L" ? " uniform sampler2D luzMapa;" : ""}\n` + s.fragmentShader.replace("#include <lights_fragment_begin>", semLampadas).replace("#include <lights_fragment_maps>", somaLuz(tipo === "L" ? "texture2D( luzMapa, vLuz ).rgb" : "vLuz"));
    };
    n.customProgramCacheKey = () => `luz${tipo}${antesKey}`; return n;
  }
  // Põe a luz nas peças da lista. Devolve quantas não batem com a gravação.
  function aplicar(malhas) {
    let falta = 0; const _c = new THREE.Vector3();
    for (const o of malhas) {
      if (!o.material.isMeshStandardMaterial) continue; const L = uv.pecas[o.userData.luz], V = cor.pecas[o.userData.luz], n = o.geometry.attributes.position.count;
      const quantos = L ? (o.geometry.index?.count ?? n) : n; if (!(L || V) || (L || V)[1] !== quantos) { falta++; faltou.push(o.userData.luz); continue; }
      if (L) { o.geometry = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); o.geometry.setAttribute("luzv", new THREE.BufferAttribute(new Uint16Array(uv.bytes, L[0] * 4, n0(o) * 2), 2, true)); }
      else { o.geometry = o.geometry.clone(); o.geometry.setAttribute("luzv", new THREE.BufferAttribute(new Uint8Array(cor.bytes, V[0] * 3, n * 3), 3, true)); }
      o.updateWorldMatrix(true, false); if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); o.geometry.boundingBox.getCenter(_c).applyMatrix4(o.matrixWorld);
      o.material = material(o.material, L ? "L" : "V", _c.z < 3.32 ? 0 : _c.x > 1.3 ? 1 : 2); o.castShadow = o.receiveShadow = false; o.userData.glb = false;
    }
    return falta;
  }
  const n0 = (o) => o.geometry.attributes.position.count;
  // O próprio lugar, já com a luz, vira o reflexo do verniz, do inox e da louça, e a luz do que se mexe.
  function refletir(renderer, cena, pontos) {
    const pm = new THREE.PMREMGenerator(renderer), antes = cena.environment; cena.environment = null;
    const alvos = pontos.map(p => pm.fromScene(cena, .015, .04, 60, { position: new THREE.Vector3(...p) })); cena.environment = antes;
    ZONAS.forEach((z, i) => z.forEach(m => { m.envMap = alvos[i].texture; m.envMapIntensity = 1; m.needsUpdate = true; })); pm.dispose();
    return { textura: alvos[0].texture, descartar: () => alvos.forEach(a => a.dispose()) };
  }
  return { aplicar, refletir, faltou: () => faltou.slice(0, 8).join(", ") };
}
