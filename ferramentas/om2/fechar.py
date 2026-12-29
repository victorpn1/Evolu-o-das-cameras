"""Põe o couro e os cantos escuros dentro do .glb. Uso: python3 fechar.py <pasta>   ->  inteiro.glb"""
import sys, json, struct, io
from PIL import Image
P = sys.argv[1]; b = open(f"{P}/bruto.glb", "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); bin_ = bytearray(b[28 + n:])
def imagem(nome, q, modo):
    f = io.BytesIO(); Image.open(f"{P}/{nome}.png").convert(modo).convert("RGB").save(f, "WEBP", quality=q, method=6); d = f.getvalue(); print(nome, len(d) // 1024, "KB")
    while len(bin_) % 4: bin_.append(0)
    j["bufferViews"].append({"buffer": 0, "byteOffset": len(bin_), "byteLength": len(d)}); bin_.extend(d); j.setdefault("images", []).append({"bufferView": len(j["bufferViews"]) - 1, "mimeType": "image/webp", "name": nome})
    j.setdefault("samplers", [{"magFilter": 9729, "minFilter": 9987, "wrapS": 10497, "wrapT": 10497}]); j.setdefault("textures", []).append({"sampler": 0, "extensions": {"EXT_texture_webp": {"source": len(j["images"]) - 1}}}); return len(j["textures"]) - 1
co, ao = imagem("couro", 82, "RGB"), imagem("ao", 72, "L"); CHATOS = {"gravado", "tinta", "branco", "vermelho", "azul", "laranja", "verde", "amarelo", "vidro", "elemento", "ocular"}
for m in j["materials"]:
    if m["name"] == "couro": m["normalTexture"] = {"index": co, "scale": 1}
    if m["name"] not in CHATOS: m["occlusionTexture"] = {"index": ao, "texCoord": 1}
for k in ("extensionsUsed", "extensionsRequired"): j[k] = sorted({*j.get(k, []), "EXT_texture_webp"})
while len(bin_) % 4: bin_.append(0)
j["buffers"] = [{"byteLength": len(bin_)}]; t = json.dumps(j, separators=(",", ":")).encode(); t += b" " * (-len(t) % 4)
open(f"{P}/inteiro.glb", "wb").write(b"glTF" + struct.pack("<II", 2, 28 + len(t) + len(bin_)) + struct.pack("<II", len(t), 0x4E4F534A) + t + struct.pack("<II", len(bin_), 0x004E4942) + bin_)
