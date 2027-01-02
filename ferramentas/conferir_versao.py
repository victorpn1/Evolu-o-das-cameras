"""Confere, antes do merge, se a mudança do jogo vai gerar uma versão nova no semantic-release.
Uso, na raiz do repositório: python3 ferramentas/conferir_versao.py   (compara com a origin/main; roda também em todo PR)"""
import re, subprocess, sys
def git(*a): return subprocess.run(["git", *a], capture_output=True, text=True, check=True).stdout
ARQ = "jogo/versoes.js"
def numeros(txt): return re.findall(r'numero: "([\d.]+)"', txt)
git("fetch", "-q", "origin", "main")
base = git("merge-base", "HEAD", "origin/main").strip()
if numeros(git("show", f"HEAD:{ARQ}")) != numeros(git("show", f"{base}:{ARQ}")): sys.exit(f"não ponha versão à mão em {ARQ}: o semantic-release escreve depois do merge")
mudou = [f for f in git("diff", "--name-only", base, "HEAD", "--", "jogo").splitlines() if not f.endswith(".md") and f != ARQ]
achados = [m for t in git("log", "--format=%s", f"{base}..HEAD").splitlines() if (m := re.match(r"(rodada|feat|fix|perf)(?:\((?!site\))[^)]*\))?: .", t))]
if mudou and not achados: sys.exit(f"o jogo mudou ({len(mudou)} arquivos) e nenhum commit gera versão. Use no título do commit: 'rodada: ...', 'feat: ...' ou 'fix: ...' (veja Versão em jogo/LEIAME.md)")
tipos = {m[1] for m in achados}
print("ok,", "sobe o primeiro número" if "rodada" in tipos else "sobe o segundo número" if "feat" in tipos else "sobe o terceiro número" if tipos else "não gera versão nova")
