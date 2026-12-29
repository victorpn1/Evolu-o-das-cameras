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
