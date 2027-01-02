// Kamera Mori: loja de câmeras usadas em 3D.
// Etapa 1b: layout e clima das fotos de referência (pé direito baixo, armários de vidro até o teto,
// ilha no meio, caixotes amarelos de junk, bandeirinhas, papéis por todo lado).
// Medidas em metros. Porta em z = 0, fundo em z = -FUNDO; x vai de XE (esquerda) a XD (direita).
import * as THREE from "three";
import { PointerLockControls } from "./vendor/addons/controls/PointerLockControls.js";
import { GLTFLoader } from "./vendor/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "./vendor/addons/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "./vendor/addons/environments/RoomEnvironment.js";
import { MODELOS } from "./modelos.js";
import { vestir, mostrarVidro, usaSimples } from "./desgaste.js";
import { criarEstoque, gerador, faixaIene, MUSEU, marcaDe, forma as formaDe } from "./estoque.js";
import { criarSinais } from "./marcas.js";
import { PECAS_VISUAIS, criarLotes, malhaSolta, montarCamera, lenteVisual } from "./provisorias.js";
import { criarTutorial, prepararPrimeira } from "./tutorial.js";
import * as carga from "./carregamento.js";
import { carregar, salvar, zerar, encerrarVisita, registro, iene as ieneFmt } from "./carteira.js";
import { desenharAlbum, conferirConquistas } from "./album.js";
import { desenharBalcao, buscarNaOficina, socorro, vender, consertar, contaTroca, entregarNaTroca, impedimento, restam } from "./balcao.js";
import { montarCasa, CABEM } from "./casa.js";
import { montarGuia } from "./guia.js";
import { montarAjustes, sensibilidade } from "./ajustes.js";
import { vigiarVersao } from "./versao.js";
import * as qualidade from "./qualidade.js";
import { montarEscada, naPortaDaOficina, SAIDA_DA_OFICINA, ESTACAO, naPortaDaEstacao, degrausDaEstacao } from "./escada.js";
import { criarPiso } from "./degraus.js";
import { montarEstacao } from "./estacao3d.js";
import { CORES_CAIXINHA, PORTA_FUNDOS, texVinil, texFundoArmario, texSaida, texCartoes, texTampo, texMural, foto, caixoteVazado, cestoFurado, caixaDePapelao, caixinha, plasticoAmassado, pano, sombrear, montarFundos } from "./ambientacao.js";
import { montarConveniencia } from "./conveniencia.js";
import { montarCorreio, naCaixaDoCorreio } from "./correio3d.js";
import { partir } from "./melodias.js";
import { prontos } from "./pedidos.js";
import { criarPasseios } from "./passeio.js";
import { montarOracao } from "./oracao.js";
import { montarOmikuji } from "./omikuji.js";
import { valendo as preceValendo, naMao, guardarPapel, efeitoDe, prazoDe } from "./sorte.js";
import { montarTecnica } from "./tecnica3d.js";
import { porObjetos, LOJA } from "./objetos3d.js";
import { criarVendedor } from "./vendedor.js";
import { montarVidaDaLoja } from "./loja-vida.js";
import { desenharEtiqueta as escreverEtiqueta, ETIQUETA, criarPapeis, criarLivros, aMao, versoLiso } from "./papeis.js";
import { tocar, tocarLeve, pararTeste, tocarTeste } from "./sons.js";
import * as ambiente from "./ambiente.js";
import { desenharAssistencia, avaliarMinha, falaLaudo, TECNICO } from "./assistencia.js";
import { aplicarCombinado } from "./pechincha.js";
import { montarConversa, criarFalas, comentario, NOME as VENDEDOR } from "./conversa.js";
import { falante, visitaDe } from "./papo.js";
import { mercado } from "./demanda.js";
import { criarFregueses } from "./fregueses.js";
import { criarLuzDaLoja, TOM as LUZ_DA_LOJA } from "./luz-loja.js";
import { gastar, vidroUsado } from "./materiais-loja.js";
import { montarUsoDaLoja, texTapete, ventar, ventarNoren } from "./loja-uso.js";
import { abrirFisica, criarFisica } from "./fisica.js";
import { receberOnline } from "./oficina.js";
import { montarTelaBancada, noticiasOnline } from "./bancada.js";
import { atualizarPedidosOnline, abertos as pedidosAbertos, combina, textoDo as textoDoPedido } from "./compradores.js";
import { montarTelaFotos, buscarNoLaboratorio, noMural, legendaDe } from "./revelacao.js";
import { temRolo, acharRolo, PISTA as PISTA_ROLO } from "./rolo-achado.js";
import { NOTAS, defeitoDe, serve, lenteFixa } from "./achados.js";
import { tempoDe, eventosDe, LUGARES as LUGARES_PASSEIO, CASA as ESTACAO_CASA, LOJA as ESTACAO_LOJA, TEMPLO, duracao } from "./passeios/calendario.js";
import { TARDE, ABRE, hora, testesDe, testesFeitos, anotarTeste, pistasDe, aVista, daTempo, fechou } from "./inspecao.js";

const LARG = 4.8, FUNDO = 7, ALT = 2.3, XE = -LARG / 2, XD = LARG / 2;
const OLHO = 1.6, OLHO_AGACHADO = .85, RAIO = 0.2;
// O save abre primeiro: ele diz qual é a visita atual, e a semente dela monta a mesma loja ao recarregar a página.
const SAVE = carregar();
const CHOVE = tempoDe(SAVE.dia) === "chuva"; // o tempo do dia vale para a rua, a vista de casa e os sons
const PRONTAS = buscarNaOficina(SAVE), ONLINE = receberOnline(SAVE), AJUDA = socorro(SAVE);
const acaso = gerador(SAVE.semente ^ 0x5bd1e995);
const rnd = (a = 1, b) => b === undefined ? acaso() * a : a + acaso() * (b - a);
const sorteia = (lista) => lista[acaso() * lista.length | 0];

// ---------- estoque: as câmeras do site, sorteadas a cada visita (veja estoque.js) ----------
// "so_site" em cameras.json = câmera que fica só no site, fora do jogo (as Mitsuca, vendidas no Brasil e sem modelo 3D)
const FICHAS = {}; let CATALOGO = [];
for (const url of ["../dados/cameras.json", "dados/cameras.json"]) {
  try { const r = await fetch(url); if (!r.ok) continue; CATALOGO = ((await r.json()).cameras || []).filter(c => !c.so_site); break; } catch { }
}
for (const c of CATALOGO) FICHAS[c.id] = c;
// lentes do site: um arquivo por grupo em dados/lentes/ (os que começam com "_" são exemplos)
const ARQ_LENTES = ["canon", "canon-fd", "nikon", "leica-zeiss", "medio-formato", "outras", "vintage",
  "bronica", "mamiya", "hasselblad", "pentax-medio", "contax", "rollei-pentacon", "leica-r-s", "olympus-m43", "minolta", "nikon-outras", "fujifilm", "canon-outras"];
const LENTES = {};
for (const pasta of ["../dados/lentes/", "dados/lentes/"]) {
  const lotes = await Promise.all(ARQ_LENTES.map(a => fetch(pasta + a + ".json").then(r => r.ok ? r.json() : []).catch(() => [])));
  for (const l of lotes.flat()) if (l?.id) LENTES[l.id] = l;
  if (Object.keys(LENTES).length) break;
}
// raridade (1 a 5) de cada câmera e lente: dados/raridade.json, gerado por ferramentas/raridade.py
let RARIDADE = { niveis: [], cameras: {}, lentes: {} };
for (const url of ["../dados/raridade.json", "dados/raridade.json"]) {
  try { const r = await fetch(url); if (!r.ok) continue; RARIDADE = await r.json(); break; } catch { }
}
for (const c of CATALOGO) c.rr = RARIDADE.cameras?.[c.id] || 1;
for (const l of Object.values(LENTES)) l.rr = RARIDADE.lentes?.[l.id] || 1;
const NIVEL_RR = (n) => RARIDADE.niveis?.find(x => x.n === n);
const ESTOQUE = CATALOGO.length ? criarEstoque(CATALOGO, SAVE.semente, Object.values(LENTES), SAVE.sorteDaLoja) : null;
// pedidos de compradores da internet (compradores.js): os que chegaram hoje
const PEDIDOS_NOVOS = CATALOGO.length ? atualizarPedidosOnline(SAVE, { cameras: CATALOGO, lentes: Object.values(LENTES) }) : []; salvar(SAVE);
// câmeras que já têm modelo 3D (modelos.js), pelo id da ficha
const COM_MODELO = new Map(MODELOS.filter(m => m.ficha).map(m => [m.ficha, m]));
// Os destaques do dono (3 prateleiras abaixo da plaquinha vermelha, 12 vagas) mostram câmeras que já têm modelo 3D.
// Com até 12 modelos, todos aparecem em toda visita; com mais, o sorteio escolhe 12.
const DESTAQUES = ESTOQUE ? ESTOQUE.embaralha([...COM_MODELO.keys()].filter(id => (COM_MODELO.get(id).medidas?.[1] ?? 0) < .2)).slice(0, 12).map(id => ESTOQUE.reservar(id)).filter(Boolean) : [];
{ // as da mesma marca ficam lado a lado
  const ordem = [...new Set(DESTAQUES.map(d => marcaDe(d.camera)))]; DESTAQUES.sort((a, b) => ordem.indexOf(marcaDe(a.camera)) - ordem.indexOf(marcaDe(b.camera)));
}
prepararPrimeira(SAVE, DESTAQUES); // no tutorial, a Canon A-1 é a primeira compra
const nomeCamera = (c) => !c ? "" : (c.n || "").startsWith(c.b || "\u0000") ? c.n : `${c.b || ""} ${c.n || ""}`.trim();
const nomeItem = (it) => it?.lente ? it.lente.nome : nomeCamera(it?.camera);

// ---------- motor ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
// Resolução adaptativa: começa na maior do nível de qualidade e baixa sozinha se o computador não segurar ~50 quadros/s.
const limites = () => { const [a, b] = qualidade.Q().res, max = Math.min(devicePixelRatio, b); return [Math.min(a, max), max]; };
let resAtual = limites()[1], luzLoja = null; // luzLoja: a luz gravada da loja (luz-loja.js)
renderer.setPixelRatio(resAtual);
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
// A loja é parada: as sombras são calculadas só quando algo muda (montagem, modelo novo, pegar/devolver),
// e não a cada quadro. Antes, as 3 lâmpadas com sombra redesenhavam a loja inteira 18 vezes por quadro.
renderer.shadowMap.autoUpdate = false;
const atualizarSombras = () => { renderer.shadowMap.needsUpdate = true; luzLoja?.conferir(); };
document.body.prepend(renderer.domElement);

const cena = new THREE.Scene();
const MAT_MIRA = new THREE.MeshBasicMaterial();
renderer.setClearColor(0x101214); // sem fundo próprio: pela porta aparece a cena da rua (escada.js)
const pmrem = new THREE.PMREMGenerator(renderer);
const REFLEXO = cena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; // a loja depois troca pelo reflexo dela mesma
cena.environmentIntensity = 0.45;

const camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.03, 80);
camera.position.set(0.05, OLHO, -0.55);

// ---------- texturas desenhadas no código ----------
function telaCanvas(w, h, desenha) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  desenha(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
function ruido(g, w, h, n, a, claro = .5) {
  for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${acaso() < claro ? "255,255,255" : "0,0,0"},${acaso() * a})`; g.fillRect(rnd(w), rnd(h), 1 + rnd(2), 1 + rnd(2)); }
}
function repete(t, x, y) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; }
const FONTE = `"Hiragino Sans","Yu Gothic","Noto Sans JP","Segoe UI",sans-serif`;

const texChao = repete(texVinil(), LARG / 1.8, FUNDO / 1.8);
const texParede = repete(telaCanvas(256, 256, (g, w, h) => { g.fillStyle = "#e6e2d8"; g.fillRect(0, 0, w, h); ruido(g, w, h, 3000, .04); }), 3, 1.5);
// forro de placas com furinhos, como nas fotos
const texForro = repete(telaCanvas(256, 256, (g, w, h) => {
  g.fillStyle = "#e9e7e1"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(70,70,70,${rnd(.15, .45)})`; g.beginPath(); g.arc(rnd(w), rnd(h), rnd(.6, 1.6), 0, 7); g.fill(); }
  g.strokeStyle = "#b9b6ae"; g.lineWidth = 3; g.strokeRect(0, 0, w, h);
}), LARG / 0.6, FUNDO / 0.6);
// etiquetas de preço escritas à mão (a cor do papel vem de cada instância)
const texEtiqueta = telaCanvas(64, 48, (g, w, h) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h);
  g.strokeStyle = "#222"; g.lineWidth = 2;
  for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(6, 12 + i * 12); for (let x = 6; x < w - 6; x += 5) g.lineTo(x, 12 + i * 12 + rnd(-2, 2)); g.stroke(); }
});
const texGrade = telaCanvas(128, 128, (g, w, h) => {
  g.fillStyle = "#f1efe8"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#9a978f"; for (let y = 24; y < h - 20; y += 8) g.fillRect(22, y, w - 44, 3);
  g.strokeStyle = "#cfccc4"; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20);
});

function placa(linhas, { w = 512, h = 128, fundo = "#b8241c", cor = "#fff6e6", borda = null, fonte = "bold", inclina = 0, faixas = null, oval = false } = {}) {
  return telaCanvas(w, h, (g) => {
    if (oval) {
      g.clearRect(0, 0, w, h);
      g.fillStyle = "#111"; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - 2, h / 2 - 2, 0, 0, 7); g.fill();
      g.fillStyle = fundo; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - 12, h / 2 - 12, 0, 0, 7); g.fill();
    } else { g.fillStyle = fundo; g.fillRect(0, 0, w, h); }
    if (faixas) faixas.forEach(([y, hh, c]) => { g.fillStyle = c; g.fillRect(0, y * h, w, hh * h); });
    if (borda) { g.strokeStyle = borda; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); }
    g.fillStyle = cor; g.textAlign = "center"; g.textBaseline = "middle";
    g.save(); g.translate(w / 2, h / 2); g.rotate(inclina);
    const tam = h / (linhas.length + 0.6);
    linhas.forEach((l, i) => {
      const [txt, esc = 1, dy = 0] = Array.isArray(l) ? l : [l];
      g.font = `${fonte} ${tam * esc | 0}px ${FONTE}`;
      g.fillText(txt, 0, (i - (linhas.length - 1) / 2) * tam * 1.05 + dy * h, w * .92);
    });
    g.restore();
  });
}
const FOTOS = Array(18).fill(null); // cada foto é desenhada uma vez e aparece em mais de um lugar
// papel colado na parede: aviso, calendário ou foto
function papel(tipo) {
  if (tipo === "calendario") return telaCanvas(256, 300, (g, w, h) => {
    g.fillStyle = "#fbfaf6"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#222"; g.font = `bold 34px ${FONTE}`; g.fillText("12", 16, 46); g.font = `14px ${FONTE}`; g.fillText("DECEMBER 2026", 70, 40);
    for (let i = 0; i < 35; i++) { const d = i - 1; if (d < 1 || d > 31) continue; g.fillStyle = i % 7 === 0 ? "#c22" : i % 7 === 6 ? "#24a" : "#222"; g.font = `bold 22px ${FONTE}`; g.fillText(d, 18 + (i % 7) * 34, 100 + (i / 7 | 0) * 38); }
  });
  if (tipo === "foto") { const i = acaso() * FOTOS.length | 0; return FOTOS[i] ||= foto(); }
  // aviso: título e linhas
  const titulo = sorteia(["高価買取", "営業時間", "お知らせ", "SALE", "免税 TAX FREE", "ジャンク品", "WELCOME", "CARD OK", "動作保証", "現金特価"]);
  const fundo = sorteia(["#fbfaf6", "#fbfaf6", "#fff3a8", "#ffd7e1", "#d9f0ff"]);
  return telaCanvas(200, 260, (g, w, h) => {
    g.fillStyle = fundo; g.fillRect(0, 0, w, h);
    g.fillStyle = sorteia(["#c3261c", "#1b3f8f", "#222"]); g.font = `bold 30px ${FONTE}`; g.textAlign = "center"; g.fillText(titulo, w / 2, 44, w - 16);
    g.fillStyle = "#333";
    for (let y = 70; y < h - 16; y += 16) g.fillRect(14, y, rnd(80, w - 28), 6);
  });
}
// bandeiras desenhadas (formas simples)
function bandeira(p) {
  return telaCanvas(96, 64, (g, w, h) => {
    const v = (cs) => cs.forEach((c, i) => { g.fillStyle = c; g.fillRect(i * w / cs.length, 0, w / cs.length + 1, h); });
    const hz = (cs) => cs.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * h / cs.length, w, h / cs.length + 1); });
    switch (p) {
      case "fr": v(["#1f3f9a", "#fff", "#d42a2a"]); break;
      case "it": v(["#1d8a3c", "#fff", "#d42a2a"]); break;
      case "de": hz(["#111", "#d42a2a", "#f5c518"]); break;
      case "jp": g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#c8102e"; g.beginPath(); g.arc(w / 2, h / 2, 18, 0, 7); g.fill(); break;
      case "ch": g.fillStyle = "#d52b1e"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.fillRect(w / 2 - 6, h / 2 - 20, 12, 40); g.fillRect(w / 2 - 20, h / 2 - 6, 40, 12); break;
      case "se": g.fillStyle = "#1b5aa6"; g.fillRect(0, 0, w, h); g.fillStyle = "#f5c518"; g.fillRect(29, 0, 14, h); g.fillRect(0, h / 2 - 7, w, 14); break;
      case "br": g.fillStyle = "#1d9b3c"; g.fillRect(0, 0, w, h); g.fillStyle = "#f5d218"; g.beginPath(); g.moveTo(8, h / 2); g.lineTo(w / 2, 6); g.lineTo(w - 8, h / 2); g.lineTo(w / 2, h - 6); g.fill(); g.fillStyle = "#1f3f8a"; g.beginPath(); g.arc(w / 2, h / 2, 14, 0, 7); g.fill(); break;
      case "uk":
        g.fillStyle = "#1f2f7a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#fff"; g.lineWidth = 12; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, h); g.moveTo(w, 0); g.lineTo(0, h); g.stroke();
        g.strokeStyle = "#c8102e"; g.lineWidth = 4; g.stroke();
        g.fillStyle = "#fff"; g.fillRect(w / 2 - 9, 0, 18, h); g.fillRect(0, h / 2 - 9, w, 18); g.fillStyle = "#c8102e"; g.fillRect(w / 2 - 5, 0, 10, h); g.fillRect(0, h / 2 - 5, w, 10); break;
      case "us": hz(["#b22234", "#fff", "#b22234", "#fff", "#b22234", "#fff", "#b22234"]); g.fillStyle = "#3c3b6e"; g.fillRect(0, 0, w * .42, h * .54); break;
      case "ca": v(["#d52b1e", "#fff", "#d52b1e"]); g.fillStyle = "#d52b1e"; g.beginPath(); g.moveTo(w / 2, 14); g.lineTo(w / 2 + 12, h / 2 + 4); g.lineTo(w / 2, h - 14); g.lineTo(w / 2 - 12, h / 2 + 4); g.fill(); break;
      default: hz(["#ddd"]);
    }
  });
}

// ---------- materiais ----------
const M = {
  chao: new THREE.MeshStandardMaterial({ map: texChao, roughness: .42 }),
  parede: new THREE.MeshStandardMaterial({ map: texParede, roughness: .9 }),
  forro: new THREE.MeshStandardMaterial({ map: texForro, roughness: .95 }),
  aluminio: new THREE.MeshStandardMaterial({ color: 0xc3c6ca, metalness: .85, roughness: .32 }),
  cinza: new THREE.MeshStandardMaterial({ color: 0x8b8e92, roughness: .6, metalness: .3 }),
  branco: new THREE.MeshStandardMaterial({ color: 0xf1efe9, roughness: .7 }),
  preto: new THREE.MeshStandardMaterial({ color: 0x1b1b1d, roughness: .5 }),
  madeira: new THREE.MeshStandardMaterial({ color: 0xc9a46a, roughness: .55 }),
  vidro: new THREE.MeshStandardMaterial({ color: 0xe6f2f0, roughness: .03, transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 2.2 }),
  fundoArmario: new THREE.MeshStandardMaterial({ map: texFundoArmario(), color: 0xb4b6ba, roughness: .8 }),
  luz: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xf4f8ff, emissiveIntensity: 2.6 }),
  ledArmario: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xf8fbff, emissiveIntensity: 2.2 }),
  tapeteVerde: new THREE.MeshStandardMaterial({ map: texTapete(), roughness: .8 }),
};
// cinquenta anos de uso (materiais-loja.js): veio e canto gasto na madeira, risco no metal, encardido no plástico, dedo no vidro
gastar(M.madeira, { veio: 1, risco: .12, sujo: .2, mao: .5, raspa: 0xe6cfa4, canto: .5 }); gastar(M.aluminio, { risco: .3, raspa: 0xf2f4f6, canto: .3, brilho: .45, mao: .16 }); gastar(M.cinza, { risco: .16, raspa: 0xc9ccd0, pe: .5 });
gastar(M.preto, { caixa: false, risco: .1, sujo: .12, pe: 0 }); gastar(M.branco, { risco: .06, raspa: 0xcfcabd, sujo: .22 }); vidroUsado(M.vidro); gastar(M.fundoArmario, { risco: .05, sujo: .3, raspa: 0x4a4d52, canto: 0, pe: 0, metros: .9 });

const geoCaixa = new THREE.BoxGeometry(1, 1, 1);
const raiz = cena;
function caixa(sx, sy, sz, x, y, z, mat, sombra = true, pai = raiz) {
  const m = new THREE.Mesh(geoCaixa, mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z);
  m.castShadow = sombra; m.receiveShadow = true; pai.add(m); return m;
}
function plano(w, h, mat, x, y, z, ry = 0, rx = 0, pai = raiz) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; pai.add(m); return m;
}
function matTex(tex, brilho = .12, transp = false) { return new THREE.MeshStandardMaterial({ map: tex, roughness: .75, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: brilho, transparent: transp, alphaTest: transp ? .5 : 0, side: THREE.DoubleSide }); }
function quadro(tex, w, h, x, y, z, ry = 0, pai = raiz, rz = 0) { const m = plano(w, h, matTex(tex), x, y, z, ry, 0, pai); m.rotation.z = rz; return m; }

