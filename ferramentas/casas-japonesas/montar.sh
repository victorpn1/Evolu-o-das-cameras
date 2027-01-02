#!/bin/sh
# Refaz as casas e as miudezas de rua e grava em jogo/modelos/lugares (uns 2 min).  sh ferramentas/casas-japonesas/montar.sh <pasta de trabalho>
# Precisa de: pip install bpy pillow numpy scipy e npx (gltf-transform).
set -e
D=$(cd "$(dirname "$0")" && pwd); P=$1; S=$D/../../jogo/modelos/lugares; mkdir -p "$P" "$S"
for n in ${NOMES:-casas rua}; do ( python3 "$D/$n.py" "$P" > "$P/$n.log" 2>&1 && npx -y @gltf-transform/cli@4 meshopt "$P/$n-inteiro.glb" "$S/$n-japonesas.glb" --quantize-position 14 --quantize-normal 10 --quantize-texcoord 13 >> "$P/$n.log" 2>&1 ) & done; wait
ls -l "$S"
