// O mural de fotos da sala e o laboratório montado no banheiro: só os modelos. As regras e a tela ficam em revelacao.js.
import * as THREE from "three";
import { mat, caixa, cano, torno, bola, cabo, placa, grupo, pintar, madeira } from "./formas3d.js";
import { real } from "./materiais-casa.js";
import { blobDaFoto } from "./fotos.js";
import { VAGAS, COLUNAS } from "./revelacao.js";

// parede do fundo da sala (z), em cima da cama
export const MURAL = { x: -1.575, y: 1.525, z: 3.25, larg: 1.9, alt: 1.02 };
// onde a tábua do laboratório se apoia: de x0 a x1 na borda da banheira (y), do lado da pia; parede: a da lâmpada vermelha
export const BANHEIRA = { x0: -.45, x1: .29, y: .55, z0: 4.22, z1: 4.6, parede: -.45, fio: 1.95 };

export function montarMural(cena) {
  const { x, y, z, larg: L, alt: A } = MURAL, g = grupo(cena, x, y, z, Math.PI), MOLD = real("madeira-escura", 0xe0c8b8);
  const cortica = pintar(1024, 550, (c, w, h) => { c.fillStyle = "#b98a54"; c.fillRect(0, 0, w, h); for (let i = 0; i < 26000; i++) { c.fillStyle = `hsla(${26 + Math.random() * 12},${35 + Math.random() * 20}%,${28 + Math.random() * 42}%,.35)`; c.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 5, 1 + Math.random() * 3); } });
  caixa(g, L, A, .014, 0, -A / 2, .007, mat(0xffffff, .95, 0, { map: cortica }), 0);
  for (const s of [-1, 1]) { caixa(g, L + .07, .04, .032, 0, s * (A / 2 + .015) - .02, .016, MOLD, .004); caixa(g, .04, A, .032, s * (L / 2 + .015), -A / 2, .016, MOLD, .004); }
  // fio de luzinhas por cima da moldura
  const pontos = Array.from({ length: 9 }, (_, i) => [-L / 2 + i * L / 8, A / 2 + .035 - (i % 2 ? .055 : 0), .04]); cabo(g, pontos, .0025, mat(0x3a3128, .8), 90);
  const curva = new THREE.CatmullRomCurve3(pontos.map(p => new THREE.Vector3(...p))), LUZ = new THREE.MeshBasicMaterial({ color: 0xffdf9e });
  for (let i = 0; i < 21; i++) { const p = curva.getPointAt((i + .5) / 21), b = bola(g, .0085, p.x, p.y - .012, p.z, LUZ); b.scale.y = 1.4; b.castShadow = false; }
  const luz = new THREE.PointLight(0xffd8a0, .55, 1.7, 1.6); luz.position.set(0, A / 2 + .06, .42); g.add(luz);
  const area = new THREE.Mesh(new THREE.BoxGeometry(L, A, .03), new THREE.MeshBasicMaterial({ visible: false })); area.position.set(x, y, z - .02); area.userData.abre = "mural"; cena.add(area);

  const PINOS = [0xc2382c, 0x2f6fae, 0xe2b32c, 0x3d8a54, 0xf0ebe0].map(c => mat(c, .35)), PAPEL = mat(0xffffff, .9, 0, { side: THREE.DoubleSide });
  const cw = (L - .08) / COLUNAS, ch = (A - .06) / (VAGAS / COLUNAS), alvos = [area], presas = new Map(); let bilhete = null, vez = 0;
  const lugar = (n) => [-L / 2 + .04 + cw * (n % COLUNAS + .5), A / 2 - .03 - ch * ((n / COLUNAS | 0) + .5)];
  const tirar = (o) => { g.remove(o); o.traverse(m => { m.geometry?.dispose(); if (m.material?.map) { m.material.map.dispose(); m.material.dispose(); } }); const i = alvos.findIndex(m => m.parent === o); if (i >= 0) alvos.splice(i, 1); };
  // fotos: as do save que estão no mural (campo mural = espaço). Só mexe no que mudou.
  async function arrumar(fotos) {
    const minha = ++vez, chave = (f) => `${f.id}/${f.mural}`, quero = new Map(fotos.map(f => [chave(f), f]));
    for (const [k, o] of presas) if (!quero.has(k)) { tirar(o); presas.delete(k); }
    if (bilhete) { tirar(bilhete); bilhete = null; }
    if (!fotos.length) { // mural novo: um bilhete no meio
      bilhete = grupo(g, 0, 0, .017); bilhete.rotation.z = -.04;
      placa(bilhete, .3, .2, 0, 0, .001, mat(0xffffff, .9, 0, { map: pintar(480, 320, (c, w, h) => { c.fillStyle = "#f7e58a"; c.fillRect(0, 0, w, h); c.fillStyle = "#3a3222"; c.textAlign = "center"; c.font = "600 46px system-ui, sans-serif"; c.fillText("As suas fotos", w / 2, 130); c.fillText("vêm aqui", w / 2, 190); c.font = '500 34px "Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif'; c.fillText("写真を貼ろう", w / 2, 260); }) }));
      bola(bilhete, .008, 0, .085, .008, PINOS[0]);
    }
    await Promise.all([...quero].map(async ([k, f]) => {
      if (presas.has(k)) return;
      const blob = await blobDaFoto(f.id), im = blob && await createImageBitmap(blob).catch(() => null); if (!im) return;
      if (minha !== vez || presas.has(k)) { im.close(); return; }
      const esc = Math.min((cw - .035) / im.width, (ch - .035) / im.height), w = im.width * esc, h = im.height * esc, px = 560 / Math.max(w, h), b = .011;
      const mapa = pintar(Math.round((w + b * 2) * px), Math.round((h + b * 2) * px), (c, W, H) => { c.fillStyle = "#f5f1e6"; c.fillRect(0, 0, W, H); c.imageSmoothingQuality = "high"; c.drawImage(im, b * px, b * px, w * px, h * px); }); im.close();
      const [lx, ly] = lugar(f.mural), o = grupo(g, lx, ly, .0165 + (f.mural % 3) * .0008); o.rotation.z = ((f.mural * 37) % 7 - 3) * .012;
      const p = placa(o, w + b * 2, h + b * 2, 0, 0, 0, mat(0xffffff, .55, 0, { map: mapa })); p.castShadow = true; p.userData = { abre: "mural", foto: f.id }; alvos.push(p);
      bola(o, .0075, ((f.mural * 13) % 5 - 2) * .006, h / 2 - .002, .007, PINOS[f.mural % PINOS.length]); presas.set(k, o);
    }));
  }
  return { grupo: g, alvos, arrumar };
}

