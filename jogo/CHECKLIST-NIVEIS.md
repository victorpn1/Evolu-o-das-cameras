# Checklist de qualidade dos níveis

Todo cenário novo ou refeito passa por aqui antes de ser dado como pronto. Ele está pronto quando parece que alguém acabou de sair dali e nada denuncia que é um cenário montado. Versão fechada com o Victor em 24/12/2026.

## Dois passos

Regra do Victor (24/12/2026): todo ambiente novo, ou outra obra grande, sai em dois passos. Antes deles vem a **ficha do lugar** (modelo no fim), que o Victor valida. **Nada em 3D começa sem a ficha validada, e o passo 2 não começa sem o ok dele no passo 1.**

| | Passo 1: estrutura e layout | Passo 2: checklist completo |
|---|---|---|
| O que é feito | Com a ficha validada, planta e volumes simples no tamanho certo, com a chegada, o caminho do jogador e a saída. Em lugar real, o mapa e as fotos usadas | Material, objetos, rastros, luz, som, movimento, gente e reações |
| O que o Victor recebe | Umas quatro imagens na altura dos olhos | Prévia para andar pelo lugar |
| O que vale conferir | T1, T11, T13, T17 a T20, T23, T24, N10, N11, N14, N15 e N19 | Todos os itens |
| O que ainda pode faltar | Textura, detalhe, luz final, som e gente | Nada |
| Mudança de ideia | Barata: é só mover volumes | Cara: pode pedir nova gravação da luz |

A referência de construção é o que já ficou bom: a **rua da loja** e o **interior da loja**.

## O que a rua e a loja têm
| | Rua da loja | Interior da loja |
|---|---|---|
| Tamanho | uns 24 m de calçada: pequena e cheia, em vez de grande e vazia | 4,8 × 7 m, teto baixo |
| Limites | cada ponta fecha com motivo (obra, viaduto, cruzamento, prédio) | paredes cobertas, depósito visível atrás do balcão |
| Camadas | máquina de bebida perto, faixa e gente no meio, letreiros e torre ao fundo | caixote na mão, estante no meio, Mori-san no fim do corredor |
| Vida | gente que atravessa no verde, carros que param, conveniência com funcionário | vendedor, fregueses, papéis, etiquetas, desgaste |
| Luz | vitrines acesas e reflexo no asfalto puxam o olho | fitas de luz nas prateleiras, sombra que assenta os móveis |
| Uso | porta, oficina, estação e gente: o que chama atenção responde | tudo que está à venda se pega |

## Como conferir
1. `node ferramentas/rever-nivel.js /tmp/revisao shibuya:manha mar:tarde` fotografa a chegada e os pontos mais afastados, nos quatro lados, na altura dos olhos. Para um ponto certo: `--em=x,z`. Para a loja e a rua dela, tire as fotos no próprio jogo.
2. Olhe **cada** vista, também uma para cima e uma para o chão, e em cada hora em que o lugar abre. Dê a volta em cada marco: atrás e dos lados também contam. Olhe as pessoas de perto, paradas e andando.
3. Marque cada item (T1 a T24, N1 a N23): passa, reprova (com o número da vista) ou não se aplica.
4. No passo 2, um só N reprova o lugar; no passo 1, só os N listados nele. O que reprova se conserta; o que ficar, escreva no PR.

## Tem que ter

### Vida
- **T1. Uma história.** Quem usa o lugar, o que acabou de fazer e o que deixou para trás.
- **T2. Três ou quatro rastros dessa história.** Poucos e ligados entre si, em vez de enfeite espalhado.
- **T3. Marcas de uso em tudo que se usa.** Geladeira com ímã e bilhete, fogão com respingo, corrimão gasto, degrau polido.
- **T4. Algo que se mexe na altura dos olhos.** Folha, cortina, vapor, água, letreiro.
- **T5. Som que vem de algo que se vê** e segue o estado dele. O semáforo só toca no verde.
- **T6. Gente com motivo para estar ali.** Compra, reza, espera, fotografa. Todo balcão tem quem atenda.
- **T7. Natureza que ocupa o espaço.** Plantas em grupos, tamanhos e inclinações diferentes, pedra encostada na água.

