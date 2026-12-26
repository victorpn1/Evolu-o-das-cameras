// Modelos prontos nos passeios: os mesmos carros, bicicletas, motos e máquinas de bebida da rua da loja.
// Arquivos e origem: modelos/rua (CREDITOS.md). As máquinas são feitas em código, em vending3d.js.
//
// Os arquivos chegam depois do cenário. Quem monta o lugar devolve pronto() para a tela de carregamento esperar; se um carro
// não puder ser baixado, entra no lugar dele o carro simples de base.js.
import * as THREE from "three";
import * as B from "./base.js";
import { abrir, CARROS } from "../carros3d.js";
import { rodar } from "../rodas.js";
import { criarVending, MAQUINAS } from "../vending3d.js";

const SIMPLES = { "kei-caminhao": "van", "kei-van": "kei", taxi: "taxi", "cupe-70": "cupe", drift: "cupe", "farol-escamoteavel": "cupe" };
export const COMUNS = ["taxi", "hibrido", "kei-van", "seda-preto", "perua", "kei-caminhao", "hatch"], ESPORTIVOS = ["gt-asa", "gt-90", "farol-escamoteavel", "rali", "drift"];

// As costas da máquina de bebidas: chapa parafusada, plaqueta, grelha do motor e a tomada com o fio.
let mCostas; function costas(L) {
  mCostas ||= new THREE.MeshStandardMaterial({ roughness: .55, metalness: .35, map: B.textura(B.tela(512, 940, (g) => { g.fillStyle = "#b9bcbd"; g.fillRect(0, 0, 512, 940); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${i % 3 ? "90,70,50" : "255,255,255"},.05)`; g.fillRect(i * 71 % 512, i * 137 % 940, 2 + i % 5, 60 + i * 13 % 160); }
    g.strokeStyle = "#85898b"; g.lineWidth = 4; g.strokeRect(26, 30, 460, 540); g.strokeRect(26, 596, 460, 300); g.fillStyle = "#6e7274"; for (const [x, y] of [[42, 46], [470, 46], [42, 554], [470, 554], [256, 46], [256, 554], [42, 612], [470, 612], [42, 880], [470, 880]]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } g.fillStyle = "#24282a"; for (let i = 0; i < 17; i++) g.fillRect(70, 636 + i * 14, 300, 7);
    g.fillStyle = "#f4f4ee"; g.fillRect(300, 90, 150, 96); g.fillStyle = "#23282b"; g.font = `700 15px ${B.JP}`; ["自動販売機", "AC100V 50/60Hz", "定格 380W", "製造 2016年"].forEach((t, i) => g.fillText(t, 310, 112 + i * 21)); g.fillStyle = "#f2c81e"; g.fillRect(70, 90, 120, 56); g.fillStyle = "#1c1c1c"; g.font = `800 20px ${B.JP}`; g.fillText("感電注意", 88, 126); g.fillStyle = "rgba(70,60,48,.28)"; g.fillRect(0, 880, 512, 60); })) });
  const fio = B.mat(0x1b1c1d, .7); L.por(new THREE.PlaneGeometry(.96, 1.76), mCostas, B.matriz(0, .93, -.356, 0, Math.PI, 0)); L.por(new THREE.PlaneGeometry(.62, 1.7), mCostas, B.matriz(-.501, .95, 0, 0, -Math.PI / 2, 0)); let a = [-.36, .34, -.37]; for (const b of [[-.4, .12, -.4], [-.42, .02, -.42], [-.56, .015, -.4], [-.62, .1, -.36], [-.62, .26, -.33]]) { L.barra(a, b, .008, fio, { lados: 5 }); a = b; } L.bloco(-.62, 0, -.31, .1, .42, .06, B.mat(0x9a9c9a, .6, .3)); L.bloco(-.62, .24, -.345, .05, .07, .03, fio);
}

export function criarProntos(cena, { noite = false } = {}) {
  const espera = [], raio = new THREE.Raycaster(), _v = new THREE.Vector3(), cubo = new THREE.BoxGeometry(1, 1, 1);
  const halo = B.textura(B.tela(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "#fff"); r.addColorStop(.25, "rgba(255,255,255,.5)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }));
  const brilho = (cor, f) => { const m = new THREE.SpriteMaterial({ map: halo, color: cor, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }); m.color.multiplyScalar(f); return m; };
  const mFarol = brilho(0xfff0d0, 2.6), mTras = brilho(0xff2214, 2.2), mTaxi = B.aceso(0xffdf8a, noite ? 2 : 1), mSombra = new THREE.MeshBasicMaterial({ map: halo, color: 0, transparent: true, opacity: .55, depthWrite: false });
  const veste = (o, cor) => o.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; m.userData.glb = true; if (cor != null) { m.material = m.material.clone(); m.material.color.set(cor); m.userData.glb = false; } } }); // glb: material compartilhado, não descartar ao sair

  // Onde ficam faróis, lanternas e a luz do teto: um raio de frente e outro de trás acham a lataria.
  const LUZES = new Map();
  function luzesDe(nome, modelo) {
    if (LUZES.has(nome)) return LUZES.get(nome); const c = CARROS[nome], l = { frente: [], tras: [], teto: null }; modelo.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(modelo);
    for (const [lista, [y, x], s] of [[l.frente, c.farol, 1], [l.tras, c.lanterna, -1]]) for (const k of [-1, 1]) { raio.set(_v.set(k * x, y, s * 6), new THREE.Vector3(0, 0, -s)); lista.push([k * x, y, (raio.intersectObject(modelo)[0]?.point.z ?? s * b.max.z) + s * .05]); }
    if (c.teto) { const t = new THREE.Box3(); modelo.traverse(m => { if (m.isMesh) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (_v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).y > b.max.y - .06) t.expandByPoint(_v); } }); l.teto = [t.getCenter(new THREE.Vector3()), t.getSize(new THREE.Vector3())]; }
    LUZES.set(nome, l); return l;
  }
  // Um carro: grupo com a frente em +z e as rodas em y = 0, para pôr parado ou mover. cor tinge a pintura clara.
  function carro(nome, { cor = null, simples = 0x9aa3ab } = {}) {
    const g = new THREE.Group(); cena.add(g);
    espera.push(abrir(nome).then(modelo => {
      if (!modelo) { const L = B.criarLotes(g); B.carro(L, 0, 0, 0, 0, SIMPLES[nome] || "sedan", cor ?? simples, { noite }); L.fechar(); return; }
      const o = modelo.clone(), l = luzesDe(nome, modelo); veste(o, cor); rodar(o); g.add(o); const s = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 5.6).rotateX(-Math.PI / 2), mSombra); s.position.y = .015; g.add(s);
      if (noite) for (const [pts, m, t] of [[l.frente, mFarol, .7], [l.tras, mTras, .5]]) for (const p of pts) { const q = new THREE.Sprite(m); q.position.set(...p); q.scale.setScalar(t); g.add(q); }
      if (l.teto) { const t = new THREE.Mesh(cubo, mTaxi); t.position.copy(l.teto[0]); t.scale.set(l.teto[1].x + .015, .07, l.teto[1].z + .015); g.add(t); }
    }));
    return g;
  }
  // Objetos parados (bicicleta, moto, cone, armario-eletrico, carros estacionados). lugares: [[x, y, z, giro, cor?]]
  function por(nome, lugares) {
    espera.push(abrir(nome).then(modelo => { if (modelo) for (const [x, y, z, giro = 0, cor = null] of lugares) { const o = modelo.clone(); veste(o, cor); o.position.set(x, y, z); o.rotation.y = giro; cena.add(o); } }));
  }
  // Muitos iguais e parados (vasos, plantas): cada malha do modelo vira uma InstancedMesh. lugares: [[x, y, z, giro, cor?, tomba?]]
  function varios(nome, lugares) {
    espera.push(abrir(nome).then(modelo => { if (!modelo) return; modelo.updateMatrixWorld(true); modelo.traverse(m => { if (!m.isMesh) return; const o = new THREE.InstancedMesh(m.geometry, m.material, lugares.length); const tinge = lugares.some(l => l[4] != null), k = new THREE.Color(); lugares.forEach(([x, y, z, giro = 0, cor = null, tomba = 0], i) => { o.setMatrixAt(i, B.matriz(x, y, z, tomba, giro, 0).multiply(m.matrixWorld)); if (tinge) o.setColorAt(i, k.set(cor ?? 0xffffff)); }); o.castShadow = o.receiveShadow = true; o.userData.glb = true; o.computeBoundingSphere(); cena.add(o); }); }));
  }
  // Máquinas de bebida: [[x, y, z, giro, qual (0 azul, 1 vermelha)]]; x, z é o meio dela e a frente fica em +z.
  let moldes = null;
  function maquinas(lugares) {
    moldes ||= MAQUINAS.map(m => {
      const g = new THREE.Group(), L = B.criarLotes(g), liso = (c, r = .6, k = 0, e = {}) => B.mat(c, r, k, e), sombra = (m) => ({ sombra: !m.userData.semSombra });
      const f = { por: (geo, m, mx) => L.por(geo, m, mx || B.matriz(0, 0, 0), sombra(m)), bloco: (x0, x1, y0, y1, z0, z1, m) => L.bloco((x0 + x1) / 2, y0, (z0 + z1) / 2, Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0), m, sombra(m)), matriz: B.matriz, tela: B.tela, textura: (c) => B.textura(c), liso, FONTE: B.JP,
        aceso: (t, k = 1.25) => new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1, 1, 1).multiplyScalar(k * (noite ? 1.25 : .9)) }), impresso: (t) => liso(0xffffff, .75, 0, { map: t }),
        Q: { preto: liso(0x17181a, .5), inox: liso(0xb9bcc0, .28, .95), luz: B.aceso(0xffffff, noite ? 2.2 : 1.2) } };
      criarVending(f)({ ...m, x: -.495, y: 0, z: -.35 }); costas(L); L.fechar(); return g;
    });
    for (const [x, y, z, giro = 0, qual = 0] of lugares) { const o = moldes[qual % moldes.length].clone(); o.position.set(x, y, z); o.rotation.y = giro; cena.add(o); if (noite) { const l = new THREE.PointLight(0xe8f4ff, 5, 5, 1.6); l.position.set(x + Math.sin(giro) * .9, y + 1.3, z + Math.cos(giro) * .9); if (qual === 0) cena.add(l); } }
  }
  return { carro, por, varios, maquinas, pronto: () => Promise.all(espera) };
}
