const L=DADOS.familias,D=DADOS.cameras.map(c=>[c.id,c.n,c.y,c.fam,c.p,c.t,c.m,c.s,c.f,c.o,c.d,c.usd,c.b,c.tr,c.vs]);
const norm=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(),$=s=>document.querySelector(s);
const CAT=[["Clássicas (caixa, fole, TLR)","#a16207"],["Telemétricas","#f59e0b"],["Compactas de filme","#14b8a6"],["SLR de filme","#8b5cf6"],["DSLR","#ec4899"],["Mirrorless","#3b82f6"],["Compactas digitais","#22c55e"],["Instantâneas","#f97316"]];
const BR={Canon:"#e11d48",Nikon:"#ca8a04",Hasselblad:"#0ea5e9",Mamiya:"#a855f7",Pentax:"#84cc16",Fujifilm:"#0d9488",Bronica:"#78716c",Rollei:"#0891b2",Contax:"#be185d",Sony:"#6366f1",Leica:"#f97316",Olympus:"#2563eb",Minolta:"#16a34a",Panasonic:"#06b6d4",Kodak:"#eab308",Polaroid:"#fb7185",Konica:"#65a30d",Yashica:"#9ca3af",Ricoh:"#be123c",Sigma:"#475569","Zeiss Ikon":"#64748b",Ihagee:"#92400e",Argus:"#a8a29e","URSS":"#b91c1c",Holga:"#64748b",Mitsuca:"#7e22ce"};
const FM=["Médio formato","35mm","Full frame","APS-H","APS-C","Micro 4/3","1,5″","1″","2/3″","1/1,7″","1/1,8″","1/2,3″","≤1/2,7″","Instantâneo","Outros filmes"];
const fmt=s=>/nstant/.test(s)?"Instantâneo":/Filme (110|126|127|APS|disco|620)/.test(s)?"Outros filmes":/Micro 4\/3|Four Thirds/.test(s)?"Micro 4/3":/m[eé]dio formato/.test(s)?FM[0]:/35mm/.test(s)?"35mm":/full frame/.test(s)?"Full frame":/APS-H/.test(s)?"APS-H":/APS-C/.test(s)?"APS-C":/1,5/.test(s)?"1,5″":/CMOS 1″/.test(s)?"1″":/2\/3″/.test(s)?"2/3″":/1\/2[.,]7|1\/3″/.test(s)?"≤1/2,7″":/1\/1[.,]7/.test(s)?"1/1,7″":/1\/2[.,]3/.test(s)?"1/2,3″":"1/1,8″";
const cat=t=>/^Instant/.test(t)?7:/TLR|^Caixa|^Fole|^Clássica/.test(t)?0:/^Telem/.test(t)?1:/^Compacta (telem|AF|de filme)/.test(t)?2:/DSLR/.test(t)?4:/SLR/.test(t)?3:/Mirror/.test(t)?5:6;
const TN={E:"Entrada",I:"Intermediária",P:"Profissional"},LV={E:1,I:2,P:3};
const RRD=(DADOS.raridade&&DADOS.raridade.niveis)||[],RRN=["",...RRD.map(x=>x.nome)],RRC=["",...RRD.map(x=>x.cor)],RRX=["",...RRD.map(x=>x.desc)],RRK=[1,2,3,4,5].filter(n=>RRN[n]),rrDots=n=>"◆".repeat(n)+"◇".repeat(5-n);
const MTK=m=>m=="Canon EF / EF-S"?["Canon EF","Canon EF-S"]:m=="Canon RF-S / RF"?["Canon RF","Canon RF-S"]:[m=="Rosca M39"?"M39 (rosca)":m];
const MSH={"Canon EF":"EF","Canon EF-S":"EF-S","Canon RF":"RF","Canon RF-S":"RF-S","Canon EF-M":"EF-M","Canon FD":"FD","Canon FL":"FL","Canon R":"R","M39 (rosca)":"M39","Nikon F":"F","Nikon Z":"Z","Nikon 1 (CX)":"CX","Hasselblad V":"V","Hasselblad H":"H","Hasselblad XCD":"XCD","Mamiya RB":"RB","Mamiya RZ":"RZ","Mamiya 645":"M645","Pentax 67":"P67","Pentax 645":"P645","Fujifilm GF":"GF","Bronica ETR":"ETR","Bronica SQ":"SQ","Bronica GS":"GS","Rollei SL66":"SL66","Rollei 6000":"6000","Contax 645":"C645","Lente fixa":"fixa","Mamiya 6":"M6","Mamiya 7":"M7","Leica M":"M","Leica R":"LR","Leica S":"S","Leica L":"L","Contax (baioneta Zeiss)":"Contax","Exakta (baioneta)":"Exa","Canon (baioneta original)":"Hansa","Nikon S":"NS","Hasselblad 1600F":"1600F","M37 (rosca)":"M37","M42 (rosca)":"M42","Pentax K":"K","Pentax 110":"P110","Pentax Q":"Q","Olympus Pen F":"PenF","Olympus OM":"OM","Four Thirds":"4/3","Micro Four Thirds":"M4/3","Minolta SR/MD":"MD","Sony A (Minolta)":"A","Contax/Yashica C/Y":"C/Y","Contax G":"G","Contax N":"N","Mamiya TLR (C)":"C TLR","Pentacon Six (baioneta)":"P6","Sony E":"E","Fujifilm X":"X"};
const C=D.map(a=>({id:a[0],n:a[1],y:a[2],fam:a[3],p:a[4],t:a[5],m:a[6],s:a[7],f:a[8],o:a[9],d:a[10],$:a[11],b:a[12]||"Canon",tr:a[13]||"I",vs:a[14]||null})),B={};
C.forEach(c=>{B[c.id]=c;c.rr=(DADOS.raridade&&DADOS.raridade.cameras[c.id])||1;c.l=cat(c.t);c.fm=fmt(c.s);const fx=/^(Zoom|Lente)/.test(c.m);c.fixed=fx;c.mts=fx?["Lente fixa"]:MTK(c.m);c.lens=fx?c.m:"";c.k=norm([RRN[c.rr],TN[c.tr],c.n,c.o,c.d,c.t,c.s,c.m,c.y,CAT[c.l][0],c.fm,L[c.fam][0]].join(" "))});
/* coleção da pessoa: começa vazia. Sem lista salva, valem só as câmeras em que ela já anotou algo ou pôs foto. */
let _my;try{const l=k=>JSON.parse(localStorage.getItem(k)||"null");_my=l("evcam_my");if(!Array.isArray(_my))_my=Object.keys({...(l("evcam_col")||{}).items,...l("evcam_colph")})}catch(e){}
const MY=new Set(Array.isArray(_my)?_my:[]);function svMy(){try{localStorage.setItem("evcam_my",JSON.stringify([...MY]))}catch(e){}}
const RV={};DADOS.rivais.forEach(p=>{const[a,b]=p.split(":");(RV[a]=RV[a]||[]).push(b);(RV[b]=RV[b]||[]).push(a)});
const CO=[
[1841,"Hasselblad","F. W. Hasselblad & Co.","Casa de comércio de Gotemburgo, na Suécia. Só passou a fazer câmeras em 1941, para a Força Aérea sueca; a primeira Hasselblad civil é de 1948.",""],
[1869,"Leica","Ernst Leitz","Origem da Leica: Ernst Leitz assume o instituto óptico de Wetzlar (Alemanha), que fazia microscópios. A primeira Leica de série só chega em 1925.",""],
[1873,"Konica","Konishiroku","Origem da Konica: loja de produtos litográficos e fotográficos de Rokusaburo Sugiura, em Tóquio. A sociedade Konishiroku é de 1936; em 2003 ela se fundiu à Minolta.","Konica Minolta (histórico oficial)"],
[1888,"Kodak","Kodak","George Eastman cria a marca Kodak e a primeira câmera de rolo. A empresa Eastman Kodak é de 1892.",""],
[1912,"Ihagee","Ihagee","Fabricante de Dresden (Alemanha) que lançaria a Kine Exakta, a primeira SLR 35mm, em 1936.",""],
[1917,"Nikon","Nippon Kogaku K.K.","Fusão de fabricantes ópticos japoneses. O nome Nikon aparece nas câmeras em 1948 e só vira o nome da empresa em 1988.",""],
[1918,"Panasonic","Matsushita Electric","Fundada por Konosuke Matsushita. Faz câmeras sob as marcas Panasonic e Lumix; a Lumix G1 (2008) foi a primeira mirrorless Micro 4/3.",""],
[1919,"Pentax","Asahi Optical","Asahi Kōgaku, em Tóquio. A marca Pentax vem do pentaprisma. Hoje pertence à Ricoh Imaging.",""],
[1919,"Olympus","Takachiho Seisakusho","Nome original da Olympus, que começou com microscópios. A divisão de câmeras foi vendida em 2021 e hoje opera como OM System.",""],
[1920,"Rollei","Franke & Heidecke","Fundada por Paul Franke e Reinhold Heidecke, em Braunschweig (Alemanha). A Rolleiflex original é de 1929.",""],
[1926,"Zeiss Ikon","Zeiss Ikon","Fusão de quatro fabricantes alemães (Ica, Contessa-Nettel, Ernemann e Goerz), com sede em Dresden.",""],
[1928,"Minolta","Nichi-Doku Shashinki Shoten","Fundada em Osaka com apoio técnico alemão. Em 2003 se fundiu com a Konica, e em 2006 a Sony herdou o sistema de câmeras (Alpha).","Konica Minolta (histórico oficial)"],
[1932,"Contax","Contax (marca da Zeiss Ikon)","Marca de telemétricas e SLRs criada pela Zeiss Ikon em Dresden; a partir de 1975 renasce em parceria com a Yashica e a Zeiss.",""],
[1934,"Fujifilm","Fuji Photo Film","Criada a partir da divisão de filmes da Dainippon Celluloid. Começou com filme e papel fotográficos.",""],
[1936,"Ricoh","Riken Kankoshi","Origem da Ricoh, no instituto Riken, com papel sensível. O nome Ricoh vem de 1963.",""],
[1936,"Argus","Argus","Fabricante americana de câmeras 35mm baratas, como a Argus C3.",""],
[1937,"Canon","Canon Camera Co.","Nasce do laboratório de ópticas de precisão de 1933, que fez a primeira Canon (Kwanon) de 35mm. O nome Canon vem de 1935.",""],
[1937,"Polaroid","Polaroid","Fundada por Edwin Land, nos EUA, para lentes polarizadoras. A fotografia instantânea chegou em 1948.",""],
[1940,"Mamiya","Mamiya Koki Seisakusho","Fundada em maio de 1940, no Japão. Ficou famosa pelo médio formato (RB67, RZ67, 645, Mamiya 7).","Wikipédia (Mamiya)"],
[1942,"URSS","KMZ (Krasnogorsk)","Fábrica soviética que fez as Zorki e as Zenit. Outras marcas soviéticas, como a LOMO, vêm de Leningrado.",""],
[1946,"Sony","Tokyo Tsushin Kogyo","Fundada por Masaru Ibuka e Akio Morita. O nome Sony é de 1958. Entrou nas câmeras com a Cyber-shot (1996).",""],
[1949,"Yashica","Yashima Seiki","Fundada em dezembro de 1949, em Nagano (Japão). Passou a se chamar Yashica em 1957.","Wikipédia (Yashica)"],
[1956,"Bronica","Zenza Bronica","Fundada por Zenzaburo Yoshino, no Japão. Fez SLRs de médio formato modulares (ETR, SQ, GS-1).",""],
[1982,"Holga","Holga","Câmera de plástico criada em Hong Kong por Lee Ting-mo, para filme 120 barato.",""],
[1997,"Mitsuca","Mitsuca","Marca de câmeras baratas vendida no Brasil desde 1997, primeiro de filme e depois digitais.","Museu da Coopermiti"],
[1961,"Sigma","Sigma Corporation","Fundada por Michihiro Yamaki, no Japão. Famosa pelas objetivas, faz câmeras com sensor Foveon (DP, fp).",""]];
CO.sort((a,b)=>a[0]-b[0]);CO.forEach((a,i)=>CO[i]={y:a[0],b:a[1],n:a[2],d:a[3],v:a[4]});
const FW=120,FH=24;let FB=[0,0];
function bandLayout(){const en=[];CO.forEach(o=>{o.x=Math.max(X0,X0+(o.y-Y0)*PX);let r=en.findIndex(e=>o.x>=e+6);if(r<0){r=en.length;en.push(0)}en[r]=o.x+FW;o.r=r});FB=[yy,32+en.length*(FH+6)+4];CO.forEach(o=>o.cy=FB[0]+30+o.r*(FH+6));yy+=FB[1]+10}
function band(){let g=`<rect class="bd" x="0" y="${FB[0]}" width="${W}" height="${FB[1]}" fill="#64748b"/><text class="ln" x="14" y="${FB[0]+26}" fill="#64748b">Fundação das marcas · ${CO.length}</text>`;CO.forEach((o,i)=>{g+=`<g class="fo" data-co="${i}" tabindex="0" role="button" aria-label="Fundação da ${o.b}, ${o.y}" style="--b:${BR[o.b]}"><rect x="${o.x}" y="${o.cy}" width="${FW}" height="${FH}" rx="12"/><circle cx="${o.x+12}" cy="${o.cy+FH/2}" r="4.5"/><text x="${o.x+22}" y="${o.cy+FH/2+3.2}">${o.b} · ${o.y}${o.y<1901?" ◂":""}</text></g>`});return g}
const YMIN=1901,YMAX=2025,X0=160,PX=30,Y0=1901,NW=120,NH=42,LY=[],S={t:[],c:new Set(),f:new Set(),r:new Set(),rr:new Set(),m:new Set(),v:new Set(),mt:new Set(),mn:false,a:YMIN,b:YMAX};let yy=26,sel=null,cmp=[],built=false,Z=1,qt=0;
const BD=[];S.hide=false;S.sp=false;function layout(){LY.length=0;BD.length=0;yy=26;bandLayout();const GR=S.sp?Object.keys(BR).flatMap(b=>["P","I","E"].map(t=>[b,t])):["P","I","E"].map(t=>[null,t]);CAT.forEach((l,i)=>{const y0=yy;GR.forEach(([br,t])=>{const cs=C.filter(c=>c.l===i&&c.tr===t&&(!br||c.b===br)&&(!S.hide||ok(c))).sort((a,b)=>a.y-b.y),en=[];if(!cs.length)return;
cs.forEach(c=>{c.x=X0+(c.y-Y0)*PX;let r=en.findIndex(e=>c.x>=e+8);if(r<0){r=en.length;en.push(0)}en[r]=c.x+NW;c.r=r});
BD.push([yy,t,br]);cs.forEach(c=>c.cy=yy+8+c.r*(NH+8));yy+=en.length*(NH+8)+10});LY.push([y0,yy-y0])})}
const W=X0+(YMAX-Y0)*PX+NW+30,fm=n=>{n=n.replace(/^(Cyber-shot|Lumix|PowerShot|OM System|Konica Minolta) /,"").replace(/^(DSC|DMC|DC)-/,"").replace("Mark ","Mk ").replace("Land Camera ","Land ");return n.length>18?n.replace("Sure Shot","SS"):n};
const ok=c=>S.t.every(t=>c.k.includes(t))&&(!S.c.size||S.c.has(c.l))&&(!S.f.size||S.f.has(c.fm))&&(!S.r.size||S.r.has(c.tr))&&(!S.rr.size||S.rr.has(String(c.rr)))&&(!S.m.size||S.m.has(c.b))&&(!S.v.size||RV[c.id])&&(!S.mt.size||c.mts.some(t=>S.mt.has(t)))&&(!S.mn||MY.has(c.id))&&c.y>=S.a&&c.y<=S.b;
layout();
function fam(id){const s=new Set([id]);let c=B[id];while(c&&c.p){s.add(c.p);c=B[c.p]}(function k(i){C.filter(x=>x.p===i).forEach(x=>{s.add(x.id);k(x.id)})})(id);return s}
function build(){let g="";
CAT.forEach((l,i)=>g+=`<rect class="bd" x="0" y="${LY[i][0]}" width="${W}" height="${LY[i][1]}" fill="${l[1]}"/><text class="ln" x="14" y="${LY[i][0]+26}" fill="${l[1]}">${l[0]} · ${C.filter(c=>c.l===i).length}</text>`);
g+=band();BD.forEach(b=>{const f=LY.some(l=>l[0]===b[0]);g+=(f?"":`<line class="gl" x1="0" x2="${W}" y1="${b[0]-4}" y2="${b[0]-4}"/>`)+`<text class="tl" x="14" y="${b[0]+(f?44:22)}">${b[2]?b[2]+" · ":""}${TN[b[1]]}</text>`});
for(let y=1910;y<=2020;y+=10){const x=X0+(y-Y0)*PX;g+=`<line class="gl" x1="${x}" x2="${x}" y1="20" y2="${yy}"/><text class="tk" x="${x-12}" y="14">${y}</text>`}
const dl=c=>Math.round((c.x-X0)/PX*22),vis=c=>!S.hide||ok(c);
C.forEach(c=>{if(!c.p||!vis(c)||!vis(B[c.p]))return;const a=B[c.p],x1=a.x+NW,y1=a.cy+NH/2,x2=c.x,y2=c.cy+NH/2,k=Math.max(30,(x2-x1)/2),ov=x2<x1+16,dn=c.cy>a.cy,v1=a.cy+(dn?NH:0),v2=c.cy+(dn?0:NH),d=ov?`M${a.x+NW/2} ${v1}C${a.x+NW/2} ${(v1+v2)/2} ${c.x+NW/2} ${(v1+v2)/2} ${c.x+NW/2} ${v2}`:`M${x1} ${y1}C${x1+k} ${y1} ${x2-k} ${y2} ${x2} ${y2}`;
g+=`<path class="e" pathLength="1" data-a="${a.id}" data-b="${c.id}" stroke="${CAT[c.l][1]}" style="animation-delay:${dl(c)+120}ms" d="${d}"/>`});
g+='<g id="rl"></g>';C.filter(vis).forEach(c=>g+=`<g class="n" data-id="${c.id}" tabindex="0" role="button" aria-label="${c.n}, ${c.y}, ${c.fm}" style="--c:${CAT[c.l][1]};--b:${BR[c.b]};animation-delay:${dl(c)}ms"><rect x="${c.x}" y="${c.cy}" width="${NW}" height="${NH}" rx="9"/><rect class="br" x="${c.x}" y="${c.cy+6}" width="4" height="${NH-12}" rx="2"/><text x="${c.x+9}" y="${c.cy+15}"${fm(c.n).length>16?' style="font-size:9.6px"':""}>${fm(c.n)}</text><text class="y" x="${c.x+9}" y="${c.cy+28}">${c.y} · ${c.fm}</text><g class="pp">${[0,1,2].map(i=>`<rect class="${i<LV[c.tr]?"on":""}" x="${c.x+9+i*13}" y="${c.cy+NH-9}" width="10" height="3" rx="1.5"/>`).join("")}</g>${RV[c.id]?`<text class="vs" x="${c.x+54}" y="${c.cy+NH-4}">VS</text>`:""}<text class="mt" x="${c.x+NW-8}" y="${c.cy+NH-4}" text-anchor="end">${c.mts.map(t=>MSH[t]).join("·")}</text>${MY.has(c.id)?`<text class="st" x="${c.x+NW-8}" y="${c.cy+15}" text-anchor="end">★</text>`:""}</g>`);
$("#tree").classList.toggle("rb",built);built=true;$("#tree").innerHTML=`<svg width="${W*Z}" height="${(yy+8)*Z}" viewBox="0 0 ${W} ${yy+8}">${g}</svg>`}
function upd(){const f=sel?fam(sel):null,rv=sel?RV[sel]||[]:[];let n=0;document.querySelectorAll(".fo").forEach(e=>e.classList.toggle("d",!!S.m.size&&!S.m.has(CO[e.dataset.co].b)));
document.querySelectorAll(".n").forEach(e=>{const c=B[e.dataset.id],m=ok(c);if(m)n++;e.classList.toggle("s",sel===c.id);e.classList.toggle("rv",rv.includes(c.id));e.classList.toggle("d",!m||!!(f&&!f.has(c.id)&&!rv.includes(c.id)))});
document.querySelectorAll(".e").forEach(e=>{const a=B[e.dataset.a],b=B[e.dataset.b],both=!f||(f.has(a.id)&&f.has(b.id));e.classList.toggle("h",!!f&&both);e.classList.toggle("d",!(ok(a)&&ok(b))||!both)});
const rl=$("#rl");if(rl)rl.innerHTML=sel?rv.map(i=>{const a=B[sel],b=B[i],x1=a.x+NW/2,y1=a.cy+NH/2,x2=b.x+NW/2,y2=b.cy+NH/2;return`<path class="rvl" d="M${x1} ${y1}Q${(x1+x2)/2} ${Math.min(y1,y2)-70} ${x2} ${y2}"/>`}).join(""):"";
$("#cnt").textContent=`Mostrando ${n} de ${C.length} câmeras`;chrome();mini();saveUrl()}
function chips(){if($("#frr"))$("#frr").innerHTML=RRK.map(n=>`<button class="ch" style="--c:${RRC[n]}" data-s="rr" data-k="${n}" aria-pressed="false" title="${RRX[n]}"><span class="pi rr-d" aria-hidden="true">${rrDots(n)}</span> ${RRN[n]} <small>${C.filter(c=>c.rr===n).length}</small></button>`).join("");$("#fb").innerHTML=Object.keys(BR).map(b=>`<button class="ch" style="--c:${BR[b]}" data-s="m" data-k="${b}" aria-pressed="false">${b} <small>${C.filter(c=>c.b===b).length}</small></button>`).join("")+`<button class="ch" style="--c:#ef4444" data-s="v" data-k="1" aria-pressed="false">⚔ Com concorrente</button>`+`<button class="ch" style="--c:#f59e0b" data-s="mn" aria-pressed="false">★ Minhas</button>`;$("#fc").innerHTML=CAT.map((l,i)=>`<button class="ch" style="--c:${l[1]}" data-s="c" data-k="${i}" aria-pressed="false">${l[0]}</button>`).join("");$("#fn").innerHTML=["E","I","P"].map(t=>`<button class="ch" style="--c:#ca8a04" data-s="r" data-k="${t}" aria-pressed="false"><span class="pi">${"▰".repeat(LV[t])+"▱".repeat(3-LV[t])}</span> ${TN[t]}</button>`).join("");
const mc={};C.forEach(c=>c.mts.forEach(t=>mc[t]=(mc[t]||0)+1));$("#fe").innerHTML=Object.entries(mc).sort((a,b)=>b[1]-a[1]).map(([t,n],i)=>`<button class="ch${i>=14?" xtra":""}" style="--c:#475569" data-s="mt" data-k="${t}" aria-pressed="false">${t} <small>${n}</small></button>`).join("")+`<button class="chx" type="button" data-fe aria-expanded="false">Mostrar todos (${Object.keys(mc).length})</button>`;$("#fe").classList.add("fold");
$("#fj").innerHTML=[1900,1910,1920,1930,1940,1950,1960,1970,1980,1990,2000,2010,2020].map(y=>`<button class="ch" style="--c:#64748b" data-j="${y}">${y}s</button>`).join("");
$("#ff").innerHTML=FM.filter(f=>C.some(c=>c.fm===f)).map(f=>`<button class="ch" style="--c:#64748b" data-s="f" data-k="${f}" aria-pressed="false">${f}</button>`).join("")}
function info(){const c=B[sel],k=C.filter(x=>x.p===c.id),on=cmp.includes(c.id);
$("#info").innerHTML=`<div class="fade"><button class="x" data-d aria-label="Desmarcar">✕</button><div class="nv2">${c.p?`<button class="btn" data-go="${c.p}">← Anterior</button>`:""}${k[0]?`<button class="btn" data-go="${k[0].id}">Próxima →</button>`:""}${RV[c.id]?`<button class="btn" data-go="${RV[c.id][0]}">⚔ Rival</button>`:""}</div><div class="tg"><span class="pl" style="--c:${BR[c.b]}">${c.b}</span><span class="pl" style="--c:${CAT[c.l][1]}">${CAT[c.l][0]}</span><span class="pl">${c.fm}</span><span class="pl" style="--c:#475569">${c.mts.join(" + ")}</span><span class="pl">${c.y}</span><span class="pl">Nível: ${TN[c.tr]}</span><span class="pl rr-pl" style="--c:${RRC[c.rr]}" title="${RRX[c.rr]}"><span class="rr-d" aria-hidden="true">${rrDots(c.rr)}</span> ${RRN[c.rr]}</span></div><h2>${c.n}</h2>${phBox(c)}<p class="sub">Família ${c.b}: ${L[c.fam][0]}</p><p>${c.d}</p><dl><dt>Tipo</dt><dd>${c.t}</dd><dt>Encaixe</dt><dd>${c.mts.join(" + ")}${c.fixed?" (não removível)":""}</dd>${c.fixed?`<dt>Objetiva</dt><dd>${c.lens}</dd>`:""}<dt>Sensor / filme</dt><dd>${c.s}</dd><dt>Disparo</dt><dd>${c.f}</dd><dt>Outros nomes</dt><dd>${c.o}</dd><dt>Raridade</dt><dd><b class="rr-tx" style="--c:${RRC[c.rr]}">${RRN[c.rr]}</b> (${c.rr} de 5). ${RRX[c.rr]}</dd><dt>Preço usado</dt><dd>${pxBlock(c)}</dd><dt>Conferência do ano</dt><dd>${vst(c)}</dd><dt>Lentes</dt><dd>${lensTxt(c)}</dd>${c.p?`<dt>Vem de</dt><dd><button class="lk" data-go="${c.p}">${B[c.p].n}</button></dd>`:""}${k.length?`<dt>Originou</dt><dd>${k.map(x=>`<button class="lk" data-go="${x.id}">${x.n}</button>`).join(", ")}</dd>`:""}${RV[c.id]?`<dt>Concorrentes</dt><dd>${RV[c.id].map(i=>`<button class="lk" data-go="${i}">${B[i].n.startsWith(B[i].b)?"":B[i].b+" "}${B[i].n} (${B[i].y})</button>`).join(", ")}</dd>`:""}</dl>${typeof fichaHtml=="function"?fichaHtml(c):""}${srch(c)}<button class="btn ${on?"":"p"}" data-cmp="${c.id}">${on?"Remover da comparação":"Adicionar à comparação"}</button> <button class="btn" data-my="${c.id}">${MY.has(c.id)?"★ Minha":"☆ Marcar como minha"}</button></div>`}
function bar(){const b=$("#bar");b.classList.toggle("on",cmp.length>0);b.innerHTML=`<b>Comparar</b>${cmp.map(i=>`<span class="cp">${B[i].n}<button data-cmp="${i}" aria-label="Remover ${B[i].n}">×</button></span>`).join("")}<button class="btn p" id="go" ${cmp.length<2?"disabled":""}>Ver ${cmp.length}/3</button>`}
function table(){const m=cmp.map(i=>B[i]),R=[["Marca","b"],["Ano","y"],["Categoria",c=>CAT[c.l][0]],["Formato",c=>c.fm],["Nível",c=>TN[c.tr]],["Raridade",c=>RRN[c.rr]],["Família",c=>L[c.fam][0]],["Tipo","t"],["Encaixe",c=>c.mts.join(" + ")+(c.fixed?" (não removível)":"")],["Objetiva",c=>c.lens||"—"],["Sensor / filme","s"],["Disparo","f"],["Outros nomes","o"],["Preço usado · Brasil",c=>ptxt(c,"br")],["Preço usado · Japão",c=>ptxt(c,"jp")],["Preço usado · EUA",c=>ptxt(c,"us")]];
$("#mc").innerHTML=`<div class="mh"><b>Comparação</b><button class="btn" data-x>Fechar</button></div><div style="overflow:auto"><table><thead><tr><th></th>${m.map(c=>`<th>${c.n}</th>`).join("")}</tr></thead><tbody>${R.map((r,i)=>`<tr style="animation-delay:${i*40}ms"><th>${r[0]}</th>${m.map(c=>`<td>${typeof r[1]=="function"?r[1](c):c[r[1]]}</td>`).join("")}</tr>`).join("")}</tbody></table></div><p class="sub">Preços de usado em cada mercado, na moeda local. ✓ = visto em anúncio ou loja; ≈ = estimado. <button class="lk" data-px type="button">Como calculamos</button></p>`;$("#modal").hidden=false}
const IP='<span class="sub">Selecione uma câmera na árvore para ver os detalhes.</span>';function ds(){if(sel){sel=null;$("#info").innerHTML=IP}}function desel(){ds();upd()}
function pick(id){sel=id;upd();info();center(id);if(innerWidth<960)$("#info").scrollIntoView({behavior:"smooth",block:"nearest"})}
function tog(id){const i=cmp.indexOf(id);if(i>=0)cmp.splice(i,1);else if(cmp.length<3)cmp.push(id);bar();if(sel)info()}
function go(re){if(re||S.hide){layout();build()}upd()}
function flt(b){if(b.dataset.s=="mn"){S.mn=!S.mn;b.setAttribute("aria-pressed",S.mn);ds();go();return}if(b.dataset.s=="hide"||b.dataset.s=="sp"){const k=b.dataset.s;S[k]=!S[k];b.setAttribute("aria-pressed",S[k]);ds();go(true);return}const s=b.dataset.s,k=s=="c"?+b.dataset.k:b.dataset.k;if(s=="p")S.p=!S.p;else{const t=S[s];t.has(k)?t.delete(k):t.add(k)}b.setAttribute("aria-pressed",s=="p"?S.p:S[s].has(k));ds();go()}
document.addEventListener("click",e=>{const t=e.target,n=t.closest(".n"),g=t.closest("[data-go]"),c=t.closest("[data-cmp]"),h=t.closest(".ch");
const zb=t.closest("[data-z]"),jb=t.closest("[data-j]");if(t.id=="ft"){const g=$("#fg");g.classList.toggle("hide");t.textContent=g.classList.contains("hide")?"Filtros ▾":"Filtros ▴";return}if(zb){zm(+zb.dataset.z);return}if(jb){jump(+jb.dataset.j);return}const my=t.closest("[data-my]");if(my){const i=my.dataset.my;MY.has(i)?MY.delete(i):MY.add(i);svMy();build();upd();info();return}if(t.id=="cp"){cpl();return}
if(n)n.dataset.id==sel?desel():pick(n.dataset.id);else if(g)pick(g.dataset.go);else if(c)tog(c.dataset.cmp);else if(h)flt(h);else if(t.closest("[data-d]"))desel();
else if(t.id=="go")table();else if(t.id=="modal"||t.closest("[data-x]"))$("#modal").hidden=true;
else if(t.closest("#tree"))desel();else if(t.id=="clr"){ds();S.t=[];S.c.clear();S.f.clear();S.r.clear();S.rr.clear();S.m.clear();S.v.clear();S.mt.clear();S.hide=false;S.sp=false;S.mn=false;S.a=YMIN;S.b=YMAX;$("#q").value="";$("#y0").value=YMIN;$("#y1").value=YMAX;$("#yl").textContent=YMIN+"–"+YMAX;document.querySelectorAll(".ch").forEach(x=>x.setAttribute("aria-pressed","false"));go(true)}});
document.addEventListener("keydown",e=>{nav(e);if(e.key=="Escape"){if(!$("#modal").hidden)$("#modal").hidden=true;else desel()}const n=e.target.closest&&e.target.closest(".n");if(n&&(e.key=="Enter"||e.key==" ")){e.preventDefault();pick(n.dataset.id)}});
$("#q").oninput=e=>{S.t=norm(e.target.value).split(/\s+/).filter(Boolean);ds();go();clearTimeout(qt);qt=setTimeout(()=>{const m=S.t.length&&C.find(ok);if(m)center(m.id,true)},300)};
["y0","y1"].forEach(i=>$("#"+i).oninput=()=>{let a=+$("#y0").value,b=+$("#y1").value;if(a>b){if(i=="y0")$("#y0").value=a=b;else $("#y1").value=b=a}S.a=a;S.b=b;ds();$("#yl").textContent=a+"–"+b;go()});
const GC=[["Visor separado da lente; o foco é feito sobrepondo duas imagens (telêmetro). Corpos compactos e silenciosos, sem espelho.","Canon P, Canon 7"],["Lente fixa, foco e exposição automáticos e flash embutido, em filme 35mm. Feitas para uso casual e viagem.","Canonet QL17, Sure Shot 80 Tele"],["Single-Lens Reflex: um espelho e um pentaprisma mostram pelo visor exatamente o que a lente enxerga. Lentes intercambiáveis e filme 35mm.","AE-1, F-1, EOS 3000N"],["A mesma construção da SLR (espelho e pentaprisma), mas com sensor digital no lugar do filme.","EOS 40D, EOS 5D, EOS-1D X"],["Sem espelho: a imagem vem direto do sensor para um visor eletrônico ou tela. Corpos menores e AF feito no próprio sensor.","EOS M, EOS R, EOS R5"],["Lente fixa e sensor digital, do bolso ao uso avançado.","PowerShot G1, G7 X"]];
const GF=[["35mm","Filme 24×36 mm","Padrão da fotografia analógica. O quadro tem o mesmo tamanho do sensor full frame digital."],["Full frame","Sensor 36×24 mm · fator de corte 1×","Sensor digital do tamanho do quadro 35mm: mais captação de luz, menos ruído em ISO alto e menor profundidade de campo."],["APS-H","≈ 28,7×19 mm · fator 1,3×","Entre o APS-C e o full frame. A Canon o usou nas 1D, até a 1D Mark IV, priorizando velocidade e alcance."],["APS-C","≈ 22,3×14,9 mm (Canon, 1,6×) · ≈ 23,5×15,6 mm (Nikon DX, 1,5×)","Sensor menor, que deixa corpos e lentes mais leves e baratos e aproxima motivos distantes. Padrão das Rebel, das xxD e da EOS M."],["1,5″","≈ 18,7×14 mm · fator ≈ 1,9×","Sensor grande para uma compacta, como o da PowerShot G1 X."],["1″","≈ 13,2×8,8 mm · fator ≈ 2,7×","Padrão das compactas avançadas atuais, com bom equilíbrio entre tamanho e qualidade."],["1/1,8″","≈ 7,2×5,3 mm · fator ≈ 4,8×","Sensor pequeno das primeiras compactas digitais, como o CCD de 3,3 MP da PowerShot G1."],["1/1,7″","≈ 7,6×5,7 mm · fator ≈ 4,7×","Sensor de compacta avançada de meados dos anos 2000 a 2010, como o das PowerShot G9 a G15 e S90 a S120."],["1/2,3″","≈ 6,2×4,6 mm · fator ≈ 5,6×","Sensor pequeno típico de superzooms, como as PowerShot SX50 HS e SX70 HS: permite objetivas enormes em corpos compactos."],["Médio formato","Filme 120 ou sensor maior que 36×24 mm","Área de imagem bem maior que a do 35mm: mais detalhe e transições suaves, em corpos maiores e mais caros. Aqui entram Hasselblad, Mamiya, Pentax, Fujifilm (GFX), Bronica, Rollei e Contax."]];
GF.push(["Micro 4/3","≈ 17,3×13 mm · fator 2×","Sensor do sistema Micro Four Thirds (Panasonic e Olympus): corpos e lentes pequenos, boa estabilização e grande variedade de lentes."],["2/3″","≈ 8,8×6,6 mm · fator ≈ 3,9×","Sensor de compactas avançadas do início dos anos 2000, maior que o de uma compacta comum."],["≤1/2,7″","≈ 5,3×4 mm · fator ≈ 6,5× ou menos","Sensores minúsculos das primeiras digitais e de câmeras de celular antigas."],["Instantâneo","Filme integrado (Polaroid ou Instax)","A foto revela sozinha, sem processamento separado. Cada filme tem tamanho próprio."],["Outros filmes","110, 126, 127, APS, disco e 620","Formatos descontinuados de filme, em cartuchos fechados ou rolos de uso antigo."]);
const GM=[["Nikon F","Baioneta de 1959, a mais longa da Nikon: aceita de lentes manuais antigas às AF-S modernas, com limitações entre gerações.","Nikon F a F6, FM, D1 a D6"],["Nikon Z","Baioneta de 2018, com boca grande e flange curto de 16 mm. Lentes F entram com o adaptador FTZ.","Z 6, Z 7, Z 9"],["Nikon 1 (CX)","Sistema de mirrorless de sensor de 1 polegada, hoje descontinuado e sem compatibilidade com as lentes F ou Z.","Nikon 1 J1, V1"],["Canon EF","Encaixe de 1987, totalmente eletrônico, com flange de 44 mm. Base das EOS de filme e das DSLR.","EOS 650, EOS 5D, EOS-1D X"],["Canon EF-S","Variante para sensores APS-C, com lentes de círculo de imagem menor. Aceita lentes EF, mas as EF-S só funcionam em câmeras APS-C.","Rebel, xxD, 7D"],["Canon EF-M","Encaixe das EOS M, com flange curto de 18 mm. Aceita lentes EF com adaptador.","EOS M, M5, M50"],["Canon RF","Encaixe de 2018 com flange curto de 20 mm. Aceita lentes EF e EF-S com adaptador.","EOS R, R5, R6"],["Canon RF-S","Lentes RF para sensor APS-C. As EOS R7, R10 e R50 usam RF-S e também aceitam lentes RF.","EOS R7, R10, R50"],["Canon FD","Encaixe manual de 1971, com flange de 42 mm. Não encaixa nas EOS sem um adaptador com elemento óptico.","F-1, AE-1, A-1, T90"],["Canon FL","Predecessor do FD, usado nas SLR da Canon dos anos 60.","FT QL"],["Canon R","Encaixe das primeiras SLR da Canon, de 1959. Não tem relação com o RF das mirrorless.","Canonflex"],["M39 (rosca)","Rosca de 39 mm popularizada pela Leica e usada nas telemétricas da Canon.","Canon P, Canon 7"],["Hasselblad V","Sistema modular de 1957 com lentes Zeiss que têm o obturador na própria lente.","500 C/M, 503CW"],["Hasselblad H","Encaixe das H1 a H6D, com autofoco e lentes HC/HCD.","H1, H5D, H6D-100c"],["Hasselblad XCD","Encaixe das mirrorless X1D, 907X e X2D, com lentes de obturador central.","X1D, X2D 100C"],["Mamiya RB","Sistema das RB67, SLR 6×7 de estúdio com magazine giratório.","RB67, RB67 Pro S"],["Mamiya RZ","Sucessor do RB, com obturador eletrônico nas lentes.","RZ67, RZ67 Pro II"],["Mamiya 645","SLR 645 modular, com lentes Sekor.","Mamiya 645, 645 AFD"],["Pentax 67","SLR de 6×7 com baioneta, de aparência de 35mm gigante.","Pentax 6×7, 67II"],["Pentax 645","Encaixe das 645, 645N e das digitais 645D e 645Z, compartilhado entre filme e digital.","645N, 645Z"],["Fujifilm GF","Encaixe das mirrorless GFX, que cobre o sensor de médio formato de 43,8×32,9 mm.","GFX 50S, GFX 100"],["Bronica ETR","Sistema 645 modular e leve.","ETRS, ETRSi"],["Bronica SQ","Sistema 6×6 modular, concorrente da Hasselblad V.","Bronica SQ"],["Bronica GS","Sistema 6×7 da Bronica.","Bronica GS-1"],["Rollei SL66","SLR 6×6 de fole, com lentes inclináveis.","Rolleiflex SL66"],["Rollei 6000","Sistema modular eletrônico 6×6.","Rolleiflex 6008"],["Contax 645","Encaixe do sistema 645 da Contax, com lentes Zeiss.","Contax 645"],["Lente fixa","Objetiva não removível, típica de compactas de filme e digitais, telemétricas de lente fixa e TLR.","Sure Shot, PowerShot, Rolleiflex"]];
GC.unshift(["Câmeras do início da fotografia popular: caixas de papelão, câmeras de fole dobráveis e reflex de duas lentes (TLR). Quase todas com lente fixa e foco manual ou fixo.","Brownie No. 2, Retina, Rolleiflex Original"]);GC.push(["Câmeras que revelam a foto na hora, com filme especial. Foco e exposição simples, voltadas à diversão.","Polaroid SX-70, Instax Mini"]);GM.push(["Mamiya 6","Sistema de telemétricas 6×6 com lentes retráteis, de 1989.","Mamiya 6"],["Mamiya 7","Sistema de telemétricas 6×7 de 1995, com lentes leves e nítidas.","Mamiya 7, 7II"],["Leica M","Baioneta da Leica de 1954, com flange curto de 27,8 mm. É a base das telemétricas da marca e aceita lentes M em quase qualquer mirrorless por adaptador.","Leica M3, M6, M10"],["Leica R","Baioneta das SLRs Leica de 1964 a 2009, com flange longo de 47 mm, o que facilita adaptá-las em mirrorless.","Leicaflex, R4, R8"],["Leica S","Baioneta das Leica S, médio formato digital com obturador nas lentes.","Leica S (Typ 006)"],["Leica L","Baioneta de 2014 das mirrorless Leica e Sigma, compartilhada com a Panasonic no L-Mount Alliance.","Leica SL, Q"],["Contax (baioneta Zeiss)","Baioneta das telemétricas Contax I e II, de 1932, com lentes Zeiss.","Contax I, II"],["Exakta (baioneta)","Baioneta da Ihagee Exakta, da primeira SLR 35mm.","Kine Exakta"],["Canon (baioneta original)","Baioneta das primeiras telemétricas Canon, antes do uso do M39.","Hansa Canon"],["Nikon S","Baioneta das telemétricas Nikon da série S (1951 a 1960).","Nikon I, S, S2, SP"],["Hasselblad 1600F","Baioneta da primeira Hasselblad civil, que antecede o encaixe V.","1600F, 1000F"],["M37 (rosca)","Rosca de 37 mm de câmeras soviéticas e europeias antigas.","Câmeras soviéticas"],["M42 (rosca)","Rosca universal de 42 mm, usada por Pentax, Zenit, Praktica e dezenas de marcas até a década de 1980.","Asahiflex, Spotmatic, Zenit-E"],["Pentax K","Baioneta da Pentax de 1975, aceita lentes de décadas da marca nas DSLRs atuais.","K1000, K-5, K-1"],["Pentax 110","Encaixe das minúsculas SLRs de filme 110.","Auto 110"],["Pentax Q","Encaixe das mirrorless de sensor minúsculo da Pentax Q, descontinuadas.","Pentax Q"],["Olympus Pen F","Baioneta das Pen F de meio quadro, de 1963.","Pen F"],["Olympus OM","Baioneta das SLRs Olympus OM, de 1972, com flange de 46 mm.","OM-1, OM-2, OM-4"],["Four Thirds","Padrão aberto de DSLRs de sensor 4/3, de 2003. É o ancestral do Micro 4/3.","Olympus E-1, E-3"],["Micro Four Thirds","Padrão de 2008 de Olympus e Panasonic para mirrorless de flange curto de 19,25 mm.","Lumix G1, OM-D E-M5"],["Minolta SR/MD","Baionetas SR e MD das SLRs manuais da Minolta, com mesmo flange.","SR-T 101, X-700"],["Sony A (Minolta)","Baioneta das SLRs Minolta AF (1985) e das Sony Alpha DSLR e SLT.","Maxxum 7000, Alpha 100"],["Contax/Yashica C/Y","Baioneta das SLRs Contax e Yashica, para lentes Zeiss e Yashica.","Contax RTS, Yashica FX-3"],["Contax G","Baioneta das telemétricas Contax G, com foco automático.","Contax G1, G2"],["Contax N","Baioneta das Contax N, SLRs AF com lentes Zeiss.","Contax N1, N Digital"],["Sony E","Baioneta de 2010 da Sony, com flange de 18 mm. Dá base a APS-C (NEX, a6xxx) e full frame (a7).","NEX-5, a6000, Alpha 7"],["Fujifilm X","Encaixe das mirrorless X, de 2012, com flange de 17,7 mm.","X-Pro1, X-T5, X100"]);
const GN={E:"Preço mais baixo, corpo leve e mais simples, menos pontos de foco e recursos. Voltada a quem está começando.",I:"Mais controles, construção e desempenho melhores. Voltada a entusiastas e uso avançado.",P:"Topo de linha: construção robusta, velocidade, foco avançado e confiabilidade para trabalho profissional."};
function guide(){const cd=(h,c,p,x)=>`<div class="gc" style="--c:${c}"><h3>${h}</h3><p>${p}</p><small>${x}</small></div>`;
$("#guide").innerHTML=`<div class="gw"><h2>Categorias</h2><div class="gg">${GC.map((g,i)=>cd(CAT[i][0],CAT[i][1],g[0],"Exemplos: "+g[1])).join("")}</div><h2>Formatos de sensor e filme</h2><div class="gg">${GF.map(g=>{const n=C.filter(c=>c.fm===g[0]).length;return cd(g[0],"#64748b",g[2],g[1]+" · "+(n?n+" na árvore":"nenhuma Canon na lista"))}).join("")}</div><h2>Encaixes de lente</h2><div class="gg">${GM.map(g=>{const n=C.filter(c=>c.mts.includes(g[0])).length;return cd(g[0],"#475569",g[1],g[2]+" · "+n+(n==1?" câmera":" câmeras"))}).join("")}</div><h2>Níveis</h2><div class="gg">${["E","I","P"].map(t=>cd(TN[t]+" "+"▰".repeat(LV[t])+"▱".repeat(3-LV[t]),"#ca8a04",GN[t],"")).join("")}</div><p class="sub">Os níveis são uma classificação aproximada, pelo posicionamento de cada câmera na linha Canon à época do lançamento. A medida em polegadas dos sensores pequenos é uma convenção histórica, não a diagonal real. O selo VS marca modelos que tinham um concorrente direto da outra marca na mesma época; ao selecioná-los, o rival é destacado com uma linha tracejada.</p><p class="sub"><a href="${window.RAIZ==null?"https://victorpn1.github.io/Evolu-o-das-cameras/":window.RAIZ}creditos/">Créditos do site e do jogo</a>: fotos, modelos 3D, músicas e sons.</p></div>`}
const TABS={tree:[".tb",".wrap"],lst:["#lst"],guide:["#guide"],tl:["#tl"],lens:["#lens"],buy:["#buy"],col:["#col"],wsh:["#wsh"],jogo:["#jogo"]};
function tab(k){document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("on",x.dataset.tab==k));Object.entries(TABS).forEach(([n,ss])=>ss.forEach(q=>$(q).classList.toggle("hide",n!=k)));if(k=="tree")requestAnimationFrame(()=>{chrome();mmv()});else if(window.tabHook)tabHook(k)}
document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>tab(b.dataset.tab));
document.addEventListener("pointerdown",e=>{if(!e.target.closest(".tb"))$("#fg").classList.add("hide"),$("#ft").textContent="Filtros ▾";if(e.target.closest("#tree"))$("#hint").classList.add("off")});

