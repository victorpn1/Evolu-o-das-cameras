// O som de cada lugar: qual música toca, os fundos contínuos (cidade, água...), os sons soltos (sino, trem,
// pássaro...) e os passos de quem anda. Os arquivos saem de ferramentas/trilhas.py e ferramentas/ambientes.py.
//
// jogo.js só chama andar() a cada quadro; o lugar sai da posição do jogador. Os passeios avisam por evento:
//   dispatchEvent(new CustomEvent("som:lugar", { detail: { lugar, hora, tempo, evento, acontecimento, estacao, camera, sinal } })); lugar: null ao sair
//   dispatchEvent(new CustomEvent("som:efeito", { detail: { nome: "trem" | "cancela" | "fogo" | "correio" | "sino", ligado } }))
// sinal(): opcional, o aviso sonoro dos semáforos agora: { aberto, x, z, raio }. Ele só toca com o sinal aberto para os pedestres,
// por isso não entra em "soltos": quem manda é a luz (escada.sinal() na rua da loja).
// A música obedece ao botão da música; o resto, ao botão "Sons".
import { tocarMusica, musicaAtual } from "./musica.js";
import { audio } from "./sons.js";
import { ARES } from "./loja-uso.js";

const LACO = 20, INICIO = .1; // o fundo repete de .1 a 20.1 s: o arquivo tem sobra nas pontas para a emenda não aparecer
const LOJA = "kamera-mori";
const PISOS = ["madeira", "tatame", "pedra", "cascalho", "grama", "neve"]; // a ordem em passos.mp3
const FORCA = { madeira: .28, tatame: .3, pedra: .3, cascalho: .3, grama: .3, neve: .35 };

// soltos: [nomes, volume, espera mínima e máxima em segundos, corte em Hz (opcional: abafa)]
// Os carros soam em outra rua, atrás dos prédios: baixos e abafados, porque nem sempre há um passando na frente do jogador.
const CARRO_LONGE = 420;
// Aviso sonoro dos semáforos: o trecho que se repete cabe um número inteiro de chamados, para o ritmo não tropeçar na emenda.
const CUCO = { nome: "semaforo-1", vol: .32, laco: 4.5 }, PINTINHO = { nome: "semaforo-2", vol: .24, laco: 5.04 };
const LUGARES = {
  // no subsolo: o reator das lâmpadas, o ar-condicionado mais alto embaixo de cada um, e a rua e o trem, que chegam só pelo forro
  loja: { musica: LOJA, fundos: { loja: 1, ar: .6, cidade: [.09, 260] }, soltos: [[["trem"], .34, 40, 95, 230], [["carro-1", "carro-2"], .1, 25, 70, 200]], piso: "madeira",
    ouvir: (x, z) => ({ ar: .3 + .7 * Math.max(...ARES.map(([a, b]) => Math.exp(-((a - x) ** 2 + (b - z) ** 2) / 2.2))) }) },
  escada: { musica: LOJA, fundos: { cidade: .35 }, soltos: [], sinal: PINTINHO, piso: "pedra" }, // a música abafa conforme se sobe (andar)
  rua: { musica: "rua", fundos: { cidade: .4, multidao: .45 }, sinal: PINTINHO, soltos: [[["carro-1", "carro-2"], .13, 14, 34, CARRO_LONGE], [["trem"], .3, 45, 90]], piso: "pedra" },
  oficina: { musica: "oficina", vol: .85, fundos: { loja: .5 }, soltos: [[["ferramenta-1", "ferramenta-2", "ferramenta-3"], .25, 6, 18]], piso: "madeira" },
  casa: { musica: "casa", fundos: { cidade: .06 }, soltos: [[["sino-templo"], .1, 90, 200, 700]], piso: "tatame" },
  varanda: { musica: "casa", corte: 750, vol: .55, fundos: { cidade: .22, folhas: .25 }, soltos: [[["furin"], .35, 9, 26], [["sino-templo"], .3, 45, 110]], piso: "pedra" },
};
const PASSEIOS = {
  parque: { musica: "parque", fundos: { folhas: .7, passaros: .6, agua: .18 }, soltos: [], piso: "cascalho" },
  templo: { musica: "santuario", vol: .7, fundos: { folhas: .3, multidao: .4 }, soltos: [[["sino-templo"], .45, 40, 80]], piso: "pedra" },
  santuario: { musica: "santuario", fundos: { folhas: .8, passaros: .25 }, soltos: [[["sino-templo"], .5, 35, 70], [["bambu"], .4, 12, 28]], piso: "pedra" },
  shibuya: { musica: "shibuya", fundos: { cidade: .5, multidao: .9 }, sinal: CUCO, soltos: [[["carro-1", "carro-2"], .15, 12, 30, CARRO_LONGE], [["trem"], .3, 40, 80]], piso: "pedra" },
  rio: { musica: "rio", fundos: { agua: .6, cidade: .3 }, soltos: [[["trem"], .25, 40, 80]], piso: "pedra" },
  mar: { musica: "mar", fundos: { ondas: .8, vento: .2 }, soltos: [[["tonbi"], .4, 14, 34]], piso: "pedra" },
};
const GERAL = { musica: "parque", fundos: { folhas: .6 }, soltos: [], piso: "pedra" }; // passeio que este arquivo não conhece