### Construção
- **T8. Material de verdade em cada peça.** Metal, esmalte, palha e madeira parecem diferentes entre si.
- **T9. Volume de verdade.** Pia tem cuba, gaveta tem vão, loja tem interior (balcão, prateleira, luz e alguém; modelo a seguir: `conveniencia.js` com `assado.js`).
- **T10. Encaixe como na vida real.** Tatame, azulejo, telha e porta seguem a medida e a montagem reais.
- **T11. Proporção do lugar real.** Lugar baseado em um real segue a planta dele: larguras, distâncias e direções medidas no mapa (plugin do Mapbox) e conferidas em fotos. Se algo precisar encurtar, encurta por igual e fica anotado na ficha. Quem conhece tem de reconhecer.
- **T12. Chão com história.** Emenda, borda, sujeira, sombra, e troca de material onde muda o uso.
- **T24. As peças que identificam o lugar real.** Antes de construir, listar pelas fotos o que há em cada parte: estátuas, portões, lanternas, placas, jardins. A lista entra na ficha, e o que ficar de fora é dito ali.

### Olhar
- **T13. Três distâncias em cada vista.** Algo a menos de 3 m, o assunto no meio e um fundo.
- **T14. Luz com origem e intenção.** Dá para dizer de onde vem, e o ponto mais claro mostra para onde ir.
- **T15. Sombra suave que assenta objetos e pessoas no chão.**
- **T16. Cor com comando.** Base calma, e a cor forte só no que importa.
- **T17. Cheio e vazio.** Um respiro para o olho descansar entre os cantos cheios.

### Jogo
- **T18. Leitura em 5 segundos.** Onde estou, para onde vou e o que vale uma foto.
- **T19. Três bons enquadramentos e uma surpresa** fora do caminho principal.
- **T20. Uma cena que ninguém esquece.** Cada lugar tem a sua.
- **T21. Fluidez no computador do Victor.** Ver "Técnica".
- **T22. O lugar reage ao que o jogador faz.** Duas ou três reações por lugar, começando pela casa e pela loja. Exemplo: a câmera vendida deixa um vazio na vitrine.
- **T23. Um lugar para chegar e ir embora.** Saída de estação, porta, escada ou ponto de ônibus, que se vê na chegada e se acha fácil na volta. Ninguém surge do nada nem some no meio da rua.

## Não pode ter

Um só destes reprova o lugar. Entre parênteses, onde o erro já apareceu.

### Objetos
- **N1. Objeto morto.** Limpo, novo e sem sinal de uso (geladeira da casa).
- **N2. Objeto sem textura.** Cor lisa onde deveria haver material (fogão da casa).
- **N3. Objeto chapado.** Desenho no lugar de volume (pia da casa).
- **N4. Peça desencaixada,** flutuando, atravessando outra ou mostrando o avesso (tatame da casa, prédio dentro do salão na vista da varanda). Uma entrada pertence a um prédio.
- **N5. Objeto que só funciona de frente.** Visto de baixo, de trás ou de perto, continua inteiro (a lanterna do portão, por exemplo).
- **N6. Cópias iguais lado a lado.** Muda a cor, o giro, o tamanho ou o desgaste.

### Luz
- **N7. Luz ou sombra sem explicação** (canto do teto da casa).
- **N8. Sombra preta ou serrilhada** (parede da loja).
- **N9. Interior que é uma caixa escura.**
- **N21. Luz que destoa dos outros ambientes.** Bonita sozinha não basta: comparar lado a lado com a rua e a loja, na mesma hora do dia (casa nova).

### Espaço
- **N10. Rua sem fim.** Nenhuma vista termina em névoa ou chão vazio na altura dos olhos. Fecha com curva, cruzamento, prédio, viaduto ou serra. Mar, rio e céu acima dos telhados são fundo de verdade.
- **N11. Ilha no vazio.** Atrás da primeira fileira de prédios há outra, e depois o horizonte, em toda direção que se vê.
- **N12. Prédio caixote.** A menos de uns 25 m, todo prédio tem entrada, janela com moldura, beiral, calha ou cano, ar-condicionado, placa ou número. Casa japonesa tem muro, portão, entrada (genkan), telhado de telha, varal ou vaso. Os fundos também contam, se dá para chegar lá.
- **N13. Vitrine de foto chapada** ao alcance do jogador.
- **N14. Vazio sem motivo.** Nenhum chão vazio maior que uns 4 × 4 m, mesmo com textura boa, também atrás e ao lado do marco. Árvores soltas não preenchem: pedem canteiro, arbusto, banco, caminho ou gente. Área aberta na vida real ganha o uso que tem lá (atrás e ao lado do Sensō-ji).
- **N15. Parede invisível.** O limite é grade, obra, água ou cancela.