// ---------- peças instanciadas: câmeras, lentes, etiquetas, sacos, caixotes, caixas ----------
const PECAS = {
  corpo: { geo: new THREE.BoxGeometry(1, 1, 1), mat: new THREE.MeshStandardMaterial({ roughness: .55, metalness: .1 }) },
  topo: { geo: new THREE.BoxGeometry(1, 1, 1), mat: new THREE.MeshStandardMaterial({ roughness: .3, metalness: .85 }) },
  lente: { geo: new THREE.CylinderGeometry(1, 1, 1, 18).rotateX(Math.PI / 2), mat: new THREE.MeshStandardMaterial({ roughness: .35, metalness: .55 }) },
  vidroLente: { geo: new THREE.CircleGeometry(1, 18), mat: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .05, metalness: .9, envMapIntensity: 1.5 }), sombra: false },
  etiqueta: { geo: new THREE.PlaneGeometry(1, 1), mat: new THREE.MeshStandardMaterial({ map: texEtiqueta, roughness: .9, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: texEtiqueta, emissiveIntensity: .08 }), sombra: false },
  saco: { ...plasticoAmassado(), sombra: false },
  caixote: caixoteVazado(), cesto: cestoFurado(), papelao: caixaDePapelao(), caixinha: caixinha(0), caixinhaB: caixinha(1), caixinhaC: caixinha(2), caixinhaD: caixinha(3),
  liso: { geo: new THREE.BoxGeometry(1, 1, 1), mat: new THREE.MeshStandardMaterial({ roughness: .7 }) },
  tubo: { geo: new THREE.CylinderGeometry(.5, .5, 1, 20), mat: new THREE.MeshStandardMaterial({ roughness: .5 }) },
  argola: { geo: new THREE.TorusGeometry(.5, .05, 6, 24), mat: new THREE.MeshStandardMaterial({ roughness: .6 }) },
  metal: { geo: new THREE.BoxGeometry(1, 1, 1), mat: new THREE.MeshStandardMaterial({ roughness: .34, metalness: .75 }) },
  borda: { geo: new THREE.BoxGeometry(1, 1, 1), mat: new THREE.MeshStandardMaterial({ roughness: .12, emissive: 0x9fd8c4, emissiveIntensity: .28 }), sombra: false }, // canto do vidro, esverdeado
};
const CAIXINHAS = ["caixinha", "caixinhaB", "caixinhaC", "caixinhaD"];
gastar(PECAS.liso.mat, { risco: .12, raspa: 0xd9d6cf, canto: .3 }); gastar(PECAS.metal.mat, { risco: .3, raspa: 0xf4f5f6, canto: .4, brilho: .45 }); gastar(PECAS.papelao.mat, { risco: .05, sujo: .3, raspa: 0xe2c79c, canto: .45, pe: .35 });
gastar(PECAS.tubo.mat, { risco: .1, caixa: false }); gastar(PECAS.caixote.mat, { risco: .16, sujo: .3, raspa: 0xfff3cf, canto: .28, pe: .4 }); for (const k of ["caixinha", "caixinhaB", "caixinhaC", "caixinhaD"]) gastar(PECAS[k].mat, { risco: .06, sujo: .24, raspa: 0xf3efe4, canto: .7, pe: 0 });
Object.defineProperties(PECAS, Object.getOwnPropertyDescriptors(PECAS_VISUAIS)); // o desenho das câmeras e lentes (provisorias.js)
const INVISIVEIS = ["corpo", "topo", "lente", "vidroLente"]; // caixas simples: só para a mira e para medir
const inst = Object.fromEntries(Object.keys(PECAS).map(k => [k, []]));
const C = (h) => new THREE.Color(h);
const PRETO = C(0x141414), CROMO = C(0xe0e0e0);
const PAPEIS = [C(0xffffff), C(0xf6eedc), C(0xffffff), C(0xf7d9df), C(0xf6eedc), C(0xcdeadb), C(0xffffff)];
const TONS_PAPELAO = [C(0xffffff), C(0xf0dcc0), C(0xffe9c9), C(0xe0cdb4)];
const CORES_CAIXOTE = [...Array(14).fill(C(0xf0b21a)), C(0xe8a012), C(0xe8a012), C(0xe8a012), C(0x2f9a4c), C(0x46597a)]; // quase todos amarelos, de colheita
const _p = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler();
let nItem = 0;
function mat(x, y, z, ry = 0, rx = 0, rz = 0, esc = 1) { return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(esc, esc, esc)); }
// Desgaste visível: peça junk ou "com marcas de uso" sai empoeirada; lente com fungo/névoa tem o vidro um pouco leitoso
// (só quem olha de perto percebe; a inspeção confirma). Ajustado por marcarDesgaste() antes de montar cada peça.
const PO = C(0x8a7d66);
let sujeira = 0, vidroRuim = 0;
function marcarDesgaste(est) {
  const e = est?.estado;
  sujeira = !e ? 0 : e.nota === "J" ? .3 + .08 * e.defeitos.length : e.nota === "C" ? .14 : 0;
  vidroRuim = e?.defeitos.some(d => d.vis) ? (e.nota === "J" ? .45 : .28) : 0;
}
function peca(tipo, base, px, py, pz, sx, sy, sz, cor, id = -1, rot = null, marca = 0) {
  _q.identity(); if (rot) _q.setFromEuler(_e.set(rot[0], rot[1], rot[2]));
  _p.compose(_v.set(px, py, pz), _q, _s.set(sx, sy, sz));
  inst[tipo].push({ m: base.clone().multiply(_p), cor, id, suj: sujeira, vid: vidroRuim, marca, dono });
}
let dono = 0, donos = 0; // partes de um mesmo objeto só de enfeite: ferramentas/conferir-atravessados.js não compara umas com as outras
function junto(fazer, movel) { const antes = dono; dono ||= movel ? "móvel" : ++donos; // movel: parte de um móvel, encaixada nele de propósito (só importa para ferramentas/conferir-atravessados.js)
  const r = fazer(); dono = antes; return r; }
