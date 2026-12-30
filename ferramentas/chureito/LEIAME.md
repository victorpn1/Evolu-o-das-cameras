# Construções do Chureito por modelagem procedural

Pagode, salão e peças do adro do Santuário Arakurayama Sengen, feitos por script no Blender e gravados em `jogo/modelos/lugares/`.

- `obra.py`: ferramentas (caixas chanfradas, malhas, tubos, texturas, sombra de contato gravada, exportação).
- `templo.py`: o que os prédios têm em comum (telhas, cumeeira, corda sagrada, letras, telhado de duas e quatro águas).
- `pagode.py`, `salao.py`, `adro.py`: um arquivo por modelo. `adro.glb` tem um grupo por peça: palco, casa, fonte, balcao, painel, lanterna, lanterna-vermelha, toro, santuarinho, banheiro.
- `portoes.py`: `portoes.glb`, com o torii vermelho grande, o de pedra da entrada, o pequeno do pátio, o santuário de treliças da escadaria e o marco de pedra gravada.
- `medir.py`: acha a câmera de uma foto e tira dela as medidas que o laser não dá.
- `ver.cjs`: fotografa um `.glb` solto, para comparar com a foto do lugar.
- `montar.sh <pasta>`: refaz os três e grava no jogo (uns 2 min). `NOMES="salao"` refaz um só.

Precisa de `pip install bpy numpy pillow scipy`. O zero de cada modelo é o chão; a frente é +z. O lugar de cada um está em `jogo/passeios/santuario.js`.

Medidas: nuvem de pontos a laser da província de Yamanashi, 2024 (CC BY 4.0), e posição de câmera achada em foto. Nenhuma foto entrou no modelo nem no repositório. As texturas são geradas por código.

No jogo (`jogo/passeios/`): `piso-continuo.js` junta ruas, largos e escadas numa superfície só e devolve o contorno, de onde saem guia, muro e guarda-corpo; `relevo-do-chureito.js` diz onde fica cada coisa; `beiras-`, `degraus-`, `entrada-` e `arredores-do-chureito.js` desenham; `arvores-vivas.js` faz as árvores por receita. `piso-continuo.js` e `arvores-vivas.js` não dependem do Chureito.