// Chuva fora dos passeios. O fundo pode ser [volume, corte em Hz]: das paredes para dentro ela chega abafada.
const CHUVA = { loja: [.1, 380], escada: [.45, 2600], rua: .75, oficina: [.22, 700], casa: [.3, 750], varanda: .65 };
const comChuva = (nome) => ({ ...LUGARES[nome], fundos: { ...LUGARES[nome].fundos, chuva: CHUVA[nome] } });

// O lugar do passeio no dia: hora, tempo, estação (0 primavera a 3 inverno), evento e acontecimento mudam a receita.
export function receita({ lugar, hora, tempo, evento, acontecimento, estacao }) {
  const base = PASSEIOS[lugar] || GERAL, r = { ...base, fundos: { ...base.fundos }, soltos: [...base.soltos] }, f = r.fundos;
  const natureza = "folhas" in f, noite = hora === "noite", neve = tempo === "neve", chuva = tempo === "chuva";
  if (noite) {
    r.musica = lugar === "shibuya" ? "rua" : "noite"; delete f.passaros;
    r.soltos = r.soltos.filter(([n]) => n[0] !== "tonbi");
    if (lugar !== "shibuya" && !chuva && (estacao === 1 || estacao === 2)) f.grilos = .7;
  } else if (natureza && !chuva && !neve) {
    if (estacao === 1) f.cigarras = .55;
    if (estacao === 0) r.soltos.push([["uguisu"], .4, 9, 24]);
    if (estacao >= 2 && f.passaros) f.passaros *= .5;
  }
  if (chuva) { f.chuva = .7; delete f.passaros; r.soltos = r.soltos.filter(([n]) => n[0] !== "tonbi"); }
  if (neve) { for (const n in f) f[n] *= .5; f.vento = .5; delete f.passaros; r.piso = "neve"; }
  else if (estacao === 3 && natureza) f.vento = .3;
  if (evento === "tori") { r.musica = "festival"; f.multidao = 1; }
  if (evento === "anonovo") { f.multidao = .6; r.soltos.push([["sino-templo"], .6, 14, 24]); } // as badaladas do Ano-Novo
  if (evento === "fogos") { f.multidao = .7; r.vol = .5; }
  if (evento === "sakura" || evento === "momiji" || evento === "luzes") f.multidao = Math.max(f.multidao || 0, .25);
  if (acontecimento === "musico") { r.vol = .12; r.soltos.push([["violao"], .75, 28, 34]); }
  if (acontecimento === "noiva") { r.vol = .15; r.soltos.push([["gagaku"], .7, 26, 34]); }
  if (acontecimento === "tremantigo") r.soltos.push([["trem-antigo"], .7, 35, 60]);
  return r;
}