// Câmera provisória (enquanto não há .glb), com a forma do tipo dela (provisorias.js). A lente aponta para +z local.
// Formas: slr, rf, compacta, dslr, mirrorless, medio (caixote estilo Hasselblad), tlr (duas lentes).
const ITENS = {}; // id do item → câmera do estoque que ele representa
function camera35(base, tipo, est = null) {
  const id = nItem++;
  if (est) ITENS[id] = { ...est, base };
  marcarDesgaste(est);
  montarCamera(peca, base, tipo, est, id, acaso);
  sujeira = vidroRuim = 0;
  return id;
}
// Uma câmera do estoque para um lugar da loja ("slr", "junk", ...). Sem dados, sorteia uma forma qualquer.
function cameraDoEstoque(base, lugar, formas = ["slr", "rf", "compacta"]) {
  const est = ESTOQUE?.tirar(lugar);
  return camera35(base, est?.forma || sorteia(formas), est);
}
// Lente deitada com a frente para +z local, ou em pé.
// est: uma lente do estoque (dá para pegar e inspecionar); sem est, é só enfeite.
function lenteSolta(base, emPe = false, est = null, tam = est?.tam) {
  const id = nItem++;
  if (est) ITENS[id] = { ...est, base, emPe };
  marcarDesgaste(est);
  const r = tam?.r ?? rnd(.026, .042), c = tam?.c ?? rnd(.035, .13);
  const cor = (est ? (est.lente.ano || 2000) < 1975 && acaso() < .5 : acaso() < .15) ? CROMO : PRETO;
  const v = lenteVisual(est?.lente, cor === CROMO, r, c);
  if (emPe) {
    peca(v.k, base, 0, c / 2, 0, r, r, c, v.cor, id, [-Math.PI / 2, 0, 0]);
    peca("lente", base, 0, c / 2, 0, r, r, c, cor, id, [-Math.PI / 2, 0, 0]);
    peca("vidroLente", base, 0, c + .001, 0, r * .8, r * .8, 1, PRETO, id, [-Math.PI / 2, 0, 0]);
  } else {
    peca(v.k, base, 0, r, 0, r, r, c, v.cor, id);
    peca("lente", base, 0, r, 0, r, r, c, cor, id);
    peca("vidroLente", base, 0, r, c / 2 + .001, r * .8, r * .8, 1, PRETO, id);
  }
  sujeira = vidroRuim = 0;
  return id;
}
// Etiqueta de preço. Com uma peça do estoque, é a etiqueta dela (nome, nota em japonês e preço, escrita como
// nas lojas de Tóquio); sem peça, é só um papelzinho rabiscado.
const ETIQUETAS = [];
function etiquetaPreco(base, x, y, z, larg = .032, est = null) {
  const rot = [rnd(-.3, .1), rnd(-.3, .3), rnd(-.22, .22)];
  if (!est) { peca("etiqueta", base, x, y, z, larg, larg * .7, 1, sorteia(PAPEIS), -1, rot); return; }
  _q.setFromEuler(_e.set(rot[0] * .5, rot[1] * .5, rot[2] * .6));
  ETIQUETAS.push({ m: base.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), _q.clone(), new THREE.Vector3(1, 1, 1))), est, larg: ETIQUETA.larg, alt: ETIQUETA.alt });
}
const desenharEtiqueta = (g, ox, oy, w, h, est) => escreverEtiqueta(g, ox, oy, w, h, est, est.lente ? est.lente.nome : nomeCamera(est.camera)); // papeis.js
// Todas as etiquetas viram poucas malhas: cada lote desenha até 336 etiquetas numa textura grande (atlas).
function montarEtiquetas() {
  const CW = ETIQUETA.px, CH = ETIQUETA.py, COLS = 16, ROWS = 21, POR = COLS * ROWS;
  for (let a = 0; a < ETIQUETAS.length; a += POR) {
    const lote = ETIQUETAS.slice(a, a + POR);
    const cv = document.createElement("canvas"); cv.width = CW * COLS; cv.height = CH * Math.ceil(lote.length / COLS);
    const g = cv.getContext("2d");
    const pos = [], uv = [], idx = [], v = new THREE.Vector3();
    lote.forEach((t, i) => {
      const cx = i % COLS, cy = i / COLS | 0;
      desenharEtiqueta(g, cx * CW, cy * CH, CW, CH, t.est);
      const u0 = cx / COLS, u1 = (cx + 1) / COLS, v0 = 1 - (cy + 1) * CH / cv.height, v1 = 1 - cy * CH / cv.height;
      const b = pos.length / 3;
      for (const [x, y, uu, vv] of [[-.5, -.5, u0, v0], [.5, -.5, u1, v0], [.5, .5, u1, v1], [-.5, .5, u0, v1]]) {
        v.set(x * t.larg, y * t.alt, 0).applyMatrix4(t.m); pos.push(v.x, v.y, v.z); uv.push(uu, vv);
      }
      idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; tx.flipY = true;
    const malha = new THREE.Mesh(geo, versoLiso(new THREE.MeshStandardMaterial({ map: tx, roughness: .9, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: .2 })));
    malha.receiveShadow = true; cena.add(malha);
  }
}
const malhasInst = {}, lotes = criarLotes(cena);
function montarInstancias() {
  for (const [k, lista] of Object.entries(inst)) {
    if (!lista.length) continue;
    if (PECAS[k].visual) { lotes.montar(k, lista); continue; }
    const im = new THREE.InstancedMesh(PECAS[k].geo, PECAS[k].mat, lista.length);
    lista.forEach((it, i) => { im.setMatrixAt(i, it.m); im.setColorAt(i, it.cor); });
    im.castShadow = PECAS[k].sombra !== false; im.receiveShadow = true;
    im.visible = !INVISIVEIS.includes(k);
    cena.add(im); malhasInst[k] = im;
  }
}
function esconderItens(ids) {
  for (const id of ids) { const k = PECA_DO_ITEM.get(+id); if (k) k.oculta = true; }
  const zero = new THREE.Matrix4().makeScale(0, 0, 0);
  for (const [k, lista] of Object.entries(inst)) {
    if (PECAS[k].visual) { lista.forEach((it, i) => { if (ids.includes(it.id)) lotes.esconder(k, i); }); continue; }
    if (!malhasInst[k]) continue;
    lista.forEach((it, i) => { if (ids.includes(it.id)) malhasInst[k].setMatrixAt(i, zero); });
    malhasInst[k].instanceMatrix.needsUpdate = true;
  }
}

// ---------- vagas para modelos GLB e colisão ----------
const VAGAS = { balcao: [], destaques: [] };
function vaga(lugar, pos, giro, ids = []) { VAGAS[lugar]?.push({ x: pos.x, y: pos.y, z: pos.z, giro, ids, livre: true }); }
const solidos = []; // retângulos no chão: [xmin, xmax, zmin, zmax]
const VOLUMES = []; // os mesmos com altura, [x0, x1, y0, y1, z0, z1]: é o que faz a sombra dos cantos
function solido(x0, x1, z0, z1, alto = ALT) { VOLUMES.push([Math.min(x0, x1), Math.max(x0, x1), .01, alto, Math.min(z0, z1), Math.max(z0, z1)]); solidos.push([Math.min(x0, x1), Math.max(x0, x1), Math.min(z0, z1), Math.max(z0, z1)]); }
// retângulo de colisão de algo centrado em (cx, cz), com largura w (eixo x local) e fundo d, girado de 'giro' (múltiplos de 90°)
function solidoGirado(cx, cz, w, d, giro, alto) {
  const vira = Math.abs(Math.sin(giro)) > .5;
  const hx = (vira ? d : w) / 2, hz = (vira ? w : d) / 2;
  solido(cx - hx, cx + hx, cz - hz, cz + hz, alto);
}

// ---------- medir antes de colocar, para nada atravessar nada ----------
// Monta uma peça na origem e mede a caixa que ela ocupa. por(base) leva a peça para o lugar; tirar() desiste dela.
// Câmera que tem modelo 3D conta com as medidas dele (modelos.js), que entra depois no lugar da provisória.
function medir(fazer) {
  const antes = Object.fromEntries(Object.keys(inst).map(k => [k, inst[k].length]));
  const id = fazer(new THREE.Matrix4()), novas = Object.keys(inst).flatMap(k => inst[k].slice(antes[k]).map(e => ({ k, e })));
  const cx = new THREE.Box3(), b = new THREE.Box3(), med = COM_MODELO.get(ITENS[id]?.camera?.id)?.medidas;
  for (const { k, e } of novas) { const g = PECAS[k].geo; if (!g.boundingBox) g.computeBoundingBox(); cx.union(b.copy(g.boundingBox).applyMatrix4(e.m)); }
  if (med) cx.union(b.set(_v.set(-med[0] / 2, 0, -med[2] / 2), _s.set(med[0] / 2, med[1] + .004, med[2] / 2)));
  return {
    id, cx, modelo: !!med,
    por(base) { for (const { e } of novas) e.m.premultiply(base); if (ITENS[id]) ITENS[id].base = base.clone(); return id; },
    tirar() { for (const { k, e } of novas) inst[k].splice(inst[k].indexOf(e), 1); delete ITENS[id]; },
  };
}
// caixa que a peça ocupa depois de girada
const girada = (cx, ry = 0, rx = 0) => cx.clone().applyMatrix4(mat(0, 0, 0, ry, rx));
// Papéis colados sem ficar um por cima do outro: guarda os retângulos ocupados e procura um canto livre.
function lugarLivre(ocupados, w, h, sortear) {
  for (let t = 0; t < 40; t++) {
    const [x, y] = sortear(), folga = .012;
    if (ocupados.some(o => Math.abs(o[0] - x) < (o[2] + w) / 2 + folga && Math.abs(o[1] - y) < (o[3] + h) / 2 + folga)) continue;
    ocupados.push([x, y, w, h]); return [x, y];
  }
  return null;
}
const NO_ALTO = []; // caixas do que fica perto do teto: as bandeirinhas desviam

// ---------- caixote plástico com junk dentro ----------
// Empilha as peças como se tivessem caído ali: cada uma pousa no fundo ou em cima das que já estão, no ponto mais baixo que achar.
const CAIXOTES = [], NO_CAIXOTE = []; // o que a física move (fisica.js)
const FORRO = .17; // fundo falso: com ele a mesma quantidade de peças passa da borda, como nas lojas de verdade
function empilhar(base, w, h, d, pecas) {
  const postas = [];
  const separados = (a, b) => { // dois retângulos girados, vistos de cima
    const dx = b.x - a.x, dz = b.z - a.z;
    for (const r of [a, b]) for (const [ex, ez] of [[r.c, -r.s], [r.s, r.c]]) {
      let soma = 0; for (const o of [a, b]) soma += Math.abs(o.c * ex - o.s * ez) * o.hx + Math.abs(o.s * ex + o.c * ez) * o.hz;
      if (Math.abs(dx * ex + dz * ez) >= soma) return true;
    }
    return false;
  };
  for (const p of pecas) {
    let melhor = null;
    for (let t = 0; t < 60; t++) {
      const rx = !p.modelo && t % 3 === 2 ? -Math.PI / 2 : 0, cx = girada(p.cx, 0, rx); // algumas caem de costas; as com modelo 3D ficam em pé
      const ry = acaso() < .5 ? sorteia([0, 1, 2, 3]) * Math.PI / 2 + rnd(-.15, .15) : rnd(6.28);
      const c = Math.cos(ry), s = Math.sin(ry), hx = (cx.max.x - cx.min.x) / 2 + .002, hz = (cx.max.z - cx.min.z) / 2 + .002;
      const mx = w / 2 - .012 - Math.abs(c) * hx - Math.abs(s) * hz, mz = d / 2 - .012 - Math.abs(s) * hx - Math.abs(c) * hz;
      if (mx < 0 || mz < 0) continue;
      const r = { x: rnd(-mx, mx), z: rnd(-mz, mz), c, s, hx, hz };
      let y = FORRO + .01; for (const o of postas) if (o.topo > y && !separados(r, o)) y = o.topo;
      if (!melhor || y < melhor.y) melhor = { ...r, y, topo: y + cx.max.y - cx.min.y + .002, ry, rx, cx };
    }
    if (!melhor || melhor.topo > h + .16) { p.tirar(); continue; } // não coube
    const m = melhor, ox = (m.cx.min.x + m.cx.max.x) / 2, oz = (m.cx.min.z + m.cx.max.z) / 2;
    postas.push(m);
    const lugar = base.clone().multiply(mat(m.x - (m.c * ox + m.s * oz), m.y - m.cx.min.y, m.z - (-m.s * ox + m.c * oz), m.ry)).multiply(mat(0, 0, 0, 0, m.rx)), id = p.por(lugar), c = p.cx;
    // três de cada quatro câmeras também estão no saquinho (as lentes já vêm nele)
    if (!p.modelo && ITENS[id]?.camera && id % 4) peca("saco", lugar, (c.min.x + c.max.x) / 2, (c.min.y + c.max.y) / 2, (c.min.z + c.max.z) / 2, (c.max.x - c.min.x) * .64, (c.max.y - c.min.y) * .64, (c.max.z - c.min.z) * .64, C(0xffffff), id);
    NO_CAIXOTE.push({ caixote: CAIXOTES.at(-1), base: lugar.clone(), id, alto: p.modelo ? COM_MODELO.get(ITENS[id].camera.id).medidas[1] : 0, ficha: ITENS[id]?.camera?.id, partes: [] });
  }
}
function caixote(base, w = .5, h = .3, d = .36, cheio = true) {
  peca("caixote", base, 0, h / 2 + .003, 0, w, h, d, sorteia(CORES_CAIXOTE));
  if (!cheio) return;
  const n = Math.round(w * d * 90), pecas = [];
  for (let i = 0; i < n; i++) pecas.push(acaso() < .55
    // lente dentro de saquinho plástico (o saquinho é do tamanho da lente)
    ? medir(b => {
      const est = acaso() < .5 ? ESTOQUE?.tirar("lentesJunk") : null, r = est?.tam.r ?? rnd(.026, .038), c = est?.tam.c ?? rnd(.035, .1);
      const id = lenteSolta(b, false, est, { r, c }); peca("saco", b, 0, r, 0, r * 1.5, r * 1.5, c * .62 + .015, C(0xffffff), id); return id;
    })
    : medir(b => cameraDoEstoque(b, "junk", ["slr", "rf", "compacta", "compacta"])));
  peca("liso", base, 0, FORRO / 2 + .008, 0, w - .034, FORRO, d - .026, C(0x24221f)); // forro escuro, para as peças não sumirem lá no fundo
  CAIXOTES.push({ base: base.clone(), w, h, d, forro: FORRO + .008 });
  empilhar(base, w, h, d, pecas);
  for (let i = 0; i < 7; i++) { peca("saco", base, rnd(-.36, .36) * w, FORRO + rnd(.03, .1), rnd(-.33, .33) * d, rnd(.05, .08), rnd(.03, .045), rnd(.045, .07), C(0xffffff), -1, [rnd(-.3, .3), rnd(3), 0]); // sacos vazios no meio
    const e = inst.saco.at(-1), b = new THREE.Matrix4(); e.m.decompose(_v, _q, _s); NO_CAIXOTE.push({ caixote: CAIXOTES.at(-1), base: b.compose(_v, _q, new THREE.Vector3(1, 1, 1)), id: -1, partes: [{ k: "saco", e }] }); }
}
// caixote de apoio: fechado de tralha até a boca (caixas, sacos e cabos), só para ver, não para pegar
function caixoteDeTralha(base, w, h, d) { junto(() => {
  peca("caixote", base, 0, h / 2 + .003, 0, w, h, d, sorteia(CORES_CAIXOTE));
  peca("liso", base, 0, h * .36, 0, w - .04, h * .66, d - .03, C(0x1d1c1a));
  for (let x = -w / 2 + .03; ;) { const l = rnd(.07, .15); if (x + l > w / 2 - .025) break; if (acaso() < .55) peca(sorteia(CAIXINHAS), base, x + l / 2, h * .69 + .037, rnd(-.03, .03), l - .006, .07, d * rnd(.5, .75), sorteia(CORES_CAIXINHA), -1, [0, rnd(-.06, .06), 0]); else peca("saco", base, x + l / 2, h * .74, rnd(-.05, .05), l * .6, .045, d * .33, C(0xffffff), -1, [0, rnd(3), 0]); x += l + .004; }
}); }
// fileira de caixotes de junk ao longo de um segmento (giro: para onde a "frente" aponta)
// Os caixotes cheios ficam em cima de outros dois, vazados, na altura da mão (ALT_JUNK), inclinados para o corredor.
const ALT_JUNK = .5;
function filaCaixotes(cx, cz, comp, giro) {
  const base = mat(cx, 0, cz, giro);
  const n = Math.max(1, Math.floor(comp / .53));
  for (let i = 0; i < n; i++) {
    const x = -comp / 2 + (i + .5) * comp / n;
    for (const k of [0, 1]) caixoteDeTralha(base.clone().multiply(mat(x + rnd(-.008, .008), k * .247, rnd(-.012, .004), rnd(-.012, .012))), .5, .24, .37);
    peca("liso", base, x, ALT_JUNK - .003, 0, .49, .007, .4, C(0x8a6a42)); // tábua que segura a inclinação
    caixote(base.clone().multiply(mat(x + rnd(-.006, .006), ALT_JUNK + .044, -.012, rnd(-.015, .015), .22)), .5, .26, .36, true);
  }
  solidoGirado(cx, cz, comp + .04, .42, giro, ALT_JUNK + .26); VOLUMES.at(-1).junk = true;
}

// ---------- armário de vidro alto, lotado ----------
// (cx, cz): centro no chão; giro: para onde a frente de vidro aponta (0 = +z); larg: largura da frente.
// estoque: de que seção vêm as câmeras (veja LUGARES em estoque.js); cameras: fração da fileira que é câmera.
// remarcadas: prateleiras em que o Mori-san já trocou as etiquetas (papel limão; o preço em si não muda).
const TUBOS = []; // os tubos de luz em pé dos armários, para os soquetes (loja-uso.js)
const PE_ARMARIO = .4; // base fechada: a prateleira mais baixa fica nesta altura, para não precisar buscar peça no chão
const SINAIS = criarSinais(cena, FONTE); // faixas e placas das áreas de cada marca (marcas.js)
// Que marca fica em cada pedaço de prateleira: lista de [{ x0, x1, zona }] por prateleira. Armário largo tem duas colunas.
// As marcas descem pela coluna da esquerda e sobem pela da direita, então a área de cada uma é um bloco só.
// A prateleira dos destaques segue a marca das câmeras com modelo 3D que estão nela.
function areasDeMarca(larg, prat, lugar, destaques) {
  const areas = Array.from({ length: prat }, () => []), cols = larg >= 1.8 ? 2 : 1, meia = larg / 2 - .03, celulas = [];
  if (!ESTOQUE) return areas.map(() => [{ x0: -meia, x1: meia, zona: null }]);
  for (let c = 0; c < cols; c++) for (let i = 0; i < prat; i++) { const k = c ? i : prat - 1 - i; if (!destaques.includes(k)) celulas.push([k, c]); }
  ESTOQUE.zonas(lugar, celulas.length).forEach((zona, i) => { const [k, c] = celulas[i], l = 2 * meia / cols; areas[k][c] = { x0: -meia + c * l, x1: -meia + (c + 1) * l, zona }; });
  destaques.forEach((k, linha) => {
    for (let i = 0; i < 4; i++) {
      const d = DESTAQUES[linha * 4 + i], marca = d ? marcaDe(d.camera) : null, ult = areas[k].at(-1), x1 = i === 3 ? meia : ([.235, .5, .765][i] - .5) * larg;
      if (ult && (!marca || ult.zona.marca === marca)) ult.x1 = x1;
      else areas[k].push({ x0: ult ? ult.x1 : -meia, x1, zona: marca ? ESTOQUE.zonaDaMarca(marca) : null });
    }
  });
  return areas;
}
const passoPrateleira = (alt, prat) => (alt - .1 - PE_ARMARIO) / prat;
// nome da seção no alto do armário: papel branco com pincel vermelho, e a tradução embaixo
function colarSecao([jp, pt], l, base, y, z, giro) {
  const tex = telaCanvas(768, 200, (g, w, h) => { g.fillStyle = "#fbfaf5"; g.fillRect(0, 0, w, h); ruido(g, w, h, 300, .05); aMao(g, jp, w / 2, h * .6, h * .52, "#c4231a", { larg: w * .93 }); aMao(g, pt, w / 2, h * .9, h * .2, "#1b1a1a", { larg: w * .9, treme: .5 }); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(l, l * 200 / 768), matTex(tex, .1)); m.applyMatrix4(base.clone().multiply(mat(0, y, z, 0, 0, giro))); m.receiveShadow = true; cena.add(m);
}
function armario(cx, cz, giro, larg, { alt = 1.95, prof = .45, prat = alt > 1.9 ? 7 : 6, topo = true, nome = null, estoque = "misto", cameras = .5, destaques = [], remarcadas = [] } = {}) {
  const g = new THREE.Group(); g.position.set(cx, 0, cz); g.rotation.y = giro; cena.add(g);
  const base = mat(cx, 0, cz, giro);
  const zf = prof / 2, zt = -prof / 2;
  const pe = PE_ARMARIO, altV = alt - pe; // altV: a parte de vidro
  // embaixo não há móvel: pés de alumínio, sapata e caixotes empurrados até o fundo
  peca("metal", base, 0, pe - .022, -.012, larg - .076, .034, prof - .03, C(0xb4b7bb));
  for (const sx of [-1, 1]) peca("metal", base, sx * (larg / 2 - .058), (pe - .04) / 2, .035 - prof / 2, .034, pe - .05, .034, C(0xb4b7bb));
  { const n = Math.floor((larg - .08) / .47), w = (larg - .08) / n; for (let i = 0; i < n; i++) { const x = -larg / 2 + .04 + (i + .5) * w, q = acaso(), z = rnd(.022, .038);
    if (q < .72) caixoteDeTralha(base.clone().multiply(mat(x, 0, z, rnd(-.03, .03))), Math.min(.48, w - .03), .27, prof - .12);
    else { const h = rnd(.24, .32); peca("papelao", base, x, h / 2 + .003, z, w - .06, h, prof - .13, sorteia(TONS_PAPELAO), -1, [0, rnd(-.04, .04), 0]); } } }
  caixa(larg + .006, .03, prof + .006, 0, alt, 0, M.aluminio, true, g);         // tampo (um pouco maior que os montantes)
  caixa(larg - .02, altV - .02, .02, 0, pe + altV / 2 - .01, zt + .025, M.fundoArmario, false, g);
  for (const sx of [-1, 1]) {
    caixa(.035, alt, .035, sx * (larg / 2 - .018), alt / 2, zf - .018, M.aluminio, false, g);
    caixa(.016, altV - .02, prof - .05, sx * (larg / 2 - .012), pe + altV / 2 - .01, -.005, M.vidro, false, g);
    caixa(.02, altV - .06, .02, sx * (larg / 2 - .05), pe + (altV - .06) / 2 + .01, zf - .034, M.ledArmario, false, g); // tubo de luz em pé, junto do montante
    TUBOS.push({ m: base.clone().multiply(mat(sx * (larg / 2 - .05), pe + (altV - .06) / 2 + .01, zf - .034)), c: altV - .06 });
  }
  // portas de correr de vidro, com o perfil de madeira no meio, já gasto na altura da mão, e a fechadura
  plano(larg - .04, altV - .02, M.vidro, 0, pe + (altV - .02) / 2, zf, 0, 0, g);
  const xPerfil = rnd(-.1, .1) * larg;
  caixa(.034, altV - .02, .02, xPerfil, pe + (altV - .02) / 2, zf - .005, M.madeira, false, g);
  peca("tubo", base, xPerfil, 1.02, zf + .009, .016, .012, .016, C(0xc9ccd0), -1, [Math.PI / 2, 0, 0]);
  caixa(larg, .03, .03, 0, pe, zf - .015, M.aluminio, false, g);
  // prateleiras de vidro e mercadoria
  const passoPrat = passoPrateleira(alt, prat), ys = Array.from({ length: prat }, (_, i) => pe + .01 + i * passoPrat);
  const lugar = cameras ? estoque : "lentes", areas = areasDeMarca(larg, prat, lugar, destaques), placas = [], postas = new Set();
  for (let k = prat - 1; k >= 0; k--) for (const { x0, x1, zona } of areas[k]) {
    if (!zona) continue;
    if (k) { const a = Math.max(x0, .066 - larg / 2), b = Math.min(x1, larg / 2 - .066); peca("borda", base, (a + b) / 2, ys[k], zf - .028, b - a, .008, .004, C(0x8fbfae)); }
    // a placa vai na prateleira mais alta da área, pendurada na de cima
    if (postas.has(zona) || destaques.includes(k)) { if (k) SINAIS.cartao(base, x0 + .07 + rnd(0, Math.max(0, x1 - x0 - .2) * .2), ys[k] - .012, zf - .024, zona.marca, rnd(-.05, .05)); continue; }
    postas.add(zona);
    const x = (x0 + x1) / 2, y = ys[k] + passoPrat - .026; SINAIS.placa(base, x, y, zf - .022, zona.marca, rnd(-.035, .035)); placas.push([x, y - SINAIS.PLACA[1] / 2, ...SINAIS.PLACA]);
  }
  const frenteMax = zf - .09; // até onde as peças vêm; depois delas ficam as etiquetas
  ys.forEach((y, k) => {
    if (k > 0) caixa(larg - .05, .01, prof - .05, 0, y, -.005, M.vidro, false, g);
    // fileira da frente: câmeras e lentes deitadas, cada uma com etiqueta. Cada peça é medida, para não encostar na vizinha.
    const fim = larg / 2 - .05, naFrente = [], linhaD = destaques.indexOf(k);
    // quatro lugares marcados nas prateleiras dos destaques do dono, do tamanho de uma câmera com modelo 3D
    const marcados = linhaD < 0 ? [] : [.1, .37, .63, .9].map((f, i) => ({ x: (f - .5) * larg, n: linhaD * 4 + i }));
    const colocar = (p, x, ry, est) => {
      const cx = girada(p.cx, ry), z = Math.min(frenteMax - cx.max.z, .05);
      p.por(base.clone().multiply(mat(x - cx.min.x, y + .006, z, ry)));
      naFrente.push([x, x + cx.max.x - cx.min.x, z + cx.min.z]);
      if (est !== undefined) { if (est && remarcadas.includes(k)) { est.remarcada = true; if (ITENS[p.id]) ITENS[p.id].remarcada = true; } etiquetaPreco(base, x + (cx.max.x - cx.min.x) / 2 + rnd(-.005, .005), y + .0285, zf - rnd(.056, .07), .032, est); }
      return cx.max.x - cx.min.x;
    };
    for (let x = -larg / 2 + .05; x < fim;) {
      const m = marcados[0];
      if (m && x > m.x - .2) {
        marcados.shift();
        const p = medir(b => cameraDoEstoque(b, estoque)), l = p.cx.max.x - p.cx.min.x, d = DESTAQUES[m.n], x0 = Math.max(x, m.x - .09);
        colocar(p, x0 + .09 - l / 2, 0, d || ITENS[p.id]);
        VAGAS.destaques[m.n] = { ..._v.set(x0 + .09, y + .006, .03).applyMatrix4(base), giro, ids: [p.id], livre: true };
        x = x0 + .19; continue;
      }
      const { zona, x1: fimArea } = areas[k].find(a => x < a.x1 - .02) || areas[k].at(-1);
      // marca sem lentes no site enche a área dela só com câmeras
      const est = cameras && (acaso() < cameras || (zona && !ESTOQUE.temLente(zona))) ? (ESTOQUE?.tirar(estoque, zona) || { forma: sorteia(["slr", "slr", "rf", "compacta"]) }) : null;
      const estL = est ? null : ESTOQUE?.tirar("lentes", zona);
      let p = medir(b => est ? camera35(b, est.forma, est.camera ? est : null) : lenteSolta(b, false, estL)), ry = rnd(-.1, .1), cx = girada(p.cx, ry);
      // câmera com modelo 3D mais alta que o vão (a C330, de capuz aberto) não vai para a prateleira
      if (p.modelo && p.cx.max.y > passoPrat - .02) { p.tirar(); continue; }
      // lente comprida demais para a prateleira fica em pé
      if (!est && cx.max.z - cx.min.z > frenteMax - zt - .04) { p.tirar(); p = medir(b => lenteSolta(b, true, estL, estL?.tam ?? { r: .035, c: .1 })); cx = girada(p.cx, ry); }
      const l = cx.max.x - cx.min.x;
      const ate = m && m.x - .1 < fimArea ? m.x - .1 : Math.min(fim, fimArea);
      if (x + l > ate) { p.tirar(); if (ate === fim) break; x = Math.max(ate, x + .001); continue; } // não coube: pula para o destaque ou para a área vizinha
      colocar(p, x, ry, est?.camera ? est : estL);
      x += Math.max(.062, l + rnd(.008, .025));
    }
    // fileira de trás: lentes em pé, mais apertadas, onde as da frente deixam espaço
    for (let x = -larg / 2 + .03; ;) {
      const estL = ESTOQUE?.tirar("lentes", (areas[k].find(a => x < a.x1 - .03) || areas[k].at(-1)).zona), tam = estL?.tam ?? { r: rnd(.026, .042), c: rnd(.035, .13) }, l = tam.r * 2, z = zt + .04;
      for (let o; (o = naFrente.find(([a, b, zi]) => zi < z + l + .004 && a < x + l + .004 && b > x - .004));) x = o[1] + .006;
      if (x + l > larg / 2 - .03) break;
      lenteSolta(base.clone().multiply(mat(x + tam.r, y + .006, z + tam.r)), true, estL, tam);
      if (tam.c < passoPrat - .06 && acaso() < .6) peca("etiqueta", base, x + tam.r, y + .026 + tam.c, z + tam.r * 1.2, .042, .028, 1, sorteia(PAPEIS), -1, [rnd(-.75, -.45), rnd(-.4, .4), 0]); // papelzinho apoiado na tampa
      x += Math.max(.07, l + rnd(.008, .02));
    }
  });
  // em cima do armário: caixas de produto, cestos e caixotes sem deixar vão, até quase o teto (sem encostar nas lâmpadas)
  if (topo) {
    const altMax = ALT - .085 - alt - .016; // folga até as lâmpadas
    for (let x = -larg / 2 + .016; ;) {
      const q = acaso(), tipo = q < .16 ? "caixote" : q < .34 ? "papelao" : q < .44 ? "cesto" : "caixinhas", w = tipo === "caixote" ? .5 : tipo === "cesto" ? .32 : tipo === "papelao" ? rnd(.28, .42) : rnd(.1, .24), h = tipo === "caixote" ? altMax - .03 : tipo === "cesto" ? .22 : altMax, d = tipo === "caixote" ? .36 : tipo === "cesto" ? .32 : rnd(.24, .36);
      if (x + w > larg / 2) { if (larg / 2 - x < .1) break; if (tipo !== "caixinhas") continue; }
      const l = Math.min(w, larg / 2 - x), b = base.clone().multiply(mat(x + l / 2, alt + .016, rnd(.016, .03), tipo === "caixinhas" ? 0 : rnd(-.02, .02)));
      if (tipo === "caixote") caixoteDeTralha(b, l - .012, h, d);
      else if (tipo === "cesto") { peca("cesto", b, 0, h / 2, 0, l - .01, h - .02, d - .01, C(0xe9e6dc)); for (let i = 0; i < 3; i++) peca("saco", b, (i - 1) * .07, h * .82, rnd(-.04, .04), .07, .045, .08, C(0xffffff), -1, [0, rnd(3), 0]); }
      else if (tipo === "papelao") { const a = Math.min(h, rnd(.15, .25)); peca("papelao", b, 0, a / 2, 0, l - .012, a, d, sorteia(TONS_PAPELAO)); if (h - a > .05) peca(sorteia(CAIXINHAS), b, rnd(-.03, .03), a + .002 + (h - a - .01) / 2, 0, l * .6, h - a - .01, d * .7, sorteia(CORES_CAIXINHA), -1, [0, rnd(-.1, .1), 0]); }
      else for (let y = 0; y < h - .045;) { let a = rnd(.05, .115); if (h - y - a < .045) a = h - y - .004; peca(sorteia(CAIXINHAS), b, rnd(-.004, .004), y + a / 2, rnd(-.012, .012), l - rnd(.018, .032), a - .003, d, sorteia(CORES_CAIXINHA), -1, [0, rnd(-.03, .03), 0]); y += a; }
      NO_ALTO.push(new THREE.Box3(new THREE.Vector3(-l / 2, 0, -d / 2), new THREE.Vector3(l / 2, h, d / 2)).applyMatrix4(b));
      x += l + rnd(.004, .016);
    }
  }
  if (nome) { const l = Math.min(.52, larg * .45), y = alt - .1; colarSecao(nome, l, base, y, zf + .008, rnd(-.02, .02)); }
  // papeizinhos colados no vidro
  const colados = [[xPerfil, 1, .03, 2], ...placas]; // o perfil da porta e os cartões das marcas também contam
  for (let i = 0; i < Math.round(larg * 1.2); i++) {
    const l = lugarLivre(colados, .09, .12, () => [rnd(-.45, .45) * larg, rnd(pe + .1, 1.6)]);
    if (l) quadro(papel(acaso() < .3 ? "foto" : "aviso"), .09, .12, l[0], l[1], zf + .004, 0, g, rnd(-.04, .04));
  }
  solidoGirado(cx, cz, larg, prof, giro, alt);
}

// ---------- a sala ----------
const chaoLoja = plano(LARG, FUNDO, M.chao, 0, 0, -FUNDO / 2, 0, -Math.PI / 2);
const forroLoja = plano(LARG, FUNDO, M.forro, 0, ALT, -FUNDO / 2, 0, Math.PI / 2);
const paredeE = plano(FUNDO, ALT, M.parede, XE, ALT / 2, -FUNDO / 2, Math.PI / 2);
const paredeD = plano(FUNDO, ALT, M.parede, XD, ALT / 2, -FUNDO / 2, -Math.PI / 2);
// a do fundo tem o vão da porta do depósito, atrás do balcão
const paredeF = plano(LARG, ALT, M.parede, 0, ALT / 2, -FUNDO);
{
  const { x0, x1, alto } = PORTA_FUNDOS, f = new THREE.Shape([[XE, 0], [x0, 0], [x0, alto], [x1, alto], [x1, 0], [XD, 0], [XD, ALT], [XE, ALT]].map(([x, y]) => new THREE.Vector2(x, y - ALT / 2))), g = new THREE.ShapeGeometry(f), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) g.attributes.uv.setXY(i, p.getX(i) / LARG + .5, p.getY(i) / ALT + .5);
  paredeF.geometry = g; montarFundos({ cena, FUNDO });
}

// Frente: a porta de vidro que dá para a escada (escada.js) e a parede da entrada cheia de papéis.
let escada;
{
  const xp0 = -.4, xp1 = .55;
  escada = montarEscada({ cena, renderer, pmrem, M, vao: { x0: xp0, x1: xp1, alto: ALT - .25 }, chuva: CHOVE }); montarEstacao(escada); montarConveniencia(escada); montarCorreio(escada);
  caixa(LARG, .25, .1, 0, ALT - .125, 0, M.branco, false);
  caixa(.05, ALT, .1, xp0, ALT / 2, 0, M.aluminio, false); caixa(.05, ALT, .1, xp1, ALT / 2, 0, M.aluminio, false);
  plano(XD - xp1, ALT - .25, M.parede, (XD + xp1) / 2, (ALT - .25) / 2, -.02, Math.PI);
  plano(xp0 - XE, ALT - .25, M.parede, (XE + xp0) / 2, (ALT - .25) / 2, -.005, Math.PI);
  quadro(placa(["営業時間", ["AM10:30~PM7:30", .7], ["中古カメラ", .6]], { w: 256, h: 256, fundo: "#fbfaf6", cor: "#222" }), .25, .25, .97, 1.65, -.03, Math.PI);
  quadro(placa(["CARD OK", ["カード使えます", .6]], { w: 256, h: 128, fundo: "#1f4fa8" }), .2, .1, .73, 1.63, -.03, Math.PI);
  quadro(placa(["TAX FREE", ["免税", .8]], { w: 256, h: 128, fundo: "#c3261c" }), .2, .1, .73, 1.51, -.03, Math.PI);
  quadro(texSaida(), .32, .12, (xp0 + xp1) / 2, ALT - .125, -.052, Math.PI).material.emissiveIntensity = .9;
  solido(XE, xp0, -.05, .06); solido(xp1, XD, -.05, .06);
  solido(1.6, 1.84, -.34, 0, .5); solido(.66, .87, -.3, 0, .6); // extintor e porta-guarda-chuva (objetos3d.js)
}

// Armários: frente esquerda (de costas para a rua), parede esquerda, fundo, parede direita e a ilha do meio.
// Cada armário vende uma seção do estoque (as câmeras do site sorteadas a cada visita).
armario(-1.45, -.24, Math.PI, 1.9, { nome: ["ミラーレス", "MIRRORLESS"], estoque: "mirrorless", cameras: .35 });
armario(XE + .225, -2.0, Math.PI / 2, 2.7, { nome: ["交換レンズ", "LENTES"], cameras: 0 });
armario(XE + .225, -4.75, Math.PI / 2, 2.7, { nome: ["デジタル一眼", "DSLR"], estoque: "dslr", cameras: .35 });
armario(-.55, -FUNDO + .225, 0, 2.8, { nome: ["距離計・中判", "TELÊMETRO · MÉDIO FORMATO"], estoque: "rf" });
armario(XD - .225, -3.65, -Math.PI / 2, 2.4, { nome: ["コンパクト国産", "COMPACTAS"], estoque: "compacta" });
armario(-.575, -3.3, -Math.PI / 2, 3.0, { alt: 1.85, nome: ["一眼レフ", "SLR"], estoque: "slr" });
// as prateleiras 4, 3 e 2 (de 0 a 5), logo abaixo da plaquinha, têm as vagas dos destaques do dono
armario(-.125, -3.3, Math.PI / 2, 3.0, { alt: 1.85, nome: ["動作確認済", "TESTADAS"], destaques: [4, 3, 2] });
armario(-.35, -1.6, 0, .9, { alt: 1.85, prof: .35, topo: false, remarcadas: [5, 4, 3] }); // ponta da ilha, de frente para a porta: o Mori-san está baixando os preços e parou no meio
for (const [x, z, r] of [[-.35, -1.6 + .175, 0]]) quadro(texCartoes(), .075, .3, x + .39, 1.42, z + .016, r); // meios de pagamento, de frente para a porta
{ // plaquinha de destaque no vidro, acima da prateleira das câmeras de verdade
  const y = PE_ARMARIO + .01 + 4 * passoPrateleira(1.85, 6) + .2;
  const pl = quadro(placa(["店長おすすめ", ["DESTAQUES DO DONO", .45]], { w: 512, h: 128, fundo: "#c3261c" }), .42, .1, 0, 0, 0, Math.PI / 2);
  pl.position.set(-.125 + .225 + .012, y, -3.3);
}

// Placas grandes: faixa amarela de liquidação e a placa oval da loja, como nas fotos.
quadro(placa(["Kamera Mori SALE", ["中古カメラ · レンズ · 特価", .4, .02]], { w: 1024, h: 200, fundo: "#f5d21a", cor: "#111", faixas: [[.8, .06, "#2a5fb0"], [.9, .05, "#2a5fb0"]] }), 2.3, .4, XE + .48, ALT - .2, -2.2, Math.PI / 2);
{ // luminoso oval de duas faces, em pé no topo da ponta da ilha: caixa com aro, dois pés e a base aparafusada no armário
  const L = .72, A = .27, z = -1.6, y = 1.907 + A / 2, face = matTex(placa(["MORI"], { w: 512, h: 192, fundo: "#f5d21a", cor: "#111", oval: true }), .3, true);
  const casco = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .07, 64).rotateX(Math.PI / 2), M.preto); casco.scale.set(L, A, 1); casco.position.set(-.35, y, z); casco.castShadow = true; cena.add(casco);
  for (const s of [-1, 1]) plano(L - .005, A - .005, face, -.35, y, z + s * .0365, s > 0 ? 0 : Math.PI);
  caixa(.4, .012, .14, -.35, 1.871, z, M.preto); for (const s of [-1, 1]) caixa(.026, .07, .04, -.35 + s * .13, 1.912, z, M.preto);
  NO_ALTO.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(-.35, y, z), new THREE.Vector3(L + .06, A + .06, .3)));
}

// Caixotes de junk no chão, encostados nos armários (deixam o corredor bem apertado).
filaCaixotes(XE + .45 + .23, -3.4, 1.6, Math.PI / 2);
filaCaixotes(.1 + .23, -2.6, 1.6, Math.PI / 2);
filaCaixotes(-.2, -FUNDO + .45 + .23, 1.08, 0);
filaCaixotes(-1.36, -.465 - .23, 1.08, Math.PI);
// O que se juntou em cinquenta anos: estante de revistas, tripés, acessórios pendurados, balcão cheio, avisos e o piso (loja-vida.js).
const PAPELADA = criarPapeis(cena), LIVROS = criarLivros(cena);
const espelhoDaLoja = montarVidaDaLoja({ cena, peca, junto, mat, caixa, plano, solido, papeis: PAPELADA, lente: (b, r, c, claro) => { const v = lenteVisual(null, claro, r, c); peca(v.k, b, 0, c / 2, 0, r, r, c, v.cor, -1, [-Math.PI / 2, 0, 0]); }, livros: LIVROS, CAIXINHAS, CORES_CAIXINHA, CORES_CAIXOTE, XE, XD, FUNDO, ALT, NO_ALTO });
PAPELADA.fechar(); LIVROS.fechar();
quadro(placa(["MORI", ["正規販売店", .5]], { w: 256, h: 160, fundo: "#f5d21a", cor: "#111" }), .34, .2, XD - .51, 1.75, -2.45, -Math.PI / 2);

