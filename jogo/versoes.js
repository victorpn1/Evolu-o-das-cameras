// As versões publicadas do jogo, da mais nova para a mais antiga. A primeira é a que está rodando.
// NÃO escreva aqui: o semantic-release põe a entrada nova no topo depois do merge, com os títulos dos commits
// (ferramentas/versao/versoes.mjs; regras em LEIAME.md, Versão). Até a 9.2 as entradas eram feitas à mão.
// Só dados, sem import: versao.js baixa este arquivo de novo para saber se há versão nova no site.
export const VERSOES = [
  { numero: "9.2", data: "2027-01-02", mudou: ["O jogo mostra a versão que está rodando", "Aviso e botão quando sai uma versão nova"] },
  { numero: "9.1", data: "2027-01-01", mudou: ["Limite de 60 quadros por segundo em qualquer tela"] },
  { numero: "9.0", data: "2026-12-29", mudou: ["Olympus OM-2 e desgaste próprio nas Canon F-1", "Pessoas pisam em cada degrau das escadas", "Dois esportivos novos no trânsito", "Estátua de Danjūrō refeita no Sensō-ji"] },
  { numero: "8.0", data: "2026-12-26", mudou: ["Casa, loja, oficina e Sensō-ji refeitos", "Pessoas em novo estilo e cliente que guia você", "Física nos caixotes de junk", "Ajustes de qualidade gráfica (tecla K)"] },
];
