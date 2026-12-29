#!/bin/sh
# Refaz tudo: desenhos, modelo, gravação e página.  sh ferramentas/maquina/montar.sh <pasta de trabalho> <site> <pasta com 700.ttf e 900.ttf> <OrbitControls.js do three 0.187>
# SO_PAGINA=1 pula o Blender e só remonta a página. Precisa de: pip install bpy pillow numpy, playwright e @gltf-transform/cli.
set -e
D=$(cd "$(dirname "$0")" && pwd); J=$D/../../jogo; P=$1; S=$2; mkdir -p "$P" "$S/modelo" "$S/vendor"
if [ -z "$SO_PAGINA" ]; then node "$D/desenhos.mjs" "$P" "$3"; for n in 0 1; do python3 "$D/modelar.py" "$P" $n; python3 "$D/gravar.py" "$P" $n tudo 48; python3 "$D/fechar.py" "$P" $n "$S/modelo"; done; fi
for n in 0 1; do npx -y @gltf-transform/cli@4 meshopt "$P/bruto-$n.glb" "$P/m-$n.glb" --quantize-texcoord 14 --quantize-normal 10 >/dev/null; cp "$P/m-$n.glb" "$S/modelo/maquina-$n.bin"; done
cp "$D"/pagina/* "$J/vending3d.js" "$S/"; cp "$J"/vendor/three.*.js "$J/vendor/LICENSE-three.txt" "$4" "$S/vendor/"
for f in environments/RoomEnvironment libs/meshopt_decoder.module loaders/GLTFLoader utils/BufferGeometryUtils utils/SkeletonUtils; do sed 's#\.\./utils/#./#' "$J/vendor/addons/$f.js" > "$S/vendor/$(basename $f).js"; done
c() { cat "$@" | wc -c; }; M=$S/modelo
echo "export const PESO = { codigo: $(c "$J/vending3d.js"), procedural: [$(c $M/*-0.* $M/rotulos.webp), $(c $M/*-1.* $M/rotulos.webp)], minutos: ${MINUTOS:-5} };" > "$S/peso.js"