### Comportamento
- **N16. Gente parada no meio do caminho,** andando sem destino ou se atravessando.
- **N17. Coisa que parece usável e não responde.** Se não abre, mostra por quê (porta com aviso).
- **N18. Som em ritmo fixo,** sem relação com o que se vê.
- **N19. O mesmo lugar com duas caras.** De longe e de perto, é o mesmo modelo (Fuji, Sensō-ji).
- **N20. Enfeite sem história.** Se não dá para dizer quem deixou aquilo ali, sai.
- **N22. Pessoa com defeito.** Preta, sem sombra ou deslizando: o pé que pisa fica parado no chão (Shibuya e Sensō-ji).
- **N23. Lugar onde não dá para andar.** Entrar pela porta, andar até cada canto e sair, com o teclado, antes de mostrar (casa nova).

## Cada nível

Como cada lugar deve ficar. Nem tudo já existe no jogo.

| Nível | O que se sente | Tem que ter | Não pode ter |
|---|---|---|---|
| Loja do Mori-san | Caça ao tesouro | Corredor apertado, caixas remexidas, chá do Mori-san no balcão, sempre algo novo para achar | Prateleira arrumada demais, espaço sobrando |
| Rua da loja | Vontade de entrar | Entrega na porta, bicicleta de vizinho, vitrine acesa que puxa o olho | Rua deserta sem motivo, loja sem interior |
| Casa | Descanso | Silêncio, luz quente, marcas do que o jogador fez no dia | Cara de hotel ou de mostruário |
| Oficina | Respeito pelo ofício | Conserto pela metade, ferramentas gastas, peças separadas em potinhos | Bancada vazia, ferramenta alinhada de enfeite |
| Shibuya | Energia, multidão | Ondas de gente no verde, telões, muito contraste entre dia e noite | Cruzamento vazio, multidão andando igual |
| Sensō-ji | Reverência | Nakamise cheia, estátuas dentro do portão, fumaça do incenso, calma perto do salão | O mesmo barulho em todo lugar, pátio vazio com árvores soltas |
| Santuário e Chureito | Conquista | Subida quieta, vento nas árvores, vista escondida até o fim da escada | Fuji entregue logo na chegada |
| Parque de Hirosaki | Encanto | Pétalas na água, toalha de piquenique, famílias | Árvores iguais em fila, gramado vazio |
| Rio Sumida | Respiro | Barco lento, luz na água, alguém pescando ou correndo | Pressa, margem de concreto liso |
| Kamakura | Nostalgia | Trem passando, maresia, varal e prancha na porta das casas | Casas sem morador, trem sem aviso da cancela |

## Ficha do lugar (modelo: a casa)

| Pergunta | Resposta |
|---|---|
| Quem usa | O jogador, que garimpa e conserta câmeras |
| O que acabou de acontecer | Consertou uma câmera até tarde, dormiu demais e saiu correndo |
| O que ficou para trás | Edredom jogado, despertador no chão, mexerica pela metade, óculos no caderno, bolas de papel fora do cesto |
| Quem passou antes | Outro fotógrafo: um arame com dois pregadores de secar filme no alto da parede e a marca clara de um quadro no reboco |
| O que se mexe | Cortina com a brisa, vapor da chaleira, TV ligada |
| O que se ouve | Relógio, geladeira, rua abafada lá embaixo |
| Luz | Fim de tarde pela janela dos livros; à noite, luminária de papel e abajur da bancada |
| Cena que ninguém esquece | A varanda à noite, com o pagode aceso ao longe e a Skytree |
| Como reage ao jogador | A câmera consertada fica na bancada, a foto revelada vai para o mural |
| Não pode ter | Tatame fora do encaixe, eletrodoméstico novo em folha, sombra sem origem |

## Técnica
- `ferramentas/conferir-passeios.js` passa, e também `conferir-atravessados.js` e `conferir-ambientes.js` quando se aplicam.
- Triângulos e chamadas de desenho comparados antes e depois (o `rever-nivel.js` mostra). Referência: a rua da loja, com 1,43 milhão de triângulos, rodou a 120 quadros/s no computador do Victor. Peça repetida vai em `InstancedMesh`; detalhe fino, só perto; nenhuma lâmpada nova sem necessidade.
- Modelo e som de terceiros com licença conferida e crédito (`FONTES-LIVRES.md`).
