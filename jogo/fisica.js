// Física dos caixotes de junk: cada câmera, lente e saquinho tem peso e a forma dela, e se acomoda quando você tira, devolve
// ou remexe. O motor é o Rapier (vendor/rapier, Apache 2.0). Sem ele (arquivo que não carregou, navegador sem WebAssembly),
// abrirFisica devolve null e os caixotes ficam parados, como eram.
//
// Formas: câmera provisória e lente usam as caixas simples de provisorias.js; câmera com modelo 3D usa o casco dela (cascos.js).
// Pilha parada não custa nada: a conta só roda enquanto alguma peça se mexe, e a pilha adormece sozinha em um ou dois segundos.
import * as THREE from "three";
import { CASCOS } from "./cascos.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), UM = V(1, 1, 1);
const DEITA = Q().setFromAxisAngle(V(1, 0, 0), Math.PI / 2); // o cilindro do Rapier fica em pé; o das lentes, deitado
const PASSO = 1 / 60, VOO = .3; // segundos da sua mão até em cima do caixote

export async function abrirFisica() {
  try { const m = await import("./vendor/rapier/rapier.js"), R = m.default?.init ? m.default : m; await R.init(); return R; }
  catch (e) { console.warn("Sem a física dos caixotes:", e); return null; }
}

