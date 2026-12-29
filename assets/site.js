/* ===== Parte 2: preços em R$, conferência, lentes, fotos, busca ===== */
const DOL=(DADOS.precos&&DADOS.precos.cambio&&DADOS.precos.cambio.BRL)||5.78,FXD=(DADOS.precos&&DADOS.precos.cambio&&DADOS.precos.cambio.data)||"";
const esc=s=>String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const num=n=>Math.round(n).toLocaleString("pt-BR");
const fxs=String(DOL).replace(".",",");
function prr(c){const m=String(c.$).match(/\d[\d.]*/g);if(!m)return null;const v=m.map(x=>+x.replace(/\./g,""));return[v[0],v[v.length-1]]}
const rr=n=>num(n<1000?Math.round(n/10)*10:Math.round(n/50)*50);
function brl(c){const p=prr(c);return p?(p[0]==p[1]?"R$ "+rr(p[0]*DOL):"R$ "+rr(p[0]*DOL)+" a "+rr(p[1]*DOL)):"—"}
function pxs(c){const p=prr(c);return p?`~${brl(c)} <small class="sub">(US$ ${esc(String(c.$).replace("–"," a "))} × ${fxs})</small>`:"sem estimativa"}

/* conferência: o que foi checado em fonte */
const VS=DADOS.fontes,CORR=DADOS.correcoes,TOCHK=DADOS.aconferir,VER={};
C.forEach(c=>{if(c.vs)VER[c.id]=c.vs});
function vst(c){return VER[c.id]?`✓ Ano conferido: ${esc(VS[VER[c.id]])}`+(TOCHK[c.id]?`<br>⚠ ${esc(TOCHK[c.id])}`:""):`⚠ A conferir (sem checagem em fonte)`+(TOCHK[c.id]?`<br>${esc(TOCHK[c.id])}`:"")+(c.y>=2025?" · lançamento recente":"")}
function vtxt(c){return VER[c.id]?"Conferido":"A conferir"}