// ---------- tocar ----------
const pasta = (n) => new URL(`./sons/ambiente/${n}.mp3`, import.meta.url);
let saida = null; // tudo daqui passa por este volume, que zera com a aba escondida
const visivel = () => { const a = audio(); if (saida) saida.gain.setTargetAtTime(document.hidden ? 0 : 1, a.ctx.currentTime, .1); };
document.addEventListener("visibilitychange", visivel);
function mesa() {
  const a = audio(); if (!a) return null; // antes do primeiro clique não há som
  if (!saida) { saida = a.ctx.createGain(); saida.connect(a.saida); visivel(); }
  return a.ctx;
}
const guardados = new Map(); // sons curtos já decodificados
function abrir(nome, guardar = true) {
  if (guardados.has(nome)) return guardados.get(nome);
  const p = fetch(pasta(nome)).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b => audio().ctx.decodeAudioData(b))
    .catch(e => { console.warn("som não carregou:", nome, e); return null; });
  if (guardar) guardados.set(nome, p);
  return p;
}
// Um som solto. desde: começa depois desse tanto de segundos; lado: -1 a 1.
async function soltar(nome, vol = 1, { desde = 0, dura, lado = 0, tom = 1, corte = 0 } = {}) {
  if (!mesa() || document.hidden) return;
  const pedido = lugar, a = await abrir(nome), ctx = audio().ctx; if (!a || pedido !== lugar) return; // já saiu dali
  const f = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner();
  f.buffer = a; f.playbackRate.value = tom; g.gain.value = vol; p.pan.value = lado;
  let fonte = f; if (corte) { fonte = ctx.createBiquadFilter(); fonte.type = "lowpass"; fonte.frequency.value = corte; f.connect(fonte); }
  fonte.connect(g).connect(p).connect(saida); f.start(0, desde, dura);
  if (!dura) { const s = { f, g }; tocando.add(s); f.onended = () => tocando.delete(s); }
}
const tocando = new Set(); // sons soltos longos no ar: somem quando se muda de lugar

const fundos = new Map(); // nome: { ganho, fonte, vol }
function ajustarFundos(quais) {
  const ctx = mesa(); if (!ctx) return;
  for (const [nome, f] of fundos) if (!(nome in quais)) {
    fundos.delete(nome); f.ganho.gain.setTargetAtTime(0, ctx.currentTime, .5);
    setTimeout(() => { f.fim = true; f.fonte?.stop(); f.ganho.disconnect(); f.filtro.disconnect(); }, 2500);
  }
  for (const [nome, quanto] of Object.entries(quais)) {
    const [vol, corte] = Array.isArray(quanto) ? quanto : [quanto, 20000];
    let f = fundos.get(nome);
    if (!f) {
      f = { ganho: ctx.createGain(), filtro: ctx.createBiquadFilter(), fonte: null, vol: 0, corte, fim: false }; f.ganho.gain.value = 0; f.filtro.type = "lowpass"; f.filtro.frequency.value = corte; f.ganho.connect(f.filtro).connect(saida); fundos.set(nome, f);
      const novo = f;
      abrir(nome, false).then(a => { // 20 s decodificados ocupam uns 7 MB: não ficam guardados
        if (!a || novo.fim) return;
        novo.fonte = ctx.createBufferSource(); novo.fonte.buffer = a; novo.fonte.loop = true; novo.fonte.loopStart = INICIO; novo.fonte.loopEnd = INICIO + LACO;
        novo.fonte.connect(novo.ganho); novo.fonte.start(0, INICIO + Math.random() * LACO);
      });
    }
    if (f.corte !== corte) { f.corte = corte; f.filtro.frequency.setTargetAtTime(corte, ctx.currentTime, .3); }
    if (f.vol !== vol) { f.vol = vol; f.ganho.gain.setTargetAtTime(vol, ctx.currentTime, .5); }
  }
}

