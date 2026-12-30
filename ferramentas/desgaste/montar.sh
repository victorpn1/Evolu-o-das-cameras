#!/bin/sh
# Junta a página do teste. Antes: medir.py e marcas.py em <pasta>.  sh ferramentas/desgaste/montar.sh <pasta> <site> <OrbitControls.js do three 0.187>
set -e
D=$(cd "$(dirname "$0")" && pwd); J=$D/../../jogo; P=$1; S=$2; mkdir -p "$S/modelo" "$S/vendor"
cp "$D"/pagina/* "$J/achados.js" "$J/desgaste.js" "$S/"; cp "$P"/*.webp "$S/modelo/"; cp "$J/modelos/f1.glb" "$S/modelo/f1.bin"; cp "$J/modelos/perto/nf1.glb" "$S/modelo/nf1.bin"
cp "$J"/vendor/three.*.js "$J/vendor/LICENSE-three.txt" "$3" "$S/vendor/"
for f in environments/RoomEnvironment libs/meshopt_decoder.module loaders/GLTFLoader utils/BufferGeometryUtils utils/SkeletonUtils; do sed 's#\.\./utils/#./#' "$J/vendor/addons/$f.js" > "$S/vendor/$(basename $f).js"; done
echo "export const PESO = $(cat "$P"/f1-*.webp "$P/marcas.webp" "$J/desgaste.js" | wc -c);" > "$S/peso.js"
