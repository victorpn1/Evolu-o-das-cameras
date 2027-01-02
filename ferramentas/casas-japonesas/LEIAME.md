# Casas japonesas e miudezas de rua por modelagem procedural

Feitas por script no Blender para o bairro do Chureito, mas servem em qualquer cenário. Gravadas em `jogo/modelos/lugares/`.

- `pecas.py`: ferramentas (paredes de régua e reboco, telhados, janelas, portas, varandas, ar-condicionado, caixa de correio).
- `casas.py` → `casas-japonesas.glb`, um grupo por modelo: `moderna` (8,6 × 7,4 m, dois andares), `telha` (11 × 8), `chapa` (7,4 × 6,2), `galpao` (13 × 7), `predio` (28 × 9,6, cinco andares com varandas).
- `rua.py` → `rua-japonesas.glb`: `quiosque`, `barraca`, `guarda-sol`, `galpao-branco`, `sanitarios`, `telefone`, `poste`, `cavalete`, `placa-alta`. As placas são lisas: o texto entra no jogo.
- `montar.sh <pasta>`: refaz e grava no jogo (uns 2 min). `NOMES="casas"` refaz um só.

O chão é y = 0, a frente é +z e o alicerce desce 1,4 m, para assentar em terreno inclinado sem vão. Materiais com nome começado em `parede` e `telhado` são claros de propósito: cada cópia recebe a sua cor.

Para usar: `obras.por("casas-japonesas", "moderna", x, y, z, giro, 1, [corDaParede, corDoTelhado])`. No Chureito, `LOTES` em `jogo/passeios/relevo-do-chureito.js` põe o piso no nível da rua e desenha a entrada e o quintal.

Precisa de `pip install bpy numpy pillow scipy`. Nenhuma foto entrou nos modelos: as texturas são geradas por código.