// O aviso dos semáforos: s é o que sinal() devolveu, r a gravação do lugar. Some com a distância e vem do lado de onde está a faixa.
let ouvido = 0; // quando se mediu pela última vez
// Lugar grande soa diferente em cada canto. ouvir(x, z), do lugar, devolve { nome: volume } dos fundos naquele ponto; soam, os sons que
// saem de um ponto: { nomes, x, z, alcance, vol, cada: [mínimo, máximo em segundos] }. Os dois são opcionais.
function porOndeSeAnda(cam) {
  const agora = performance.now() / 1000; if (agora - ouvido < .25) return; ouvido = agora; const { x, z } = cam.position, e = cam.matrixWorld.elements;
  const onde = passeio || atual; // a loja também tem o seu ouvir
  if (onde.ouvir) { const q = onde.ouvir(x, z), f = { ...atual.fundos }; for (const n in q) f[n] = Math.round(q[n] * (atual.fundos[n] && !Array.isArray(atual.fundos[n]) ? atual.fundos[n] : 1) * 40) / 40;
    const porta = lugar === "loja" ? Math.round(12 * Math.exp((portaAberta - agora) / 1.5)) / 12 : 0; if (porta) f.cidade = [f.cidade[0] + .4 * porta, f.cidade[1] + 2600 * porta];
    ajustarFundos({ ...f, ...extras }); }
  for (const s of onde.soam || []) { s.vez ??= agora + sorteio(...s.cada) * .5; if (agora < s.vez) continue; s.vez = agora + sorteio(...s.cada); const a = s.x - x, b = s.z - z, d = Math.hypot(a, b); if (d < s.alcance) soltar(s.nomes[Math.floor(Math.random() * s.nomes.length)], s.vol * (1 - d / s.alcance) ** 1.5 * sorteio(.7, 1), { lado: d < .5 ? 0 : (a * e[0] + b * e[2]) / d * .7, tom: sorteio(.94, 1.06) }); }
}
let aviso = null; // o que está tocando: { nome, f, g, p }
function avisarPedestres(r, s, cam, abafa = 1) {
  const nome = r && s?.aberto && cam && !document.hidden ? r.nome : null, ctx = audio().ctx;
  if (aviso && aviso.nome !== nome) { const { f, g } = aviso; g?.gain.setTargetAtTime(0, ctx.currentTime, .04); f?.stop(ctx.currentTime + .4); aviso = null; }
  if (!nome) return;
  if (!aviso) {
    const novo = aviso = { nome };
    abrir(nome).then(a => { if (!a || aviso !== novo) return; // fechou enquanto carregava
      const f = novo.f = ctx.createBufferSource(), g = novo.g = ctx.createGain(), p = novo.p = ctx.createStereoPanner();
      f.buffer = a; f.loop = true; f.loopStart = INICIO; f.loopEnd = INICIO + r.laco; g.gain.value = 0; f.connect(g).connect(p).connect(saida); f.start(0, INICIO); });
  }
  if (!aviso.g) return;
  const dx = s.x - cam.position.x, dz = s.z - cam.position.z, d = Math.hypot(dx, dz), longe = Math.max(0, d - s.raio) / 14, e = cam.matrixWorld.elements;
  aviso.g.gain.setTargetAtTime(r.vol * abafa / (1 + longe * longe), ctx.currentTime, .06);
  aviso.p.pan.setTargetAtTime(d > s.raio ? (dx * e[0] + dz * e[2]) / d * .6 : 0, ctx.currentTime, .1);
}

// ---------- em que lugar estou ----------
let portaAberta = -9, lugar = null, atual = null, passeio = null, extras = {}, esperas = [], comSom = false;
const sorteio = (a, b) => a + Math.random() * (b - a);
function entrar(nome, r) {
  const antes = lugar; lugar = nome; atual = r; extras = {};
  const ctx = audio()?.ctx;
  if (ctx) for (const s of tocando) { s.g.gain.setTargetAtTime(0, ctx.currentTime, .3); s.f.stop(ctx.currentTime + 1.5); }
  // o primeiro som solto vem cedo (o do dia, quase na chegada), para o lugar se apresentar
  esperas = r.soltos.map(([n, , a, b]) => performance.now() / 1000 + (["violao", "gagaku", "trem-antigo"].includes(n[0]) ? 2.5 : sorteio(a * .3, b * .6)));
  tocarMusica(r.musica, r.corte, r.vol);
  ajustarFundos(r.fundos);
  if ((antes === "loja" && nome === "escada") || (antes === "escada" && nome === "loja")) { soltar("porta", .4); if (nome === "loja") portaAberta = performance.now() / 1000; } // a rua entra junto e some quando a porta fecha
}
function ondeEstou(casa, camera, escada) {
  if (casa) return casa.tecnica ? "oficina" : casa.camera.position.x < -2.78 ? "varanda" : "casa";
  const z = camera.position.z; if (z < .1) return "loja";
  return escada.chao(z) < escada.chao(99) - .02 ? "escada" : "rua";
}
addEventListener("som:lugar", e => {
  passeio = e.detail?.lugar ? e.detail : null;
  if (passeio) entrar("passeio:" + passeio.lugar, receita(passeio)); else lugar = null; // andar() acha o lugar no próximo quadro
});
let taque = false; // o relógio da loja: um segundo tique, o outro taque
addEventListener("som:efeito", e => {
  const { nome, ligado } = e.detail || {};
  if (nome === "cancela") { extras = ligado ? { cancela: .35 } : {}; if (atual) ajustarFundos({ ...atual.fundos, ...extras }); }
  else if (nome === "trem") soltar("trem-perto", .8);
  else if (nome === "fogo") soltar(`fogo-${1 + Math.floor(Math.random() * 3)}`, sorteio(.6, .9), { lado: sorteio(-.4, .4), tom: sorteio(.9, 1.1) });
  else if (nome === "correio") soltar("correio", .7);
  else if (nome === "tique") soltar("tique", e.detail.vol, { desde: (taque = !taque) ? 0 : .5, dura: .3, lado: e.detail.lado });
  else if (nome === "acender") soltar("acender", .5);
  else if (nome === "sino") soltar("sino-templo", .6);
});

