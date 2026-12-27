# Câmera com desgaste próprio (teste)

Pedido do Victor em 27/12/2026. Fora do jogo: a Canon F-1 (`jogo/modelos/f1.glb`) nas quatro notas de `jogo/achados.js`.

- `medir.py`: mapa de uso de um modelo (quina, canto, vidro), no Blender; 1min30 para a F-1 em 4 núcleos. Precisa da malha de textura sem peças sobrepostas.
- `marcas.py`: riscos e fungo, uma imagem só para todas as câmeras.
- `pagina/desgaste.js`: o que iria para o jogo. `desgasteDe(estado, numero)` dá as medidas e `gastar(...)` veste o modelo. `POR_NOTA` é onde se ajusta.
- `montar.sh`: junta a página. O modelo vai como `.bin`, mas é o `.glb` do jogo.
- Para outra câmera: rodar `medir.py` e achar o vidro da lente (disco na textura e centro no modelo).
- Modelo do Meshy (material único): a tinta vem marcada como plástico. Passar `zonas` a `gastar(...)`: caixas de couro e a tampa; o resto escuro vira tinta. Exemplo pronto: New F-1 (`nf1`), em `pagina.js`. Medir a versão `perto/`, que é a que cabe no Blender em 1 min.
