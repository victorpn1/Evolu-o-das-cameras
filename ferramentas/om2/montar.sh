#!/bin/sh
# Refaz tudo em uns 30 s.  sh ferramentas/om2/montar.sh <pasta de trabalho> <site> <OrbitControls.js do three 0.187>
# Precisa de: pip install bpy pillow numpy scipy, npx (gltf-transform) e a fonte Liberation Sans.
set -e
D=$(cd "$(dirname "$0")" && pwd); J=$D/../../jogo; P=$1; S=$2; mkdir -p "$P" "$S/modelo" "$S/vendor"
if [ -z "$SO_PAGINA" ]; then python3 "$D/modelar.py" "$P"; python3 "$D/gravar.py" "$P" 64; python3 "$D/fechar.py" "$P"; npx -y @gltf-transform/cli@4 meshopt "$P/inteiro.glb" "$P/om2.glb" --quantize-position 16 --quantize-normal 10 --quantize-texcoord 14; fi
cp "$D"/pagina/* "$S/"; cp "$P/om2.glb" "$S/modelo/om2.bin"; cp "$J"/vendor/three.*.js "$J/vendor/LICENSE-three.txt" "$3" "$S/vendor/"
for f in environments/RoomEnvironment libs/meshopt_decoder.module loaders/GLTFLoader utils/BufferGeometryUtils utils/SkeletonUtils; do sed 's#\.\./utils/#./#' "$J/vendor/addons/$f.js" > "$S/vendor/$(basename $f).js"; done
