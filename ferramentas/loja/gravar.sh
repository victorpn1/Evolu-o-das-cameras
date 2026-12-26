#!/bin/sh
# Grava de novo a luz da loja do Mori-san (uns 5 min em 4 núcleos). Uso, na raiz do repositório: sh ferramentas/loja/gravar.sh
# Uma visita de cada vez: três lojas abertas ao mesmo tempo não cabem em 16 GB.
set -e; D=$(dirname "$0"); P=$(mktemp -d)
for s in 123 2026 7; do node $D/exportar.js $P/$s $s; python3 $D/gravar.py $P luz $s ${1:-128}; rm -r $P/$s; done
python3 $D/gravar.py $P fechar 123 2026 7; rm -r $P