// Balcão no canto do fundo à direita: vitrine baixa, tapete verde de corte, papelada, caixa registradora.
{
  const x0 = .95, z0 = -5.25, prof = .55, zc = z0 - prof / 2;
  caixa(XD - x0, .35, prof, (x0 + XD) / 2, .175, zc, M.cinza);
  plano(XD - x0, .6, M.vidro, (x0 + XD) / 2, .65, z0, 0);
  caixa(XD - x0, .015, prof - .04, (x0 + XD) / 2, .6, zc, M.vidro, false);
  caixa(XD - x0, .03, prof, (x0 + XD) / 2, .965, zc, M.madeira);
  caixa(.03, .6, .03, x0 + .015, .65, z0 - .015, M.aluminio, false);
  caixa(.03, .6, .03, x0 + .015, .65, z0 - prof + .015, M.aluminio, false);
  plano(prof, .6, M.vidro, x0, .65, zc, Math.PI / 2);
  const b = mat(0, 0, 0);
  // vitrine baixa do balcão: as raridades (as mais caras do estoque)
  const emFila = (y, z, giroMax, fazer, depois) => {
    for (let x = x0 + .05; ;) {
      const p = medir(fazer), ry = rnd(-giroMax, giroMax), cx = girada(p.cx, ry), l = cx.max.x - cx.min.x;
      if (x + l > XD - .03) { p.tirar(); break; }
      p.por(mat(x - cx.min.x, y, z - cx.max.z, ry)); depois?.(p.id, x + l / 2); x += l + rnd(.015, .035);
    }
  };
  let doDia = ESTOQUE?.pecaDoDia(); // em algumas visitas, a primeira peça é a do dia
  if (doDia) quadro(placa(["本日の一品", ["PEÇA DO DIA", .7]], { w: 256, h: 96, fundo: "#c79a2b", cor: "#1a1206", borda: "#1a1206" }), .16, .06, x0 + .13, .3, z0 + .004);
  emFila(.352, z0 - .13, .15, m => { const d = doDia; doDia = null; return d ? camera35(m, d.forma, d) : cameraDoEstoque(m, "raras"); }, (id, x) => etiquetaPreco(b, x, .374, z0 - .06, .032, ITENS[id]));
  emFila(.609, zc + .1, .2, m => lenteSolta(m, false, ESTOQUE?.tirar("lentesRaras")));
  caixa(.45, .004, .32, 1.35, .9836, zc + .04, M.tapeteVerde, false);
  { const t = plano(XD - x0, prof, new THREE.MeshStandardMaterial({ map: texTampo(), roughness: .16, envMapIntensity: 1.4 }), (x0 + XD) / 2, .9808, zc, 0, -Math.PI / 2); t.userData.nome = "móvel tampo"; } // fotos embaixo de um plástico grosso
  for (let i = 0; i < 4; i++) vaga("balcao", new THREE.Vector3(1.15 + i * .15, .98, zc + .14), Math.PI + rnd(-.3, .3));
  solido(x0, XD, -FUNDO, z0); VOLUMES.at(-1).splice(3, 2, .98, z0 - prof); // atrás do balcão ninguém passa, mas o volume é só o do balcão
  // parede atrás do balcão: calendário, fotos, avisos e prateleira com tralha
  quadro(papel("calendario"), .42, .5, XD - .02, 1.5, -6.0, -Math.PI / 2);
  const mural = (w, h, x, y, z, ry, vazios) => { const m = quadro(texMural(w, h, vazios), w, h, x, y, z, ry); m.material.alphaTest = .5; m.userData.nome = "móvel mural"; };
  mural(2.08, .84, XD - .012, 1.42, -5.93, -Math.PI / 2, [[.75, .08, .44, .52], [1.57, .11, .36, .42]]); // a folha começa no fundo da loja (z = -6.97)
  mural(.7, .86, x0 + .35, 1.48, -FUNDO + .006, 0, [[.08, .15, .34, .42]]);
  caixa(XD - x0 - .02, .02, .3, (x0 + XD) / 2, 1.95, -FUNDO + .15, M.madeira);
  for (let x = x0 + .04; ;) { const w = rnd(.12, .22), h = rnd(.12, .24); if (x + w > XD - .03) break; peca("caixinha", mat(x + w / 2, 1.961, -FUNDO + .16, rnd(-.05, .05)), 0, h / 2, 0, w, h, .24, sorteia(CORES_CAIXINHA)); x += w + rnd(.02, .06); }
}

// Teto: lâmpadas fluorescentes sem calha, e detector de fumaça (o ar-condicionado está em loja-uso.js).
{
  const geoTubo = new THREE.CylinderGeometry(.015, .015, 1.16, 14).rotateX(Math.PI / 2), tubos = [[-1.2, -1.1], [.9, -1.1], [-1.2, -3.4], [.9, -3.4], [-1.2, -5.7], [.9, -5.7], [-.3, -6.2], [1.7, -3.5]];
  for (const [x, z] of tubos) {
    caixa(.07, .04, 1.24, x, ALT - .02, z, M.branco, false); // calha, abas do refletor, dois tubos e os soquetes
    for (const s of [-1, 1]) { caixa(.062, .004, 1.22, x + s * .062, ALT - .03, z, M.branco, false).rotation.z = s * .42; const t = new THREE.Mesh(geoTubo, M.luz); t.position.set(x + s * .034, ALT - .056, z); cena.add(t); for (const e of [-1, 1]) caixa(.022, .036, .02, x + s * .034, ALT - .054, z + e * .59, M.cinza, false); }
  }
  for (const [x, z] of [[-.4, -1.0], [1.4, -4.55]]) { const d = new THREE.Mesh(new THREE.CylinderGeometry(.06, .07, .035, 20), M.branco); d.position.set(x, ALT - .018, z); cena.add(d); }
  // A luz dos tubos vem gravada (luz-loja.js). Ao vivo ficam três lâmpadas com metade da luz direta do teto, para a sombra nítida embaixo das peças.
  const pts = [[-1.45, -2.1, true], [.6, -1.45, true], [1.3, -5.0, true]];
  for (const [x, z, sombra] of pts) {
    const l = new THREE.PointLight(0xf6f7ff, 4.5, 0, 2); l.position.set(x, ALT - .2, z);
    if (sombra) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.radius = 8; l.shadow.intensity = .5; l.shadow.bias = -.003; l.shadow.camera.near = .05; l.shadow.camera.far = 7; }
    cena.add(l);
  }
  cena.add(new THREE.HemisphereLight(0xf4f7ff, 0x5a564e, 1.05));
}

// Acabamento: o que envelhece, o que se mexe e o que muda por causa de quem joga (loja-uso.js). As câmeras que você vendeu ao Mori-san
// em visitas passadas esperam a revisão na cômoda atrás do balcão; são só para ver.
const deQuem = gerador(SAVE.semente ^ 0x5eed);
const USO = montarUsoDaLoja({ cena, M, peca, junto, mat, caixa, plano, tubosDeLuz: TUBOS, XE, XD, FUNDO, ALT, NO_ALTO, texGrade, minutosDoDia: ABRE + SAVE.minutos, vendidas: (SAVE.naLoja || []).filter(v => v.visita < SAVE.visitas && v.visita > SAVE.visitas - 4 && FICHAS[v.id]).map(v => ({
  nome: nomeCamera(FICHAS[v.id]), monta: (base) => montarCamera(peca, base, formaDe(FICHAS[v.id]), { camera: FICHAS[v.id] }, nItem++, deQuem) })) });

if (SAVE.conversa?.fotoDaLoja) USO.pendurarFoto().then(() => atualizarSombras()); // a foto de 1974 já está no prego

// Bandeirinhas de vários países atravessando a loja logo abaixo do teto.
{
  const paises = ["uk", "fr", "de", "it", "se", "ca", "us", "jp", "ch", "br"];
  const texs = Object.fromEntries(paises.map(p => [p, ventar(matTex(bandeira(p), .2))]));
  // dois varais atravessam a loja e dois seguem os corredores; na entrada não há, para se ver a loja inteira da porta
  const varais = [[XE + .5, -2.9, XD - .5, -2.6], [XE + .5, -5.4, .8, -5.5], [-1.1, -.55, -1.1, -5.6], [1.02, -1.75, 1.02, -4.62]];
  let k = 0;
  for (const [x0, z0, x1, z1] of varais) {
    const dx = x1 - x0, dz = z1 - z0, comp = Math.hypot(dx, dz), ang = Math.atan2(dx, dz);
    const fio = caixa(.004, .004, comp, (x0 + x1) / 2, ALT - .06, (z0 + z1) / 2, M.cinza, false); fio.rotation.y = ang;
    for (const [x, z] of [[x0, z0], [x1, z1]]) { caixa(.005, .064, .005, x, ALT - .032, z, M.cinza, false); caixa(.016, .004, .016, x, ALT - .002, z, M.cinza, false); } // os ganchos no forro
    for (let t = .2; t < comp - .12; t += .3) {
      const f = new THREE.Mesh(pano(k), texs[paises[k++ % paises.length]]); f.scale.set(.25, .165, 1); f.userData.nome = "bandeira"; f.castShadow = true;
      f.position.set(x0 + dx * t / comp, ALT - .168, z0 + dz * t / comp);
      f.rotation.y = ang + Math.PI / 2; f.rotation.z = rnd(-.05, .05);
      // bandeirinha que bateria numa caixa, no ar-condicionado ou em outra bandeirinha não entra
      const cx = new THREE.Box3().setFromObject(f); if (NO_ALTO.some(o => o.intersectsBox(cx))) continue;
      NO_ALTO.push(cx); cena.add(f);
    }
  }
}

// Sombra dos cantos: calculada uma vez, com os móveis e as caixas de cima dos armários já no lugar.
sombrear({ LARG, FUNDO, ALT, chao: chaoLoja, forro: forroLoja, volumes: [...VOLUMES, ...NO_ALTO.filter(b => b.max.x - b.min.x > .1 && b.max.z - b.min.z > .1).map(b => [b.min.x, b.max.x, b.min.y, b.max.y, b.min.z, b.max.z])], paredes: [
  [paredeE, FUNDO, ALT, (u, v) => [XE + .004, v * ALT, -u * FUNDO], [1, 0, 0]],
  [paredeD, FUNDO, ALT, (u, v) => [XD - .004, v * ALT, (u - 1) * FUNDO], [-1, 0, 0]],
  [paredeF, LARG, ALT, (u, v) => [XE + u * LARG, v * ALT, -FUNDO + .004], [0, 0, 1]],
] });

// parede, forro e piso: encardido perto do chão e das mãos (depois de sombrear, que troca o material de cada um)
for (const m of [paredeE, paredeD, paredeF]) gastar(m.material, { caixa: false, risco: .02, sujo: .2, pe: .4, mao: .1, metros: 1.1 });
gastar(forroLoja.material, { caixa: false, risco: 0, sujo: .2, pe: 0, metros: 1.4 }); gastar(chaoLoja.material, { caixa: false, risco: .05, sujo: .2, pe: 0, brilho: .5, metros: 1.6 }); ventarNoren(cena);
// ---------- física dos caixotes de junk (fisica.js) ----------
// Só as peças dos caixotes entram na conta. ?fisica=0 no endereço desliga, para comparar.
const LEVADAS = new Set(SAVE.levadas), RAPIER = new URLSearchParams(location.search).get("fisica") === "0" ? null : await abrirFisica();
let fisica = null; const PECA_DO_ITEM = new Map();
if (RAPIER) {
  const pecas = NO_CAIXOTE.filter(k => !LEVADAS.has(ITENS[k.id]?.n)); // o que você já levou não segura as outras
  for (const k of pecas) if (k.id >= 0) PECA_DO_ITEM.set(k.id, k);
  for (const [k, lista] of Object.entries(inst)) lista.forEach((e, i) => { const c = PECA_DO_ITEM.get(e.id); if (c) c.partes.push({ k, e, i }); });
  for (const c of pecas) if (c.id < 0) c.partes[0].i = inst.saco.indexOf(c.partes[0].e);
  fisica = criarFisica(RAPIER, { caixotes: CAIXOTES, pecas, volumes: VOLUMES.filter(v => !v.junk),
    mover({ k, e, i }, c) { if (c.oculta) return; if (PECAS[k].visual) lotes.mover(k, i); else if (malhasInst[k]) { malhasInst[k].setMatrixAt(i, e.m); malhasInst[k].instanceMatrix.needsUpdate = true; } },
    moverBase(c) { if (ITENS[c.id]) ITENS[c.id].base = c.base; },
    toque(f) { if (!naRua()) tocarLeve(`toque-${1 + Math.random() * 3 | 0}`, .1 + .35 * f, .85 + Math.random() * .4); } });
  fisica.assentar();
}
// Um quadro da física. As sombras, que são caras, acompanham em passos largos e acertam quando tudo para.
let sombraEm = 0;
function andarFisica(dt, agora) {
  const r = fisica?.andar(dt); if (!r) return;
  miraForcada = true;
  if (r === "parou" || (qualidade.nivel() !== "baixa" && agora - sombraEm > 140)) { sombraEm = agora; renderer.shadowMap.needsUpdate = true; }
}
let remexeuEm = 0;
function remexer() {
  if (segurando || !noJunk || performance.now() - remexeuEm < 450) return;
  remexeuEm = performance.now(); fisica.remexer(noJunk.peca, noJunk.ponto); tocarLeve("remexer", .3, .9 + Math.random() * .2);
}

montarInstancias();
montarEtiquetas();
luzLoja = criarLuzDaLoja(cena);
luzLoja.pronto.then(tem => { // sem a gravação, a loja fica com as lâmpadas e a sombra dos cantos de antes
  if (tem) { for (const m of [chaoLoja, forroLoja, paredeE, paredeD, paredeF]) m.material.aoMapIntensity = .4; cena.traverse(o => { if (o.isPointLight && o.castShadow) { o.intensity = LUZ_DA_LOJA.vivas; o.shadow.intensity = .9; } }); }
  atualizarSombras();
});
SINAIS.montar();
// o que você já comprou nesta visita não volta para a prateleira quando a página recarrega
const vagaDoDestaque = (est) => { const v = VAGAS.destaques[DESTAQUES.indexOf(est)]; return v && mat(v.x, v.y, v.z, v.giro); };
const marcarCompra = (est) => USO.comprada(est.base || vagaDoDestaque(est), ETIQUETAS.find(t => t.est.n === est.n)); // carimbo na etiqueta e marca limpa no pó
{ const ids = Object.keys(ITENS).filter(id => LEVADAS.has(ITENS[id].n)).map(Number); for (const id of ids) marcarCompra(ITENS[id]); if (ids.length) { esconderItens(ids); for (const id of ids) delete ITENS[id]; } }
for (const est of [...Object.values(ITENS), ...DESTAQUES]) aplicarCombinado(SAVE, est); // preços já combinados nesta visita
atualizarSombras();

const objetosDaLoja = porObjetos(cena, () => { atualizarSombras(); luzLoja.pronto.then(tem => { if (tem) luzLoja.refletir(renderer, pmrem); espelhoDaLoja(renderer); }); }, LOJA); // caixa registradora, telefone, extintor…

// ---------- carregar modelos GLB ----------
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); // os .glb vêm compactados com meshopt
const aviso = document.getElementById("aviso");
function avisar(txt, ms = 3500) { aviso.textContent = txt; aviso.classList.add("ver"); clearTimeout(avisar.t); avisar.t = setTimeout(() => aviso.classList.remove("ver"), ms); }

function etiqueta(nome, preco, est = null) {
  const tex = est ? telaCanvas(256, 192, (g) => desenharEtiqueta(g, 0, 0, 256, 192, est))
    : placa([nome || "", [preco || "", .8]].filter(l => (Array.isArray(l) ? l[0] : l)), { w: 256, h: 96, fundo: "#fbf7ec", cor: "#1a1a1a", fonte: "600" });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(est ? .046 : .07, est ? .0345 : .026), new THREE.MeshStandardMaterial({ map: tex, roughness: .9 }));
  m.rotation.x = -Math.PI / 2 + .35; return m;
}
// Câmeras de verdade que dá para pegar na mão.
const pegaveis = [];

// Textura simplificada: o Meshy "pinta" brilhos e reflexos da foto na cor do modelo, e isso não combina
// com a luz da loja. Aqui a cor é amaciada (brilhos achatados, sem mapa de relevo) e o material passa a
// reagir às lâmpadas e ao ambiente. A tecla T alterna entre a textura original e a simplificada.
let texturaSimples = true;
const cacheSimples = new Map();
function corSimplificada(mapa) {
  if (!cacheSimples.has(mapa)) cacheSimples.set(mapa, fazerCorSimplificada(mapa));
  return cacheSimples.get(mapa);
}
function fazerCorSimplificada(mapa) {
  const img = mapa.image, lado = 1024;
  const c = document.createElement("canvas"); c.width = c.height = lado;
  const g = c.getContext("2d");
  g.filter = "blur(1.2px)"; g.drawImage(img, 0, 0, lado, lado); g.filter = "none";
  const d = g.getImageData(0, 0, lado, lado), px = d.data;
  for (let i = 0; i < px.length; i += 4) {
    const r = px[i] / 255, gg = px[i + 1] / 255, b = px[i + 2] / 255;
    const max = Math.max(r, gg, b), min = Math.min(r, gg, b), sat = max ? (max - min) / max : 0;
    // brilho branco "pintado" (reflexo) vira cinza; cores de verdade (logos, vermelho do 40D) quase não mudam
    let k = 1;
    if (max > .5 && sat < .35) k = (.5 + (max - .5) * .45) / max;
    px[i] = r * k * 255; px[i + 1] = gg * k * 255; px[i + 2] = b * k * 255;
  }
  g.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.flipY = mapa.flipY; t.wrapS = mapa.wrapS; t.wrapT = mapa.wrapT;
  t.channel = mapa.channel; t.anisotropy = 8;
  return t;
}
function prepararMateriais(obj) {
  obj.traverse(o => {
    if (!o.isMesh || !o.material || o.userData.materiais) return;
    const orig = o.material;
    const simples = new THREE.MeshStandardMaterial({
      map: orig.map ? corSimplificada(orig.map) : null, color: orig.color?.clone() ?? new THREE.Color(0xffffff),
      roughness: .5, metalness: .25, envMapIntensity: 1.2,
    });
    o.userData.materiais = { orig, simples };
    o.material = texturaSimples ? simples : orig;
  });
}
function trocarTexturas() {
  texturaSimples = !texturaSimples;
  for (const p of pegaveis) p.traverse(o => { if (o.userData.materiais) o.material = texturaSimples ? o.userData.materiais.simples : o.userData.materiais.orig; });
  avisar(texturaSimples ? "Textura simplificada (T para trocar)" : "Textura original do Meshy (T para trocar)");
}
// Ajusta o modelo para o tamanho pedido, apoia no chão da vaga e coloca na cena.
// Estrutura: pivo (fica na vaga, origem embaixo) > miolo (centro do modelo, é o que gira na mão) > obj.
function colocarModelo(obj, { lugar = "balcao", vaga: vagaDada = null, tamanho = .14, giro = 0, nome, preco, ficha, junk = false, est = null, distante = null, perto = null, completo = null, semEtiqueta = false } = {}) {
  const lista = VAGAS[lugar] || VAGAS.balcao;
  const v = vagaDada || lista.find(v => v.livre) || lista[0];
  if (!v) return;
  v.livre = false;
  if (v.ids.length) { esconderItens(v.ids); for (const id of v.ids) delete ITENS[id]; }
  const alt = normalizar(obj, tamanho); acabamento(obj, est, !!perto);
  // LOD: a mais de 2,2 m, a distante; mais perto, a mínima; chegando perto, a comprimida (veja trazerPerto).
  // A completa (milhões de triângulos) só entra quando a câmera está na sua mão (veja pegar).
  const lod = new THREE.LOD(); lod.addLevel(obj, 0);
  const miolo = new THREE.Group(); miolo.position.y = alt / 2; miolo.add(lod);
  // a mira testa uma caixa invisível em vez dos triângulos do modelo (que são centenas de milhares)
  const dim = new THREE.Box3().setFromObject(obj).getSize(new THREE.Vector3());
  const caixaMira = new THREE.Mesh(new THREE.BoxGeometry(dim.x, dim.y, dim.z), MAT_MIRA); caixaMira.visible = false; miolo.add(caixaMira);
  miolo.rotation.y = THREE.MathUtils.degToRad(giro);
  const pivo = new THREE.Group(); pivo.add(miolo);
  pivo.position.set(v.x, v.y + .002, v.z);
  if (v.quat) pivo.quaternion.copy(v.quat); else pivo.rotation.y = v.giro; // quat: dentro do caixote inclinado
  if (!semEtiqueta && (nome || preco)) { const e = etiqueta(nome, preco, est); e.position.set(0, .001, tamanho * .55).applyEuler(pivo.rotation).add(pivo.position); e.rotation.y = pivo.rotation.y; e.rotation.order = "YXZ"; cena.add(e); }
  pivo.userData = { nome, preco, ficha, junk, est, tamanho, alt, miolo, lod, caixa: caixaMira, perto: perto || null, completo: completo || null, giroBase: miolo.quaternion.clone() };
  cena.add(pivo); pegaveis.push(pivo);
  const noCaixote = PECA_DO_ITEM.get(v.ids[0]); if (noCaixote) fisica.ligar(noCaixote, pivo);
  if (distante) abrirGlb({ arquivo: distante }).then(leve => { if (!leve) return; normalizar(leve, tamanho); acabamento(leve, est, true); lod.addLevel(leve, 2.2); });
  atualizarSombras();
  return pivo;
}
// escala o modelo para a maior medida = tamanho e centraliza na origem; devolve a altura
function normalizar(obj, tamanho) {
  const caixaB = new THREE.Box3().setFromObject(obj), dim = caixaB.getSize(new THREE.Vector3());
  obj.scale.multiplyScalar(tamanho / Math.max(dim.x, dim.y, dim.z, 1e-6));
  caixaB.setFromObject(obj);
  obj.position.sub(caixaB.getCenter(new THREE.Vector3()));
  return caixaB.max.y - caixaB.min.y;
}
// sombras, textura simplificada e poeira da peça gasta (só na textura simplificada, que é de cada cópia)
// longe: versão vista de longe, que usa o mapa de uso pequeno
function acabamento(obj, est, longe = false) {
  obj.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
  const id = est?.camera?.id, fiel = id && COM_MODELO.get(id)?.fiel;
  if (id && !fiel && usaSimples(id)) prepararMateriais(obj);
  if (id && vestir(obj, id, est.estado, est.n, testesFeitos(SAVE, est).includes("luz") ? 1 : 0, longe)) { if (!texturaSimples) obj.traverse(o => { if (o.userData.materiais) o.material = o.userData.materiais.orig; }); return; } // marcas próprias (desgaste.js)
  if (fiel) return;
  try { prepararMateriais(obj); } catch (e) { console.warn("textura simplificada falhou", e); }
  const nota = est?.estado?.nota;
  if (nota === "J" || nota === "C") obj.traverse(o => { const s = o.userData.materiais?.simples; if (s) s.color.lerp(PO, nota === "J" ? .35 : .15); });
}
// Chegando perto, a versão comprimida entra no LOD no lugar da mínima.
const PERTO = .7;
function trazerPerto(p) {
  const u = p.userData; if (!u.perto || u.pedindo) return;
  u.pedindo = true;
  abrirGlb({ arquivo: u.perto }).then(obj => {
    if (!obj) return;
    normalizar(obj, u.tamanho); acabamento(obj, u.est);
    u.lod.levels[0].distance = PERTO; u.lod.addLevel(obj, 0); u.lod.levels.sort((a, b) => a.distance - b.distance);
    atualizarSombras(); u.perto = null;
  });
}
// A versão completa só existe enquanto a câmera está na mão; ao devolver, volta a comprimida.
function trazerCompleto(p) {
  const u = p.userData; if (!u.completo || u.cheio) return;
  const pedido = u.pedidoCheio = {};
  abrirGlb({ arquivo: u.completo }).then(obj => {
    if (!obj || u.pedidoCheio !== pedido || segurando?.p !== p) return;   // já devolveu antes de carregar
    normalizar(obj, u.tamanho); acabamento(obj, u.est);
    obj.traverse(o => { if (o.isMesh) o.castShadow = false; });           // na mão não precisa de sombra
    u.cheio = obj; u.miolo.add(obj); u.lod.visible = false;
  });
}
function largarCompleto(p) {
  const u = p.userData; u.pedidoCheio = null;
  if (u.cheio) { u.miolo.remove(u.cheio); u.cheio = null; }
  if (u.lod) u.lod.visible = true;   // peças provisórias (sem modelo 3D) não têm LOD
}
let contaPerto = 0;
const _pc = new THREE.Vector3();
function conferirPerto() {
  if (++contaPerto % 15) return;
  for (const p of pegaveis) if (p.userData.perto && p.getWorldPosition(_pc).distanceTo(camera.position) < PERTO + .4) trazerPerto(p);
}
// Cada arquivo .glb é baixado uma vez só; cada câmera na loja é uma cópia dele.
const glbs = new Map();
function abrirGlb(item) {
  if (!glbs.has(item.arquivo)) glbs.set(item.arquivo, new Promise((ok, falha) => loader.load(item.arquivo, g => ok(g.scene), undefined, falha)));
  return glbs.get(item.arquivo).then(cena => cena.clone(true)).catch(() => { avisar(`Não consegui abrir ${item.arquivo}. Confira o nome do arquivo em modelos.js.`, 6000); return null; });
}
// Na prateleira entra a versão mínima (item.longe), a comprimida (item.perto) quando você chega perto,
// e a completa (item.arquivo) só na mão.
function porModelo(est, item, vaga) {
  const leve = item.longe ? { arquivo: item.longe } : item;
  abrirGlb(leve).then(obj => obj && colocarModelo(obj, { ...item, vaga, nome: nomeCamera(est.camera), preco: est.preco, ficha: est.camera.id, junk: est.junk, est, semEtiqueta: true, distante: item.distante, perto: item.longe ? item.perto : null, completo: item.longe ? item.arquivo : null }));
}
// destaques do dono: as câmeras com modelo 3D, nas vagas da prateleira com a plaquinha
DESTAQUES.forEach((est, i) => {
  const v = VAGAS.destaques[i]; if (!v) return;
  if (!LEVADAS.has(est.n)) { porModelo(est, COM_MODELO.get(est.camera.id), v); return; }
  // já comprado: a vaga fica vazia, sem as peças provisórias que o modelo cobria
  marcarCompra(est);
  v.livre = false; esconderItens(v.ids); for (const id of v.ids) delete ITENS[id];
});
// no resto da loja, toda câmera sorteada que já tem modelo 3D aparece com ele no lugar do provisório
const COBERTAS = new Set(DESTAQUES.flatMap((_, i) => VAGAS.destaques[i]?.ids || [])); // provisórias que um destaque vai substituir
for (const [id, it] of Object.entries(ITENS)) {
  if (COBERTAS.has(+id)) continue;
  const item = it.camera && COM_MODELO.get(it.camera.id); if (!item) continue;
  const pos = new THREE.Vector3(), q = new THREE.Quaternion(); it.base.decompose(pos, q, new THREE.Vector3());
  porModelo(it, item, { x: pos.x, y: pos.y, z: pos.z, quat: q, ids: [+id] });
}
// Sem os dados do site (por exemplo, abrindo o arquivo direto do disco), os modelos vão para os destaques.
if (!ESTOQUE) MODELOS.forEach(item => abrirGlb(item).then(obj => obj && colocarModelo(obj, { ...item, lugar: "destaques" })));