// Tábua sobre a banheira com bandejas, tanque e química, e um fio com os negativos secando. Tudo parado: entra na malha única da casa.
export function montarLaboratorio(cena) {
  const { x0, x1, y, z0, z1, parede, fio } = BANHEIRA, X = (x0 + x1) / 2, Z = (z0 + z1) / 2, T = y + .022, g = grupo(cena, 0, 0, 0);
  caixa(g, x1 - x0 + .02, .022, z1 - z0, X, y, Z, mat(0xffffff, .6, 0, { map: madeira([32, 40, 58]) }), .004);
  const bandeja = (x, cor, liquido) => { const m = mat(cor, .35), w = .17, d = .23, z = Z - .055; caixa(g, w, .006, d, x, T, z, m, .002); for (const s of [-1, 1]) { caixa(g, .007, .038, d, x + s * w / 2, T, z, m, .003); caixa(g, w, .038, .007, x, T, z + s * d / 2, m, .003); } caixa(g, w - .008, .004, d - .008, x, T + .014, z, mat(liquido, .06, .1), 0); };
  bandeja(x0 + .15, 0xb5382c, 0x6b4a34); bandeja(x0 + .345, 0xeeeae0, 0xb9c4bd); bandeja(x0 + .54, 0x3a5a86, 0x7f96a6);
  // folha a meio caminho na bandeja do meio, com a pinça
  const folha = placa(g, .1, .14, x0 + .345, T + .02, Z - .05, mat(0xd8d4c8, .3)); folha.rotation.x = -Math.PI / 2; folha.rotation.z = .12; const pin = caixa(g, .008, .006, .16, x0 + .4, T + .045, Z + .02, mat(0xc9a35a, .6), .002); pin.rotation.set(.25, .5, 0);
  // tanque de revelação, garrafas âmbar e proveta
  const PRETO = mat(0x17181a, .3), AMBAR = mat(0x4a2208, .12, .1), ROT = mat(0xe9e2cf, .8), az = Z + .13;
  torno(g, [[0, 0], [.042, 0], [.044, .004], [.043, .095], [.047, .097], [.047, .112], [.03, .116], [.026, .135], [.0, .137]], x0 + .1, T, az, PRETO);
  for (const [x, e] of [[x0 + .22, 1], [x0 + .315, .86]]) { torno(g, [[0, 0], [.034 * e, 0], [.036 * e, .006], [.036 * e, .1 * e], [.028 * e, .122 * e], [.013 * e, .134 * e], [.013 * e, .15 * e], [0, .15 * e]], x, T, az, AMBAR); cano(g, .0155 * e, .0155 * e, .018, x, T + .148 * e, az, PRETO, 24); cano(g, .0366 * e, .0366 * e, .05 * e, x, T + .03 * e, az, ROT, 32); }
  torno(g, [[0, 0], [.032, 0], [.032, .005], [.019, .007], [.019, .17], [.022, .176], [.0175, .172], [.0175, .01], [0, .01]], x0 + .42, T, az, mat(0xdce8ea, .08, 0, { transparent: true, opacity: .5 }));
  for (let i = 0; i < 2; i++) { const c = cano(g, .0125, .0125, .046, x0 + .5 + i * .045, T, az - .01 + i * .02, mat(i ? 0xd8d4c8 : 0xd9982b, .4), 24); cano(g, .013, .013, .004, c.position.x, T + .046, c.position.z, PRETO, 24); cano(g, .005, .005, .008, c.position.x, T + .05, c.position.z, PRETO, 12); }
  // lâmpada vermelha na parede
  const lam = grupo(g, parede + .01, 1.62, Z, Math.PI / 2); caixa(lam, .1, .14, .02, 0, -.07, .01, PRETO, .006); const v = bola(lam, .042, 0, 0, .045, new THREE.MeshBasicMaterial({ color: 0xff3a22 })); v.castShadow = false; v.scale.z = .7; const l = new THREE.PointLight(0xff3018, .7, 1.3, 1.6); l.position.set(parede + .14, 1.6, Z); cena.add(l);
  // fio com tiras de negativo presas por pregadores
  const za = 3.46, zb = 4.95, fx = X - .16; cabo(g, [[fx, fio, za], [fx, fio - .035, (za + zb) / 2], [fx, fio, zb]], .0018, mat(0xe8e4da, .8), 24);
  const NEG = mat(0xffffff, .25, .1, { side: THREE.DoubleSide, map: pintar(70, 720, (c, w, h) => { c.fillStyle = "#3b2114"; c.fillRect(0, 0, w, h); c.fillStyle = "#c9a888"; for (let y = 4; y < h; y += 13) { c.fillRect(4, y, 6, 7); c.fillRect(w - 10, y, 6, 7); } for (let i = 0; i < 7; i++) { const y0 = 6 + i * 102, d = c.createLinearGradient(0, y0, 0, y0 + 94); d.addColorStop(0, ["#7a3d1e", "#94562c", "#5c2c18"][i % 3]); d.addColorStop(.6, ["#c98a50", "#6a341a", "#b0713e"][i % 3]); d.addColorStop(1, "#d9a873"); c.fillStyle = d; c.fillRect(14, y0, w - 28, 94); } }) });
  [.12, .27, .42].forEach((k, i) => { const z = za + (zb - za) * (k + .22), h = [.5, .42, .5][i], yf = fio - .03, t = placa(g, .035, h, fx, yf - h / 2 - .02, z, NEG); t.rotation.y = 1.2 + i * .3; caixa(g, .012, .045, .012, fx, yf - .035, z, mat([0xd9b98a, 0xc2382c, 0x3f6f9e][i], .6), .002); caixa(g, .02, .02, .012, fx, yf - h - .035, z, PRETO, .003); });
  const area = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, .3, z1 - z0), new THREE.MeshBasicMaterial({ visible: false })); area.position.set(X, T + .1, Z); area.userData.abre = "revelar"; cena.add(area);
  return { alvo: area };
}
