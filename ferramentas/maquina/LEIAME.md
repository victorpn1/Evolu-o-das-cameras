# Máquina de bebida: código × modelagem procedural

Demonstração pedida pelo Victor em 26/12/2026. Fora do jogo e do site: compara `jogo/vending3d.js` com um modelo feito por regras no Blender (mesmas medidas, marcas e bebidas).

- `desenhos.mjs`: rótulos, etiquetas, adesivos e arte, lidos de `vending3d.js`.
- `modelar.py`: a receita da forma. `gravar.py`: malhas, desgaste, luz da vitrine e cantos (uns 5 min por marca em 4 núcleos; `ver` só tira fotos). `fechar.py`: imagens finais.
- `pagina/`: a página de comparação; `procedural.js` é o carregador que o jogo usaria. O modelo sai como `.bin`, mas é um `.glb`.
- `montar.sh` faz tudo, com `SO_PAGINA=1` só a página. Os modelos gerados não ficam no repositório.
- Fontes: Noto Sans JP 700 e 900 (npm `@expo-google-fonts/noto-sans-jp`).
- `TETO` precisa ser igual em `fechar.py` e `procedural.js`.
