// Modelos 3D (.glb) das câmeras. A loja sorteia as câmeras do site (dados/cameras.json) a cada visita;
// toda câmera sorteada que tem uma linha aqui aparece com o modelo 3D no lugar do modelo provisório.
// As que têm modelo também vão para a prateleira "destaques do dono" (com a plaquinha vermelha).
//
// Para adicionar uma câmera: coloque o .glb em jogo/modelos/, avalie com CHECKLIST-MESHY.md,
// anote em modelos/CATALOGO.md e copie uma linha abaixo.
//
//   arquivo: caminho do .glb (dentro de jogo/)
//   ficha:   id da câmera em dados/cameras.json (é por ele que a loja acha o modelo)
//   tamanho: maior medida da câmera em metros (uma SLR com lente tem uns 0.15; uma compacta, uns 0.12)
//   giro:    quanto girar em graus, se ela aparecer de lado (opcional)
//   medidas: [largura, altura, fundo] em metros, já no tamanho acima (a loja reserva esse espaço; para ver os números,
//            rode ferramentas/conferir-atravessados.js com MEDIDAS=1)
//   distante: versão mais leve ainda, para mais de 2,2 m ou vista da rua (opcional, em modelos/distante/, ~3–20 mil triângulos)
//   longe:   versão mínima para a prateleira vista de longe (opcional, em modelos/longe/, ~15–35 mil triângulos)
//   perto:   versão comprimida que entra quando você chega a menos de ~1 m (modelos/perto/, ~100–300 mil)
//            a completa (arquivo) só carrega quando a câmera está na sua mão
//
//   fiel:    os materiais do arquivo já são os certos: não passa pela textura simplificada (modelo feito por código, ferramentas/om2/)
//
// Nome e preço vêm do sorteio do estoque (estoque.js), não daqui.

