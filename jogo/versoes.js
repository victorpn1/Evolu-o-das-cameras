// As versões publicadas do jogo, da mais nova para a mais antiga. A primeira é a que está rodando.
// Toda mudança do jogo que vai para o site ganha uma entrada aqui, no topo, no mesmo PR:
//   rodada (junção de vários PRs) sobe o primeiro número (10.0); ajuste avulso sobe o segundo (9.3).
// "mudou" é lido por quem joga: frases curtas, sem nome de arquivo. Confira com: python3 ferramentas/conferir_versao.py
// Só dados, sem import: versao.js baixa este arquivo de novo para saber se há versão nova no site.
export const VERSOES = [
  { numero: "9.2", data: "2027-01-02", mudou: ["O jogo mostra a versão que está rodando", "Aviso e botão quando sai uma versão nova"] },
  { numero: "9.1", data: "2027-01-01", mudou: ["Limite de 60 quadros por segundo em qualquer tela"] },
  { numero: "9.0", data: "2026-12-29", mudou: ["Olympus OM-2 e desgaste próprio nas Canon F-1", "Pessoas pisam em cada degrau das escadas", "Dois esportivos novos no trânsito", "Estátua de Danjūrō refeita no Sensō-ji"] },
  { numero: "8.0", data: "2026-12-26", mudou: ["Casa, loja, oficina e Sensō-ji refeitos", "Pessoas em novo estilo e cliente que guia você", "Física nos caixotes de junk", "Ajustes de qualidade gráfica (tecla K)"] },
];