// ---------- passos ----------
let px = 0, pz = 0, quem = null, andado = 0, pe = 0;
function passos(cam) {
  const { x, z } = cam.position, d = Math.hypot(x - px, z - pz); px = x; pz = z;
  if (cam !== quem || d > .6) { quem = cam; andado = 0; return; } // mudou de ambiente
  if (d < .0004) { andado = Math.min(andado, .35); return; }
  if ((andado += d) < .72) return;
  andado = 0; pe = (pe + 1 + (Math.random() < .3 ? 2 : 0)) % 4; // esquerdo e direito, sem repetir sempre a mesma dupla
  const i = Math.max(0, PISOS.indexOf(atual.piso));
  soltar("passos", (FORCA[atual.piso] ?? .3) * sorteio(.75, 1), { desde: (i * 4 + pe) * .5 + .04, dura: .46, lado: pe % 2 ? .12 : -.12, tom: sorteio(.94, 1.06) });
}

// Chamado a cada quadro. casa: o ambiente fora da loja (apartamento ou oficina), ou null.
// chuva: chove hoje.
export function andar({ casa, camera, escada, chuva = false }) {
  const onde = passeio ? lugar : ondeEstou(casa, camera, escada);
  if (onde !== lugar) entrar(onde, chuva ? comChuva(onde) : LUGARES[onde]);
  if (onde === "escada") { // cada degrau põe mais parede entre você e a música da loja
    const sobe = Math.round(escada.chao(camera.position.z) / escada.chao(99) * 12) / 12;
    tocarMusica(LOJA, Math.round(5000 * .1 ** sobe), 1 - .55 * sobe);
  }
  if (!comSom && mesa()) { comSom = true; ajustarFundos({ ...atual.fundos, ...extras }); } // o primeiro clique liberou o som
  if (!comSom) return;
  const agora = performance.now() / 1000;
  atual.soltos.forEach(([nomes, vol, a, b, corte], i) => {
    if (agora < esperas[i]) return;
    esperas[i] = agora + sorteio(a, b);
    soltar(nomes[Math.floor(Math.random() * nomes.length)], vol * sorteio(.75, 1), { lado: sorteio(-.6, .6), corte });
  });
  const cam = passeio ? passeio.camera : casa ? casa.camera : camera;
  if (cam) passos(cam);
  if (cam && (passeio?.ouvir || passeio?.soam || atual.ouvir)) porOndeSeAnda(cam);
  avisarPedestres(atual.sinal, passeio ? passeio.sinal?.() : escada.sinal(), cam, onde === "escada" ? (escada.chao(camera.position.z) / escada.chao(99)) ** 2 : 1);
}

// Para testes: window.sonsDoLugar diz o que está tocando.
window.sonsDoLugar = { receita, estado: () => ({ lugar, musica: musicaAtual(), fundos: [...fundos].map(([n, f]) => [n, f.vol, !!f.fonte]), soltos: tocando.size, aviso: aviso?.g ? { nome: aviso.nome, vol: aviso.g.gain.value, lado: aviso.p.pan.value } : null }) };
