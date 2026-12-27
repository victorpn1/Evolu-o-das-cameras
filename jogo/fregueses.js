// Os outros fregueses da loja: descem a escada, olham as prateleiras sem pressa, pagam ou não, e vão embora.
//
// Cada um tem um roteiro simples: entrar, ver algumas peças de verdade do estoque, passar no caixa, sair. Os caminhos são
// calculados na planta da loja (sem atravessar móvel), e quem está no corredor abre espaço para você passar.
// Eles não levam nada do estoque nem mexem em preço: o que está à venda continua sendo só seu.
import * as THREE from "three";
import { gente } from "./gente.js";
import { lerDegraus, NA_ESCADA } from "./degraus.js";
import { NOMES } from "./papo.js";
import { ondeFica } from "./conversa.js";

const PASSO = .1, FOLGA = .2, VEL = .85, QUEM = ["fotografo", "senhor", "moca", "terno", "jovem", "senhora", "barba", "casaco", "fones", "turista", "victor", "tuanny"], GOSTO = { fotografo: "câmera de médio formato", senhor: "câmera do ano em que me casei", moca: "compacta de filme", terno: "telemétrica que caiba na pasta", jovem: "SLR barata para começar", senhora: "câmera igual à que eu tinha na escola", barba: "SLR toda mecânica", casaco: "compacta bonita, de presente", fones: "câmera que caiba no bolso do moletom", turista: "lembrança que ainda funcione", victor: "outra A-1, para ter de reserva" };
const rnd = (a, b) => a + Math.random() * (b - a), um = (l) => l[Math.random() * l.length | 0];