/* encaixes: flange (mm), círculo de imagem coberto (diagonal, mm), anel de abertura (1 = sim) */
const FL=[["Canon EF",44,43,0],["Canon EF-S",44,28,0],["Canon RF",20,43,0],["Canon RF-S",20,28,0],["Canon EF-M",18,28,0],["Canon FD",42,43,1],["Canon FL",42,43,1],["M39 (rosca)",28.8,43,1],["Nikon F",46.5,43,1],["Nikon Z",16,43,0],["Nikon 1 (CX)",17,16,0],["Sony E",18,43,0],["Sony A (Minolta)",44.5,43,0],["Minolta SR/MD",43.5,43,1],["Leica M",27.8,43,1],["Leica L",20,43,0],["Leica R",47,43,1],["Pentax K",45.46,43,1],["Pentax Q",9.2,8,0],["Micro Four Thirds",19.25,22,0],["Four Thirds",38.67,22,0],["Olympus OM",46,43,1],["M42 (rosca)",45.5,43,1],["Contax/Yashica C/Y",45.5,43,1],["Fujifilm X",17.7,28,1],["Fujifilm GF",26.7,55,1],["Hasselblad V",74.9,79,1],["Hasselblad H",61.63,67,0],["Hasselblad XCD",18,55,0],["Mamiya 645",63.3,70,1],["Mamiya RB",111,90,1],["Mamiya RZ",105.7,90,0],["Pentax 67",84.95,90,1],["Pentax 645",70.87,70,1],["Canon R",42,43,1],["Nikon S",34.85,43,1],["Olympus Pen F",28.95,30,1],["Contax G",29,43,1],["Contax N",48,43,0],["Contax 645",64,70,0],["Leica S",53,54,0],["Bronica ETR",69,70,1],["Bronica SQ",85,79,1],["Bronica GS",85,90,1],["Mamiya 6",56.2,79,1],["Mamiya 7",59,90,1],["Rollei 6000",74,79,0],["Pentacon Six (baioneta)",74.1,79,1],["Hasselblad 1600F",82.1,79,1]];
const FLM={};FL.forEach(x=>FLM[x[0]]=x);
/* FL e FD têm a mesma trava: uma entra na câmera da outra, sem acoplar a abertura */
const FLFD=(a,b)=>a=="Canon FL"&&b=="Canon FD"||a=="Canon FD"&&b=="Canon FL",FLFDT="Os encaixes FL e FD têm a mesma trava: a lente entra direto, com a luz medida na abertura de trabalho (a imagem do visor escurece).";
const SD={"35mm":43,"Full frame":43,"APS-H":34,"APS-C":28,"Micro 4/3":22,"1,5″":23,"1″":16,"2/3″":11,"1/1,7″":9,"1/1,8″":9,"1/2,3″":7.7,"≤1/2,7″":6};
const MC={};C.forEach(c=>c.mts.forEach(t=>MC[t]=(MC[t]||0)+1));
function mcol(n){const k=n.split(/[ /(]/)[0],m={Canon:BR.Canon,Nikon:BR.Nikon,Sony:BR.Sony,Leica:BR.Leica,Pentax:BR.Pentax,Hasselblad:BR.Hasselblad,Mamiya:BR.Mamiya,Fujifilm:BR.Fujifilm,Olympus:BR.Olympus,Minolta:BR.Minolta,Contax:BR.Contax,Micro:BR.Panasonic,Four:BR.Panasonic};return m[k]||"#64748b"}
const sh=n=>MSH[n]||n;
function adaptable(c){if(c.fixed)return null;const m=c.mts[0],f=FLM[m];if(!f)return null;const sd=c.fm=="Médio formato"?f[2]:(SD[c.fm]||0);if(!sd)return null;return FL.filter(x=>x[0]!=m&&!c.mts.includes(x[0])&&x[1]>f[1]+.4&&x[2]>=sd*.97).sort((a,b)=>(MC[b[0]]||0)-(MC[a[0]]||0))}
function lensTxt(c){if(c.fixed)return"Lente fixa: não aceita outras objetivas";const f=FLM[c.mts[0]];if(!f)return"Encaixe nativo: "+esc(c.mts.join(" + "));const a=adaptable(c)||[];return`Nativo ${esc(c.mts.map(sh).join(" + "))} (flange ${String(f[1]).replace(".",",")} mm)`+(a.length?`<br>Adaptador simples (sem vidro): ${a.slice(0,8).map(x=>esc(sh(x[0]))).join(", ")}${a.length>8?` e mais ${a.length-8}`:""}`:`<br>Sem adaptador simples (o flange é longo ou o sensor é grande demais)`)+` <button class="lk" data-lensfor="${c.id}">Calcular →</button>`}
const OFF={"Canon EF>Canon RF":"Adaptador oficial Canon EF-EOS R: mantém foco automático, estabilização e controle de abertura.","Canon EF-S>Canon RF":"O mesmo adaptador oficial EF-EOS R: mantém foco automático e estabilização (em full frame a imagem é recortada).","Canon EF>Canon RF-S":"Adaptador oficial Canon EF-EOS R: mantém foco automático, estabilização e controle de abertura.","Canon EF-S>Canon RF-S":"Adaptador oficial Canon EF-EOS R: mantém foco automático e estabilização.","Canon EF>Canon EF-M":"Adaptador oficial Canon EF-EOS M: mantém foco automático e estabilização.","Canon EF-S>Canon EF-M":"Adaptador oficial Canon EF-EOS M: mantém foco automático e estabilização.","Nikon F>Nikon Z":"Adaptador oficial FTZ/FTZ II: foco automático só em lentes AF-S, AF-P e AF-I; lentes AI/AI-S funcionam no manual.","Sony A (Minolta)>Sony E":"Adaptadores oficiais Sony LA-EA: com foco automático nas lentes Sony A (alguns modelos têm motor próprio).","Four Thirds>Micro Four Thirds":"Adaptador oficial Olympus/Panasonic: mantém foco automático em lentes Four Thirds compatíveis."};
function verdict(a,b){const A=FLM[a],Bm=FLM[b];if(a==b)return{k:"ok",t:"Encaixe nativo",l:["A lente entra direto, sem adaptador."]};if(FLFD(a,b))return{k:"ok",t:"Entra direto",l:[FLFDT]};const d=A[1]-Bm[1],cov=A[2]>=Bm[2]*.97,l=[];
if(d>.4){l.push(`Espaçador de ${d.toFixed(2).replace(".",",")} mm entre a lente e a câmera: um adaptador sem vidro, que não degrada a imagem e preserva o foco no infinito.`);
if(OFF[a+">"+b])l.push(OFF[a+">"+b]);else l.push("Adaptadores de terceiros costumam ser mecânicos: sem foco automático, sem estabilização e, em lentes sem anel de abertura, com a abertura travada.");
if(!A[3]&&!OFF[a+">"+b])l.push("Esta lente não tem anel de abertura: a câmera a controla por contatos elétricos. Um adaptador sem eletrônica deixa a abertura fixa.");
if(A[3])l.push("A lente tem anel de abertura: você ajusta a abertura nela mesma e mede a luz na câmera.");
if(!cov)l.push(`A lente foi pensada para sensores menores (círculo de imagem ≈ ${A[2]} mm; o sensor pede ≈ ${Bm[2]} mm): haverá vinheta ou será preciso recortar a imagem.`);
return{k:cov?"ok":"mid",t:cov?"Dá para adaptar, com espaçador simples":"Dá para adaptar, mas a imagem perde cobertura",l}}
if(d>=-.4){l.push("Os flanges são praticamente iguais: não sobra espaço para um adaptador. Só trocando a baioneta da câmera ou da lente.");return{k:"no",t:"Não há adaptador simples",l}}
l.push(`A lente precisa ficar ${(-d).toFixed(1).replace(".",",")} mm mais perto do sensor do que a câmera permite.`,"Só existem adaptadores com lente extra (óptica), que perdem luz e nitidez e tiram o foco do infinito em alguns casos. Raramente vale a pena.");return{k:"no",t:"Não há adaptador simples",l}}

/* busca e fotos */
const qn=c=>c.b=="URSS"?c.n:(c.n.toLowerCase().startsWith(c.b.toLowerCase())?c.n:c.b+" "+c.n);
const slug=s=>norm(s).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
function srch(c){const q=qn(c),e=encodeURIComponent(q),G=x=>"https://www.google.com/search?q="+encodeURIComponent(q+" "+x),
g=[["Brasil",[["OLX","https://www.olx.com.br/brasil?q="+e],["Enjoei","https://www.enjoei.com.br/s?q="+e],["Mercado Livre","https://lista.mercadolivre.com.br/"+slug(q)]]],["Japão",[["Mercari","https://jp.mercari.com/search?keyword="+e],["Map Camera",G("site:mapcamera.com")],["Kakaku 中古",G("site:kakaku.com 中古")]]],["EUA",[["eBay vendidos","https://www.ebay.com/sch/i.html?_nkw="+e+"&LH_Sold=1&LH_Complete=1"],["MPB",G("site:mpb.com")],["KEH",G("site:keh.com")]]],["Geral",[["Google",G("usada comprar")],["Fotos","https://www.google.com/search?tbm=isch&q="+e]]]];
return`<details class="srd"><summary>Ver anúncios reais</summary>${g.map(([n,l])=>`<div class="sb"><b class="sgl">${n}</b>${l.map(([x,u])=>`<a href="${u}" target="_blank" rel="noopener noreferrer">${x} ↗</a>`).join("")}</div>`).join("")}<p class="sub">Os preços da ficha são de referência. Compare com anúncios de verdade antes de comprar. Importar do Japão ou dos EUA soma imposto e frete.</p></details>`}
const GLYPH='<svg class="pf" width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="6.5" width="19" height="13" rx="2.5"/><circle cx="12" cy="13" r="4"/><path d="M8 6.5l1.4-2.5h5.2L16 6.5"/></svg>';
function phBox(c){return`<div class="ph" style="--b:${BR[c.b]}" data-ph="${c.id}">${GLYPH}</div>`}
const PH={};
const SW=new Set("canon nikon sony leica pentax hasselblad mamiya fujifilm fuji olympus minolta panasonic kodak polaroid konica yashica ricoh sigma contax rollei rolleiflex bronica ihagee argus zeiss ikon camera cameras digital slr film series lumix cybershot cyber shot powershot the".split(" "));
const toks=s=>norm(s).replace(/α/g,"alpha").replace(/[^a-z0-9]+/g," ").trim().split(" ").filter(t=>t&&!SW.has(t));
function samePage(title,c){const a=toks(c.n).join(" "),b=toks(title.replace(/\(.*?\)/g,"")).join(" ");return a&&a==b}
{const _i=info;info=function(){_i();loadPhoto()}}
{const _s=svMy;svMy=function(){_s();colSave();if(!$("#col").classList.contains("hide"))colR()}}
/* ===== Parte 3: abas Lentes e Minha coleção ===== */
const LS={a:"Canon FD",b:"Canon RF"};
function mountsFor(){return FL.map(x=>x[0]).sort((a,b)=>(MC[b]||0)-(MC[a]||0)||a.localeCompare(b))}
let LSH=null;   /* onde a ferramenta desenha: a aba inteira (padrão) ou a subaba "Encaixes e adaptadores" (15-lentes.js) */
function lensR(h){if(h)LSH=h;const ms=mountsFor(),opt=v=>ms.map(m=>`<option value="${esc(m)}"${m==v?" selected":""}>${esc(m)} (${(MC[m]||0)} câm.)</option>`).join("");
const v=verdict(LS.a,LS.b),mx=Math.max(...FL.map(x=>x[1])),rows=[...FL].sort((a,b)=>a[1]-b[1]).map(x=>`<button class="lk" data-mt="${esc(x[0])}" title="Ver no mapa as câmeras com este encaixe">${esc(x[0])}</button><div class="bt${x[0]==LS.a||x[0]==LS.b?" mk":""}"><div class="bar" style="width:${x[1]/mx*100}%;--b:${mcol(x[0])}"></div></div><span class="mm">${String(x[1]).replace(".",",")} mm</span>`).join("");
(LSH||$("#lens")).innerHTML=`<div class="gw"><h2>${LSH?"Encaixes e adaptadores":"Lentes e adaptadores"}</h2><p class="sub">Escolha de qual encaixe é a lente e qual é a câmera. A regra é uma só: o <b>flange</b> (distância do encaixe ao sensor) da câmera precisa ser menor que o da lente. Aí sobra espaço para um adaptador simples, sem vidro.</p>
<div class="fm2"><div class="fl"><b>A lente é do encaixe</b><select class="sl" id="ls-a" aria-label="Encaixe da lente">${opt(LS.a)}</select></div><div class="fl"><b>A câmera é do encaixe</b><select class="sl" id="ls-b" aria-label="Encaixe da câmera">${opt(LS.b)}</select></div></div>
<div class="vd ${v.k}"><b class="t">${esc(v.t)}</b><span class="sub">${esc(LS.a)} (flange ${String(FLM[LS.a][1]).replace(".",",")} mm) → ${esc(LS.b)} (flange ${String(FLM[LS.b][1]).replace(".",",")} mm)</span><ul>${v.l.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>
<h2>Flange de cada encaixe</h2><p class="sub">Quanto menor o flange, mais lentes antigas a câmera aceita por adaptador. Toque num encaixe para ver, no mapa, as câmeras que o usam. Valores aproximados, de referência: confira a medida exata antes de comprar um adaptador.</p><div class="fb">${rows}</div>
<p class="sub" style="margin-top:14px">Coberturas de sensor e anéis de abertura também são aproximados. Lentes feitas para sensores menores (APS-C, Micro 4/3) podem vignetar em sensores maiores, e muitas lentes modernas não têm anel de abertura.</p></div>`}
document.addEventListener("change",e=>{if(e.target.id=="ls-a"||e.target.id=="ls-b"){LS[e.target.id=="ls-a"?"a":"b"]=e.target.value;const y=$("#lens").scrollTop;lensR();$("#lens").scrollTop=y}});
function goMount(m){tab("tree");$("#clr").click();S.mt.add(m);const b=document.querySelector('.ch[data-s="mt"][data-k="'+CSS.escape(m)+'"]');if(b)b.setAttribute("aria-pressed","true");ds();go()}

/* ===== Minha coleção ===== */
let COL={items:{}},colMode="local",colDoc=null,colReady=false,colT=0;
try{const j=JSON.parse(localStorage.getItem("evcam_col")||"null");if(j&&j.items)COL.items=j.items}catch(e){}
let COLPH={};try{COLPH=JSON.parse(localStorage.getItem("evcam_colph")||"{}")||{}}catch(e){}
function colPhSave(){try{localStorage.setItem("evcam_colph",JSON.stringify(COLPH));return true}catch(e){return false}}
const STT=["","Novo","Excelente","Bom","Regular","Para peças"];
function colPayload(){return{v:1,my:[...MY],items:COL.items,t:new Date().toISOString()}}
function colSave(){try{localStorage.setItem("evcam_col",JSON.stringify({items:COL.items}))}catch(e){}clearTimeout(colT);colT=setTimeout(async()=>{if(colDoc&&colReady){try{await colDoc.set(colPayload());colMode="cloud"}catch(e){colMode="local"}colSt()}},700)}
function colSt(){const e=$("#col-st");if(e)e.textContent=colMode=="cloud"?"Salvo na sua conta (só você vê).":"Salvo só neste navegador."}
async function colInit(){try{if(typeof claude=="undefined"||!claude.use)return;const db=await claude.use("db"),user=await claude.use("user");if(!db||!user)return;const id=await user.id();if(!id)return;const d=db.doc("data/users/"+id+"/colecao"),s=await d.get();if(s.metadata&&s.metadata.fromCache&&!s.exists)return;colDoc=d;colReady=true;colMode="cloud";if(s.exists){const x=s.data()||{};if(Array.isArray(x.my)){MY.clear();x.my.forEach(i=>B[i]&&MY.add(i));try{localStorage.setItem("evcam_my",JSON.stringify([...MY]))}catch(e){}}if(x.items&&typeof x.items=="object")COL.items=x.items;if(built){build();upd()}if(sel)info();if(!$("#col").classList.contains("hide"))colR();colSt()}}catch(e){}}
function colSum(ids){let pago=0,np=0,val=0,nv=0;ids.forEach(i=>{const d=COL.items[i]||{},x=parseFloat(d.p);if(!isNaN(x)&&x>0){pago+=x;np++}const r=pm(B[i],"br");if(r){val+=mid(r);nv++}});
return`<p>${ids.length} ${ids.length==1?"câmera":"câmeras"}${np?` · você pagou <b>R$ ${num(pago)}</b> (${np} com preço informado)`:""}${nv?` · valor estimado hoje no Brasil: cerca de <b>R$ ${num(val)}</b>`:""}</p>${nv?'<small class="sub">O valor de hoje é uma estimativa de mercado, não uma avaliação do seu exemplar.</small>':""}`}
function colPhBox(i){const f=COLPH[i];return`<div class="cph">${f?`<img src="${esc(f)}" alt="Sua foto da ${esc(B[i].n)}">`:""}<div class="tch"><button class="btn" type="button" data-cphb="${i}">${f?"Trocar foto":"Adicionar sua foto"}</button>${f?`<button class="btn" type="button" data-cphx="${i}">Remover foto</button>`:""}</div></div>`}
function colResize(file){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{URL.revokeObjectURL(u);const k=Math.min(1,640/Math.max(im.width,im.height)),cv=document.createElement("canvas");cv.width=Math.max(1,Math.round(im.width*k));cv.height=Math.max(1,Math.round(im.height*k));cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height);let q=.78,d=cv.toDataURL("image/jpeg",q);while(d.length>140000&&q>.4){q-=.1;d=cv.toDataURL("image/jpeg",q)}ok(d)};im.onerror=()=>{URL.revokeObjectURL(u);no(new Error("imagem"))};im.src=u})}
async function colBackup(){const o={v:2,app:"evolucao-das-cameras",my:[...MY].filter(i=>B[i]),items:COL.items,fotos:COLPH,t:new Date().toISOString()},d=new Date(),nm="minha-colecao-"+d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")+".json",r=await saveFile(nm,new Blob([JSON.stringify(o)],{type:"application/json"}));toast(r=="declined"?"Backup cancelado":r=="host"?"Este aplicativo não salva arquivos. Abra a página no navegador.":"Backup gerado")}
async function colRestore(file){try{const j=JSON.parse(await file.text());if(!j||!Array.isArray(j.my)||typeof j.items!="object")throw 0;let n=0;j.my.forEach(i=>{if(B[i]){MY.add(i);n++}});Object.keys(j.items||{}).forEach(i=>{if(B[i]&&j.items[i]&&typeof j.items[i]=="object"){const o={};["d","p","s","n","sn"].forEach(k=>{if(j.items[i][k]!=null)o[k]=String(j.items[i][k]).slice(0,2000)});COL.items[i]=Object.assign(COL.items[i]||{},o)}});Object.keys(j.fotos||{}).forEach(i=>{const f=j.fotos[i];if(B[i]&&typeof f=="string"&&/^data:image\/(jpeg|png|webp);base64,/.test(f)&&f.length<400000)COLPH[i]=f});svMy();colSave();colPhSave();if(built){build();upd()}colR();toast("Backup restaurado: "+n+(n==1?" câmera":" câmeras"))}catch(e){toast("Esse arquivo não parece um backup da coleção")}}
function colR(){const ids=[...MY].filter(i=>B[i]);
$("#col").innerHTML=`<div class="gw"><h2>Minha coleção</h2><p class="sub">As câmeras com ★ no mapa aparecem aqui. Guarde a data de compra, o que pagou, o estado, o número de série, uma foto sua e suas notas. <span id="col-st"></span></p>
<div class="fm2"><div class="fl"><b>Adicionar uma câmera</b><div style="display:flex;gap:8px"><input class="in" id="col-add" aria-label="Adicionar uma câmera à coleção" list="col-dl" placeholder="Comece a digitar o nome" autocomplete="off"><button class="btn p" id="col-ok">Adicionar</button></div><datalist id="col-dl">${C.map(c=>`<option value="${esc(qn(c))} (${c.y})">`).join("")}</datalist></div></div>
<div class="fm2"><div class="fl"><b>Resumo e backup</b>${colSum(ids)}<div class="tch"><button class="btn" id="col-bk" type="button">⬇ Salvar backup</button><button class="btn" id="col-rs" type="button">⬆ Restaurar backup</button><input type="file" id="col-rf" accept=".json,application/json" hidden></div><small class="sub">O backup é um arquivo .json com suas câmeras, anotações e fotos. Guarde-o para não perder nada se limpar o navegador, ou para levar a coleção a outro aparelho.</small></div></div>
<h2>${ids.length} ${ids.length==1?"câmera":"câmeras"}</h2><div class="cl">${ids.map(i=>{const c=B[i],d=COL.items[i]||{};return`<article class="rc" style="--b:${BR[c.b]}"><span class="nb">${esc(c.b)} · ${c.y}</span><h3>${esc(c.n)}</h3><span class="sub">${esc(CAT[c.l][0])} · ${esc(c.fm)} · ${esc(c.mts.join(" + "))}</span>${colPhBox(i)}<p class="sub">Hoje no Brasil: ${prange(c,"br")} ${pbadge(pm(c,"br"))}</p><div class="f2"><label>Data da compra<input class="in" type="date" data-ci="${i}" data-f="d" value="${esc(d.d||"")}"></label><label>Preço pago (R$)<input class="in" type="number" min="0" step="1" data-ci="${i}" data-f="p" value="${esc(d.p||"")}"></label></div><label>Estado<select class="sl" data-ci="${i}" data-f="s">${STT.map(x=>`<option value="${x}"${x==(d.s||"")?" selected":""}>${x||"—"}</option>`).join("")}</select></label><label>Número de série<input class="in" data-ci="${i}" data-f="sn" value="${esc(d.sn||"")}" placeholder="Opcional" autocomplete="off"></label><label>Notas<textarea class="in" data-ci="${i}" data-f="n" placeholder="Onde comprou, lentes que acompanham, defeitos, filmes que gosta de usar…">${esc(d.n||"")}</textarea></label><div class="ac"><button class="btn p" data-tg="${i}">Ver no mapa</button><button class="btn" data-cmp="${i}">Comparar</button><button class="btn" data-rm="${i}">Remover ★</button></div></article>`}).join("")||'<p class="sub">Nenhuma câmera ainda. Marque uma com ☆ na ficha do mapa ou adicione acima.</p>'}</div></div>`;colSt()}
document.addEventListener("click",e=>{const t=e.target;let b;
if(b=t.closest("[data-cphb]")){const f=$("#col-pf");f.dataset.for=b.dataset.cphb;f.value="";f.click();return}
if(b=t.closest("[data-cphx]")){delete COLPH[b.dataset.cphx];colPhSave();colR();return}
if(t.id=="col-bk"){colBackup();return}if(t.id=="col-rs"){$("#col-rf").value="";$("#col-rf").click()}});
document.addEventListener("change",async e=>{const t=e.target;if(t.id=="col-pf"&&t.files[0]&&B[t.dataset.for]){try{COLPH[t.dataset.for]=await colResize(t.files[0]);if(!colPhSave()){delete COLPH[t.dataset.for];toast("Sem espaço no navegador para guardar essa foto")}colR()}catch(err){toast("Não consegui abrir essa imagem")}}
else if(t.id=="col-rf"&&t.files[0])colRestore(t.files[0])});
document.addEventListener("input",e=>{const t=e.target;if(t.dataset&&t.dataset.ci){(COL.items[t.dataset.ci]=COL.items[t.dataset.ci]||{})[t.dataset.f]=t.value;colSave()}});
document.addEventListener("click",e=>{const t=e.target;if(t.id=="col-ok"){const v=$("#col-add").value.trim(),c=C.find(x=>(qn(x)+" ("+x.y+")")==v)||C.find(x=>norm(qn(x))==norm(v));if(!c){$("#col-add").setCustomValidity("Escolha um nome da lista");$("#col-add").reportValidity();setTimeout(()=>$("#col-add").setCustomValidity(""),1500);return}MY.add(c.id);svMy();if(built){build();upd()}colR();toast(c.n+" adicionada à coleção");return}
const r=t.closest("[data-rm]");if(r){const id=r.dataset.rm;MY.delete(id);svMy();if(built){build();upd()}colR();toast("Removida da coleção: "+B[id].n,["Desfazer",()=>{MY.add(id);svMy();colSave();if(built){build();upd()}colR()}])}});

/* ===== abas ===== */
function tabHook(k){if(k=="lens")(window.lnTab||lensR)();else if(k=="buy")buyForm();else if(k=="col")colR();else if(k=="lst")ltCtl()}
document.addEventListener("click",e=>{const m=e.target.closest("[data-mt]");if(m){goMount(m.dataset.mt);return}const l=e.target.closest("[data-lensfor]");if(l){const c=B[l.dataset.lensfor];if(c&&FLM[c.mts[0]])LS.b=c.mts[0];if(window.lnFor&&window.lnFor(c))return;tab("lens");return}
const t=e.target.closest("[data-tg]");if(t&&!$("#modal").hidden)$("#modal").hidden=true});

/* ===== Fundação das marcas ===== */
function coModal(i){const o=CO[i],cs=C.filter(c=>c.b===o.b).sort((a,b)=>a.y-b.y).slice(0,4);$("#mc").innerHTML=`<div class="mh"><b>Fundação da marca</b><button class="btn" data-x>Fechar</button></div><div class="mo2"><h3 style="color:${BR[o.b]}">${esc(o.b)} · ${o.y}</h3><p><b>${esc(o.n)}</b></p><p>${esc(o.d)}</p><p class="sub">${o.v?"Data conferida em fonte: "+esc(o.v)+".":"Data de referência, a conferir."}</p><p class="sub">Primeiras câmeras no mapa:</p><div class="tch">${cs.map(c=>`<button class="cc" data-tg="${c.id}" style="--b:${BR[c.b]}">${esc(c.n)}<small>${c.y}</small></button>`).join("")}</div><button class="btn" data-tlj="${o.y}|${esc(o.b)}">Ver na linha do tempo</button></div>`;$("#modal").hidden=false}
document.addEventListener("click",e=>{const f=e.target.closest(".fo[data-co]");if(f){coModal(+f.dataset.co);return}const j=e.target.closest("[data-tlj]");if(j){const[y,b]=j.dataset.tlj.split("|");$("#modal").hidden=true;tab("tl");TB="";tlr();requestAnimationFrame(()=>{const el=[...document.querySelectorAll("#tl .te")].find(x=>x.querySelector(".ty").textContent==y&&x.querySelector(".tbn").textContent==b);if(el)el.scrollIntoView({block:"center",behavior:"smooth"})})}});
document.addEventListener("keydown",e=>{const f=e.target.closest&&e.target.closest(".fo[data-co]");if(f&&(e.key=="Enter"||e.key==" ")){e.preventDefault();coModal(+f.dataset.co)}});
/* ===== Parte 4: exportação para Excel (.xlsx escrito à mão, sem bibliotecas) ===== */
const U8=new TextEncoder();
const CRCT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(b){let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRCT[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
function zipStore(files){const parts=[],cen=[];let off=0;const n=new Date(),dt=((n.getFullYear()-1980)<<9)|((n.getMonth()+1)<<5)|n.getDate(),tm=(n.getHours()<<11)|(n.getMinutes()<<5)|(n.getSeconds()>>1);
files.forEach(f=>{const nm=U8.encode(f.n),d=f.d,crc=crc32(d),sz=d.length;const lh=new DataView(new ArrayBuffer(30));lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);lh.setUint16(10,tm,true);lh.setUint16(12,dt,true);lh.setUint32(14,crc,true);lh.setUint32(18,sz,true);lh.setUint32(22,sz,true);lh.setUint16(26,nm.length,true);parts.push(new Uint8Array(lh.buffer),nm,d);
const ch=new DataView(new ArrayBuffer(46));ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint16(12,tm,true);ch.setUint16(14,dt,true);ch.setUint32(16,crc,true);ch.setUint32(20,sz,true);ch.setUint32(24,sz,true);ch.setUint16(28,nm.length,true);ch.setUint32(42,off,true);cen.push(new Uint8Array(ch.buffer),nm);off+=30+nm.length+sz});
const cs=cen.reduce((a,b)=>a+b.length,0),ed=new DataView(new ArrayBuffer(22));ed.setUint32(0,0x06054b50,true);ed.setUint16(8,files.length,true);ed.setUint16(10,files.length,true);ed.setUint32(12,cs,true);ed.setUint32(16,off,true);
return new Blob([...parts,...cen,new Uint8Array(ed.buffer)],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"})}
const colL=i=>{let s="";i++;while(i>0){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s};
const xe=s=>String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
/* estilos: 0 normal, 1 cabeçalho, 2 link, 3 quebra de linha, 4 amarelo (para você preencher), 5 laranja (a conferir), 6 verde (conferido), 7 número inteiro */
function cellX(v,r,c,st){const ref=colL(c)+(r+1),s=st?` s="${st}"`:"";if(v==null||v==="")return st?`<c r="${ref}"${s}/>`:"";if(typeof v=="number")return`<c r="${ref}"${s}><v>${v}</v></c>`;if(typeof v=="object"&&v.f)return`<c r="${ref}"${s}${v.n?"":' t="str"'}><f>${xe(v.f)}</f><v>${xe(v.v)}</v></c>`;return`<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${xe(v)}</t></is></c>`}
function sheetX(rows,o){o=o||{};const nc=Math.max(...rows.map(r=>r.length)),cw=(o.w||[]).map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join("");
const body=rows.map((r,i)=>`<row r="${i+1}"${i==0&&o.hdr?' ht="30" customHeight="1"':""}>${r.map((v,j)=>cellX(v,i,j,i==0&&o.hdr?1:(o.cs&&o.cs(i,j,v))||0)).join("")}</row>`).join("");
const pane=o.fz?`<sheetViews><sheetView workbookViewId="0"><pane${o.fz[0]?` xSplit="${o.fz[0]}"`:""} ySplit="${o.fz[1]}" topLeftCell="${colL(o.fz[0])+(o.fz[1]+1)}" activePane="${o.fz[0]?"bottomRight":"bottomLeft"}" state="frozen"/></sheetView></sheetViews>`:"";
const dv=o.dv?`<dataValidations count="${o.dv.length}">${o.dv.map(d=>`<dataValidation type="list" allowBlank="1" showErrorMessage="1" sqref="${d[0]}"><formula1>"${xe(d[1])}"</formula1></dataValidation>`).join("")}</dataValidations>`:"";
return`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${pane}${cw?`<cols>${cw}</cols>`:""}<sheetData>${body}</sheetData>${o.af?`<autoFilter ref="A1:${colL(nc-1)}${rows.length}"/>`:""}${dv}</worksheet>`}
const STY=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><u/><sz val="11"/><color rgb="FF0563C1"/><name val="Calibri"/></font></fonts><fills count="6"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1F2937"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFF2CC"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFCE4D6"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE2EFDA"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="8"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="3" borderId="0" xfId="0" applyFill="1"/><xf numFmtId="0" fontId="0" fillId="4" borderId="0" xfId="0" applyFill="1"/><xf numFmtId="0" fontId="0" fillId="5" borderId="0" xfId="0" applyFill="1"/><xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
function xlsx(sheets){const NS='xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"',R='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const wb=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook ${NS} xmlns:r="${R}"><sheets>${sheets.map((s,i)=>`<sheet name="${xe(s.name)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join("")}</sheets>${sheets.some(s=>s.af)?`<definedNames>${sheets.map((s,i)=>s.af?`<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${xe(s.name)}'!$A$1:$${colL(s.nc-1)}$${s.nr}</definedName>`:"").join("")}</definedNames>`:""}<calcPr fullCalcOnLoad="1"/></workbook>`;
const rels=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((s,i)=>`<Relationship Id="rId${i+1}" Type="${R}/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join("")}<Relationship Id="rId${sheets.length+1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`;
const ct=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${sheets.map((s,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`;
const root=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`;
const f=[["[Content_Types].xml",ct],["_rels/.rels",root],["xl/workbook.xml",wb],["xl/_rels/workbook.xml.rels",rels],["xl/styles.xml",STY],...sheets.map((s,i)=>["xl/worksheets/sheet"+(i+1)+".xml",s.xml])].map(([n,t])=>({n,d:U8.encode(t)}));return zipStore(f)}
const lnk=(u,t)=>({f:`HYPERLINK("${u.replace(/"/g,"%22")}","${t}")`,v:t});
function buildBook(list){const H=["Marca","Modelo","Ano","Categoria","Nível","Raridade","Formato","Encaixe","Objetiva (lente fixa)","Sensor / filme","Disparo","Outros nomes","Descrição","Família","Vem de","Concorrentes","Brasil: mín (R$)","Brasil: máx (R$)","Brasil: selo","Japão: mín (¥)","Japão: máx (¥)","Japão: selo","EUA: mín (US$)","EUA: máx (US$)","EUA: selo","Fonte dos preços vistos","Status","Fonte da conferência","Procurar: Google","Procurar: OLX","Procurar: Enjoei","Procurar: Mercado Livre","Conferido por você?","Observações"];
const rows=[H];list.forEach((c,i)=>{const q=qn(c),pr3=["br","jp","us"].map(k=>pm(c,k)),fp=pr3.map((r,x)=>r&&r.conf=="v"?MKB[["br","jp","us"][x]].n+": "+r.a.map(a=>a.fonte+" ("+a.data+")").join("; "):"").filter(Boolean).join(" | "),e=encodeURIComponent(q);rows.push([c.b,c.n,c.y,CAT[c.l][0],TN[c.tr],RRN[c.rr],c.fm,c.mts.join(" + "),c.fixed?c.lens:"",c.s,c.f,c.o,c.d,L[c.fam][0],c.p&&B[c.p]?B[c.p].n:"",(RV[c.id]||[]).map(k=>B[k].b+" "+B[k].n+" ("+B[k].y+")").join("; "),...pr3.flatMap(r=>r?[r.lo,r.hi,r.conf=="v"?"Visto":"Estimado"]:["","",""]),fp,vtxt(c),VER[c.id]?VS[VER[c.id]]:"",lnk("https://www.google.com/search?q="+encodeURIComponent(q+" usada comprar"),"Google"),lnk("https://www.olx.com.br/brasil?q="+e,"OLX"),lnk("https://www.enjoei.com.br/s?q="+e,"Enjoei"),lnk("https://lista.mercadolivre.com.br/"+slug(q),"Mercado Livre"),"",""])});
const n=list.length+1,cams={name:"Câmeras",nr:n,nc:H.length,af:1,xml:sheetX(rows,{hdr:1,af:1,fz:[2,1],w:[12,28,7,20,14,13,22,26,30,20,26,60,24,22,40,11,11,10,11,11,10,11,11,10,44,12,30,14,12,12,18,18,34],cs:(i,j,v)=>j>=31?4:j>=27?2:j==25?(v=="Conferido"?6:5):(j==15||j==16||j==18||j==19||j==21||j==22)?7:(j==11||j==14||j==24)?3:0,dv:[[`AF2:AF${n}`,"Sim,Não,Corrigir"]]})};
const cr=[["Modelo","Campo","Antes","Depois","Fonte ou motivo"],...CORR];
const co=[["Marca","Ano","Nome na fundação","Descrição","Status","Fonte"],...CO.map(o=>[o.b,o.y,o.n,o.d,o.v?"Conferido":"A conferir",o.v])];
const en=[["Encaixe","Flange (mm)","Cobre sensor até (diagonal, mm)","Anel de abertura","Câmeras no mapa","Observação"],...FL.map(x=>[x[0],x[1],x[2],x[3]?"Sim":"Não",MC[x[0]]||0,"Valores aproximados, de referência: conferir antes de comprar adaptador"])];
const mine=[["Marca","Modelo","Ano","Data da compra","Preço pago (R$)","Estado","Número de série","Notas"],...[...MY].filter(i=>B[i]).map(i=>{const c=B[i],d=COL.items[i]||{};return[c.b,c.n,c.y,d.d||"",d.p!==""&&d.p!=null&&!isNaN(+d.p)?+d.p:"",d.s||"",d.sn||"",d.n||""]})];
const d=new Date(),ds=d.toLocaleDateString("pt-BR");
const rd=[["Item","Valor"],["Gerado em",ds],["Cotação US$ para R$",DOL],["Cotação US$ para ¥",FXL.jp],["Data das cotações",PCB.data||FXD],["Câmeras nesta planilha",list.length],["Conferidas em fonte",list.filter(c=>VER[c.id]).length],["A conferir",list.filter(c=>!VER[c.id]).length],["",""],["Como usar","Na aba Câmeras, as colunas amarelas são para você: marque Sim, Não ou Corrigir em \"Conferido por você?\" e anote em Observações. Filtre por Status para ver só as que ainda precisam de conferência."],["Preços","Cada câmera tem três preços de usado: Brasil (R$), Japão (¥) e EUA (US$). Selo Visto: há anúncio ou preço de loja desse modelo naquele mercado (fonte e data na coluna Fonte dos preços vistos). Selo Estimado: calculado a partir do preço de referência dos EUA × câmbio × fator do tipo de câmera. Os valores não incluem frete nem imposto de importação, que costumam somar de 60% a 100% numa compra no exterior."],["Conferido","O ano de lançamento bate com a fonte indicada. Os demais campos (sensor, descrição, preço) são de referência."],["A conferir","Dado de referência, ainda sem checagem em fonte. Não trate como definitivo."],["Aba Correções","Ajustes já feitos nesta rodada de conferência."],["Aba Empresas","Datas de fundação das marcas, com o status de conferência."],["Aba Encaixes","Flange e cobertura de sensor usados na aba Lentes."]];
const pv=[["Câmera","Mercado","Mín","Máx","Moeda","Fonte","Data","Link","Observação"],...(PD.ancoras||[]).map(a=>[B[a.id]?B[a.id].b+" "+B[a.id].n:a.id,MKB[a.m].n,a.min,a.max,MKB[a.m].s,a.fonte,a.data,a.url&&/^https:\/\//.test(a.url)?lnk(a.url,"Abrir"):"",a.obs||""])];
const shs=[cams,{name:"Correções",nr:cr.length,nc:5,xml:sheetX(cr,{hdr:1,w:[22,12,28,36,46]})},{name:"Empresas",nr:co.length,nc:6,xml:sheetX(co,{hdr:1,w:[14,8,30,90,12,32],cs:(i,j)=>j==3?3:0})},{name:"Encaixes",nr:en.length,nc:6,xml:sheetX(en,{hdr:1,w:[26,12,30,16,16,60]})},{name:"Preços vistos",nr:pv.length,nc:9,xml:sheetX(pv,{hdr:1,w:[34,10,10,10,8,30,22,10,50],cs:(i,j)=>j==7?2:j==8?3:0})},{name:"Minha coleção",nr:mine.length,nc:8,xml:sheetX(mine,{hdr:1,w:[14,28,8,16,16,14,20,60],cs:(i,j)=>j==7?3:0})},{name:"Leia-me",nr:rd.length,nc:2,xml:sheetX(rd,{hdr:1,w:[34,110],cs:(i,j,v)=>j==1?3:0})}];
return xlsx(shs)}
async function saveFile(name,blob){try{if(typeof claude!="undefined"&&claude.use){const d=await claude.use("downloads");if(d){try{await d.save({filename:name,data:blob});return"saved"}catch(e){if(e&&e.code=="declined")return"declined";if(e&&e.code=="host_unavailable")return"host"}}}}catch(e){}
const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);return"fallback"}
function xlModal(msg){const n=C.filter(ok).length,f=n<C.length;$("#mc").innerHTML=`<div class="mh"><b>Exportar para Excel</b><button class="btn" data-x>Fechar</button></div><div class="mo2"><p>Planilha .xlsx com todas as informações das câmeras, em colunas, mais as abas de correções, empresas, encaixes e a sua coleção. Tem colunas amarelas para você marcar o que já conferiu.</p><div class="tch"><button class="btn p" data-xo="all">Todas as ${C.length} câmeras</button>${f?`<button class="btn" data-xo="flt">Só as ${n} filtradas</button>`:""}</div><p class="sub" id="xl-st" role="status">${msg||""}</p></div>`;$("#modal").hidden=false}
document.addEventListener("click",async e=>{if(e.target.id=="xl"){xlModal();return}const b=e.target.closest("[data-xo]");if(!b)return;const list=b.dataset.xo=="flt"?C.filter(ok):C,st=$("#xl-st");st.textContent="Gerando a planilha…";try{const blob=buildBook([...list].sort((a,b)=>a.b.localeCompare(b.b)||a.y-b.y)),d=new Date(),nm="evolucao-das-cameras-"+d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")+".xlsx",r=await saveFile(nm,blob);st.textContent=r=="declined"?"Download cancelado.":r=="host"?"Este aplicativo não salva arquivos. Abra a página no navegador ou no computador.":"Planilha gerada ("+list.length+" câmeras). Se o download não começou, confirme a caixa de salvamento.";if(r=="saved"||r=="fallback")toast("Planilha gerada: "+list.length+" câmeras")}catch(err){st.textContent="Não consegui gerar a planilha: "+(err&&err.message||err)}});

/* ===== inicialização ===== */
guide();tlr();colInit();

/* ===== V13: UX (acessibilidade, toque, navegação, feedback) ===== */
(function(){
const qa=(s,r)=>[...(r||document).querySelectorAll(s)];
const app=$("#app"),md=$("#modal"),mc=$("#mc");
window.__ct="tree";

/* ---------- aviso (toast) ---------- */
let tt;
window.toast=function(msg,act){const t=$("#toast");t.textContent="";const s=document.createElement("span");s.textContent=msg;t.append(s);
 if(act){const b=document.createElement("button");b.type="button";b.textContent=act[0];b.onclick=()=>{t.classList.remove("on");act[1]()};t.append(b)}
 t.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("on"),act?6500:3200)};

/* ---------- abas: aria-current, título, histórico (voltar funciona), marco principal ---------- */
const TT={tree:"Mapa",lst:"Lista",tl:"Linha do tempo",lens:"Lentes",buy:"Busca ideal",col:"Minha coleção",wsh:"Desejos",jogo:"Fotografar",guide:"Guia"};
const MAIN={tree:".wrap",lst:"#lst",tl:"#tl",lens:"#lens",buy:"#buy",col:"#col",wsh:"#wsh",jogo:"#jogo",guide:"#guide"};
const _tab=window.tab;
window.tab=function(k,np){
 const ch=k!==window.__ct;window.__ct=k;_tab(k);
 qa(".tab").forEach(b=>b.dataset.tab==k?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"));
 qa("[role=main]").forEach(e=>e.removeAttribute("role"));const m=$(MAIN[k]);if(m)m.setAttribute("role","main");
 document.title=k=="tree"?"Minha Câmera · compare câmeras, lentes e preços":((window.TITULOS&&TITULOS[k])||TT[k])+" · Minha Câmera";
 if(!np&&ch){try{history.pushState(null,"","#"+enc())}catch(e){}}
};
addEventListener("popstate",()=>{if(app.classList.contains("hide"))return;const t=window.tAtual?tAtual():(new URLSearchParams(location.hash.slice(1)).get("t")||"tree");if(TABS[t]&&t!=window.__ct)window.tab(t,true)});
$("#skip").onclick=e=>{e.preventDefault();const k=window.__ct,el=k=="tree"?$("#tree"):$(TABS[k][0]);el.setAttribute("tabindex","-1");el.focus()};

/* ---------- janela (modal): foco, fundo inerte, devolve o foco ---------- */
let opener=null;
const shell=()=>qa("#app > *").filter(e=>e!==md&&e.id!="toast");
new MutationObserver(()=>{
 if(!md.hidden){opener=document.activeElement;const h=mc.querySelector(".mh b,h3,h2");if(h){h.id="mdt";md.setAttribute("aria-labelledby","mdt")}
  shell().forEach(e=>e.inert=true);
  setTimeout(()=>{const f=mc.querySelector("button,[href],input,select,textarea");if(f)f.focus();else{mc.tabIndex=-1;mc.focus()}},40)}
 else{shell().forEach(e=>e.inert=false);if(opener&&document.contains(opener)&&opener.getClientRects().length)try{opener.focus()}catch(e){}opener=null}
}).observe(md,{attributes:true,attributeFilter:["hidden"]});

/* ---------- filtros ativos, contador no botão, estado vazio ---------- */
function afs(){
 const el=$("#afs");if(!el)return;const a=[];
 const qv=($("#q").value||"").trim();if(qv)a.push(["q:",'Busca: “'+qv+'”']);
 [...S.m].forEach(k=>a.push(["m:"+k,k]));
 [...S.c].forEach(k=>a.push(["c:"+k,CAT[k][0].replace(/ \(.*\)/,"")]));
 [...S.r].forEach(k=>a.push(["r:"+k,"Nível: "+TN[k]]));
 [...S.rr].forEach(k=>a.push(["rr:"+k,"Raridade: "+RRN[k]]));
 [...S.f].forEach(k=>a.push(["f:"+k,k]));
 [...S.mt].forEach(k=>a.push(["mt:"+k,k]));
 if(S.v.size)a.push(["v:1","Com concorrente"]);
 if(S.mn)a.push(["mn:","★ Minhas"]);
 if(S.a!=YMIN||S.b!=YMAX)a.push(["y:",S.a+"–"+S.b]);
 el.classList.toggle("hide",!a.length);
 el.innerHTML=a.length?'<span class="afl">Filtros ativos:</span>'+a.map(([k,l])=>`<button type="button" class="af" data-af="${esc(k)}" aria-label="Remover filtro: ${esc(l)}">${esc(l)}</button>`).join(""):"";
 const open=!$("#fg").classList.contains("hide"),f=$("#ft");
 f.textContent="Filtros"+(a.length?" ("+a.length+")":"")+(open?" ▴":" ▾");f.setAttribute("aria-expanded",open)}
function emp(){$("#empty").classList.toggle("hide",C.some(ok))}
const _upd=window.upd;
window.upd=function(){const r=_upd.apply(this,arguments);try{afs();emp()}catch(e){}return r};

document.addEventListener("click",e=>{
 const t=e.target;
 if(t.id=="ft"){setTimeout(afs,0);return}
 const b=t.closest(".af");
 if(b){const i=b.dataset.af.indexOf(":"),s=b.dataset.af.slice(0,i),k=b.dataset.af.slice(i+1);
  if(s=="q"){const q=$("#q");q.value="";q.oninput({target:q})}
  else if(s=="y"){S.a=YMIN;S.b=YMAX;$("#y0").value=YMIN;$("#y1").value=YMAX;$("#yl").textContent=YMIN+"–"+YMAX;ds();go()}
  else{const c=qa(".ch[data-s]").find(x=>x.dataset.s==s&&(x.dataset.k||"")==k);if(c)c.click()}
  const n=$(".af");(n||$("#ft")).focus();return}
 if(t.id=="emc"){$("#clr").click();return}
 const fe=t.closest("[data-fe]");
 if(fe){const g=$("#fe"),on=g.classList.toggle("fold");fe.textContent=on?"Mostrar todos ("+qa("#fe .ch").length+")":"Mostrar menos";fe.setAttribute("aria-expanded",!on);return}
 /* fecha o painel de filtros ao clicar fora da barra */
 if(!$("#fg").classList.contains("hide")&&!t.closest(".tb"))$("#ft").click();
});

/* ---------- legenda e "ir para" ---------- */
$("#cj").insertAdjacentHTML("beforeend",
 `<button type="button" class="pi2" data-cj="f">Fundação das marcas <small>${CO.length}</small></button>`+
 CAT.map((c,i)=>`<button type="button" class="pi2" data-cj="${i}"><span style="color:color-mix(in srgb,${c[1]} 55%,var(--fg));font-weight:600">${esc(c[0])}</span><small>${C.filter(x=>x.l===i).length}</small></button>`).join(""));
let popBtn=null;
function closePops(){qa(".pop").forEach(p=>p.classList.add("hide"));["#lgb","#cjb"].forEach(i=>$(i).setAttribute("aria-expanded","false"))}
function openPop(id,btn){const p=$(id),was=!p.classList.contains("hide");closePops();if(was)return;
 $("#tw").style.setProperty("--zbh",$("#zb").offsetHeight+"px");p.style.setProperty("--zbh",$("#zb").offsetHeight+"px");
 p.classList.remove("hide");btn.setAttribute("aria-expanded","true");popBtn=btn;const f=p.querySelector("button");if(f&&id=="#cj")f.focus()}
document.addEventListener("click",e=>{
 const t=e.target;
 if(t.id=="lgb"){openPop("#leg",t);return}
 if(t.id=="cjb"){openPop("#cj",t);return}
 const j=t.closest("[data-cj]");
 if(j){const y=j.dataset.cj=="f"?FB[0]:LY[+j.dataset.cj][0];$("#tree").scrollTo({top:Math.max(0,26+y*Z-6),behavior:"smooth"});closePops();return}
 if(!t.closest(".pop,#zb"))closePops();
});
$("#rul").addEventListener("click",e=>{const s=e.target.closest("span");if(s)jump(+s.textContent)});

/* ---------- grupos de botões com nome ---------- */
function groups(){
 qa("#fg .grp[id]").forEach(g=>{const lb=g.previousElementSibling;if(lb&&lb.classList.contains("lb")){g.setAttribute("role","group");g.setAttribute("aria-label",lb.textContent.trim())}});
 qa(".fm2 .fl").forEach(f=>{const b=f.querySelector(":scope>b"),g=f.querySelector(".grp");if(b&&g){g.setAttribute("role","group");g.setAttribute("aria-label",b.textContent.trim())}})}
const _th=window.tabHook;
window.tabHook=function(k){if(_th)_th(k);groups()};
groups();$(".wrap").setAttribute("role","main");

/* ---------- tema: automático, claro, escuro ---------- */
const ICO={
 auto:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 010 18z" fill="currentColor"/></svg>',
 light:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
 dark:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/></svg>'};
const NM={auto:"automático",light:"claro",dark:"escuro"};
const root=document.documentElement,th0=root.getAttribute("data-theme");
let thm="auto";try{thm=localStorage.getItem("evcam_th")||"auto"}catch(e){}
if(!ICO[thm])thm="auto";
function setTh(m,save){thm=m;if(m=="auto"){th0?root.setAttribute("data-theme",th0):root.removeAttribute("data-theme")}else root.setAttribute("data-theme",m);
 if(save)try{localStorage.setItem("evcam_th",m)}catch(e){}
 const b=$("#thb");b.innerHTML=ICO[m];b.setAttribute("aria-label","Tema: "+NM[m]+". Alternar");b.title="Tema: "+NM[m]}
$("#thb").onclick=()=>{const n={auto:"light",light:"dark",dark:"auto"}[thm];setTh(n,true);toast("Tema "+NM[n])};
setTh(thm,false);

/* ---------- teclado: "/" busca; Esc fecha camadas ---------- */
document.addEventListener("keydown",e=>{
 const tg=e.target,typing=tg&&(/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)||tg.isContentEditable);
 if(e.key==="Escape"&&md.hidden){
  if(qa(".pop").some(p=>!p.classList.contains("hide"))){closePops();if(popBtn)popBtn.focus();e.stopPropagation();return}
  if(!$("#fg").classList.contains("hide")){$("#ft").click();$("#ft").focus();e.stopPropagation();return}
 }
 if(e.key==="/"&&!typing&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!app.classList.contains("hide")&&md.hidden){
  e.preventDefault();if(window.__ct!="tree")window.tab("tree");const q=$("#q");q.focus();q.select()}
},true);

/* ---------- mapa: um único ponto de Tab (roving) e setas espaciais ---------- */
function rove(){
 const ns=qa(".n"),fo=qa(".fo"),ae=document.activeElement,foc=ae&&ae.closest&&ae.closest(".n,.fo");
 const a=foc||ns.find(n=>n.dataset.id==sel)||ns.find(n=>!n.classList.contains("d"))||ns[0];
 ns.forEach(n=>n.tabIndex=n===a?0:-1);fo.forEach(f=>f.tabIndex=f===a?0:-1)}
const _build=window.build;
window.build=function(){const r=_build.apply(this,arguments);rove();return r};
const _upd2=window.upd;
window.upd=function(){const r=_upd2.apply(this,arguments);rove();return r};
document.addEventListener("focusin",e=>{const n=e.target.closest&&e.target.closest(".n,.fo");if(!n)return;
 qa(".n[tabindex='0'],.fo[tabindex='0']").forEach(x=>{if(x!==n)x.tabIndex=-1});n.tabIndex=0});
document.addEventListener("keydown",e=>{
 if(!/^Arrow(Left|Right|Up|Down)$/.test(e.key)||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||sel||!md.hidden)return;
 const cur=e.target.closest&&e.target.closest(".n,.fo");if(!cur)return;
 const cr=cur.getBoundingClientRect(),cx=cr.left+cr.width/2,cy=cr.top+cr.height/2;let best=null,bs=1e9;
 qa(".n:not(.d),.fo:not(.d)").forEach(n=>{if(n===cur)return;const r=n.getBoundingClientRect(),dx=r.left+r.width/2-cx,dy=r.top+r.height/2-cy;
  let p,q;if(e.key=="ArrowRight"){p=dx;q=Math.abs(dy)}else if(e.key=="ArrowLeft"){p=-dx;q=Math.abs(dy)}else if(e.key=="ArrowDown"){p=dy;q=Math.abs(dx)}else{p=-dy;q=Math.abs(dx)}
  if(p<=4)return;const sc=p+q*2;if(sc<bs){bs=sc;best=n}});
 if(best){e.preventDefault();e.stopPropagation();best.focus()}
},true);
rove();

/* ---------- link direto: abre na aba/câmera pedida, sem a tela inicial ---------- */
(function(){
 const q=new URLSearchParams(location.hash.slice(1)),t=window.tAtual?tAtual():(q.has("w")?"wsh":q.get("t"));   /* #w=… é uma lista de desejos compartilhada (10-desejos.js) */
 const deep=(t&&TABS[t]&&t!="tree")||q.get("s");
 if(deep){$("#hero").classList.add("gone");Promise.resolve().then(()=>{$("#open").click();if(t&&TABS[t]&&t!="tree")window.tab(t,true);try{history.replaceState(null,"","#"+enc())}catch(e){}})}   /* depois que todos os módulos carregaram (preços, lista, fotos) */
 else if(innerWidth>600)setTimeout(()=>{try{$("#open").focus({preventScroll:true})}catch(e){}},900);
})();
})();
/* ===== Preços por mercado: Brasil, Japão e EUA ===== */
/* Dados em dados/precos.json: câmbio, fatores por tipo de câmera e "âncoras" (preços vistos em anúncios reais).
   Quando existe uma âncora para o modelo naquele mercado, o preço é "visto" (✓). Sem âncora, ele é estimado (≈):
   preço base dos EUA × câmbio × fator do tipo de câmera naquele mercado. */
const PD=DADOS.precos||{},PCB=PD.cambio||{};
const MKT=[{k:"br",n:"Brasil",s:"R$",de:"no mercado brasileiro (OLX, Mercado Livre, Enjoei)"},{k:"jp",n:"Japão",s:"¥",de:"no mercado japonês (lojas de usados e marketplaces)"},{k:"us",n:"EUA",s:"US$",de:"no mercado americano (KEH, MPB, eBay)"}];
const MKB={};MKT.forEach(m=>MKB[m.k]=m);
const FXL={us:1,br:DOL,jp:PCB.JPY||150};            // moeda local por US$
const SEGN={mf:"Médio formato",inst:"Instantâneas",cl:"Clássicas (caixa, fole, TLR)",leica:"Leica de filme",tele:"Telemétricas",cf:"Compactas de filme",slr:"SLR de filme",dslr1:"DSLR até 2011",dslr2:"DSLR de 2012 em diante",mir1:"Mirrorless até 2015",mir2:"Mirrorless de 2016 em diante",cd1:"Compactas digitais até 2011",cd2:"Compactas digitais de 2012 em diante"};
function seg(c){if(c.fm=="Médio formato")return"mf";if(c.l==7)return"inst";if(c.l==0)return"cl";if(c.b=="Leica"&&c.l<4)return"leica";if(c.l==1)return"tele";if(c.l==2)return"cf";if(c.l==3)return"slr";if(c.l==4)return c.y<2012?"dslr1":"dslr2";if(c.l==5)return c.y<2016?"mir1":"mir2";return c.y<2012?"cd1":"cd2"}
const ANC={};(PD.ancoras||[]).forEach(a=>{(ANC[a.id+"|"+a.m]=ANC[a.id+"|"+a.m]||[]).push(a)});
function rndP(v,k){const s=k=="jp"?(v<10000?500:v<100000?1000:5000):k=="us"?(v<100?5:v<1000?10:50):(v<1000?10:v<5000?50:100);return Math.max(s,Math.round(v/s)*s)}
const PCACHE={};
/* devolve {lo,hi,conf:"v"|"e",a:[âncoras],seg,f} em moeda local, ou null */
function pm(c,k){const key=c.id+"|"+k;if(key in PCACHE)return PCACHE[key];let r=null;const as=ANC[key];
if(as){const lo=Math.min(...as.map(a=>a.min)),hi=Math.max(...as.map(a=>a.max));r={lo,hi,conf:"v",a:as,seg:seg(c)}}
else{const p=prr(c);if(p){const s=seg(c),f=((PD.fatores||{})[s]||{})[k],fx=f==null?1:f;r={lo:rndP(p[0]*FXL[k]*fx,k),hi:rndP(p[1]*FXL[k]*fx,k),conf:"e",seg:s,f:fx}}}
return PCACHE[key]=r}
const toBRL=(v,k)=>k=="br"?v:v/FXL[k]*DOL;
const mid=(r)=>(r.lo+r.hi)/2,rbrl=v=>v<1000?Math.round(v/10)*10:Math.round(v/50)*50;
function pbrl(c,k){const r=pm(c,k);return r?toBRL(mid(r),k):null}                // R$ equivalente (para ordenar e filtrar)
function pfmt(v,k){const m=MKB[k];return m.s+" "+Math.round(v).toLocaleString("pt-BR")}
function prange(c,k){const r=pm(c,k);if(!r)return"—";return r.lo==r.hi?pfmt(r.lo,k):pfmt(r.lo,k)+" a "+Math.round(r.hi).toLocaleString("pt-BR")}
function pbadge(r,short){if(!r)return"";return r.conf=="v"?`<span class="vb ok" title="Preço visto em anúncios ou lojas">${short?"":"✓ "}visto</span>`:`<span class="vb es" title="Preço estimado, sem anúncio conferido para este modelo">${short?"":"≈ "}estimado</span>`}
function psrc(r){if(!r||r.conf!="v")return"";const a=r.a[0];const lk=a.url&&/^https:\/\//.test(a.url)?`<a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer">${esc(a.fonte)}</a>`:esc(a.fonte);return` <small class="sub">${lk}, ${esc(a.data)}${a.obs?" · "+esc(a.obs):""}</small>`}
/* bloco da ficha */
function pxBlock(c){const rows=MKT.map(m=>{const r=pm(c,m.k);if(!r)return`<div class="pr"><b>${m.n}</b><span>sem estimativa</span></div>`;
const eq=m.k=="br"?"":` <small class="sub">≈ R$ ${rbrl(toBRL(mid(r),m.k)).toLocaleString("pt-BR")}</small>`;
return`<div class="pr"><b>${m.n}</b><span>${prange(c,m.k)}${eq}</span>${pbadge(r)}${psrc(r)}</div>`}).join("");
return`<div class="pm">${rows}</div><button class="lk" data-px type="button">Como calculamos os preços</button>`}
/* texto simples (comparação e planilha) */
function ptxt(c,k){const r=pm(c,k);return r?prange(c,k)+(r.conf=="v"?" ✓":" ≈"):"—"}
/* janela explicativa */
function pxModal(){const fx=PD.fatores||{},an=PD.ancoras||[];const nA={};an.forEach(a=>{const s=a.seg||(B[a.id]?seg(B[a.id]):"");nA[s+"|"+a.m]=(nA[s+"|"+a.m]||0)+1});
const tb=Object.keys(SEGN).filter(s=>fx[s]).map(s=>`<tr><th>${esc(SEGN[s])}</th>${["br","jp","us"].map(k=>{const n=(fx[s].n||{})[k]||0;return`<td>${fx[s][k]!=null?"× "+String(fx[s][k]).replace(".",","):"—"}${n?` <small class="sub">(${n} ${n>1?"preços":"preço"})</small>`:` <small class="sub">(sem preço visto)</small>`}</td>`}).join("")}</tr>`).join("");
const vn=k=>an.filter(a=>a.m==k).length;
$("#mc").innerHTML=`<div class="mh"><b>Como calculamos os preços</b><button class="btn" data-x>Fechar</button></div><div class="mo2 pxm">
<p>Cada câmera tem três preços de <b>usado</b>, um para cada mercado, porque a mesma câmera custa valores bem diferentes em cada país. Os valores são de referência para você saber se um anúncio está caro ou barato. Não trate como preço fechado.</p>
<h3>O selo ao lado de cada preço</h3>
<p><span class="vb ok">✓ visto</span> Encontramos anúncios ou preços de loja desse modelo naquele mercado e usamos a faixa observada. A fonte e a data aparecem ao lado. Hoje são ${vn("br")} no Brasil, ${vn("jp")} no Japão e ${vn("us")} nos EUA.</p>
<p><span class="vb es">≈ estimado</span> Não achamos anúncio desse modelo. O valor é calculado: <b>preço de referência nos EUA</b> × <b>câmbio</b> × <b>fator do tipo de câmera</b>. O fator vem dos modelos do mesmo tipo em que temos preço visto naquele mercado. Onde não há nenhum, usamos a média dos tipos parecidos. É o selo mais comum, então trate como ordem de grandeza.</p>
<h3>Fatores de preço por tipo de câmera</h3>
<p class="sub">Quanto cada mercado paga, em relação ao preço de referência do nosso cadastro, já com o câmbio. "× 1,3" quer dizer 30% acima da referência; "× 0,5" quer dizer metade. Onde não achamos preço visto, o fator vem da média dos tipos parecidos (digitais ou de filme).</p>
${tb?`<div style="overflow:auto"><table class="pxt"><thead><tr><th>Tipo</th><th>Brasil</th><th>Japão</th><th>EUA</th></tr></thead><tbody>${tb}</tbody></table></div>`:`<p class="sub">Ainda sem fatores calculados.</p>`}
${Object.keys(PD.ajustes||{}).length?`<p class="sub"><b>Ajustes manuais:</b> ${Object.entries(PD.ajustes).map(([s,v])=>esc(SEGN[s]||s)+" ("+Object.keys(v).filter(k=>k!="motivo").map(k=>MKB[k].n+" × "+String(v[k]).replace(".",",")).join(", ")+"): "+esc(v.motivo||"")).join(" ")}</p>`:""}<h3>Lentes</h3>
<p>As lentes seguem a mesma ideia, com uma diferença: <b>não há calibração própria</b>. Cada lente traz uma faixa de preço de <b>usada</b> em dólar (mercado internacional: eBay, KEH, MPB). Se achamos um preço <span class="vb ok">✓ visto</span> naquele país, com fonte e data, ele aparece no lugar. Se não, o selo é <span class="vb es">≈ estimado</span>: a faixa em dólar × o câmbio × um <b>fator geral</b>, igual para todas as lentes do mesmo grupo (lentes com foco automático usam o fator das câmeras digitais; lentes manuais, o das de filme). Por isso a estimativa de uma lente é mais grosseira que a de uma câmera.</p>
${(()=>{const p=(PD.fatores||{}).prior,f=g=>["br","jp","us"].map(k=>MKB[k].n+" × "+String(p[g][k]).replace(".",",")).join(", ");return p&&p.dig&&p.fil?`<p class="sub">Fatores gerais de hoje. Lentes automáticas: ${f("dig")}. Lentes manuais: ${f("fil")}.</p>`:""})()}
<h3>Câmbio usado</h3>
<p>US$ 1 = R$ ${String(DOL).replace(".",",")}${PCB.JPY?` e US$ 1 = ¥ ${String(PCB.JPY).replace(".",",")}`:""}${PCB.data?` (${esc(PCB.data)})`:` (${FXD})`}. Os valores em ¥ e US$ são convertidos para reais só para ordenar e comparar mercados.</p>
<h3>O que os preços não incluem</h3>
<ul><li>Frete, imposto de importação e taxa de compra no exterior. Importar do Japão ou dos EUA costuma somar de 60% a 100% ao preço.</li><li>Estado do exemplar, acessórios, lente junto e número de disparos mudam muito o valor. A faixa é de corpo ou kit simples em estado de uso normal.</li><li>Modelos raros ou de coleção variam de anúncio para anúncio e a faixa pode ficar larga.</li><li>Preços mudam. Confira nos botões OLX, Enjoei, Mercado Livre e Google, na ficha de cada câmera.</li></ul>
${an.length?`<h3>Preços vistos (${an.length})</h3><details><summary>Mostrar todos</summary><div class="sub pxa">${an.map(a=>`<div><b>${esc(a.nome||(B[a.id]?B[a.id].n:a.id))}</b> · ${esc(MKB[a.m].n)}: ${pfmt(a.min,a.m)}${a.max!=a.min?" a "+Math.round(a.max).toLocaleString("pt-BR"):""} · ${a.url&&/^https:\/\//.test(a.url)?`<a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer">${esc(a.fonte)}</a>`:esc(a.fonte)}, ${esc(a.data)}</div>`).join("")}</div></details>`:""}
</div>`;$("#modal").hidden=false}
document.addEventListener("click",e=>{if(e.target.closest("[data-px]")){e.preventDefault();pxModal()}});
/* ===== Aba Lista: todas as câmeras em tabela, com ordenação, agrupamento e filtros ===== */
const LT={q:"",b:new Set(),c:new Set(),f:new Set(),r:new Set(),rr:new Set(),mt:"",a:YMIN,z:YMAX,mn:false,va:false,vp:false,mk:"br",s:"y",d:1,g:"",open:false};
const LCOL=[["n","Câmera",c=>norm(c.n)],["b","Marca",c=>c.b],["y","Ano",c=>c.y],["l","Categoria",c=>c.l],["fm","Formato",c=>FM.indexOf(c.fm)],["tr","Nível",c=>LV[c.tr]],["rr","Raridade",c=>c.rr],["mt","Encaixe",c=>c.mts[0]],["px","Preço",c=>pbrl(c,LT.mk)],["vs","Ano conferido",c=>VER[c.id]?1:0]];
const LCK={};LCOL.forEach(x=>LCK[x[0]]=x);
const BRK=Object.keys(BR);
const LG={b:["Marca",c=>c.b,c=>BRK.indexOf(c.b)],l:["Categoria",c=>CAT[c.l][0],c=>c.l],dec:["Década",c=>Math.floor(c.y/10)*10+"",c=>Math.floor(c.y/10)],fm:["Formato",c=>c.fm,c=>FM.indexOf(c.fm)],tr:["Nível",c=>TN[c.tr],c=>-LV[c.tr]],rr:["Raridade",c=>RRN[c.rr],c=>-c.rr],mt:["Encaixe",c=>c.mts[0],c=>-(MC[c.mts[0]]||0)]};
function lok(c){if(LT.q&&!norm(LT.q).split(/\s+/).every(t=>c.k.includes(t)))return false;
if(LT.b.size&&!LT.b.has(c.b))return false;if(LT.c.size&&!LT.c.has(c.l))return false;if(LT.f.size&&!LT.f.has(c.fm))return false;if(LT.r.size&&!LT.r.has(c.tr))return false;if(LT.rr.size&&!LT.rr.has(c.rr))return false;
if(LT.mt&&!c.mts.includes(LT.mt))return false;if(c.y<LT.a||c.y>LT.z)return false;if(LT.mn&&!MY.has(c.id))return false;if(LT.va&&!VER[c.id])return false;
if(LT.vp){const r=pm(c,LT.mk);if(!r||r.conf!="v")return false}return true}
function lcmp(a,b){const k=LCK[LT.s][2],x=k(a),y=k(b),nx=x==null||x!==x,ny=y==null||y!==y;if(nx||ny)return nx&&ny?0:nx?1:-1;
const r=typeof x=="string"?x.localeCompare(y,"pt-BR"):x-y;return r?r*LT.d:(a.y-b.y)||norm(a.n).localeCompare(norm(b.n))}
function lrows(){return C.filter(lok).sort(lcmp)}
function lgroups(list){if(!LT.g)return[["",list]];const g=LG[LT.g],m=new Map();list.forEach(c=>{const n=g[1](c);if(!m.has(n))m.set(n,{o:g[2](c),l:[]});m.get(n).l.push(c)});return[...m.entries()].sort((a,b)=>a[1].o-b[1].o).map(([n,v])=>[n,v.l])}
function lnfilters(){return LT.b.size+LT.c.size+LT.f.size+LT.r.size+LT.rr.size+(LT.mt?1:0)+(LT.a>YMIN||LT.z<YMAX?1:0)+(LT.mn?1:0)+(LT.va?1:0)+(LT.vp?1:0)}
function lrow(c){const r=pm(c,LT.mk),m=LT.mk,eq=r&&m!="br"?`<small class="sub">≈ R$ ${rbrl(toBRL(mid(r),m)).toLocaleString("pt-BR")}</small>`:"",on=cmp.includes(c.id),mine=MY.has(c.id);
return`<tr><th scope="row" data-l="Câmera"><button class="lk" data-tg="${c.id}" title="Ver no mapa">${esc(c.n)}</button></th><td data-l="Marca"><span class="dt" style="--c:${BR[c.b]}"></span>${esc(c.b)}</td><td data-l="Ano" class="nu">${c.y}</td><td data-l="Categoria"><span class="dt" style="--c:${CAT[c.l][1]}"></span>${esc(CAT[c.l][0])}</td><td data-l="Formato">${esc(c.fm)}</td><td data-l="Nível">${esc(TN[c.tr])}</td><td data-l="Raridade"><span class="rr-tx" style="--c:${RRC[c.rr]}" title="${esc(RRX[c.rr])}"><span class="rr-d" aria-hidden="true">${rrDots(c.rr)}</span> ${esc(RRN[c.rr])}</span></td><td data-l="Encaixe">${esc(c.mts.map(sh).join(" + "))}</td><td data-l="Preço (${MKB[m].n})" class="nu">${r?prange(c,m)+" "+pbadge(r,true)+(eq?"<br>"+eq:""):"—"}</td><td data-l="Ano conferido" class="ct">${VER[c.id]?`<span class="vb ok" title="${esc(VS[VER[c.id]])}">✓</span>`:`<span class="vb es" title="Sem conferência em fonte">≈</span>`}</td><td class="ac2"><button class="ib${mine?" on":""}" data-lm="${c.id}" aria-pressed="${mine}" aria-label="${mine?"Tirar":"Pôr"} ${esc(c.n)} ${mine?"da":"na"} minha coleção" title="Minha coleção">${mine?"★":"☆"}</button><button class="ib${on?" on":""}" data-lc="${c.id}" aria-pressed="${on}" aria-label="${on?"Remover":"Adicionar"} ${esc(c.n)} ${on?"da":"à"} comparação" title="Comparar">⇄</button>${wishBtn(c.id,"ib")}</td></tr>`}
function lhead(){return LCOL.map(([k,t])=>{const on=LT.s==k,lb=k=="px"?"Preço ("+MKB[LT.mk].n+")":t;return`<th scope="col" aria-sort="${on?(LT.d>0?"ascending":"descending"):"none"}"><button class="sbt" data-lts="${k}" type="button">${esc(lb)}<span class="ar" aria-hidden="true">${on?(LT.d>0?"▲":"▼"):"↕"}</span></button></th>`}).join("")+`<th scope="col"><span class="sr">Ações</span></th>`}
function ltR(){const list=lrows(),gs=lgroups(list),n=list.length;
$("#lt-c").textContent=`Mostrando ${n} de ${C.length} câmeras`;
const nf=lnfilters();$("#lt-fb").textContent="Filtros"+(nf?" ("+nf+")":"")+(LT.open?" ▴":" ▾");$("#lt-fb").setAttribute("aria-expanded",LT.open);
$("#lt-dir").textContent=LT.d>0?"↑ Crescente":"↓ Decrescente";
if(!n){$("#lt-t").innerHTML=`<div class="em2"><b>Nenhuma câmera com esses filtros.</b><p class="sub">Tente tirar algum filtro.</p><button class="btn p" data-ltclr>Limpar filtros</button></div>`;return}
const mkgrp=(nm,l)=>{if(!LT.g)return"";const ps=l.map(c=>pbrl(c,LT.mk)).filter(v=>v!=null).sort((a,b)=>a-b),md=ps.length?ps[Math.floor(ps.length/2)]:null;return`<tr class="gh"><th colspan="11" scope="colgroup"><b>${esc(nm)}</b> · ${l.length} ${l.length==1?"câmera":"câmeras"}${md!=null?` · preço mediano ≈ R$ ${rbrl(md).toLocaleString("pt-BR")}`:""}</th></tr>`};
$("#lt-t").innerHTML=`<div class="ltw"><table class="lt"><caption class="sr">Lista de câmeras. Os botões nos títulos das colunas ordenam a lista.</caption><thead><tr>${lhead()}</tr></thead><tbody>${gs.map(([nm,l])=>mkgrp(nm,l)+l.map(lrow).join("")).join("")}</tbody></table></div>`}
function ltChips(k,list,set,lab){return list.map(([v,t,c])=>`<button class="qc" type="button" style="--c:${c||"#64748b"}" data-ltf="${k}" data-v="${esc(String(v))}" aria-pressed="${set.has(v)}">${esc(t)}</button>`).join("")}
function ltCtl(){const ms=mountsFor();
$("#lst").innerHTML=`<div class="gw lw"><h2>Lista de câmeras</h2><p class="sub">Todas as câmeras do mapa em tabela. Clique no título de uma coluna para ordenar (de novo para inverter), ou escolha abaixo. Clique no nome de uma câmera para vê-la no mapa.</p>
<div class="lbar"><div class="srch lq"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="lt-q" type="search" placeholder="Buscar na lista…" autocomplete="off" aria-label="Buscar na lista" value="${esc(LT.q)}"></div>
<label class="fl2"><span>Ordenar por</span><select class="sl" id="lt-s">${LCOL.map(([k,t])=>`<option value="${k}"${LT.s==k?" selected":""}>${k=="px"?"Preço":t}</option>`).join("")}</select></label>
<button class="btn" id="lt-dir" type="button"></button>
<label class="fl2"><span>Agrupar por</span><select class="sl" id="lt-g"><option value="">Sem grupos</option>${Object.entries(LG).map(([k,v])=>`<option value="${k}"${LT.g==k?" selected":""}>${v[0]}</option>`).join("")}</select></label>
<label class="fl2"><span>Preço de</span><select class="sl" id="lt-m">${MKT.map(m=>`<option value="${m.k}"${LT.mk==m.k?" selected":""}>${m.n}</option>`).join("")}</select></label>
<button class="btn" id="lt-fb" type="button" aria-controls="lt-fp" aria-expanded="false">Filtros</button><button class="btn" id="lt-xl" type="button" title="Baixar em Excel as câmeras desta lista, na ordem em que aparecem">⬇ Excel desta lista</button></div>
<div id="lt-fp" class="lfp${LT.open?"":" hide"}" role="region" aria-label="Filtros da lista">
<div class="grp"><span class="lb">Marca</span><div class="grp">${ltChips("b",BRK.map(b=>[b,b+" "+C.filter(c=>c.b==b).length,BR[b]]),LT.b)}</div></div>
<div class="grp"><span class="lb">Categoria</span><div class="grp">${ltChips("c",CAT.map((l,i)=>[i,l[0],l[1]]),LT.c)}</div></div>
<div class="grp"><span class="lb">Formato</span><div class="grp">${ltChips("f",FM.map(f=>[f,f]),LT.f)}</div></div>
<div class="grp"><span class="lb">Nível</span><div class="grp">${ltChips("r",["E","I","P"].map(t=>[t,TN[t],"#ca8a04"]),LT.r)}</div></div>
<div class="grp"><span class="lb">Raridade</span><div class="grp">${ltChips("rr",RRK.map(n=>[n,RRN[n],RRC[n]]),LT.rr)}</div></div>
<div class="grp"><span class="lb">Encaixe</span><select class="sl" id="lt-mt" aria-label="Encaixe"><option value="">Qualquer</option>${ms.map(m=>`<option value="${esc(m)}"${LT.mt==m?" selected":""}>${esc(m)} (${MC[m]||0})</option>`).join("")}</select></div>
<div class="grp"><span class="lb">Ano</span><div class="yr"><input class="in" id="lt-a" type="number" inputmode="numeric" min="${YMIN}" max="${YMAX}" value="${LT.a}" aria-label="Ano inicial"> <span>até</span> <input class="in" id="lt-z" type="number" inputmode="numeric" min="${YMIN}" max="${YMAX}" value="${LT.z}" aria-label="Ano final"></div></div>
<div class="grp"><span class="lb">Mostrar só</span><div class="grp"><button class="qc" type="button" style="--c:#f59e0b" data-ltf="mn" aria-pressed="${LT.mn}">★ Minhas</button><button class="qc" type="button" style="--c:#16a34a" data-ltf="va" aria-pressed="${LT.va}">✓ Ano conferido</button><button class="qc" type="button" style="--c:#16a34a" data-ltf="vp" aria-pressed="${LT.vp}">✓ Preço visto (no mercado escolhido)</button></div></div>
<div><button class="btn" data-ltclr type="button">Limpar filtros</button></div></div>
<p class="sub" id="lt-c" role="status"></p><div id="lt-t"></div>
<p class="sub">“Visto” quer dizer que há anúncio ou preço de loja conferido para aquele modelo naquele mercado; “estimado” é calculado. <button class="lk" data-px type="button">Como calculamos os preços</button></p></div>`;ltR()}
function ltClear(){Object.assign(LT,{q:"",mt:"",a:YMIN,z:YMAX,mn:false,va:false,vp:false});["b","c","f","r","rr"].forEach(k=>LT[k].clear());ltCtl()}
function ltFocus(sel){const e=document.querySelector(sel);if(e)e.focus()}
document.addEventListener("input",e=>{if(e.target.id=="lt-q"){LT.q=e.target.value;ltR()}else if(e.target.id=="lt-a"||e.target.id=="lt-z"){const v=parseInt(e.target.value,10);if(isNaN(v))return;if(e.target.id=="lt-a")LT.a=Math.max(YMIN,Math.min(v,YMAX));else LT.z=Math.max(YMIN,Math.min(v,YMAX));ltR()}});
document.addEventListener("change",e=>{const i=e.target.id;if(i=="lt-s"){LT.s=e.target.value;LT.d=LT.s=="y"||LT.s=="px"?LT.d:1;ltR()}else if(i=="lt-g"){LT.g=e.target.value;ltR()}else if(i=="lt-m"){LT.mk=e.target.value;ltR()}else if(i=="lt-mt"){LT.mt=e.target.value;ltR()}});
document.addEventListener("click",e=>{const t=e.target;if(!$("#lst")||!$("#lst").contains(t))return;
const so=t.closest("[data-lts]");if(so){const k=so.dataset.lts;if(LT.s==k)LT.d=-LT.d;else{LT.s=k;LT.d=1}$("#lt-s").value=LT.s;ltR();ltFocus('[data-lts="'+k+'"]');return}
if(t.id=="lt-dir"){LT.d=-LT.d;ltR();return}
if(t.id=="lt-fb"){LT.open=!LT.open;$("#lt-fp").classList.toggle("hide",!LT.open);ltR();return}
const fc=t.closest("[data-ltf]");if(fc){const k=fc.dataset.ltf,v=fc.dataset.v;if(k=="mn"||k=="va"||k=="vp"){LT[k]=!LT[k];fc.setAttribute("aria-pressed",LT[k])}else{const val=k=="c"||k=="rr"?+v:v,s=LT[k];s.has(val)?s.delete(val):s.add(val);fc.setAttribute("aria-pressed",s.has(val))}ltR();return}
if(t.closest("[data-ltclr]")){ltClear();return}
const lm=t.closest("[data-lm]");if(lm){const i=lm.dataset.lm,had=MY.has(i);had?MY.delete(i):MY.add(i);svMy();if(built){build();upd()}if(sel)info();ltR();ltFocus('[data-lm="'+i+'"]');toast(had?"Removida da coleção: "+B[i].n:"Adicionada à coleção: "+B[i].n,had?["Desfazer",()=>{MY.add(i);svMy();if(built){build();upd()}ltR()}]:null);return}
const lc=t.closest("[data-lc]");if(lc){const i=lc.dataset.lc;if(!cmp.includes(i)&&cmp.length>=(window.CMPMAX||3)){toast("A comparação aceita até "+(window.CMPMAX||3)+" câmeras. Remova uma antes.");return}tog(i);ltR();ltFocus('[data-lc="'+i+'"]');return}
if(t.id=="lt-xl"){const list=lrows();if(!list.length)return;t.disabled=true;(async()=>{try{const d=new Date(),nm="lista-de-cameras-"+d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")+".xlsx",r=await saveFile(nm,buildBook(list));if(r=="saved"||r=="fallback")toast("Planilha gerada: "+list.length+" câmeras");else if(r=="host")toast("Este aplicativo não salva arquivos. Abra a página no navegador.")}catch(err){toast("Não consegui gerar a planilha.")}t.disabled=false})()}});
/* ===== Busca ideal: filtros detalhados + nota ajustável ===== */
const fpsOf=c=>{const m=String(c.f).match(/(\d+(?:[.,]\d+)?)\s*fps/);return m?+m[1].replace(",","."):0};
const szIdx=c=>c.fm=="Médio formato"?.05:[.4,1,1,.35,.25,c.fm=="Full frame"?.55:.8,1,.6][c.l];
const tipoC=c=>c.l==7?"inst":[4,5,6].includes(c.l)?"dig":"film";
const fmgC=c=>c.fm=="Médio formato"?"mf":c.fm=="Full frame"?"ff":c.fm=="35mm"?"35":(c.fm=="APS-C"||c.fm=="APS-H")?"aps":c.fm=="Micro 4/3"?"m43":["Instantâneo","Outros filmes"].includes(c.fm)?"out":"peq";
const QTIPO=[["dig","Digital"],["film","Filme"],["inst","Instantânea"]];
const QFMT=[["mf","Médio formato"],["ff","Full frame"],["35","Filme 35mm"],["aps","APS-C ou APS-H"],["m43","Micro 4/3"],["peq","Sensor pequeno (1″ ou menos)"],["out","Instantâneo e outros filmes"]];
const QBUD=[[500,"Até R$ 500"],[1500,"Até R$ 1.500"],[3000,"Até R$ 3.000"],[6000,"Até R$ 6.000"],[12000,"Até R$ 12.000"],[1e9,"Sem limite"]];
const QW=[["eco","Preço baixo"],["img","Qualidade de imagem"],["port","Leve e compacta"],["vel","Velocidade e rajada"],["lente","Lentes e adaptadores"],["fac","Fácil de usar"],["video","Gravar vídeo"],["charme","Charme clássico"]];
const QUSE=[["viagem","Viagem",{port:3,img:2,eco:1,lente:1,fac:2,vel:.5}],["retrato","Retratos",{img:3,lente:2,eco:1,port:1}],["esporte","Esporte e vida selvagem",{vel:3,lente:2,img:2,port:.5}],["paisagem","Paisagem",{img:3,lente:1.5,eco:1}],["rua","Rua e dia a dia",{port:3,charme:1.5,fac:1.5,img:1.5}],["video","Vídeo",{video:3,img:2,vel:1,lente:1}],["aprender","Aprender fotografia",{fac:3,eco:2,lente:1,img:1}],["retro","Coleção e charme retrô",{charme:3,img:1,eco:1}]];
const QTR=[["E","Entrada"],["I","Intermediária"],["P","Profissional"]];
const IMPF=1.7;   // imposto e frete de importação (estimativa) sobre o preço no exterior
const Q={mk:"br",imp:true,bud:3000,tipo:new Set(),fmt:new Set(),lens:"any",marcas:new Set(),mount:"",adp:true,reqm:false,a:YMIN,z:YMAX,tr:new Set(),fps:0,va:false,vp:false,use:new Set(["viagem"]),w:{},wm:false,n:10};
function qWeights(){if(Q.wm)return Q.w;const w={};QW.forEach(x=>w[x[0]]=0);if(!Q.use.size){QW.forEach(x=>w[x[0]]=1);return w}QUSE.filter(u=>Q.use.has(u[0])).forEach(u=>Object.entries(u[2]).forEach(([k,v])=>w[k]=Math.max(w[k],v)));return w}
const wLab=v=>v<=0?"Não importa":v<1.5?"Pouco":v<2.5?"Importa":"Muito";
function qPrice(c){const r=pm(c,Q.mk);if(!r)return null;const f=Q.mk!="br"&&Q.imp?IMPF:1;return{r,lo:toBRL(r.lo,Q.mk)*f,hi:toBRL(r.hi,Q.mk)*f,mid:toBRL(mid(r),Q.mk)*f,f}}
function qCompat(c){if(!Q.mount)return null;if(c.fixed)return 0;if(c.mts.includes(Q.mount))return 1;if(Q.adp){const a=adaptable(c)||[];if(a.some(x=>x[0]==Q.mount))return .6}return 0}
function qSub(c,p){const dig=tipoC(c)=="dig",fps=fpsOf(c),s={};
const bud=Q.bud<1e8?Q.bud:null;
s.eco=p?(bud?Math.max(.12,1-.88*p.mid/bud):Math.max(0,1-Math.log10(Math.max(p.mid,100)/100)/Math.log10(150))):0;
const fb={mf:1,ff:.85,"35":.72,aps:.62,m43:.5,peq:.25,out:.25}[fmgC(c)];s.img=Math.min(1,fb+(dig?.12*Math.min(1,Math.max(0,(c.y-2003)/17)):0)-(dig&&c.y<2006?.05:0));
s.port=szIdx(c);
s.vel=Math.min(1,fps?fps/10:(c.l==2||c.l==6)?.25:.1)+(dig&&c.y>=2010&&c.l!=6?.1:0);s.vel=Math.min(1,s.vel);
const ad=c.fixed?[]:(adaptable(c)||[]);s.lente=c.fixed?.1:Math.min(1,.4+Math.min(.35,(MC[c.mts[0]]||0)/80)+Math.min(.25,ad.length/16));
s.fac=({E:1,I:.65,P:.4})[c.tr]-((c.l==0||c.l==1||(c.l==3&&c.y<1980))?.2:0)+(c.l==2||c.l==7||c.l==6?.15:0);s.fac=Math.max(0,Math.min(1,s.fac));
s.video=dig?(c.l==5&&c.y>=2010?1:c.l==4&&c.y>=2008?.6:c.l==6&&c.y>=2012?.5:.15):0;
s.charme=tipoC(c)=="dig"?(c.y<2010?.35:.1):(c.l==7?.8:c.y<1985?1:.7);
return s}
function qWhy(k,c,p,v){const fps=fpsOf(c);return({eco:()=>p?`Preço dentro do orçamento (${pfmt(p.lo,"br")} a ${Math.round(p.hi).toLocaleString("pt-BR")})`:"",img:()=>`Sensor ou filme ${c.fm}${c.fm=="Médio formato"||c.fm=="Full frame"?": muito detalhe e fundo desfocado":""}`,port:()=>"Leve e fácil de carregar",vel:()=>fps?`Rajada de ${String(fps).replace(".",",")} fps`:"Boa resposta para ação",lente:()=>c.fixed?"":`Encaixe ${sh(c.mts[0])}: ${MC[c.mts[0]]||0} câmeras no mapa e muitas lentes`,fac:()=>`Nível ${TN[c.tr].toLowerCase()}, mais simples de usar`,video:()=>"Grava vídeo com boa qualidade",charme:()=>c.l==7?"Foto instantânea na hora":"Câmera clássica, cheia de personalidade"})[k]()}
function qRec(){const W=qWeights(),tw=Object.values(W).reduce((a,b)=>a+b,0),out=[];let pass=0;
C.forEach(c=>{if(Q.tipo.size&&!Q.tipo.has(tipoC(c)))return;if(Q.fmt.size&&!Q.fmt.has(fmgC(c)))return;if(Q.lens=="fix"&&!c.fixed)return;if(Q.lens=="int"&&c.fixed)return;
if(Q.marcas.size&&!Q.marcas.has(c.b))return;if(c.y<Q.a||c.y>Q.z)return;if(Q.tr.size&&!Q.tr.has(c.tr))return;if(Q.fps&&fpsOf(c)<Q.fps)return;if(Q.va&&!VER[c.id])return;
const p=qPrice(c);if(Q.vp&&!(p&&p.r.conf=="v"))return;if(Q.bud<1e8&&(!p||p.lo>Q.bud))return;
const cp=qCompat(c);if(Q.reqm&&!cp)return;pass++;
const sub=qSub(c,p);let S=0;QW.forEach(([k])=>S+=W[k]*sub[k]);const base=tw?S/tw:.5;
const sc=Math.min(100,base*100+(cp==1?12:cp?6:0));
const ct=QW.map(([k])=>[k,W[k]*sub[k]/(tw||1),sub[k]]).filter(x=>W[x[0]]>0);
out.push({c,p,sc,sub,cp,ct})});
out.sort((a,b)=>b.sc-a.sc||b.c.y-a.c.y);const n={},k={},r=[];
for(const o of out){if(r.length>=Q.n)break;if((n[o.c.b]||0)>=3||(k[o.c.l]||0)>=4)continue;n[o.c.b]=(n[o.c.b]||0)+1;k[o.c.l]=(k[o.c.l]||0)+1;r.push(o)}
return{r,pass,W}}
function qChips(key,list,set,single){return list.map(([v,t])=>{const on=single?Q[key]==v:set.has(v);return`<button class="qc" type="button" data-qb="${key}" data-v="${esc(String(v))}" aria-pressed="${on}">${esc(t)}</button>`}).join("")}
function buyForm(){const ms=["",...mountsFor()],bc=BRK.map(b=>[b,b+" "+C.filter(c=>c.b==b).length]);
$("#buy").innerHTML=`<div class="gw"><h2>Busca ideal</h2><p class="sub">Conte o que você procura e eu ordeno as câmeras do mapa por uma nota. Quanto mais você preencher, mais certeira a lista. Tudo é opcional, e a nota depende dos pesos que você define na parte "O que pesa mais".</p>
<div class="fm2"><div class="fl"><b>Onde vai comprar</b><div class="grp" id="q-mk"></div><label class="ck"><input type="checkbox" id="q-imp"> Somar imposto e frete de importação (estimativa de +70%)</label></div>
<div class="fl"><b>Orçamento máximo</b><div class="grp" id="q-bud"></div><input class="in" id="q-bc" type="number" inputmode="numeric" min="0" step="100" placeholder="Ou digite um valor em R$" aria-label="Orçamento máximo em reais"></div>
<div class="fl"><b>Tipo</b><div class="grp" id="q-tipo"></div></div>
<div class="fl"><b>Formato do sensor ou filme</b><div class="grp" id="q-fmt"></div></div>
<div class="fl"><b>Lente</b><div class="grp" id="q-lens"></div></div>
<div class="fl"><b>Nível da câmera</b><div class="grp" id="q-tr"></div></div>
<div class="fl"><b>Marcas (nenhuma marcada = todas)</b><div class="grp" id="q-marcas"></div></div>
<div class="fl"><b>Lançada entre</b><div class="yr"><input class="in" id="q-a" type="number" inputmode="numeric" min="${YMIN}" max="${YMAX}" aria-label="Ano inicial"> <span>e</span> <input class="in" id="q-z" type="number" inputmode="numeric" min="${YMIN}" max="${YMAX}" aria-label="Ano final"></div></div>
<div class="fl"><b>Rajada mínima</b><select class="sl" id="q-fps" aria-label="Rajada mínima em fotos por segundo">${[[0,"Qualquer"],[3,"3 fps ou mais"],[5,"5 fps ou mais"],[8,"8 fps ou mais"],[10,"10 fps ou mais"]].map(([v,t])=>`<option value="${v}">${t}</option>`).join("")}</select></div>
<div class="fl"><b>Lentes que você já tem</b><select class="sl" id="q-mount" aria-label="Encaixe das lentes que você já tem">${ms.map(m=>`<option value="${esc(m)}">${m?esc(m):"Nenhuma ou não sei"}</option>`).join("")}</select><label class="ck"><input type="checkbox" id="q-adp"> Aceitar adaptador simples (sem vidro)</label><label class="ck"><input type="checkbox" id="q-reqm"> Mostrar só câmeras que aceitam essas lentes</label></div>
<div class="fl"><b>Confiança dos dados</b><label class="ck"><input type="checkbox" id="q-va"> Só modelos com ano conferido em fonte</label><label class="ck"><input type="checkbox" id="q-vp"> Só modelos com preço visto em anúncio</label></div></div>
<h3 class="h3">Para que vai usar</h3><p class="sub">Escolher um uso já ajusta os pesos abaixo. Pode marcar vários.</p><div class="grp" id="q-use"></div>
<h3 class="h3">O que pesa mais</h3><p class="sub">Mexa nos controles para dar mais ou menos importância a cada critério. Se mexer, os usos deixam de mudar os pesos. <button class="lk" id="q-wr" type="button">Voltar aos pesos do uso</button></p><div class="wg" id="q-w"></div>
<div class="tch"><button class="btn" id="q-clr" type="button">Limpar tudo</button></div>
<h2 id="q-t">Sugestões</h2><p class="sub" id="q-n" role="status"></p><div class="rs" id="q-res"></div>
<details class="how"><summary>Como a nota é calculada</summary><p>Cada câmera ganha de 0 a 100% em oito critérios: preço (quanto mais barato dentro do orçamento, melhor), qualidade de imagem (pelo tamanho do sensor ou filme e pela idade da tecnologia), leveza, velocidade de rajada, lentes e adaptadores disponíveis, facilidade de uso, vídeo e charme clássico. A nota final é a média desses critérios, ponderada pelos pesos que você define. Se você informar as lentes que já tem, quem aceita direto ganha 12 pontos e quem aceita com adaptador simples ganha 6. A lista mostra no máximo 3 câmeras da mesma marca e 4 da mesma categoria, para dar variedade. É uma regra simples, não um veredito: confira sempre o exemplar antes de comprar.</p></details></div>`;
qFill();buyRes()}
function qFill(){$("#q-mk").innerHTML=qChips("mk",MKT.map(m=>[m.k,m.n]),null,true);$("#q-bud").innerHTML=qChips("bud",QBUD,null,true);$("#q-tipo").innerHTML=qChips("tipo",QTIPO,Q.tipo);$("#q-fmt").innerHTML=qChips("fmt",QFMT,Q.fmt);$("#q-lens").innerHTML=qChips("lens",[["any","Tanto faz"],["int","Troca de lentes"],["fix","Lente fixa"]],null,true);$("#q-tr").innerHTML=qChips("tr",QTR,Q.tr);$("#q-marcas").innerHTML=qChips("marcas",BRK.map(b=>[b,b+" "+C.filter(c=>c.b==b).length]),Q.marcas);$("#q-use").innerHTML=qChips("use",QUSE.map(u=>[u[0],u[1]]),Q.use);
$("#q-imp").checked=Q.imp;$("#q-imp").parentElement.hidden=Q.mk=="br";$("#q-adp").checked=Q.adp;$("#q-reqm").checked=Q.reqm;$("#q-va").checked=Q.va;$("#q-vp").checked=Q.vp;$("#q-mount").value=Q.mount;$("#q-fps").value=Q.fps;$("#q-a").value=Q.a;$("#q-z").value=Q.z;$("#q-bc").value=QBUD.some(b=>b[0]==Q.bud)?"":Q.bud;qSlid()}
function qSlid(){const W=qWeights();$("#q-w").innerHTML=QW.map(([k,t])=>`<div class="wr"><label for="qw-${k}">${t}</label><input type="range" id="qw-${k}" data-qw="${k}" min="0" max="3" step=".5" value="${W[k]}"><output id="qo-${k}" for="qw-${k}">${wLab(W[k])}</output></div>`).join("")}
function qBar(v){return`<span class="b2" aria-hidden="true"><i style="width:${Math.round(v*100)}%"></i></span>`}
function buyRes(){const R=qRec(),r=R.r,W=R.W;$("#q-t").textContent=r.length?"Sugestões para você":"Nada coube nesses critérios";
$("#q-n").textContent=R.pass?`${R.pass} ${R.pass==1?"câmera atende":"câmeras atendem"} aos filtros. Mostrando ${r.length==1?"a melhor":"as "+r.length+" melhores"}.`:"Nenhuma câmera atende a todos os filtros. Tente aumentar o orçamento ou tirar algum filtro.";
$("#q-res").innerHTML=r.map((o,i)=>{const c=o.c,p=o.p,top=o.ct.filter(x=>x[2]>=.55).sort((a,b)=>b[1]-a[1]).slice(0,3),weak=o.ct.filter(x=>W[x[0]]>=2&&x[2]<.35).sort((a,b)=>a[2]-b[2]).slice(0,1),m=MKB[Q.mk];
const why=top.map(x=>qWhy(x[0],c,p,x[2])).filter(Boolean);if(o.cp==1)why.unshift(`Usa o seu encaixe ${sh(Q.mount)}, direto`);else if(o.cp)why.unshift(`Aceita lentes ${sh(Q.mount)} com adaptador simples`);
const bars=o.ct.sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>`<div class="br2"><span>${esc(QW.find(q=>q[0]==x[0])[1])}</span>${qBar(x[2])}</div>`).join("");
const pr=p?`<div class="pr1"><b>${m.n}:</b> ${prange(c,Q.mk)} ${pbadge(p.r)}${Q.mk!="br"?`<br><small class="sub">≈ R$ ${rbrl(p.mid/p.f).toLocaleString("pt-BR")}${p.f>1?`, com imposto e frete ≈ R$ ${rbrl(p.mid).toLocaleString("pt-BR")}`:""}</small>`:""}</div>`:"";
return`<article class="rc" style="--b:${BR[c.b]};animation-delay:${i*40}ms"><div class="rph" data-rph="${c.id}"></div><span class="nb">${i+1}º · ${esc(c.b)} · ${c.y}</span><span class="sc" title="Nota de 0 a 100 segundo os seus pesos">Nota ${Math.round(o.sc)}</span><h3>${esc(c.n)}</h3><span class="sub">${esc(CAT[c.l][0])} · ${esc(c.fm)} · ${esc(TN[c.tr])} · ${esc(c.mts.join(" + "))}</span>${pr}<div class="bars">${bars}</div><ul>${why.map(x=>`<li>${esc(x)}</li>`).join("")}${weak.length?`<li class="wk">Ponto fraco: ${esc(QW.find(q=>q[0]==weak[0][0])[1].toLowerCase())}</li>`:""}</ul><div class="ac"><button class="btn p" data-tg="${c.id}">Ver no mapa</button><button class="btn" data-bc="${c.id}" aria-pressed="${cmp.includes(c.id)}">${cmp.includes(c.id)?"Remover da comparação":"Comparar"}</button>${wishBtn(c.id,"btn")}</div>${srch(c)}</article>`}).join("");phLazy($("#q-res"))}
function qReset(){Object.assign(Q,{mk:"br",imp:true,bud:3000,lens:"any",mount:"",adp:true,reqm:false,a:YMIN,z:YMAX,fps:0,va:false,vp:false,wm:false,w:{}});["tipo","fmt","marcas","tr"].forEach(k=>Q[k].clear());Q.use=new Set(["viagem"]);qFill();buyRes()}
document.addEventListener("click",e=>{const t=e.target;if(!$("#buy")||!$("#buy").contains(t))return;
const q=t.closest("[data-qb]");if(q){const k=q.dataset.qb,v=q.dataset.v;if(k=="mk"){Q.mk=v;$("#q-imp").parentElement.hidden=v=="br";$("#q-mk").innerHTML=qChips("mk",MKT.map(m=>[m.k,m.n]),null,true)}
else if(k=="bud"){Q.bud=+v;$("#q-bc").value="";$("#q-bud").innerHTML=qChips("bud",QBUD,null,true)}
else if(k=="lens"){Q.lens=v;$("#q-lens").innerHTML=qChips("lens",[["any","Tanto faz"],["int","Troca de lentes"],["fix","Lente fixa"]],null,true)}
else{const s=Q[k];s.has(v)?s.delete(v):s.add(v);q.setAttribute("aria-pressed",s.has(v));if(k=="use"&&!Q.wm)qSlid()}buyRes();return}
if(t.id=="q-wr"){Q.wm=false;Q.w={};qSlid();buyRes();return}
if(t.id=="q-clr"){qReset();return}
const b=t.closest("[data-bc]");if(b){tog(b.dataset.bc);buyRes();return}});
document.addEventListener("input",e=>{const t=e.target;if(!$("#buy")||!$("#buy").contains(t))return;
if(t.dataset.qw){if(!Q.wm){Q.w=Object.assign({},qWeights());Q.wm=true}Q.w[t.dataset.qw]=+t.value;$("#qo-"+t.dataset.qw).textContent=wLab(+t.value);buyRes();return}
if(t.id=="q-bc"){const v=parseFloat(t.value);Q.bud=isNaN(v)||v<=0?3000:v;if(!isNaN(v)&&v>0)$("#q-bud").querySelectorAll(".qc").forEach(x=>x.setAttribute("aria-pressed","false"));buyRes();return}
if(t.id=="q-a"||t.id=="q-z"){const v=parseInt(t.value,10);if(isNaN(v))return;if(t.id=="q-a")Q.a=Math.max(YMIN,Math.min(v,YMAX));else Q.z=Math.max(YMIN,Math.min(v,YMAX));buyRes()}});
document.addEventListener("change",e=>{const t=e.target;if(!$("#buy")||!$("#buy").contains(t))return;const m={"q-imp":"imp","q-adp":"adp","q-reqm":"reqm","q-va":"va","q-vp":"vp"}[t.id];
if(m){Q[m]=t.checked;buyRes();return}if(t.id=="q-mount"){Q.mount=t.value;buyRes()}else if(t.id=="q-fps"){Q.fps=+t.value;buyRes()}});
/* ===== Fotos: várias fontes, tamanho maior, ampliar com crédito e licença ===== */
/* Fontes, em ordem: Wikipédia em inglês (foto da página do modelo), Wikimedia Commons (várias fotos, com autor e licença)
   e, se nada vier, a Wikipédia em japonês, alemão, francês, português e espanhol. Tudo sem chave e sem servidor.
   O resultado fica guardado no navegador por 30 dias (sem foto, por 1 dia). Se nenhuma fonte responder, fica o desenho padrão. */
const PHK="ev-ph2:",PHW=1000,PHP={};
function phGet(id){try{const s=localStorage.getItem(PHK+id);if(!s)return undefined;const o=JSON.parse(s);return Date.now()>o.t?undefined:o.v}catch(e){return undefined}}
function phSet(id,v){try{localStorage.setItem(PHK+id,JSON.stringify({t:Date.now()+(v&&v.length?30:1)*864e5,v}))}catch(e){}}
const phOk=u=>/^https:\/\//.test(u||"");
function phJ(u,ms){const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),ms||7000);return fetch(u,{signal:ctl.signal}).then(r=>r.ok?r.json():null).catch(()=>null).finally(()=>clearTimeout(t))}
const phPages=j=>Object.values(((j||{}).query||{}).pages||{}).sort((a,b)=>a.index-b.index);
const phKey=u=>{const s=String(u).split("/"),i=s.indexOf("thumb");try{return decodeURIComponent(i>=0?s[s.length-2]:s[s.length-1]).toLowerCase().replace(/_/g," ")}catch(e){return String(u)}};
const phTxt=h=>{try{return(new DOMParser().parseFromString(String(h||""),"text/html").body.textContent||"").replace(/\s+/g," ").trim().slice(0,90)}catch(e){return""}};
async function phWiki(c,lang){const j=await phJ(`https://${lang}.wikipedia.org/w/api.php?action=query&generator=search&gsrnamespace=0&gsrsearch=${encodeURIComponent(qn(c))}&gsrlimit=4&prop=pageimages|info&piprop=thumbnail&pithumbsize=${PHW}&inprop=url&format=json&origin=*`);
 const h=phPages(j).find(p=>p.thumbnail&&phOk(p.thumbnail.source)&&samePage(p.title,c));
 return h?[{img:h.thumbnail.source,url:phOk(h.fullurl)?h.fullurl:"",title:h.title,src:"Wikipédia ("+lang+")"}]:[]}
/* Commons: aceita só arquivos cujo nome traz o modelo inteiro e nenhuma marca de outra versão (Mark II, Program, 400D...) */
const PHV=new Set("mark ii iii iv v vi vii viii ix program pro plus limited ex s r x n e 2 3 4 5 6 7 8 9".split(" "));
function phNome(title,c){const mt=new Set(toks(c.n)),ft=toks(title.replace(/^File:/i,"").replace(/\.[a-z0-9]+$/i,"").replace(/[_-]/g," "));
 if(!mt.size||![...mt].every(t=>ft.includes(t)))return false;
 return!ft.some(t=>!mt.has(t)&&(PHV.has(t)||(/^\d{1,4}[a-z]{1,2}$/.test(t)&&!/mm$/.test(t))))}
async function phCommons(c){const j=await phJ("https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=12&gsrsearch="+encodeURIComponent("filetype:bitmap "+qn(c))+"&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth="+PHW+"&iiextmetadatafilter=Artist|LicenseShortName&format=json&origin=*");
 const out=[];for(const p of phPages(j)){const ii=(p.imageinfo||[])[0];if(!ii||!/^image\/(jpeg|png)$/.test(ii.mime||"")||!phOk(ii.thumburl)||(ii.width||0)<500||!phNome(p.title,c))continue;
  const em=ii.extmetadata||{};out.push({img:ii.thumburl,url:/^https:\/\/commons\.wikimedia\.org\//.test(ii.descriptionurl||"")?ii.descriptionurl:"",title:p.title.replace(/^File:/i,"").replace(/\.[a-z0-9]+$/i,"").replace(/_/g," "),src:"Wikimedia Commons",by:phTxt((em.Artist||{}).value),lic:phTxt((em.LicenseShortName||{}).value)});if(out.length>=4)break}
 return out}
async function phFetch(c){const [w,cm]=await Promise.all([phWiki(c,"en"),phCommons(c)]);const L=[...w],seen=new Set(L.map(x=>phKey(x.img)));
 cm.forEach(x=>{const k=phKey(x.img);if(!seen.has(k)){seen.add(k);L.push(x)}});
 if(!L.length){const rs=await Promise.all(["ja","de","fr","pt","es"].map(l=>phWiki(c,l)));const f=rs.find(r=>r.length);if(f)L.push(...f)}
 return L.slice(0,5)}
function phLoad(id){if(id in PH)return Promise.resolve(PH[id]);if(PHP[id])return PHP[id];
 return PHP[id]=(async()=>{let v=phGet(id);if(v===undefined){v=await phFetch(B[id]);phSet(id,v)}return PH[id]=v})()}
/* ficha */
const PS={};
function phCred(p,cr){cr.textContent="";cr.append("Foto: ");if(phOk(p.url)){const a=document.createElement("a");a.href=p.url;a.target="_blank";a.rel="noopener noreferrer";a.textContent=p.src;cr.appendChild(a)}else cr.append(p.src);
 if(p.by)cr.append(" · "+p.by);if(p.lic)cr.append(" · "+p.lic)}
function showPhotos(id,list){const box=document.querySelector('#info .ph[data-ph="'+id+'"]');if(!box||!list||!list.length)return;
 PS[id]={list:list.slice(),i:0};const first=new Image();first.alt="Foto de "+B[id].n;first.referrerPolicy="no-referrer";
 first.onload=()=>{first.onload=first.onerror=null;if(!box.isConnected)return;box.textContent="";box.classList.add("on");
  const m=document.createElement("button");m.type="button";m.className="phm";m.dataset.pz=id;m.setAttribute("aria-label","Ampliar a foto de "+B[id].n);m.appendChild(first);box.appendChild(m);
  const cr=document.createElement("div");cr.className="cr";box.appendChild(cr);phCred(list[0],cr);
  const z=document.createElement("button");z.type="button";z.className="zm";z.dataset.pz=id;z.textContent="Ampliar";cr.appendChild(z);
  if(list.length>1){const st=document.createElement("div");st.className="pts";list.forEach((p,k)=>{const b=document.createElement("button");b.type="button";b.dataset.pi=k;b.dataset.pid=id;b.setAttribute("aria-label","Ver foto "+(k+1)+" de "+list.length);b.setAttribute("aria-current",k==0?"true":"false");const im=new Image();im.alt="";im.loading="lazy";im.referrerPolicy="no-referrer";im.src=p.img;im.onerror=()=>b.remove();b.appendChild(im);st.appendChild(b)});box.appendChild(st)}};
 first.onerror=()=>{const r=list.slice(1);if(r.length)showPhotos(id,r)};first.src=list[0].img}
async function loadPhoto(){if(!sel)return;const id=sel,l=await phLoad(id);if(sel==id)showPhotos(id,l)}
/* ampliar */
function phLb(id,i){const l=(PH[id]||[]),n=l.length;if(!n)return;i=(i%n+n)%n;PS[id]=PS[id]||{list:l,i};PS[id].i=i;const p=l[i],c=B[id];
 $("#mc").innerHTML=`<div class="mh"><b>${esc(c.b+" "+c.n)}</b><button class="btn" data-x>Fechar</button></div><div class="lb" data-lb="${id}"><button class="btn lbn" data-pn="-1" aria-label="Foto anterior"${n<2?" hidden":""}>‹</button><figure><img alt="Foto ampliada de ${esc(c.n)}" referrerpolicy="no-referrer" src="${esc(p.img)}"><figcaption></figcaption></figure><button class="btn lbn" data-pn="1" aria-label="Próxima foto"${n<2?" hidden":""}>›</button></div>`;
 const cr=$("#mc .lb figcaption");phCred(p,cr);cr.append(n>1?" · "+(i+1)+" de "+n:"");$("#modal").hidden=false}
document.addEventListener("click",e=>{const t=e.target;let b;
 if(b=t.closest("[data-pz]")){e.preventDefault();phLb(b.dataset.pz,(PS[b.dataset.pz]||{}).i||0);return}
 if(b=t.closest("[data-pi]")){const id=b.dataset.pid,k=+b.dataset.pi,box=b.closest(".ph"),pr=PS[id];if(!box||!pr)return;pr.i=k;const im=box.querySelector(".phm img");if(im)im.src=pr.list[k].img;const cr=box.querySelector(".cr"),z=cr.querySelector(".zm");phCred(pr.list[k],cr);cr.appendChild(z);box.querySelectorAll("[data-pi]").forEach(x=>x.setAttribute("aria-current",x==b?"true":"false"));return}
 if(b=t.closest("[data-pn]")){const lb=b.closest(".lb");if(lb)phLb(lb.dataset.lb,(PS[lb.dataset.lb]||{i:0}).i+(+b.dataset.pn))}});
document.addEventListener("keydown",e=>{if(e.key!="ArrowLeft"&&e.key!="ArrowRight")return;const lb=$("#mc .lb");if(!lb||$("#modal").hidden)return;e.preventDefault();phLb(lb.dataset.lb,(PS[lb.dataset.lb]||{i:0}).i+(e.key=="ArrowRight"?1:-1))});
/* miniaturas nos cartões da Busca ideal (2 por vez) */
const PHQ=[];let phRun=0;
function phLazy(root){root.querySelectorAll("[data-rph]").forEach(el=>{const id=el.dataset.rph;if(id in PH)phThumb(id);else if(!PHQ.includes(id)){PHQ.push(id);phPump()}})}
function phPump(){while(phRun<2&&PHQ.length){const id=PHQ.shift();phRun++;phLoad(id).then(()=>phThumb(id)).catch(()=>{}).finally(()=>{phRun--;phPump()})}}
function phThumb(id){const l=PH[id];if(!l||!l.length)return;document.querySelectorAll('[data-rph="'+id+'"]').forEach(el=>{if(el.firstChild)return;const im=new Image();im.alt="Foto de "+B[id].n;im.referrerPolicy="no-referrer";im.onload=()=>{el.appendChild(im);el.classList.add("on")};im.src=l[0].img;el.title="Foto: "+l[0].src})}
/* ===== Aba Desejos: lista de desejos salva no navegador, link para compartilhar e backup em arquivo =====
   Onde ficam os dados: localStorage, chave "evcam_wish" = {v:1,mk,s,items:[{id,p,n}]}
     id = id da câmera · p = prioridade (0 nenhuma, 1 alta, 2 média, 3 baixa) · n = nota curta (até 140 letras).
   A ordem de "items" é a ordem de exibição "mais recentes primeiro": o que entra novo vai para o começo.
   Link: #w=id1,id2,...&wp=um dígito de prioridade por câmera&wn=notas (JSON em base64url, só se a pessoa marcar).
   Segurança: tudo que vem de link, de backup ou do localStorage é dado não confiável. Os ids são validados contra B,
   os textos são limpos e escapados com esc() antes de ir para o HTML. */
(function(){
const WK="evcam_wish",MAXN=300,MAXNOTE=140,NOTELINK=80,MAXHASH=1800;
const PN={1:"Alta",2:"Média",3:"Baixa"},PCOL={1:"#b91c1c",2:"#b45309",3:"#1d4ed8"};
const SORTS=[["add","Mais recentes"],["pri","Prioridade"],["pa","Preço: menor primeiro"],["pd","Preço: maior primeiro"],["ya","Ano: mais antigo"],["yd","Ano: mais novo"],["nm","Nome (A–Z)"]];
const HEART='<svg class="wh" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.7s-7.6-4.6-9.4-9.4C1.3 7.8 3.4 4.4 7 4.4c2 0 3.6 1 5 3 1.4-2 3-3 5-3 3.6 0 5.7 3.4 4.4 6.9-1.8 4.8-9.4 9.4-9.4 9.4z"/></svg>';
const WL={mk:"br",s:"add",items:[]};   /* a lista da pessoa */
let SH=null;                            /* lista recebida por link, em modo "compartilhada": {items,bad,src} */
let mem=false,memWarned=false,badLink=false,inclNotes=false,linkOpen=false,pend=0,io=null;
const qs=(s,r)=>(r||document).querySelector(s),qa=(s,r)=>[...(r||document).querySelectorAll(s)];
const vis=()=>{const e=qs("#wsh");return!!e&&!e.classList.contains("hide")};
const find=id=>WL.items.find(x=>x.id===id);
const fmtN=n=>Math.round(n).toLocaleString("pt-BR");
const plural=(n,a,b)=>n+" "+(n==1?a:b);
/* toast da aba; se o navegador não deixou salvar, avisa uma vez (o aviso fixo fica dentro da aba) */
function say(msg,act){if(mem&&!memWarned){memWarned=true;msg+=". Este navegador não deixa salvar: a lista vale só enquanto a página estiver aberta. Use Salvar backup."}toast(msg,act)}

/* ---------- validação (tudo que vem de fora passa por aqui) ---------- */
const okId=id=>typeof id=="string"&&/^[a-z0-9-]{1,24}$/.test(id)&&Object.prototype.hasOwnProperty.call(B,id);
const cleanNote=s=>(typeof s=="string"?s:"").replace(/[\u0000-\u001f\u007f-\u009f‪-‮⁦-⁩]/g," ").replace(/\s+/g," ").trim().slice(0,MAXNOTE);
const cleanPri=p=>{p=+p;return p>=1&&p<=3?Math.floor(p):0};
function clean(arr){const seen=new Set(),out=[];
 (Array.isArray(arr)?arr:[]).forEach(x=>{if(typeof x=="string")x={id:x};if(!x||typeof x!="object"||!okId(x.id)||seen.has(x.id)||out.length>=MAXN)return;seen.add(x.id);out.push({id:x.id,p:cleanPri(x.p),n:cleanNote(x.n)})});
 return out}

/* ---------- guardar no navegador (se não puder, a lista fica só na memória e a tela avisa) ---------- */
function readStore(raw){
 try{if(raw===undefined)raw=localStorage.getItem(WK)}catch(e){mem=true;return}
 if(!raw)return;
 try{const j=JSON.parse(raw);if(j&&typeof j=="object"){WL.items=clean(j.items);if(MKB[j.mk])WL.mk=j.mk;if(SORTS.some(x=>x[0]==j.s))WL.s=j.s}}catch(e){}}
function writeStore(){clearTimeout(pend);pend=0;
 const s=JSON.stringify({v:1,mk:WL.mk,s:WL.s,items:WL.items});
 try{localStorage.setItem(WK,s);if(localStorage.getItem(WK)!==s)throw 0;mem=false;return true}
 catch(e){mem=true;return false}}
const saveSoon=()=>{clearTimeout(pend);pend=setTimeout(writeStore,350)};
addEventListener("pagehide",()=>{if(pend)writeStore()});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&pend)writeStore()});
addEventListener("storage",e=>{if(e.key!=WK)return;WL.items=[];readStore(e.newValue||"");syncBtns();badge();if(vis()&&!SH)render()});

/* ---------- preços (usa as funções de 06-precos.js) ---------- */
function priceHTML(c){const k=WL.mk,r=pm(c,k);if(!r)return'<span class="sub">Preço: sem estimativa neste mercado</span>';
 const eq=k=="br"?"":` <small class="sub">≈ R$ ${fmtN(rbrl(toBRL(mid(r),k)))}</small>`;
 return`${MKB[k].n}: <b>${prange(c,k)}</b> ${pbadge(r)}${eq}${psrc(r)}`}
function totals(list){let lo=0,hi=0,n=0,nv=0;list.forEach(x=>{const r=pm(B[x.id],WL.mk);if(r){lo+=r.lo;hi+=r.hi;n++;if(r.conf=="v")nv++}});return{lo,hi,n,nv,miss:list.length-n}}
const rangeTxt=t=>t.lo==t.hi?pfmt(t.lo,WL.mk):pfmt(t.lo,WL.mk)+" a "+fmtN(t.hi);
function sortedList(list){const a=list.map((x,i)=>({x,i,c:B[x.id]})),byI=(p,q)=>p.i-q.i,pv=o=>pbrl(o.c,WL.mk);
 const pr=d=>(p,q)=>{const u=pv(p),v=pv(q);if(u==null&&v==null)return byI(p,q);if(u==null)return 1;if(v==null)return-1;return(u-v)*d||byI(p,q)};
 const F={add:byI,pri:(p,q)=>((p.x.p||9)-(q.x.p||9))||byI(p,q),pa:pr(1),pd:pr(-1),ya:(p,q)=>(p.c.y-q.c.y)||byI(p,q),yd:(p,q)=>(q.c.y-p.c.y)||byI(p,q),
  nm:(p,q)=>norm(qn(p.c)).localeCompare(norm(qn(q.c)),"pt-BR")||byI(p,q)};
 return a.sort(F[WL.s]||byI).map(o=>o.x)}

/* ---------- botão de coração (ficha, Lista e Busca ideal) ---------- */
window.wishBtn=function(id,mode){const c=B[id];if(!c)return"";const on=!!find(id),nm=esc(qn(c)),t=on?"Tirar da lista de desejos":"Adicionar à lista de desejos";
 return mode=="ib"
  ?`<button type="button" class="ib wbt${on?" on":""}" data-wi="${esc(id)}" aria-pressed="${on}" aria-label="Desejo: ${nm}" title="${t}">${HEART}</button>`
  :`<button type="button" class="btn wbt${on?" on":""}" data-wi="${esc(id)}" aria-pressed="${on}" aria-label="Desejo: ${nm}" title="${t}">${HEART}<span>Desejo</span></button>`};
function syncBtns(){qa("[data-wi]").forEach(b=>{const on=!!find(b.dataset.wi);b.setAttribute("aria-pressed",on);b.classList.toggle("on",on);b.title=on?"Tirar da lista de desejos":"Adicionar à lista de desejos"})}
function badge(){const n=WL.items.length,b=qs("#wsh-bg"),t=qs('.tab[data-tab="wsh"]');
 if(b){b.textContent=n>99?"99+":n;b.hidden=!n}
 if(t){if(n)t.setAttribute("aria-label","Desejos, "+plural(n,"câmera","câmeras"));else t.removeAttribute("aria-label")}}
/* o botão da ficha entra ao lado de "Marcar como minha", sem mexer no HTML da ficha */
{const _i=info;info=function(){_i.apply(this,arguments);try{const b=qs("#info [data-my]");if(b&&sel&&!qs("#info [data-wi]"))b.insertAdjacentHTML("afterend"," "+window.wishBtn(sel,"btn"))}catch(e){}}}

/* ---------- mudar a lista ---------- */
function changed(){writeStore();syncBtns();badge();updateLinkBox();if(vis()&&!SH)render()}
function toggleWish(id){if(!okId(id))return;const c=B[id],it=find(id);
 if(it){const i=WL.items.indexOf(it);WL.items.splice(i,1);changed();
  say("Tirada da lista de desejos: "+c.n,["Desfazer",()=>{if(!find(id)){WL.items.splice(Math.min(i,WL.items.length),0,it);changed()}}]);return}
 if(WL.items.length>=MAXN){toast("A lista chegou ao limite de "+MAXN+" câmeras. Remova alguma para adicionar outra.");return}
 WL.items.unshift({id,p:0,n:""});changed();
 say("Na lista de desejos: "+c.n,["Ver lista",()=>window.tab("wsh")])}
function removeItem(id){const it=find(id);if(!it)return;const i=WL.items.indexOf(it),card=qs('#wsh article[data-wid="'+id+'"]'),nx=card&&(card.nextElementSibling||card.previousElementSibling);
 WL.items.splice(i,1);changed();
 const nid=nx&&nx.dataset&&nx.dataset.wid,f=nid&&qs('#wsh article[data-wid="'+nid+'"] [data-wrm]')||qs("#wsh-h");if(f)f.focus({preventScroll:false});
 say("Tirada da lista de desejos: "+B[id].n,["Desfazer",()=>{if(!find(id)){WL.items.splice(Math.min(i,WL.items.length),0,it);changed()}}])}
function setPri(id,p){const it=find(id);if(!it)return;it.p=it.p==p?0:p;writeStore();updateLinkBox();
 if(WL.s=="pri")render('[data-wp="'+p+'"][data-wid="'+id+'"]');
 else qa('#wsh [data-wp][data-wid="'+id+'"]').forEach(b=>b.setAttribute("aria-pressed",it.p==+b.dataset.wp))}
/* "Já comprei": sai dos desejos e vai para Minha coleção (★) */
function bought(id){const it=find(id),c=B[id];if(!it||!c)return;const i=WL.items.indexOf(it),had=MY.has(id);
 WL.items.splice(i,1);MY.add(id);svMy();changed();if(built){build();upd()}if(sel)info();
 say(c.n+" foi para Minha coleção",["Desfazer",()=>{if(!find(id))WL.items.splice(Math.min(i,WL.items.length),0,it);if(!had){MY.delete(id);svMy();if(built){build();upd()}if(sel)info()}changed()}])}
/* junta uma lista de fora (link ou backup) com a da pessoa, sem apagar nada */
function mergeIn(inc){let dup=0,skipped=0;const fresh=[];
 clean(inc).forEach(x=>{const m=find(x.id);if(m){dup++;if(!m.p&&x.p)m.p=x.p;if(!m.n&&x.n)m.n=x.n}else fresh.push(x)});
 const room=Math.max(0,MAXN-WL.items.length);if(fresh.length>room){skipped=fresh.length-room;fresh.length=room}
 WL.items=fresh.concat(WL.items);changed();return{added:fresh.length,dup,skipped}}

/* ---------- link para compartilhar ---------- */
const b64e=s=>{let r="";new TextEncoder().encode(s).forEach(x=>r+=String.fromCharCode(x));return btoa(r).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")};
const b64d=s=>{s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";return new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0)))};
function baseUrl(){let u="";try{if(/^https?:$/.test(location.protocol))u=location.href.split("#")[0]}catch(e){}
 if(!u){const m=qs('meta[property="og:url"]');u=m&&/^https:\/\//.test(m.content)?m.content:""}
 if(!u)try{u=location.href.split("#")[0]}catch(e){}return u}
function hashFor(items,notesMax){let h="w="+items.map(x=>x.id).join(",");
 if(items.some(x=>x.p))h+="&wp="+items.map(x=>x.p).join("");
 if(notesMax>0){const o={};let k=0;items.forEach((x,i)=>{if(x.n&&k<notesMax){o[i]=x.n.slice(0,NOTELINK);k++}});if(k)h+="&wn="+b64e(JSON.stringify(o))}
 return h}
function linkFor(items){const all=inclNotes?items.filter(x=>x.n).length:0;let k=all,h=hashFor(items,k);while(k>0&&h.length>MAXHASH){k--;h=hashFor(items,k)}
 return{url:baseUrl()+"#"+h,cut:all-k}}
function parseHash(hash){let q;try{q=new URLSearchParams(String(hash).replace(/^#/,""))}catch(e){return null}
 if(!q.has("w"))return null;
 const raw=(q.get("w")||"").split(",").slice(0,MAXN+60),pr=q.get("wp")||"";let notes={};
 try{const wn=q.get("wn");if(wn&&/^[A-Za-z0-9_-]{1,12000}$/.test(wn)){const o=JSON.parse(b64d(wn));if(o&&typeof o=="object"&&!Array.isArray(o))notes=o}}catch(e){}
 const items=[],seen=new Set();let bad=0;
 raw.forEach((id,i)=>{id=id.trim().toLowerCase();if(!id)return;if(!okId(id)){bad++;return}if(seen.has(id)||items.length>=MAXN)return;seen.add(id);
  const nt=Object.prototype.hasOwnProperty.call(notes,i)?notes[i]:"";items.push({id,p:cleanPri(pr[i]),n:cleanNote(nt)})});
 return{items,bad}}
function openShared(hash){const r=parseHash(hash);
 if(!r||!r.items.length){SH=null;badLink=true;return false}
 SH={items:r.items,bad:r.bad,src:String(hash)};badLink=false;return true}
function exitShared(focus){SH=null;try{if(/(^#|&)w=/.test(location.hash))history.replaceState(null,"","#t=wsh")}catch(e){}render();if(focus){const h=qs("#wsh-h");if(h)h.focus()}}
function adopt(){if(!SH)return;const before=WL.items.slice(),r=mergeIn(SH.items);exitShared(true);
 if(r.added)toast(plural(r.added,"câmera adicionada","câmeras adicionadas")+" à sua lista"+(r.dup?" ("+r.dup+" já "+(r.dup==1?"estava":"estavam")+")":"")+(r.skipped?". "+r.skipped+" ficaram de fora (limite de "+MAXN+")":""),["Desfazer",()=>{WL.items=before;changed()}]);
 else toast("Você já tem todas essas câmeras na sua lista")}
/* copiar: Clipboard API, depois um campo escondido; se nada funcionar, mostra a caixa do link para copiar à mão */
async function copyText(s){try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(s);return true}}catch(e){}
 const ae=document.activeElement;
 try{const ta=document.createElement("textarea");ta.value=s;ta.setAttribute("readonly","");ta.setAttribute("aria-hidden","true");ta.style.cssText="position:fixed;top:0;left:0;width:1px;height:1px;opacity:0";document.body.appendChild(ta);ta.select();ta.setSelectionRange(0,s.length);const ok=document.execCommand("copy");ta.remove();if(ae&&ae.focus)ae.focus({preventScroll:true});return ok}
 catch(e){return false}}
function showLinkBox(){const d=qs("#wsh-ld");if(d){d.open=true;linkOpen=true}const i=qs("#wsh-lk");if(i){i.focus();i.select()}toast("Não consegui copiar sozinho. Copie o link da caixa.")}
async function copyLink(){if(!WL.items.length)return;const L=linkFor(WL.items);
 if(await copyText(L.url))toast(L.cut?"Link copiado. "+plural(L.cut,"nota ficou","notas ficaram")+" de fora para o link não ficar longo.":"Link da lista copiado");else showLinkBox()}
async function shareLink(){if(!WL.items.length)return;const L=linkFor(WL.items);
 try{await navigator.share({title:"Minha lista de desejos de câmeras",text:"Minha lista de desejos ("+plural(WL.items.length,"câmera","câmeras")+") em Minha Câmera",url:L.url})}
 catch(e){if(e&&e.name=="AbortError")return;if(await copyText(L.url))toast("Link da lista copiado");else showLinkBox()}}
function updateLinkBox(){const i=qs("#wsh-lk");if(!i||SH)return;const L=linkFor(WL.items);i.value=L.url;
 const s=qs("#wsh-ln");if(s)s.textContent=L.url.length+" caracteres"+(L.cut?" · "+plural(L.cut,"nota fora","notas fora")+", para o link não ficar longo":"")}

/* ---------- backup em arquivo, texto e CSV ---------- */
const stamp=()=>new Date().toISOString();
async function backup(){if(!WL.items.length){toast("Sua lista está vazia");return}
 const o={app:"evolucao-das-cameras",tipo:"desejos",v:1,t:stamp(),mk:WL.mk,items:WL.items.map(x=>({id:x.id,p:x.p,n:x.n}))};
 const r=await saveFile("desejos-camera.json",new Blob([JSON.stringify(o,null,1)],{type:"application/json"}));
 toast(r=="declined"?"Backup cancelado":r=="host"?"Este aplicativo não salva arquivos. Abra a página no navegador.":"Backup salvo: desejos-camera.json")}
async function restore(file){
 try{
  if(file.size>2e6)throw new Error("grande");
  const j=JSON.parse(await file.text());
  if(!j||typeof j!="object"||Array.isArray(j)&&!j.length)throw new Error("forma");
  if(!Array.isArray(j)&&Array.isArray(j.my)&&!Array.isArray(j.items)){toast("Esse arquivo é um backup da Minha coleção. Restaure-o na aba Minha coleção.");return}
  const arr=Array.isArray(j)?j:j.items;
  if(!Array.isArray(arr))throw new Error("forma");
  const inc=clean(arr);
  if(!inc.length){toast("O arquivo não tem nenhuma câmera que eu reconheça.");return}
  const r=mergeIn(inc);
  toast("Backup restaurado: "+plural(r.added,"câmera nova","câmeras novas")+(r.dup?" ("+r.dup+" já "+(r.dup==1?"estava":"estavam")+" na lista)":"")+(r.skipped?". "+r.skipped+" ficaram de fora (limite de "+MAXN+")":""))
 }catch(e){toast("Esse arquivo não parece um backup da lista de desejos. Escolha o desejos-camera.json.")}}
function asText(items){const m=MKB[WL.mk],t=totals(items);
 const L=items.map((x,i)=>{const c=B[x.id],r=pm(c,WL.mk);return(i+1)+". "+qn(c)+" ("+c.y+")"+(x.p?" · prioridade "+PN[x.p].toLowerCase():"")+(r?" · "+m.n+": "+prange(c,WL.mk)+(r.conf=="v"?" (visto)":" (estimado)"):"")+(x.n?" · "+x.n:"")});
 return"Minha lista de desejos · Minha Câmera\n\n"+L.join("\n")+(t.n?"\n\nTotal estimado ("+m.n+"): "+rangeTxt(t):"")+"\n\nAbrir a lista: "+linkFor(WL.items).url}
async function copyAsText(){if(!WL.items.length)return;if(await copyText(asText(sortedList(WL.items))))toast("Lista copiada como texto");else toast("Não consegui copiar. Tente o backup ou o link.")}
async function saveCsv(){if(!WL.items.length)return;
 const q=s=>{s=String(s);if(/^[=+\-@\t\r]/.test(s))s="'"+s;return'"'+s.replace(/"/g,'""')+'"'},m=MKB[WL.mk];
 const rows=[["Câmera","Marca","Ano","Categoria","Prioridade","Mercado","Preço mínimo","Preço máximo","Moeda","Selo do preço","Nota"]];
 sortedList(WL.items).forEach(x=>{const c=B[x.id],r=pm(c,WL.mk);rows.push([qn(c),c.b,c.y,CAT[c.l][0],x.p?PN[x.p]:"",m.n,r?r.lo:"",r?r.hi:"",m.s,r?(r.conf=="v"?"visto":"estimado"):"",x.n])});
 const blob=new Blob(["﻿"+rows.map(r=>r.map(q).join(";")).join("\r\n")],{type:"text/csv;charset=utf-8"}),r=await saveFile("desejos-camera.csv",blob);
 toast(r=="declined"?"Cancelado":r=="host"?"Este aplicativo não salva arquivos. Abra a página no navegador.":"Planilha CSV salva: desejos-camera.csv")}

/* ---------- a aba ---------- */
function card(x,ro){const c=B[x.id],mine=MY.has(x.id),nm=esc(qn(c)),id=esc(x.id);
 const edit=ro
  ?(x.p?`<p class="wpv">Prioridade: <b>${PN[x.p]}</b></p>`:"")+(x.n?`<p class="wnv">${esc(x.n)}</p>`:"")
  :`<div class="wpri" role="group" aria-label="Prioridade: ${nm}"><span>Prioridade</span>${[1,2,3].map(p=>`<button type="button" class="qc" style="--c:${PCOL[p]}" data-wp="${p}" data-wid="${id}" aria-pressed="${x.p==p}">${PN[p]}</button>`).join("")}</div><label class="wnl"><span>Nota</span><input class="in" maxlength="${MAXNOTE}" data-wn="${id}" value="${esc(x.n)}" placeholder="Ex.: só se vier com a lente 50 mm" autocomplete="off"></label>`;
 const acts=ro?window.wishBtn(x.id,"btn"):(mine?"":`<button type="button" class="btn" data-wbuy="${id}" title="Tira dos desejos e põe em Minha coleção" aria-label="Já comprei ${nm}: mover para Minha coleção">Já comprei</button>`)+`<button type="button" class="btn" data-wrm="${id}" aria-label="Remover ${nm} da lista de desejos">Remover</button>`;
 return`<article class="rc wi" style="--b:${BR[c.b]}" data-wid="${id}"><div class="rph" data-rph="${id}"></div><span class="nb">${esc(c.b)} · ${c.y}</span><h3>${esc(c.n)}</h3><span class="sub">${esc(CAT[c.l][0])} · ${esc(c.fm)} · ${esc(c.mts.join(" + "))}</span><p class="wpr">${priceHTML(c)}</p>${mine?'<span class="wmine">★ Já está na sua coleção</span>':""}${edit}<div class="ac"><button type="button" class="btn p" data-tg="${id}" aria-label="Ver ${nm} no mapa">Ver no mapa</button>${acts}</div>${srch(c)}</article>`}
function summary(list){const t=totals(list),mk=MKB[WL.mk],n=list.length;let tot;
 if(!t.n)tot="Sem estimativa de preço para estas câmeras neste mercado.";
 else{const eq=WL.mk=="br"?"":` <small class="sub">(≈ R$ ${fmtN(rbrl(toBRL(t.lo,WL.mk)))} a ${fmtN(rbrl(toBRL(t.hi,WL.mk)))})</small>`;tot=`Total estimado · ${mk.n}: <b>${rangeTxt(t)}</b>${eq}`}
 const det=t.n?`${t.n} de ${n} com preço${t.nv?` (${t.nv} visto, ${t.n-t.nv} estimado)`:" (todos estimados)"}${t.miss?`; ${t.miss} sem estimativa`:""}. `:"";
 return`<div class="wsum"><div><div class="wn">${plural(n,"câmera","câmeras")}</div><div class="wtot">${tot}</div><small class="sub">${det}Soma das faixas de cada câmera, sem frete nem imposto de importação. <button class="lk" data-px type="button">Como calculamos os preços</button></small></div>
<div class="wctl"><div class="fl2"><span id="wsh-mkl">Preço de</span><div class="grp" role="group" aria-labelledby="wsh-mkl">${MKT.map(m=>`<button type="button" class="qc" data-wmk="${m.k}" aria-pressed="${WL.mk==m.k}">${m.n}</button>`).join("")}</div></div>
<label class="fl2"><span>Ordenar por</span><select class="sl" id="wsh-s">${SORTS.map(([k,t])=>`<option value="${k}"${WL.s==k?" selected":""}>${t}</option>`).join("")}</select></label></div></div>`}
function emptyHTML(){return`<div class="em2 wem"><svg class="wh" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.7s-7.6-4.6-9.4-9.4C1.3 7.8 3.4 4.4 7 4.4c2 0 3.6 1 5 3 1.4-2 3-3 5-3 3.6 0 5.7 3.4 4.4 6.9-1.8 4.8-9.4 9.4-9.4 9.4z"/></svg><b>Sua lista de desejos está vazia</b>
<p class="sub">Toque no coração ${HEART.replace('class="wh"','class="wh wi0"')} (“Desejo”) em uma câmera: na ficha do mapa, na Lista ou nas sugestões da Busca ideal. Aqui você compara os preços de usado, anota o que quer, escolhe as prioridades e compartilha por link.</p>
<div class="tch"><button type="button" class="btn p" data-wgo="lst">Ver a Lista de câmeras</button><button type="button" class="btn" data-wgo="buy">Fazer a Busca ideal</button><button type="button" class="btn" data-wa="rs">⬆ Restaurar backup</button></div></div>`}
function ownHead(){const L=WL.items.length?linkFor(WL.items):null,canShare=typeof navigator.share=="function";
 return`<div class="wact${canShare?"":" wact1"}" role="group" aria-label="Compartilhar e guardar a lista"><button type="button" class="btn p" data-wa="link">Copiar link da lista</button>${canShare?'<button type="button" class="btn" data-wa="share">Compartilhar</button>':""}<button type="button" class="btn" data-wa="bk">⬇ Salvar backup</button><button type="button" class="btn" data-wa="rs">⬆ Restaurar backup</button><button type="button" class="btn" data-wa="txt">Copiar como texto</button><button type="button" class="btn" data-wa="csv">Baixar CSV</button></div>
<details class="wlkd" id="wsh-ld"${linkOpen?" open":""}><summary>Ver o link e as opções</summary><label class="ck"><input type="checkbox" id="wsh-notes"${inclNotes?" checked":""}> Incluir minhas notas no link (quem abrir vai ler o que você escreveu)</label><input class="in" id="wsh-lk" readonly aria-label="Link da sua lista" value="${esc(L?L.url:"")}"><small class="sub" id="wsh-ln"></small><p class="sub">A lista vai dentro do próprio link: nada é enviado a um servidor. Quem abrir vê a lista numa tela separada e escolhe se quer adicioná-la à própria lista.</p></details>`}
function render(keep){const el=qs("#wsh");if(!el)return;const y=el.scrollTop,ro=!!SH,list=ro?SH.items:WL.items,n=list.length;
 let h=`<div class="gw wsh"><h2 id="wsh-h" tabindex="-1">${ro?"Lista compartilhada":"Lista de desejos"}</h2>`;
 if(ro){const have=SH.items.filter(x=>find(x.id)).length;
  h+=`<section class="wbn" role="region" aria-label="Lista compartilhada"><b>Esta é uma lista compartilhada com você</b><p>${plural(n,"câmera","câmeras")}. Ela não muda a sua lista até você escolher adicioná-la.${have?` Você já tem ${have==n?"todas":have} na sua lista.`:""}${SH.bad?` ${plural(SH.bad,"item do link não foi reconhecido e ficou","itens do link não foram reconhecidos e ficaram")} de fora.`:""}</p><div class="tch"><button type="button" class="btn p" data-wa="adopt">Adicionar todas à minha lista</button><button type="button" class="btn" data-wa="close">Fechar</button></div></section>`}
 else h+=`<p class="sub wint">As câmeras que você quer comprar. A lista fica salva só neste navegador: para levá-la a outro aparelho ou mandar para alguém, use o link ou o backup. Ela é diferente de <b>Minha coleção</b>, onde ficam as câmeras que você já tem.</p>${mem?'<p class="wmem" role="status">Este navegador não deixa guardar dados desta página. Sua lista vale só enquanto a página estiver aberta. Use <b>⬇ Salvar backup</b> para não perdê-la.</p>':""}`;
 if(!n&&!ro)h+=emptyHTML();
 else{h+=summary(list)+(ro?"":ownHead())+`<div class="rs wl">${sortedList(list).map(x=>card(x,ro)).join("")}</div>`}
 h+=`<input type="file" id="wsh-rf" accept=".json,application/json" hidden></div>`;
 el.innerHTML=h;el.scrollTop=y;updateLinkBox();lazyPhotos(el);
 if(keep){const f=qs(keep,el);if(f)f.focus({preventScroll:true})}}
/* fotos: só buscam quando o cartão aparece na tela (a lista pode ter centenas) */
function lazyPhotos(root){if(typeof phLazy!="function")return;if(io){io.disconnect();io=null}
 if(!("IntersectionObserver" in window)){phLazy(root);return}
 io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){io.unobserve(en.target);phLazy(en.target)}}),{rootMargin:"300px"});
 qa("article[data-wid]",root).forEach(c=>io.observe(c))}
function enter(){if(badLink){badLink=false;toast("O link que você abriu não tem câmeras que eu reconheça. Aqui está a sua lista.")}
 render();
 if(SH)queueMicrotask(()=>{try{history.replaceState(null,"",SH.src.charAt(0)=="#"?SH.src:"#"+SH.src)}catch(e){}})}   /* mantém o #w= na barra, para o link poder ser copiado de lá */

/* ---------- eventos ---------- */
document.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;
 const wi=t.closest("[data-wi]");if(wi){e.preventDefault();toggleWish(wi.dataset.wi);return}
 const el=qs("#wsh");if(!el||!el.contains(t))return;
 let b;
 if(b=t.closest("[data-wa]")){const a=b.dataset.wa;
  if(a=="link")copyLink();else if(a=="share")shareLink();else if(a=="bk")backup();else if(a=="txt")copyAsText();else if(a=="csv")saveCsv();
  else if(a=="rs"){const f=qs("#wsh-rf");f.value="";f.click()}
  else if(a=="adopt")adopt();else if(a=="close")exitShared(true);
  return}
 if(b=t.closest("[data-wp]")){setPri(b.dataset.wid,+b.dataset.wp);return}
 if(b=t.closest("[data-wrm]")){removeItem(b.dataset.wrm);return}
 if(b=t.closest("[data-wbuy]")){bought(b.dataset.wbuy);return}
 if(b=t.closest("[data-wmk]")){WL.mk=b.dataset.wmk;writeStore();render('[data-wmk="'+WL.mk+'"]');return}
 if(b=t.closest("[data-wgo]")){window.tab(b.dataset.wgo)}});
document.addEventListener("change",e=>{const t=e.target;
 if(t.id=="wsh-rf"&&t.files&&t.files[0]){restore(t.files[0]);t.value=""}
 else if(t.id=="wsh-s"){WL.s=t.value;writeStore();render("#wsh-s")}
 else if(t.id=="wsh-notes"){inclNotes=t.checked;updateLinkBox()}});
document.addEventListener("input",e=>{const t=e.target;if(t.dataset&&t.dataset.wn){const it=find(t.dataset.wn);if(it){it.n=cleanNote(t.value);saveSoon();updateLinkBox()}}});
document.addEventListener("focusin",e=>{if(e.target.id=="wsh-lk")e.target.select()});
document.addEventListener("toggle",e=>{if(e.target.id=="wsh-ld")linkOpen=e.target.open},true);

/* ---------- ligação com as abas e com os links #w= ---------- */
const _th=window.tabHook;
window.tabHook=function(k){if(_th)_th.apply(this,arguments);if(k=="wsh")enter()};
/* quem cola um link #w= com o site já aberto */
function checkHash(){let h="";try{h=location.hash}catch(e){return}
 if(!/(^#|&)w=/.test(h))return;
 const fresh=!(SH&&SH.src===h);if(fresh)openShared(h);
 if(qs("#app").classList.contains("hide")){qs("#hero").classList.add("gone");qs("#open").click()}
 if(fresh||window.__ct!="wsh")window.tab("wsh",true)}   /* "voltar" até um #w= também reabre a lista recebida */
addEventListener("hashchange",checkHash);
addEventListener("popstate",()=>setTimeout(checkHash,0));

readStore();
try{if(/(^#|&)w=/.test(location.hash))openShared(location.hash)}catch(e){}
badge();
})();
/* ===== Visual 2026: tela inicial, navegação, ícones, ficha, lista, primeira vista do mapa =====
   Este arquivo só ENVOLVE funções que já existem (info, build, upd, mini, ltR, tab) e mexe no DOM depois que elas rodam.
   Assim ele quase não conflita com os outros módulos. Estilos: src/css/hero.css e src/css/visual.css.

   COMO REGISTRAR UMA ABA NOVA (hoje são 9; a "Fotografar", id "jogo", é a 9ª). Seis lugares:
     1. src/base.html: botão em <nav class="tabs"> (copie um existente: data-tab="x", svg.ti, span.tx e span.sx)
        e a <section id="x" class="hide"> no fim do #app.
     2. src/js/01-base1.js: TABS (a chave da aba -> lista de seletores que aparecem junto).
     3. src/js/05-v3.js: TT (título da página) e MAIN (seletor do marco principal).
     4. src/js/03-v2b.js: tabHook(k) se a aba precisa montar o conteúdo ao abrir.
     5. Aqui, NAV_PRIMARY (logo abaixo): no celular a barra inferior mostra só estas abas e as demais vão para "Mais".
        A aba nova aparece em "Mais" sozinha; se quiser que ela ocupe um lugar fixo na barra, acrescente a chave em NAV_PRIMARY
        (no máximo 4, para a barra ficar com 5 itens de pelo menos 44 px).
     6. construir.py: PAGINAS (pasta da página da aba, título e descrição para o Google). */
(function(){
"use strict";
const qa=(s,r)=>[...(r||document).querySelectorAll(s)];
const RM=matchMedia("(prefers-reduced-motion: reduce)");
const NAV_PRIMARY=["tree","lst","buy","col"];
const NS="http://www.w3.org/2000/svg";

/* ============ ícones (SVG linear, traço 1.8, o mesmo dos ícones das abas) ============ */
const IC={
 download:'<path d="M12 4v11"/><path d="M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19h14"/>',
 upload:'<path d="M12 15V4"/><path d="M7.5 8.5L12 4l4.5 4.5"/><path d="M5 19h14"/>',
 star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
 starf:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" fill="currentColor"/>',
 left:'<path d="M15 5l-7 7 7 7"/>',right:'<path d="M9 5l7 7-7 7"/>',
 down:'<path d="M6 9l6 6 6-6"/>',up:'<path d="M6 15l6-6 6 6"/>',
 arl:'<path d="M19 12H5M11 6l-6 6 6 6"/>',arr:'<path d="M5 12h14M13 6l6 6-6 6"/>',
 vs:'<path d="M4 8h13M13.5 4.5L17 8l-3.5 3.5"/><path d="M20 16H7M10.5 12.5L7 16l3.5 3.5"/>',
 x:'<path d="M6 6l12 12M18 6L6 18"/>',check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 swap:'<path d="M4 8h14M14.5 4.5L18 8l-3.5 3.5"/><path d="M20 16H6M9.5 12.5L6 16l3.5 3.5"/>',
 sortu:'<path d="M12 19V6M7 11l5-5 5 5"/>',sortd:'<path d="M12 5v13M7 13l5 5 5-5"/>',sort:'<path d="M8 9l4-4 4 4M8 15l4 4 4-4"/>',
 more:'<circle cx="5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="19" cy="12" r="1.3" fill="currentColor"/>',
 link:'<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3A4 4 0 0011 18.7l1-1"/>',
 eraser:'<path d="M20 20H9L4 15a1.5 1.5 0 010-2.1l8.4-8.4a1.5 1.5 0 012.1 0l5 5a1.5 1.5 0 010 2.1L12 19"/><path d="M8 11l5 5"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',
 fit:'<path d="M4 9V5h4M20 9V5h-4M4 15v4h4M20 15v4h-4"/>',
 legend:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r=".6" fill="currentColor"/>',
 jump:'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
 mini:'<rect x="4" y="4" width="16" height="16" rx="2.5"/><rect x="8" y="8" width="6" height="5" rx="1"/>',
 filter:'<path d="M4 6h16M7 12h10M10 18h4"/>',
 chevl:'<path d="M14 7l-5 5 5 5"/>'
};
const svg=(k,cls)=>'<svg class="ic'+(cls?" "+cls:"")+'" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+IC[k]+'</svg>';
window.__icon=svg;
/* glifo de texto -> ícone */
const GL={"⬇":"download","⬆":"upload","★":"starf","☆":"star","⚔":"vs","✕":"x","✓":"check","←":"arl","→":"arr","▾":"down","▴":"up","⇄":"swap","▲":"sortu","▼":"sortd","↕":"sort","↑":"sortu","↓":"sortd","◂":"chevl"};
const GRE=/[⬇⬆★☆⚔✕✓←→▾▴⇄▲▼↕↑↓◂▰▱]/;
const SKIP=/^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION|SELECT|SVG|TITLE|NOSCRIPT)$/i;
function iconize(root){
 if(!root||root.nodeType===8)return;
 if(root.nodeType===3){fixText(root);return}
 if(root.nodeType!==1||SKIP.test(root.tagName)||root.closest&&root.closest("#tree,svg,#hero"))return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode(n){const p=n.parentNode;if(!p||SKIP.test(p.nodeName)||(p.closest&&p.closest("svg")))return NodeFilter.FILTER_REJECT;return GRE.test(n.nodeValue)||n.nodeValue.trim()==="×"?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}});
 const L=[];while(w.nextNode())L.push(w.currentNode);L.forEach(fixText)}
function fixText(n){
 const t=n.nodeValue;if(!n.parentNode)return;
 if(t.trim()==="×"){const s=document.createElement("span");s.innerHTML=svg("x");n.replaceWith(s.firstChild);return}
 if(!GRE.test(t))return;
 const f=document.createDocumentFragment();let buf="";
 const flush=()=>{if(buf){f.append(document.createTextNode(buf));buf=""}};
 for(const ch of t){
  if(GL[ch]){flush();const s=document.createElement("span");s.innerHTML=svg(GL[ch]);f.append(s.firstChild)}
  else if(ch==="▰"||ch==="▱"){flush();const i=document.createElement("i");i.className="pip"+(ch==="▰"?" on":"");i.setAttribute("aria-hidden","true");f.append(i)}
  else buf+=ch}
 flush();n.replaceWith(f)}
let pend=new Set(),sched=false;
const mo=new MutationObserver(ms=>{for(const m of ms)m.addedNodes.forEach(n=>{if(n.nodeType===1||n.nodeType===3)pend.add(n)});
 if(!sched&&pend.size){sched=true;requestAnimationFrame(()=>{sched=false;const a=[...pend];pend=new Set();a.forEach(n=>{if(n.isConnected)iconize(n)})})}});
mo.observe($("#app"),{childList:true,subtree:true});
iconize($("#app"));
window.iconize=iconize;

/* ============ tela inicial ============ */
const H=$("#hero");
(function hero(){
 const ring=H.querySelector(".hr-ring");
 /* anel de abertura: marcas a cada 3°, números f e escala de distância */
 let g="";
 g+='<circle r="196"/><circle r="188" class="lt"/><circle r="150"/><circle r="124"/><circle r="104" stroke-dasharray="1 6"/>';
 for(let i=0;i<120;i++){const a=i*3,long=i%5===0,r1=188,r2=long?176:182;g+='<path d="M0 -'+r1+'V-'+r2+'" transform="rotate('+a+')"'+(long?' class="lt"':'')+'/>'}
 ["1.4","2","2.8","4","5.6","8","11","16","22"].forEach((t,i)=>{const a=-108+i*27;g+='<text transform="rotate('+a+') translate(0 -161)" y="4">'+t+'</text>'});
 ["∞","10","5","3","2","1,2","0,9"].forEach((t,i)=>{const a=-84+i*28;g+='<text transform="rotate('+a+') translate(0 -134)" y="4" style="font-size:10px">'+t+'</text>'});
 ring.innerHTML=g;
 /* linha do tempo: uma câmera de cada geração, com dados reais do acervo */
 const RAIL=[["brownie2","cm-box","Caixa"],["vpk","cm-fold","Fole",1],["rfx0","cm-tlr","TLR"],["leicam3","cm-rf","Telemétrica"],["ae1","cm-slr","SLR"],["ss80","cm-cmp","Compacta"],["40d","cm-dslr","DSLR",1],["r5","cm-mir","Mirrorless"]];
 const rail=$("#hrail"),pos=y=>((y-YMIN)/(YMAX-YMIN)*100).toFixed(2);
 let h='<p class="hr-cap">Uma câmera de cada geração. Toque numa delas para vê-la no mapa.</p><div class="rl-tr"><i class="rl-line"></i>';
 for(let y=1910;y<=2020;y+=10)h+='<i class="rl-tk'+(y%50===0?" m":"")+'" style="--p:'+pos(y)+'"></i>';
 RAIL.forEach(([id,sym,era,m],i)=>{const c=B[id];if(!c)return;
  h+='<button type="button" class="rl-it" data-id="'+id+'"'+(m?' data-m="1"':"")+' style="--p:'+pos(c.y)+';--n:'+i+'" aria-label="'+esc(c.n)+', '+c.y+', '+era.toLowerCase()+'. Ver no mapa" title="'+esc(c.n)+'"><svg class="rl-cm" viewBox="0 0 96 64" aria-hidden="true"><use href="#'+sym+'"/></svg><i class="rl-st"></i><i class="rl-dot"></i><span class="rl-y">'+c.y+'</span><span class="rl-e">'+era+'</span></button>'});
 rail.innerHTML=h+"</div>";
 /* tema: espelha o botão do aplicativo */
 const t0=$("#thb"),t1=$("#hthb");
 const sync=()=>{t1.innerHTML=t0.innerHTML;t1.setAttribute("aria-label",t0.getAttribute("aria-label")||"Alternar tema");t1.title=t0.title||""};
 new MutationObserver(sync).observe(t0,{childList:true,attributes:true,attributeFilter:["aria-label"]});sync();
 t1.onclick=()=>t0.click();
})();
function countTo(el,n,delay){
 if(RM.matches){el.textContent=n;return}
 el.textContent="0";
 setTimeout(()=>{const s=performance.now();requestAnimationFrame(function f(now){const p=Math.min(1,(now-s)/1300);el.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})},delay)}
function heroCounters(){
 countTo($("#hn"),C.length,900);countTo($("#hbr"),Object.keys(BR).length,1010);countTo($("#hct"),CAT.length,1120);countTo($("#hyr"),YMAX-YMIN+1,1230)}
function heroMine(){
 const el=$("#hmy"),ids=[...MY].filter(i=>B[i]);
 if(!ids.length){el.hidden=true;el.innerHTML="";return}
 el.hidden=false;
 el.innerHTML='<span class="hr-k"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>Suas câmeras</span>'+
  ids.slice(0,3).map(i=>'<button type="button" class="hr-chip" data-id="'+i+'" aria-label="'+esc(B[i].n)+', '+B[i].y+'. Ver no mapa">'+esc(B[i].n)+' <small>'+B[i].y+'</small></button>').join("")+
  (ids.length>3?'<button type="button" class="hr-chip" data-hgo="col">+'+(ids.length-3)+' na coleção</button>':"")}
function enter(k,id){
 $("#open").click();
 if(id)goCam(id);else if(k&&k!=="tree")window.tab(k)}
H.addEventListener("click",e=>{
 const g=e.target.closest("[data-hgo]"),c=e.target.closest("[data-id]");
 if(g){enter(g.dataset.hgo);return}
 if(c)enter("tree",c.dataset.id)});
heroCounters();heroMine();
$("#home").addEventListener("click",()=>{heroMine();heroCounters()});
/* o parallax do anel usa --mx/--my, já definidos pelo pointermove do módulo 1 */

/* ============ navegação: abas, "Mais" no celular ============ */
(function nav(){
 const tabs=$(".tabs");
 const sec=()=>qa(".tab[data-tab]",tabs).filter(b=>!NAV_PRIMARY.includes(b.dataset.tab));
 sec().forEach(b=>b.classList.add("sec"));
 const mb=document.createElement("button");
 mb.type="button";mb.className="tab more";mb.id="more-b";mb.setAttribute("aria-haspopup","true");mb.setAttribute("aria-expanded","false");mb.setAttribute("aria-controls","more");
 mb.innerHTML='<svg class="ti" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/></svg><span class="tx">Mais seções</span><span class="sx" aria-hidden="true">Mais</span>';
 tabs.append(mb);
 const sh=document.createElement("div");sh.id="more";sh.hidden=true;sh.setAttribute("role","group");sh.setAttribute("aria-label","Mais seções");
 $("#app").append(sh);
 const fill=()=>{sh.innerHTML=sec().map(b=>{const ic=b.querySelector(".ti"),lb=(b.querySelector(".tx")||b).textContent.trim();
  return '<button type="button" data-more="'+b.dataset.tab+'"'+(window.__ct===b.dataset.tab?' class="on" aria-current="page"':"")+'>'+(ic?ic.outerHTML.replace('class="ti"','class="ic"'):"")+'<span>'+esc(lb)+'</span></button>'}).join("")+
  qa("a.tab",tabs).map(a=>'<a href="'+esc(a.getAttribute("href"))+'">'+a.querySelector(".ti").outerHTML.replace('class="ti"','class="ic"')+'<span>'+esc(a.querySelector(".tx").textContent)+'</span></a>').join("")};
 const close=(back)=>{if(sh.hidden)return;sh.hidden=true;mb.setAttribute("aria-expanded","false");if(back)mb.focus()};
 mb.onclick=()=>{if(!sh.hidden){close();return}fill();sh.hidden=false;mb.setAttribute("aria-expanded","true");const f=sh.querySelector("button,a");if(f)f.focus()};
 sh.addEventListener("click",e=>{const b=e.target.closest("[data-more]");if(b){close();window.tab(b.dataset.more)}});
 document.addEventListener("click",e=>{if(!sh.hidden&&!e.target.closest("#more,#more-b"))close()});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!sh.hidden){close(true);e.stopPropagation()}},true);
 const sync=k=>{const isSec=sec().some(b=>b.dataset.tab===k);mb.classList.toggle("on",isSec);isSec?mb.setAttribute("aria-current","page"):mb.removeAttribute("aria-current");close();
  const on=tabs.querySelector('.tab[data-tab="'+k+'"]');
  if(on&&on.offsetParent&&tabs.scrollWidth>tabs.clientWidth+2&&getComputedStyle(tabs).position!=="fixed"){const r=on.getBoundingClientRect(),t=tabs.getBoundingClientRect();if(r.left<t.left+8||r.right>t.right-8)tabs.scrollTo({left:tabs.scrollLeft+r.left-t.left-48,behavior:RM.matches?"auto":"smooth"})}};
 const _t=window.tab;window.tab=function(k){const r=_t.apply(this,arguments);sync(k);return r};
 sync(window.__ct||"tree");
})();

/* ============ barra de busca: menu "⋯" com Excel, copiar link e limpar filtros ============ */
(function toolbar(){
 const tb=$(".tb"),ft=$("#ft");if(!tb||!ft)return;
 const w=document.createElement("div");w.className="mn-w";
 w.innerHTML='<button class="btn" id="mnb" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="mn" aria-label="Mais ações" title="Mais ações">'+svg("more")+'</button>';
 ft.after(w);
 const mn=document.createElement("div");mn.id="mn";mn.hidden=true;mn.setAttribute("role","group");mn.setAttribute("aria-label","Mais ações");
 [["xl","download","Baixar em Excel"],["cp","link","Copiar link"],["clr","eraser","Limpar filtros"]].forEach(([id,ic,t])=>{const b=$("#"+id);if(!b)return;b.innerHTML=svg(ic)+t;mn.append(b)});
 tb.append(mn);
 const mb=$("#mnb"),close=back=>{if(mn.hidden)return;mn.hidden=true;mb.setAttribute("aria-expanded","false");if(back)mb.focus()};
 mb.onclick=()=>{if(!mn.hidden){close();return}const fg=$("#fg");if(!fg.classList.contains("hide"))$("#ft").click();mn.hidden=false;mb.setAttribute("aria-expanded","true");const f=mn.querySelector("button");if(f)f.focus()};
 document.addEventListener("click",e=>{if(mn.hidden)return;if(e.target.closest("#mn")||e.target.closest("#ft")||!e.target.closest("#mnb"))close()});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!mn.hidden){close(true);e.stopPropagation()}},true);
 /* "Limpar tudo" sempre à mão quando há filtros ativos (o módulo 05 refaz #afs inteiro a cada mudança) */
 const afsEl=$("#afs");
 const addAll=()=>{if(!afsEl.classList.contains("hide")&&afsEl.children.length&&!afsEl.querySelector("#afc")){const b=document.createElement("button");b.type="button";b.className="chx";b.id="afc";b.textContent="Limpar tudo";afsEl.append(b)}};
 if(afsEl)new MutationObserver(addAll).observe(afsEl,{childList:true,attributes:true,attributeFilter:["class"]});
 document.addEventListener("click",e=>{if(e.target.id==="afc")$("#clr").click()});
})();

/* ============ mapa: minimapa por categoria, estrelas e setas em SVG, primeira vista ============ */
const STAR=(()=>{let d="";for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?2.3:5.4;d+=(i?"L":"M")+(r*Math.cos(a)).toFixed(2)+" "+(r*Math.sin(a)).toFixed(2)}return d+"Z"})();
function svgFix(){
 qa("#tree .n text.st").forEach(t=>{const x=+t.getAttribute("x"),y=+t.getAttribute("y"),p=document.createElementNS(NS,"path");
  p.setAttribute("class","st");p.setAttribute("d",STAR);p.setAttribute("transform","translate("+(x-6)+" "+(y-4.2)+")");t.replaceWith(p)});
 qa("#tree .fo text").forEach(t=>{if(!/◂/.test(t.textContent))return;t.textContent=t.textContent.replace(/\s*◂/,"");
  const r=t.parentNode.querySelector("rect"),p=document.createElementNS(NS,"path"),cx=+r.getAttribute("x")+(+r.getAttribute("width"))-13,cy=+r.getAttribute("y")+(+r.getAttribute("height"))/2;
  p.setAttribute("class","chv");p.setAttribute("d","M2.2 -3.6L-1.4 0 2.2 3.6");p.setAttribute("transform","translate("+cx+" "+cy+")");t.parentNode.append(p)})}
{const _b=window.build;window.build=function(){const r=_b.apply(this,arguments);svgFix();return r}}
window.mini=function(){
 const s=$("#mms");if(!s)return;let g="";
 CAT.forEach((c,i)=>{g+='<rect x="0" y="'+LY[i][0]+'" width="'+W+'" height="'+LY[i][1]+'" fill="'+c[1]+'" opacity=".15"/>'});
 g+='<rect x="0" y="'+FB[0]+'" width="'+W+'" height="'+FB[1]+'" fill="#64748b" opacity=".12"/>';
 C.forEach(c=>{const m=ok(c);if(S.hide&&!m)return;g+='<rect x="'+c.x+'" y="'+c.cy+'" width="150" height="46" rx="8" fill="'+CAT[c.l][1]+'" opacity="'+(m?.95:.12)+'"/>'});
 s.setAttribute("viewBox","0 0 "+W+" "+(yy+8));s.setAttribute("preserveAspectRatio","none");s.innerHTML=g+'<rect class="vp" id="vp"/>';mmv()};
(function minimap(){
 const tw=$("#tw"),b=$("#mmb");if(!tw||!b)return;let on=false;try{on=localStorage.getItem("evcam_mm")==="1"}catch(e){}
 const set=v=>{on=v;tw.classList.toggle("mm-on",v);b.setAttribute("aria-pressed",v);try{localStorage.setItem("evcam_mm",v?"1":"0")}catch(e){}if(v)mmv()};
 b.onclick=()=>set(!on);set(on)})();
/* a primeira vista abre nas câmeras ★ Minhas (ou num quadro com conteúdo), e não em 1901, que é vazio */
let framed=false;
function retime(cx,vw){
 qa("#tree .n").forEach(n=>{const c=B[n.dataset.id];if(c)n.style.animationDelay=Math.round(Math.min(Math.abs((c.x+NW/2)*Z-cx)/vw,1.6)*240)+"ms"});
 qa("#tree .e").forEach(e=>{const c=B[e.dataset.b];if(c)e.style.animationDelay=Math.round(Math.min(Math.abs((c.x+NW/2)*Z-cx)/vw,1.6)*240+120)+"ms"})}
function frameFirst(){
 if(framed)return;framed=true;
 if(location.hash.length>1&&!sel)return;
 const t=$("#tree");if(!t||!t.clientWidth)return;
 const vw=t.clientWidth,vh=t.clientHeight;
 if(sel){retime((B[sel].x+NW/2)*Z,vw);return}
 let pts=C.filter(c=>MY.has(c.id)&&c.cy!=null&&!(S.hide&&!ok(c)));
 if(!pts.length)pts=["ae1","40d","r5"].map(i=>B[i]).filter(c=>c&&c.cy!=null);
 if(!pts.length)return;
 const z=vw<600?.85:1;if(Math.abs(z-Z)>.002)zoom(z);
 const px=c=>(c.x+NW/2)*Z,py=c=>26+(c.cy+NH/2)*Z;
 let best=null;
 pts.forEach(a=>{const g=pts.filter(b=>Math.abs(px(b)-px(a))<=vw*.40&&Math.abs(py(b)-py(a))<=vh*.36);
  if(!best||g.length>best.g.length||(g.length===best.g.length&&a.y>best.a.y))best={a,g}});
 const g=best.g,cx=g.reduce((s,c)=>s+px(c),0)/g.length,cy=g.reduce((s,c)=>s+py(c),0)/g.length;
 t.scrollTo({left:Math.max(0,cx-vw/2),top:Math.max(0,cy-vh/2),behavior:"auto"});
 retime(cx,vw)}
$("#open").addEventListener("click",()=>{try{frameFirst()}catch(e){}});

/* ============ ficha: título primeiro, navegação da família no rodapé ============ */
function fichaFix(){
 const f=$("#info .fade");if(!f)return;
 const nv=f.querySelector(":scope>.nv2"),h=f.querySelector(":scope>h2"),x=f.querySelector(":scope>.x");
 if(h&&x)x.after(h);else if(h)f.prepend(h);
 if(nv){if(nv.children.length){nv.className="fbar";nv.setAttribute("role","group");nv.setAttribute("aria-label","Navegar pela família");f.append(nv)}else nv.remove()}}
{const _i=window.info;window.info=function(){const r=_i.apply(this,arguments);try{fichaFix()}catch(e){}return r}}

/* ============ lista: selos em palavras e legenda curta ============ */
function listaFix(){
 qa('#lt-t td[data-l="Ano conferido"] .vb').forEach(b=>{if(b.dataset.f)return;b.dataset.f="1";b.textContent=b.classList.contains("ok")?"conferido":"a conferir"})}
{const _r=window.ltR;window.ltR=function(){const r=_r.apply(this,arguments);try{listaFix()}catch(e){}return r}}
{const _c=window.ltCtl;window.ltCtl=function(){const r=_c.apply(this,arguments);
 try{if(!$("#lst .lgd")){const p=document.createElement("p");p.className="lgd";
  p.innerHTML='<span><b>Preço</b> <span class="vb ok">visto</span> anúncio ou loja conferida</span><span><span class="vb es">estimado</span> calculado a partir do preço de referência</span><span><b>Ano</b> <span class="vb ok">conferido</span> confirmado em fonte</span><span><span class="vb es">a conferir</span> ainda sem fonte</span>';
  const c=$("#lt-c");if(c)c.after(p)}}catch(e){}
 return r}}
})();
/* ===== Aba Lentes: enciclopédia de lentes (catálogo, guia de escolha, calculadoras e encaixes) =====
   Dados: DADOS.lentes (vem de dados/lentes/*.json) e DADOS.guia_lentes (vem de dados/guia_lentes.json). Formato: docs/LENTES-SCHEMA.md.
   A aba funciona com qualquer quantidade de lentes, inclusive nenhuma (estado vazio gracioso), e com campos null.
   Subabas: Catálogo · Guia de escolha · Calculadoras · Encaixes e adaptadores (a ferramenta antiga: lensR em 03-v2b.js).
   Links diretos: #t=lens · #t=lens&l=<id da lente> · #t=lens&sub=guia|calc|enc. Os filtros do catálogo também vão no link (parâmetros com "l").
   Segurança: todo texto vindo dos dados passa por H()/esc() ou textContent; links só https.
   Reaproveita: preços (06-precos.js), fotos (09-fotos.js), encaixes e adaptadores (02-v2a.js). Estilos: src/css/lentes.css.
   Tudo fica dentro desta função; só window.lnTab, window.lnFor e window.LN (para testes) ficam à mostra. */
(function(){
"use strict";
const RM=matchMedia("(prefers-reduced-motion: reduce)");
const qs=(s,r)=>(r||document).querySelector(s),qa=(s,r)=>[...(r||document).querySelectorAll(s)];
const H=s=>s==null?"":esc(s);
const isN=v=>typeof v==="number"&&isFinite(v);
const nn=v=>isN(v)?v:null;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const nf=(n,d)=>isN(n)?n.toLocaleString("pt-BR",{minimumFractionDigits:d||0,maximumFractionDigits:d||0}):"—";   /* casas fixas */
const nx=(n,m)=>isN(n)?n.toLocaleString("pt-BR",{maximumFractionDigits:m==null?1:m}):"—";                        /* sem zeros à direita */
const plr=(n,a,b)=>n+" "+(n===1?a:b);
const httpsOk=u=>typeof u==="string"&&/^https:\/\/[^\s"'<>]+$/.test(u);
const lnk=(u,t)=>httpsOk(u)?`<a href="${H(u)}" target="_blank" rel="noopener noreferrer">${H(t)}</a>`:H(t);
const ico=(k,c)=>typeof window.__icon==="function"?window.__icon(k,c):"";
const hashStr=s=>{let h=0;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))|0;return Math.abs(h)};

/* ---------- 1. tabelas fixas ---------- */
const USO={retrato:"Retrato",paisagem:"Paisagem",rua:"Rua",esporte:"Esporte","vida-selvagem":"Vida selvagem",casamento:"Casamento",viagem:"Viagem",arquitetura:"Arquitetura",macro:"Macro",astrofotografia:"Astrofotografia",video:"Vídeo",produto:"Produto","baixa-luz":"Baixa luz","uso-geral":"Uso geral",documental:"Documental"};
const ESP={macro:"Macro","olho-de-peixe":"Olho de peixe","tilt-shift":"Tilt-shift",panqueca:"Panqueca",catadioptrica:"Catadióptrica","soft-focus":"Soft focus"};
const FOCOL={manual:"Manual","motor no corpo":"Motor no corpo (foco automático)","motor na lente":"Motor na lente (foco automático)"};
/* categorias de distância focal: uma lente pertence à categoria que o seu intervalo (focal_min a focal_max) atravessa */
const CATF=[{n:"Ultra-grande-angular",r:"menos de 20 mm",lo:0,hi:20},{n:"Grande-angular",r:"20–35 mm",lo:20,hi:35},{n:"Normal",r:"35–70 mm",lo:35,hi:70},{n:"Tele",r:"70–200 mm",lo:70,hi:200},{n:"Super-tele",r:"mais de 200 mm",lo:200,hi:1e9}];
const catPt=f=>f<20?0:f<=35?1:f<=70?2:f<=200?3:4;
function catsOf(a,b){if(!isN(a)||!isN(b))return[];if(a===b)return[catPt(a)];const o=[];CATF.forEach((c,i)=>{if(Math.min(b,c.hi)>Math.max(a,c.lo))o.push(i)});return o.length?o:[catPt(Math.sqrt(a*b))]}
const ABS=[1.4,1.8,2.8,4];
/* cobertura: círculo de imagem (diagonal, mm) para o qual a lente foi projetada */
const COB={"full frame":{n:"Full frame",c:43.3},"APS-C":{n:"APS-C",c:28.4},"APS-H":{n:"APS-H",c:34.5},"Micro 4/3":{n:"Micro 4/3",c:21.6},"Four Thirds":{n:"Four Thirds",c:21.6},"1 polegada":{n:"1 polegada",c:15.9},"médio formato 645":{n:"Médio formato 645",c:69.7},"médio formato 6x6":{n:"Médio formato 6×6",c:79.2},"médio formato 6x7":{n:"Médio formato 6×7",c:89.6},"médio formato 44x33":{n:"Médio formato 44×33",c:54.8},"meio-quadro":{n:"Meio-quadro 18×24",c:30}};
const cobN=c=>(COB[c]||{}).n||(c==null?"—":String(c));
/* sensores de reserva (usados se dados/guia_lentes.json não trouxer "sensores") */
const SENS_FB=[{id:"ff",nome:"Full frame",w:36,h:24,crop:1},{id:"apsh",nome:"APS-H Canon",w:28.7,h:19,crop:1.3},{id:"apsc",nome:"APS-C (Nikon, Sony, Fujifilm, Pentax)",w:23.5,h:15.6,crop:1.5},{id:"apsc-canon",nome:"APS-C Canon",w:22.3,h:14.9,crop:1.6},{id:"m43",nome:"Micro 4/3",w:17.3,h:13,crop:2},{id:"1pol",nome:"1 polegada",w:13.2,h:8.8,crop:2.7},{id:"mf44",nome:"Médio formato 44×33",w:43.8,h:32.9,crop:.79},{id:"mf645",nome:"Médio formato 6×4,5",w:56,h:41.5,crop:.62},{id:"mf66",nome:"Médio formato 6×6",w:56,h:56,crop:.55},{id:"mf67",nome:"Médio formato 6×7",w:70,h:56,crop:.48}];
const SB={};SENS_FB.forEach(s=>SB[s.id]=s);
/* cores de marcas que não existem no mapa (BR) */
const BCOL={Tamron:"#0e7490",Tokina:"#b45309",Samyang:"#4338ca",Rokinon:"#4338ca","Voigtländer":"#0f766e",Zeiss:"#1d4ed8",Helios:"#b91c1c",Laowa:"#7c3aed",Meyer:"#92400e",Sigma:"#475569",Vivitar:"#0369a1",Tamrac:"#0e7490"};
const PAL=["#0e7490","#b45309","#4338ca","#0f766e","#7c3aed","#be185d","#15803d","#a16207"];
const brandCol=m=>(typeof BR!=="undefined"&&BR[m])||BCOL[m]||PAL[hashStr(m)%PAL.length];

/* ---------- 2. cálculos puros (sem DOM; testados em ferramentas/testar_lentes.js) ---------- */
const FF_D=Math.hypot(36,24);
const fovDeg=(dim,f)=>2*Math.atan(dim/(2*f))*180/Math.PI;                       /* ângulo de visão (graus) para uma dimensão do sensor */
const fovOf=(s,f)=>({h:fovDeg(s.w,f),v:fovDeg(s.h,f),d:fovDeg(Math.hypot(s.w,s.h),f)});
const cropOf=s=>isN(s.crop)&&s.crop>0?s.crop:FF_D/Math.hypot(s.w,s.h);          /* fator de corte */
const equivOf=(s,f,N)=>{const c=cropOf(s);return{crop:c,f35:f*c,n35:N*c}};
const cocOf=s=>Math.hypot(s.w,s.h)/1500;                                          /* círculo de confusão (mm): diagonal ÷ 1500 */
const hyperOf=(s,f,N)=>f*f/(N*cocOf(s))+f;                                       /* hiperfocal (mm) */
function dofOf(s,f,N,dm){                                                          /* dm: distância de foco em metros; resultados em metros */
 const c=cocOf(s),Hh=hyperOf(s,f,N),d=dm*1000,near=d*(Hh-f)/(Hh+d-2*f),inf=d>=Hh,far=inf?Infinity:d*(Hh-f)/(Hh-d);
 return{coc:c,hyper:Hh/1000,near:near/1000,far:inf?Infinity:far/1000,total:inf?Infinity:(far-near)/1000,inf}}
const safeShutter=(fEq,stops,hi)=>Math.pow(2,stops)/(fEq*(hi?2:1));                /* regra 1/focal equivalente (×2 em sensores de alta resolução), mais os stops da estabilização */
/* números digitados em pt-BR: "1,8" e "1.8" valem 1,8; "1.200,5" vale 1200,5; o resto é inválido */
function parseNum(v){if(typeof v==="number")return isFinite(v)?v:NaN;let s=String(v==null?"":v).trim().replace(/\s+/g,"");if(!s)return NaN;
 if(s.includes(",")&&s.includes("."))s=s.replace(/\./g,"");s=s.replace(",",".");return/^\d+(\.\d+)?$/.test(s)?parseFloat(s):NaN}
const SPD=[1,1.25,1.6,2,2.5,3,4,5,6,8,10,13,15,20,25,30,40,50,60,80,100,125,160,200,250,320,400,500,640,800,1000,1250,1600,2000,2500,3200,4000,5000,6400,8000];
const SPL=[1,1.3,1.6,2,2.5,3,4,5,6,8,10,13,15,20,25,30];
function fmtShutter(t){if(!(t>0))return"—";if(t>=.4){const v=t>=10?Math.round(t):Math.round(t*10)/10;return nx(v,1)+" s"}return"1/"+nf(Math.round(1/t))+" s"}
function stdShutter(t){                                                            /* a velocidade padrão da câmera igual ou mais rápida que t */
 if(!(t>0))return"—";if(t>=1){let b=SPL[0];SPL.forEach(x=>{if(x<=t+1e-9)b=x});return nx(b,1)+" s"}
 const d=SPD.find(x=>x>=1/t-1e-9)||SPD[SPD.length-1];return d<2?nx(1/d,1)+" s":"1/"+d+" s"}

/* ---------- 3. sensores das câmeras do site, encaixes e adaptadores ---------- */
const SMALL={"1,5″":[18.7,14],"2/3″":[8.8,6.6],"1/1,7″":[7.6,5.7],"1/1,8″":[7.2,5.3],"1/2,3″":[6.17,4.55],"≤1/2,7″":[5.4,4]};
const MFD={"4.5":41.5,"6":56,"7":69.5,"9":84};
function mkS(w,h,nome,ap){const a=Math.max(w,h),b=Math.min(w,h);return{id:"x",w:a,h:b,crop:FF_D/Math.hypot(a,b),nome,ap:!!ap}}
/* tamanho do sensor (ou do quadro do filme) de uma câmera do site; null quando não dá para saber */
function camSensor(c){
 if(!c)return null;const s=String(c.s||""),f=c.fm;
 const m=s.match(/(\d{1,3}(?:[.,]\d+)?)\s*[×x]\s*(\d{1,3}(?:[.,]\d+)?)\s*mm/);
 if(m){const w=parseNum(m[1]),h=parseNum(m[2]);if(w>3&&h>3)return mkS(w,h,f,true)}
 if(f=="Full frame"||f=="35mm")return SB.ff;if(f=="APS-H")return SB.apsh;if(f=="APS-C")return c.b=="Canon"?SB["apsc-canon"]:SB.apsc;
 if(f=="Micro 4/3")return SB.m43;if(f=="1″")return SB["1pol"];if(SMALL[f])return mkS(SMALL[f][0],SMALL[f][1],f,true);
 if(f=="Médio formato"){const q=s.match(/(\d(?:[.,]\d)?)\s*[×x]\s*(\d(?:[.,]\d)?)/);
  if(q){const d=x=>{const k=String(x).replace(",",".");return MFD[k]||parseFloat(k)*9.3};return mkS(d(q[1]),d(q[2]),f,true)}return SB.mf44}
 return null}
const sensTxt=s=>s?(s.nome||"Sensor")+" · "+nx(s.w,1)+"×"+nx(s.h,1)+" mm":"";
/* sensores oferecidos nas ferramentas: os do guia (dados/guia_lentes.json) ou a tabela de reserva */
function sensors(){const g=((DADOS.guia_lentes||{}).sensores);const ok=Array.isArray(g)?g.filter(s=>s&&typeof s.id==="string"&&isN(s.w)&&isN(s.h)&&s.w>0&&s.h>0):[];return ok.length?ok:SENS_FB}
const camName=c=>c?(c.n||c.id):"";

/* serve na câmera? Reaproveita verdict()/OFF/FLM do site (02-v2a.js) e confere o círculo de imagem da lente com o sensor da câmera */
const FK={nativo:{r:0,t:"Serve direto",c:"ok"},adaptador:{r:1,t:"Com adaptador",c:"ok"},"nativo-parcial":{r:2,t:"Serve, com recorte",c:"mid"},"adaptador-parcial":{r:3,t:"Com adaptador e recorte",c:"mid"},"?":{r:4,t:"Sem dados para avaliar",c:"mid"},nao:{r:5,t:"Não serve",c:"no"}};
const FC=new Map();
function fitOf(l,c){const key=l.id+"|"+c.id;let r=FC.get(key);if(!r){r=fitCalc(l,c);FC.set(key,r)}return r}
function fitCalc(l,c){
 const mk=(k,L,ad)=>({k,r:FK[k].r,t:FK[k].t,c:FK[k].c,l:L.filter(Boolean),ad:ad||null});
 if(!c||!Array.isArray(c.mts))return mk("?",["Câmera sem dados de encaixe."]);
 if(c.fixed)return mk("nao",["Esta câmera tem a lente embutida e não aceita outras objetivas."]);
 const m=l.encaixe,cir=(COB[l.cobertura]||{}).c,sen=camSensor(c),dg=sen?Math.hypot(sen.w,sen.h):0,cov=cir&&dg?cir>=dg*.97:null;
 const nota=l.notas_adaptacao?"Nota do catálogo: "+l.notas_adaptacao:null;
 const covL=cov===false?`A lente foi calculada para um círculo de imagem de cerca de ${nx(cir,1)} mm e o sensor desta câmera tem ${nx(dg,1)} mm de diagonal: haverá cantos escuros ou a imagem será recortada.`:null;
 const nat=c.mts.includes(m)||(m=="Canon RF-S"&&c.mts.includes("Canon RF"));
 if(nat){
  if(cov===false)return mk("nativo-parcial",[ "A lente entra direto, sem adaptador.",m=="Canon RF-S"?"Em câmeras full frame RF a imagem é recortada automaticamente (modo APS-C).":covL,nota]);
  return mk("nativo",["Mesmo encaixe da câmera: entra direto, sem adaptador.",nota])}
 if(c.mts.some(x=>FLFD(m,x)))return mk("nativo",[FLFDT]);
 if(m=="Canon EF-S"&&c.mts.includes("Canon EF"))return mk("nao",["Lentes EF-S só entram em câmeras APS-C da Canon: a parte traseira delas bate no espelho das câmeras full frame EF."]);
 if(!FLM[m])return mk("?",["O encaixe "+m+" não está na tabela de flanges do site."]);
 const vs=c.mts.filter(x=>FLM[x]).map(x=>({x,v:verdict(m,x)})).sort((a,b)=>"ok mid no".indexOf(a.v.k)-"ok mid no".indexOf(b.v.k));
 if(!vs.length)return mk("?",["O encaixe desta câmera não está na tabela de flanges do site."]);
 const {x,v}=vs[0],ls=v.l.filter(t=>!/^A lente foi pensada para sensores menores/.test(t));
 if(v.k=="no")return mk("nao",[v.t+" ("+m+" → "+x+").",...ls,nota]);
 const par=cov===false||(cov===null&&v.k=="mid");
 return mk(par?"adaptador-parcial":"adaptador",[v.t+" ("+m+" → "+x+").",...ls,covL,nota],OFF[m+">"+x]?"oficial":"simples")}
const myCams=()=>[...MY].map(id=>B[id]).filter(Boolean);
const mySig=()=>[...MY].sort().join(",");
function mineFit(l){const d=l.$,sg=mySig();if(d.mfs!==sg){d.mfs=sg;d.mf=myCams().map(c=>({c,f:fitOf(l,c)})).sort((a,b)=>a.f.r-b.f.r)}return d.mf}
function servesMine(l){const a=mineFit(l);return a.length&&a[0].f.r<=3?a[0]:null}
const fitBadge=(f,c)=>f.k=="nativo"?"Serve direto na "+camName(c):f.k=="adaptador"?"Com adaptador na "+camName(c):f.k=="nativo-parcial"?"Serve na "+camName(c)+", com recorte":"Com adaptador na "+camName(c)+", com recorte";

/* ---------- 4. dados: preparo de cada lente ---------- */
const qNorm=s=>String(s==null?"":s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
let L=[],LI={};
function prepOne(l){
 const f0=nn(l.focal_min),f1=nn(l.focal_max),fo=f0!=null?f0:f1,fx=f1!=null?f1:f0,ab=nn(l.ab_max),abT=nn(l.ab_max_tele),esp=l.especial||null;
 const usos=Array.isArray(l.uso)?l.uso.filter(x=>typeof x==="string"):[];
 const kind=esp=="macro"?"macro":esp=="olho-de-peixe"?"fisheye":esp=="tilt-shift"?"ts":esp=="panqueca"?"pancake":esp=="catadioptrica"?"mirror":l.tipo=="zoom"?"zoom":(fx!=null&&fx>=135?"tele":"prime");
 l.$={f0:fo,f1:fx,gm:fo!=null?Math.sqrt(fo*fx):null,cats:catsOf(fo,fx),pc:fo!=null?catPt(Math.sqrt(fo*fx)):-1,ab,abT:abT!=null?abT:ab,auto:l.foco!=null&&l.foco!=="manual",est:!!(l.estabilizacao&&String(l.estabilizacao).trim()),usos,kind,col:brandCol(l.marca||""),ano:nn(l.ano),
  txt:qNorm([l.nome,l.marca,l.encaixe,usos.map(u=>USO[u]||u).join(" "),ESP[esp]||"",l.motor,l.tipo=="zoom"?"zoom":"fixa prime",l.ano,cobN(l.cobertura)].filter(x=>x!=null).join(" "))};
 return l}
function setData(arr){FC.clear();const seen=new Set();L=(Array.isArray(arr)?arr:[]).filter(l=>l&&typeof l==="object"&&typeof l.id==="string"&&l.id&&!seen.has(l.id)&&seen.add(l.id)).map(prepOne);LI={};L.forEach(l=>LI[l.id]=l)}
const lnome=l=>l.nome||l.id;
const apN=n=>String(n);
const focTxt=l=>{const d=l.$;return d.f0==null?"—":d.f0===d.f1?nx(d.f0,1):nx(d.f0,1)+"–"+nx(d.f1,1)};
const apTxt=l=>{const d=l.$;return d.ab==null?"—":(d.abT!=null&&d.abT!==d.ab?"f/"+apN(d.ab)+"–"+apN(d.abT):"f/"+apN(d.ab))};

/* ---------- 5. preços de lentes (usado). Reaproveita rndP/pfmt/pbadge/psrc/toBRL de 06-precos.js ---------- */
/* Faixa em dólar (preco.usd) × câmbio × fator geral do grupo (digital/automática ou filme/manual). Para lentes não há calibração própria. */
function priorOf(){
 const P=(PD.fatores||{}).prior;if(P&&P.dig&&P.fil)return P;
 const fx=PD.fatores||{},avg=(ss,k)=>{const v=ss.map(s=>(fx[s]||{})[k]).filter(isN);return v.length?v.reduce((a,b)=>a+b,0)/v.length:1};
 const o=ss=>({br:avg(ss,"br"),jp:avg(ss,"jp"),us:avg(ss,"us")});return{dig:o(["dslr1","dslr2","mir1","mir2"]),fil:o(["slr","cl","tele","leica"])}}
function priceOf(l,k){
 const p=l.preco;if(!p||typeof p!=="object")return null;
 const v=(Array.isArray(p.vistos)?p.vistos:[]).filter(x=>x&&x.m===k&&isN(x.min)&&isN(x.max));
 if(v.length)return{lo:Math.min(...v.map(x=>x.min)),hi:Math.max(...v.map(x=>x.max)),conf:"v",a:v.map(x=>({fonte:x.fonte||"fonte",url:x.url,data:x.data||"",obs:x.obs||""}))};
 const u=p.usd;if(!Array.isArray(u)||u.length<2||!isN(u[0])||!isN(u[1]))return null;
 const g=l.foco==="manual"?"fil":"dig",P=priorOf()[g]||{},f=isN(P[k])?P[k]:1;
 return{lo:rndP(u[0]*FXL[k]*f,k),hi:rndP(u[1]*FXL[k]*f,k),conf:"e",f,g,usd:u}}
const priceTxt=(r,k)=>!r?"—":r.lo===r.hi?pfmt(r.lo,k):pfmt(r.lo,k)+" a "+Math.round(r.hi).toLocaleString("pt-BR");
const priceMid=(l,k)=>{const r=priceOf(l,k);return r?(r.lo+r.hi)/2:null};
const BANDS={br:[500,1500,4000],jp:[15000,45000,120000],us:[100,300,800]};
const bandOf=(l,k)=>{const m=priceMid(l,k);if(m==null)return-1;const b=BANDS[k];return m<b[0]?0:m<b[1]?1:m<b[2]?2:3};
const bandTxt=(k,i)=>{const b=BANDS[k],f=n=>pfmt(n,k);return i==0?"até "+f(b[0]):i==3?"acima de "+f(b[2]):f(b[i-1])+" a "+f(b[i])};
const decOf=y=>y==null?null:y<1960?1950:Math.floor(y/10)*10;
const decLab=d=>d==1950?"Antes de 1960":d+"s";

/* ---------- 6. ilustração em SVG (desenhada por código: serve de imagem padrão) e foto da Wikipédia por cima ---------- */
const r1=n=>Math.round(n*10)/10;
const ribs=(xa,xz,y1,y2,st)=>{let s="";for(let x=xa;x<xz-.5;x+=st)s+="M"+r1(x)+" "+r1(y1)+"V"+r1(y2);return s};
function artSvg(l,lab){
 const d=l.$,k=d.kind,f=d.f1||50,fil=nn(l.filtro_mm),cy=56,mr=7;
 const dflt={tele:77,zoom:67,ts:72,macro:58,mirror:100,fisheye:80,pancake:46,prime:55}[k];
 let rf=clamp(10+(fil!=null?fil:dflt)*.36,14,38),rm=clamp(rf*.62,10,17),len,hood=0,ext=0;
 if(k=="pancake"){len=17;rf=clamp(rf*.85,14,24);rm=rf}
 else if(k=="prime")len=clamp(30+Math.log2(Math.max(f,8)/10)*9,32,80);
 else if(k=="tele"){len=clamp(40+Math.log2(Math.max(f,100)/100)*20,58,108);hood=clamp(len*.2,13,22)}
 else if(k=="zoom"){len=clamp(40+Math.log2(Math.max(f,30)/10)*10,54,102);ext=len*.16;if(f>=180)hood=clamp(len*.17,11,18)}
 else if(k=="macro")len=60;else if(k=="ts"){len=54;rf=clamp(rf,28,38)}else if(k=="mirror"){len=42;rf=clamp(rf,30,40)}else{len=32;rf=clamp(rf,26,38)}
 const ell=k=="fisheye"?rf*.5:clamp(rf*.2,4,9),W=mr+len+hood+ell,x0=r1((200-W)/2),xb=x0+mr,xe=xb+len,z1=k=="pancake"?0:len*.2,z2=k=="pancake"?0:len*.16,xt=xb+z1+z2,xr=xe-ext;
 const sg=[];
 if(k=="tele"&&len>70){const cx=xb+len*.42,cw=len*.16;sg.push(`<rect class="lz-m" x="${r1(cx)}" y="${r1(cy-rf-2.5)}" width="${r1(cw)}" height="${r1(rf*2+5)}" rx="2"/><path class="lz-m" d="M${r1(cx+cw*.15)} ${r1(cy+rf+2.5)}h${r1(cw*.7)}l3 7h${r1(-cw*.7-6)}z"/>`)}
 if(hood){sg.push(`<path class="lz-b" d="M${r1(xe-2)} ${r1(cy-rf*.97)}L${r1(xe+hood)} ${r1(cy-rf*1.14)}V${r1(cy+rf*1.14)}L${r1(xe-2)} ${r1(cy+rf*.97)}z"/>`)}
 sg.push(`<path class="lz-b" d="M${r1(xb)} ${r1(cy-rm)}H${r1(xb+z1)}L${r1(xt)} ${r1(cy-rf)}H${r1(xr)}V${r1(cy+rf)}H${r1(xt)}L${r1(xb+z1)} ${r1(cy+rm)}H${r1(xb)}z"/>`);
 if(ext)sg.push(`<rect class="lz-b" x="${r1(xr)}" y="${r1(cy-rf*.88)}" width="${r1(ext)}" height="${r1(rf*1.76)}"/>`);
 sg.push(`<path class="lz-n lz-s" d="M${r1(xb)} ${r1(cy-rm)}H${r1(xb+z1)}L${r1(xt)} ${r1(cy-rf)}H${r1(xe)}V${r1(cy+rf)}H${r1(xt)}L${r1(xb+z1)} ${r1(cy+rm)}H${r1(xb)}z"/>`);
 /* anéis de foco e de zoom (listras) */
 const ra=xt+(xr-xt)*.12,rz=xr-(xr-xt)*.12,ry=rf*.8;
 if(k=="zoom"){const mid=ra+(rz-ra)*.55;sg.push(`<path class="lz-r" d="${ribs(ra+2,mid-2,cy-ry,cy+ry,2.6)}${ribs(mid+3,rz-1,cy-ry*.92,cy+ry*.92,1.9)}M${r1(mid)} ${r1(cy-rf)}V${r1(cy+rf)}"/>`)}
 else if(k!="pancake")sg.push(`<path class="lz-r" d="${ribs(ra+len*.1,rz-len*.04,cy-ry,cy+ry,2.2)}"/>`);
 else sg.push(`<path class="lz-r" d="${ribs(xb+3,xe-3,cy-rf*.7,cy+rf*.7,2)}"/>`);
 if(k=="macro")sg.push(`<rect class="lz-w" x="${r1(xt+len*.1)}" y="${r1(cy-rf*.22)}" width="${r1(len*.24)}" height="${r1(rf*.44)}" rx="1.5"/><path class="lz-r" d="${ribs(xt+len*.13,xt+len*.34,cy-rf*.12,cy+rf*.12,3)}"/>`);
 if(k=="ts")sg.push(`<rect class="lz-m" x="${r1(xb+len*.4)}" y="${r1(cy-rf-6)}" width="12" height="7" rx="2"/><rect class="lz-m" x="${r1(xb+len*.4)}" y="${r1(cy+rf-1)}" width="12" height="7" rx="2"/>`);
 /* encaixe (baioneta) com marca da fabricante */
 sg.push(`<rect class="lz-m" x="${r1(x0)}" y="${r1(cy-rm*.92)}" width="${mr}" height="${r1(rm*1.84)}" rx="1.5"/><circle class="lz-c" cx="${r1(x0+mr*.5)}" cy="${r1(cy-rm*.92+2.2)}" r="1.5"/>`);
 /* aro frontal na cor da marca e vidro da frente */
 if(k!="fisheye")sg.push(`<rect class="lz-c" x="${r1(xe-4)}" y="${r1(cy-rf)}" width="4" height="${r1(rf*2)}"/>`);
 const gx=xe+(hood?hood:0),gy=hood?rf*1.14:rf;
 if(hood)sg.push(`<ellipse class="lz-b" cx="${r1(gx)}" cy="${cy}" rx="${r1(ell*1.1)}" ry="${r1(gy)}"/>`);
 sg.push(`<ellipse class="lz-g" cx="${r1(gx)}" cy="${cy}" rx="${r1(hood?ell*.85:ell)}" ry="${r1(hood?rf*.9:gy)}"/>`);
 if(k=="mirror")sg.push(`<ellipse class="lz-b" cx="${r1(gx)}" cy="${cy}" rx="${r1(ell*.5)}" ry="${r1(rf*.36)}"/>`);
 else sg.push(`<ellipse class="lz-g2" cx="${r1(gx-ell*.15)}" cy="${cy}" rx="${r1(ell*.5)}" ry="${r1((hood?rf*.9:rf)*.62)}"/><ellipse class="lz-h" cx="${r1(gx-ell*.3)}" cy="${r1(cy-rf*.3)}" rx="${r1(ell*.22)}" ry="${r1(rf*.16)}"/>`);
 const t=lab?` role="img" aria-label="${H(lab)}"`:` aria-hidden="true"`;
 return`<svg class="ln-svg" viewBox="0 0 200 112" style="--bc:${H(d.col)}" focusable="false"${t}><g transform="translate(100 56) scale(1.18) translate(-100 -56)">${sg.join("")}</g></svg>`}

/* foto da Wikipédia (título em "wiki"); vem pela mesma API e pelo mesmo cache de 09-fotos.js. Sem rede, fica a ilustração. */
const WQ=[];let wBusy=0;
function wPump(){while(wBusy<2&&WQ.length){const j=WQ.shift();wBusy++;wLoad(j.t).then(j.r,()=>j.r(undefined)).then(()=>{wBusy--;wPump()})}}
const wikiPhoto=t=>new Promise(r=>{WQ.push({t,r});wPump()});
async function wLoad(t){const key="ln:"+t,c=phGet(key);if(c!==undefined)return c.length&&phOk(c[0])?c[0]:null;
 const j=await phJ("https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=720&redirects=1&format=json&origin=*&titles="+encodeURIComponent(t));
 if(!j)return undefined;                                  /* sem rede ou erro: não grava, tenta de novo mais tarde */
 const p=phPages(j).find(p=>p.thumbnail&&phOk(p.thumbnail.source));phSet(key,p?[p.thumbnail.source]:[]);return p?p.thumbnail.source:null}
function lnPhoto(box,l){
 if(!box||typeof l.wiki!=="string"||!l.wiki)return;
 wikiPhoto(l.wiki).then(u=>{if(!u||!box.isConnected||box.querySelector("img"))return;const im=new Image();im.alt="";im.decoding="async";
  im.onload=()=>{if(box.isConnected&&!box.querySelector("img")){box.appendChild(im);box.classList.add("ph")}};im.onerror=()=>{};im.referrerPolicy="no-referrer";im.src=u})}
let IOA=null;
function watchArt(box,l){
 if(!l.wiki)return;if(!("IntersectionObserver" in window)){lnPhoto(box,l);return}
 IOA=IOA||new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){IOA.unobserve(e.target);const x=LI[e.target.dataset.lid];if(x)lnPhoto(e.target,x)}}),{rootMargin:"240px"});
 box.dataset.lid=l.id;IOA.observe(box)}

/* ---------- 7. estado, filtros, ordenação e link ---------- */
const SUBS=["cat","guia","calc","enc"],SUBN={cat:["Catálogo","Catálogo"],guia:["Guia de escolha","Guia"],calc:["Calculadoras","Cálculos"],enc:["Encaixes e adaptadores","Encaixes"]};
const RENDER={},HOOK={};                 /* cada módulo registra o desenho do seu painel em RENDER; HOOK.open abre a ficha da lente */
const defSub=()=>L.length?"cat":"enc";
const PAGE=48;
const F0=()=>({q:"",enc:[],marca:[],tipo:"",cat:[],ab:0,uso:[],cob:[],est:0,foco:"",preco:-1,ano:[],min:0,cam:"",cad:0});
const ST={sub:null,f:F0(),ord:"focal",dir:1,mk:"br",l:null,n:PAGE,cnt:0};
const ORD={focal:"Focal (mm)",ab:"Abertura máxima",preco:"Preço",ano:"Ano de lançamento",peso:"Peso",nome:"Nome"};
const FD={
 enc:{t:"Encaixe",m:1,val:l=>[l.encaixe],lab:v=>v},
 marca:{t:"Marca",m:1,val:l=>[l.marca],lab:v=>v},
 tipo:{t:"Tipo",val:l=>[l.tipo],lab:v=>v=="zoom"?"Zoom":v=="fixa"?"Fixa":v},
 cat:{t:"Distância focal",m:1,num:1,val:l=>l.$.cats,lab:v=>CATF[v].n+" · "+CATF[v].r},
 ab:{t:"Abertura máxima",num:1,val:l=>l.$.ab==null?[]:ABS.filter(a=>l.$.ab<=a+1e-9),lab:v=>"f/"+v+" ou mais aberta"},
 uso:{t:"Uso",m:1,val:l=>l.$.usos,lab:v=>USO[v]||v},
 cob:{t:"Cobertura do sensor",m:1,val:l=>[l.cobertura],lab:cobN},
 est:{t:"Estabilização",num:1,val:l=>l.$.est?[1]:[],lab:()=>"Com estabilização"},
 foco:{t:"Foco",val:l=>l.foco==null?[]:[l.foco==="manual"?"manual":"auto"],lab:v=>v=="manual"?"Manual":"Automático"},
 preco:{t:"Preço de usada",num:1,val:l=>{const b=bandOf(l,ST.mk);return b<0?[]:[b]},lab:v=>bandTxt(ST.mk,v)},
 ano:{t:"Ano de lançamento",m:1,num:1,val:l=>l.$.ano==null?[]:[decOf(l.$.ano)],lab:decLab}};
const FKS=Object.keys(FD),FOPEN=new Set(["enc","cat","ab","tipo"]);
const OFFV=k=>k==="preco"?-1:(k==="tipo"||k==="foco")?"":0;
const facetOn=(k,f)=>FD[k].m?f[k].length>0:k==="preco"?f[k]>=0:!!f[k];
let FOPT={};
function buildOpts(){
 const cnt=fn=>{const m=new Map();L.forEach(l=>fn(l).forEach(v=>m.set(v,(m.get(v)||0)+1)));return m};
 const byCnt=m=>[...m.entries()].sort((a,b)=>b[1]-a[1]||String(a[0]).localeCompare(String(b[0]),"pt-BR")).map(x=>x[0]);
 const extra=(known,all)=>[...new Set(all)].filter(x=>x!=null&&!known.includes(x));
 const uk=Object.keys(USO).filter(u=>L.some(l=>l.$.usos.includes(u))),ck=Object.keys(COB).filter(c=>L.some(l=>l.cobertura===c));
 FOPT={enc:byCnt(cnt(FD.enc.val)),marca:byCnt(cnt(FD.marca.val)),tipo:["fixa","zoom"].filter(v=>L.some(l=>l.tipo===v)),cat:[0,1,2,3,4].filter(i=>L.some(l=>l.$.cats.includes(i))),ab:ABS,
  uso:uk.concat(extra(Object.keys(USO),L.flatMap(l=>l.$.usos))),cob:ck.concat(extra(Object.keys(COB),L.map(l=>l.cobertura))),est:L.some(l=>l.$.est)?[1]:[],foco:["manual","auto"].filter(v=>L.some(l=>l.foco!=null&&(v=="manual")===(l.foco==="manual"))),
  preco:[0,1,2,3],ano:[...new Set(L.map(l=>decOf(l.$.ano)).filter(x=>x!=null))].sort((a,b)=>a-b)};
 FKS.forEach(k=>{if(!FOPT[k])FOPT[k]=[]});FOPT.enc=FOPT.enc.filter(x=>x!=null);FOPT.marca=FOPT.marca.filter(x=>x!=null)}
function pass(l,f,skip){
 const d=l.$;
 if(skip!=="q"&&f.q){for(const w of qNorm(f.q).split(/\s+/)){if(w&&!d.txt.includes(w))return false}}
 for(const k of FKS){if(k===skip||!facetOn(k,f))continue;const vs=FD[k].val(l),v=f[k];if(FD[k].m?!vs.some(x=>v.includes(x)):!vs.includes(v))return false}
 if(skip!=="min"&&f.min&&!servesMine(l))return false;
 if(f.cam&&f.cad){const c=B[f.cam];if(c&&fitOf(l,c).r>3)return false}
 return true}
function sortKey(l,o){const d=l.$;return o==="focal"?d.f0:o==="ab"?d.ab:o==="preco"?priceMid(l,ST.mk):o==="ano"?d.ano:o==="peso"?nn(l.peso_g):null}
function sorted(a){
 const o=ST.ord,dir=ST.dir,nm=(x,y)=>lnome(x).localeCompare(lnome(y),"pt-BR",{numeric:true});
 if(o==="nome")return a.slice().sort((x,y)=>dir*nm(x,y));
 return a.map(l=>[l,sortKey(l,o)]).sort((p,q)=>{const x=p[1],y=q[1];if(x==null&&y==null)return nm(p[0],q[0]);if(x==null)return 1;if(y==null)return-1;return(x-y)*dir||(p[0].$.f1-q[0].$.f1)||nm(p[0],q[0])}).map(p=>p[0])}

/* link: #t=lens&sub=…&l=<id>&lq=…&lenc=… (nomes com "l" não colidem com os parâmetros do mapa) */
function lnQuery(){
 const q=new URLSearchParams(),f=ST.f;
 if(ST.sub&&ST.sub!==defSub())q.set("sub",ST.sub);
 if(ST.sub==="cat"){
  if(f.q)q.set("lq",f.q);if(f.enc.length)q.set("lenc",f.enc.join("|"));if(f.marca.length)q.set("lmarca",f.marca.join("|"));if(f.tipo)q.set("ltipo",f.tipo);if(f.cat.length)q.set("lcat",f.cat.join(","));
  if(f.ab)q.set("lab",f.ab);if(f.uso.length)q.set("luso",f.uso.join(","));if(f.cob.length)q.set("lcob",f.cob.join("|"));if(f.est)q.set("lest","1");if(f.foco)q.set("lfoco",f.foco);
  if(f.preco>=0)q.set("lpreco",f.preco);if(f.ano.length)q.set("lano",f.ano.join(","));if(f.min)q.set("lmin","1");if(f.cam)q.set("lcam",f.cam);if(f.cad)q.set("lcad","1");
  if(ST.ord!=="focal")q.set("lord",ST.ord);if(ST.dir<0)q.set("ldir","d");if(ST.mk!=="br")q.set("lmk",ST.mk)}
 if(ST.l)q.set("l",ST.l);
 return q.toString()}
const wl=(s,n)=>String(s||"").split(/[|,]/).map(x=>x.trim()).filter(Boolean).slice(0,n||40);
function lnParse(q){
 const f=F0(),g=k=>q.get(k)||"",pick=(k,sep,ok)=>String(g(k)).split(sep).filter(x=>x&&ok(x)).slice(0,40);
 f.q=g("lq").slice(0,80);
 const has=k=>v=>(FOPT[k]||[]).map(String).includes(String(v));
 f.enc=pick("lenc","|",has("enc"));f.marca=pick("lmarca","|",has("marca"));f.cob=pick("lcob","|",has("cob"));f.uso=pick("luso",",",has("uso"));
 f.cat=pick("lcat",",",v=>/^[0-4]$/.test(v)).map(Number);f.ano=pick("lano",",",v=>/^\d{4}$/.test(v)).map(Number);
 const t=g("ltipo");f.tipo=t==="fixa"||t==="zoom"?t:"";const a=Number(g("lab"));f.ab=ABS.includes(a)?a:0;f.est=g("lest")==="1"?1:0;const fo=g("lfoco");f.foco=fo==="manual"||fo==="auto"?fo:"";
 const p=g("lpreco");f.preco=/^[0-3]$/.test(p)?Number(p):-1;f.min=g("lmin")==="1"?1:0;const cm=g("lcam");f.cam=B[cm]?cm:"";f.cad=f.cam&&g("lcad")==="1"?1:0;
 const o=g("lord");const mk=g("lmk");
 return{f,ord:ORD[o]?o:"focal",dir:g("ldir")==="d"?-1:1,mk:BANDS[mk]?mk:"br",sub:SUBS.includes(g("sub"))?g("sub"):null,l:/^[a-z0-9][a-z0-9-]{1,60}$/.test(g("l"))?g("l"):null}}
let LAST="",ENT=false;   /* ENT: a aba está abrindo; o endereço só é ajustado depois que tab() empurra a entrada do histórico */
function lnSync(push){
 if(window.__ct!=="lens"||ENT)return;
 const h="#"+window.enc();LAST=h;if(window.mesmoEnd?mesmoEnd(h):(h===location.hash||(h==="#"&&!location.hash)))return;
 try{history[push?"pushState":"replaceState"](null,"",h)}catch(e){}}
const encOld=window.enc;
window.enc=function(){const s=encOld();if(window.__ct!=="lens")return s;const q=lnQuery();return q?(s?s+"&":"")+q:s};

/* ---------- 8. catálogo ---------- */
const ctrl=(id,lab,inner)=>`<label class="ln-sel" for="${id}"><span>${lab}</span>${inner}</label>`;
function facetHtml(k){
 const fd=FD[k],o=FOPT[k]||[];if(!o.length)return"";
 return`<details class="ln-fd" data-fd="${k}"${FOPEN.has(k)?" open":""}><summary><span>${H(fd.t)}</span><b class="ln-fn" data-fn="${k}"></b></summary><div class="ln-chips" role="group" aria-label="${H(fd.t)}">${o.map(v=>`<button type="button" class="ln-chip" data-fk="${k}" data-fv="${H(v)}" aria-pressed="false"><span data-fl>${H(fd.lab(v))}</span><i data-fc></i></button>`).join("")}</div></details>`}
function catHtml(){
 return`<div class="ln-cat" id="ln-cat"><div class="ln-bar">
<div class="ln-search"><label class="ln-sr" for="ln-q">Buscar lentes</label><input id="ln-q" class="in" type="search" placeholder="Buscar por nome, marca, encaixe ou uso" autocomplete="off" maxlength="80"></div>
${ctrl("ln-ord","Ordenar por",`<select id="ln-ord" class="sl">${Object.entries(ORD).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select>`)}
<button type="button" id="ln-dir" class="btn ln-ib"></button>
${ctrl("ln-mk","Preços de",`<select id="ln-mk" class="sl">${MKT.map(m=>`<option value="${m.k}">${m.n}</option>`).join("")}</select>`)}
<button type="button" id="ln-ftog" class="btn ln-ft2" aria-expanded="false" aria-controls="ln-fp">Filtros<b id="ln-fcount"></b></button></div>
<div class="ln-lay"><div class="ln-fp" id="ln-fp" role="region" aria-label="Filtros do catálogo">
<button type="button" id="ln-min" class="ln-sw" role="switch" aria-checked="false"><span class="ln-sk"></span><span><b>Só as que servem nas minhas câmeras</b><small id="ln-minx"></small></span></button>
${FKS.map(facetHtml).join("")}
<div class="ln-fa"><button type="button" class="btn" data-ln-clear>Limpar filtros</button><button type="button" class="btn p ln-fclose" data-ln-fclose></button></div></div>
<div class="ln-res"><div id="ln-ctx"></div><p class="ln-st" id="ln-st" role="status" aria-live="polite"></p><div class="ln-afs" id="ln-af"></div><div id="ln-emp"></div><ul class="ln-grid" id="ln-grid" role="list"></ul><div class="ln-more" id="ln-more"></div></div></div></div>`}
function cardHtml(l){
 const d=l.$,pr=priceOf(l,ST.mk),sv=servesMine(l),usos=d.usos.slice(0,3);
 const bits=[l.encaixe,l.tipo==="zoom"?"Zoom":l.tipo==="fixa"?"Fixa":null,l.foco==null?null:l.foco==="manual"?"Manual":"AF",d.est?"Estabilizada":null,l.especial?(ESP[l.especial]||l.especial):null].filter(Boolean);
 const mt=[["Peso",isN(l.peso_g)?nf(l.peso_g)+" g":"—"],["Rosca",isN(l.filtro_mm)?"Ø"+nx(l.filtro_mm,1)+" mm":"sem rosca"],["Foco mín.",isN(l.dist_min_foco_m)?nx(l.dist_min_foco_m,2)+" m":"—"]];
 return`<li class="ln-li"><article class="ln-card" style="--bc:${H(d.col)}"><div class="ln-art" data-lid="${H(l.id)}">${artSvg(l)}</div><div class="ln-bd">
<p class="ln-k"><span>${H(l.marca||"Marca não informada")}</span>${d.ano!=null?`<span>${d.ano}</span>`:""}</p>
<p class="ln-nm" aria-hidden="true"><b class="ln-f">${focTxt(l)}<small>mm</small></b><b class="ln-a">${apTxt(l)}</b></p>
<h3 class="ln-n"><button type="button" class="ln-open" data-ln-open="${H(l.id)}">${H(lnome(l))}</button></h3>
<p class="ln-pl">${bits.map(b=>`<span>${H(b)}</span>`).join("")}</p>${usos.length?`<p class="ln-us">${usos.map(u=>`<span>${H(USO[u]||u)}</span>`).join("")}</p>`:""}
<dl class="ln-mt">${mt.map(x=>`<div><dt>${x[0]}</dt><dd>${H(x[1])}</dd></div>`).join("")}</dl>
<p class="ln-pr">${pr?`<span class="ln-pv">${H(priceTxt(pr,ST.mk))}</span>${pbadge(pr,true)}`:`<span class="ln-pv ln-no">sem estimativa de preço</span>`}</p>
${sv?`<p class="ln-fit ${sv.f.c}">${H(fitBadge(sv.f,sv.c))}</p>`:""}</div></article></li>`}
function syncFacets(){
 const f=ST.f;
 FKS.forEach(k=>{
  const base=L.filter(l=>pass(l,f,k)),cn=new Map();base.forEach(l=>FD[k].val(l).forEach(v=>cn.set(v,(cn.get(v)||0)+1)));
  qa('.ln-chip[data-fk="'+k+'"]').forEach(b=>{
   const raw=b.dataset.fv,v=FD[k].num?Number(raw):raw,on=FD[k].m?f[k].includes(v):f[k]===v,n=cn.get(v)||0;
   b.setAttribute("aria-pressed",on?"true":"false");b.disabled=!on&&!n;b.classList.toggle("z",!n&&!on);qs("[data-fc]",b).textContent=n;
   if(k==="preco")qs("[data-fl]",b).textContent=bandTxt(ST.mk,v)});
  const nb=qs('[data-fn="'+k+'"]'),a=FD[k].m?f[k].length:facetOn(k,f)?1:0;if(nb){nb.textContent=a?a:"";nb.hidden=!a}});
 const sw=qs("#ln-min");if(sw){sw.setAttribute("aria-checked",f.min?"true":"false");const my=myCams();qs("#ln-minx").textContent=my.length?"Suas câmeras (★ Minhas): "+my.map(camName).slice(0,4).join(", ")+(my.length>4?" e mais "+(my.length-4):""):"Você ainda não marcou câmeras com ★. Marque na ficha de uma câmera, no mapa."}}
function activeList(){
 const f=ST.f,o=[];if(f.q)o.push(["q","","Busca: “"+f.q+"”"]);
 FKS.forEach(k=>{if(!facetOn(k,f))return;(FD[k].m?f[k]:[f[k]]).forEach(v=>o.push([k,v,FD[k].t+": "+FD[k].lab(v)]))});
 if(f.min)o.push(["min","","Só as que servem nas minhas câmeras"]);return o}
function renderList(){
 const g=qs("#ln-grid");if(!g)return;
 const all=L.filter(l=>pass(l,ST.f)),a=sorted(all),n=a.length,show=a.slice(0,ST.n);ST.cnt=n;
 if(IOA)IOA.disconnect();
 g.innerHTML=show.map(cardHtml).join("");qa(".ln-art",g).forEach(b=>{const l=LI[b.dataset.lid];if(l)watchArt(b,l)});
 qs("#ln-st").textContent=!L.length?"":n+" "+(n===1?"lente":"lentes")+(n!==L.length?" de "+L.length:"")+(show.length<n?" (mostrando "+show.length+")":"");
 const emp=qs("#ln-emp");
 emp.innerHTML=!L.length?`<div class="ln-es"><h3>O catálogo de lentes ainda está sendo montado</h3><p>Ainda não há lentes cadastradas. Enquanto isso, a ferramenta de encaixes e adaptadores já funciona.</p><button type="button" class="btn p" data-ln-sub="enc">Ver encaixes e adaptadores</button></div>`
  :!n?`<div class="ln-es"><h3>Nenhuma lente com esses filtros</h3><p>Tente tirar algum filtro ou mudar a busca.</p><button type="button" class="btn p" data-ln-clear>Limpar filtros</button></div>`:"";
 const m=qs("#ln-more");m.innerHTML=show.length<n?`<button type="button" class="btn" data-ln-more>Mostrar mais ${Math.min(PAGE,n-show.length)} (restam ${n-show.length})</button>`:"";
 const af=activeList();qs("#ln-af").innerHTML=af.length?af.map(x=>`<button type="button" class="ln-af" data-ln-rm="${x[0]}" data-v="${H(x[1])}">${H(x[2])}<span aria-hidden="true">${ico("x")||"×"}</span><span class="ln-sr"> (remover filtro)</span></button>`).join("")+(af.length>1?`<button type="button" class="ln-af ln-afc" data-ln-clear>Limpar tudo</button>`:""):"";
 const fc=qs("#ln-fcount");fc.textContent=af.length?af.length:"";fc.hidden=!af.length;
 const c=B[ST.f.cam];qs("#ln-ctx").innerHTML=c?`<div class="ln-cx"><p>${ST.f.cad?"Lentes que servem na":"Lentes do encaixe da"} <b>${H(camName(c))}</b>${ST.f.cad?" (direto ou com adaptador)":" ("+H((c.mts||[]).join(" + "))+")"}.</p><span><button type="button" class="btn" data-ln-cad>${ST.f.cad?"Só o encaixe da câmera":"Incluir as que servem com adaptador"}</button> <button type="button" class="btn" data-ln-clear>Ver todas</button></span></div>`:"";
 const fcl=qs(".ln-fclose");if(fcl)fcl.textContent=n?"Ver "+n+" "+(n===1?"lente":"lentes"):"Fechar filtros"}
function syncCtl(){
 const o=qs("#ln-ord");if(!o)return;o.value=ST.ord;qs("#ln-mk").value=ST.mk;const q=qs("#ln-q");if(q&&q!==document.activeElement&&q.value!==ST.f.q)q.value=ST.f.q;
 const d=qs("#ln-dir");d.innerHTML=(ico(ST.dir>0?"sortu":"sortd")||(ST.dir>0?"↑":"↓"))+`<span class="ln-sr">${ST.dir>0?"Ordem crescente. Tocar para inverter":"Ordem decrescente. Tocar para inverter"}</span>`;d.title=ST.dir>0?"Ordem crescente (tocar para inverter)":"Ordem decrescente (tocar para inverter)"}
function refresh(push){syncFacets();renderList();syncCtl();lnSync(!!push)}
function toggleF(k,vs){
 const fd=FD[k],f=ST.f,v=fd.num?Number(vs):vs;
 if(fd.m){const i=f[k].indexOf(v);if(i<0)f[k].push(v);else f[k].splice(i,1)}else f[k]=f[k]===v?OFFV(k):v;
 ST.n=PAGE;refresh()}
function clearF(){const c=ST.f.cam;ST.f=F0();ST.n=PAGE;void c;refresh()}

/* ---------- 10. ficha da lente (janela) ---------- */
const arr=a=>Array.isArray(a)?a.filter(x=>typeof x==="string"&&x.trim()):[];
const COBSENS={"full frame":"ff","APS-C":"apsc","APS-H":"apsh","Micro 4/3":"m43","Four Thirds":"m43","1 polegada":"1pol","médio formato 645":"mf645","médio formato 6x6":"mf66","médio formato 6x7":"mf67","médio formato 44x33":"mf44","meio-quadro":"apsc"};
const CAR=[["nitidez_aberta","Nitidez com a abertura máxima",0],["vinheta_aberta","Vinheta com a abertura máxima",1],["bokeh","Qualidade do desfoque (bokeh)",0],["aberracao_cromatica","Aberração cromática",1],["flare","Controle de flare e reflexos",0]];
const SEN_ALL=()=>{const o=sensors().slice();SENS_FB.forEach(s=>{if(!o.some(x=>x.id===s.id))o.push(s)});return o};
const sensById=id=>SEN_ALL().find(s=>s.id===id)||null;
const lnLink=id=>location.href.split("#")[0]+"#t=lens&l="+encodeURIComponent(id);
function similar(l){
 const d=l.$;if(d.pc<0)return[];
 return L.filter(x=>x!==l&&x.encaixe===l.encaixe&&x.$.pc===d.pc).map(x=>[x,Math.abs(Math.log((x.$.gm||1)/(d.gm||1)))+Math.abs(Math.log2((x.$.ab||4)/(d.ab||4)))*.4]).sort((a,b)=>a[1]-b[1]).slice(0,6).map(x=>x[0])}
function bar5(v,worse){let s="";for(let i=1;i<=5;i++)s+=`<i${i<=v?" class=\"on\"":""}></i>`;return`<span class="ln-b5${worse?" w":""}" role="img" aria-label="${v} de 5">${s}</span>`}
function caraterHtml(l){
 const c=l.carater;if(!c||typeof c!=="object")return"";
 const rows=CAR.filter(r=>isN(c[r[0]])&&c[r[0]]>=1&&c[r[0]]<=5).map(r=>`<div class="ln-rt"><span>${r[1]}</span>${bar5(c[r[0]],r[2])}<b>${c[r[0]]}/5</b></div>`).join("");
 const ex=[typeof c.distorcao==="string"&&c.distorcao?`<p><b>Distorção:</b> ${H(c.distorcao)}</p>`:"",typeof c.fontes==="string"&&c.fontes?`<p class="sub">Base: ${H(c.fontes)}</p>`:""].join("");
 if(!rows&&!ex)return"";
 return`<div class="ln-sc"><h3>Caráter óptico <span class="ln-ed">avaliação editorial</span></h3>${rows?`<div class="ln-rts">${rows}</div><p class="sub">Notas de 1 a 5, resumo editorial de testes e revisões, não medição própria. Em vinheta e aberração cromática, nota maior é pior; nas demais, maior é melhor.</p>`:""}${ex}</div>`}
function specRows(l){
 const d=l.$,yr=d.ano!=null?(isN(l.ano_fim)&&l.ano_fim!==d.ano?d.ano+" a "+l.ano_fim:"desde "+d.ano):null;
 const foc=l.foco==null?null:FOCOL[l.foco]||l.foco,mm=isN(l.dist_min_foco_m);
 const R=[["Encaixe",l.encaixe],["Tipo",l.tipo==="zoom"?"Zoom":l.tipo==="fixa"?"Objetiva fixa":l.tipo],["Distância focal",d.f0==null?null:focTxt(l)+" mm"],["Abertura máxima",d.ab==null?null:apTxt(l)],["Abertura mínima",isN(l.ab_min)?"f/"+apN(l.ab_min):null],
  ["Cobertura do sensor",l.cobertura?cobN(l.cobertura):null],["Lançamento",yr],["Peso",isN(l.peso_g)?nf(l.peso_g)+" g":null],["Rosca do filtro",isN(l.filtro_mm)?"Ø "+nx(l.filtro_mm,1)+" mm":"Sem rosca para filtro"],["Distância mínima de foco",mm?nx(l.dist_min_foco_m,2)+" m":null],
  ["Foco",foc],["Motor de foco",l.motor],["Estabilização",l.estabilizacao],["Lâminas do diafragma",isN(l.lamelas)?String(l.lamelas):null],["Construção óptica",l.construcao],["Vedação",l.vedada===true?"Sim, contra poeira e umidade":l.vedada===false?"Não":null],["Tipo especial",l.especial?(ESP[l.especial]||l.especial):null],
  ["Substitui",l.substitui],["Substituída por",l.substituida_por],["Notas de adaptação",l.notas_adaptacao]];
 return R.filter(r=>r[1]!=null&&String(r[1]).trim()!=="").map(r=>`<tr><th scope="row">${r[0]}</th><td>${H(Array.isArray(r[1])?r[1].join(", "):r[1])}</td></tr>`).join("")}
function pricesHtml(l){
 const rows=MKT.map(m=>{const r=priceOf(l,m.k);
  if(!r)return`<div class="ln-p3"><b>${m.n}</b><span class="ln-no">sem estimativa</span></div>`;
  const eq=m.k==="br"?"":` <small class="sub">≈ R$ ${rbrl(toBRL((r.lo+r.hi)/2,m.k)).toLocaleString("pt-BR")}</small>`;
  const how=r.conf==="e"?`<small class="sub">US$ ${nx(r.usd[0],0)} a ${nx(r.usd[1],0)} × câmbio × fator geral ${nx(r.f,2)} (${r.g==="fil"?"lente manual":"lente automática"})</small>`:psrc(r);
  return`<div class="ln-p3"><b>${m.n}</b><span class="ln-pv">${H(priceTxt(r,m.k))}${eq}</span>${pbadge(r)}<div class="ln-ph">${how}</div></div>`}).join("");
 const p=l.preco||{},u=Array.isArray(p.usd)?p.usd:null;
 return`<div class="ln-sc"><h3>Preço de usada</h3><div class="ln-p3s">${rows}</div>${u&&isN(u[0])&&isN(u[1])?`<p class="sub">Faixa de partida: US$ ${nx(u[0],0)} a ${nx(u[1],0)}, usada em bom estado, mercado internacional${p.ref?" ("+H(String(p.ref).replace(/[.\s]+$/,""))+(p.data?", "+H(p.data):"")+")":""}. Para lentes o fator é geral, sem calibração própria: a estimativa é mais grosseira que a das câmeras. <button type="button" class="lk" data-px>Como calculamos os preços</button></p>`:""}</div>`}
function fovSrc(){
 const o=[];const mine=myCams().map(c=>({k:"c:"+c.id,t:"★ "+camName(c)+" · "+sensTxt(camSensor(c)),s:camSensor(c)})).filter(x=>x.s);
 if(mine.length)o.push({g:"★ Minhas câmeras",o:mine});
 o.push({g:"Formatos de sensor",o:SEN_ALL().map(s=>({k:"f:"+s.id,t:s.nome+" · "+nx(s.w,1)+"×"+nx(s.h,1)+" mm",s}))});return o}
function srcResolve(k){
 if(!k)return null;if(k[0]==="c"){const c=B[k.slice(2)],s=camSensor(c);return s?{s,t:camName(c)}:null}
 const s=sensById(k.slice(2));return s?{s,t:s.nome}:null}
function fovOpts(sel,extra){
 return fovSrc().map(g=>`<optgroup label="${H(g.g)}">${g.o.map(x=>`<option value="${H(x.k)}"${x.k===sel?" selected":""}>${H(x.t)}</option>`).join("")}</optgroup>`).join("")+(extra||"")}
function fovWedge(th,ref){
 const R=96,cx=14,cy=60,pt=a=>{const r=a*Math.PI/360;return[cx+R*Math.cos(r),cy-R*Math.sin(r),cx+R*Math.cos(r),cy+R*Math.sin(r)]};
 const w=a=>{const p=pt(Math.min(a,179));return`M${cx} ${cy}L${r1(p[0])} ${r1(p[1])}A${R} ${R} 0 ${a>180?1:0} 1 ${r1(p[2])} ${r1(p[3])}Z`};
 return`<svg class="ln-fovs" viewBox="0 0 120 120" role="img" aria-label="Diagrama do ângulo de visão: ${nx(th,1)} graus na horizontal"><path class="ln-fw" d="${w(th)}"/>${ref&&Math.abs(ref-th)>.3?`<path class="ln-fr" d="${w(ref)}"/>`:""}<circle cx="${cx}" cy="${cy}" r="3.5" class="ln-fc"/></svg>`}
function fovBody(l,key,f,camTxt){
 const rs=srcResolve(key),out=qs("#ln-fov-out");if(!rs||!out)return;
 const s=rs.s,v=fovOf(s,f),e=equivOf(s,f,l.$.ab||0),cir=(COB[l.cobertura]||{}).c,dg=Math.hypot(s.w,s.h),warn=cir&&cir<dg*.97;
 const cat=CATF[catPt(e.f35)].n.toLowerCase();
 out.innerHTML=`<div class="ln-fovrow">${fovWedge(v.h,fovDeg(36,50))}<div><p class="ln-fnum"><b>${nx(v.h,1)}°</b> horizontal <span>·</span> <b>${nx(v.v,1)}°</b> vertical <span>·</span> <b>${nx(v.d,1)}°</b> diagonal</p><p>Em <b>${H(rs.t)}</b> (${nx(s.w,1)}×${nx(s.h,1)} mm) esta lente mostra o mesmo enquadramento que uma de <b>${nx(e.f35,0)} mm</b> no full frame (${cat}). Fator de corte ${nx(e.crop,2)}×${l.$.ab?`; a profundidade de campo equivale a <b>f/${nx(e.n35,1)}</b> no full frame`:""}.</p>${warn?`<p class="ln-fit mid">Esta lente cobre só um círculo de imagem de cerca de ${nx(cir,1)} mm (${H(cobN(l.cobertura))}); este sensor tem ${nx(dg,1)} mm de diagonal. Aparecem cantos escuros ou a câmera recorta a imagem.</p>`:""}<p class="sub">Tracejado: 50 mm no full frame (39,6°), de referência.</p></div></div>`}
function fovHtml(l){
 const d=l.$,key0=(()=>{const m=myCams().find(c=>camSensor(c));if(m)return"c:"+m.id;const sid=COBSENS[l.cobertura];return"f:"+(sid||"ff")})();
 const zoom=d.f0!=null&&d.f1!=null&&d.f1>d.f0;
 return`<div class="ln-sc" id="ln-fov"><h3>Campo de visão no seu sensor</h3><div class="ln-fctl"><label class="ln-sel"><span>Câmera ou formato</span><select id="ln-fov-s" class="sl">${fovOpts(key0)}</select></label>
<label class="ln-sel"><span>Outra câmera do site</span><input id="ln-fov-c" class="in" list="ln-dl" placeholder="Digite o nome da câmera" autocomplete="off"></label>
${zoom?`<label class="ln-sel"><span>Distância focal: <b id="ln-fov-fv">${nx(d.f0,0)} mm</b></span><input id="ln-fov-f" type="range" min="${d.f0}" max="${d.f1}" step="1" value="${d.f0}"></label>`:""}</div>
<div id="ln-fov-out" role="status" aria-live="polite"></div>
<datalist id="ln-dl">${C.filter(c=>!c.fixed&&camSensor(c)).map(c=>`<option value="${H(camName(c))} (${c.y})">`).join("")}</datalist></div>`}
function updFov(l){
 const s=qs("#ln-fov-s");if(!s)return;const r=qs("#ln-fov-f");const f=r?Number(r.value):l.$.f0;
 if(qs("#ln-fov-fv"))qs("#ln-fov-fv").textContent=nx(f,0)+" mm";
 if(f==null||!isN(f)){qs("#ln-fov-out").textContent="Esta lente não tem distância focal cadastrada.";return}
 fovBody(l,s.value,f)}
function fitList(l){
 const my=myCams();
 if(!my.length)return`<p class="sub">Você ainda não marcou câmeras com ★. Marque na ficha de uma câmera, no mapa, e aqui aparece se esta lente serve nelas.</p>`;
 return`<ul class="ln-fl">${mineFit(l).map(x=>`<li><p class="ln-fit ${x.f.c}"><b>${H(camName(x.c))}:</b> ${H(x.f.t)}</p>${x.f.l.length?`<details><summary>Como funciona</summary><ul>${x.f.l.map(t=>`<li>${H(t)}</li>`).join("")}</ul></details>`:""}</li>`).join("")}</ul>`}
function camChips(ids){return ids.map(c=>`<button type="button" class="cc" style="--b:${H(brandCol(c.b))}" data-tg="${H(c.id)}">${H(camName(c))}<small>${c.y}</small></button>`).join("")}
function detailHtml(l){
 const d=l.$,usos=d.usos,fortes=arr(l.pontos_fortes),fracos=arr(l.pontos_fracos),cams=C.filter(c=>!c.fixed&&c.mts.includes(l.encaixe)).sort((a,b)=>a.y-b.y);
 const kit=arr(l.kit_com).map(id=>B[id]).filter(Boolean),sim=similar(l),srcs=(Array.isArray(l.fontes)?l.fontes:[]).filter(x=>x&&typeof x==="object"&&x.t);
 const conf=l.confianca==="alta"?"Especificações conferidas em duas ou mais fontes independentes.":l.confianca==="media"?"Confiança média: confira as especificações antes de comprar.":"";
 return`<div class="mh"><b>${H(lnome(l))}</b><button type="button" class="btn" data-x>Fechar</button></div>
<div class="ln-det" style="--bc:${H(d.col)}"><div class="ln-dl"><div class="ln-art ln-art-l" data-lid="${H(l.id)}">${artSvg(l,"Ilustração esquemática da lente, sem foto")}</div>
<p class="ln-pc" id="ln-pc" hidden></p>
<p class="ln-k"><span>${H(l.marca||"Marca não informada")}</span>${d.ano!=null?`<span>${d.ano}</span>`:""}</p>
<p class="ln-nm"><b class="ln-f">${focTxt(l)}<small>mm</small></b><b class="ln-a">${apTxt(l)}</b></p>
<p class="ln-pl">${[l.encaixe,l.tipo==="zoom"?"Zoom":l.tipo==="fixa"?"Fixa":null,l.foco==null?null:l.foco==="manual"?"Manual":"AF",d.est?"Estabilizada":null,l.especial?(ESP[l.especial]||l.especial):null,l.vedada===true?"Vedada":null].filter(Boolean).map(b=>`<span>${H(b)}</span>`).join("")}</p>
${usos.length?`<p class="ln-us">${usos.map(u=>`<span>${H(USO[u]||u)}</span>`).join("")}</p>`:""}
<div class="ln-act"><button type="button" class="btn p" data-ln-copy="${H(l.id)}">${ico("link")||""}Copiar link da lente</button><span class="ln-cp" id="ln-cp" role="status" aria-live="polite"></span></div>
${conf?`<p class="sub">${conf}</p>`:""}</div>
<div class="ln-dr">${typeof l.resumo==="string"&&l.resumo?`<p class="ln-lead">${H(l.resumo)}</p>`:""}
${pricesHtml(l)}
${fortes.length||fracos.length?`<div class="ln-pc2">${fortes.length?`<div class="ln-sc ln-ps"><h3>Pontos fortes</h3><ul>${fortes.map(x=>`<li>${H(x)}</li>`).join("")}</ul></div>`:""}${fracos.length?`<div class="ln-sc ln-pf"><h3>Pontos fracos</h3><ul>${fracos.map(x=>`<li>${H(x)}</li>`).join("")}</ul></div>`:""}</div>`:""}
${typeof l.dica_usada==="string"&&l.dica_usada?`<div class="ln-tip"><h3>Dica para comprar usada</h3><p>${H(l.dica_usada)}</p></div>`:""}
${typeof l.curiosidade==="string"&&l.curiosidade?`<div class="ln-sc"><h3>Curiosidade</h3><p>${H(l.curiosidade)}</p></div>`:""}
${caraterHtml(l)}
<div class="ln-sc"><h3>Ficha técnica</h3><table class="ln-spec"><tbody>${specRows(l)}</tbody></table></div>
${d.f0!=null?fovHtml(l):""}
<div class="ln-sc"><h3>Serve nas suas câmeras?</h3>${fitList(l)}</div>
<div class="ln-sc"><h3>Câmeras do site com este encaixe</h3>${cams.length?`<p class="sub">${plr(cams.length,"câmera","câmeras")} com encaixe ${H(l.encaixe)}.</p><div class="ln-cams">${camChips(cams.slice(0,14))}${cams.length>14?`<span class="sub">e mais ${cams.length-14}</span>`:""}</div><button type="button" class="btn" data-ln-map="${H(l.encaixe)}">Ver todas no mapa</button>`:`<p class="sub">Nenhuma câmera do site usa o encaixe ${H(l.encaixe)} de forma nativa.</p>`}</div>
${kit.length?`<div class="ln-sc"><h3>Vendida em kit com</h3><div class="ln-cams">${camChips(kit)}</div></div>`:""}
${sim.length?`<div class="ln-sc"><h3>Lentes parecidas</h3><p class="sub">Mesma faixa de distância focal e mesmo encaixe.</p><ul class="ln-sim">${sim.map(x=>`<li><button type="button" class="ln-simb" data-ln-open="${H(x.id)}"><b>${focTxt(x)} mm ${apTxt(x)}</b><span>${H(lnome(x))}</span></button></li>`).join("")}</ul></div>`:""}
${srcs.length?`<div class="ln-sc"><h3>Fontes</h3><ul class="ln-src">${srcs.map(x=>`<li>${lnk(x.u,x.t)}</li>`).join("")}</ul></div>`:""}
</div></div>`}
function openLens(id,opener,noPush){
 const l=LI[id];if(!l)return;
 ST.l=id;const mc=qs("#mc"),md=qs("#modal");mc.innerHTML=detailHtml(l);mc.scrollTop=0;md.hidden=false;
 updFov(l);
 const box=qs("#mc .ln-art-l");if(box&&l.wiki){wikiPhoto(l.wiki).then(u=>{if(!u||!box.isConnected||box.querySelector("img"))return;const im=new Image();im.alt="Foto da lente: "+lnome(l);im.referrerPolicy="no-referrer";
  im.onload=()=>{if(!box.isConnected||box.querySelector("img"))return;box.appendChild(im);box.classList.add("ph");const c=qs("#ln-pc");if(c){c.hidden=false;c.innerHTML="Foto: "+lnk("https://en.wikipedia.org/wiki/"+encodeURIComponent(String(l.wiki).replace(/ /g,"_")),"Wikipédia (en)")+", reproduzida de lá"}};im.onerror=()=>{};im.src=u})}
 if(!noPush)lnSync(true)}
HOOK.open=openLens;
HOOK.close=()=>{const md=qs("#modal");if(md&&!md.hidden&&qs("#mc .ln-det"))md.hidden=true};
/* ao fechar a janela, tira a lente do link */
new MutationObserver(()=>{const md=qs("#modal");if(md&&md.hidden&&ST.l){ST.l=null;lnSync(false)}}).observe(qs("#modal"),{attributes:true,attributeFilter:["hidden"]});
document.addEventListener("click",e=>{
 const t=e.target;if(!t||!t.closest||!t.closest("#mc .ln-det"))return;let b;
 if(b=t.closest("[data-ln-copy]")){const url=lnLink(b.dataset.lnCopy),msg=qs("#ln-cp");
  const ok=()=>{if(msg)msg.textContent="Link copiado.";if(typeof toast==="function")try{toast("Link da lente copiado")}catch(x){}};
  const fb=()=>{try{const ta=document.createElement("textarea");ta.value=url;ta.setAttribute("readonly","");ta.style.cssText="position:fixed;opacity:0";document.body.appendChild(ta);ta.select();const r=document.execCommand("copy");ta.remove();if(r)ok();else throw 0}catch(x){if(msg)msg.innerHTML=`Copie o link: <input class="in" readonly value="${H(url)}" onfocus="this.select()">`}};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(url).then(ok,fb);else fb();return}
 if(b=t.closest("[data-ln-map]")){qs("#modal").hidden=true;goMount(b.dataset.lnMap);return}
});
document.addEventListener("change",e=>{const t=e.target;if(!t||!t.id||!ST.l||!LI[ST.l])return;const l=LI[ST.l];
 if(t.id==="ln-fov-s"){const c=qs("#ln-fov-c");if(c)c.value="";updFov(l)}
 else if(t.id==="ln-fov-c"){const v=t.value.trim();if(!v)return;const c=C.find(x=>(camName(x)+" ("+x.y+")")===v)||C.find(x=>qNorm(camName(x))===qNorm(v));const s=c&&camSensor(c);
  if(!s){t.setCustomValidity("Câmera não encontrada");t.reportValidity();t.setCustomValidity("");return}
  const sel=qs("#ln-fov-s");let o=qs("#ln-fov-o");if(!o){o=document.createElement("option");o.id="ln-fov-o";sel.prepend(o)}o.value="c:"+c.id;o.textContent="Câmera escolhida: "+camName(c)+" · "+sensTxt(s);sel.value=o.value;updFov(l)}});
document.addEventListener("input",e=>{const t=e.target;if(t&&t.id==="ln-fov-f"&&ST.l&&LI[ST.l])updFov(LI[ST.l])});

/* ---------- 11. guia de escolha (dados/guia_lentes.json) ---------- */
const GS={ck:new Set(),gq:""};                      /* marcas do checklist e busca do glossário: só na memória, somem ao recarregar */
const GRAV={alta:["Gravidade alta","alta"],media:["Gravidade média","media"],baixa:["Gravidade baixa","baixa"]};
const gid=s=>"g-"+String(s).replace(/[^a-zA-Z0-9_-]+/g,"-").slice(0,40);
function guiaData(){
 const G=DADOS.guia_lentes&&typeof DADOS.guia_lentes==="object"?DADOS.guia_lentes:{},A=k=>Array.isArray(G[k])?G[k]:[];
 return{sec:A("secoes").filter(s=>s&&typeof s==="object"&&s.id&&s.titulo),gl:A("glossario").filter(g=>g&&g.termo&&g.def),ck:A("checklist_usada").filter(c=>c&&c.item),us:A("usos").filter(u=>u&&u.uso),fo:A("fontes").filter(f=>f&&f.t),sen:A("sensores").filter(s=>s&&isN(s.w)&&isN(s.h))}}
function guiaHtml(){
 const g=guiaData();
 if(!g.sec.length&&!g.gl.length&&!g.ck.length&&!g.us.length)return`<div class="ln-es"><h3>O guia de escolha ainda está sendo escrito</h3><p>Quando estiver pronto, ele traz explicações sobre distância focal, abertura e sensores, um glossário, um checklist para comprar lente usada e uma tabela de qual lente serve para cada uso.</p></div>`;
 const toc=[...g.sec.map(s=>[gid(s.id),s.titulo]),g.us.length?["g-usos","Qual lente para cada uso"]:null,g.ck.length?["g-checklist","Checklist para comprar lente usada"]:null,g.gl.length?["g-glossario","Glossário"]:null,g.sen.length?["g-sensores","Tamanhos de sensor"]:null,g.fo.length?["g-fontes","Fontes"]:null].filter(Boolean);
 const idOf=id=>{const s=g.sec.find(x=>x.id===id);return s?gid(s.id):null};
 const secs=g.sec.map(s=>{
  const corpo=arr(s.corpo),vt=arr(s.ver_tambem).map(id=>({id:idOf(id),t:(g.sec.find(x=>x.id===id)||{}).titulo})).filter(x=>x.id);
  return`<article class="ln-gs" id="${gid(s.id)}" tabindex="-1"><h3>${H(s.titulo)}</h3>${s.resumo?`<p class="ln-gres">${H(s.resumo)}</p>`:""}${corpo.map(t=>`<p>${H(t)}</p>`).join("")}
${s.formula?`<div class="ln-form"><span>Fórmula</span><code>${H(s.formula)}</code></div>`:""}${s.dica?`<div class="ln-tip"><h4>Dica</h4><p>${H(s.dica)}</p></div>`:""}
${vt.length?`<p class="ln-vt">Ver também: ${vt.map(x=>`<button type="button" class="lk" data-ln-go="${x.id}">${H(x.t)}</button>`).join(", ")}</p>`:""}</article>`}).join("");
 const usos=g.us.length?`<article class="ln-gs" id="g-usos" tabindex="-1"><h3>Qual lente para cada uso</h3><p class="ln-gres">Pontos de partida, não regras. As distâncias focais valem para full frame; em outros sensores, divida pelo fator de corte.</p>
<div class="ln-tw"><table class="ln-ut"><thead><tr><th scope="col">Uso</th><th scope="col">Distância focal</th><th scope="col">Abertura</th><th scope="col">Dica</th>${L.length?`<th scope="col"><span class="ln-sr">Catálogo</span></th>`:""}</tr></thead><tbody>${g.us.map(u=>`<tr><th scope="row" data-l="Uso">${H(USO[u.uso]||u.uso)}</th><td data-l="Distância focal">${H(u.focais_ff||"—")}</td><td data-l="Abertura">${H(u.abertura||"—")}</td><td data-l="Dica">${H(u.dica||"")}</td>${L.length?`<td>${FOPT.uso&&FOPT.uso.includes(u.uso)?`<button type="button" class="btn" data-ln-uso="${H(u.uso)}">Ver lentes</button>`:""}</td>`:""}</tr>`).join("")}</tbody></table></div></article>`:"";
 const ck=g.ck.length?`<article class="ln-gs" id="g-checklist" tabindex="-1"><h3>Checklist para comprar lente usada</h3><p class="ln-gres">Marque o que você já conferiu. As marcas não são salvas: somem ao recarregar a página.</p>
<ul class="ln-ck" role="list">${g.ck.map((c,i)=>{const gr=GRAV[c.gravidade]||["Gravidade não informada","baixa"],on=GS.ck.has(i);return`<li class="ln-ci ${gr[1]}"><label><input type="checkbox" data-ln-ck="${i}"${on?" checked":""}><span class="ln-cb"><b>${H(c.item)}</b><em class="ln-gv">${gr[0]}</em><small>${H(c.como||"")}</small></span></label></li>`}).join("")}</ul>
<p class="ln-cpg"><span id="ln-ckp" role="status" aria-live="polite"></span> <button type="button" class="btn" data-ln-ckreset>Desmarcar tudo</button></p></article>`:"";
 const gl=g.gl.length?`<article class="ln-gs" id="g-glossario" tabindex="-1"><h3>Glossário</h3><div class="ln-gq"><label class="ln-sr" for="ln-gq">Buscar no glossário</label><input id="ln-gq" class="in" type="search" placeholder="Buscar termo" autocomplete="off" value="${H(GS.gq)}"></div><p class="sub" id="ln-gn" role="status" aria-live="polite"></p><dl class="ln-gl">${g.gl.slice().sort((a,b)=>String(a.termo).localeCompare(String(b.termo),"pt-BR")).map(x=>`<div class="ln-gt" data-k="${H(qNorm(x.termo+" "+x.def))}"><dt>${H(x.termo)}</dt><dd>${H(x.def)}</dd></div>`).join("")}</dl></article>`:"";
 const se=g.sen.length?`<article class="ln-gs" id="g-sensores" tabindex="-1"><h3>Tamanhos de sensor</h3><p class="ln-gres">Medidas reais em milímetros e fator de corte (quanto a distância focal “vale” a mais que no full frame).</p><div class="ln-tw"><table class="ln-ut ln-st2"><thead><tr><th scope="col">Sensor</th><th scope="col">Medida</th><th scope="col">Fator de corte</th></tr></thead><tbody>${g.sen.map(s=>`<tr><th scope="row" data-l="Sensor">${H(s.nome||s.id)}</th><td data-l="Medida">${nx(s.w,1)} × ${nx(s.h,1)} mm</td><td data-l="Fator de corte">${nx(cropOf(s),2)}×</td></tr>`).join("")}</tbody></table></div></article>`:"";
 const fo=g.fo.length?`<article class="ln-gs" id="g-fontes" tabindex="-1"><h3>Fontes</h3><ul class="ln-src">${g.fo.map(f=>`<li>${lnk(f.u,f.t)}</li>`).join("")}</ul></article>`:"";
 return`<div class="ln-guia"><nav class="ln-toc" aria-label="Índice do guia"><p class="ln-toct">Neste guia</p><ul>${toc.map(t=>`<li><button type="button" data-ln-go="${t[0]}">${H(t[1])}</button></li>`).join("")}</ul></nav><div class="ln-gm">${secs}${usos}${ck}${gl}${se}${fo}</div></div>`}
function ckProg(){const g=guiaData(),n=g.ck.length,k=[...GS.ck].filter(i=>i<n).length,e=qs("#ln-ckp");if(e)e.textContent=n?k+" de "+n+" itens conferidos":""}
function glFilter(){
 const w=qNorm(GS.gq).split(/\s+/).filter(Boolean);let n=0;
 qa("#ln-p-guia .ln-gt").forEach(d=>{const sh=w.every(x=>d.dataset.k.includes(x));d.hidden=!sh;if(sh)n++});
 const e=qs("#ln-gn");if(e)e.textContent=!qa("#ln-p-guia .ln-gt").length?"":n?(w.length?plr(n,"termo encontrado","termos encontrados"):plr(n,"termo","termos")):"Nenhum termo encontrado. Tente outra palavra."}
/* rola só a aba (#lens); scrollIntoView mexeria também no #app, que tem overflow oculto */
function lnScrollTo(el){const sc=qs("#lens"),tb=qs("#ln-tabs"),top=sc.scrollTop+el.getBoundingClientRect().top-sc.getBoundingClientRect().top-(tb?tb.offsetHeight:0)-6;sc.scrollTo({top:Math.max(0,top),behavior:RM.matches?"auto":"smooth"})}
RENDER.guia=p=>{p.innerHTML=guiaHtml();ckProg();glFilter()};
document.addEventListener("click",e=>{
 const t=e.target;if(!t||!t.closest||!t.closest("#ln-p-guia"))return;let b;
 if(b=t.closest("[data-ln-go]")){const el=document.getElementById(b.dataset.lnGo);if(el){lnScrollTo(el);el.focus({preventScroll:true})}return}
 if(b=t.closest("[data-ln-uso]")){const f=F0(),u=b.dataset.lnUso;if(FOPT.uso.includes(u))f.uso=[u];ST.f=f;ST.n=PAGE;showSub("cat",true);return}
 if(t.closest("[data-ln-ckreset]")){GS.ck.clear();qa("#ln-p-guia [data-ln-ck]").forEach(i=>{i.checked=false});ckProg();return}});
document.addEventListener("change",e=>{const t=e.target;if(t&&t.dataset&&t.dataset.lnCk!==undefined&&t.closest("#ln-p-guia")){const i=Number(t.dataset.lnCk);if(t.checked)GS.ck.add(i);else GS.ck.delete(i);ckProg()}});
document.addEventListener("input",e=>{const t=e.target;if(t&&t.id==="ln-gq"){GS.gq=t.value.slice(0,60);glFilter()}});

/* ---------- 12. calculadoras (as contas estão na seção 2; aqui só a tela) ---------- */
const LIM={f:[1,2000],n:[.7,64],d:[.05,10000],st:[0,8]};
const fmtD=m=>!isFinite(m)?"infinito":m<1?nx(m*100,m<.1?1:0)+" cm":m<10?nx(m,2)+" m":m<100?nx(m,1)+" m":nx(m,0)+" m";
function numIn(id,lab,val,hint,unit){return`<div class="ln-fld"><label for="${id}">${lab}</label><span class="ln-inw"><input id="${id}" class="in" type="text" inputmode="decimal" autocomplete="off" value="${H(val)}" aria-describedby="${id}-h"><i>${unit}</i></span><small id="${id}-h">${hint}</small></div>`}
function readN(id,lim,nome,un){
 const e=qs("#"+id),v=e?parseNum(e.value):NaN,bad=!isFinite(v)||v<lim[0]||v>lim[1];
 if(e)e.setAttribute("aria-invalid",bad?"true":"false");
 return{v,err:bad?`${nome}: digite um número entre ${nx(lim[0],lim[0]<1?1:0)} e ${nx(lim[1],0)} ${un}.`:null}}
const eout=(id,h)=>{const o=qs("#"+id);if(o)o.innerHTML=h};
const errs=a=>`<ul class="ln-err" role="alert">${a.map(x=>`<li>${H(x)}</li>`).join("")}</ul>`;
const camOpts=(selKey,extra)=>{const mine=myCams();return(mine.length?`<optgroup label="★ Minhas câmeras">${mine.map(c=>`<option value="c:${H(c.id)}"${"c:"+c.id===selKey?" selected":""}>${H(camName(c))}</option>`).join("")}</optgroup>`:"")+(extra||"")};
function camPick(sel,inp,dl){
 const v=qs("#"+inp).value.trim();if(!v)return null;
 const c=C.find(x=>(camName(x)+" ("+x.y+")")===v)||C.find(x=>qNorm(camName(x))===qNorm(v));return c||null}
function csSensor(){const s=qs("#ln-cs");return s?srcResolve(s.value):null}
function calcHtml(){
 const key0=(()=>{const m=myCams().find(c=>camSensor(c));return m?"c:"+m.id:"f:ff"})(),mine0=myCams()[0],mounts=FL.map(x=>x[0]).sort((a,b)=>a.localeCompare(b,"pt-BR")),covs=Object.keys(COB);
 return`<div class="ln-calc"><div class="ln-cbox ln-cs"><h3>Sensor</h3><p class="sub">Vale para os três primeiros cálculos. Escolha uma das suas câmeras (★), um formato de sensor ou outra câmera do site.</p>
<div class="ln-fctl"><label class="ln-sel"><span>Câmera ou formato</span><select id="ln-cs" class="sl">${fovOpts(key0)}</select></label><label class="ln-sel"><span>Outra câmera do site</span><input id="ln-cs-c" class="in" list="ln-dl-c" placeholder="Digite o nome da câmera" autocomplete="off"></label></div><p class="sub" id="ln-cs-i"></p></div>
<div class="ln-cgrid">
<article class="ln-cbox" id="ln-ca"><h3>Campo de visão e equivalência</h3><p class="sub">Quanto da cena cabe na foto, e a que distância focal e abertura isso equivale no full frame.</p><div class="ln-fr2">${numIn("ln-a-f","Distância focal","50","1 a 2.000","mm")}${numIn("ln-a-n","Abertura","1,8","0,7 a 64","f/")}</div><div class="ln-co" id="ln-ca-o" role="status" aria-live="polite" aria-atomic="true"></div></article>
<article class="ln-cbox" id="ln-cb"><h3>Profundidade de campo e hiperfocal</h3><p class="sub">Até onde a foto parece nítida em torno do ponto de foco.</p><div class="ln-fr2">${numIn("ln-b-f","Distância focal","50","1 a 2.000","mm")}${numIn("ln-b-n","Abertura","1,8","0,7 a 64","f/")}${numIn("ln-b-d","Distância de foco","3","0,05 a 10.000","m")}</div><p><button type="button" class="btn" data-ln-hyp>Focar na hiperfocal</button></p><div class="ln-co" id="ln-cb-o" role="status" aria-live="polite" aria-atomic="true"></div></article>
<article class="ln-cbox" id="ln-cc"><h3>Velocidade segura sem tripé</h3><p class="sub">Regra de 1 dividido pela distância focal equivalente, com o ganho da estabilização.</p><div class="ln-fr2">${numIn("ln-c-f","Distância focal real","50","1 a 2.000","mm")}${numIn("ln-c-s","Estabilização","0","0 a 8 stops","stops")}</div><label class="ln-ckb"><input type="checkbox" id="ln-c-h"> Sensor de alta resolução (40 MP ou mais): regra mais exigente</label><div class="ln-co" id="ln-cc-o" role="status" aria-live="polite" aria-atomic="true"></div></article>
<article class="ln-cbox" id="ln-cd"><h3>A lente serve na câmera?</h3><p class="sub">Diz se entra direto, se precisa de adaptador (e o que se perde) ou se não serve.</p>
${L.length?`<div class="ln-fld"><label for="ln-d-l">Lente do catálogo (opcional)</label><input id="ln-d-l" class="in" list="ln-dl-l" placeholder="Digite o nome da lente" autocomplete="off"></div><datalist id="ln-dl-l">${L.map(l=>`<option value="${H(lnome(l))}">`).join("")}</datalist>`:""}
<div class="ln-fctl"><label class="ln-sel"><span>Encaixe da lente</span><select id="ln-d-m" class="sl">${mounts.map(m=>`<option${m==="Canon EF"?" selected":""}>${H(m)}</option>`).join("")}</select></label><label class="ln-sel"><span>Cobertura da lente</span><select id="ln-d-v" class="sl">${covs.map(c=>`<option value="${H(c)}"${c==="full frame"?" selected":""}>${H(cobN(c))}</option>`).join("")}</select></label>
<label class="ln-sel"><span>Câmera</span><select id="ln-d-c" class="sl">${camOpts(mine0?"c:"+mine0.id:"")}<option value=""${mine0?"":" selected"}>Escolha uma câmera abaixo</option></select></label><label class="ln-sel"><span>Outra câmera do site</span><input id="ln-d-cc" class="in" list="ln-dl-c" placeholder="Digite o nome da câmera" autocomplete="off"></label></div>
<div class="ln-co" id="ln-cd-o" role="status" aria-live="polite" aria-atomic="true"></div></article></div>
<datalist id="ln-dl-c">${C.map(c=>`<option value="${H(camName(c))} (${c.y})">`).join("")}</datalist></div>`}
function calcA(){
 const s=csSensor(),f=readN("ln-a-f",LIM.f,"Distância focal","mm"),n=readN("ln-a-n",LIM.n,"Abertura","(f/)");
 if(!s)return eout("ln-ca-o",errs(["Escolha um sensor acima."]));
 const e=[f.err,n.err].filter(Boolean);if(e.length)return eout("ln-ca-o",errs(e));
 const v=fovOf(s.s,f.v),q=equivOf(s.s,f.v,n.v),cat=CATF[catPt(q.f35)].n.toLowerCase();
 eout("ln-ca-o",`<div class="ln-fovrow">${fovWedge(v.h,fovDeg(36,50))}<div><p class="ln-fnum"><b>${nx(v.h,1)}°</b> horizontal <span>·</span> <b>${nx(v.v,1)}°</b> vertical <span>·</span> <b>${nx(v.d,1)}°</b> diagonal</p><p>Equivale a <b>${nx(q.f35,0)} mm</b> no full frame (${cat}) e a abertura <b>f/${nx(q.n35,1)}</b> em profundidade de campo. Fator de corte ${nx(q.crop,2)}×.</p><p class="sub">Sensor: ${H(sensTxt({...s.s,nome:s.t}))}. Tracejado: 50 mm no full frame (39,6°).</p></div></div>`)}
function dofBar(r,d){
 const fin=isFinite(r.far),R=fin?Math.max(d*1.5,r.far*1.18):Math.max(d*2.4,r.near*3),x=m=>r1(Math.min(m,R)/R*296+2),n=x(r.near),fr=fin?x(r.far):298;
 return`<svg class="ln-dof" viewBox="0 0 300 44" role="img" aria-label="Barra de distâncias: nítido de ${fmtD(r.near)} até ${fmtD(r.far)}, foco em ${fmtD(d)}"><rect class="ln-d0" x="2" y="14" width="296" height="14" rx="3"/><rect class="ln-d1" x="${n}" y="14" width="${r1(Math.max(2,fr-n))}" height="14" rx="3"/><path class="ln-d2" d="M${x(d)} 8V34"/><circle class="ln-fc" cx="2" cy="21" r="3.5"/>${fin?"":`<path class="ln-d3" d="M290 21h-8m4-4 4 4-4 4"/>`}</svg>`}
function calcB(){
 const s=csSensor(),f=readN("ln-b-f",LIM.f,"Distância focal","mm"),n=readN("ln-b-n",LIM.n,"Abertura","(f/)"),d=readN("ln-b-d",LIM.d,"Distância de foco","m");
 if(!s)return eout("ln-cb-o",errs(["Escolha um sensor acima."]));
 const e=[f.err,n.err,d.err].filter(Boolean);if(e.length)return eout("ln-cb-o",errs(e));
 if(d.v*1000<=f.v)return eout("ln-cb-o",errs(["A distância de foco precisa ser maior que a distância focal."]));
 const r=dofOf(s.s,f.v,n.v,d.v);
 eout("ln-cb-o",`${dofBar(r,d.v)}<dl class="ln-dd"><div><dt>Mais perto nítido</dt><dd>${fmtD(r.near)}</dd></div><div><dt>Mais longe nítido</dt><dd>${fmtD(r.far)}</dd></div><div><dt>Profundidade total</dt><dd>${fmtD(r.total)}</dd></div><div><dt>Hiperfocal</dt><dd>${fmtD(r.hyper)}</dd></div></dl><p class="sub">Círculo de confusão de ${nx(r.coc,4)} mm (diagonal do sensor ÷ 1.500). ${r.inf?"Com o foco na hiperfocal ou além, tudo dali até o infinito fica nítido.":"Focando na hiperfocal, nítido de "+fmtD(r.hyper/2)+" ao infinito."}</p>`)}
function calcC(){
 const s=csSensor(),f=readN("ln-c-f",LIM.f,"Distância focal","mm"),st=readN("ln-c-s",LIM.st,"Estabilização","stops"),hi=qs("#ln-c-h")&&qs("#ln-c-h").checked;
 if(!s)return eout("ln-cc-o",errs(["Escolha um sensor acima."]));
 const e=[f.err,st.err].filter(Boolean);if(e.length)return eout("ln-cc-o",errs(e));
 const q=equivOf(s.s,f.v,0),t=safeShutter(q.f35,st.v,hi);
 eout("ln-cc-o",`<p class="ln-big"><b>${fmtShutter(t)}</b> <span>ou mais rápida</span></p><p>Velocidade padrão da câmera: <b>${stdShutter(t)}</b> ou mais rápida.</p><p class="sub">Conta: ${nx(f.v,0)} mm × ${nx(q.crop,2)} (fator de corte) = ${nx(q.f35,0)} mm equivalentes${hi?"; regra dobrada para sensor de alta resolução":""}${st.v>0?"; "+nx(st.v,1)+" stops de estabilização multiplicam o tempo por "+nx(Math.pow(2,st.v),1):""}. É um guia: mãos firmes e boa postura ganham mais um stop.</p>`)}
function calcD(){
 const m=qs("#ln-d-m").value,cv=qs("#ln-d-v").value;let key=qs("#ln-d-c").value;const c=key&&key[0]==="c"?B[key.slice(2)]:null;
 if(!c)return eout("ln-cd-o","<p class=\"sub\">Escolha uma câmera para ver o resultado.</p>");
 const ln=CAL.dl&&CAL.dl.encaixe===m&&CAL.dl.cobertura===cv?CAL.dl:{id:"calc",encaixe:m,cobertura:cv},fit=fitCalc(ln,c);
 const eq=CAL.dl&&ln===CAL.dl&&CAL.dl.$&&CAL.dl.$.f0!=null&&camSensor(c)?`<p class="sub">Nesta câmera, ${H(lnome(CAL.dl))} dá o enquadramento de ${nx(CAL.dl.$.f0*cropOf(camSensor(c)),0)}${CAL.dl.$.f1!==CAL.dl.$.f0?" a "+nx(CAL.dl.$.f1*cropOf(camSensor(c)),0):""} mm no full frame.</p>`:"";
 eout("ln-cd-o",`<div class="vd ${fit.c}"><b class="t">${H(fit.t)}</b><span class="sub">${H(m)} (lente, cobre ${H(cobN(cv))}) → ${H(camName(c))} (${H((c.mts||[]).join(" + "))})</span><ul>${fit.l.map(t=>`<li>${H(t)}</li>`).join("")}</ul></div>${eq}`)}
function calcAll(){if(!qs("#ln-ca"))return;const s=csSensor();const i=qs("#ln-cs-i");if(i)i.textContent=s?"Sensor escolhido: "+sensTxt({...s.s,nome:s.t})+" · fator de corte "+nx(cropOf(s.s),2)+"×.":"";calcA();calcB();calcC();calcD()}
RENDER.calc=p=>{p.innerHTML=calcHtml();CAL.dl=null;calcAll()};
const CAL={dl:null};
function pickCam(inp,sel,tag,id){
 const t=qs("#"+inp),c=camPick(0,inp),s=qs("#"+sel);if(!t.value.trim())return;
 if(!c){t.setCustomValidity("Câmera não encontrada");t.reportValidity();t.setCustomValidity("");return}
 let o=qs("#"+id);if(!o){o=document.createElement("option");o.id=id;s.prepend(o)}o.value="c:"+c.id;o.textContent="Câmera escolhida: "+camName(c);s.value=o.value;calcAll()}
document.addEventListener("input",e=>{const t=e.target;if(t&&t.closest&&t.closest("#ln-p-calc")&&(t.type==="text"||t.type==="checkbox"||t.type==="search")&&!/^ln-(cs-c|d-cc|d-l)$/.test(t.id))calcAll()});
document.addEventListener("change",e=>{const t=e.target;if(!t||!t.id||!t.closest("#ln-p-calc"))return;
 if(t.id==="ln-cs-c"){const c=camPick(0,"ln-cs-c"),s=c&&camSensor(c);if(!t.value.trim())return;if(!s){t.setCustomValidity("Câmera não encontrada ou sem tamanho de sensor");t.reportValidity();t.setCustomValidity("");return}
  const sel=qs("#ln-cs");let o=qs("#ln-cs-o");if(!o){o=document.createElement("option");o.id="ln-cs-o";sel.prepend(o)}o.value="c:"+c.id;o.textContent="Câmera escolhida: "+camName(c)+" · "+sensTxt(s);sel.value=o.value;calcAll()}
 else if(t.id==="ln-d-cc")pickCam("ln-d-cc","ln-d-c","c","ln-d-co");
 else if(t.id==="ln-d-l"){const l=L.find(x=>lnome(x)===t.value.trim());if(l){CAL.dl=l;const m=qs("#ln-d-m"),v=qs("#ln-d-v");if([...m.options].some(o=>o.value===l.encaixe))m.value=l.encaixe;if([...v.options].some(o=>o.value===l.cobertura))v.value=l.cobertura;calcAll()}}
 else if(t.id==="ln-d-m"||t.id==="ln-d-v"){if(CAL.dl&&(CAL.dl.encaixe!==qs("#ln-d-m").value||CAL.dl.cobertura!==qs("#ln-d-v").value)){CAL.dl=null;const i=qs("#ln-d-l");if(i)i.value=""}calcAll()}
 else calcAll()});
document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("[data-ln-hyp]");if(!b)return;
 const s=csSensor(),f=readN("ln-b-f",LIM.f,"","mm"),n=readN("ln-b-n",LIM.n,"","");if(!s||f.err||n.err)return;
 const h=hyperOf(s.s,f.v,n.v)/1000,k=h<10?100:10;qs("#ln-b-d").value=nx(Math.min(Math.ceil(h*k)/k,LIM.d[1]),h<10?2:1);calcAll()});   /* arredonda para cima: foco na hiperfocal ou um pouco além */

/* ---------- 9. casca da aba (subabas), eventos e inicialização ---------- */
const LN0=new URLSearchParams(location.hash.slice(1));      /* o link como chegou: o mapa limpa o endereço ao abrir, então guardamos antes */
let built=false,booted=false;
const subs=()=>SUBS.filter(k=>RENDER[k]);
function applyParsed(p){ST.f=p.f;ST.ord=p.ord;ST.dir=p.dir;ST.mk=p.mk;ST.sub=p.sub;ST.l=p.l;ST.n=PAGE}
function boot(init){
 if(booted)return;booted=true;setData(DADOS.lentes);buildOpts();
 if(init&&(LN0.get("t")||window.PAGINA)==="lens")applyParsed(lnParse(LN0))}
function shellHtml(){
 return`<div class="ln-root" id="ln"><svg class="ln-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs><linearGradient id="ln-gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></linearGradient></defs></svg>
<div class="ln-hd"><h2>Lentes</h2><p class="sub" id="ln-sub"></p></div>
<div class="ln-tabs" id="ln-tabs" role="tablist" aria-label="Seções da aba Lentes">${subs().map(k=>`<button type="button" role="tab" class="ln-tab" id="ln-t-${k}" data-ln-sub="${k}" aria-controls="ln-p-${k}" aria-selected="false" tabindex="-1"><span class="ln-tl">${SUBN[k][0]}</span><span class="ln-ts">${SUBN[k][1]}</span></button>`).join("")}</div>
${subs().map(k=>`<div class="ln-pn" id="ln-p-${k}" role="tabpanel" aria-labelledby="ln-t-${k}" tabindex="0" hidden></div>`).join("")}</div>`}
function showSub(k,push){
 const ss=subs();if(!ss.includes(k))k=ss.includes(defSub())?defSub():ss[0];ST.sub=k;
 qa(".ln-tab").forEach(b=>{const on=b.dataset.lnSub===k;b.setAttribute("aria-selected",on?"true":"false");b.tabIndex=on?0:-1});
 qa(".ln-pn").forEach(p=>{p.hidden=p.id!=="ln-p-"+k});
 const p=qs("#ln-p-"+k);if(!p.dataset.done){p.dataset.done="1";RENDER[k](p)}
 qs("#ln-sub").textContent=L.length?L.length+" "+(L.length===1?"lente catalogada":"lentes catalogadas")+", com fichas, preços de usada, guia de escolha e calculadoras.":"Catálogo em preparação. A ferramenta de encaixes e adaptadores já funciona.";
 if(k==="cat")refresh(push);else lnSync(!!push)}
function lnTab(){
 ENT=true;boot(true);
 const host=qs("#lens");if(!built){built=true;host.setAttribute("aria-label","Lentes");host.innerHTML=shellHtml()}
 showSub(ST.sub||defSub());
 if(ST.l){if(LI[ST.l]&&HOOK.open)HOOK.open(ST.l,null,true);else{ST.l=null}}
 queueMicrotask(()=>{ENT=false;lnSync(false)})}
function resetPanels(){qa(".ln-pn").forEach(p=>{delete p.dataset.done;p.innerHTML=""})}
function lnFor(c){
 boot(false);if(!c||!L.length)return false;
 const ms=(c.mts||[]).filter(m=>L.some(l=>l.encaixe===m)),f=F0();f.cam=c.id;if(ms.length)f.enc=ms;else f.cad=1;
 ST.f=f;ST.sub="cat";ST.l=null;ST.n=PAGE;ST.ord="focal";ST.dir=1;window.tab("lens");return true}
RENDER.cat=p=>{p.innerHTML=catHtml()};
RENDER.enc=p=>{p.innerHTML='<div class="ln-enc"></div>';lensR(p.firstChild)};

/* eventos (um só ouvinte no documento; as fichas abertas na janela também usam) */
document.addEventListener("click",e=>{
 const t=e.target;if(!t||!t.closest)return;let b;
 if(b=t.closest("[data-ln-open]")){e.preventDefault();if(HOOK.open)HOOK.open(b.dataset.lnOpen,b);return}
 if(!t.closest("#lens"))return;
 if(b=t.closest(".ln-chip[data-fk]")){toggleF(b.dataset.fk,b.dataset.fv);return}
 if(b=t.closest("[data-ln-sub]")){if(b.dataset.lnSub!==ST.sub){showSub(b.dataset.lnSub,true);const tb=qs("#ln-t-"+ST.sub);if(tb&&b.classList.contains("ln-tab"))tb.focus()}return}
 if(t.closest("#ln-min")){ST.f.min=ST.f.min?0:1;ST.n=PAGE;refresh();return}
 if(t.closest("#ln-dir")){ST.dir=-ST.dir;refresh();return}
 if(t.closest("[data-ln-clear]")){clearF();return}
 if(b=t.closest("[data-ln-rm]")){const k=b.dataset.lnRm,v=b.dataset.v,f=ST.f;
  if(k==="q"){f.q="";const q=qs("#ln-q");if(q)q.value=""}else if(k==="min")f.min=0;else if(FD[k].m){const x=FD[k].num?Number(v):v,i=f[k].indexOf(x);if(i>=0)f[k].splice(i,1)}else f[k]=OFFV(k);
  ST.n=PAGE;refresh();return}
 if(t.closest("[data-ln-more]")){const old=ST.n;ST.n+=PAGE;renderList();lnSync(false);const nx1=qa(".ln-li .ln-open")[old];if(nx1)nx1.focus({preventScroll:false});return}
 if(t.closest("[data-ln-cad]")){const f=ST.f,c=B[f.cam];if(!c)return;f.cad=f.cad?0:1;f.enc=f.cad?[]:(c.mts||[]).filter(m=>L.some(l=>l.encaixe===m));ST.n=PAGE;refresh();return}
 if(t.closest("#ln-ftog")){const o=qs("#ln-cat").classList.toggle("fo");qs("#ln-ftog").setAttribute("aria-expanded",o?"true":"false");return}
 if(t.closest("[data-ln-fclose]")){qs("#ln-cat").classList.remove("fo");qs("#ln-ftog").setAttribute("aria-expanded","false");qs("#ln-ftog").focus();return}
});
let qT=0;
document.addEventListener("input",e=>{const t=e.target;if(t&&t.id==="ln-q"){clearTimeout(qT);qT=setTimeout(()=>{ST.f.q=t.value.slice(0,80);ST.n=PAGE;refresh()},140)}});
document.addEventListener("change",e=>{const t=e.target;if(!t||!t.id)return;if(t.id==="ln-ord"&&ORD[t.value]){ST.ord=t.value;ST.dir=t.value==="ano"?-1:1;ST.n=PAGE;refresh()}
 else if(t.id==="ln-mk"&&BANDS[t.value]){ST.mk=t.value;const f=ST.f;if(f.preco>=0)f.preco=-1;ST.n=PAGE;refresh()}});
document.addEventListener("keydown",e=>{
 const t=e.target;if(!t||!t.classList||!t.classList.contains("ln-tab"))return;
 const tabs=qa(".ln-tab"),i=tabs.indexOf(t);let j=-1;
 if(e.key==="ArrowRight")j=(i+1)%tabs.length;else if(e.key==="ArrowLeft")j=(i-1+tabs.length)%tabs.length;else if(e.key==="Home")j=0;else if(e.key==="End")j=tabs.length-1;
 if(j>=0){e.preventDefault();tabs[j].focus();tabs[j].click()}});
addEventListener("popstate",()=>{
 if(!built||window.__ct!=="lens"||(window.mesmoEnd?mesmoEnd(LAST):location.hash===LAST))return;const q=new URLSearchParams(location.hash.slice(1));if((window.tAtual?tAtual():q.get("t"))!=="lens")return;
 applyParsed(lnParse(q));LAST="#"+window.enc();showSub(ST.sub||defSub());
 if(ST.l&&LI[ST.l]&&HOOK.open)HOOK.open(ST.l,null,true);else if(!ST.l&&HOOK.close)HOOK.close()});
window.lnTab=lnTab;window.lnFor=lnFor;
window.LN={state:ST,setData:a=>{setData(a);buildOpts();ST.f=F0();ST.n=PAGE;ST.l=null;if(built){resetPanels();showSub(ST.sub||defSub())}},ids:()=>L.map(l=>l.id),count:()=>L.length,fitOf,priceOf,artSvg,catsOf,camSensor,sensors,
 calc:{fovDeg,fovOf,cropOf,equivOf,cocOf,hyperOf,dofOf,safeShutter,parseNum,fmtShutter,stdShutter,catPt},get:id=>LI[id],open:id=>HOOK.open&&HOOK.open(id),RENDER,HOOK};
})();
/* ===== Ficha técnica estruturada (dados/fichas.json) e comparador de até 6 câmeras =====
   - fichaHtml(c): bloco "Ficha técnica" da ficha da câmera (chamado em info(), 01-base1.js).
   - Substitui table(), bar() e tog() de 01-base1.js: comparação com até CMPMAX câmeras, linhas agrupadas,
     destaque do que muda e do melhor valor, filtro "só diferenças" e link para compartilhar (#c=id1,id2…).
   - Preço de nova no Brasil é ESTIMADO: preço de lançamento nos EUA × câmbio × IMPN (impostos e margem). */
(function(){
const FT=(DADOS.fichas&&DADOS.fichas.fichas)||{};
window.FICHA=FT;
const CMPMAX=6,IMPN=1.45;
window.CMPMAX=CMPMAX;
const n1=(v,d)=>Number(v).toLocaleString("pt-BR",{maximumFractionDigits:d||0});
const novaBR=f=>f&&f.msrp?rbrl(f.msrp*DOL*IMPN):null;
window.ftNovaBR=c=>novaBR(FT[c.id]);
const isoMax=f=>{const m=String(f.iso||"").replace(/\./g,"").match(/[–-]\s*(\d+)/);return m?+m[1]:null};
const fpsMax=f=>{const m=String(f.fps||"").match(/^(\d+(?:,\d+)?)/);return m?+m[1].replace(",","."):null};
const vidRank=f=>{const v=String(f.vid||"");const k=v.match(/(\d+(?:,\d+)?)K/g);if(!k)return /Full HD/.test(v)?2:/HD/.test(v)?1:0;return Math.max(...k.map(x=>+x.replace("K","").replace(",",".")))};
const FMR={"Médio formato":9,"Full frame":8,"35mm":8,"APS-H":7,"APS-C":6,"Micro 4/3":5,"1,5″":4.5,"1″":4,"2/3″":3,"1/1,7″":2.5,"1/1,8″":2.4,"1/2,3″":2,"≤1/2,7″":1};
const fpsTxt=f=>f.fps=="—"?"—":esc(String(f.fps).replace(/^([\d,]+)/,"$1 fps"));
const ibisTxt=f=>f.ibis>0?`Sim, até ${n1(f.ibis,1)} stops`:"Não (só na lente)";
const vedTxt=f=>f.ved===true?"Sim":f.ved===false?"Não":"—";
const srcTxt=f=>f.src?`Conferido em <a href="${esc(f.src)}" target="_blank" rel="noopener noreferrer">${esc(new URL(f.src).hostname.replace(/^www\./,""))} ↗</a>.`:f.ac?"⚠ Câmera recente: dados ainda a conferir.":"Especificação do fabricante no lançamento.";

/* ---------- bloco da ficha da câmera ---------- */
window.fichaHtml=function(c){const f=FT[c.id];if(!f)return"";const nv=novaBR(f);
 return`<section class="ftb" aria-label="Ficha técnica"><h3>Ficha técnica</h3><dl class="ftg">`+
 `<dt>Resolução</dt><dd>${n1(f.mp,1)} MP · ${esc(c.fm)}</dd>`+
 `<dt>Foco automático</dt><dd>${esc(f.af)}</dd>`+
 `<dt>ISO nativo</dt><dd>${esc(f.iso)}</dd>`+
 `<dt>Vídeo</dt><dd>${esc(f.vid)}</dd>`+
 `<dt>Estabilização no corpo</dt><dd>${ibisTxt(f)}</dd>`+
 `<dt>Rajada</dt><dd>${fpsTxt(f)}</dd>`+
 `<dt>Peso</dt><dd>${n1(f.g)} g (com bateria)</dd>`+
 `<dt>Vedação</dt><dd>${vedTxt(f)}</dd>`+
 `<dt>Lançamento</dt><dd>US$ ${n1(f.msrp)} (corpo, EUA)</dd>`+
 (nv?`<dt>Nova no Brasil</dt><dd>≈ R$ ${n1(nv)} <span class="vb es" title="Estimativa: preço de lançamento × câmbio × ${String(IMPN).replace(".",",")}">≈ estimado</span></dd>`:"")+
 `</dl><p class="sub">${srcTxt(f)}</p></section>`};

/* ---------- barra de comparação ---------- */
window.bar=function(){const b=$("#bar");b.classList.toggle("on",cmp.length>0);
 b.innerHTML=`<b>Comparar</b>${cmp.map(i=>`<span class="cp">${esc(B[i].n)}<button data-cmp="${i}" aria-label="Remover ${esc(B[i].n)}">×</button></span>`).join("")}<button class="btn p" id="go" ${cmp.length<2?"disabled":""}>Ver ${cmp.length}/${CMPMAX}</button>`};
window.tog=function(id){const i=cmp.indexOf(id);
 if(i>=0)cmp.splice(i,1);else if(cmp.length<CMPMAX)cmp.push(id);else{toast("A comparação aceita até "+CMPMAX+" câmeras. Remova uma antes.");return}
 bar();if(sel)info();
 if(!$("#modal").hidden&&$("#mc .cmpt")){if(cmp.length>=2)table(true);else $("#modal").hidden=true}};

/* ---------- tabela de comparação ---------- */
let SODIF=false;
/* cada linha: [rótulo, texto(c), número(c) para achar o melhor, "max"|"min"] ou {g:"grupo"} */
const ROWS=()=>[
 {g:"Geral"},
 ["Marca",c=>esc(c.b)],["Ano",c=>c.y],["Tipo",c=>esc(c.t)],["Nível",c=>esc(TN[c.tr])],
 ["Encaixe",c=>esc(c.mts.join(" + "))+(c.fixed?" (não removível)":"")],["Objetiva",c=>esc(c.lens||"—")],
 {g:"Ficha técnica"},
 ["Resolução",c=>FT[c.id]?n1(FT[c.id].mp,1)+" MP":"—",c=>FT[c.id]&&FT[c.id].mp,"max"],
 ["Sensor",c=>esc(c.fm),c=>FMR[c.fm],"max"],
 ["Foco automático",c=>FT[c.id]?esc(FT[c.id].af):"—"],
 ["ISO nativo",c=>FT[c.id]?esc(FT[c.id].iso):"—",c=>FT[c.id]&&isoMax(FT[c.id]),"max"],
 ["Vídeo",c=>FT[c.id]?esc(FT[c.id].vid):"—",c=>FT[c.id]&&vidRank(FT[c.id]),"max"],
 ["Estabilização no corpo",c=>FT[c.id]?ibisTxt(FT[c.id]):"—",c=>FT[c.id]&&FT[c.id].ibis,"max"],
 ["Rajada",c=>FT[c.id]?fpsTxt(FT[c.id]):esc(c.f),c=>FT[c.id]&&fpsMax(FT[c.id]),"max"],
 ["Peso",c=>FT[c.id]?n1(FT[c.id].g)+" g":"—",c=>FT[c.id]&&FT[c.id].g,"min"],
 ["Vedação",c=>FT[c.id]?vedTxt(FT[c.id]):"—"],
 ["Sensor / filme (texto)",c=>esc(c.s)],
 {g:"Preço"},
 ["Lançamento (EUA)",c=>FT[c.id]?"US$ "+n1(FT[c.id].msrp):"—",c=>FT[c.id]&&FT[c.id].msrp,"min"],
 ["Nova no Brasil ≈",c=>{const v=novaBR(FT[c.id]);return v?"≈ R$ "+n1(v):"—"},c=>novaBR(FT[c.id]),"min"],
 ["Usada · Brasil",c=>ptxt(c,"br"),c=>pbrl(c,"br"),"min"],
 ["Usada · Japão",c=>ptxt(c,"jp"),c=>pbrl(c,"jp"),"min"],
 ["Usada · EUA",c=>ptxt(c,"us"),c=>pbrl(c,"us"),"min"],
];
window.table=function(keep){const m=cmp.map(i=>B[i]).filter(Boolean);if(m.length<1)return;
 const sc=keep&&$("#mc .cmpw")?$("#mc .cmpw").scrollLeft:0;
 let body="",grp="",nd=0;
 ROWS().forEach(r=>{if(r.g){grp=`<tr class="cg"><th scope="rowgroup" colspan="${m.length+1}">${r.g}</th></tr>`;return}
  const tx=m.map(c=>String(r[1](c))),dif=new Set(tx).size>1;if(dif)nd++;
  if(SODIF&&!dif)return;
  let best=null;if(r[2]&&dif){const v=m.map(c=>{const x=r[2](c);return typeof x=="number"&&isFinite(x)&&x>0?x:null}),ok=v.filter(x=>x!=null);
   if(ok.length>=2&&new Set(ok).size>1){const b=r[3]=="min"?Math.min(...ok):Math.max(...ok);best=v.map(x=>x===b)}}
  if(grp){body+=grp;grp=""}
  body+=`<tr class="${dif?"df":""}"><th scope="row">${r[0]}</th>${tx.map((t,i)=>`<td${best&&best[i]?' class="bst"':""}>${t}${best&&best[i]?'<span class="ft-sr"> (melhor)</span>':""}</td>`).join("")}</tr>`});
 const hd=m.map(c=>`<th scope="col"><span class="nb">${esc(c.b)} · ${c.y}</span><span class="cmpn">${esc(c.n)}</span><button class="ib cpx" data-cmp="${c.id}" aria-label="Tirar ${esc(c.n)} da comparação" title="Tirar da comparação">×</button></th>`).join("");
 const semF=m.filter(c=>!FT[c.id]).length;
 $("#mc").innerHTML=`<div class="mh"><b>Comparação · ${m.length} câmeras</b><button class="btn" data-x>Fechar</button></div>
<div class="cmpo"><label class="cmpd"><input type="checkbox" id="cmp-dif"${SODIF?" checked":""}> Mostrar só o que muda (${nd} ${nd==1?"linha":"linhas"})</label><button class="btn" type="button" id="cmp-lk">Copiar link da comparação</button></div>
<div class="cmpw" tabindex="0" role="region" aria-label="Tabela de comparação, role para o lado"><table class="cmpt"><thead><tr><th scope="col"><span class="ft-sr">Item</span></th>${hd}</tr></thead><tbody>${body}</tbody></table></div>
<p class="sub"><span class="cmpk df">Faixa colorida</span> = linhas em que as câmeras diferem. <span class="cmpk bst">Destaque verde</span> = melhor valor da linha (mais resolução, ISO, vídeo, estabilização e rajada; menos peso e preço). ${semF?`${semF==1?"Uma câmera ainda não tem":semF+" câmeras ainda não têm"} ficha técnica completa (modelos antigos ou de filme). `:""}Nova no Brasil = preço de lançamento nos EUA × câmbio × ${String(IMPN).replace(".",",")} (estimativa de impostos e margem; promoções e a idade do modelo mudam muito esse valor). Usadas: ✓ = visto em anúncio ou loja; ≈ = estimado. <button class="lk" data-px type="button">Como calculamos</button></p>`;
 $("#modal").hidden=false;if(sc)$("#mc .cmpw").scrollLeft=sc};

document.addEventListener("change",e=>{if(e.target.id=="cmp-dif"){SODIF=e.target.checked;table(true);const x=$("#cmp-dif");if(x)x.focus()}});
document.addEventListener("click",e=>{if(e.target.id!="cmp-lk")return;
 const u=location.href.split("#")[0]+"#c="+cmp.join(",");
 const done=()=>toast("Link da comparação copiado");
 try{navigator.clipboard.writeText(u).then(done,()=>prompt("Copie o link:",u))}catch(x){prompt("Copie o link:",u)}});

/* ---------- link direto #c=id1,id2 ---------- */
(function(){const q=new URLSearchParams(location.hash.slice(1));if(!q.has("c"))return;
 const ids=[...new Set(String(q.get("c")).split(","))].filter(i=>B[i]).slice(0,CMPMAX);if(!ids.length)return;
 $("#hero").classList.add("gone");
 Promise.resolve().then(()=>{$("#open").click();cmp.length=0;ids.forEach(i=>cmp.push(i));bar();if(cmp.length>=2)table()})})();
bar();
})();
/* ===== Busca guiada em 3 passos (orçamento, uso, marca) no topo da aba Busca ideal =====
   - Preenche o mesmo estado Q da Busca ideal (08-busca.js) e mostra as sugestões logo abaixo.
   - Modo "nova": usa o preço de nova estimado da ficha técnica (16-ficha.js) e só considera câmeras com ficha.
   - Com ficha técnica, a nota usa números de verdade: vídeo (resolução máxima), rajada, peso e resolução. */
(function(){
const FT=window.FICHA||{};
Q.novo=false;
const GB=[[3000,"Até R$ 3 mil"],[6000,"Até R$ 6 mil"],[12000,"Até R$ 12 mil"],[25000,"Até R$ 25 mil"],[1e9,"Sem limite"]];
const GM=["Canon","Nikon","Sony","Fujifilm","Panasonic","Olympus","Leica","Pentax","Hasselblad"].filter(b=>BR[b]);
const G={bud:6000,novo:true,use:new Set(["viagem"]),marcas:new Set(),open:true};
const chips=(k,list,on)=>list.map(([v,t])=>`<button class="qc" type="button" data-gd="${k}" data-v="${esc(String(v))}" aria-pressed="${on(v)}">${esc(t)}</button>`).join("");
function gdHtml(){return`<section class="gd" aria-labelledby="gd-h"><div class="gd-hd"><h3 id="gd-h">Busca guiada em 3 passos</h3><button class="btn" type="button" id="gd-tg" aria-expanded="${G.open}" aria-controls="gd-cp">${G.open?"Esconder":"Mostrar"}</button></div>
<div id="gd-cp"${G.open?"":" hidden"}><ol class="gd-st">
<li><b>Quanto quer gastar?</b><div class="grp" role="group" aria-label="Nova ou usada">${chips("novo",[["1","Câmera nova"],["0","Câmera usada"]],v=>String(+G.novo)==v)}</div><div class="grp" role="group" aria-label="Orçamento">${chips("bud",GB,v=>G.bud==v)}</div></li>
<li><b>Para que vai usar?</b> <span class="sub">Pode marcar mais de um.</span><div class="grp" role="group" aria-label="Uso">${chips("use",QUSE.map(u=>[u[0],u[1]]),v=>G.use.has(v))}</div></li>
<li><b>Tem marca preferida?</b> <span class="sub">Nenhuma marcada = todas.</span><div class="grp" role="group" aria-label="Marcas">${chips("marca",GM.map(b=>[b,b]),v=>G.marcas.has(v))}</div></li>
</ol><div class="tch"><button class="btn p" type="button" id="gd-go">Ver sugestões</button><span class="sub" id="gd-st" role="status"></span></div>
<p class="sub">${G.novo?"Câmera nova: preço estimado a partir do preço de lançamento (só modelos com ficha técnica, quase todos de 2014 em diante). Promoções e modelos antigos costumam sair mais baratos.":"Câmera usada: preço de usado no Brasil, visto em anúncios ou estimado."} Os filtros detalhados abaixo continuam valendo.</p></div></section>`}
function gdPaint(){const s=$("#gd");if(s)s.innerHTML=gdHtml()}
function gdApply(){Object.assign(Q,{mk:"br",novo:G.novo,bud:G.bud>=1e8?(G.novo?1e7:1e9):G.bud,wm:false,w:{}});
 Q.use=new Set(G.use);Q.marcas=new Set(G.marcas);Q.tipo.clear();if(G.novo){Q.tipo.add("dig")}
 qFill();buyRes();const n=$("#q-n");$("#gd-st").textContent=n?n.textContent:"";
 const t=$("#q-t");if(t){t.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});t.setAttribute("tabindex","-1");t.focus({preventScroll:true})}}

/* preço: nova (estimado pela ficha) ou o de sempre */
const qp0=qPrice;
window.qPrice=function(c){if(!Q.novo)return qp0(c);const v=window.ftNovaBR?ftNovaBR(c):null;if(!v)return null;
 return{r:{lo:v*.9,hi:v*1.1,conf:"e",nova:1},lo:v*.9,hi:v*1.1,mid:v,f:1}};
/* nota: usa a ficha técnica quando existe */
const qs0=qSub;
window.qSub=function(c,p){const s=qs0(c,p),f=FT[c.id];
 if(!f){if(s.video>0)s.video=Math.min(s.video,c.y>=2016?.6:c.y>=2012?.4:.25);return s}   /* sem ficha: sem 4K comprovado */
 const k=String(f.vid||"").match(/(\d+(?:,\d+)?)K/g),vr=k?Math.max(...k.map(x=>+x.replace("K","").replace(",","."))):/Full HD/.test(f.vid)?2:0;
 s.video=Math.min(1,vr/6+(/RAW|ProRes/.test(f.vid)?.1:0));
 const fp=parseFloat(String(f.fps).replace(",","."));if(fp>0)s.vel=Math.min(1,.25+fp/30);
 if(f.g>0)s.port=Math.max(.05,Math.min(1,1-(f.g-250)/1100));
 if(f.mp>0)s.img=Math.min(1,s.img*.85+Math.min(.15,f.mp/400)+(f.ibis>0?.03:0));
 return s};
const qr0=qReset;window.qReset=function(){Q.novo=false;G.novo=false;gdPaint();qr0()};
/* nos cartões de resultado, troca o preço de usado pelo de nova quando o modo é "nova" */
const br0=buyRes;
window.buyRes=function(){br0();if(!Q.novo)return;
 document.querySelectorAll("#q-res .rc").forEach(a=>{const id=(a.querySelector("[data-rph]")||{}).dataset;const c=id&&B[id.rph],pr=a.querySelector(".pr1");if(!c)return;
  const v=window.ftNovaBR&&ftNovaBR(c);const h=v?`<b>Nova no Brasil:</b> ≈ R$ ${Math.round(v).toLocaleString("pt-BR")} <span class="vb es" title="Preço de lançamento nos EUA × câmbio × 1,45">≈ estimado</span>`:"";
  if(pr)pr.innerHTML=h;else if(h){const d=document.createElement("div");d.className="pr1";d.innerHTML=h;a.querySelector("h3").nextElementSibling.after(d)}})};
const bf0=buyForm;
window.buyForm=function(){bf0();const g=$("#buy .gw");if(!g||$("#gd"))return;const s=document.createElement("div");s.id="gd";g.querySelector(".sub").after(s);gdPaint()};

document.addEventListener("click",e=>{const t=e.target;if(!t.closest||!t.closest("#gd"))return;
 if(t.id=="gd-tg"){G.open=!G.open;gdPaint();$("#gd-tg").focus();return}
 if(t.id=="gd-go"){gdApply();return}
 const b=t.closest("[data-gd]");if(!b)return;const k=b.dataset.gd,v=b.dataset.v;
 if(k=="bud")G.bud=+v;else if(k=="novo")G.novo=v=="1";else if(k=="use"){G.use.has(v)?G.use.delete(v):G.use.add(v)}else if(k=="marca"){G.marcas.has(v)?G.marcas.delete(v):G.marcas.add(v)}
 gdPaint();const x=$(`#gd [data-gd="${k}"][data-v="${CSS.escape(v)}"]`);if(x)x.focus()});
})();
/* ===== App instalável (PWA): registra o service worker (sw.js) e oferece "Instalar app" =====
   Só roda no site publicado (https, fora de iframe). No arquivo local ou dentro do Artifact não faz nada. */
(function(){
let topo=true;try{topo=window.top===window}catch(e){topo=false}
if(!("serviceWorker" in navigator)||location.protocol!="https:"||!topo)return;
addEventListener("load",()=>{navigator.serviceWorker.register((window.RAIZ||"")+"sw.js").catch(()=>{})});
let ev=null;
addEventListener("beforeinstallprompt",e=>{e.preventDefault();ev=e;
 let visto=false;try{visto=sessionStorage.getItem("evcam_inst")=="1";sessionStorage.setItem("evcam_inst","1")}catch(x){}
 if(!visto)setTimeout(()=>toast("Quer usar como app no celular ou no computador?",["Instalar",()=>{if(ev){ev.prompt();ev=null}}]),4000)});
addEventListener("appinstalled",()=>{ev=null;toast("App instalado. Ele abre direto da tela inicial, mesmo sem internet.")});
})();
/* ===== Fotografar sob demanda =====
   O minigame Fotografar (three.js + cenas + jogo, ~850 KB) fica num arquivo à parte (assets/fotografar.js), que só é baixado
   quando a pessoa abre a aba Fotografar ou toca em "Fotografar com esta". Assim o resto do site abre mais rápido.
   window.FOTOGRAFAR_SRC é definido pelo construir.py; se o jogo já veio junto (window.JG), não faz nada. */
(function(){
"use strict";
const SRC=window.FOTOGRAFAR_SRC;if(!SRC||window.JG)return;
let est=0,fila=[];   /* 0 = não baixado, 1 = baixando, 2 = pronto */
function carregar(fn){
 if(est===2){if(fn)fn();return}
 fila.push(fn);if(est===1)return;est=1;
 const s=document.createElement("script");s.src=SRC;s.async=true;
 s.onload=()=>{est=2;fila.splice(0).forEach(f=>{try{if(f)f()}catch(e){console.error(e)}})};
 s.onerror=()=>{est=0;fila=[];s.remove();const j=document.querySelector("#jogo");if(j)j.innerHTML='<p class="sub" style="padding:24px">Não deu para abrir o Fotografar. Confira a internet e tente de novo.</p>'};
 document.head.appendChild(s)}
window.carregarFotografar=carregar;
const _th=window.tabHook;window.tabHook=function(k){if(_th)_th.apply(this,arguments);
 if(k!=="jogo"||est===2)return;
 const j=document.querySelector("#jogo");if(j&&!j.children.length)j.innerHTML='<p class="sub" style="padding:24px" role="status">Abrindo o Fotografar…</p>';
 carregar(()=>{if(window.__ct==="jogo")window.tabHook("jogo")})};
/* botão na ficha da câmera (o jogo põe o mesmo botão quando carrega; ele confere se já existe) */
{const _i=window.info;window.info=function(){const r=_i.apply(this,arguments);try{const b=document.querySelector("#info [data-my]");if(est!==2&&b&&sel&&!document.querySelector("#info [data-jg]"))b.insertAdjacentHTML("afterend",' <button class="btn" type="button" data-jg="'+sel+'">Fotografar com esta</button>')}catch(e){}return r}}
document.addEventListener("click",e=>{if(est===2)return;const b=e.target.closest("[data-jg]");if(!b||!B[b.dataset.jg])return;
 const id=b.dataset.jg;window.tab("jogo");
 carregar(()=>{const t=document.createElement("button");t.type="button";t.hidden=true;t.dataset.jg=id;document.body.appendChild(t);t.click();t.remove()})});
})();
/* ===== Link da ficha do mapa para a página própria da câmera (cameras/<nome>/, gerada por ferramentas/paginas_cameras.py) ===== */
(function(){
const E=DADOS.enderecos||{},R=window.RAIZ==null?"https://victorpn1.github.io/Evolu-o-das-cameras/":window.RAIZ;   /* no arquivo único não há pastas: usa o site publicado */
const base=new URL(R,location.href).href,fim=location.protocol=="file:"&&window.RAIZ!=null?"index.html":"";
window.pagCamera=id=>E[id]?base+"cameras/"+E[id]+"/"+fim:null;
const _i=window.info;
window.info=function(){const r=_i.apply(this,arguments),u=sel&&pagCamera(sel),b=document.querySelector("#info [data-my]");
 if(u&&b&&!document.querySelector("#info .pgc")){const a=document.createElement("a");a.className="btn pgc";a.href=u;a.textContent="Abrir página";a.title="Página própria desta câmera, boa para compartilhar";b.after(" ",a);
  const s=document.createElement("a");s.className="btn pgc";s.href=base+"sugerir/"+fim+"#corrigir="+encodeURIComponent(sel);s.textContent="Sugerir correção";a.after(" ",s)}
 return r};
})();
/* ===== Versão de celular (telas de até 600 px) =====
   O endereço, os dados e os módulos são os mesmos do computador; aqui o celular ganha outra montagem:
   lista em linhas compactas, ficha e filtros em folhas que sobem de baixo, busca na tela inicial e "Mais" em blocos.
   No computador nada disto age: tudo confere MOB.matches. Estilos: src/css/zz-celular.css. */
(function(){
"use strict";
const MOB=matchMedia("(max-width:600px)"),mob=()=>MOB.matches;
const qa=(s,r)=>[...(r||document).querySelectorAll(s)],ic=(k,c)=>window.__icon(k,c);
const app=$("#app"),aside=$("#app aside"),info0=$("#info"),wrap=$("#app .wrap"),md=$("#modal"),fg=$("#fg");

/* ---------- botão "voltar" do aparelho fecha a folha de cima em vez de sair da página ---------- */
const pilha=[];let voltando=0;
function camada(nome,fecha){if(!mob()||pilha.some(c=>c.nome===nome))return;try{history.pushState(null,"","#"+enc())}catch(e){return}   /* sem histórico (prévia fechada): nada a desfazer depois */
 pilha.push({nome,fecha})}
function saiu(nome){const i=pilha.findIndex(c=>c.nome===nome);if(i<0)return;const topo=i===pilha.length-1;pilha.splice(i,1);if(topo){voltando++;history.back()}}
addEventListener("popstate",e=>{
 if(voltando){voltando--;saveUrl();e.stopImmediatePropagation();return}
 const c=pilha.pop();if(c){c.fecha();saveUrl();e.stopImmediatePropagation()}},true);

/* ---------- fundo escuro atrás das folhas ---------- */
const veu=document.createElement("div");veu.id="veu";veu.hidden=true;app.append(veu);
const lentesAbertas=()=>{const c=$("#ln-cat");return !!c&&c.classList.contains("fo")};
const fechaFg=()=>{if(!fg.classList.contains("hide"))$("#ft").click()};
const fechaLt=()=>{if(LT.open)$("#lt-fb").click()};
const fechaLn=()=>{if(lentesAbertas()){const b=$("[data-ln-fclose]");if(b)b.click()}};
const fechaFicha=()=>{if(sel)desel()};
veu.addEventListener("click",()=>{fechaFg();fechaLt();fechaLn();if(window.__ct!=="tree")fechaFicha()});
function sinc(){
 if(!mob()){veu.hidden=true;return}
 const f={fg:!fg.classList.contains("hide")&&window.__ct==="tree",lt:LT.open&&window.__ct==="lst",ln:lentesAbertas()&&window.__ct==="lens",ficha:!!info0.querySelector(".fade")};
 [["fg",fechaFg],["lt",fechaLt],["ln",fechaLn],["ficha",fechaFicha]].forEach(([n,fn])=>f[n]?camada(n,fn):saiu(n));
 veu.hidden=!(f.fg||f.lt||f.ln||(f.ficha&&window.__ct!=="tree"))}
document.addEventListener("click",()=>setTimeout(sinc,0));
document.addEventListener("keydown",()=>setTimeout(sinc,0));

/* ---------- ficha da câmera: folha que abre por cima da aba em que a pessoa está ---------- */
const alca=document.createElement("button");alca.type="button";alca.className="alca";alca.setAttribute("aria-label","Aumentar ou diminuir a ficha");
aside.prepend(alca);
let y0=null,dy=0;
const cheia=v=>{aside.classList.toggle("cheia",v)};
alca.addEventListener("pointerdown",e=>{y0=e.clientY;dy=0;alca.setPointerCapture(e.pointerId);aside.classList.add("puxa")});
alca.addEventListener("pointermove",e=>{if(y0==null)return;dy=e.clientY-y0;aside.style.setProperty("--dy",Math.max(0,dy)+"px")});
const solta=()=>{if(y0==null)return;y0=null;aside.classList.remove("puxa");aside.style.removeProperty("--dy");
 if(dy<-30)cheia(true);else if(dy>50){if(aside.classList.contains("cheia")&&window.__ct==="tree")cheia(false);else fechaFicha()}};
alca.addEventListener("pointerup",solta);alca.addEventListener("pointercancel",()=>{dy=0;solta()});
alca.addEventListener("click",()=>{if(Math.abs(dy)<6&&window.__ct==="tree")cheia(!aside.classList.contains("cheia"));dy=0});
let ultima=null;
new MutationObserver(()=>{const f=info0.querySelector(".fade");if(!f)ultima=null;
 else if(sel!==ultima){ultima=sel;if(mob()){aside.scrollTop=0;if(window.__ct==="tree")cheia(false)}}
 if(f&&mob()&&window.__ct!=="tree"&&!f.querySelector("[data-vm]")){const b=document.createElement("button");b.type="button";b.className="btn vm";b.dataset.vm=sel;b.textContent="Ver no mapa";const r=f.querySelector("[data-my]");r?r.after(" ",b):f.append(b)}
 sinc()}).observe(info0,{childList:true});
const _go=window.goCam;
window.goCam=function(id){if(!mob()||window.__ct==="tree"||!B[id])return _go(id);sel=id;upd();info()};
document.addEventListener("click",e=>{const b=e.target.closest("[data-vm]");if(b)_go(b.dataset.vm)});
/* no mapa, a câmera escolhida fica no espaço livre acima da folha */
const _ce=window.center;
window.center=function(id,f){const c=B[id],t=$("#tree");if(!mob()||!sel||!c||c.cy==null)return _ce(id,f);
 const livre=Math.max(120,aside.getBoundingClientRect().height?innerHeight*.5-t.getBoundingClientRect().top:t.clientHeight);
 t.scrollTo({left:(c.x+NW/2)*Z-t.clientWidth/2,top:26+(c.cy+NH/2)*Z-livre/2,behavior:"smooth"})};
/* lentes: "Preços de" mora dentro da folha de filtros no celular e na barra no computador */
function precoLn(){const m=$("#ln-mk"),l=m&&m.closest("label");if(!l)return;mob()?$("#ln-fp").prepend(l):$("#ln-ftog").before(l)}
/* trocar de aba fecha o que estiver aberto, sem mexer no histórico que a própria aba escreve */
const _tab=window.tab;let abrindo=true;setTimeout(()=>{abrindo=false},400);   /* link direto com ficha (#s=…) mantém a ficha aberta */
window.tab=function(k){
 if(mob()&&k!==window.__ct){pilha.length=0;fg.classList.add("hide");LT.open=false;const c=$("#ln-cat");if(c)c.classList.remove("fo");if(sel&&!abrindo)ds()}
 const r=_tab.apply(this,arguments);if(k==="lens")precoLn();sinc();return r};
/* a comparação também fecha com o "voltar" */
new MutationObserver(()=>{if(!md.hidden&&md.querySelector(".cmpt"))camada("cmp",()=>{md.hidden=true});else if(md.hidden)saiu("cmp")}).observe(md,{attributes:true,attributeFilter:["hidden"]});

/* ---------- filtros em folha: título em cima, "Ver N câmeras" embaixo ---------- */
function folha(el,limpar,fechar){if(el.querySelector(".fo-t"))return;
 const t=document.createElement("div");t.className="fo-t";t.innerHTML='<b>Filtros</b><button type="button" class="x" aria-label="Fechar filtros">'+ic("x")+'</button>';
 const r=document.createElement("div");r.className="fo-r";r.innerHTML='<button type="button" class="btn">Limpar</button><button type="button" class="btn p"></button>';
 t.lastChild.onclick=fechar;r.firstChild.onclick=limpar;r.lastChild.onclick=fechar;el.prepend(t);el.append(r)}
const ver=(el,n)=>{const b=el&&el.querySelector(".fo-r .p");if(b)b.textContent=n?"Ver "+n+(n===1?" câmera":" câmeras"):"Nenhuma câmera"};
folha(fg,()=>$("#clr").click(),fechaFg);
const _upd=window.upd;window.upd=function(){const r=_upd.apply(this,arguments);ver(fg,C.filter(ok).length);return r};

/* ---------- lista: uma linha por câmera; o toque abre a ficha ali mesmo ---------- */
const CATC=CAT.map(c=>c[0].replace(/ \(.*\)/,""));
const _lrow=window.lrow;
window.lrow=function(c){if(!mob())return _lrow(c);
 const r=pm(c,LT.mk),on=cmp.includes(c.id);
 return '<tr class="cr" style="--b:'+BR[c.b]+'"><th scope="row"><button class="lk nm" data-tg="'+c.id+'" aria-haspopup="dialog"><b>'+esc(c.n)+'</b><span class="cr-s">'+esc(c.b)+' · '+c.y+' · '+esc(CATC[c.l])+'</span><span class="cr-p">'+(r?prange(c,LT.mk)+(r.conf==="v"?" <i>visto</i>":""):"Sem preço")+' <span class="rr-tx" style="--c:'+RRC[c.rr]+'">'+esc(RRN[c.rr])+'</span></span></button></th><td class="ac2"><button class="ib'+(on?" on":"")+'" data-lc="'+c.id+'" aria-pressed="'+on+'" aria-label="'+(on?"Remover ":"Adicionar ")+esc(c.n)+(on?" da":" à")+' comparação">⇄</button>'+wishBtn(c.id,"ib")+'</td></tr>'};
const _ltR=window.ltR;window.ltR=function(){const r=_ltR.apply(this,arguments);if(mob())ver($("#lt-fp"),lrows().length);return r};
const _ltCtl=window.ltCtl;
window.ltCtl=function(){const r=_ltCtl.apply(this,arguments);if(!mob())return r;
 const fp=$("#lt-fp"),op=document.createElement("div");op.className="fo-op";
 op.append($("#lt-g").closest("label"),$("#lt-m").closest("label"));fp.prepend(op);
 const x=$("#lt-xl");if(x)fp.append(x);
 const lx=fp.querySelector(":scope>div>[data-ltclr]");if(lx)lx.parentNode.remove();
 folha(fp,()=>ltClear(),fechaLt);
 const lg=$("#lst .lgd");if(lg){const d=document.createElement("details");d.className="lgx";d.innerHTML="<summary>O que quer dizer “visto”</summary><p class=\"sub\">Preço visto em anúncio ou loja. Os demais são calculados a partir do preço de referência.</p>";lg.replaceWith(d)}
 ver(fp,lrows().length);return r};

/* ---------- tela inicial: busca direto no alto ---------- */
{const f=document.createElement("form");f.className="hr-bus hr-in";f.setAttribute("role","search");f.style.setProperty("--i",5);
 f.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" enterkeyhint="search" autocomplete="off" aria-label="Buscar câmera" placeholder="Ex.: AE-1, Nikon FM"><button type="submit">Buscar</button>';
 $("#hero .hr-lead").after(f);
 const cp=$("#hero .hr-cap");if(cp&&mob())cp.textContent="Uma câmera de cada geração. Toque para ver no mapa.";
 f.onsubmit=e=>{e.preventDefault();const i=f.querySelector("input");LT.q=i.value.trim();i.blur();$("#open").click();window.tab("lst")}}

/* ---------- "Mais": blocos com ícone, com Início, Todas as câmeras e Créditos ---------- */
{const m=$("#more"),casa='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg>';
 $("#home").insertAdjacentHTML("beforeend",casa.replace('"ic"','"ic casa"'));
 new MutationObserver(()=>{if(!mob()||m.hidden||m.querySelector("[data-ini]"))return;
  const b=document.createElement("button");b.type="button";b.dataset.ini="";b.innerHTML=casa+"<span>Início</span>";b.onclick=()=>{$("#more-b").click();$("#home").click()};m.prepend(b);
  const cr=$('#hero a[href$="creditos/"]');if(cr){const a=document.createElement("a");a.href=cr.href;a.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">'+cr.querySelector("svg").innerHTML+"</svg><span>Créditos</span>";m.append(a)}
 }).observe(m,{childList:true,attributes:true,attributeFilter:["hidden"]})}

/* as páginas das câmeras mandam para o mapa com #mapa, sem passar pela tela inicial */
if(location.hash==="#mapa"){$("#hero").classList.add("gone");Promise.resolve().then(()=>$("#open").click())}

/* ---------- girar o aparelho ou mudar a janela troca de versão na hora ---------- */
function troca(){pilha.length=0;mob()?app.append(aside):wrap.append(aside);
 if(LT.open)LT.open=false;if($("#lst .lw"))window.ltCtl();precoLn();sinc()}
if(mob())app.append(aside);
MOB.addEventListener("change",troca);
upd&&ver(fg,C.length);
})();
/* ===== Aviso do jogo em aparelhos de toque =====
   O Kamera Mori pede teclado e mouse. Em celular e tablet, tocar num link do jogo abre este aviso, com a opção de seguir mesmo assim.
   Quem segue não vê o aviso de novo na mesma visita. Vale também nas páginas fora das abas: paginas_cameras.py junta este arquivo ao camera.js. */
(function(){
"use strict";
const TOQUE=matchMedia("(hover:none) and (pointer:coarse)"),CH="evcam_jogo_ok";
let ja=false;try{ja=sessionStorage.getItem(CH)==="1"}catch(e){}
let d=null;
function monta(){
 const st=document.createElement("style");
 st.textContent='#avj{width:min(400px,calc(100vw - 32px));margin:auto;padding:24px 20px 20px;border:1px solid var(--bd);border-radius:20px;background:var(--cd);color:var(--fg);font:400 16px/1.5 var(--fb);box-shadow:0 18px 60px rgba(10,8,6,.4)}#avj::backdrop{background:rgba(10,8,6,.6)}#avj h2{margin:0 0 8px;font:600 23px/1.2 var(--fd);color:var(--fg)}#avj p{margin:0 0 20px;color:var(--fg)}#avj div{display:grid;gap:10px}#avj :is(button,a){display:flex;align-items:center;justify-content:center;min-height:50px;padding:8px 16px;border:1px solid var(--bd);border-radius:12px;background:var(--bg);color:var(--fg);font:600 16px/1.2 var(--fb);text-decoration:none;cursor:pointer}#avj button{background:var(--acb);border-color:var(--acb);color:#fff}';
 document.head.append(st);
 d=document.createElement("dialog");d.id="avj";d.setAttribute("aria-labelledby","avj-t");d.setAttribute("aria-describedby","avj-p");
 d.innerHTML='<h2 id="avj-t">O jogo é para computador</h2><p id="avj-p">O Kamera Mori precisa de teclado e mouse e não funciona no celular. Você pode seguir e ver a página mesmo assim.</p><div><button type="button">Ficar no site</button><a>Seguir mesmo assim</a></div>';
 d.querySelector("button").onclick=()=>d.close();
 d.querySelector("a").addEventListener("click",()=>{ja=true;try{sessionStorage.setItem(CH,"1")}catch(e){}d.close()});
 d.addEventListener("click",e=>{if(e.target===d)d.close()});
 document.body.append(d)}
document.addEventListener("click",e=>{
 if(ja||!TOQUE.matches||e.defaultPrevented)return;
 const a=e.target.closest&&e.target.closest("a[href]");
 if(!a||a.closest("#avj")||!/\/(kamera-mori|jogo)\/(index\.html)?$/.test(a.pathname)||!window.HTMLDialogElement)return;
 e.preventDefault();e.stopPropagation();if(!d)monta();d.querySelector("a").href=a.href;d.showModal()},true);
})();
