// Procura objetos que se atravessam na loja 3D (peças, caixotes, caixas, móveis, papéis e modelos .glb).
// Uso, na raiz do repositório: python3 -m http.server 8123 &  e depois  node ferramentas/conferir-atravessados.js [semente ...]
// Cada peça vira caixas orientadas; duas caixas que entram uma na outra mais que FOLGA contam como atravessadas.
// Precisa do Playwright com Chromium.
const { chromium } = require("playwright");
const FOLGA = .004, sementes = process.argv.slice(2).map(Number); if (!sementes.length) sementes.push(123, 7, 2026);

function conferir(FOLGA) {
  const { THREE, cena, inst, pegaveis } = loja, V = THREE.Vector3, lista = [];
  // m: matriz de uma caixa 1×1×1 (ou com meias medidas h, no espaço da matriz)
  const poe = (nome, dono, m, h = [.5, .5, .5], c = [0, 0, 0]) => {
    const e = m.elements, eixos = [], meias = [];
    for (let i = 0; i < 3; i++) { const a = new V(e[i * 4], e[i * 4 + 1], e[i * 4 + 2]), l = a.length(); if (l < 1e-9) return; eixos.push(a.divideScalar(l)); meias.push(Math.max(h[i] * l, .0004)); }
    const centro = new V(...c).applyMatrix4(m), r = [0, 1, 2].map(k => eixos.reduce((s, a, i) => s + Math.abs(a.getComponent(k)) * meias[i], 0));
    lista.push({ nome, dono, movel: /^(móvel|plano)/.test(nome) && (!/figura/.test(nome) || +nome.split(' ').pop() > 1.5), c: centro, eixos, meias, r });
  };
  let solto = 0;
  // as peças dos caixotes de junk se encostam em qualquer posição: quem confere é a própria física, com a forma exata (jogo/fisica.js)
  const daFisica = new Set(loja.fisica?.pecas.map(k => k.id));
  const T = (x, y, z, sx, sy, sz) => new THREE.Matrix4().compose(new V(x, y, z), new THREE.Quaternion(), new V(sx, sy, sz));
  for (const [k, l] of Object.entries(inst)) if (!k.startsWith("v_")) l.forEach((it, i) => {
    // peça escondida (um modelo 3D entrou no lugar) não conta
    const mi = new THREE.Matrix4(); loja.malhasInst[k].getMatrixAt(i, mi); if (Math.abs(mi.determinant()) < 1e-15) return;
    if (it.id >= 0 && daFisica.has(it.id)) return;
    if (k === "saco" && it.id < 0) return; // plástico solto e mole, que se acomoda entre as peças
    if (it.dono === "móvel") return void poe("móvel " + k, "s" + solto++, it.m);
    const dono = it.id >= 0 ? "i" + it.id : it.dono ? "e" + it.dono : "s" + solto++;
    if (k === "caixote") { // vazado em cima: fundo e quatro paredes
      const parede = (...a) => poe("caixote", dono, it.m.clone().multiply(T(...a)));
      parede(0, -.49, 0, 1, .02, 1); for (const s of [-1, 1]) { parede(s * .495, 0, 0, .01, 1, 1); parede(0, 0, s * .495, 1, 1, .01); }
    } else if (k === "lente") poe(k, dono, it.m, [.98, .98, .5]);
    else if (k === "saco") poe(k, dono, it.m, [.75, .75, .75]);
    else if (k === "vidroLente") return;
    else if (k === "etiqueta") poe(k, dono, it.m, [.5, .5, 0]);
    else poe(k, dono, it.m);
  });
  const glb = new Set(); for (const p of pegaveis) { glb.add(p); const c = p.userData.caixa; if (!c || p.userData.fisica) continue; c.updateWorldMatrix(true, false); const g = c.geometry.parameters; poe("glb " + p.userData.ficha, "g" + lista.length, c.matrixWorld, [g.width / 2, g.height / 2, g.depth / 2]); }
  // peças dos móveis (aço, vidro, madeira) se encaixam de propósito: só contam contra o resto
  const anda = (o) => {
    if (glb.has(o) || o === loja.camera || o === loja.vendedor?.no || o.isInstancedMesh) return; // o vendedor se mexe e as partes do corpo dele se encaixam
    if (o.isMesh && o.userData.nome !== "mancha") { // mancha: sujeira no piso e no forro, sem corpo
      o.updateWorldMatrix(true, false); const g = o.geometry; g.computeBoundingBox();
      if (g.index && g.attributes.position.count > 400) { // modelo detalhado: a caixa dele é folgada, por isso só conta contra papéis e livros
        const b = g.boundingBox, t = b.getSize(new V()); if (o.userData.glb && t.clone().applyMatrix3(new loja.THREE.Matrix3().setFromMatrix4(o.matrixWorld)).length() < 1.2) { poe("objeto " + (o.parent?.name || o.name), "o" + o.parent.id, o.matrixWorld, t.multiplyScalar(.45).toArray(), b.getCenter(new V()).toArray()); lista.at(-1).objeto = true; }
        return;
      }
      if (!g.parameters && g.boundingBox.getSize(new V()).length() > 1) return; // etiquetas juntas numa malha só: conferidas à parte
      const b = g.boundingBox, h = b.getSize(new V()).multiplyScalar(.5), c = b.getCenter(new V());
      const cor = o.material.color?.getHexString();
      poe(`${o.userData.nome || (o.geometry.type === "PlaneGeometry" ? "plano" : "móvel")} ${cor}${o.material.map ? " figura" : ""} ${o.scale.toArray().map(x => +x.toFixed(2))} ${(g.parameters?.width ?? h.x * 2).toFixed(2)}`, o.parent !== cena ? "g" + o.parent.id : "m" + lista.length, o.matrixWorld, h.toArray(), c.toArray());
    }
    o.children.forEach(anda);
  };
  cena.children.forEach(anda);
  for (const [i, t] of (loja.ETIQUETAS || []).entries()) poe("etiqueta", "p" + i, t.m, [t.larg / 2, t.alt / 2, 0]);
  // cartazes, avisos, cartões de marca e livros: numa malha só no jogo, conferidos um a um, também contra os móveis
  for (const [i, t] of (loja.folhas?.() || []).entries()) poe((t.fundo ? "" : "papel ") + t.nome, t.fundo ? "livros" : "f" + i, t.m, [t.larg / 2, t.alt / 2, (t.fundo || 0) / 2]), lista.at(-1).folha = true;
  const fundura = (a, b) => {
    const d = b.c.clone().sub(a.c); let min = 9;
    const eixo = (x) => { const n = x.length(); if (n < 1e-4) return true; x = x.clone().divideScalar(n); let s = 0; for (const o of [a, b]) for (let i = 0; i < 3; i++) s += Math.abs(o.eixos[i].dot(x)) * o.meias[i]; const p = s - Math.abs(d.dot(x)); min = Math.min(min, p); return p > 0; };
    for (const x of [...a.eixos, ...b.eixos]) if (!eixo(x)) return 0;
    for (const x of a.eixos) for (const y of b.eixos) if (!eixo(new V().crossVectors(x, y))) return 0;
    return min;
  };
  lista.sort((a, b) => a.c.x - a.r[0] - (b.c.x - b.r[0]));
  const pares = new Map();
  for (let i = 0; i < lista.length; i++) for (let j = i + 1; j < lista.length; j++) {
    const a = lista[i], b = lista[j]; if (b.c.x - b.r[0] > a.c.x + a.r[0]) break;
    if (a.dono === b.dono || (a.movel && b.movel) || Math.abs(a.c.y - b.c.y) > a.r[1] + b.r[1] || Math.abs(a.c.z - b.c.z) > a.r[2] + b.r[2]) continue;
    if (a.objeto && !b.folha || b.objeto && !a.folha) continue;
    if ((a.nome === "livro" && b.nome === "liso" || b.nome === "livro" && a.nome === "liso") && Math.min(...a.meias, ...b.meias) < .002) continue; // o barbante em volta da pilha de revistas
    // folhas finas (papel, vidro) contam pelo tanto que o outro objeto as atravessa
    let f = fundura(a, b); if (f <= 0) continue;
    const fino = Math.min(...a.meias) < .001 || Math.min(...b.meias) < .001;
    if (f < (fino ? .0006 : FOLGA)) continue;
    const ch = [a.dono, b.dono].sort().join("|"), v = pares.get(ch); if (!v || v.f < f) pares.set(ch, { f, a: [a.nome, b.nome].sort(), p: a.c.toArray().map(x => +x.toFixed(2)), q: b.c.toArray().map(x => +x.toFixed(2)) });
  }
  for (const x of loja.fisica?.atravessadas(FOLGA) || []) pares.set("física" + pares.size, { f: x.f, a: x.a.sort().map(n => "junk:" + n), p: x.p.map(v => +v.toFixed(2)), q: [] });
  return [...pares.values()];
}
module.exports = { conferir };