const TLE=[["1959–1969","A era mecânica: telemétricas e as primeiras SLRs 35mm, e o médio formato ganha corpo modular."],["1970–1979","A eletrônica chega ao obturador e à medição de luz; as SLRs ficam acessíveis."],["1980–1989","Autofoco: a corrida do AF muda o sistema de lentes de todas as marcas."],["1990–1999","AF refinado, compactas zoom e as primeiras DSLRs profissionais."],["2000–2009","A transição para o digital e o vídeo nas DSLRs."],["2010–2019","Mirrorless e médio formato digital ganham escala."],["2020 em diante","Mirrorless domina e as DSLRs se despedem."]];
const TLD=[
[1959,"Nikon","Chega a Nikon F, SLR 35mm com baioneta F e sistema modular de visores e motores. Vira padrão do fotojornalismo.",["nf"]],
[1959,"Canon","A Canon abre o ano com a telemétrica Canon P (rosca M39) e estreia nas SLRs com a Canonflex.",["p","cflex"]],
[1961,"Canon","Canon 7: a telemétrica topo de linha da marca, com fotômetro embutido.",["c7"]],
[1965,"Canon","Canonet: telemétrica compacta de lente fixa que virou sucesso de vendas.",["ql17"]],
[1965,"Hasselblad","500 EL, a primeira Hasselblad motorizada, base das câmeras usadas nas missões Apollo.",["h500el"]],
[1966,"Canon","FT QL: primeira SLR Canon com medição de luz através da lente (TTL).",["ft"]],
[1969,"Pentax","Pentax 6×7: SLR de médio formato com cara de 35mm gigante.",["p67"]],
[1970,"Mamiya","RB67: médio formato 6×7 modular com fole de foco, padrão de estúdio por décadas.",["rb67"]],
[1971,"Nikon","Nikon F2 reforça a série F com mais robustez e motor drive.",["nf2"]],
[1971,"Canon","F-1: a primeira SLR profissional da Canon, com sistema FD completo e rival direta da F2.",["f1"]],
[1975,"Mamiya","Mamiya 645: SLR de médio formato 6×4,5 com 15 fotos por filme 120.",["m645"]],
[1976,"Canon","AE-1: primeira SLR com microprocessador e exposição automática. Vende milhões e popularizou a SLR.",["ae1"]],
[1977,"Nikon","Nikon FM: SLR mecânica compacta e resistente, popular entre entusiastas.",["nfm"]],
[1978,"Canon","A-1: primeira Canon com vários modos de exposição automática (programa, prioridade de tempo e de abertura).",["a1"]],
[1978,"Fujifilm","GW690: telemétrica 6×9 de lente fixa, apelidada de “Texas Leica”.",["gw690"]],
[1978,"Bronica","ETRS: sistema modular 6×4,5 com chassi e magazines intercambiáveis.",["etrs"]],
[1979,"Canon","AF35M: a primeira compacta de foco automático da Canon, origem da linha Sure Shot.",["af35m"]],
[1980,"Nikon","Nikon F3: design de Giugiaro e eletrônica confiável, câmera de campo dos profissionais por duas décadas.",["nf3"]],
[1983,"Nikon","Nikon FA: primeira câmera com medição matricial, que avalia a cena em várias zonas.",["nfa"]],
[1984,"Pentax","Pentax 645: médio formato 6×4,5 com sistema completo de lentes e acessórios.",["p645"]],
[1986,"Nikon","F-501: primeira SLR autofoco da Nikon, resposta ao pioneirismo da Minolta Maxxum 7000 (1985).",["nf501"]],
[1986,"Canon","Sure Shot Tele: compacta de foco automático com lente de duas focais, que dá nome à linha.",["sstele"]],
[1986,"Canon","T90: última e mais avançada SLR FD, desenhada por Luigi Colani. Seu desenho inspirou as EOS.",["t90"]],
[1987,"Canon","EOS 650: nasce o sistema EOS, com baioneta EF totalmente eletrônica. A Canon abandona o FD.",["e650"]],
[1988,"Nikon","Nikon F4: primeira F com autofoco, mantendo a baioneta F.",["nf4"]],
[1989,"Canon","EOS-1: topo da linha EOS profissional, concorrente da F4.",["eos1"]],
[1989,"Mamiya","Mamiya 6: telemétrica de médio formato com objetiva retrátil.",["mam6"]],
[1992,"Canon","EOS 5: autofoco controlado pelo olhar, o ponto de foco segue para onde você olha.",["e5"]],
[1995,"Canon","Sure Shot 80 Tele: compacta bifocal 38/80 mm, típica da linha Sure Shot dos anos 90.",["ss80"]],
[1995,"Fujifilm","GA645: primeira 645 compacta com autofoco e lente embutida.",["ga645"]],
[1996,"Nikon","Nikon F5: medição matricial 3D e 8 fps, a F de maior sucesso na ação.",["nf5"]],
[1999,"Nikon","Nikon D1: primeira DSLR profissional da Nikon, com 2,7 MP e preço bem abaixo das rivais.",["nd1"]],
[2000,"Canon","EOS D30: primeira DSLR Canon com sensor CMOS de desenvolvimento próprio (3,1 MP).",["d30"]],
[2000,"Canon","PowerShot G1: início da linha G de compactas avançadas, que existe até hoje.",["g1"]],
[2001,"Canon","EOS-1D: DSLR profissional de ação com 8 fps.",["1d"]],
[2002,"Canon","EOS-1Ds: a primeira DSLR full frame da Canon, com 11 MP.",["1ds"]],
[2003,"Canon","EOS 300D: a primeira DSLR de lente intercambiável abaixo de US$ 1.000.",["300d"]],
[2004,"Nikon","Nikon D70: DSLR de entrada de grande sucesso, rival da 300D e da 350D.",["nd70"]],
[2005,"Canon","EOS 5D: a primeira full frame “acessível”, com 12,8 MP.",["5d"]],
[2007,"Nikon","Nikon D3: estreia o formato FX (full frame) da Nikon, com ISO alto impressionante.",["nd3"]],
[2007,"Canon","EOS 40D: Live View chega à linha intermediária APS-C, com 10 MP e 6,5 fps.",["40d"]],
[2008,"Nikon","Nikon D90: primeira DSLR com gravação de vídeo (HD 720p).",["nd90"]],
[2008,"Canon","EOS 5D Mark II: vídeo Full HD em full frame, que atraiu o cinema independente.",["5d2"]],
[2010,"Pentax","645D: médio formato digital “acessível” (cerca de US$ 10 mil na estreia).",["p645d"]],
[2011,"Nikon","Nikon 1: a Nikon entra no mundo mirrorless com sensor de 1 polegada e encaixe próprio.",["nj1","nv1"]],
[2012,"Canon","EOS M: a primeira mirrorless Canon, APS-C com encaixe EF-M.",["m"]],
[2012,"Nikon","D800 (36 MP) e 5D Mark III duelam na full frame de alta resolução.",["nd800","5d3"]],
[2012,"Canon","EOS-1D X: une velocidade e full frame num só corpo profissional.",["1dx"]],
[2013,"Nikon","Nikon Df: visual retrô de F, com o sensor da D4 por dentro.",["ndf"]],
[2014,"Canon","PowerShot G7 X: compacta premium com sensor de 1 polegada e lente luminosa.",["g7x"]],
[2015,"Canon","EOS 5DS: 50 MP, a maior resolução em DSLR full frame na época.",["5ds"]],
[2016,"Hasselblad","X1D-50c: médio formato sem espelho, bem mais compacto que tudo antes.",["x1d"]],
[2017,"Fujifilm","GFX 50S: médio formato sem espelho com sensor 44×33 mm a preço mais baixo.",["gfx50s"]],
[2018,"Nikon","Nikon Z 7 e Z 6: full frame mirrorless com baioneta Z (boca de 55 mm).",["nz7","nz6"]],
[2018,"Canon","EOS R: full frame mirrorless com baioneta RF, mantendo compatibilidade via adaptador.",["r"]],
[2019,"Fujifilm","GFX 100: 100 MP em médio formato, com estabilização e AF por fase.",["gfx100"]],
[2020,"Canon","EOS R5: 45 MP, estabilização no corpo e vídeo 8K na mirrorless full frame.",["r5"]],
[2020,"Canon","EOS-1D X Mark III: apontada pela Canon como a sua última DSLR topo de linha.",["1dx3"]],
[2020,"Nikon","Nikon D6: a DSLR topo de linha mais recente da marca.",["nd6"]],
[2021,"Nikon","Nikon Z 9: topo de linha sem obturador mecânico.",["nz9"]],
[2021,"Canon","EOS R3: o controle de foco pelo olhar volta, agora num corpo mirrorless de ação.",["r3"]],
[2021,"Nikon","Nikon Z fc: APS-C retrô inspirada na FM2.",["nzfc"]],
[2022,"Canon","EOS R7 e R10: a Canon expande a linha APS-C no encaixe RF-S.",["r7","r10"]],
[2022,"Hasselblad","X2D 100C: 100 MP em médio formato sem espelho.",["x2d"]],
[2023,"Nikon","Nikon Z f: full frame retrô com visual da FM2.",["nzf"]],
[2024,"Canon","EOS R5 Mark II e EOS R1: a Canon atualiza o miolo de sua linha R.",["r5ii","r1"]],
[2024,"Nikon","Nikon Z6III: primeiro sensor parcialmente empilhado em uma Z de preço médio.",["nz6iii"]]
];

