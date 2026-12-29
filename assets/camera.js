(function(){
const norm=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(),$=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const qn=c=>c.b=="URSS"?c.n:(c.n.toLowerCase().startsWith(c.b.toLowerCase())?c.n:c.b+" "+c.n);
const PH={};
const SW=new Set("canon nikon sony leica pentax hasselblad mamiya fujifilm fuji olympus minolta panasonic kodak polaroid konica yashica ricoh sigma contax rollei rolleiflex bronica ihagee argus zeiss ikon camera cameras digital slr film series lumix cybershot cyber shot powershot the".split(" "));
const toks=s=>norm(s).replace(/α/g,"alpha").replace(/[^a-z0-9]+/g," ").trim().split(" ").filter(t=>t&&!SW.has(t));
function samePage(title,c){const a=toks(c.n).join(" "),b=toks(title.replace(/\(.*?\)/g,"")).join(" ");return a&&a==b}
const B=window.CAM?{[CAM.id]:CAM}:{};let sel=window.CAM?CAM.id:null;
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

/* ===== Página de uma câmera (cameras/<nome>/) e índice (cameras/): foto, desejos, coleção, compartilhar e busca =====
   Usa as mesmas chaves do site no navegador: evcam_wish (10-desejos.js) e evcam_my (01-base1.js), então o que a pessoa
   marca aqui aparece nas abas Desejos e Minha coleção. O construir.py junta este arquivo com o 09-fotos.js. */
let tt;function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("on"),3200)}
const ler=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}};
const gravar=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){toast("Este navegador não deixa salvar");return false}};

/* desejos e coleção: relê o que está salvo a cada clique, para não apagar o que outra aba do site gravou */
const lerDes=()=>{const j=ler("evcam_wish"),o=j&&typeof j=="object"&&!Array.isArray(j)?j:{v:1,mk:"br",s:"add"};o.items=Array.isArray(o.items)?o.items:[];return o};
const lerCol=()=>{const j=ler("evcam_my");return Array.isArray(j)?j:Object.keys({...(ler("evcam_col")||{}).items,...ler("evcam_colph")})};   /* a mesma regra do 01-base1.js: começa vazia */
const idD=x=>x&&typeof x=="object"?x.id:x;
const bd=$("[data-de]"),bm=$("[data-mi]"),bs=$("[data-sh]");
function pintar(){if(!sel)return;const d=lerDes().items.some(x=>idD(x)==sel),m=lerCol().includes(sel);
 bd.setAttribute("aria-pressed",d);bd.textContent=d?"Na lista de desejos":"Quero comprar";
 bm.setAttribute("aria-pressed",m);bm.textContent=m?"Na minha coleção":"Tenho esta câmera"}
if(sel){[bd,bm,bs].forEach(b=>b.hidden=false);pintar();
 bd.onclick=()=>{const o=lerDes(),tem=o.items.some(x=>idD(x)==sel);
  if(!tem&&o.items.length>=300){toast("A lista de desejos chegou ao limite de 300 câmeras");return}
  o.items=tem?o.items.filter(x=>idD(x)!=sel):[{id:sel,p:0,n:""},...o.items];
  if(gravar("evcam_wish",o))toast(tem?"Tirada da lista de desejos":"Salva na lista de desejos");pintar()};
 bm.onclick=()=>{const l=lerCol(),tem=l.includes(sel);
  if(gravar("evcam_my",tem?l.filter(x=>x!=sel):[...l,sel]))toast(tem?"Tirada da sua coleção":"Salva na sua coleção");pintar()};
 bs.onclick=async()=>{const u=location.href.split("#")[0];
  if(navigator.share&&matchMedia("(pointer:coarse)").matches){try{await navigator.share({title:document.title,url:u})}catch(e){}return}
  try{await navigator.clipboard.writeText(u);toast("Link copiado")}catch(e){prompt("Copie o link:",u)}};
 addEventListener("storage",pintar);addEventListener("pageshow",pintar);
 loadPhoto()}

/* foto ampliada: fecha no botão, no fundo ou com Esc, e devolve o foco */
const md=$("#modal");let volta=null;
new MutationObserver(()=>{const ab=!md.hidden;document.querySelectorAll("body>header,body>main,body>footer").forEach(e=>e.inert=ab);
 if(ab){volta=volta||$("#info .phm");const f=$("#mc [data-x]");if(f)f.focus()}else if(volta){volta.focus();volta=null}}).observe(md,{attributes:true,attributeFilter:["hidden"]});
document.addEventListener("click",e=>{if(e.target==md||e.target.closest("[data-x]"))md.hidden=true});
document.addEventListener("keydown",e=>{if(e.key=="Escape")md.hidden=true});

/* índice: filtro por nome */
const fq=$("#fq");
if(fq){fq.closest(".bus").hidden=false;const it=[...document.querySelectorAll(".ix li")].map(li=>[li,norm(li.closest(".mk").querySelector("h2").textContent+" "+li.textContent)]);
 fq.oninput=()=>{const q=norm(fq.value).trim().split(/\s+/).filter(Boolean);let n=0;
  it.forEach(([li,t])=>{const v=q.every(x=>t.includes(x));li.hidden=!v;if(v)n++});
  document.querySelectorAll(".mk").forEach(s=>s.hidden=!s.querySelector("li:not([hidden])"));
  $(".ir").hidden=q.length>0;$("#fn").textContent=q.length?(n?n+(n==1?" câmera":" câmeras"):"Nenhuma câmera com esse nome"):""}}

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
