# Câmera com desgaste próprio (teste)

Pedido do Victor em 27/12/2026. Fora do jogo: a Canon F-1 (`jogo/modelos/f1.glb`) nas quatro notas de `jogo/achados.js`.

- `medir.py`: mapa de uso de um modelo (quina, canto, vidro), no Blender; 1min30 para a F-1 em 4 núcleos. Precisa da malha de textura sem peças sobrepostas.
- `marcas.py`: riscos e fungo, uma imagem só para todas as câmeras.
- `jogo/desgaste.js`: o que iria para o jogo. `desgasteDe(estado, numero)` dá as medidas e `gastar(...)` veste o modelo. `POR_NOTA` é onde se ajusta.
- `montar.sh`: junta a página. O modelo vai como `.bin`, mas é o `.glb` do jogo.
- Para outra câmera: rodar `medir.py` e achar o vidro da lente (disco na textura e centro no modelo).
- Modelo do Meshy (material único): a tinta vem marcada como plástico. Passar `zonas` a `gastar(...)`: caixas de couro e a tampa; o resto escuro vira tinta. Exemplo pronto: New F-1 (`nf1`), em `pagina.js`. Medir a versão `perto/`, que é a que cabe no Blender em 1 min.

## Todas as câmeras (29/12/2026, com ok do Victor)

A F-1 e a New F-1 seguem com o mapa na malha de textura. As outras 36 usam um mapa em volume, que não depende da malha, dos materiais nem do nível de detalhe:

1. `triangulos.mjs`: tira os triângulos do `.glb` (precisa de `@gltf-transform/core`, `extensions` e `meshoptimizer`). `node triangulos.mjs <jogo> <pasta>`; 3 s para todas.
2. `medir3d.py`: quina, canto e couro numa caixa de pontos, gravada em `jogo/modelos/uso/<ficha>.webp` mais o tamanho em `volumes.json`. `python3 medir3d.py <pasta> jogo/modelos/uso [ficha ...]`; uns 4 s e 100 KB por câmera.
3. `zonas.json`: onde está o couro de cada uma (faixa de altura e o que fica de fora). Medidas em larguras da câmera, com zero no centro.
4. `VOLUMES`, em `jogo/desgaste.js`: o que há debaixo da tinta (latão, prata ou plástico), quanto ela cede, o vidro da frente e a tampa.

Câmera nova: rodar 1 e 2, pôr uma linha em `zonas.json` (se tiver couro) e uma em `VOLUMES`. Sem isso, ela só pega o pó de sempre.
De longe, na prateleira, entra uma versão do mapa com metade da resolução (0,5 MB de memória em vez de 4).
