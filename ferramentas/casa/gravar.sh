#!/bin/sh
# Grava de novo a luz da casa. Rode sempre que uma peça parada mudar de lugar, sair ou entrar.
#   sh ferramentas/casa/gravar.sh [amostras] [lado da imagem]     (padrão: 40 e 2048, uns 7 min por hora do dia em 4 núcleos)
# Precisa de: pip install bpy pyoidn scipy xatlas pillow numpy, e do playwright. Uma etapa de cada vez: veja gravar-luz.py.
set -e
cd "$(dirname "$0")/../.."; P=${PASTA_LUZ:-/tmp/luz}; mkdir -p "$P"; G=ferramentas/casa/gravar-luz.py
node ferramentas/casa/exportar.js "$P" tarde noite
python3 $G "$P" mapa
for h in ${HORAS:-tarde noite}; do python3 $G "$P" luz $h ${1:-40} ${2:-2048}; python3 $G "$P" fechar $h; done
