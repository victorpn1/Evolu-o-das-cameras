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
