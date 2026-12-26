// Letras escritas à mão da loja: caneta (etiquetas) e pincel atômico (cartões e avisos). Fontes livres (OFL), só com os
// caracteres que o jogo usa: texto novo em japonês pede rodar ferramentas/letras.py. Quem importa este arquivo já desenha
// com a letra carregada; sem o arquivo da fonte, vale a letra do sistema.
const FONTE = `"Hiragino Sans","Yu Gothic","Noto Sans JP","Segoe UI",sans-serif`;
export const CANETA = `"Mori Caneta","Klee One","Hiragino Maru Gothic ProN","UD Digi Kyokasho N-R","Segoe Print",${FONTE}`;
export const PINCEL = `"Mori Pincel","Yusei Magic","Hiragino Maru Gothic ProN","Segoe Print",${FONTE}`;
const abrir = async (nome, arq) => { try { const f = new FontFace(nome, `url(${new URL(`./letras/${arq}.woff2`, import.meta.url).href})`); document.fonts.add(await f.load()); } catch { /* fica a letra do sistema */ } };
await Promise.race([Promise.all([abrir("Mori Caneta", "caneta"), abrir("Mori Pincel", "pincel")]), new Promise(r => setTimeout(r, 4000))]);
