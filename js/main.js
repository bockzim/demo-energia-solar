/* Landing: renderiza o conteúdo de data/content.json (editável pelo painel /admin) e liga as interações. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const brl=n=>Number(n).toLocaleString("pt-BR",{style:"currency",currency:"BRL",maximumFractionDigits:0}),nf=(n,d=0)=>Number(n).toLocaleString("pt-BR",{minimumFractionDigits:d,maximumFractionDigits:d});
const get=(o,p)=>p.split(".").reduce((a,k)=>a==null?a:a[k],o);
const isPrev=new URLSearchParams(location.search).has("preview");
const TIPOS={residencial:"Residencial",comercial:"Comercial e indústria",rural:"Rural e usinas"};
let C=null,filtro="todos",pcur=null,io=null,sio=null;
const waNum=()=>String((C.empresa.whatsapp||"").replace(/\D/g,"")),waBase=()=>"https://wa.me/"+waNum();
function waLink(msg){const o=Track.utm,orig=o.utm_source?`\n(Origem: ${o.utm_source}${o.utm_medium?"/"+o.utm_medium:""})`:"";return waBase()+"?text="+encodeURIComponent(msg+orig)}
async function boot(){let data=null;
 try{const r=await fetch("data/content.json",{cache:"no-cache"});if(!r.ok)throw new Error(r.status);data=await r.json()}
 catch(e){if(window.__CONTENT__){data=window.__CONTENT__;console.warn("data/content.json indisponível: usando o conteúdo embutido (js/fallback.js).");if(location.protocol==="file:")localWarn()}}
 if(!data){const b=document.createElement("div");b.className="localw";b.textContent="Não foi possível carregar o conteúdo do site. Atualize a página.";document.body.prepend(b);return}
 C=data;
 render(C);
 if(isPrev)addEventListener("message",e=>{if(e.origin===location.origin&&e.data&&e.data.type==="solar-preview"){C=e.data.data;render(C,true)}});
}
function localWarn(){const b=document.createElement("div");b.className="localw";b.innerHTML="Prévia local: exibindo o conteúdo padrão do projeto. O conteúdo editado no painel aparece no site publicado. <button type=\"button\" aria-label=\"Fechar aviso\">×</button>";b.querySelector("button").onclick=()=>b.remove();document.body.prepend(b)}
function render(C,quick){
 $$("[data-t]").forEach(el=>{const v=get(C,el.dataset.t);if(typeof v==="string")el.textContent=v});
 $$("[data-wa]").forEach(a=>{a.href=waLink(a.dataset.wa);a.target="_blank";a.rel="noopener"});
 $$("[data-mail]").forEach(a=>a.href="mailto:"+C.empresa.email);$$("[data-ig]").forEach(a=>a.href=C.empresa.instagram);
 if(C.tema&&C.tema.destaque)document.documentElement.style.setProperty("--ac",C.tema.destaque);
 if(C.seo){document.title=C.seo.titulo;const m=$('meta[name=description]');m&&m.setAttribute("content",C.seo.descricao)}
 ld(C);stats(C,quick);
 $("#selos").innerHTML=C.selos.map(s=>`<li>${esc(s)}</li>`).join("");
 $("#passos").innerHTML=C.passos.map(p=>`<li><div><h3>${esc(p.t)}</h3><p>${esc(p.d)}</p><span class="prazo">${esc(p.prazo)}</span></div></li>`).join("");
 $("#bgrid").innerHTML=C.beneficios.map((b,i)=>`<div class="card reveal"><span class="bi">${["R$","⌂","↗","☀"][i%4]}</span><h3>${esc(b.t)}</h3><p>${esc(b.d)}</p></div>`).join("");
 $("#dep").innerHTML=C.depoimentos.map(d=>`<figure class="card reveal"><div class="stars" aria-label="5 estrelas">★★★★★</div><blockquote>“${esc(d.texto)}”</blockquote><figcaption><b>${esc(d.nome)}</b><span>${esc(d.papel)}</span></figcaption></figure>`).join("");
 $("#faqL").innerHTML=C.faq.map((f,i)=>`<details${i===0?" open":""}><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("");
 projetos(C);Sim.init(C,waBase());Track.init(C.analytics);reveal();
}
function ld(C){let s=$("#ld");if(!s){s=document.createElement("script");s.type="application/ld+json";s.id="ld";document.head.appendChild(s)}
 s.textContent=JSON.stringify({"@context":"https://schema.org","@type":"LocalBusiness",name:C.empresa.nome,description:C.empresa.slogan,telephone:"+"+waNum(),email:C.empresa.email,address:{"@type":"PostalAddress",streetAddress:C.empresa.endereco,addressLocality:C.empresa.cidade,addressCountry:"BR"},sameAs:[C.empresa.instagram],openingHours:C.empresa.horario})}
function stats(C,quick){const g=$("#stats");g.innerHTML=C.stats.map(s=>`<div class="stat"><b data-v="${s.valor}" data-d="${s.dec||0}" data-s="${esc(s.sufixo||"")}">${quick?nf(s.valor,s.dec||0)+esc(s.sufixo||""):"0"}</b><span>${esc(s.rotulo)}</span></div>`).join("");
 if(quick)return;sio&&sio.disconnect();sio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;sio.unobserve(e.target);const b=e.target,end=+b.dataset.v,d=+b.dataset.d;let t0=null;const f=t=>{t0??=t;const p=Math.min((t-t0)/1400,1);b.textContent=nf(end*(1-Math.pow(1-p,3)),d)+b.dataset.s;if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}),{threshold:.6});$$("#stats b").forEach(b=>sio.observe(b))}
function projetos(C){const tipos=[...new Set(C.projetos.map(p=>p.tipo))];if(filtro!=="todos"&&!tipos.includes(filtro))filtro="todos";
 $("#chips").innerHTML=[["todos","Todos"],...tipos.map(t=>[t,TIPOS[t]||t])].map(([k,l])=>`<button type="button" data-f="${esc(k)}" aria-pressed="${k===filtro}">${esc(l)}</button>`).join("");
 $("#pgrid").innerHTML=C.projetos.map((p,i)=>({p,i})).filter(({p})=>filtro==="todos"||p.tipo===filtro).map(({p,i})=>`<button type="button" class="pcard reveal" data-i="${i}"><div class="im"><img src="${esc(p.imagens[0]||"")}" alt="${esc(p.titulo)}" loading="lazy" decoding="async"><span class="tag">${esc(TIPOS[p.tipo]||p.tipo)}</span></div><div class="bd"><h3>${esc(p.titulo)}</h3><div class="m"><span>${nf(p.kwp,p.kwp%1?2:0)} kWp</span><span>${esc(p.cidade)}</span></div><span class="eco">Economia de ${brl(p.economia)}/mês</span></div></button>`).join("")}
function openP(i){const p=C.projetos[i];if(!p)return;pcur=i;const im=p.imagens.length?p.imagens:[""];
 $("#pjB").innerHTML=`<div class="pd"><div class="pd-g"><img class="main" id="pdM" src="${esc(im[0])}" alt="${esc(p.titulo)}"><div class="pd-t">${im.map((u,k)=>`<button type="button" data-k="${k}" aria-current="${k===0}" aria-label="Foto ${k+1}"><img src="${esc(u)}" alt=""></button>`).join("")}</div></div>
 <div class="pd-i"><span class="pill">${esc(TIPOS[p.tipo]||p.tipo)}</span><h3>${esc(p.titulo)}</h3><p class="muted">${esc(p.descricao)}</p>
 <dl class="spec"><div><dt>Potência</dt><dd>${nf(p.kwp,p.kwp%1?2:0)} kWp</dd></div><div><dt>Painéis</dt><dd>${p.placas}</dd></div><div><dt>Geração</dt><dd>${nf(p.geracao)} kWh/mês</dd></div><div><dt>Economia</dt><dd>${brl(p.economia)}/mês</dd></div><div><dt>Local</dt><dd>${esc(p.cidade)}</dd></div><div><dt>Ano</dt><dd>${p.ano}</dd></div></dl>
 <a class="btn btn-w" target="_blank" rel="noopener" data-track="projeto_whatsapp" href="${waLink("Olá! Vi o projeto \""+p.titulo+"\" no site e quero uma proposta parecida.")}">Quero um projeto assim</a></div></div>`;
 $("#pj").showModal();window.Track&&Track.event("projeto_aberto",{projeto:p.id})}
$("#chips").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;filtro=b.dataset.f;projetos(C);reveal()});
$("#pgrid").addEventListener("click",e=>{const b=e.target.closest(".pcard");if(b)openP(+b.dataset.i)});
$("#pjB").addEventListener("click",e=>{const t=e.target.closest(".pd-t button");if(!t)return;const p=C.projetos[pcur];$("#pdM").src=p.imagens[+t.dataset.k];$$(".pd-t button").forEach(b=>b.setAttribute("aria-current",b===t))});
$("#pjX").onclick=()=>$("#pj").close();$("#pj").addEventListener("click",e=>{if(e.target.id==="pj")e.target.close()});
function reveal(){io&&io.disconnect();io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.12});$$(".reveal:not(.in)").forEach(e=>io.observe(e))}
// menu, cabeçalho, barra fixa, rastreio de cliques
const burger=$("#burger"),mm=$("#mm"),setMenu=o=>{mm.classList.toggle("open",o);burger.setAttribute("aria-expanded",o);document.body.style.overflow=o?"hidden":""};
burger.onclick=()=>setMenu(!mm.classList.contains("open"));$$("#mm a").forEach(a=>a.onclick=()=>setMenu(false));addEventListener("keydown",e=>{if(e.key==="Escape")setMenu(false)});
const hdr=$("#hdr"),onS=()=>hdr.classList.toggle("s",scrollY>20);addEventListener("scroll",onS,{passive:true});onS();
new IntersectionObserver(es=>es.forEach(e=>$("#stk").classList.toggle("hide",e.isIntersecting)),{threshold:.1}).observe($("#contato"));
document.addEventListener("click",e=>{const a=e.target.closest("[data-track]");if(a&&window.Track)Track.event(a.dataset.track)});
// formulário -> WhatsApp
$("#form").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.target),n=(f.get("n")||"").trim(),w=String(f.get("w")||"").replace(/\D/g,"");
 if(!n||w.length<10){$("#fErr").hidden=false;return}$("#fErr").hidden=true;const s=Sim.last();
 const msg=`Olá! Sou ${n} (${f.get("w")}), de ${f.get("c")||"—"}. Imóvel: ${f.get("t")}. Conta de luz: ${f.get("v")}. Quero uma proposta de energia solar.`+(s?`\n(Simulação: ${nf(s.kwp,2)} kWp, economia de ${brl(s.eco)}/mês)`:"");
 Track.event("lead_submit");window.open(waLink(msg),"_blank","noopener")});
// gerador ilustrativo (hero)
(function(){const tot=6.6*5*.78,h=new Date().getHours()+new Date().getMinutes()/60,f=h<6?1:h>18?1:(1-Math.cos(Math.PI*(h-6)/12))/2,target=tot*f;if(h<6){const s=$(".live-n small");s&&(s.textContent=" kWh gerados ontem")}
 const pts=[];for(let t=6;t<=18;t+=.5)pts.push([300*(t-6)/12,84-70*Math.sin(Math.PI*(t-6)/12)]);const line=pts.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+","+p[1].toFixed(1)).join("");
 $("#lgL").setAttribute("d",line);$("#lgA").setAttribute("d",line+"L300,90L0,90Z");const tc=Math.min(18,Math.max(6,h));$("#lgD").setAttribute("cx",300*(tc-6)/12);$("#lgD").setAttribute("cy",84-70*Math.sin(Math.PI*(tc-6)/12));
 const n=$("#liveN");if(matchMedia("(prefers-reduced-motion:reduce)").matches){n.textContent=nf(target,1);return}let t0=null;const a=t=>{t0??=t;const p=Math.min((t-t0)/1400,1);n.textContent=nf(target*(1-Math.pow(1-p,3)),1);if(p<1)requestAnimationFrame(a)};requestAnimationFrame(a)})();
// consentimento
if(!isPrev&&Track.status()===null){const c=$("#consent");c.hidden=false;$("#cYes").onclick=()=>{Track.consent(true);c.hidden=true};$("#cNo").onclick=()=>{Track.consent(false);c.hidden=true}}
boot();
