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
