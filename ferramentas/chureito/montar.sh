#!/bin/sh
# Refaz os modelos do Chureito e põe em jogo/modelos/lugares (uns 40 s).  sh ferramentas/chureito/montar.sh <pasta de trabalho>
# Precisa de: pip install bpy pillow numpy scipy e npx (gltf-transform). As medidas estão no alto de cada arquivo.
set -e
D=$(cd "$(dirname "$0")" && pwd); P=$1; S=$D/../../jogo/modelos/lugares; mkdir -p "$P" "$S"
for n in ${NOMES:-pagode salao adro portoes}; do ( python3 "$D/$n.py" "$P" > "$P/$n.log" 2>&1 && npx -y @gltf-transform/cli@4 meshopt "$P/$n-inteiro.glb" "$S/$n.glb" --quantize-position 14 --quantize-normal 10 --quantize-texcoord 13 >> "$P/$n.log" 2>&1 ) & done; wait
ls -l "$S"