// caixotes: [{ base, w, h, d, forro }]; pecas: [{ caixote, base, partes, id, ficha, alto }]; partes são as entradas de inst (jogo.js), com
// e.m (lugar no mundo); alto é a altura do modelo 3D; volumes: móveis em volta, [x0, x1, y0, y1, z0, z1].
// mover(parte): a parte mudou de lugar. moverBase(peca): idem para a peça. toque(força 0 a 1): duas peças bateram.
export function criarFisica(R, { caixotes, pecas, volumes, mover, moverBase, toque }) {
  const mundo = new R.World({ x: 0, y: -9.81, z: 0 }); mundo.lengthUnit = .1; mundo.numSolverIterations = 8; mundo.timestep = PASSO;
  const p = V(), q = Q(), s = V(), m4 = new THREE.Matrix4(), local = V();
  const fixo = mundo.createRigidBody(R.RigidBodyDesc.fixed());
  const parede = (base, x, y, z, hx, hy, hz) => { base.decompose(p, q, s); const c = V(x, y, z).applyQuaternion(q).add(p);
    return mundo.createCollider(R.ColliderDesc.cuboid(hx, hy, hz).setTranslation(c.x, c.y, c.z).setRotation(q).setFriction(.6).setRestitution(.05), fixo); };
  const altas = []; // só enquanto a pilha se forma, para nada cair fora
  for (const c of caixotes) {
    c.inv = c.base.clone().invert(); const { base: b, w, h, d, forro } = c, g = .012;
    parede(b, 0, forro / 2, 0, w / 2, forro / 2, d / 2);
    for (const l of [-1, 1]) {
      parede(b, l * (w / 2 - .004 + g / 2), h / 2, 0, g / 2 + .002, h / 2, d / 2); parede(b, 0, h / 2, l * (d / 2 - .004 + g / 2), w / 2, h / 2, g / 2 + .002);
      altas.push(parede(b, l * (w / 2 + .006), h + .25, 0, .008, .25, d / 2), parede(b, 0, h + .25, l * (d / 2 + .006), w / 2, .25, .008));
    }
  }
  for (const [x0, x1, y0, y1, z0, z1] of volumes) mundo.createCollider(R.ColliderDesc.cuboid((x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2).setTranslation((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), fixo);

  for (const k of pecas) {
    k.base.decompose(p, q, s);
    k.corpo = mundo.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(p.x, p.y, p.z).setRotation(q).setLinearDamping(.25).setAngularDamping(k.id < 0 ? 3 : .9));
    const inv = k.base.clone().invert(); k.formas = []; k.v = V(); k.pivo = null;
    for (const t of k.partes) t.rel = inv.clone().multiply(t.e.m);
    const por = (forma, x, y, z, rot, densidade) => { if (!forma) return; k.formas.push(mundo.createCollider(forma.setTranslation(x, y, z).setRotation(rot).setDensity(densidade).setFriction(.5).setRestitution(.08), k.corpo)); };
    const casco = CASCOS[k.ficha];
    if (casco && k.alto) for (const c of casco) por(R.ColliderDesc.convexHull(new Float32Array(c.map(n => n / 1000))), 0, k.alto / 2, 0, Q(), 1100);
    else for (const { k: tipo, rel } of k.partes) {
      rel.decompose(p, q, s);
      if (tipo === "corpo" || tipo === "topo") por(R.ColliderDesc.cuboid(s.x / 2, s.y / 2, s.z / 2), p.x, p.y, p.z, q, 1100);
      else if (tipo === "lente") por(R.ColliderDesc.cylinder(s.z / 2, s.x), p.x, p.y, p.z, q.multiply(DEITA), 1300);
      else if (tipo === "saco" && k.id < 0) por(R.ColliderDesc.cuboid(s.x * .5, s.y * .4, s.z * .5), p.x, p.y, p.z, q, 90); // saquinho vazio
    }
  }

  // Passa para o desenho o lugar que a física deu à peça.
  function mostrar(k) {
    const t = k.corpo.translation(), r = k.corpo.rotation(); k.base.compose(p.set(t.x, t.y, t.z), q.set(r.x, r.y, r.z, r.w), UM);
    if (k.pivo) { k.pivo.position.copy(p); k.pivo.quaternion.copy(q); }
    for (const parte of k.partes) { parte.e.m.multiplyMatrices(k.base, parte.rel); mover(parte, k); }
    moverBase(k);
  }
  const dentro = (k) => { const t = k.corpo.translation(); return local.set(t.x, t.y, t.z).applyMatrix4(k.caixote.inv); };
  // Sobe a peça até onde ela não encosta em nada. Devolve o lugar.
  function vagaAcima(k, pos, rot, folga) {
    const c = k.formas.map(f => ({ forma: f.shape, p: f.translationWrtParent(), r: f.rotationWrtParent() })), r = Q(), o = V();
    const bate = (y) => c.some(f => { o.set(f.p.x, f.p.y, f.p.z).applyQuaternion(rot); o.x += pos.x; o.y += y; o.z += pos.z; r.copy(rot).multiply(q.set(f.r.x, f.r.y, f.r.z, f.r.w)); return mundo.intersectionWithShape(o, r, f.forma, undefined, undefined, undefined, k.corpo); });
    let y = pos.y; for (let i = 0; i < 45 && bate(y); i++) y += .01; return pos.setY(y + folga);
  }
  // Peça que escapou do caixote volta para cima da pilha.
  function recolher(k) {
    const c = k.caixote, pos = V((Math.random() - .5) * c.w * .4, c.h * .8, (Math.random() - .5) * c.d * .3).applyMatrix4(c.base), rot = Q().setFromRotationMatrix(c.base);
    vagaAcima(k, pos, rot, .01); k.corpo.setTranslation(pos, true); k.corpo.setRotation(rot, true); k.corpo.setLinvel({ x: 0, y: 0, z: 0 }, true); k.corpo.setAngvel({ x: 0, y: 0, z: 0 }, true); k.v.set(0, 0, 0);
  }
  const caiu = (k) => { const l = dentro(k), c = k.caixote; return l.y < 0 || Math.abs(l.x) > c.w / 2 + .03 || Math.abs(l.z) > c.d / 2 + .03; };
  const acordadas = () => pecas.filter(k => k.corpo.isEnabled() && !k.corpo.isSleeping());

  // Antes de a loja aparecer: as peças caem e se acomodam; depois as paredes altas saem e o que rolar para fora volta para cima.
  function assentar() {
    const inicio = performance.now(); let n = 0;
    for (; n < 150 && acordadas().length; n++) mundo.step();
    for (const a of altas) mundo.removeCollider(a, true); altas.length = 0;
    let voltas = 0; for (let i = 0; i < 240 && acordadas().length; i++, n++) { mundo.step(); if (i % 10 === 9) for (const k of pecas) if (k.corpo.isEnabled() && caiu(k)) { if (k.voltas > 3) k.corpo.setEnabled(false); else { k.voltas = (k.voltas || 0) + 1; voltas++; recolher(k); } } }
    const sumiu = pecas.filter(k => !k.corpo.isEnabled()); for (const k of sumiu) { k.corpo.setEnabled(true); recolher(k); }
    for (const k of pecas) { k.corpo.sleep(); mostrar(k); } fisica.medida = { ms: Math.round(performance.now() - inicio), passos: n, voltas, sumiu: sumiu.length };
  }

  const voando = new Set(), alvo = V(), rotA = Q(); let agitada = false, somEm = 0, tempo = 0, desde = 0, quieta = 0, presa = false;
  // Segundos depois do último toque, as peças perdem o embalo mais depressa; quando quase nada anda, a pilha dorme de vez (sem isso, uma ou outra treme por muito tempo).
  const segurarEmbalo = (sim) => { if (presa === sim) return; presa = sim; for (const k of pecas) { k.corpo.setLinearDamping(sim ? 4 : .25); k.corpo.setAngularDamping(sim ? 8 : k.id < 0 ? 3 : .9); } };
  const agitar = () => { agitada = true; desde = quieta = 0; segurarEmbalo(false); };
  function acordar(c) { for (const k of pecas) if (k.caixote === c && k.corpo.isEnabled()) k.corpo.wakeUp(); }
  const fisica = {
    pecas, mundo, assentar,
    // para ferramentas/conferir-atravessados.js: pares de peças (ou peça e caixote) que entram uma na outra mais que folga, em metros (saquinho vazio é mole e não conta)
    atravessadas(folga) {
      const l = [], dono = new Map(); for (const k of pecas) if (k.corpo.isEnabled()) for (const f of k.formas) dono.set(f.handle, k); mundo.step(); // atualiza os contatos
      for (const k of pecas) if (k.id >= 0 && k.corpo.isEnabled()) for (const f of k.formas) mundo.contactPairsWith(f, (g) => { const o = dono.get(g.handle); if (o?.id < 0 || o === k || (o && f.handle > g.handle)) return; const c = f.contactCollider(g, .001); if (c && -c.distance > folga) l.push({ f: -c.distance, a: [k, o].map(x => x ? x.ficha || "lente" : "caixote"), p: k.base.elements.slice(12, 15) }); });
      return l;
    }, medida: null, PASSO, custo: 0,
    // o modelo solto (na mão ou .glb) passa a seguir a peça
    ligar(k, pivo) { k.pivo = pivo; pivo.userData.fisica = k; mostrar(k); },
    // saiu do caixote: as vizinhas perdem o apoio
    tirar(k) { voando.delete(k); k.corpo.setEnabled(false); acordar(k.caixote); agitar(); },
    // Volta para o caixote, solta de cima do lugar em que estava. de: { pos, quat } onde o pivô está agora, na sua mão (sem ele, cai direto).
    soltar(k, de = null) {
      const t = k.corpo.translation(), r = k.corpo.rotation(), pos = V(t.x, t.y, t.z), rot = Q().set(r.x, r.y, r.z, r.w);
      vagaAcima(k, pos, rot, de ? .025 : .06);
      if (!de) { cair(k, pos, rot); return; }
      voando.add(k); k.voo = { t: 0, de: de.pos.clone(), rotDe: de.quat.clone(), pos, rot }; agitar();
    },
    // Abre um buraco na pilha em volta do ponto que você olha: as de cima vão para os lados e aparece o que está embaixo.
    remexer(k0, ponto) {
      const c = k0.caixote, o = ponto.clone().applyMatrix4(c.inv), alcance = .17; agitar();
      for (const k of pecas) {
        if (k.caixote !== c || !k.corpo.isEnabled()) continue; const l = dentro(k).clone(), dx = l.x - o.x, dz = l.z - o.z, d = Math.hypot(dx, dz) || .001, f = 1 - d / alcance; k.corpo.wakeUp(); if (f <= 0) continue;
        // para fora do ponto, mas sem passar da borda: perto da parede, empurra de volta para o meio
        let vx = dx / d, vz = dz / d; if (Math.abs(l.x) > c.w * .3) vx = -Math.sign(l.x) * .5; if (Math.abs(l.z) > c.d * .27) vz = -Math.sign(l.z) * .5;
        const forca = .45 + f * .55, v = local.set(vx * .55 * forca, (.75 + Math.random() * .35) * forca, vz * .5 * forca).transformDirection(c.base).multiplyScalar(Math.hypot(.55, .9, .5) * forca);
        k.corpo.setLinvel({ x: v.x, y: v.y, z: v.z }, true); k.corpo.setAngvel({ x: (Math.random() - .5) * 7, y: (Math.random() - .5) * 7, z: (Math.random() - .5) * 7 }, true); k.v.copy(v);
      }
    },
    // Um quadro. Devolve true enquanto algo se mexe, e "parou" no quadro em que tudo ficou quieto.
    andar(dt) {
      if (!agitada) return false; const inicio = performance.now(); tempo += dt;
      for (const k of voando) {
        const v = k.voo; v.t = Math.min(1, v.t + dt / VOO); const e = v.t * v.t * (3 - 2 * v.t);
        alvo.lerpVectors(v.de, v.pos, e); alvo.y += Math.sin(Math.PI * e) * .05; rotA.slerpQuaternions(v.rotDe, v.rot, e);
        if (k.pivo) { k.pivo.position.copy(alvo); k.pivo.quaternion.copy(rotA); }
        if (v.t === 1) { voando.delete(k); vagaAcima(k, v.pos, v.rot, 0); cair(k, v.pos, v.rot); }
      }
      const n = Math.max(1, Math.ceil(dt / PASSO - .05)); mundo.timestep = dt / n;
      let pancada = 0;
      for (let i = 0; i < n; i++) {
        mundo.step();
        for (const k of acordadas()) { const l = k.corpo.linvel(), queda = 9.81 * mundo.timestep, muda = Math.hypot(l.x - k.v.x, l.y - k.v.y + queda, l.z - k.v.z); if (k.id >= 0 && muda > .22) pancada = Math.max(pancada, muda); k.v.set(l.x, l.y, l.z); }
      }
      const vivas = acordadas(); let anda = 0; desde += dt; if (desde > 1.1) segurarEmbalo(true);
      for (const k of vivas) { const a = k.corpo.angvel(); anda = Math.max(anda, k.v.length(), Math.hypot(a.x, a.y, a.z) * .06); if (caiu(k)) { recolher(k); anda = 1; } mostrar(k); }
      quieta = anda < .035 && !voando.size ? quieta + dt : 0; if (quieta > .25 || desde > 5) for (const k of vivas) k.corpo.sleep();
      if (pancada && tempo - somEm > .05) { somEm = tempo; toque(Math.min(1, pancada / 1.6)); }
      fisica.custo = performance.now() - inicio;
      if (acordadas().length || voando.size) return true; agitada = false; return "parou";
    },
  };
  function cair(k, pos, rot) { k.corpo.setTranslation(pos, true); k.corpo.setRotation(rot, true); k.corpo.setLinvel({ x: 0, y: -.15, z: 0 }, true); k.corpo.setAngvel({ x: 0, y: 0, z: 0 }, true); k.corpo.setEnabled(true); k.v.set(0, -.15, 0); agitar(); acordar(k.caixote); mostrar(k); }
  return fisica;
}