export const MODELOS = [
  { arquivo: "modelos/a1.glb", distante: "modelos/distante/a1.glb", longe: "modelos/longe/a1.glb", perto: "modelos/perto/a1.glb", tamanho: 0.15, medidas: [0.15, 0.091, 0.088], ficha: "a1" },
  { arquivo: "modelos/eos3000n.glb", distante: "modelos/distante/eos3000n.glb", longe: "modelos/longe/eos3000n.glb", perto: "modelos/perto/eos3000n.glb", tamanho: 0.15, medidas: [0.15, 0.092, 0.07], ficha: "e3000n" },
  { arquivo: "modelos/eos40d.glb", distante: "modelos/distante/eos40d.glb", longe: "modelos/longe/eos40d.glb", perto: "modelos/perto/eos40d.glb", tamanho: 0.16, medidas: [0.16, 0.119, 0.096], ficha: "40d" },
  { arquivo: "modelos/sureshot80.glb", distante: "modelos/distante/sureshot80.glb", longe: "modelos/longe/sureshot80.glb", perto: "modelos/perto/sureshot80.glb", tamanho: 0.12, medidas: [0.12, 0.064, 0.052], ficha: "ss80" },
  { arquivo: "modelos/nf1.glb", distante: "modelos/distante/nf1.glb", longe: "modelos/longe/nf1.glb", perto: "modelos/perto/nf1.glb", tamanho: 0.15, medidas: [0.15, 0.104, 0.065], ficha: "nf1" },
  { arquivo: "modelos/nf3.glb", distante: "modelos/distante/nf3.glb", longe: "modelos/longe/nf3.glb", perto: "modelos/perto/nf3.glb", tamanho: 0.15, medidas: [0.15, 0.101, 0.073], ficha: "nf3" },
  { arquivo: "modelos/leicam3.glb", distante: "modelos/distante/leicam3.glb", longe: "modelos/longe/leicam3.glb", perto: "modelos/perto/leicam3.glb", tamanho: 0.14, medidas: [0.14, 0.076, 0.048], ficha: "leicam3" },
  { arquivo: "modelos/r28f.glb", distante: "modelos/distante/r28f.glb", longe: "modelos/longe/r28f.glb", perto: "modelos/perto/r28f.glb", tamanho: 0.15, medidas: [0.116, 0.15, 0.11], ficha: "r28f" },
  { arquivo: "modelos/m645.glb", distante: "modelos/distante/m645.glb", longe: "modelos/longe/m645.glb", perto: "modelos/perto/m645.glb", tamanho: 0.14, medidas: [0.14, 0.136, 0.134], ficha: "m645" },
  { arquivo: "modelos/nz6.glb", distante: "modelos/distante/nz6.glb", longe: "modelos/longe/nz6.glb", perto: "modelos/perto/nz6.glb", tamanho: 0.165, medidas: [0.133, 0.093, 0.165], ficha: "nz6" },
  // prontas do Sketchfab (CC BY 4.0), preparadas por ferramentas/cameras-prontas.mjs; autores em modelos/CATALOGO.md
  { arquivo: "modelos/om2.glb", distante: "modelos/distante/om2.glb", longe: "modelos/longe/om2.glb", perto: "modelos/om2.glb", tamanho: 0.141, medidas: [0.141, 0.083, 0.084], ficha: "om2", fiel: true },
  { arquivo: "modelos/k1000.glb", distante: "modelos/distante/k1000.glb", longe: "modelos/longe/k1000.glb", perto: "modelos/perto/k1000.glb", tamanho: 0.145, medidas: [0.145, 0.096, 0.086], ficha: "k1000" },
  { arquivo: "modelos/leicam2.glb", distante: "modelos/distante/leicam2.glb", longe: "modelos/longe/leicam2.glb", perto: "modelos/perto/leicam2.glb", tamanho: 0.138, medidas: [0.138, 0.068, 0.078], ficha: "leicam2" },
  { arquivo: "modelos/f1.glb", distante: "modelos/distante/f1.glb", longe: "modelos/longe/f1.glb", perto: "modelos/perto/f1.glb", tamanho: 0.15, medidas: [0.15, 0.102, 0.104], ficha: "f1" },
  { arquivo: "modelos/mesuper.glb", distante: "modelos/distante/mesuper.glb", longe: "modelos/longe/mesuper.glb", perto: "modelos/perto/mesuper.glb", tamanho: 0.133, medidas: [0.133, 0.09, 0.093], ficha: "mesuper" },
  { arquivo: "modelos/polsx70.glb", distante: "modelos/distante/polsx70.glb", longe: "modelos/longe/polsx70.glb", perto: "modelos/perto/polsx70.glb", tamanho: 0.18, medidas: [0.112, 0.123, 0.18], ficha: "polsx70" },
  { arquivo: "modelos/ymat124.glb", distante: "modelos/distante/ymat124.glb", longe: "modelos/longe/ymat124.glb", perto: "modelos/perto/ymat124.glb", tamanho: 0.149, medidas: [0.102, 0.149, 0.115], ficha: "ymat124" },
  { arquivo: "modelos/lomolca.glb", distante: "modelos/distante/lomolca.glb", longe: "modelos/longe/lomolca.glb", perto: "modelos/perto/lomolca.glb", tamanho: 0.107, medidas: [0.107, 0.072, 0.041], ficha: "lomolca" },
  { arquivo: "modelos/instax8.glb", distante: "modelos/distante/instax8.glb", longe: "modelos/longe/instax8.glb", perto: "modelos/perto/instax8.glb", tamanho: 0.118, medidas: [0.115, 0.118, 0.069], ficha: "instax8" },
  { arquivo: "modelos/xt2.glb", distante: "modelos/distante/xt2.glb", longe: "modelos/longe/xt2.glb", perto: "modelos/perto/xt2.glb", tamanho: 0.135, medidas: [0.135, 0.092, 0.094], ficha: "xt2" },
  { arquivo: "modelos/xt30.glb", distante: "modelos/distante/xt30.glb", longe: "modelos/longe/xt30.glb", perto: "modelos/perto/xt30.glb", tamanho: 0.122, medidas: [0.122, 0.081, 0.112], ficha: "xt30" },
  { arquivo: "modelos/5d4.glb", distante: "modelos/distante/5d4.glb", longe: "modelos/longe/5d4.glb", perto: "modelos/perto/5d4.glb", tamanho: 0.188, medidas: [0.151, 0.117, 0.188], ficha: "5d4" },
  { arquivo: "modelos/60d.glb", distante: "modelos/distante/60d.glb", longe: "modelos/longe/60d.glb", perto: "modelos/perto/60d.glb", tamanho: 0.175, medidas: [0.144, 0.105, 0.175], ficha: "60d" },
  { arquivo: "modelos/g9x2.glb", distante: "modelos/distante/g9x2.glb", longe: "modelos/longe/g9x2.glb", perto: "modelos/perto/g9x2.glb", tamanho: 0.1, medidas: [0.1, 0.06, 0.054], ficha: "g9x2" },
  { arquivo: "modelos/nd5200.glb", distante: "modelos/distante/nd5200.glb", longe: "modelos/longe/nd5200.glb", perto: "modelos/perto/nd5200.glb", tamanho: 0.129, medidas: [0.129, 0.099, 0.082], ficha: "nd5200" },
  { arquivo: "modelos/h503cx.glb", distante: "modelos/distante/h503cx.glb", longe: "modelos/longe/h503cx.glb", perto: "modelos/perto/h503cx.glb", tamanho: 0.165, medidas: [0.101, 0.149, 0.165], ficha: "h503cx" },
  { arquivo: "modelos/exakta.glb", distante: "modelos/distante/exakta.glb", longe: "modelos/longe/exakta.glb", perto: "modelos/perto/exakta.glb", tamanho: 0.146, medidas: [0.146, 0.084, 0.07], ficha: "exakta" },
  { arquivo: "modelos/zorki4.glb", distante: "modelos/distante/zorki4.glb", longe: "modelos/longe/zorki4.glb", perto: "modelos/perto/zorki4.glb", tamanho: 0.142, medidas: [0.142, 0.091, 0.078], ficha: "zorki4" },
  { arquivo: "modelos/k1.glb", distante: "modelos/distante/k1.glb", longe: "modelos/longe/k1.glb", perto: "modelos/perto/k1.glb", tamanho: 0.195, medidas: [0.134, 0.113, 0.195], ficha: "k1" },
  { arquivo: "modelos/4000d.glb", distante: "modelos/distante/4000d.glb", longe: "modelos/longe/4000d.glb", perto: "modelos/perto/4000d.glb", tamanho: 0.144, medidas: [0.129, 0.105, 0.144], ficha: "4000d" },
  { arquivo: "modelos/ql19.glb", distante: "modelos/distante/ql19.glb", longe: "modelos/longe/ql19.glb", perto: "modelos/perto/ql19.glb", tamanho: 0.14, medidas: [0.14, 0.084, 0.072], ficha: "ql19" },
  { arquivo: "modelos/x300.glb", distante: "modelos/distante/x300.glb", longe: "modelos/longe/x300.glb", perto: "modelos/perto/x300.glb", tamanho: 0.137, medidas: [0.137, 0.087, 0.079], ficha: "x300" },
  { arquivo: "modelos/ph2.glb", distante: "modelos/distante/ph2.glb", longe: "modelos/longe/ph2.glb", perto: "modelos/perto/ph2.glb", tamanho: 0.146, medidas: [0.146, 0.086, 0.076], ficha: "ph2" },
  { arquivo: "modelos/mamc330.glb", distante: "modelos/distante/mamc330.glb", longe: "modelos/longe/mamc330.glb", perto: "modelos/perto/mamc330.glb", tamanho: 0.235, medidas: [0.117, 0.235, 0.159], ficha: "mamc330" },
  { arquivo: "modelos/yt4.glb", distante: "modelos/distante/yt4.glb", longe: "modelos/longe/yt4.glb", perto: "modelos/perto/yt4.glb", tamanho: 0.118, medidas: [0.118, 0.066, 0.043], ficha: "yt4" },
  { arquivo: "modelos/kiev60.glb", distante: "modelos/distante/kiev60.glb", longe: "modelos/longe/kiev60.glb", perto: "modelos/perto/kiev60.glb", tamanho: 0.172, medidas: [0.172, 0.156, 0.142], ficha: "kiev60" },
  { arquivo: "modelos/holga120.glb", distante: "modelos/distante/holga120.glb", longe: "modelos/longe/holga120.glb", perto: "modelos/perto/holga120.glb", tamanho: 0.14, medidas: [0.14, 0.108, 0.079], ficha: "holga120" },
  { arquivo: "modelos/spotf.glb", distante: "modelos/distante/spotf.glb", longe: "modelos/longe/spotf.glb", perto: "modelos/perto/spotf.glb", tamanho: 0.143, medidas: [0.143, 0.093, 0.094], ficha: "spotf" },
];
