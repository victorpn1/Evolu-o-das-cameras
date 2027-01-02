// Peça do semantic-release (.releaserc.json): escreve a versão nova em jogo/versoes.js, de onde o jogo tira o número
// e o "o que mudou". Cada frase é o título de um commit "rodada:", "feat:", "fix:" ou "perf:" desde a última versão.
import { readFileSync, writeFileSync } from "node:fs";

const ORDEM = ["rodada", "feat", "perf", "fix"], MAXIMO = 8, INICIO = "export const VERSOES = [\n";

export function frases(commits) {
  const lidos = commits.map(c => c.message.split("\n")[0].match(/^(\w+)(?:\(([^)]*)\))?: (.+)$/)).filter(m => m && ORDEM.includes(m[1]) && m[2] !== "site");
  lidos.sort((a, b) => ORDEM.indexOf(a[1]) - ORDEM.indexOf(b[1]));
  return [...new Set(lidos.map(m => m[3].trim()).map(t => t[0].toUpperCase() + t.slice(1)))];
}
// O texto da página "Releases" do GitHub
export const generateNotes = (_, { commits }) => frases(commits).map(f => `- ${f}`).join("\n");

export function prepare(_, { cwd, commits, nextRelease, logger }) {
  const arq = `${cwd}/jogo/versoes.js`, txt = readFileSync(arq, "utf8");
  if (txt.split(INICIO).length !== 2) throw new Error("não achei o começo da lista em jogo/versoes.js");
  const data = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format(new Date()); // aaaa-mm-dd
  // JSON.stringify: as frases viram código do jogo, então aspas e afins têm de sair escapadas
  const mudou = frases(commits).slice(0, MAXIMO).map(f => JSON.stringify(f.replace(/[<>&]/g, ""))).join(", ");
  writeFileSync(arq, txt.replace(INICIO, () => `${INICIO}  { numero: "${nextRelease.version}", data: "${data}", mudou: [${mudou}] },\n`));
  logger.log("jogo/versoes.js na versão %s", nextRelease.version);
}
