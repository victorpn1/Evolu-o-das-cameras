# Luz e marcas de uso da loja do Mori-san

**Regra: mudou de lugar, tirou ou pôs armário, balcão, bancada, caixote grande ou lâmpada, rode `sh ferramentas/loja/gravar.sh` de novo.** Leva uns 5 minutos. O estoque muda a cada visita e não pede gravação nova: a luz é a média de três visitas.

Precisa de `pip install numpy pillow embreex trimesh` e do Playwright com Chromium.

| Arquivo | Faz |
|---|---|
| `exportar.js` | abre a loja como no jogo, sem gente, e entrega triângulos, cores e tubos de luz |
| `gravar.py` | lança os raios e grava a caixa de pontos em `jogo/luz/loja.webp` e `loja.json` |
| `gravar.sh` | as duas coisas, para três visitas |
| `marcas.py` | desenha riscos, encardido e marcas de dedo em `jogo/texturas/loja/marcas.webp` (quem usa: `jogo/materiais-loja.js`); não tem a ver com a luz |

A caixa cobre a loja inteira, com um ponto a cada 8 cm. Por que não uma imagem por peça, como na casa: são milhares de câmeras que saem da prateleira e gente que anda; lendo a luz pelo lugar, ela vale para tudo.

- Entram os tubos do teto e os tubos em pé dos armários, com cinco voltas de luz rebatida.
- Metade da luz direta do teto não entra (`AO_VIVO`): é a das três lâmpadas ao vivo de `jogo.js`, que fazem a sombra nítida embaixo das peças.
- O acerto de tom está em `TOM`, em `jogo/luz-loja.js`, e não pede gravação nova. O limite é o da casa de Asakusa aprovada.
- Material que é o mesmo em outros lugares (gente, balcões) não leva a luz junto: ela só fica acesa enquanto a cena da loja é desenhada.