TLE.unshift(["1841–1900","As origens: casas de óptica e de comércio que anos depois dominariam o século XX, e a primeira câmera de rolo popular."],["1901–1929","Câmeras de caixa e de fole popularizam a fotografia. Em 1925 a Leica I prova que cabe uma câmera de qualidade no bolso."],["1930–1949","Telemétricas 35mm, a primeira SLR 35mm, as TLRs e o pós-guerra: o Japão começa a reconstruir sua indústria óptica."],["1950–1958","O Japão vira potência com Nikon, Canon e Asahi (Pentax), enquanto a Leica M3 e a Hasselblad definem o profissional."]);
TLD.unshift(
[1901,"Kodak","Brownie: a câmera de caixa, barata e simples, leva a fotografia às massas.",["brownie2"]],
[1912,"Kodak","Vest Pocket Kodak: câmera de fole que cabe no bolso do casaco e ficou famosa entre soldados na Primeira Guerra.",["vpk"]],
[1914,"Leica","Ur-Leica: Oskar Barnack constrói o protótipo da primeira câmera 35mm compacta.",["urleica"]],
[1925,"Leica","Leica I chega ao mercado e populariza o filme 35mm, que viraria o padrão da fotografia.",["leica1"]],
[1929,"Rollei","Rolleiflex Original: a TLR 6×6 que virou referência do médio formato portátil.",["rfx0"]],
[1932,"Leica","Leica II ganha telêmetro acoplado e passa a focar sobrepondo duas imagens.",["leica2"]],
[1932,"Zeiss Ikon","Contax I: telemétrica de alto nível da Zeiss Ikon, concorrente direta da Leica.",["contax1"]],
[1934,"Kodak","Kodak Retina: câmera de fole 35mm de qualidade, que lançou o cartucho 135.",["retina1"]],
[1936,"Canon","Hansa Canon: a primeira câmera 35mm da Canon, telemétrica no estilo Leica e Contax.",["hansa"]],
[1936,"Ihagee","Kine Exakta: a primeira SLR 35mm de produção.",["exakta"]],
[1939,"Argus","Argus C3, o \"tijolo\": 35mm barata e durável, uma das câmeras mais vendidas dos EUA.",["argusc3"]],
[1948,"Nikon","Nikon I: a primeira câmera da Nikon, telemétrica 35mm de formato 24×32 mm.",["nik1"]],
[1948,"Polaroid","Land Camera Model 95: a primeira câmera instantânea comercial.",["land95"]],
[1948,"Hasselblad","Hasselblad 1600F: a primeira câmera civil da Hasselblad, ancestral das séries 500.",["h1600f"]],
[1952,"Pentax","Asahiflex I: a primeira SLR 35mm japonesa.",["asahiflex"]],
[1954,"Leica","Leica M3: baioneta M e visor telemétrico luminoso, referência da fotografia de rua e do fotojornalismo.",["leicam3"]],
[1956,"URSS","Zorki 4: cópia soviética da Leica II, produzida em grande escala.",["zorki4"]]);
TLD.push(
[1959,"Olympus","Olympus Pen: câmera de meio quadro 35mm, que dobrava o número de fotos do filme.",["pen"]],
[1963,"Kodak","Instamatic: o cartucho 126 acaba com o carregamento difícil do filme.",["instamatic"]],
[1964,"Pentax","Spotmatic: SLR com medição de luz através da lente (TTL), que logo se difundiu pelas marcas.",["spotmatic"]],
[1964,"Leica","Leicaflex: a primeira SLR da Leica.",["leicaflex"]],
[1966,"Minolta","SR-T 101: SLR 35mm de construção firme e medição TTL, sucesso de vendas da Minolta.",["srt101"]],
[1966,"Yashica","Yashica Electro 35: telemétrica compacta de exposição automática.",["yelectro"]],
[1967,"Olympus","Olympus Trip 35: compacta de exposição automática vendida aos milhões.",["trip35"]],
[1972,"Olympus","OM-1: SLR pequena e leve que inaugurou uma tendência de miniaturização.",["om1"]],
[1972,"Polaroid","SX-70: SLR instantânea dobrável, sem papel para descartar.",["polsx70"]],
[1975,"Contax","Contax RTS: a Contax volta ao mercado em parceria com a Yashica, com lentes Zeiss.",["crts"]],
[1976,"Pentax","Pentax K1000: SLR mecânica simples que foi produzida por mais de duas décadas.",["k1000"]],
[1977,"Konica","Konica C35 AF: uma das primeiras compactas com autofoco a ter grande escala.",["konicac35af"]],
[1984,"Leica","Leica M6: telemétrica com fotômetro embutido, marco da linha M clássica.",["leicam6"]],
[1984,"URSS","LOMO LC-A: compacta soviética que deu origem ao movimento da lomografia.",["lomolca"]],
[1985,"Minolta","Maxxum 7000: SLR com autofoco integrado e motor no corpo, que obrigou o mercado a seguir.",["m7000"]],
[1991,"Kodak","Kodak DCS 100: uma das primeiras DSLRs comerciais, feita sobre um corpo Nikon F3.",["dcs100"]],
[1996,"Sony","Cyber-shot DSC-F1: a Sony estreia nas câmeras digitais.",["dscf1"]],
[2000,"Fujifilm","FinePix S1 Pro: a primeira DSLR da Fujifilm, sobre corpo Nikon.",["fs1pro"]],
[2003,"Olympus","Olympus E-1: a primeira DSLR do sistema Four Thirds.",["e1"]],
[2003,"Pentax","Pentax *ist D: a primeira DSLR da Pentax.",["istd"]],
[2006,"Leica","Leica M8: a primeira Leica M digital.",["leicam8"]],
[2006,"Sony","Alpha 100: a Sony entra nas DSLRs ao herdar o sistema da Minolta.",["a100"]],
[2008,"Panasonic","Lumix G1: a primeira mirrorless Micro 4/3 do mundo.",["pg1"]],
[2008,"Sigma","Sigma DP1: compacta de sensor APS-C Foveon.",["dp1"]],
[2009,"Olympus","PEN E-P1: a Micro 4/3 da Olympus, com visual de câmera clássica.",["ep1"]],
[2010,"Sony","NEX-5: mirrorless APS-C minúscula, que inaugurou o encaixe E.",["nex5"]],
[2010,"Fujifilm","X100: compacta de visor híbrido que lançou a linha X.",["x100"]],
[2012,"Fujifilm","X-Pro1: primeira Fujifilm X de lentes intercambiáveis.",["xpro1"]],
[2012,"Sony","RX100: compacta de bolso com sensor de 1 polegada.",["rx100"]],
[2012,"Olympus","OM-D E-M5: mirrorless com visor eletrônico e estabilização no sensor, no visual da OM-1.",["em5"]],
[2013,"Sony","Alpha 7 e 7R: as primeiras mirrorless full frame de lentes intercambiáveis.",["a7","a7r"]],
[2013,"Ricoh","Ricoh GR: compacta de sensor APS-C e lente de 28 mm, favorita na fotografia de rua.",["gr"]],
[2015,"Leica","Leica Q: compacta full frame com lente fixa Summilux 28 mm.",["leicaq"]],
[2016,"Pentax","Pentax K-1: primeira DSLR full frame da Pentax.",["k1"]],
[2017,"Sony","Alpha 9: sensor empilhado de full frame e rajada sem blackout.",["a9"]],
[2017,"Panasonic","Lumix GH5: referência em vídeo no sistema Micro 4/3.",["gh5"]],
[2018,"Fujifilm","X-T3: sensor X-Trans de quarta geração e vídeo 4K 60p.",["xt3"]],
[2019,"Panasonic","Lumix S1 e S1R: a Panasonic entra no full frame, em parceria no encaixe L.",["s1","s1r"]],
[2019,"Sigma","Sigma fp: full frame minúscula, que também filma.",["sigmafp"]],
[2021,"Sony","Alpha 1: a Sony reúne resolução, velocidade e vídeo no mesmo corpo.",["sa1"]],
[2022,"Olympus","OM System OM-1: a nova marca OM System assume as câmeras da antiga Olympus.",["omd1"]],
[2024,"Pentax","Pentax 17: meio quadro 35mm novo, quase meio século depois do último modelo do tipo.",["p17"]],
[2024,"Fujifilm","X100VI: a compacta retrô vira fenômeno de vendas.",["x100vi"]]);
CO.forEach(o=>{const f=C.filter(c=>c.b===o.b).sort((a,b)=>a.y-b.y)[0];TLD.push([o.y,o.b,"Fundação: "+o.n.replace(/\.$/,"")+". "+o.d,f?[f.id]:[]])});
TLD.sort((a,b)=>a[0]-b[0]);
const BO=["Canon","Nikon","Hasselblad","Mamiya","Pentax","Fujifilm","Bronica","Rollei","Contax"];let TB="";
function tlr(){const R=TLD.filter(e=>!TB||e[1]==TB),bs=[...new Set(TLD.map(e=>e[1]))].sort((a,b)=>Object.keys(BR).indexOf(a)-Object.keys(BR).indexOf(b)),cc=id=>{const c=B[id];return c?`<button class="cc" data-tg="${id}" style="--b:${BR[c.b]}">${MY.has(id)?"★ ":""}${c.n}<small>${c.y}</small></button>`:""};
let h=`<div class="gw"><h2>Linha do tempo</h2><p class="sub">Marcos que moldaram cada marca, em resumo, com as fundações das empresas. Toque numa câmera para vê-la no mapa.</p><div class="grp tlf"><button class="tf" data-tb="" aria-pressed="${!TB}" style="--c:#475569">Todas</button>${bs.map(b=>`<button class="tf" data-tb="${b}" aria-pressed="${TB==b}" style="--c:${BR[b]}">${b}</button>`).join("")}</div>`;
TLE.forEach(([d,t],i)=>{const a=i?+TLE[i][0].slice(0,4):0,y0=+d.slice(0,4),y1=i==TLE.length-1?3000:+TLE[i+1][0].slice(0,4)-1,es=R.filter(e=>e[0]>=y0&&e[0]<=y1);if(!es.length)return;h+=`<h3 class="dc"><span>${d}</span><small>${t}</small></h3>`+es.map(e=>`<article class="te" style="--b:${BR[e[1]]}"><div class="ty">${e[0]}</div><div class="tc"><span class="tbn">${e[1]}</span><p>${e[2]}</p><div class="tch">${e[3].map(cc).join("")}</div></div></article>`).join("")});
$("#tl").innerHTML=h+"</div>"}
function goCam(id){const c=B[id];if(!c)return;tab("tree");if(!ok(c))$("#clr").click();setTimeout(()=>{pick(id);center(id,true)},90)}
document.addEventListener("click",e=>{const g=e.target.closest("[data-tg]"),b=e.target.closest("[data-tb]");if(g)goCam(g.dataset.tg);else if(b){TB=b.dataset.tb;const y=$("#tl").scrollTop;tlr();$("#tl").scrollTop=y}});
chips();bar();guide();tlr();
const H=$("#hero"),cu=(t,n)=>{t.textContent=n;const s=performance.now();requestAnimationFrame(function f(now){const p=Math.min(1,Math.max(0,(now-s)/1100));t.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})};
const at=el=>{const r=el.getBoundingClientRect();H.style.setProperty("--x",r.left+r.width/2+"px");H.style.setProperty("--y",r.top+r.height/2+"px")};
$("#open").onclick=e=>{at(e.currentTarget);$("#app").classList.remove("hide");$("#tree").classList.add("pre");loadUrl();layout();build();upd();if(sel){info();setTimeout(()=>center(sel,true),450)}cu($("#tot"),C.length);document.body.classList.remove("lk");H.classList.add("out");setTimeout(()=>H.classList.add("gone"),1250);setTimeout(()=>$("#tree").classList.remove("pre"),850)};
$("#home").onclick=e=>{at(e.currentTarget);document.body.classList.add("lk");H.classList.remove("gone");scrollTo(0,0);requestAnimationFrame(()=>requestAnimationFrame(()=>H.classList.remove("out")))};
H.addEventListener("pointermove",e=>{H.style.setProperty("--mx",(e.clientX/innerWidth-.5)*2);H.style.setProperty("--my",(e.clientY/innerHeight-.5)*2)});
/* contadores da tela inicial: ver 12-visual.js (heroCounters) */
$("#ncat").textContent=CAT.length;{const t=$("#tot"),n=C.length,s=performance.now();t.textContent=n;requestAnimationFrame(function f(now){const p=Math.min(1,Math.max(0,(now-s)/1100));t.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})}
{const t=$("#tree");let d=null,mv=false;t.addEventListener("pointerdown",e=>{if(e.pointerType=="mouse"&&e.button==0)d={x:e.clientX,y:e.clientY,l:t.scrollLeft,t:t.scrollTop}});
addEventListener("pointermove",e=>{if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(!mv&&Math.hypot(dx,dy)>4){mv=true;t.classList.add("dg")}if(mv){t.scrollLeft=d.l-dx;t.scrollTop=d.t-dy}});
addEventListener("pointerup",()=>{if(mv)setTimeout(()=>{mv=false},0);d=null;t.classList.remove("dg")});
t.addEventListener("click",e=>{if(mv){e.stopPropagation();e.preventDefault()}},true)}