if (require.main === module) (async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  let total = 0;
  for (const s of sementes) {
    const p = await b.newPage({ viewport: { width: 320, height: 200 } });
    p.on("pageerror", e => { console.log("erro:", e.message); total++; });
    await p.addInitScript(() => { window.requestAnimationFrame = f => { window.__quadro = f; return 1; }; });
    await p.goto(`http://localhost:8123/jogo/?semente=${s}`);
    await p.waitForFunction(() => window.loja, null, { polling: 300, timeout: 90000 });
    let antes = -1; for (let i = 0; i < 40; i++) { const n = await p.evaluate(() => loja.pegaveis.length); if (n && n === antes) break; antes = n; await p.waitForTimeout(1500); }
    const r = await p.evaluate(`(${conferir})(${FOLGA})`); total += r.length;
    console.log(`semente ${s}: ${r.length} pares atravessados (${antes} modelos 3D, ${await p.evaluate(() => Object.keys(loja.ITENS).length)} peças à venda)`);
    if (process.env.MEDIDAS) console.log(await p.evaluate(() => Object.fromEntries(loja.pegaveis.map(x => { const g = x.userData.caixa.geometry.parameters; return [x.userData.ficha, [g.width, g.height, g.depth].map(v => +v.toFixed(3))]; }))));
    const g = {}; for (const x of r) { const k = x.a.map(n => process.env.TUDO ? n : n.split(" ").slice(0, 2).join(" ")).join(" × "); (g[k] ||= []).push(x); }
    for (const [k, l] of Object.entries(g).sort((a, b) => b[1].length - a[1].length)) { const m = l.reduce((a, b) => b.f > a.f ? b : a); console.log(`  ${l.length}\t${k}\t até ${(m.f * 1000).toFixed(0)} mm em ${m.p} / ${m.q}`); }
    await p.close();
  }
  await b.close(); process.exit(total ? 1 : 0);
})();
