"""Prévia PRÓPRIA de um thread (regra do Victor, 26/12): o jogo completo do branch, num artifact novo, sem os endereços /_blob/ da prévia única.
Os .glb e os sons vão em pacotes .bin; pacotes.js, que carrega antes do jogo, intercepta fetch e entrega cada arquivo.
Uso, na raiz do repositório: python3 montar-previa-propria.py /home/user/p [extra.py]   (extra.py recebe a pasta em FORA e muda o que for só da prévia)
No fim, escreve <pasta>.json: as levas de até 60 MB e 250 arquivos para publish_files (as chaves "as" e "path")."""
import gzip, json, pathlib, re, shutil, sys
R, F = pathlib.Path("."), pathlib.Path(sys.argv[1]); assert not F.exists(), "a pasta já existe"
shutil.copytree(R / "jogo", F, ignore=shutil.ignore_patterns("*.md", "*.glb"))
shutil.copytree(R / "dados/lentes", F / "dados/lentes", ignore=lambda d, l: [x for x in l if x.startswith("_")])
for a in ("cameras.json", "raridade.json"): shutil.copy(R / "dados" / a, F / "dados" / a)
indice = {}
def pacote(nome, arquivos, base):
    pos, saida = 0, bytearray()
    for a in sorted(arquivos): b = a.read_bytes(); indice[str(a.relative_to(base))] = [nome, pos, len(b)]; saida += b; pos += len(b)
    assert pos < 31e6, nome; g = gzip.compress(bytes(saida), 6, mtime=0)
    if len(g) < pos * .96:   # compacta o pacote inteiro quando vale a pena
        saida = g
        for i in indice.values(): i += [1] if i[0] == nome else []
    (F / nome).write_bytes(saida)
J = R / "jogo"
pacote("longe.bin", [*J.glob("modelos/longe/*.glb"), *J.glob("modelos/distante/*.glb")], J)
for n in ("casa", "rua", "lugares"): pacote(f"{n}.bin", J.glob(f"modelos/{n}/*.glb"), J)
pacote("sons.bin", J.glob("sons/*.mp3"), J); pacote("ambiente.bin", J.glob("sons/ambiente/*.mp3"), J)
for a in [x for x in F.rglob("*.mp3") if "sons" in x.parts]: a.unlink()
for p in ("", "perto/"):   # estes são grandes e entram um a um, só quando a câmera chega perto ou vai para a mão
    for a in J.glob(f"modelos/{p}*.glb"): n = f"{'p' if p else 'c'}-{a.stem}.bin"; b = a.read_bytes(); g = gzip.compress(b, 6, mtime=0) if len(b) > 1.4e6 else b; (F / n).write_bytes(g); indice[f"modelos/{p}{a.name}"] = [n, 0, len(b)] + ([1] if g is not b else [])   # um artifact aceita 256 MiB: os maiores vão compactados, sem perda
(F / "pacotes.js").write_text("""// Só da prévia: entrega os .glb e os sons que estão dentro dos pacotes .bin
{ const INDICE = %s, RAIZ = new URL("./", document.currentScript.src).href, real = window.fetch.bind(window), abertos = new Map();
  const abrir = (n) => { if (!abertos.has(n)) { const p = real(RAIZ + n).then(r => { if (!r.ok) throw new Error(n + ": " + r.status); return Object.values(INDICE).some(i => i[0] === n && i[3]) ? new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).blob() : r.blob(); }); p.catch(() => abertos.delete(n)); abertos.set(n, p); if (n[1] === "-") p.finally(() => setTimeout(() => abertos.delete(n), 1000)).catch(() => {}); } return abertos.get(n); };
  window.fetch = (q, o) => { const u = new URL(q.url || q, document.baseURI).href.split("?")[0], i = u.startsWith(RAIZ) && INDICE[u.slice(RAIZ.length)]; return i ? abrir(i[0]).then(b => new Response(b.slice(i[1], i[1] + i[2]), { status: 200 })) : real(q, o); }; }
""" % json.dumps(indice, separators=(",", ":")))
h = (F / "index.html").read_text(); fim = '<script type="module" src="./jogo.js"></script>'; assert fim in h
shutil.copy(R / "ferramentas/previa/dev.js", F / "dev.js")
(F / "index.html").write_text(h.replace(fim, '<script src="./pacotes.js"></script>\n' + fim + '\n<script type="module" src="./dev.js"></script>'))
if len(sys.argv) > 2: exec(compile(open(sys.argv[2]).read(), sys.argv[2], "exec"), {"FORA": F})
levas, peso = [[]], 0
for a in sorted((x for x in F.rglob("*") if x.is_file()), key=lambda x: (x.name != "index.html", x.suffix == ".bin", str(x))):
    t = a.stat().st_size
    if peso + t > 60e6 or len(levas[-1]) >= 250: levas.append([]); peso = 0
    levas[-1].append({"as": str(a.relative_to(F)), "path": str(a.resolve())}); peso += t
pathlib.Path(str(F) + ".json").write_text(json.dumps(levas)); print("levas:", [len(l) for l in levas])
