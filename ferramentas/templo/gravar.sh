#!/bin/bash
# Grava de novo toda a luz do Sensō-ji (uns 2 min em 4 núcleos). Uso, na raiz do repositório: ferramentas/templo/gravar.sh
set -e; P=$(mktemp -d); D=$(dirname "$0")
node $D/exportar.js $P/dia manha; node $D/exportar.js $P/noite noite
python3 $D/gravar.py $P/dia patio 96; python3 $D/gravar.py $P/dia dia 160; python3 $D/gravar.py $P/noite noite 160
rm -r $P