function chrome(){const t=$("#tree"),sl=t.scrollLeft,st=t.scrollTop;let r="";for(let y=1910;y<=2020;y+=10){const x=(X0+(y-Y0)*PX)*Z-sl;if(x>-20&&x<t.clientWidth+20)r+=`<span style="left:${x}px" title="Ir para ${y}">${y}</span>`}$("#rul").innerHTML=r;
let l="";{const bt=26+FB[0]*Z-st,bh=FB[1]*Z;if(bh>=26&&bt+bh>=30&&bt<=t.clientHeight)l+=`<b style="top:${Math.max(30,Math.min(bt+4,bt+bh-26))}px;--c:#64748b">Fundação das marcas · ${CO.length}</b>`}CAT.forEach((c,i)=>{const top=26+LY[i][0]*Z-st,hh=LY[i][1]*Z;if(hh<26||top+hh<30||top>t.clientHeight)return;l+=`<b style="top:${Math.max(30,Math.min(top+4,top+hh-26))}px;--c:${c[1]}">${c[0]}</b>`});$("#lab").innerHTML=l}
function mini(){const s=$("#mms");if(!s)return;let g="";C.forEach(c=>{const m=ok(c);if(S.hide&&!m)return;g+=`<circle cx="${c.x+NW/2}" cy="${c.cy+NH/2}" r="14" fill="${BR[c.b]}" opacity="${m?.9:.15}"/>`});s.setAttribute("viewBox",`0 0 ${W} ${yy+8}`);s.innerHTML=g+'<rect class="vp" id="vp"/>';mmv()}
function mmv(){const t=$("#tree"),v=$("#vp");if(!v)return;v.setAttribute("x",t.scrollLeft/Z);v.setAttribute("y",Math.max(0,(t.scrollTop-26)/Z));v.setAttribute("width",t.clientWidth/Z);v.setAttribute("height",t.clientHeight/Z)}
function zoom(z,fx,fy){const t=$("#tree");z=Math.max(.3,Math.min(2.2,z));if(Math.abs(z-Z)<.002)return;fx=fx==null?t.clientWidth/2:fx;fy=fy==null?t.clientHeight/2:fy;const r=z/Z,cx=t.scrollLeft+fx,cy=t.scrollTop+fy;Z=z;const sv=t.querySelector("svg");sv.setAttribute("width",W*Z);sv.setAttribute("height",(yy+8)*Z);t.scrollLeft=cx*r-fx;t.scrollTop=cy*r-fy;chrome();mmv()}
function zm(d){const t=$("#tree");if(d==0)zoom(t.clientWidth/W);else zoom(d>0?Z*1.25:Z/1.25)}
function center(id,f){const c=B[id],t=$("#tree");if(!c||c.cy==null||(S.hide&&!ok(c)))return;const pw=sel&&innerWidth>=960?364:0,ph=sel&&innerWidth<960?t.clientHeight*.44:0,vw=t.clientWidth-pw,vh=t.clientHeight-ph,nx=(c.x+NW/2)*Z-t.scrollLeft,ny=26+(c.cy+NH/2)*Z-t.scrollTop;if(!f&&nx>vw*.12&&nx<vw*.88&&ny>vh*.15&&ny<vh*.85)return;t.scrollTo({left:(c.x+NW/2)*Z-vw/2,top:26+(c.cy+NH/2)*Z-vh/2,behavior:"smooth"})}
function jump(y){$("#tree").scrollTo({left:(X0+(y-Y0)*PX)*Z-110,behavior:"smooth"})}
{const t=$("#tree");t.addEventListener("scroll",()=>requestAnimationFrame(()=>{chrome();mmv()}),{passive:true});
t.addEventListener("wheel",e=>{if(!e.ctrlKey)return;e.preventDefault();const r=t.getBoundingClientRect();zoom(Z*(e.deltaY<0?1.1:1/1.1),e.clientX-r.left,e.clientY-r.top)},{passive:false});
let d0=0,z0=1;const di=e=>Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
t.addEventListener("touchstart",e=>{if(e.touches.length==2){d0=di(e);z0=Z}},{passive:true});
t.addEventListener("touchmove",e=>{if(e.touches.length==2&&d0){e.preventDefault();zoom(z0*di(e)/d0)}},{passive:false});
t.addEventListener("touchend",()=>{d0=0});
const m=$("#mm");let dn=false;const mv=e=>{const r=$("#mms").getBoundingClientRect();t.scrollLeft=(e.clientX-r.left)/r.width*W*Z-t.clientWidth/2;t.scrollTop=26+(e.clientY-r.top)/r.height*(yy+8)*Z-t.clientHeight/2};
m.addEventListener("pointerdown",e=>{dn=true;m.setPointerCapture(e.pointerId);mv(e)});m.addEventListener("pointermove",e=>{if(dn)mv(e)});m.addEventListener("pointerup",()=>{dn=false})}

