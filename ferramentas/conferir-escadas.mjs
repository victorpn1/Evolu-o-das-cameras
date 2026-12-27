// Confere o passo na escada (jogo/degraus.js), sem abrir o jogo: em escadas de vários tamanhos, subindo e descendo, o pé apoiado fica parado
// no degrau, nenhum pé entra na pedra, ninguém troca de pé no ar, e a vista de quem joga sobe sem tranco. Uso: node ferramentas/conferir-escadas.mjs
import { lerDegraus, pisar, criarPiso } from "../jogo/degraus.js";
const { abs, max, floor, min } = Math; let ruim = 0; const conta = (ok, txt) => { if (!ok) ruim++; console.log(`${ok ? "ok  " : "ERRO"} ${txt}`); };
const escada = (piso, esp, n, y0 = 0, patamar = 0) => (x, z) => { const i = (z) => max(0, min(n, floor(z / piso) + 1)); return y0 + esp * (i(z) + (patamar ? i(z - n * piso - patamar) : 0)); };
for (const [nome, piso, esp, n, y0, pat] of [["loja", .25, .19, 15, 0], ["metrô", .28, .165, 20, -3], ["templo", .34, .17, 18, 0], ["portão do santuário", .4, .15, 30, 0], ["lances com patamar", .36, .165, 45, 4.5, 3], ["longa", .3, .17, 350, 12.34]]) {
  const chao = escada(piso, esp, n, y0, pat), fim = (n * piso) * (pat ? 2 : 1) + (pat || 0) + 1;
  for (const dir of [1, -1]) {
    let desliza = 0, entra = 0, salto = 0, corpo = 0, antes = null; const passo = .005;
    for (let s = -1; s < fim; s += passo) {
      const z = dir > 0 ? s : fim - 1 - s, g = lerDegraus(chao, 0, z, 0, dir); if (!g || g.w < 1) { antes = null; continue; }
      const p = pisar(g), pes = [p.d, p.e].map(([f, h]) => [z + dir * f, h + p.y]);
      for (const [pz, py] of pes) entra = max(entra, chao(0, pz) - py);
      if (antes) { const d = pes.map((q, i) => Math.hypot(q[0] - antes.pes[i][0], q[1] - antes.pes[i][1])); desliza = max(desliza, min(...d)); salto = max(salto, ...d); corpo = max(corpo, abs(p.y - antes.y)); }
      antes = { pes, y: p.y };
    }
    conta(desliza < 1e-3 && entra < .03 && salto < .06 && corpo < passo, `${nome}, ${dir > 0 ? "subindo" : "descendo"}: pé apoiado anda ${(desliza * 1000).toFixed(2)} mm, pé entra ${(entra * 100).toFixed(1)} cm, maior salto de um pé ${(salto * 100).toFixed(1)} cm a cada ${passo * 1000} mm`);
  }
  // a vista: velocidade vertical a 60 quadros por segundo, andando a 2,1 m/s
  const piso_ = criarPiso(), q = {}; let y = 0, v = 0, tranco = 0, seco = 0, h = 0, atraso = 0; for (let z = -2, i = 0; z < fim + 2; z += 2.1 / 60, i++) { const Y = piso_(q, chao, 0, z, 1 / 60), H = chao(0, z); if (i > 1) { const V = (Y - y) * 60; tranco = max(tranco, abs(V - v)); v = V; seco = max(seco, abs(H - h) * 60); } y = Y; h = H; atraso = max(atraso, abs(Y - H)); }
  conta(tranco < .4 && atraso < .3, `${nome}, a vista: maior mudança de velocidade entre dois quadros ${tranco.toFixed(2)} m/s (sem suavizar, ${seco.toFixed(1)}); distância máxima até o degrau ${(atraso * 100).toFixed(0)} cm`);
}
process.exit(ruim ? 1 : 0);
