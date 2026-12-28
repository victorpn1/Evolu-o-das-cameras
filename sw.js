/* Service worker do app instalável (PWA). Gerado pelo construir.py a partir de src/sw.js: não edite o sw.js da raiz.
   Estratégia: as páginas (index.html, lista/, lentes/…) vêm da rede quando há conexão e do cache quando está offline;
   os arquivos de assets/ (com ?v= no nome) vêm do cache; o assets/fotografar.js só é guardado depois de usado;
   ícones e manifesto vêm do cache. Fotos de outros sites (Wikipédia) não são guardadas.
   O jogo (pasta jogo/) fica de fora: sempre vem da rede. */
const VERSAO="c4b6e008c687",CACHE="evcam-"+VERSAO;
const BASICO=["./","./lista/","./linha-do-tempo/","./lentes/","./busca/","./colecao/","./desejos/","./fotografar/","./guia/","./assets/dados.js?v=1b7a1b7f5c","./assets/base.js?v=0d7d05e62d","./assets/site.js?v=a63122d62b","./assets/site.css?v=5290476916","./index.html","./manifest.webmanifest","./icones/icone-192.png","./icones/icone-512.png","./icones/apple-touch-icon.png","./icones/favicon-32.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(BASICO)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("evcam-")&&k!=CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!="GET")return;const u=new URL(r.url);if(u.origin!=location.origin)return;if(u.pathname.includes("/jogo/"))return;
 if(r.mode=="navigate"){e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||caches.match("./")).then(x=>x||caches.match("./index.html"))));return}
 e.respondWith(caches.match(r).then(x=>x||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res})))});