function nav(e){if(!sel||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.ctrlKey||e.metaKey||!$("#modal").hidden)return;const c=B[sel];let to=null;
if(e.key=="ArrowLeft")to=c.p;else if(e.key=="ArrowRight"){const k=C.find(x=>x.p===sel);to=k&&k.id}
else if(e.key=="ArrowUp"||e.key=="ArrowDown"){const s=c.p?C.filter(x=>x.p===c.p):[];if(s.length>1){const i=s.findIndex(x=>x.id===sel);to=s[(i+(e.key=="ArrowDown"?1:s.length-1))%s.length].id}}
else if(e.key=="r"||e.key=="R"){to=RV[sel]&&RV[sel][0]}
if(to&&B[to]){e.preventDefault();pick(to)}}
function enc(){const q=new URLSearchParams();if(sel)q.set("s",sel);if(S.t.length)q.set("q",S.t.join(" "));if(S.c.size)q.set("c",[...S.c].join(","));if(S.f.size)q.set("f",[...S.f].join("|"));if(S.r.size)q.set("r",[...S.r].join(""));if(S.rr.size)q.set("rr",[...S.rr].join(""));if(S.m.size)q.set("m",[...S.m].join(","));if(S.v.size)q.set("v","1");if(S.mt.size)q.set("mt",[...S.mt].join("|"));if(S.mn)q.set("mn","1");if(S.hide)q.set("h","1");if(S.sp)q.set("sp","1");if(S.a!=YMIN||S.b!=YMAX)q.set("y",S.a+"-"+S.b);if(Math.abs(Z-1)>.01)q.set("z",Z.toFixed(2));if(window.__ct&&window.__ct!="tree")q.set("t",window.__ct);return q.toString()}
function saveUrl(){try{history.replaceState(null,"","#"+enc())}catch(e){}}
function syncChips(){document.querySelectorAll(".ch[data-s]").forEach(b=>{const s=b.dataset.s,k=b.dataset.k;let on=false;if(s=="c")on=S.c.has(+k);else if(s=="f"||s=="r"||s=="rr"||s=="m"||s=="mt")on=S[s].has(k);else if(s=="v")on=S.v.size>0;else on=!!S[s];b.setAttribute("aria-pressed",on)})}
function loadUrl(){let q;try{if(!location.hash||location.hash.length<2)return;q=new URLSearchParams(location.hash.slice(1))}catch(e){return}
S.t=(q.get("q")||"").split(" ").filter(Boolean);$("#q").value=S.t.join(" ");S.c=new Set((q.get("c")||"").split(",").filter(x=>/^[0-7]$/.test(x)).map(Number));S.f=new Set((q.get("f")||"").split("|").filter(Boolean));S.r=new Set((q.get("r")||"").split("").filter(Boolean));S.rr=new Set((q.get("rr")||"").split("").filter(x=>/[1-5]/.test(x)));S.m=new Set((q.get("m")||"").split(",").filter(Boolean));S.v=new Set(q.get("v")?["1"]:[]);S.mt=new Set((q.get("mt")||"").split("|").filter(Boolean));S.mn=!!q.get("mn");S.hide=!!q.get("h");S.sp=!!q.get("sp");
const y=(q.get("y")||YMIN+"-"+YMAX).split("-").map(Number);S.a=y[0]||YMIN;S.b=y[1]||YMAX;$("#y0").value=S.a;$("#y1").value=S.b;$("#yl").textContent=S.a+"–"+S.b;Z=Math.max(.3,Math.min(2.2,parseFloat(q.get("z"))||1));const s=q.get("s");sel=s&&B[s]?s:null;syncChips()}
function cpl(){const u=location.href,done=()=>toast("Link copiado");if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(done,()=>prompt("Copie o link:",u));else prompt("Copie o link:",u)}
