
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
