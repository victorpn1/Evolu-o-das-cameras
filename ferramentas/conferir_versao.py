"""Confere se o jogo ganhou uma versão nova em jogo/versoes.js, antes de publicar.
Uso, na raiz do repositório: python3 ferramentas/conferir_versao.py   (compara com a origin/main)"""
import re, subprocess, sys
git = lambda *a: subprocess.run(["git", *a], capture_output=True, text=True)
ARQ = "jogo/versoes.js"
def versoes(txt): return [tuple(map(int, n.split("."))) for n in re.findall(r'numero: "(\d+\.\d+)"', txt)]
if git("fetch", "-q", "origin", "main").returncode: sys.exit("não consegui buscar a main")
base = git("merge-base", "HEAD", "origin/main").stdout.strip()
mudou = [f for f in git("diff", "--name-only", base, "--", "jogo").stdout.split() if not f.endswith(".md")]
aqui, site = versoes(open(ARQ, encoding="utf-8").read()), versoes(git("show", f"origin/main:{ARQ}").stdout)
n = ".".join(map(str, aqui[0]))
if aqui != sorted(set(aqui), reverse=True): sys.exit(f"{ARQ}: números repetidos ou fora de ordem")
if mudou and site and aqui[0] <= site[0]: sys.exit(f"o jogo mudou ({len(mudou)} arquivos) e a versão ainda é a {n}, a mesma do site ou mais antiga: ponha uma entrada nova no topo de {ARQ}")
if not set(site) <= set(aqui): sys.exit(f"falta em {ARQ} uma versão que já está no site: junte a main")
print(f"ok, versão {n}" + ("" if mudou else " (o jogo não mudou)"))