// Câmera provisória na mão: monta uma cópia solta das peças dela e esconde as peças da prateleira.
function pegavelDeItem(id) {
  const it = ITENS[id]; if (!it) return null;
  if (it.pivo) return it.pivo;
  const inv = it.base.clone().invert(), obj = new THREE.Group(), m4 = new THREE.Matrix4();
  for (const [k, lista] of Object.entries(inst)) for (const e of lista) {
    if (e.id !== +id || k === "saco") continue; // a lente sai do saquinho para a sua mão
    if (PECAS[k].visual) { obj.add(malhaSolta(k, e, m4.multiplyMatrices(inv, e.m))); continue; }
    if (k !== "vidroLente") continue; // as caixas simples ficam de fora
    const m = new THREE.Mesh(PECAS[k].geo, PECAS[k].mat); m.userData.vidro = true; m.visible = false; // aparece se o teste achar defeito no vidro
    m4.multiplyMatrices(inv, e.m).decompose(m.position, m.quaternion, m.scale);
    obj.add(m);
  }
  esconderItens([+id]);
  const cx = new THREE.Box3().setFromObject(obj), centro = cx.getCenter(new THREE.Vector3()), dim = cx.getSize(new THREE.Vector3());
  obj.position.sub(centro);
  const miolo = new THREE.Group(); miolo.position.copy(centro); miolo.add(obj);
  const pivo = new THREE.Group(); pivo.add(miolo); it.base.decompose(pivo.position, pivo.quaternion, new THREE.Vector3());
  pivo.userData = { nome: nomeItem(it), preco: it.preco, ficha: it.camera?.id, lente: it.lente?.id, est: it, junk: it.junk, emPe: it.emPe, tamanho: Math.max(dim.x, dim.y, dim.z), alt: dim.y, miolo, giroBase: miolo.quaternion.clone(), provisorio: true };
  cena.add(pivo); pegaveis.push(pivo); it.pivo = pivo;
  const noCaixote = PECA_DO_ITEM.get(+id); if (noCaixote) fisica.ligar(noCaixote, pivo);
  return pivo;
}
// Arrastar um .glb para a janela: aparece em cima do balcão (só nesta visita, não fica salvo).
addEventListener("dragover", e => e.preventDefault());
addEventListener("drop", e => {
  e.preventDefault();
  const arq = [...(e.dataTransfer?.files || [])].find(f => /\.(glb|gltf)$/i.test(f.name));
  if (!arq) { avisar("Arraste um arquivo .glb"); return; }
  arq.arrayBuffer().then(buf => loader.parse(buf, "", g => {
    colocarModelo(g.scene, { lugar: "balcao", tamanho: .14, nome: arq.name.replace(/\.(glb|gltf)$/i, "") });
    avisar(`${arq.name} está no balcão, no canto do fundo à direita.`);
  }, err => avisar("Esse arquivo não abriu: " + (err?.message || "formato inválido"), 6000)));
});

// ---------- ficha: os mesmos dados do site (dados/cameras.json e dados/lentes/, carregados lá em cima) ----------
const painel = document.getElementById("ficha"), dica = document.getElementById("dica");
const q = (sel) => painel.querySelector(sel);
function linha(rotulo, valor) {
  if (!valor || valor === "—") return;
  const dt = document.createElement("dt"); dt.textContent = rotulo;
  const dd = document.createElement("dd"); dd.textContent = valor;
  q("dl").append(dt, dd);
}
function el(tag, txt, classe) { const e = document.createElement(tag); if (txt) e.textContent = txt; if (classe) e.className = classe; return e; }
// a faixa de preço do site em iene, para comparar com a etiqueta
const emIene = (x) => { const f = faixaIene(x); return f ? ` (${ieneFmt(f[0])}${f[1] > f[0] ? ` a ${ieneFmt(f[1])}` : ""})` : ""; };
const AVISO_FECHOU = "店員「閉店です」 A loja está fechando. Pague o que quiser levar e durma em casa para voltar amanhã (H vai para casa).";
const num = (v) => String(v).replace(".", ",");
// Última câmera que você pegou: as lentes dizem se servem nela.
let ultimaCamera = null;
// Peças à venda agora (câmeras e lentes provisórias e as com modelo 3D).
const naLoja = () => [...Object.values(ITENS), ...pegaveis.map(p => p.userData.est).filter(Boolean)];
function mostrarFicha(u) {
  const est = u.est, l = u.lente ? LENTES[u.lente] : null, c = l ? {} : (FICHAS[u.ficha] || {});
  q("h2").textContent = l ? l.nome : c.n ? nomeCamera(c) : (u.nome || "Câmera");
  q(".preco").textContent = !u.preco ? "" : est?.precoDe ? `Combinado: ${est.preco} (era ${ieneFmt(est.precoDe)})` : u.junk ? `Junk, no estado: ${u.preco}` : `Preço na loja: ${u.preco}`;
  const idPeca = u.lente || u.ficha, tenho = idPeca ? SAVE.compras.filter(x => x.id === idPeca).length : 0;
  q(".tenho").textContent = tenho ? `Na sua coleção: ${tenho === 1 ? "você já tem uma" : `você já tem ${tenho}`}.` : "";
  // raridade: o mesmo selo do site
  const rr = (l || c).rr, nv = rr && NIVEL_RR(rr), sr = q(".raridade");
  sr.hidden = !nv;
  if (nv) {
    sr.style.setProperty("--c", nv.cor);
    sr.replaceChildren(el("span", "◆".repeat(rr) + "◇".repeat(5 - rr), "rr-d"), el("b", " " + nv.nome), el("span", " · " + nv.desc, "rr-x"));
    if (rr >= 4 && est && !est.rrAvisado) { est.rrAvisado = true; avisar(`${nv.nome}! ${nv.desc}`, 4500); }
  }
  // nota da etiqueta
  const e = est?.estado, nota = e && NOTAS[e.nota];
  q(".estado").replaceChildren(...(nota ? [el("span", nota.jp, "nota n" + e.nota), el("span", " " + nota.pt)] : []));
  q("dl").replaceChildren();
  if (l) {
    const foc = l.focal_min === l.focal_max ? `${l.focal_min} mm` : `${l.focal_min}–${l.focal_max} mm`;
    const ab = l.ab_max === l.ab_max_tele || !l.ab_max_tele ? `f/${num(l.ab_max)}` : `f/${num(l.ab_max)}–${num(l.ab_max_tele)}`;
    linha("Encaixe", l.encaixe); linha("Focal", foc); linha("Abertura", ab); linha("Ano", l.ano && String(l.ano));
    linha("Cobertura", l.cobertura); linha("Foco", l.foco); linha("Peso", l.peso_g && `${l.peso_g} g`);
    linha("Usada hoje (estimativa)", l.preco?.usd && `US$ ${l.preco.usd[0]}–${l.preco.usd[1]}${emIene(l)}`);
    q("p").textContent = l.resumo || "";
  } else {
    linha("Ano", c.y && String(c.y)); linha("Tipo", c.t); linha("Montagem / lente", c.m); linha("Filme / sensor", c.s);
    linha("Velocidade", c.f); linha("Outros nomes", c.o); linha("Usada hoje (estimativa)", /\d/.test(c.usd || "") ? `US$ ${c.usd}${emIene(c)}` : emIene(c) && `Atual, sem preço de usada no site${emIene(c)}`);
    q("p").textContent = c.d || (u.ficha ? "Ficha ainda carregando…" : "Sem ficha no site para este modelo.");
  }
  // testes: o que já se vê, as pistas encontradas e o que ainda dá para testar. Sem nome de defeito, valor ou veredito.
  const box = q(".inspecao"); box.replaceChildren();
  for (const p of pedidosAbertos(SAVE)) if (combina(p, l || c)) box.append(el("div", `Pedido da internet: ${textoDoPedido(p)}. Paga até ${ieneFmt(p.limite)}.`, "do-pedido"));
  if (e) {
    const feitos = testesFeitos(SAVE, est), naMao = segurando?.p.userData === u;
    const pista = (rotulo, txt) => { const d = el("div", "", "pista"); d.append(el("b", rotulo), txt); box.append(d); };
    const vista = aVista(e), testes = testesDe(est);
    if (naMao || vista.length || feitos.length) box.append(el("h3", "Testes"));
    for (const t of vista) pista("À vista", t);
    for (const t of testes) if (feitos.includes(t.id)) { for (const x of pistasDe(est, t)) pista(t.nome, x); if (t.id === "abrir" && temRolo(SAVE, est)) pista("Filme dentro", PISTA_ROLO); }
    if (naMao) testes.forEach((t, i) => {
      if (feitos.includes(t.id)) return;
      const b = el("button", "", "teste"); b.dataset.teste = t.id; b.append(el("kbd", String(i + 1)), " " + t.nome, el("i", SAVE.livre ? "" : `${t.min} min`));
      b.disabled = !!inspecao || !daTempo(SAVE, t); b.addEventListener("click", () => testar(t)); box.append(b);
    });
    else if (!feitos.length) box.append(el("div", "Você ainda não testou esta peça.", "fraco"));
    if (naMao && fechou(SAVE)) box.append(el("div", "A loja está fechando: não dá mais tempo de testar.", "fraco"));
  }
  // compatibilidade de montagem
  const cp = q(".compat"); cp.replaceChildren();
  if (l) {
    cp.append(el("h3", "Compatibilidade"));
    const minhas = [...new Set(SAVE.compras.filter(x => x.tipo !== "lente").map(x => x.id))].map(id => FICHAS[id]).filter(x => x && serve(l, x).k === "direto");
    if (minhas.length) cp.append(el("div", `Encaixa direto na sua ${minhas.map(nomeCamera).join(", ")}.`, "fit direto"));
    if (ultimaCamera) { const f = serve(l, ultimaCamera); cp.append(el("div", f.txt, "fit " + f.k)); }
    else if (!minhas.length) cp.append(el("div", "Pegue uma câmera e depois esta lente para ver se servem juntas.", "fraco"));
    const cams = [...new Map(naLoja().filter(x => x.camera).map(x => [x.camera.id, x.camera])).values()];
    const dir = cams.filter(x => serve(l, x).k === "direto"), ad = cams.filter(x => serve(l, x).k === "adaptador");
    cp.append(el("div", `Na loja agora: encaixa direto em ${dir.length} ${dir.length === 1 ? "câmera" : "câmeras"}` + (ad.length ? ` e em mais ${ad.length} com adaptador.` : ".") + (dir.length ? ` Ex.: ${dir.slice(0, 3).map(nomeCamera).join(", ")}.` : "")));
    if (l.dica_usada) cp.append(el("div", "Ao comprar usada: " + l.dica_usada, "fraco"));
  } else if (c.id) {
    if (lenteFixa(c)) cp.append(el("div", `Lente embutida: ${c.m}.`, "fraco"));
    else {
      const ls = [...new Map(naLoja().filter(x => x.lente).map(x => [x.lente.id, x.lente])).values()];
      const dir = ls.filter(x => serve(x, c).k === "direto"), ad = ls.filter(x => ["adaptador", "recorte"].includes(serve(x, c).k));
      cp.append(el("h3", "Lentes na loja"));
      cp.append(el("div", dir.length || ad.length ? `${dir.length} ${dir.length === 1 ? "lente encaixa" : "lentes encaixam"} direto` + (ad.length ? ` e ${ad.length} com adaptador.` : ".") + (dir.length ? ` Ex.: ${dir.slice(0, 3).map(x => x.nome).join(", ")}.` : "") : "Nenhuma lente da loja serve nesta câmera hoje."));
    }
  }
  const a = q("a"), link = l ? `../#t=lens&l=${encodeURIComponent(l.id)}` : c.id ? `../#c=${encodeURIComponent(c.id)}` : null;
  a.hidden = !link; if (link) a.href = link;
  painel.classList.add("ver");
  q(".atalho").hidden = !link;
}

// ---------- inspeção: segurar contra a luz e procurar defeitos ----------
const texDefeito = {};
function marcaVidro(tipo) {
  if (texDefeito[tipo]) return texDefeito[tipo];
  const t = telaCanvas(256, 256, (g, w, h) => {
    g.fillStyle = "#22272b"; g.fillRect(0, 0, w, h);
    if (tipo === "nevoa") { const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); gr.addColorStop(0, "rgba(235,235,230,.85)"); gr.addColorStop(1, "rgba(200,200,195,.55)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    if (tipo === "fungo") {
      g.strokeStyle = "rgba(240,240,225,.9)"; g.lineWidth = 1.6;
      for (let k = 0; k < 5; k++) {
        const cx = rnd(60, 196), cy = rnd(60, 196);
        for (let i = 0; i < 14; i++) { let x = cx, y = cy, a = rnd(6.28); g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 9; j++) { a += rnd(-.7, .7); x += Math.cos(a) * 6; y += Math.sin(a) * 6; g.lineTo(x, y); } g.stroke(); }
      }
    }
    if (tipo === "risco") { g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(50, 70); g.quadraticCurveTo(130, 120, 210, 170); g.stroke(); g.lineWidth = 1; g.beginPath(); g.moveTo(90, 190); g.lineTo(160, 150); g.stroke(); }
  });
  return (texDefeito[tipo] = new THREE.MeshStandardMaterial({ map: t, roughness: .2, metalness: .3, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .35 }));
}
// Fungo, névoa e risco ficam desenhados no vidro depois do teste contra a luz.
function marcarVidro(p) {
  const vis = p.userData.est?.estado?.defeitos.find(d => d.vis);
  mostrarVidro(p, 1);
  if (vis) p.traverse(o => { if (o.userData.vidro) { o.material = marcaVidro(vis.vis); o.visible = true; } });
}
let inspecao = null; // { t0, p, teste, q0 }: o teste em andamento
// Faz um teste (inspecao.js) na peça que está na mão. O tempo só é cobrado quando o teste termina.
function testar(teste) {
  const p = segurando?.p, est = p?.userData.est; if (!est?.estado || !teste || inspecao) return;
  if (testesFeitos(SAVE, est).includes(teste.id)) { avisar("Você já fez esse teste nesta peça. A pista está na ficha."); return; }
  if (!daTempo(SAVE, teste)) { avisar(fechou(SAVE) ? AVISO_FECHOU : `Não dá tempo: esse teste leva ${teste.min} min e a loja fecha às ${hora(TARDE)}.`, 4500); return; }
  const miolo = p.userData.miolo, q0 = p.userData.giroBase.clone();
  if (p.userData.emPe) q0.premultiply(new THREE.Quaternion().setFromAxisAngle(EIXO_X, Math.PI / 2)); // lente em pé: o vidro vira para você
  if (teste.costas) q0.premultiply(new THREE.Quaternion().setFromAxisAngle(EIXO_Y, Math.PI));
  miolo.quaternion.copy(q0);
  inspecao = { t0: performance.now(), p, teste, q0, dura: tocarTeste(teste, est) || 1400 }; // com som, o teste dura o que o som durar
  if (teste.id === "luz") luzMao.intensity = 4;
  dica.textContent = teste.nome + "…"; mostrarFicha(p.userData);
}
function andarInspecao(agora) {
  if (!inspecao) return;
  const { p, t0, teste, q0, dura } = inspecao, k = (agora - t0) / dura, miolo = p.userData.miolo;
  if (segurando?.p !== p) { inspecao = null; pararTeste(); return; }
  miolo.quaternion.copy(q0).premultiply(_qa.setFromAxisAngle(EIXO_Z, k < 1 ? Math.sin(k * 9) * (teste.id === "aneis" ? .5 : .05) : 0));
  if (teste.id === "luz") mostrarVidro(p, Math.min(1, k)); // o fungo vai aparecendo contra a luz
  if (k < 1) return;
  inspecao = null; luzMao.intensity = 1.6;
  const u = p.userData;
  if (!testesFeitos(SAVE, u.est).length) SAVE.inspecoes = (SAVE.inspecoes || 0) + 1;
  anotarTeste(SAVE, u.est, teste);
  if (teste.id === "luz") marcarVidro(p);
  conquistas(); // também salva
  if (fechou(SAVE)) avisar(AVISO_FECHOU, 6000);
  atualizarBolso(); mostrarFicha(u);
}

// ---------- pegar e girar ----------
cena.add(camera);
const luzMao = new THREE.PointLight(0xffffff, 0, 1.5, 2); luzMao.position.set(.25, .2, .1); camera.add(luzMao);
const mirar = new THREE.Raycaster(); mirar.far = 1.8;
const CENTRO = new THREE.Vector2(0, 0);
let mirando = null, segurando = null, distMao = .35; let noJunk = null; // noJunk: a peça do caixote que está na mira e o ponto, mesmo a que não está à venda
const _ultPos = new THREE.Vector3(), _ultQ = new THREE.Quaternion();
let miraForcada = true;
function atualizarMira() {
  const f = segurando || naRua() ? null : fregueses.alcance(quemJoga()); if (f !== freguesPerto) { freguesPerto = f; miraForcada = true; } // os fregueses andam: a mira muda mesmo com você parado
  // a mira (raio contra milhares de peças) só é refeita quando você anda ou olha para outro lado
  if (!segurando && !miraForcada && camera.position.distanceToSquared(_ultPos) < 1e-6 && Math.abs(camera.quaternion.dot(_ultQ)) > .999999) return;
  _ultPos.copy(camera.position); _ultQ.copy(camera.quaternion); miraForcada = false;
  mirando = noJunk = null;
  if (!segurando && !naRua()) { // da rua, o raio acharia as peças da loja através do chão
    mirar.setFromCamera(CENTRO, camera);
    // câmeras soltas (.glb ou provisórias já pegas) e as peças instanciadas das câmeras provisórias
    const alvos = [vendedor.caixa, ...pegaveis.map(p => p.userData.caixa || p), ...["corpo", "topo", "lente"].map(k => malhasInst[k]).filter(Boolean)];
    for (const hit of mirar.intersectObjects(alvos, true)) {
      if (hit.object === vendedor.caixa) { mirando = { vendedor: true, userData: {} }; break; }
      const k = Object.keys(malhasInst).find(k => malhasInst[k] === hit.object);
      if (k) { const id = inst[k][hit.instanceId]?.id, j = PECA_DO_ITEM.get(id); if (j && !j.pivo) noJunk ||= { peca: j, ponto: hit.point }; if (ITENS[id] && !ITENS[id].pivo) { mirando = { item: id, userData: { nome: nomeItem(ITENS[id]), lente: ITENS[id].lente } }; break; } continue; }
      let o = hit.object; while (o && !pegaveis.includes(o)) o = o.parent;
      if (o) { mirando = o; if (o.userData.fisica) noJunk ||= { peca: o.userData.fisica, ponto: hit.point }; break; }
    }
  }
  if (freguesPerto && !mirando?.vendedor) mirando = { fregues: freguesPerto, userData: {} };
  mira.classList.toggle("alvo", !!mirando);
  if (inspecao) dica.textContent = inspecao.teste.nome + "…";
  else if (segurando) dica.textContent = "Arraste para girar · números testam · C põe na sacola · roda aproxima · F abre no site · clique ou E devolve";
  else if (mirando?.fregues) dica.textContent = `Clique ou E para falar com ${mirando.fregues.tipo === "tuanny" ? "a Tuanny" : "o freguês"}`;
  else if (mirando?.vendedor) dica.textContent = `Clique ou E para falar com ${VENDEDOR}` + (sacola.length ? ` · B paga ${ieneFmt(totalSacola())}` : "") + (noBalcao() ? " · V negocia" : "");
  else if (mirando) dica.textContent = (estDoAlvo(mirando)?.vitrine && !estDoAlvo(mirando).liberada ? `Clique ou E para pedir ao vendedor · ${mirando.userData.nome || "câmera"}` : `Clique ou E para pegar · ${mirando.userData.nome || "câmera"}${noJunk ? " · R remexe" : ""}`) + (noBalcao() ? " · V negocia" : "");
  else if (noJunk) dica.textContent = "R remexe o caixote";
  else if (sacola.length && pertoDoCaixa()) dica.textContent = `B paga ${ieneFmt(totalSacola())} no caixa · V dá peças na troca · Tab mostra a sacola`;
  else if (naOficina()) dica.innerHTML = `<kbd>E</kbd> Entrar na assistência técnica do ${TECNICO}`;
  else if (naEstacao()) dica.innerHTML = "<kbd>E</kbd> Entrar na estação: casa e passeios";
  else if (noCorreio()) { const n = prontos(SAVE).length; dica.innerHTML = `<kbd>E</kbd> Caixa de correio: ${n ? `${n} ${n === 1 ? "encomenda pronta" : "encomendas prontas"} para enviar` : "entregar fotos encomendadas"}`; }
  else if (naRua()) dica.textContent = "A estação, nesta calçada, leva para casa e aos passeios";
  else if (noBalcao()) dica.textContent = "V vende ou troca as suas peças";
  dica.classList.toggle("ver", !!(segurando || mirando || noJunk || (sacola.length && pertoDoCaixa()) || noBalcao() || naRua()));
}
function pegar(p) {
  const u = p.userData;
  segurando = { p, pos: p.position.clone(), quat: p.quaternion.clone() };
  if (u.fisica) fisica.tirar(u.fisica);
  camera.add(p);
  distMao = u.tamanho * 2;
  p.position.set(0, -u.alt / 2, -distMao); p.quaternion.identity();
  u.miolo.quaternion.copy(u.giroBase).premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(.3, -.5, 0)));
  controles.enabled = false; luzMao.intensity = 1.6;
  trazerCompleto(p); atualizarSombras();
  if (u.ficha && FICHAS[u.ficha]) ultimaCamera = FICHAS[u.ficha];
  if (u.est) { ultimaPeca = u.est; comentar(u.est); }
  marcarVista(u.lente || u.ficha);
  if (u.est && testesFeitos(SAVE, u.est).includes("luz")) marcarVidro(p); // já testada antes de recarregar a página
  mostrarFicha(u);
}
function devolver(guardar = false) { // guardar: vai para a sacola, e não de volta ao lugar
  if (!segurando) return;
  const { p, pos, quat } = segurando, u = p.userData; let daMao = null;
  largarCompleto(p);
  if (u.fisica && guardar !== true) { // de onde ela sai: o pivô que deixa o miolo como está agora na mão
    u.miolo.updateWorldMatrix(true, false); const m = u.miolo.matrixWorld.clone().multiply(new THREE.Matrix4().compose(u.miolo.position, u.giroBase, new THREE.Vector3(1, 1, 1)).invert());
    daMao = { pos: new THREE.Vector3(), quat: new THREE.Quaternion() }; m.decompose(daMao.pos, daMao.quat, new THREE.Vector3());
  }
  cena.add(p); p.position.copy(pos); p.quaternion.copy(quat);
  p.userData.miolo.quaternion.copy(p.userData.giroBase);
  if (daMao) { p.position.copy(daMao.pos); p.quaternion.copy(daMao.quat); fisica.soltar(u.fisica, daMao); }
  segurando = null; controles.enabled = true; luzMao.intensity = 0;
  atualizarSombras(); miraForcada = true;
  painel.classList.remove("ver");
}
function abrirNoSite() {
  const u = (segurando?.p || ultimaFicha)?.userData; if (!u?.ficha && !u?.lente) return;
  const url = new URL(u.lente ? `../#t=lens&l=${encodeURIComponent(u.lente)}` : `../#c=${encodeURIComponent(u.ficha)}`, location.href).href;
  if (!window.open(url, "_blank", "noopener")) avisar("O navegador bloqueou a nova aba. Aperte Esc e clique em \"Ver no site\".", 5000);
}
let ultimaFicha = null;
function acao() {
  if (conversa.aberta()) { conversa.avancar(); return; }
  if (segurando) devolver();
  else if (mirando?.vendedor) conversar();
  else if (mirando?.fregues) conversarCom(mirando.fregues, fregueses);
  else if (naOficina()) viajarParaTecnica();
  else if (naEstacao() && !mirando) abrirEstacao();
  else if (noCorreio() && !mirando) abrirCorreio();
  else if (mirando) {
    const est = estDoAlvo(mirando);
    // as raras ficam na vitrine trancada do balcão: o vendedor abre e te entrega
    if (est?.vitrine && !est.liberada) { est.liberada = true; vendedor.gesto("aceno"); avisar("店員「どうぞ」 O vendedor destranca a vitrine e te entrega a peça.", 3500); }
    const p = mirando.item !== undefined ? pegavelDeItem(mirando.item) : mirando; if (p) pegar(p);
  }
}