// piso: { x0, x1, z0, z1, livre(x, z, folga) } da loja; porta: { x, fora: z onde somem, na escada }; caixa: { x, z } diante do balcão
// pecas(): o que está à venda, com o lugar; podeVir(): se a loja recebe gente agora; ocupado(): se o Mori-san está com você
export function criarFregueses({ cena, fora, chao, piso, porta, caixa, canto, vendedor, pecas, podeVir, aceita = () => true, ocupado, alta, aoPagar, embora }) { // canto: onde a Tuanny espera pelo Victor; chao(z, x): a altura do lado de fora; embora: por onde se vai quando você está lá fora e vê quem sai
  const NX = Math.round((piso.x1 - piso.x0) / PASSO) + 1, NZ = Math.round((piso.z1 - piso.z0) / PASSO) + 1, planta = new Uint8Array(NX * NZ);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) planta[j * NX + i] = piso.livre(piso.x0 + i * PASSO, piso.z0 + j * PASSO, FOLGA) ? 1 : 0;
  const cel = (x, z) => [Math.round((x - piso.x0) / PASSO), Math.round((z - piso.z0) / PASSO)], livre = (i, j) => i >= 0 && j >= 0 && i < NX && j < NZ && planta[j * NX + i];
  const reta = (a, b, evita) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .05); for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n; if (!livre(...cel(x, z)) || evita.some(e => Math.hypot(e[0] - x, e[1] - z) < e[2])) return false; } return true; };
  // o caminho mais curto pela planta, desviando dos círculos de evita: [[x, z, raio]]. null se não há
  function rota(de, para, evita = []) {
    evita = evita.map(([x, z, r]) => [x, z, Math.min(r, Math.hypot(x - de[0], z - de[1]) - .12)]); // quem já está encostado em alguém precisa poder sair
    const [i0, j0] = cel(...de), [i1, j1] = cel(...para); if (!livre(i1, j1)) return null; const veio = new Int32Array(NX * NZ).fill(-1), fila = [j0 * NX + i0], fim = j1 * NX + i1; veio[fila[0]] = fila[0];
    for (let q = 0; q < fila.length && veio[fim] < 0; q++) { const c = fila[q], i = c % NX, j = c / NX | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const I = i + a, J = j + b, k = J * NX + I; if (!livre(I, J) || veio[k] >= 0 || evita.some(e => Math.hypot(piso.x0 + I * PASSO - e[0], piso.z0 + J * PASSO - e[1]) < e[2])) continue; veio[k] = c; fila.push(k); } }
    if (veio[fim] < 0) return null; const l = [para]; for (let c = fim; c !== veio[c]; c = veio[c]) l.push([piso.x0 + (c % NX) * PASSO, piso.z0 + (c / NX | 0) * PASSO]); l.push(de); l.reverse();
    const curto = [l[0]]; let a = 0; while (a < l.length - 1) { let b = l.length - 1; while (b > a + 1 && !reta(l[a], l[b], evita)) b--; curto.push(l[b]); a = b; } return curto.slice(1);
  }
  const F = QUEM.map((tipo, i) => ({ i, tipo, estado: "fora", x: porta.x, z: porta.fora, giro: Math.PI, d: 0, anda: 0, cam: [], ate: 0, contato: 0, parou: 0, tentou: 0 }));
  const lado = (dentro) => ({ n: F.length, parado: true, tipo: (i) => F[i].tipo, pose: (t, i) => { const f = F[i]; return { x: f.x, z: f.z, giro: f.giro, d: f.d, anda: f.anda, esc: f.estado !== "fora" && (f.z < 0) === dentro ? 1 : .0001 }; } });
  // a loja e a escada são duas cenas: o mesmo freguês existe nas duas, e só aparece naquela em que está
  const naRua = (x, z) => z > 0 ? chao(z, x) : 0, dentro = gente(cena, [lado(true)], { semente: 77, sombra: false }), naEscada = gente(fora, [lado(false)], { chao: naRua, semente: 77, sombra: false }); for (const p of [...dentro.todos, ...naEscada.todos]) p.fixo = true;
  // as sombras da loja são paradas: cada um leva a sua mancha escura nos pés
  const c = document.createElement("canvas"); c.width = c.height = 64; { const g = c.getContext("2d"), d = g.createRadialGradient(32, 32, 4, 32, 32, 32); d.addColorStop(0, "rgba(0,0,0,.55)"); d.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = d; g.fillRect(0, 0, 64, 64); }
  const pes = new THREE.InstancedMesh(new THREE.PlaneGeometry(.75, .75).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }), F.length); pes.frustumCulled = false; cena.add(pes);

  let tempo = 0, proximo = rnd(10, 25); const jog = { x: 0, z: 0 }, M = new THREE.Matrix4(), pessoaDe = (f) => dentro.todos.find(p => p.i === f.i);
  const naLoja = () => F.filter(f => f.estado !== "fora"), outros = (f) => naLoja().filter(o => o !== f && o.z < 0).map(o => [o.x, o.z, .42]), voce = (r) => jog.z < .3 ? [[jog.x, jog.z, r]] : [];
  const ir = (f, para, evita = outros(f)) => { const l = f.z > 0 ? [[porta.x, .35], ...rota([porta.x, piso.z1], para, evita) || [para]] : rota([f.x, f.z], para, evita); if (!l) return false; f.cam = l; return true; };
  // um lugar de onde dá para ver uma peça: o chão livre mais perto dela
  function escolher(f, longeDeVoce = 1) {
    const l = pecas(); for (let k = 0; k < 14 && l.length; k++) {
      const p = um(l); let m = null, melhor = 1; for (let a = 0; a < 16; a++) for (const r of [.4, .5, .6, .75]) { if (r >= melhor) continue; const x = p.x + Math.cos(a * Math.PI / 8) * r, z = p.z + Math.sin(a * Math.PI / 8) * r; if (z < piso.z1 - .5 && livre(...cel(x, z))) { melhor = r; m = [x, z]; } }
      if (!m || Math.hypot(m[0] - jog.x, m[1] - jog.z) < longeDeVoce || naLoja().some(o => o !== f && Math.hypot(m[0] - (o.cam.at(-1)?.[0] ?? o.x), m[1] - (o.cam.at(-1)?.[1] ?? o.z)) < .8)) continue;
      if (ir(f, m, [...outros(f), ...voce(.5)])) { f.peca = p; f.estado = "vendo"; f.ate = 0; return true; }
    }
    return false;
  }
  function sair(f) { if (!ir(f, [porta.x, piso.z1])) return false; f.cam.push([porta.x, .35], [porta.x, porta.fora]); f.estado = "saindo"; f.peca = null; return true; }
  function pensar(f, dt) { // chegou aonde ia
    const p = pessoaDe(f), quer = (g) => dentro.gesto(p, g, tempo);
    if (f.estado === "saindo" && jog.z > -.5) { f.estado = "indo"; f.cam = embora.map(c => [...c]); return; } // com você olhando, segue até sumir na escada do metrô
    if (f.estado === "saindo" || f.estado === "indo") { f.estado = "fora"; proximo = Math.max(proximo, tempo + rnd(20, 50)); return; }
    if (f.tipo === "tuanny") { // não compra nada: espera pelo Victor perto da porta, e sai quando ele sai
      const v = F.find(o => o.tipo === "victor"), c = (tempo + 7) % 24;
      if (f.estado === "entrando") { if (ir(f, [canto.x, canto.z])) f.estado = "esperando"; else f.espera = tempo + 2; return; }
      if (!["entrando", "vendo", "caixa"].includes(v.estado)) { quer("nada"); if (!sair(f)) f.espera = tempo + 2; return; }
      quer(c < 11 ? "celular" : "nada"); f.alvo = c < 11 || v.z > 0 ? -2.2 : Math.atan2(v.x - f.x, v.z - f.z); return;
    }
    if (f.estado === "entrando") { f.vistas = 0; f.quantas = 2 + Math.random() * 4 | 0; if (!escolher(f)) f.espera = tempo + 2; return; }
    if (f.estado === "vendo") {
      if (!f.ate) { f.ate = tempo + rnd(7, 16); f.tentou = 0; f.modo = f.peca.y < .75 ? "olhaBaixo" : um(["pensa", "nada", "pensa", "celular"]); }
      f.alvo = Math.atan2(f.peca.x - f.x, f.peca.z - f.z); quer(f.modo); if (tempo < f.ate) return; quer("nada"); f.vistas++;
      if (f.vistas >= f.quantas) { if (Math.random() < .6 && !naLoja().some(o => o.estado === "caixa") && ir(f, [caixa.x, caixa.z], [...outros(f), ...voce(.5)])) { f.estado = "caixa"; f.ate = 0; } else sair(f) || (f.ate = tempo + 3); } else if (!escolher(f)) f.ate = tempo + 3;
      return;
    }
    if (f.estado === "caixa") { // espera a vez se você está conversando
      f.alvo = Math.atan2(vendedor.rosto.x - f.x, vendedor.rosto.z - f.z); if (ocupado()) { f.ate = 0; quer("nada"); return; }
      if (!f.ate) { f.ate = tempo + 6; f.pagou = false; vendedor.olhar(f.x, 1.5, f.z, 6); } quer(tempo < f.ate - 2 ? "fala" : "reverencia");
      if (!f.pagou && tempo > f.ate - 2) { f.pagou = true; vendedor.gesto("aceno"); aoPagar(f); } if (tempo > f.ate) { quer("nada"); sair(f) || (f.ate = tempo + 2); }
    }
  }
  function entrar(f, atraso = 0) { f.volta = tempo + 600; f.nova = true; Object.assign(f, { x: porta.x, z: porta.fora, giro: Math.PI, estado: "entrando", peca: null, ate: 0, espera: tempo + atraso }); f.cam = [[porta.x, .35], [porta.x, piso.z1], [porta.x, piso.z1 - .35]].filter(([x, z]) => z > 0 || livre(...cel(x, z))); }
  function andar(dt, j) {
    if (dt <= 0) return; tempo += dt; jog.x = j.x; jog.z = j.z;
    if (tempo > proximo && podeVir() && naLoja().filter(f => f.tipo !== "tuanny").length < 2 && Math.hypot(j.x - porta.x, j.z - porta.fora) > 3.5 && !(j.z > -.6 && j.z < porta.fora)) { // ninguém aparece do nada na sua frente
      const f = (victor => victor && Math.random() < .5 ? victor : um(F.filter(f => f.estado === "fora" && f.tipo !== "victor" && f.tipo !== "tuanny")))(aceita("victor") && F.at(-1).estado === "fora" && F.find(f => f.tipo === "victor" && f.estado === "fora" && tempo > (f.volta ?? 0))); entrar(f); if (f.tipo === "victor") entrar(F.at(-1), 1.8); proximo = tempo + rnd(30, 70); if (!ocupado()) vendedor.olhar(porta.x, 1.5, 0, 4);
    }
    for (const f of naLoja()) {
      const p = pessoaDe(f), q = naEscada.todos.find(q => q.i === f.i), dj = Math.hypot(f.x - j.x, f.z - j.z), antes = f.d; f.anda = 0;
      if (f.nova) { f.nova = false; dentro.trocar(p); for (const k of ["cor", "calca", "cabelo", "pele", "estampa", "acento", "largo"]) q[k] = p[k]; } // volta com outra roupa
      q.conversa = p.conversa; q.falando = p.falando; naEscada.gesto(q, p.gesto, tempo); // na escada quem aparece é a cópia: ela faz o mesmo
      if (p.conversa) { dentro.gesto(p, p.falando ? "fala" : "nada", tempo); f.ate = Math.max(f.ate, tempo + 3); continue; }
      if (f.espera > tempo) continue;
      if (f.cam.length) {
        dentro.gesto(p, "nada", tempo); const [x, z] = f.cam[0], dx = x - f.x, dz = z - f.z, l = Math.hypot(dx, dz), sobe = f.z > 0 && lerDegraus(naRua, f.x, f.z, Math.sin(f.giro), Math.cos(f.giro))?.w || 0, vel = VEL * (f.tipo.startsWith("senh") ? .75 : 1), v = (vel + (Math.min(vel, NA_ESCADA) - vel) * sobe) * dt; // na escada, um degrau por passo
        f.alvo = l > .02 ? Math.atan2(dx, dz) : f.alvo;
        const perto = [...(j.z < .3 || f.z > 0 ? [[j.x, j.z, .62]] : []), ...outros(f)].some(([a, b, r]) => { const d = Math.hypot(a - f.x, b - f.z); return d < r && (a - f.x) * dx + (b - f.z) * dz > 0; });
        if (perto && !(f.passa > tempo)) { // alguém no caminho: espera, depois procura outra volta, e no fim pede licença
          f.parou += dt; if (f.parou > 1.2) { f.parou = 0; const fim = f.cam.at(-1), volta = f.z < 0 && f.estado !== "saindo" && f.estado !== "entrando" && rota([f.x, f.z], fim, [...outros(f), ...voce(.55)]); if (++f.tentou > 3) { f.passa = tempo + 2.5; f.tentou = 0; } else if (volta) f.cam = volta; else if (f.estado === "vendo") escolher(f); }
        } else {
          f.parou = 0; const g = f.alvo - f.giro, falta = Math.abs(Math.atan2(Math.sin(g), Math.cos(g))); if (falta < 1.2) { f.anda = 1; f.d += Math.min(l, v); if (l <= v) { f.x = x; f.z = z; f.cam.shift(); } else { f.x += dx / l * v; f.z += dz / l * v; } }
        }
      } else {
        pensar(f, dt);
        // você quer passar e ele está no meio: abre espaço
        f.contato = f.estado !== "caixa" && f.z < 0 && dj < .8 ? f.contato + dt : 0; if (f.contato > .7 && f.estado === "esperando") { f.contato = 0; f.passa = tempo + 2.5; } else if (f.contato > .7 && f.estado === "vendo") { f.contato = 0; if (escolher(f, 1.3)) dentro.gesto(p, "nada", tempo); else f.passa = tempo + 2.5; }
      }
      if (f.alvo !== undefined) { const g = f.alvo - f.giro; f.giro += Math.atan2(Math.sin(g), Math.cos(g)) * (1 - Math.exp(-dt * 7)); }
      if (f.d === antes) f.anda = 0;
    }
    for (const g of [dentro, naEscada]) { g.reagir(tempo, j); g.posicionar(tempo); }
    F.forEach((f, i) => pes.setMatrixAt(i, M.makeTranslation(f.x, f.estado !== "fora" && f.z < -.1 ? .012 : -9, f.z))); pes.instanceMatrix.needsUpdate = true;
  }
  // ---------- conversa ----------
  function falas(p) {
    const f = F[p.i], op = () => [["Achou alguma coisa?", achou], ["O que você procura?", procura], ["Tem alguma dica?", dica], ["Boas compras", null]], diz = (txt) => ({ txt, opcoes: op() });
    const nome = (e) => e.lente ? e.lente.nome : e.camera ? ((e.camera.n || "").startsWith(e.camera.b) ? e.camera.n : `${e.camera.b} ${e.camera.n}`) : "uma peça";
    const achou = () => diz(f.peca?.est ? `Estava namorando a ${nome(f.peca.est)}, ${ondeFica(f.peca)}. ${f.peca.est.preco}. Pode olhar também, eu ainda estou pensando.` : "Ainda não. Acabei de chegar.");
    const procura = () => diz(`Uma ${GOSTO[f.tipo]}. Mas sempre acabo saindo com outra coisa.`);
    const dica = () => { const a = alta(), l = [a && `Na internet está todo mundo atrás da ${a}. Se achar uma aqui, não solte.`, "Eu sempre testo antes de levar. Já comprei uma que era só peso de papel.", "O Tanaka-san, na rua, abre a câmera e conta tudo. Só que aí você já pagou.", "Junk é loteria, mas a etiqueta não sabe disso. Às vezes o defeito é só uma espuma velha.", "Se achar um defeito, mostre ao Mori-san antes de pagar. Ele resmunga, mas baixa."].filter(Boolean); f.dica = (f.dica ?? p.sorte * 5 | 0) + 1; return diz(l[f.dica % l.length]); };
    if (f.tipo === "victor") return { txt: um(["Opa! Me achou. Eu passo aqui sempre que o jogo deixa.", "Shh. Finja que eu sou só mais um freguês."]), opcoes: [["Quem é você?", () => diz("Victor. Este jogo é ideia minha. Começou com uma viagem ao Japão e horas demais dentro de loja como esta.")], ["Quem está com você?", () => diz("A Tuanny, minha namorada. Está ali perto da porta. Eu disse que eram só cinco minutos.")], ["Que câmera é essa?", () => diz("Uma Canon A-1. Comprei aqui no Japão, usada, e não saiu mais do meu pescoço.")], ...op()] };
    if (f.tipo === "tuanny") {
      const ela = () => [["Faz tempo que você espera?", () => ({ txt: um(["Ele disse cinco minutos. Isso já faz quarenta.", "Em loja de câmera o relógio dele anda diferente. Já me acostumei."]), opcoes: ela() })], ["Você está com o Victor?", () => ({ txt: "Estou. Tuanny, prazer! Ele olha as câmeras, eu olho as fotos que ele tirou de mim no caminho.", opcoes: ela() })], ["E você, não quer uma câmera?", () => ({ txt: um(["Para quê? Com ele por perto, eu estou sempre do outro lado da lente.", "Hoje não. Alguém precisa lembrar que a gente ainda vai jantar."]), opcoes: ela() })], ["Boa espera!", null]];
      return { txt: um(["Oi! Eu não estou comprando nada, só esperando o Victor.", "Oi! Pode passar, eu só estou esperando ele acabar de olhar."]), opcoes: ela() };
    }
    return diz(um(["Oi! Primeira vez aqui? Cuidado com os cotovelos.", "Opa, quer passar?", "Que lugar, não é? Eu entro para olhar cinco minutos e perco a tarde."]));
  }
  return { andar, falas, nome: (p) => NOMES[p.tipo], alcance: (j) => dentro.alcance(j, 1.7, (p) => F[p.i].estado !== "fora"), barra: (x, z, a, b) => z < 0 && F.some(f => f.estado !== "fora" && !(f.passa > tempo) && Math.hypot(f.x - x, f.z - z) < .36 && Math.hypot(f.x - x, f.z - z) < Math.hypot(f.x - a, f.z - b)), naPorta: () => F.some(f => f.estado !== "fora" && f.estado !== "indo" && Math.abs(f.z) < 1.1), F, rota };
}
