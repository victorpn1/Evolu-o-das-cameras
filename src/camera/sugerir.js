/* ===== Página Sugerir (sugerir/): corrigir uma câmera, incluir câmera ou lente que falta, ou dar uma ideia =====
   O construir.py põe antes deste código a constante SUG = {chave, github, cams:[[id, nome, ano, endereço]]}.
   Com SUG.chave, envia pelo Web3Forms (o e-mail de destino fica só lá). Sem ela, monta o texto para o GitHub.
   Links prontos: #corrigir=<id da câmera>, #incluir, #ideia. Tudo o que vem do endereço ou do visitante entra como texto. */
(function(){
const $=s=>document.querySelector(s),f=$("#sg"),fim=$("#sg-fim"),direto=!!SUG.chave;
const norm=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"");
const porNome=new Map(SUG.cams.map(c=>[norm(c[1]),c])),porId=new Map(SUG.cams.map(c=>[c[0],c]));
const v=n=>(f.elements[n]&&f.elements[n].value||"").trim(),tipo=()=>f.elements.tipo.value;
const url=c=>new URL("../cameras/"+c[3]+"/",document.baseURI).href;
$("#sg-cams").append(...SUG.cams.map(c=>{const o=document.createElement("option");o.value=c[1];return o}));
document.querySelectorAll("[data-canal]").forEach(e=>e.hidden=e.dataset.canal!==(direto?"direto":"github"));
$("#sg-ok").textContent=direto?"Enviar sugestão":"Revisar sugestão";
f.hidden=false;

function mostrar(){f.querySelectorAll("[data-t]").forEach(d=>{const on=d.dataset.t.split(" ").includes(tipo());d.hidden=!on;d.disabled=!on})}
function aviso(el,c,antes,depois){el.textContent="";if(!c)return;const a=document.createElement("a");a.href=url(c);a.textContent=c[1]+" ("+c[2]+")";el.append(antes,a,depois)}
const achar=n=>porNome.get(norm(v(n)));
function conferir(){aviso($("#sg-cam-h"),achar("camera"),"Página atual: ",".");
 aviso($("#sg-novo-h"),v("falta")==="Câmera"?achar("modelo"):null,"Esta já está no site: ",". Se algo nela está errado, escolha “Corrigir uma câmera”.")}
function erro(n,m){const e=f.elements[n],p=$("#sg-"+n+"-e");p.textContent=m;p.hidden=!m;m?e.setAttribute("aria-invalid","true"):e.removeAttribute("aria-invalid");return!!m}
const OBR={corrigir:[["camera","Diga qual é a câmera."],["certo","Escreva o que precisa mudar."]],incluir:[["modelo","Escreva a marca e o modelo."]],ideia:[["ideia","Escreva a sua ideia."]]};
function validar(){let p=null;OBR[tipo()].forEach(([n,m])=>{if(erro(n,v(n)?"":m)&&!p)p=n});
 const em=f.elements.email;if(direto&&erro("email",em.validity.valid?"":"Confira o e-mail: falta uma parte do endereço.")&&!p)p="email";
 if(p)f.elements[p].focus();return!p}

/* [título, [[rótulo, valor]]] */
function montar(){const t=tipo(),c=achar("camera"),L=[];
 if(t==="corrigir"){L.push(["Câmera",c?c[1]+" ("+c[2]+")":v("camera")]);if(c)L.push(["Página",url(c)]);L.push(["O que está errado",v("campo")],["Como deveria ser",v("certo")],["Fonte",v("fonte")]);return["Correção: "+(c?c[1]:v("camera")),L]}
 if(t==="incluir"){L.push(["Tipo",v("falta")],["Marca e modelo",v("modelo")],["Ano de lançamento",v("ano")],["Detalhes",v("detalhes")],["Fonte",v("fonte")]);return["Inclusão: "+v("modelo"),L]}
 return["Ideia para o site",[["Ideia",v("ideia")]]]}
const texto=L=>L.filter(x=>x[1]).map(x=>x[0]+": "+x[1]).join("\n\n");

function painel(titulo,frase,txt,extra){fim.textContent="";const el=(t,x,c)=>{const e=document.createElement(t);if(x)e.textContent=x;if(c)e.className=c;return e};
 const h=el("h2",titulo);h.tabIndex=-1;fim.append(h,el("p",frase));if(txt)fim.append(el("pre",txt));
 const ac=el("p","","ac");(extra||[]).forEach(e=>ac.append(e));
 if(txt){const b=el("button","Copiar texto","btn");b.type="button";b.onclick=async()=>{try{await navigator.clipboard.writeText(txt);b.textContent="Texto copiado"}catch(e){const r=document.createRange();r.selectNodeContents(fim.querySelector("pre"));const s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent="Selecionado: copie com Ctrl+C"}};ac.append(b)}
 const v2=el("button",txt?"Voltar e editar":"Fazer outra sugestão","btn");v2.type="button";v2.onclick=()=>{fim.hidden=true;f.hidden=false;if(!txt){f.reset();mostrar();conferir()}f.querySelector("[name=tipo]:checked").focus()};ac.append(v2);
 fim.append(ac);f.hidden=true;fim.hidden=false;h.focus()}
function botaoGit(t,x){const a=document.createElement("a");a.className="btn p";a.target="_blank";a.rel="noopener";a.href=SUG.github+"?"+new URLSearchParams({title:t,body:x});a.textContent="Abrir no GitHub";return a}

let enviando=false;
f.addEventListener("submit",async e=>{e.preventDefault();if(enviando||!validar())return;
 const [t,L]=montar(),x=texto(L);
 if(!direto){painel("Revise e publique no GitHub","O texto já vai preenchido. Lá, confira e publique com a sua conta. A sugestão fica pública.",x,[botaoGit(t,x)]);return}
 enviando=true;const b=$("#sg-ok");b.disabled=true;b.textContent="Enviando…";
 const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),20000);let ok=false;
 try{const d={access_key:SUG.chave,subject:"[Minha Câmera] "+t,from_name:"Minha Câmera",botcheck:f.elements.botcheck.checked};
  L.forEach(([k,y])=>{if(y)d[k]=y});if(v("email"))d.email=v("email");
  const r=await fetch("https://api.web3forms.com/submit",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(d),signal:ctl.signal});
  ok=r.ok&&(await r.json()).success===true}catch(e){}
 clearTimeout(tm);enviando=false;b.disabled=false;b.textContent="Enviar sugestão";
 ok?painel("Sugestão enviada","Obrigado. Ela será conferida em uma fonte antes de entrar no site.")
   :painel("A sugestão não foi enviada","Pode ser a conexão ou o limite de envios do mês. Nada se perdeu: volte e tente de novo, ou publique pelo GitHub.",x,[botaoGit(t,x)])});
f.addEventListener("change",e=>{if(e.target.name==="tipo")mostrar();conferir()});
f.addEventListener("input",e=>{const n=e.target.name;if($("#sg-"+n+"-e"))erro(n,"");conferir()});

function doEndereco(){const m=location.hash.match(/^#(corrigir|incluir|ideia)(?:=(.*))?$/);if(!m)return;
 f.elements.tipo.value=m[1];let id="";try{id=decodeURIComponent(m[2]||"")}catch(e){}
 if(porId.has(id))f.elements.camera.value=porId.get(id)[1];fim.hidden=true;f.hidden=false;mostrar();conferir()}
addEventListener("hashchange",doEndereco);mostrar();doEndereco();conferir();
})();