// ---------- carteira, sacola e caixa (carteira.js guarda tudo no navegador) ----------
const sacola = []; // { p, est, nome }: peças separadas para pagar; o que não for pago volta para a prateleira
const bolso = document.getElementById("bolso"), painelSacola = document.getElementById("sacola");
const estDoAlvo = (m) => m?.item !== undefined ? ITENS[m.item] : m?.userData?.est;
const totalSacola = () => sacola.reduce((t, x) => t + x.est.precoNum, 0);
// na frente do balcão do fundo ou ao lado dele: de onde dá para falar com o Mori-san, dá para pagar e negociar
const pertoDoCaixa = () => camera.position.z < -4.3 && (camera.position.x > .6 || camera.position.distanceTo(vendedor.rosto) < 2.1);
const noBalcao = () => SAVE.compras.length > 0 && pertoDoCaixa();
function atualizarBolso() {
  const t = totalSacola(), falta = t > SAVE.dinheiro;
  bolso.replaceChildren(el("span", `Dia ${SAVE.dia}`, "dia"), " ", el("span", SAVE.livre ? "Modo livre · " : `${hora(SAVE.minutos)} `, fechou(SAVE) ? "falta" : ""), el("span", SAVE.livre ? "" : fechou(SAVE) ? "fechando · " : `(fecha às ${hora(TARDE)}) · `, "fraco"), el("span", "Carteira "), el("b", ieneFmt(SAVE.dinheiro)));
  if (sacola.length) bolso.append(el("span", ` · Sacola ${sacola.length} `), el("b", ieneFmt(t), falta ? "falta" : ""));
  bolso.append(el("span", ` · ${SAVE.compras.length} na coleção`, "fraco"));
  const np = pedidosAbertos(SAVE).length; if (np) bolso.append(el("span", ` · ${np} ${np === 1 ? "pedido" : "pedidos"} (O)`, "fraco"));
  if (!painelSacola.classList.contains("ver")) return;
  const lista = el("ol");
  sacola.forEach((x, i) => { const li = el("li"); li.append(el("kbd", String(i + 1)), " " + x.nome + " ", el("b", x.est.preco)); lista.append(li); });
  painelSacola.replaceChildren(el("h3", "Sacola"));
  if (sacola.length) {
    painelSacola.append(lista, el("div", `Total ${ieneFmt(t)} · na carteira ${ieneFmt(SAVE.dinheiro)}`, falta ? "falta" : ""));
    painelSacola.append(el("div", sacola.length > 1 ? `Aperte o número para devolver a peça à prateleira.` : "Aperte 1 para devolver a peça à prateleira.", "fraco"));
    painelSacola.append(el("div", pertoDoCaixa() ? "Aperte B para pagar, ou V para dar peças na troca." : "Para pagar, vá até o balcão do fundo, à direita, e aperte B.", "fraco"));
  } else painelSacola.append(el("div", "Vazia. Com uma peça na mão, aperte C para pôr na sacola.", "fraco"));
  const ult = SAVE.compras.slice(-5).reverse();
  if (ult.length) {
    painelSacola.append(el("h3", "Últimas compras"));
    const l2 = el("ul"); for (const c of ult) l2.append(el("li", `${c.nome} · ${ieneFmt(c.pago)}` + (c.inspecionado && c.valor ? ` (vale ${ieneFmt(c.valor)})` : ""))); painelSacola.append(l2);
  }
}
function porNaSacola() {
  const p = segurando?.p, u = p?.userData, est = u?.est;
  if (!est?.precoNum) { avisar("Essa peça não está à venda."); return; }
  devolver(true);
  p.visible = false; pegaveis.splice(pegaveis.indexOf(p), 1);
  sacola.push({ p, est, nome: u.nome || nomeItem(est) });
  atualizarSombras(); miraForcada = true;
  const t = totalSacola();
  avisar(`${u.nome} na sacola (${est.preco}).` + (t > SAVE.dinheiro ? ` Passou da carteira: faltam ${ieneFmt(t - SAVE.dinheiro)}.` : ` Pague no balcão do fundo, ou fale com o ${VENDEDOR} para pechinchar.`), 4500);
  atualizarBolso();
}
function tirarDaSacola(i) {
  const x = sacola.splice(i, 1)[0]; if (!x) return;
  x.p.visible = true; pegaveis.push(x.p); if (x.p.userData.fisica) fisica.soltar(x.p.userData.fisica);
  atualizarSombras(); miraForcada = true;
  avisar(`${x.nome} voltou para a prateleira.`); atualizarBolso();
}
// troca: peças suas que entram como parte do pagamento (escolhidas na tela do balcão)
function pagar(troca = []) {
  if (!sacola.length) return;
  if (!pertoDoCaixa()) { avisar("O caixa fica no balcão do fundo, à direita."); return; }
  const t = totalSacola();
  const conta = contaTroca(troca, t);
  if (conta.pagar > SAVE.dinheiro) { avisar(`Faltam ${ieneFmt(conta.pagar - SAVE.dinheiro)}. Aperte Tab e devolva alguma peça.`, 4500); return; }
  const rolos = [];
  for (const x of sacola) { const r = acharRolo(SAVE, x.est, x.nome, testesFeitos(SAVE, x.est).includes("abrir")); if (r) rolos.push(x.nome); SAVE.compras.push({ ...registro(x.est, SAVE.visitas, [...testesFeitos(SAVE, x.est)]), nome: x.nome, inspecionado: false }); SAVE.levadas.push(x.est.n); cena.remove(x.p); marcarCompra(x.est); } atualizarSombras();
  if (troca.length) entregarNaTroca(SAVE, troca, t);
  SAVE.dinheiro += conta.troco - conta.pagar; SAVE.gasto += t;
  const n = sacola.length; sacola.length = 0; vendedor.gesto("aceno"); tocar("arigatou-gozaimashita", vendedor);
  setTimeout(conquistas, rolos.length ? 11500 : 5200);
  if (rolos.length) setTimeout(() => avisar(`A alavanca da ${rolos[0]} está dura: tem um filme esquecido lá dentro! Em casa, aperte R para revelar.`, 6500), 5000);
  avisar(salvar(SAVE) ? `ありがとうございました! ${troca.length ? `Troca feita: ${conta.troco ? `você recebeu ${ieneFmt(conta.troco)} de troco` : `você pagou só ${ieneFmt(conta.pagar)}`}` : `Você pagou ${ieneFmt(t)} por ${n === 1 ? "1 peça" : n + " peças"}`}. Na carteira: ${ieneFmt(SAVE.dinheiro)}.`
    : "Pago, mas o navegador não deixou salvar (modo anônimo?). As compras somem ao fechar.", 5000);
  atualizarBolso();
}
// ---------- álbum da coleção e conquistas (album.js) ----------
SAVE.vistas ||= []; SAVE.inspecoes ||= 0; SAVE.conquistas ||= {};
const vistasSet = new Set(SAVE.vistas);
function marcarVista(id) {
  if (!id || vistasSet.has(id)) return;
  vistasSet.add(id); SAVE.vistas.push(id);
  if (!conquistas()) salvar(SAVE);
}
// confere conquistas, avisa as novas e salva; devolve true se salvou
function conquistas() {
  const novas = conferirConquistas(SAVE, { FICHAS, LENTES });
  novas.forEach((c, i) => setTimeout(() => avisar(`★ Conquista: ${c.nome}. ${c.txt}`, 4500), i * 4700));
  salvar(SAVE); return true;
}
const album = document.getElementById("album"), albumMiolo = album.querySelector(".al-miolo");
let filtroAlbum = "tudo";
const albumAberto = () => album.classList.contains("ver");
function abrirAlbum() {
  devolver();
  desenharAlbum(albumMiolo, SAVE, { CATALOGO, LENTES, NIVEL_RR, nomeCamera }, filtroAlbum);
  album.classList.add("ver"); painel.classList.remove("ver");
  if (controles.isLocked) controles.unlock();
}
function fecharAlbum() {
  album.classList.remove("ver");
  if (!arrasto) { entrada.style.display = "flex"; mira.style.display = "none"; }
}
album.addEventListener("click", e => {
  const f = e.target.closest("button[data-filtro]")?.dataset.filtro;
  if (f) { filtroAlbum = f; desenharAlbum(albumMiolo, SAVE, { CATALOGO, LENTES, NIVEL_RR, nomeCamera }, filtroAlbum); }
  if (e.target.closest(".al-fechar")) fecharAlbum();
});
// ---------- balcão de negócios: vender e trocar (balcao.js). A mesma janela serve à assistência técnica (assistencia.js) ----------
const balcao = document.getElementById("balcao"), balcaoMiolo = balcao.querySelector(".bl-miolo");
const troca = new Set(); // peças marcadas para dar na troca
let confirmarVenda = null, naAssistencia = false;
const balcaoAberto = () => balcao.classList.contains("ver");
const desenhaBalcao = () => naAssistencia ? desenharAssistencia(balcaoMiolo, SAVE) : desenharBalcao(balcaoMiolo, SAVE, { sacola, troca, confirmar: confirmarVenda });
function abrirBalcao(tecnica = false) {
  if (!tecnica && !pertoDoCaixa()) { avisar(`Para vender ou trocar, vá até o balcão do fundo, à direita. Para avaliar ou consertar, vá ao ${TECNICO}, na rua, ao lado da escada.`, 5000); return; }
  naAssistencia = tecnica; if (tecnica) casa?.tecnico.gesto("aceno");
  devolver(); fecharAlbum(); troca.clear(); confirmarVenda = null;
  for (const k in teclas) teclas[k] = false;
  desenhaBalcao(); balcao.scrollTop = 0;
  balcao.classList.add("ver"); painel.classList.remove("ver"); painelSacola.classList.remove("ver");
  entrada.style.display = "none"; mira.style.display = "none"; dica.classList.remove("ver");
  if (controles.isLocked) controles.unlock();
}
function fecharBalcao() {
  if (!balcaoAberto()) return;
  balcao.classList.remove("ver"); troca.clear(); confirmarVenda = null;
  if (casa) retomarCasa(); else if (!arrasto) entrada.style.display = "flex"; else mira.style.display = "block";
  miraForcada = true;
}
balcao.addEventListener("click", e => {
  if (e.target.closest(".al-fechar")) { fecharBalcao(); return; }
  const b = e.target.closest("button[data-acao]"); if (!b) return;
  const c = SAVE.compras[+b.dataset.i], acao = b.dataset.acao, antesDe = confirmarVenda;
  confirmarVenda = null;
  if (acao === "avaliar") {
    // a hora da verdade: só aqui o jogo diz o nome dos defeitos, o valor e se foi bom negócio
    if (avaliarMinha(SAVE, c) !== null) avisar(falaLaudo((c.defeitos || []).map(id => defeitoDe(c.tipo, id)?.txt || id), c.pago, c.valor), 7000);
    setTimeout(conquistas, 7200);
  } else if (acao === "vender") {
    if (antesDe !== c) confirmarVenda = c;
    else { conquistas(); const v = vender(SAVE, c); if (v) avisar(`Vendida: ${c.nome} por ${ieneFmt(v)}.`, 4000); }
  } else if (acao === "consertar") {
    const v = consertar(SAVE, c, b.dataset.id);
    if (v) avisar(`${c.nome} foi para a oficina (${ieneFmt(v)}). Fica pronta amanhã.`, 4000);
  } else if (acao === "trocar") {
    if (troca.has(c)) troca.delete(c); else if (!impedimento(c, SAVE) && troca.size < restam(SAVE)) troca.add(c);
  } else if (acao === "fechar-troca") {
    conquistas(); pagar([...troca]);
    if (!sacola.length) troca.clear();
  }
  if (acao.startsWith("avaliar") || acao === "consertar" || (acao === "vender" && antesDe === c)) {
    if (!salvar(SAVE)) avisar("O navegador não deixou salvar (modo anônimo?). Este negócio some ao fechar.", 5000);
    if (acao === "vender") setTimeout(conquistas, 4200);
  }
  atualizarBolso(); desenhaBalcao();
});
// ---------- vendedor (vendedor.js: corpo e gestos; conversa.js: falas e caixa de diálogo) ----------
const vendedor = criarVendedor({ cena }); atualizarSombras();
let ultimaPeca = null, cumprimentou = false;
let ouvindo = null; // com quem você conversa, quando não é o Mori-san (papo.js)
const conversa = montarConversa({
  aoLetra: (l) => (ouvindo || vendedor).falar(l),
  aoFechar: (despediu) => { if (ouvindo) { ouvindo.fim(despediu); ouvindo = null; } else if (despediu) { vendedor.gesto("tchau"); tocar("arigatou", vendedor); } controles.enabled = !segurando; miraForcada = true; if (controles.isLocked || arrasto) mira.style.display = "block"; },
});
const falas = criarFalas({
  tutorial: () => tutorial.fala(),
  SAVE, FICHAS, sacola, ultima: () => ultimaPeca, gravar: () => { salvar(SAVE); atualizarBolso(); }, pagar: () => pagar(), abrirBalcao: () => { conversa.fechar(); abrirBalcao(); },
  apontar: ({ x, y, z }) => { vendedor.gesto("mostra"); vendedor.olhar(x, y, z, 2.5); },
  mudouPreco() { for (const { p, est } of sacola) p.userData.preco = est.preco; salvar(SAVE); atualizarBolso(); },
  // peças à venda agora, com o lugar delas na loja (sem repetir as que têm modelo solto e sem as da sacola)
  pecas: () => pecasAVenda(),
});
function pecasAVenda() {
  const m = new Map(), fora = new Set([...sacola.map(i => i.est.n), ...SAVE.levadas]), v = new THREE.Vector3();
  for (const it of Object.values(ITENS)) if (!fora.has(it.n) && it.precoNum) { v.setFromMatrixPosition(it.base); m.set(it.n, { est: it, x: v.x, y: v.y, z: v.z }); }
  for (const p of pegaveis) { const e = p.userData.est; if (e?.precoNum && !fora.has(e.n) && !m.has(e.n)) m.set(e.n, { est: e, x: p.position.x, y: p.position.y, z: p.position.z }); }
  return [...m.values()];
}
// ---------- tutorial do dia 1 (tutorial.js) ----------
const PORTA_DA_OFICINA = new THREE.Vector3(SAIDA_DA_OFICINA.x, OLHO + escada.chao(SAIDA_DA_OFICINA.z), SAIDA_DA_OFICINA.z - .75);
const tutorial = criarTutorial({
  SAVE, sacola, salvar: () => salvar(SAVE), janela: balcaoAberto,
  casa: () => casa?.tecnica ? null : casa, // o apartamento; na oficina do Tanaka-san, naTecnica() é verdadeiro
  naTecnica: () => !!casa?.tecnica,
  // Para onde o alfinete aponta: de fora da oficina, para a porta dela na rua; lá dentro, a volta é pela porta.
  estacao: new THREE.Vector3((ESTACAO.x0 + ESTACAO.x1) / 2, ESTACAO.y + 1.9, ESTACAO.z),
  tecnico: { get rosto() { return casa?.tecnica ? casa.tecnico.rosto : PORTA_DA_OFICINA; } },
  vendedor: { get rosto() { return casa?.tecnica ? casa.lugarDaPorta : vendedor.rosto; } },
  pecas: () => pecasAVenda(), naMao: () => segurando?.p.userData.est || null,
  lugarDaPeca(n) {
    const p = pegaveis.find(p => p.userData.est?.n === n); if (p) return p.position.clone().setY(p.position.y + (p.userData.alt || .08));
    const it = Object.values(ITENS).find(i => i.n === n); if (!it) return null;
    const v = new THREE.Vector3().setFromMatrixPosition(it.base); v.y += .09; return v;
  },
  livre: () => (controles.isLocked || arrasto) && !conversa.aberta() && !guia.aberto() && !ajustes.aberto() && !balcaoAberto() && !albumAberto() && !telaEmCasa(),
});
{
  const faixa = document.querySelector("#entrada .primeiro-dia"), b = document.getElementById("comecar-tutorial"), zero = document.getElementById("do-zero");
  const rotulo = () => {
    b.textContent = tutorial.ativo() ? "Pular o tutorial" : "Fazer o tutorial";
    faixa.textContent = !tutorial.ativo() || SAVE.tutorial.falou ? "" : `${SAVE.dia <= 1 ? "É o seu primeiro dia: o" : "O"} ${VENDEDOR} espera você no balcão do fundo.`;
    zero.hidden = SAVE.dia <= 1 && !SAVE.compras.length;
  };
  b.addEventListener("click", e => { e.stopPropagation(); tutorial.ativo() ? tutorial.terminar() : tutorial.recomecar(); rotulo(); });
  // apaga o save: pede um segundo clique
  zero.addEventListener("click", e => {
    e.stopPropagation();
    if (!zero.classList.contains("certeza")) { zero.classList.add("certeza"); zero.textContent = "Apagar dinheiro e coleção? Clique de novo"; setTimeout(() => { zero.classList.remove("certeza"); zero.textContent = "Começar do zero"; }, 5000); return; }
    Promise.race([zerar(), espera(1500)]).then(() => location.reload());
  });
  rotulo(); new MutationObserver(rotulo).observe(document.getElementById("entrada"), { attributes: true, attributeFilter: ["style"] });
}
function prepararConversa() {
  for (const k in teclas) teclas[k] = false;
  controles.enabled = false; mira.style.display = "none"; dica.classList.remove("ver"); painel.classList.remove("ver"); painelSacola.classList.remove("ver"); aviso.classList.remove("ver");
}
// Conversa com alguém que não é o Mori-san. p: a pessoa (gente.js); quem: { comecar ou falas, nome }
function conversarCom(p, quem) {
  prepararConversa(); ouvindo = falante(p, quem.nome(p)); conversa.apresentar(ouvindo); conversa.mostrar((quem.comecar || quem.falas)(p));
}
function conversar() {
  prepararConversa(); conversa.apresentar(); if (!cumprimentou) tocar("irasshaimase"); cumprimentou = true; vendedor.gesto("aceno"); conversa.mostrar(falas.comecar());
}
const _alvoOlhar = new THREE.Quaternion(), _mOlhar = new THREE.Matrix4();
const _rosto = new THREE.Vector3();
function virarParaQuemFala(cam, dt) { // um pouco abaixo do rosto, para sobrar espaço para a caixa de texto
  _rosto.copy((ouvindo || vendedor).rosto); _rosto.y -= ouvindo ? .3 : .36; _mOlhar.lookAt(cam.position, _rosto, cam.up);
  cam.quaternion.slerp(_alvoOlhar.setFromRotationMatrix(_mOlhar), 1 - Math.exp(-dt * 6));
}
function andarVendedor(dt) {
  vendedor.andar(dt, camera); conversa.andar(dt);
  USO.andar(dt, ABRE + SAVE.minutos);
  if (SAVE.conversa?.fotoDaLoja && !USO.temFoto() && !conversa.aberta()) USO.pendurarFoto().then(atualizarSombras); // a foto de 1974 no prego vazio
  vendedor.apressar(fechou(SAVE));
  if (conversa.aberta()) virarParaQuemFala(camera, dt); else if (!cumprimentou && !segurando && (controles.isLocked || arrasto) && camera.position.distanceTo(vendedor.rosto) < 3) {
    cumprimentou = true; vendedor.gesto("tchau"); tocar("irasshaimase", vendedor); avisar(`${VENDEDOR}:「いらっしゃいませ!」 Precisando, é só chamar.`, 4000);
  }
}
const catalogoOnline = () => [...CATALOGO.filter(c => !MUSEU.has(c.id)).map(c => ({ id: c.id, nome: !c.b || c.b === "URSS" || c.n.includes(c.b) ? c.n : `${c.b} ${c.n}` })), ...Object.values(LENTES)]; // tudo o que se vende na internet
// ---------- os outros fregueses (fregueses.js) ----------
const fregueses = criarFregueses({
  cena, fora: escada.cena, chao: (z, x) => x > ESTACAO.x0 && z < ESTACAO.z ? degrausDaEstacao(z) : escada.degraus(z), embora: [[.5, ESTACAO.z + .75], [2.4, ESTACAO.z + 1.15], [ESTACAO.x0 + .7, ESTACAO.z + 1.15], [ESTACAO.x0 + .7, ESTACAO.z - 1.1], [ESTACAO.x0 + .7, .3]], vendedor, pecas: () => pecasAVenda(), porta: { x: (escada.vao.x0 + escada.vao.x1) / 2, fora: 5.2 }, caixa: { x: 1.35, z: -4.75 }, canto: { x: 1.42, z: -.72 },
  piso: { x0: XE, x1: XD, z0: -FUNDO, z1: -.3, livre: (x, z, f) => x > XE + f && x < XD - f && z > -FUNDO + f && z < -.1 && !solidos.some(([a, b, c, d]) => x > a - f && x < b + f && z > c - f && z < d + f) },
  podeVir: () => !tutorial.ativo() && !fechou(SAVE) && camera.position.z < 0 && (controles.isLocked || arrasto),
  aceita: (tipo) => !!visitaDe(SAVE.dia, "loja") && tipo === "victor",
  ocupado: () => conversa.aberta() || balcaoAberto() || pertoDoCaixa(),
  alta: () => { const l = mercado(SAVE, catalogoOnline()).alta; return l[SAVE.dia % (l.length || 1)]?.nome; },
  aoPagar: (f) => { if (Math.hypot(camera.position.x - f.x, camera.position.z - f.z) < 4 && !conversa.aberta()) tocar("arigatou-gozaimashita", vendedor); },
});
const _olhando = new THREE.Vector3(), _jog = {}, quemJoga = () => { camera.getWorldDirection(_olhando); return Object.assign(_jog, { x: camera.position.x, y: camera.position.y, z: camera.position.z, dx: _olhando.x, dz: _olhando.z }); };
let freguesPerto = null, comentouEm = -1e9;
// de vez em quando o Mori-san comenta a peça que você pegou perto dele
function comentar(est) {
  if (!est?.estado || est.vitrine || tutorial.ativo() || performance.now() - comentouEm < 50000 || camera.position.distanceTo(vendedor.rosto) > 4.2) return;
  comentouEm = performance.now(); vendedor.olhar(camera.position.x, 1.5, camera.position.z, 4); avisar(`${VENDEDOR}: ${comentario(est, SAVE)}`, 4500);
}
// ---------- guia "Como jogar" (guia.js): abre na página do que você está fazendo ----------
const guia = montarGuia(document.getElementById("guia"), () => {
  // na loja, volta para a tela de entrada (o navegador só trava o mouse de novo com um clique); em casa e no álbum, volta para onde estava
  if (!arrasto && !casa && !albumAberto() && !balcaoAberto()) { entrada.style.display = "flex"; mira.style.display = "none"; }
  if (casa && !telaEmCasa() && !balcaoAberto()) retomarCasa(false);
  miraForcada = true;
});
function abrirGuia(pagina) {
  pagina ||= casa?.templo ? "oracao" : casa?.passeio || naEstacao() ? "passeios" : bancada.aberta() ? "bancada" : telaFotos.aberta() ? "fotos" : casa?.tecnica ? "avaliar" : casa || albumAberto() ? "casa" : balcaoAberto() ? (naAssistencia ? "avaliar" : "vender") : segurando ? "testar" : pertoDoCaixa() ? (sacola.length ? "comprar" : "vender") : undefined;
  for (const k in teclas) teclas[k] = false;
  guia.abrir(pagina); // antes de soltar o mouse: o "unlock" confere se o guia está aberto
  dica.classList.remove("ver");
  if (controles.isLocked) controles.unlock();
}
// A tela de ajustes (ajustes.js): qualidade gráfica, sons e mouse. Tecla K, ou pelo menu de entrada.
const ajustes = montarAjustes(document.getElementById("ajustes"), () => {
  controles.pointerSpeed = sensibilidade(); miraForcada = true; if (guia.aberto()) return;
  if (!arrasto && !casa && !albumAberto() && !balcaoAberto()) { entrada.style.display = "flex"; mira.style.display = "none"; }
  if (casa && !telaEmCasa() && !balcaoAberto()) retomarCasa(false);
});
function abrirAjustes() {
  if (casa?.expondo) return; for (const k in teclas) teclas[k] = false;
  ajustes.abrir(); dica.classList.remove("ver"); if (controles.isLocked) controles.unlock(); // aberta antes de soltar o mouse, como o guia
}
vigiarVersao(n => { if (controles.isLocked || arrasto) avisar(`Saiu a versão ${n} do jogo. Aperte K para atualizar.`, 8000); }); // versao.js: depois dos ajustes, que têm um lugar para ela
document.getElementById("ler-ajustes").addEventListener("click", e => { e.stopPropagation(); abrirAjustes(); });
{
  const b = document.createElement("button"); b.type = "button"; b.id = "abrir-ajustes"; b.innerHTML = "<kbd>K</kbd> Ajustes"; document.getElementById("musica").append(b);
  b.addEventListener("click", () => { b.blur(); if (!telaEmCasa()) abrirAjustes(); });
}
document.getElementById("ler-guia").addEventListener("click", e => { e.stopPropagation(); abrirGuia("visita"); });
document.getElementById("abrir-guia").addEventListener("click", e => { e.currentTarget.blur(); abrirGuia(); });
// Dormir passa o dia: a loja sorteia outro estoque, e a oficina e os anúncios trazem o que ficou pronto.
// A página recarrega para montar a loja nova; a tela de carregamento cobre do fechar ao abrir dos olhos.
async function dormir() {
  if (passando) return;
  passando = true; for (const k in teclas) teclas[k] = false;
  await carga.abrir({ de: { lugar: "cama", marca: `DIA ${SAVE.dia}` }, texto: "Boa noite", detalhe: `Fim do dia ${SAVE.dia}` });
  await espera(700); // tempo de ler, antes de a página recarregar
  encerrarVisita(SAVE);
  const url = new URL(location.href);
  if (url.searchParams.has("semente")) { url.searchParams.delete("semente"); location.replace(url); } else location.reload();
}
// ---------- casa: a estante com as suas compras (casa.js) ----------
// "casa" é o ambiente em que você está fora da loja e da rua: o apartamento ou a oficina do Tanaka-san (casa.tecnica).
let casa = null;
// Na calçada, depois da escada, dá para ir embora para casa; pela porta de casa você volta para a mesma calçada.
const naRua = () => !casa && camera.position.z > 5.6;
const naOficina = () => naRua() && naPortaDaOficina(camera.position);
const naEstacao = () => naRua() && naPortaDaEstacao(camera.position);
const noCorreio = () => naRua() && naCaixaDoCorreio(camera.position); // correio3d.js
let passando = false;
// Troca de ambiente com a tela de carregamento por cima: ela só sai quando o lugar novo está pronto para desenhar.
async function viajar(quadro, trocar) {
  if (passando) return;
  passando = true; for (const k in teclas) teclas[k] = false;
  await carga.abrir(quadro);
  try { trocar(); await aquecer(); }
  finally { await carga.fechar(); passando = false; }
}
const espera = (ms) => new Promise(ok => setTimeout(ok, ms));
// Aplica o nível de qualidade ao lugar onde se está (qualidade.js)
function graduar() {
  if (casa) casa.graduar ? casa.graduar() : qualidade.graduar(casa.cena); else { qualidade.graduar(cena); qualidade.graduar(escada.cena); escada.refazerSombras(); }
  atualizarSombras();
}
qualidade.aoTrocar(() => { mudarResolucao(limites()[1]); graduar(); ajustes.atualizar(); });
// Prepara o ambiente atual por inteiro (modelos baixados, materiais compilados, texturas na placa de vídeo), para
// nada disso acontecer enquanto você anda. Internet lenta não prende: depois de 8 s entra assim mesmo.
async function aquecer() {
  qualidade.chegou(); graduar(); // os mapas de sombra já no tamanho certo
  const cenas = casa ? [casa.cena] : [escada.cena, cena], cam = casa ? casa.camera : camera;
  await Promise.race([espera(8000), Promise.allSettled([...glbs.values(), casa ? casa.pronto : objetosDaLoja, luzLoja.pronto]).then(() => espera(0))]);
  luzLoja.vestirTudo(); // antes de compilar os materiais
  await Promise.race([espera(8000), Promise.allSettled(cenas.map(c => renderer.compileAsync(c, cam)))]);
  if (!casa) lotes.atualizar(cam, true);
  for (const c of cenas) { // desenha uma vez também o que está fora da vista
    const fora = []; c.traverse(o => { if (o.frustumCulled) { fora.push(o); o.frustumCulled = false; } });
    atualizarSombras(); renderer.render(c, cam);
    for (const o of fora) o.frustumCulled = true;
  }
  graduar();
}
const naFita = (lugar) => ({ lugar, marca: `DIA ${SAVE.dia}` });
const semSacola = () => { if (sacola.length) avisar("Pague ou devolva o que está na sacola antes de pegar o trem (Tab mostra a sacola).", 4500); return !sacola.length; };
const chegarNaEstacao = () => { const x = (ESTACAO.x0 + ESTACAO.x1) / 2, z = ESTACAO.z + .75; camera.position.set(x, OLHO + escada.chao(z), z); camera.rotation.set(0, Math.PI * .75, 0, "YXZ"); };
// Para casa se vai de trem, pela estação da rua (passeio.js). A tecla H faz o mesmo caminho sem passar pelo painel.
function viajarParaCasa() {
  if (passando || !semSacola()) return; celular.classList.remove("ver");
  if (!controles.isLocked && !arrasto) travarMouse(); // agora, enquanto a tecla ainda vale como permissão
  viajar({ melodia: partir("shibuya"), de: naFita(naRua() ? "estacao" : "loja"), para: naFita("casa"), texto: "Indo para casa", detalhe: `${ESTACAO_CASA.jp} · ${ESTACAO_CASA.min} minutos de trem` }, () => irParaCasa({ pelaPorta: true }));
}
// A oficina do Tanaka-san, na rua (tecnica3d.js e assistencia.js).
function viajarParaTecnica() {
  if (passando) return;
  viajar({ de: naFita("rua"), para: naFita("tecnica"), texto: "Assistência técnica", detalhe: `${TECNICO} está na bancada` }, () => {
    painel.classList.remove("ver"); painelSacola.classList.remove("ver");
    casa = montarTecnica({ env: REFLEXO, sombra: atualizarSombras, dia: SAVE.dia });
    controles.object = casa.camera; agachado = false; altura = OLHO; alvoCasa = null; dica.classList.remove("ver"); retomarCasa(false);
  });
}
function sairDaTecnica() {
  viajar({ de: naFita("tecnica"), para: naFita("rua"), texto: "De volta à rua" }, () => {
    voltarDaCasa();
    const { x, z } = SAIDA_DA_OFICINA; camera.position.set(x, OLHO + escada.chao(z), z); camera.rotation.set(0, -Math.PI / 2 - .5, 0, "YXZ"); // virado para a escada da loja
  });
}
// A estação, na rua: o painel dos passeios (passeio.js) e a viagem de ida e volta.
const passeios = criarPasseios({ renderer, SAVE, FICHAS, LENTES, avisar, salvar: () => salvar(SAVE), aoMudar() { conquistas(); atualizarBolso(); }, livreDoTempo: () => !!SAVE.livre, casaPrimeiro: () => tutorial.passo()?.id === "casa", voltar: voltarDoPasseio, rezar: () => abrirTelaEmCasa(oracao), conversar: (p, papo) => conversarCom(p, papo), conversando: () => conversa.aberta(),
  async embarcar(aonde) {
    if (passando) return;
    if (aonde.lugar === "casa") { viajarParaCasa(); return; }
    if (aonde.lugar === "loja") { if (!controles.isLocked && !arrasto) travarMouse(); viajarParaLoja(true); return; }
    if (aonde.lugar === "templo") { viajarParaTemplo(aonde.hora); return; }
    const L = LUGARES_PASSEIO[aonde.lugar], trem = import(`./passeios/${aonde.lugar}.js`); trem.catch(() => { });
    if (!controles.isLocked && !arrasto) travarMouse();
    passando = true; for (const k in teclas) teclas[k] = false; await carga.abrir({ melodia: partir(casa ? "asakusa" : "shibuya"), de: naFita(casa ? "casa" : "estacao"), para: naFita(aonde.lugar), texto: L.nome, detalhe: `${L.estacao} · ${duracao(L.min)} de trem` });
    try { const m = await trem; if (casa) { voltarDaCasa(); entrada.style.display = "none"; } painel.classList.remove("ver"); painelSacola.classList.remove("ver"); casa = passeios.montar(aonde, m); controles.object = casa.camera; agachado = false; altura = OLHO; alvoCasa = null; dica.classList.remove("ver"); retomarCasa(false); await aquecer(); setTimeout(() => avisar(casa?.titulo?.() || L.nome, 5000), 900); }
    catch (e) { console.error(e); avisar("O trem não saiu. Tente de novo.", 4000); if (casa?.passeio) { casa.encerrar(); voltarDaCasa(); } }
    finally { await carga.fechar(); passando = false; }
  } });
addEventListener("pedidos:prontos", ({ detail: { pedidos } }) => setTimeout(() => avisar(`${pedidos.length === 1 ? `A foto para ${pedidos[0].cliente} está pronta` : `${pedidos.length} encomendas estão prontas`}. Ponha na caixa de correio vermelha da rua para receber.`, 7000), 600));
function abrirCorreio() {
  for (const k in teclas) teclas[k] = false; painel.classList.remove("ver"); fichaDe = null;
  passeios.abrirCorreio(retomarRua); entrada.style.display = "none"; mira.style.display = "none"; dica.classList.remove("ver"); if (controles.isLocked) controles.unlock();
}
function abrirEstacao() {
  if (!semSacola()) return; for (const k in teclas) teclas[k] = false; painel.classList.remove("ver"); fichaDe = null;
  passeios.abrir(() => { if (!passando) retomarRua(); }, { emCasa: !!casa }); entrada.style.display = "none"; mira.style.display = "none"; dica.classList.remove("ver"); if (controles.isLocked) controles.unlock();
}
function retomarRua() { if (casa) { retomarCasa(); return; } if (arrasto || controles.isLocked) mira.style.display = "block"; else travarMouse(); }
function voltarDoPasseio() {
  if (!casa?.passeio || casa.expondo) return; const de = casa.sit.lugar; let recado = "";
  viajar({ melodia: partir(de), de: naFita(de), para: naFita("estacao"), texto: "De volta a Shibuya", detalhe: casa.feitas.length ? `${casa.feitas.length} ${casa.feitas.length === 1 ? "foto" : "fotos"} na bagagem` : "" }, () => {
    recado = casa.encerrar(); voltarDaCasa(); chegarNaEstacao();
  }).then(() => { if (recado) avisar(recado, 9000); });
}
// O Sensō-ji (templo3d.js): a pé de casa ou de trem da rua da loja, e se volta para onde se saiu.
async function viajarParaTemplo(hora = casa ? "noite" : SAVE.minutos ? "tarde" : "manha") {
  if (passando) return; const de = casa ? "casa" : "loja", aPe = de === "casa", modulo = import("./passeios/templo.js"); modulo.catch(() => { });
  if (!controles.isLocked && !arrasto) travarMouse(); const melodia = aPe ? null : partir("shibuya");
  passando = true; for (const k in teclas) teclas[k] = false;
  await carga.abrir({ melodia, de: naFita(aPe ? "casa" : "estacao"), para: naFita("templo"), texto: TEMPLO.nome, detalhe: `${TEMPLO.jp} · ${aPe ? `${TEMPLO.aPe} minutos a pé` : `${TEMPLO.min} minutos de trem`}` });
  try {
    const m = await modulo; if (casa) { voltarDaCasa(); entrada.style.display = "none"; } painel.classList.remove("ver"); painelSacola.classList.remove("ver");
    casa = passeios.montar({ lugar: "templo", hora, templo: { de, papelNaMao: () => naMao(SAVE), nos: SAVE.nos, boneDevolvido: !!SAVE.bone && SAVE.bone !== "mao", comBone: () => SAVE.bone === "mao" } }, m); controles.object = casa.camera; agachado = false; altura = OLHO; alvoCasa = null; dica.classList.remove("ver"); retomarCasa(false);
    await aquecer(); setTimeout(() => { if (casa?.templo && !telaEmCasa()) avisar(casa.encontros.aviso() || "O salão fica no alto da escada; a sorte se tira nos balcões. À esquerda há um jardim, e atrás do portão, a rua das lojas.", 7000); }, 900);
  } catch (e) { console.error(e); avisar("O caminho está fechado. Tente de novo.", 4000); if (casa?.templo) { casa.encerrar(); voltarDaCasa(); } }
  finally { await carga.fechar(); passando = false; }
}
function sairDoTemplo() {
  if (passando || !casa?.templo || casa.expondo) return; let recado = ""; if (naMao(SAVE)) { guardarPapel(SAVE); salvar(SAVE); } const aPe = casa.de === "casa";
  viajar({ melodia: aPe ? null : partir("asakusa"), de: naFita("templo"), para: naFita(aPe ? "casa" : "estacao"), texto: aPe ? "Voltando para casa" : "Voltando para a loja", detalhe: aPe ? `${TEMPLO.aPe} minutos a pé` : `${ESTACAO_LOJA.jp} · ${TEMPLO.min} minutos de trem` }, () => { recado = casa.encerrar(); voltarDaCasa(); if (aPe) irParaCasa({ pelaPorta: true }); else chegarNaEstacao(); }).then(() => { if (recado) avisar(recado, 9000); });
}
// De casa para a loja: pela porta, desce na estação da rua; com H, chega direto ao balcão.
function viajarParaLoja(pelaPorta = false) {
  if (passando) return;
  viajar({ melodia: partir("asakusa"), de: naFita("casa"), para: naFita(pelaPorta ? "estacao" : "loja"), texto: "Voltando para a loja", detalhe: `${ESTACAO_LOJA.jp} · ${ESTACAO_LOJA.min} minutos de trem` }, () => { voltarDaCasa(); if (pelaPorta) chegarNaEstacao(); });
}
const casaHud = document.getElementById("casa");
function irParaCasa({ pelaPorta = false, acordou = false } = {}) {
  if (!semSacola()) return;
  devolver(); fecharAlbum(); painel.classList.remove("ver");
  const grupos = new Map();
  const naOficina = SAVE.compras.filter(c => c.conserto).length;
  for (const c of SAVE.compras) { if (c.conserto) continue; const g = grupos.get(c.id); if (g) g.n++; else grupos.set(c.id, { ...c, n: 1 }); }
  const pecas = [...grupos.values()].sort((a, b) => b.rr - a.rr || (a.tipo === b.tipo ? 0 : a.tipo === "camera" ? -1 : 1)).map(c => {
    const f = c.tipo === "camera" ? FICHAS[c.id] : null, nv = NIVEL_RR(c.rr);
    return { ...c, linha2: `${"◆".repeat(c.rr)} ${NOTAS[c.nota]?.jp || ""}${c.n > 1 ? " ×" + c.n : ""}`, cor: nv?.cor || "#888",
      forma: f ? formaDe(f) : "lente", antiga: (f?.y || 2000) < 1988, modelo: f ? COM_MODELO.get(c.id) : null };
  });
  casa = montarCasa({ pecas, env: REFLEXO, ferramentas: SAVE.ferramentas, fotos: noMural(SAVE), chuva: CHOVE, hora: CHOVE || fechou(SAVE) ? "noite" : "tarde", renderer, sombra: atualizarSombras, pelaPorta, acordou, abrirModelo: (m, c) => abrirGlb({ arquivo: m.perto || m.arquivo }).then(obj => { if (obj) { normalizar(obj, m.tamanho); if (c?.serie != null) vestir(obj, c.id, { nota: c.nota, defeitos: c.defeitos.map(d => defeitoDe("camera", d)).filter(Boolean) }, c.serie, c.inspecionado || c.testes?.includes("luz") ? 1 : 0); } return obj; }) });
  // a pé, com os mesmos controles da loja: o mouse passa a girar a câmera da casa
  controles.object = casa.camera; agachado = false; altura = OLHO; alvoCasa = null;
  entrada.style.display = "none"; dica.classList.remove("ver"); retomarCasa(false);
  casaHud.querySelector(".casa-n").textContent = pecas.length ? `${pecas.length} ${pecas.length === 1 ? "peça" : "peças"} na estante` + (pecas.length > CABEM ? ` (cabem ${CABEM}; as mais raras ficam)` : "") : naOficina ? "A estante está vazia" : "A estante está vazia. Compre alguma coisa na loja!";
  if (naOficina) casaHud.querySelector(".casa-n").textContent += ` · ${naOficina} na oficina`;
  casaHud.classList.add("ver");
}
// O celular, na loja: a lista dos pedidos da internet, para lembrar o que procurar. O envio é feito em casa.
const celular = document.getElementById("celular");
function alternarCelular() {
  if (celular.classList.toggle("ver")) {
    const l = pedidosAbertos(SAVE); celular.replaceChildren(el("h3", "Pedidos da internet"));
    if (!l.length) celular.append(el("p", "Nenhum pedido aberto. Quase todo dia chega um novo."));
    for (const p of l) { const d = el("div", "", "ce-pedido"), n = p.ate - SAVE.dia; d.append(el("b", textoDoPedido(p)), el("span", `Paga ${Math.round(p.paga * 100)}% do valor, até ${ieneFmt(p.limite)}`), el("span", n ? `Mais ${n} ${n === 1 ? "dia" : "dias"}` : "Último dia", "fraco"), el("span", p.quem, "fraco")); celular.append(d); }
    celular.append(el("p", "A ficha avisa quando a peça na sua mão serve. Envie de casa, no notebook. O fecha.", "fraco"));
  }
}
// bancada de trabalho em casa: testar, consertar, ferramentas e venda online (bancada.js e oficina.js)
const bancada = montarTelaBancada(document.getElementById("bancada"), SAVE, {
  catalogo: catalogoOnline,
  ficha: (c) => c.tipo === "lente" ? LENTES[c.id] : FICHAS[c.id],
  avisar, aoMudar() { conquistas(); atualizarBolso(); }, aoComprarFerramenta() { casa?.arrumarMesa(SAVE.ferramentas); }, aoFechar: retomarCasa,
});
// filmes, fotos e mural (revelacao.js)
const telaFotos = montarTelaFotos(document.getElementById("revelacao"), SAVE, {
  avisar, aoMudar() { conquistas(); atualizarBolso(); }, aoPendurar() { casa?.arrumarMural?.(noMural(SAVE)); }, aoFechar: retomarCasa,
});
// a oração, no templo e no santuário do passeio (oracao.js)
const oracao = montarOracao(document.getElementById("oracao"), SAVE, { ambiente: () => casa, avisar, aoMudar() { conquistas(); atualizarBolso(); }, aoFechar: retomarCasa });
const omikuji = montarOmikuji(document.getElementById("omikuji"), SAVE, { ambiente: () => casa, avisar, aoMudar() { conquistas(); atualizarBolso(); }, aoFechar: retomarCasa }); // o palito, a gaveta e o varal (omikuji.js)
const telaEmCasa = () => omikuji.aberta() || bancada.aberta() || telaFotos.aberta() || passeios.aberto() || oracao.aberta();
// O que está na mira dentro de casa: uma peça da estante, a mesa ou o notebook.
let alvoCasa = null, fichaDe = null;
const DICA_CASA = { revelar: "Clique ou E para revelar filmes", mural: "Clique ou E para arrumar o mural", tecnico: `Clique ou E para avaliar ou consertar com ${TECNICO}`, saida: "Clique ou E para voltar à rua", bancada: "Clique ou E para usar a bancada", online: "Clique ou E para vender online", porta: "Clique ou E para ir à estação: loja e passeios", cama: `Clique ou E para dormir até o dia ${SAVE.dia + 1} (estoque novo na loja)` };
function mirarNaCasa() {
  alvoCasa = casa.mirar();
  mira.classList.toggle("alvo", !!alvoCasa);
  if (alvoCasa) dica.textContent = alvoCasa.foto ? `Clique ou E para ver a foto · ${legendaDe(SAVE.fotos.find(f => f.id === alvoCasa.foto) || {})}` : casa.dicas?.[alvoCasa.abre] || DICA_CASA[alvoCasa.abre] || `Clique ou E para ver a ficha · ${alvoCasa.peca.nome}`;
  dica.classList.toggle("ver", !!alvoCasa);
  if (fichaDe && alvoCasa?.peca !== fichaDe) { fichaDe = null; painel.classList.remove("ver"); } // olhou para outro lado
}
function acaoNaCasa() {
  if (conversa.aberta()) { conversa.avancar(); return; }
  if (alvoCasa?.abre === "papo") { casa.falar(); return; }
  if (alvoCasa?.abre === "rezar") { abrirTelaEmCasa(oracao); return; }
  if (alvoCasa?.abre === "sorte" || alvoCasa?.abre === "varal") { abrirTelaEmCasa(omikuji, alvoCasa.abre === "sorte" ? "tirar" : "amarrar", alvoCasa.ponto); return; }
  if (alvoCasa?.abre === "incenso") { const n = casa.acender(); avisar(n === 1 ? "Você acendeu um incenso. A fumaça sobe devagar e ele fica aqui, queimando com os dos outros." : "Mais um incenso aceso.", 5000); return; }
  if (alvoCasa?.abre === "bone") { SAVE.bone = "mao"; salvar(SAVE); casa.pegarBone(); avisar("Um boné amarelo de escola. O dono não deve estar longe; o balcão de amuletos, no salão, guarda o que se perde.", 7000); return; }
  if (alvoCasa?.abre === "entregarBone") { SAVE.bone = SAVE.dia; salvar(SAVE); avisar("“Ah, o menino do bolinho! A avó dele telefonou agora há pouco. Obrigada por trazer.”", 7000); return; }
  if (alvoCasa?.abre === "saidaDoTemplo") { sairDoTemplo(); return; }
  if (alvoCasa?.abre === "tecnico") { abrirBalcao(true); return; }
  if (alvoCasa?.abre === "saida") { sairDaTecnica(); return; }
  if (alvoCasa?.abre === "porta") { abrirEstacao(); return; }
  if (alvoCasa?.abre === "cama") { dormir(); return; }
  if (alvoCasa?.abre === "revelar" || alvoCasa?.abre === "mural") { abrirFotos(alvoCasa.abre, alvoCasa.foto); return; }
  if (alvoCasa?.abre) { abrirBancada(alvoCasa.abre); return; }
  const p = alvoCasa?.peca; if (!p || p === fichaDe) { fichaDe = null; painel.classList.remove("ver"); return; }
  const u = { nome: p.nome, ficha: p.tipo === "camera" ? p.id : undefined, lente: p.tipo === "lente" ? p.id : undefined };
  mostrarFicha(u); ultimaFicha = { userData: u }; fichaDe = p;
}
// Volta a andar em casa. O navegador só trava o mouse depois de um clique ou tecla; sem isso, fica o convite na tela.
function retomarCasa(porGesto = true) {
  if (controles.isLocked || arrasto) { mira.style.display = "block"; return; }
  convidarNaCasa();
  if (porGesto) travarMouse();
}
function convidarNaCasa() { mira.style.display = "none"; dica._h = null; dica.textContent = casa?.passeio || casa?.templo ? "Clique para andar" : casa?.tecnica ? "Clique para andar pela oficina" : "Clique para andar pela casa"; dica.classList.add("ver"); }
const abrirBancada = (aba) => abrirTelaEmCasa(bancada, aba), abrirFotos = (aba, foto) => abrirTelaEmCasa(telaFotos, aba, foto);
function abrirTelaEmCasa(tela, ...como) {
  for (const k in teclas) teclas[k] = false;
  painel.classList.remove("ver"); fichaDe = null; tela.abrir(...como); // antes de soltar o mouse: o "unlock" confere se ela está aberta
  mira.style.display = "none"; dica.classList.remove("ver");
  if (controles.isLocked) controles.unlock();
}
function voltarDaCasa() {
  if (!casa) return;
  conversa.fechar(); casa.descartar?.();
  casa.cena.traverse(o => { o.geometry?.dispose?.(); o.shadow?.dispose?.(); const m = o.material; if (m && !o.userData.glb) { m.map?.dispose?.(); m.emissiveMap?.dispose?.(); m.dispose?.(); } });
  if (SAVE.acordou) { delete SAVE.acordou; salvar(SAVE); }
  casa = null; casaHud.classList.remove("ver"); painel.classList.remove("ver"); dica.classList.remove("ver");
  controles.object = camera; controles.pointerSpeed = sensibilidade(); dica._h = null; agachado = false; altura = OLHO; fichaDe = null;
  if (!arrasto && !controles.isLocked) { entrada.style.display = "flex"; } else mira.style.display = "block";
  miraForcada = true;
}
conquistas(); // quem já tinha compras de antes ganha as conquistas na primeira visita
atualizarBolso();
// filmes que ficaram prontos no laboratório do bairro durante a noite
const DO_LABORATORIO = await buscarNoLaboratorio(SAVE).catch(() => []); if (DO_LABORATORIO.length) { salvar(SAVE); conquistas(); }
const chegada = [
  DO_LABORATORIO.length && `O laboratório entregou ${DO_LABORATORIO.length === 1 ? "o seu filme" : `${DO_LABORATORIO.length} filmes`}: aperte R em casa para ver as fotos.`,
  PRONTAS.length && `A oficina entregou: ${PRONTAS.map(c => c.nome).join(", ")}.`,
  noticiasOnline(ONLINE),
  PEDIDOS_NOVOS.length && `Pedido novo na internet: ${PEDIDOS_NOVOS.map(textoDoPedido).join("; ")}. Aperte O para ver.`,
  SAVE.acordou && preceValendo(SAVE) && `O seu pedido: ${efeitoDe(SAVE.prece)}. ${prazoDe(SAVE)}`,
  SAVE.acordou && CHOVE && (eventosDe(SAVE.dia).length ? "Hoje chove: é a estação das chuvas." : "Hoje chove em Tóquio: bom dia para fotografar os reflexos."),
  AJUDA && `Você estava sem dinheiro: o dono te adiantou ${ieneFmt(AJUDA)}.`,
].filter(Boolean).join(" ");
const _qa = new THREE.Quaternion(), EIXO_Y = new THREE.Vector3(0, 1, 0), EIXO_X = new THREE.Vector3(1, 0, 0), EIXO_Z = new THREE.Vector3(0, 0, 1);
function girarNaMao(dx, dy) {
  const m = segurando.p.userData.miolo;
  m.quaternion.premultiply(_qa.setFromAxisAngle(EIXO_Y, dx * .008)).premultiply(_qa.setFromAxisAngle(EIXO_X, dy * .008));
}
addEventListener("wheel", e => {
  if (guia.aberto() || ajustes.aberto()) return;
  if (conversa.aberta()) { conversa.roda(e.deltaY); return; }
  if (casa) { if (!telaEmCasa()) casa.roda(e.deltaY || e.deltaX, e.shiftKey); return; }
  if (conversa.aberta()) { conversa.roda(e.deltaY); return; }
  if (!segurando) return;
  const t = segurando.p.userData.tamanho;
  distMao = Math.max(t * 1.4, Math.min(t * 4.5, distMao + e.deltaY * .0004));
  segurando.p.position.z = -distMao;
}, { passive: true });

// ---------- andar em primeira pessoa ----------
let arrasto = false, arrastando = false, moveu = 0;
const controles = new PointerLockControls(camera, document.body);
const entrada = document.getElementById("entrada"), mira = document.getElementById("mira");
// Se o navegador recusar travar o mouse (por exemplo dentro de uma prévia), o jogo passa a olhar arrastando o mouse.
let soltouEm = -1e4;
function modoArrasto() {
  // logo depois do Esc o navegador recusa travar o mouse por um instante: basta clicar de novo
  if (arrasto || performance.now() - soltouEm < 1600) return;
  arrasto = true; entrada.style.display = "none"; mira.style.display = casa && (telaEmCasa() || balcaoAberto()) ? "none" : "block"; dica.classList.remove("ver");
  avisar("Segure o botão do mouse e arraste para olhar. WASD para andar. Clique numa câmera para pegar.", 6000);
}
// Modo livre: sem relógio, para passear e testar à vontade. Vale na hora e fica no save.
const botaoLivre = document.getElementById("modo-livre");
const rotuloLivre = () => { botaoLivre.textContent = SAVE.livre ? "Modo livre: ligado (sem relógio)" : "Modo livre: desligado"; };
botaoLivre.addEventListener("click", e => { e.stopPropagation(); SAVE.livre = !SAVE.livre; salvar(SAVE); rotuloLivre(); atualizarBolso(); });
rotuloLivre();
function travarMouse() {
  try { const p = document.body.requestPointerLock?.(); p?.catch?.(modoArrasto); if (!document.body.requestPointerLock) modoArrasto(); }
  catch { modoArrasto(); }
}
entrada.addEventListener("click", travarMouse);
document.addEventListener("pointerlockerror", modoArrasto);
controles.addEventListener("lock", () => { arrasto = false; dica.classList.remove("ver"); if (!segurando) painel.classList.remove("ver"); entrada.style.display = "none"; mira.style.display = "block"; });
// (no "unlock", controles.isLocked ainda é true)
controles.addEventListener("unlock", () => { conversa.fechar(); soltouEm = performance.now(); const u = segurando?.p.userData; devolver(); if (u) { ultimaFicha = { userData: u }; mostrarFicha(u); } if (!arrasto && !albumAberto() && !balcaoAberto() && !casa && !passeios.aberto()) { entrada.style.display = "flex"; mira.style.display = "none"; dica.classList.remove("ver"); } if (casa && !arrasto && !telaEmCasa() && !balcaoAberto() && !guia.aberto() && !ajustes.aberto()) convidarNaCasa(); if (albumAberto()) { entrada.style.display = "none"; dica.classList.remove("ver"); } });
const olhar = new THREE.Euler(0, 0, 0, "YXZ");
renderer.domElement.addEventListener("pointerdown", () => { moveu = 0; if (arrasto) arrastando = true; });
// clique: com o mouse travado, pega ou devolve; no modo arrastar, só conta se o mouse quase não andou
// (com o mouse travado, o navegador entrega o clique ao body, não ao canvas)
addEventListener("pointerup", (e) => {
  if (passando || (e.target !== renderer.domElement && !controles.isLocked)) return;
  if (passeios.aberto()) return;
  if (casa) {
    if (telaEmCasa() || balcaoAberto() || guia.aberto() || ajustes.aberto()) return;
    if (conversa.aberta()) { if (controles.isLocked || moveu < 6) conversa.avancar(); return; }
    if (casa.passeio && (controles.isLocked || arrasto)) { if (e.button === 2) casa.direito(); else if (casa.templo && !casa.erguida && casa.noClique(casa.mirar())) { if (controles.isLocked || moveu < 6) acaoNaCasa(); } else if (controles.isLocked || moveu < 6) casa.clicar(); return; }
    if (!controles.isLocked && !arrasto) travarMouse(); else if (controles.isLocked || moveu < 6) acaoNaCasa();
    return;
  }
  if ((controles.isLocked || (arrasto && moveu < 6))) acao(); });
addEventListener("pointerup", () => { arrastando = false; });
addEventListener("contextmenu", e => { if (casa?.passeio && e.target === renderer.domElement) e.preventDefault(); });
addEventListener("pointermove", (e) => {
  if (segurando && inspecao) return;
  if (segurando && (controles.isLocked || arrastando)) { girarNaMao(e.movementX, e.movementY); moveu += Math.abs(e.movementX) + Math.abs(e.movementY); return; }
  if (!arrasto || !arrastando || conversa.aberta()) return;
  moveu += Math.abs(e.movementX) + Math.abs(e.movementY);
  const cam = casa ? casa.camera : camera;
  olhar.setFromQuaternion(cam.quaternion);
  const sens = .004 * sensibilidade() * (casa?.sensibilidade?.() || 1);
  olhar.y -= e.movementX * sens; olhar.x = Math.max(-1.4, Math.min(1.4, olhar.x - e.movementY * sens));
  cam.quaternion.setFromEuler(olhar);
});

const teclas = {};
addEventListener("keydown", e => {
  if (passando || carga.cobre()) { if (e.code === "Tab") e.preventDefault(); return; }
  if (ajustes.aberto()) { ajustes.tecla(e); return; }
  if (!conversa.aberta() && !guia.aberto() && !balcaoAberto() && !telaEmCasa() && tutorial.tecla(e)) return;
  if (passeios.aberto()) { passeios.teclaDoPainel(e); return; }
  if (oracao.aberta()) { oracao.tecla(e); return; }
  if (omikuji.aberta()) { omikuji.tecla(e); return; }
  if (guia.aberto()) { if (!e.repeat || e.code.startsWith("Arrow")) guia.tecla(e); else if (e.code === "Tab") e.preventDefault(); return; }
  if (conversa.aberta()) { if (e.code !== "KeyG") { if (!e.repeat) conversa.tecla(e); else if (e.code === "Tab") e.preventDefault(); return; } conversa.fechar(); }
  if (bancada.aberta() && (bancada.trabalhando() || e.code !== "KeyG")) { bancada.tecla(e); return; }
  if (telaFotos.aberta() && (telaFotos.trabalhando() || e.code !== "KeyG")) { telaFotos.tecla(e); return; }
  if (e.code === "KeyG" && !e.repeat && !e.ctrlKey && !e.metaKey) { abrirGuia(); return; }
  if (e.code === "KeyK" && !e.repeat && !e.ctrlKey && !e.metaKey && !telaEmCasa()) { abrirAjustes(); return; }
  if (balcaoAberto()) { if (e.code === "KeyV" || e.code === "Escape") fecharBalcao(); return; }
  teclas[e.code] = true;
  if (e.repeat) return;
  if (casa?.passeio) {
    if (e.code === "Tab") e.preventDefault(); if (e.ctrlKey || e.metaKey) return;
    if (e.code === "KeyH") { if (casa.expondo) return; if (casa.erguida) casa.erguer(false); else if (casa.templo) sairDoTemplo(); else voltarDoPasseio(); return; }
    if (casa.templo && e.code === "KeyE") { if ((controles.isLocked || arrasto) && !casa.erguida) acaoNaCasa(); return; }
    if (e.code === "KeyC") { if (casa.expondo) return; casa.mostrarBolsa(); passeios.abrir(() => retomarCasa()); mira.style.display = "none"; dica.classList.remove("ver"); if (controles.isLocked) controles.unlock(); return; }
    if (e.code === "KeyX") agachado = !agachado; if (e.code === "KeyP") alternarMedidor();
    if (controles.isLocked || arrasto) casa.tecla(e); return;
  }
  if (casa?.tecnica) {
    if (e.code === "KeyE" && (controles.isLocked || arrasto)) acaoNaCasa();
    if (e.code === "KeyV") abrirBalcao(true);
    if (e.code === "KeyH") avisar("Saia para a rua primeiro: a porta fica atrás de você.", 3500);
    if (e.code === "KeyX" && !e.ctrlKey && !e.metaKey) agachado = !agachado;
    if (e.code === "Tab") e.preventDefault();
    if (e.code === "KeyP") alternarMedidor();
    return;
  }
  if (e.code === "KeyH") { casa ? viajarParaLoja() : viajarParaCasa(); return; }
  if (casa) { if (e.code === "KeyE" && (controles.isLocked || arrasto)) { acaoNaCasa(); return; } if (e.code === "KeyX" && !e.ctrlKey && !e.metaKey) agachado = !agachado; if (e.code === "KeyB") abrirBancada("bancada"); if (e.code === "KeyV") abrirBancada("online"); if (e.code === "KeyO") abrirBancada("pedidos"); if (e.code === "KeyR" && !e.ctrlKey && !e.metaKey) abrirFotos(); if (e.code === "KeyN") avisar("Para passar o dia, durma: clique na cama da sala.", 4000); if (e.code === "Escape") painel.classList.remove("ver"); if (e.code === "KeyP") alternarMedidor(); return; }
  if (e.code === "KeyE" && (controles.isLocked || arrasto)) { acao(); }
  if (e.code === "KeyR" && !e.ctrlKey && !e.metaKey && (controles.isLocked || arrasto)) remexer();
  if (e.code === "KeyF" && segurando) abrirNoSite();
  if (e.code === "KeyI" && segurando) avisar("Escolha um teste na ficha e aperte o número dele.");
  if (/^Digit[1-9]$/.test(e.code) && segurando) { const est = segurando.p.userData.est; if (est?.estado) testar(testesDe(est)[+e.code.slice(5) - 1]); return; }
  if (e.code === "KeyC" && segurando) porNaSacola();
  if (e.code === "KeyO") alternarCelular();
  if (e.code === "KeyB") pagar();
  if (e.code === "KeyV") abrirBalcao();
  if (segurando && /^Key[WASD]$/.test(e.code)) avisar(`Para andar com esta peça, aperte C: ela vai na sacola, sem pagar ainda.`, 5000);
  if (e.code === "KeyL") { albumAberto() ? fecharAlbum() : abrirAlbum(); return; }
  if (e.code === "Escape" && albumAberto()) fecharAlbum();
  if (e.code === "Tab") { e.preventDefault(); painelSacola.classList.toggle("ver"); atualizarBolso(); }
  if (/^Digit[1-9]$/.test(e.code) && painelSacola.classList.contains("ver")) tirarDaSacola(+e.code.slice(5) - 1);
  // X e não Ctrl: Ctrl + W fecharia a aba do navegador
  if (e.code === "KeyX" && !e.ctrlKey && !e.metaKey && !albumAberto() && (controles.isLocked || arrasto)) { agachado = !agachado; avisar(agachado ? "Agachado. X levanta." : "Em pé.", 1500); }
  if (e.code === "KeyT") trocarTexturas();
  if (e.code === "KeyP") alternarMedidor();
});
addEventListener("keyup", e => { teclas[e.code] = false; });
addEventListener("blur", () => { for (const k in teclas) teclas[k] = false; });

function livre(x, z) {
  if (z > -RAIO && sacola.length) { avisar("店員「お会計がまだです」 Pague ou devolva o que está na sacola antes de sair (Tab mostra a sacola).", 4000); return false; }
  if (z > RAIO) return escada.livre(x, z);
  if (z > -RAIO && !escada.livre(x, z)) return false;
  if (x < XE + RAIO || x > XD - RAIO || z < -FUNDO + RAIO) return false;
  for (const [a, b, c, d] of solidos) if (x > a - RAIO && x < b + RAIO && z > c - RAIO && z < d + RAIO) return false;
  if (fregueses.barra(x, z, camera.position.x, camera.position.z)) return false;
  return true;
}
const frente = new THREE.Vector3(), lado = new THREE.Vector3();
const piso = criarPiso(), chaoDeFora = (x, z) => escada.chao(z);
let passo = 0, agachado = false, altura = OLHO, antes = performance.now();
// Um passo a pé, na loja ou em casa. livreEm(x, z) diz onde dá para pisar.
function caminhar(cam, livreEm, dt, podeAndar = true) {
  if (podeAndar) {
    cam.getWorldDirection(frente); frente.y = 0; frente.normalize();
    lado.crossVectors(frente, cam.up);
    const f = (teclas.KeyW || teclas.ArrowUp ? 1 : 0) - (teclas.KeyS || teclas.ArrowDown ? 1 : 0);
    const l = (teclas.KeyD || teclas.ArrowRight ? 1 : 0) - (teclas.KeyA || teclas.ArrowLeft ? 1 : 0);
    if (f || l) {
      const vel = (casa?.ritmo || 1) * (agachado ? .7 : teclas.ShiftLeft || teclas.ShiftRight ? 2.2 : 1.2) * dt, n = Math.hypot(f, l);
      const dx = (frente.x * f + lado.x * l) / n * vel, dz = (frente.z * f + lado.z * l) / n * vel;
      const p = cam.position;
      if (livreEm(p.x + dx, p.z)) p.x += dx;      // um eixo de cada vez: desliza no móvel em vez de travar
      if (livreEm(p.x, p.z + dz)) p.z += dz;
      passo += vel * 7;
    }
  }
  altura += ((agachado ? OLHO_AGACHADO : OLHO) - altura) * Math.min(1, dt * 9);
  cam.position.y = altura + Math.sin(passo) * .01;
}
function frame() {
  const agora = performance.now(), dt = Math.min((agora - antes) / 1000, .05); antes = agora;
  ambiente.andar({ casa, camera, escada, chuva: CHOVE }); // a música e os sons do lugar
  if (carga.cobre()) { qMedidos = 0; inicioMedida = agora; return; } // atrás da tela de carregamento
  if (casa) {
    if ((controles.isLocked || arrasto) && !telaEmCasa() && !balcaoAberto() && !guia.aberto() && !ajustes.aberto()) { caminhar(casa.camera, casa.livre, dt, !casa.parado && !conversa.aberta()); casa.camera.position.y += piso(casa, casa.chao, casa.camera.position.x, casa.camera.position.z, dt); controles.pointerSpeed = sensibilidade(); if (casa.passeio) { controles.pointerSpeed *= casa.sensibilidade(); const d = casa.dica(); if (dica._h !== d) dica.innerHTML = dica._h = d; dica.classList.toggle("ver", !!d); if (casa.templo) { alvoCasa = casa.mirar(); mira.classList.toggle("alvo", !!alvoCasa); } } else mirarNaCasa(); }
    if (conversa.aberta()) { conversa.andar(dt); virarParaQuemFala(casa.camera, dt); }
    casa.andar(dt); tutorial.andar(casa.camera);
    casa.desenhar ? casa.desenhar(renderer) : renderer.render(casa.cena, casa.camera); ajustarResolucao(agora); return;
  }
  if (controles.isLocked || arrasto) { caminhar(camera, livre, dt, !segurando && !conversa.aberta()); camera.position.y += piso(camera, chaoDeFora, camera.position.x, camera.position.z, dt); } // lá fora, o chão sobe com a escada
  const j = quemJoga(); escada.andar(dt, camera.position, _olhando, fregueses.naPorta()); fregueses.andar(dt, j);
  andarInspecao(agora); andarFisica(dt, agora);
  conferirPerto();
  andarVendedor(dt);
  if ((controles.isLocked || arrasto) && !conversa.aberta()) atualizarMira();
  tutorial.andar(camera);
  lotes.atualizar(camera, renderer.shadowMap.needsUpdate, escada.vao);
  escada.desenhar(camera);
  ajustarResolucao(agora);
}
// mede ~1 s de quadros; abaixo de ~45/s baixa a resolução, acima de ~55/s sobe de novo
let qMedidos = 0, inicioMedida = performance.now();
function ajustarResolucao(agora) {
  if (document.hidden || !(controles.isLocked || arrasto || segurando)) { qMedidos = 0; inicioMedida = agora; return; }
  if (++qMedidos < 60 && (qMedidos < 12 || agora - inicioMedida < 1500)) return;
  const fps = qMedidos * 1000 / (agora - inicioMedida); qMedidos = 0; inicioMedida = agora;
  const [min, max] = limites(); qualidade.medir(fps, resAtual <= min);
  if (fps < 45 && resAtual > min) mudarResolucao(Math.max(min, resAtual - .15));
  else if (fps > 55 && resAtual < max) mudarResolucao(Math.min(max, resAtual + .1));
  if (medidor) medidor.textContent = `${qualidade.Q().nome}${qualidade.escolha() === "auto" ? " (automática)" : ""} · ${Math.round(fps)} quadros/s · resolução ${resAtual.toFixed(2)}× · ${(renderer.info.render.triangles / 1e6).toFixed(2)} mi triângulos`;
}
function mudarResolucao(nova) { if (nova === resAtual) return; resAtual = nova; renderer.setPixelRatio(resAtual); renderer.setSize(innerWidth, innerHeight); }
// P mostra/esconde o medidor de desempenho
let medidor = null;
function alternarMedidor() {
  if (medidor) { medidor.remove(); medidor = null; return; }
  medidor = document.createElement("div"); medidor.textContent = "medindo…";
  medidor.style.cssText = "position:fixed;top:8px;left:8px;z-index:9;font:12px system-ui;color:#fff;background:#0009;padding:4px 8px;border-radius:4px;pointer-events:none";
  document.body.append(medidor);
}
// No máximo 60 quadros/s, também em tela de 120 ou 144 Hz: os quadros a mais são pulados inteiros, sem conta nem desenho.
// Nas telas em que 60 cabe certinho (60, 120, 240 Hz) o compasso acompanha a tela, para não engasgar; nas outras, a média fica em 60.
const COMPASSO = 1000 / 60; let proximoQuadro = 0, ultimoQuadro = 0;
renderer.setAnimationLoop(ts => {
  if (ts < proximoQuadro - 3) return;
  proximoQuadro = Math.abs(ts - ultimoQuadro - COMPASSO) < 1 ? ts + COMPASSO : Math.max(proximoQuadro + COMPASSO, ts); ultimoQuadro = ts;
  frame();
});
// Fim da montagem: depois de dormir você acorda em casa; nos outros casos, na entrada da loja.
if (SAVE.acordou) irParaCasa({ acordou: true });
aquecer().finally(carga.fechar).then(() => { if (chegada) setTimeout(() => avisar(chegada, 5000 + chegada.length * 25), 600); });
addEventListener("resize", () => { casa?.redimensionar(); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

// Para testes: window.loja expõe a cena e as funções principais.
window.loja = { fisica, remexer, andarFisica, atualizarMira, mirando: () => mirando, noJunk: () => noJunk, segurando: () => segurando, luzLoja, ajustes, abrirAjustes, qualidade, atualizarBolso, fregueses, conversarCom, oracao, omikuji, abrirCorreio, viajarParaTemplo, sairDoTemplo, passeios, abrirEstacao, voltarDoPasseio, tutorial, frame, pecasAVenda, lotes, escada, vendedor, conversa, conversar, falas, guia, abrirGuia, abrirBalcao, fecharBalcao, bancada, abrirBancada, telaFotos, abrirFotos, dormir, aquecer, viajarParaTecnica, sairDaTecnica, troca, irParaCasa, voltarDaCasa, casa: () => casa, SAVE, sacola, porNaSacola, pagar, tirarDaSacola, THREE, cena, camera, renderer, colocarModelo, VAGAS, pegaveis, pegar, devolver, FICHAS, LENTES, ESTOQUE, ITENS, inst, malhasInst, ETIQUETAS, folhas: () => [...PAPELADA.folhas, ...SINAIS.folhas(), ...LIVROS.folhas], livre, pegavelDeItem, testar, testesDe };
