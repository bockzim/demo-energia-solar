/* Painel de edição 100% front-end: lê e grava data/content.json (e fotos) direto no repositório via API do GitHub. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const b64=s=>{let x="";new TextEncoder().encode(s).forEach(c=>x+=String.fromCharCode(c));return btoa(x)};
const unb64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\n/g,"")),c=>c.charCodeAt(0)));
const blobB64=async b=>{const u=new Uint8Array(await b.arrayBuffer());let s="";for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
const slug=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"item";
const S={repo:"",branch:"main",token:"",sha:"",C:null,orig:"",pending:{},lib:[],tab:"empresa"};
const API=window.GH_API||"https://api.github.com";
async function gh(path,opt={}){const r=await fetch(API+path,{...opt,headers:{Accept:"application/vnd.github+json",Authorization:"Bearer "+S.token,"X-GitHub-Api-Version":"2022-11-28",...(opt.headers||{})}});
 if(!r.ok){let m="";try{m=(await r.json()).message}catch(e){}const e=new Error(r.status===401?"Chave inválida ou expirada.":r.status===404?"Repositório, branch ou arquivo não encontrado (confira o nome e as permissões da chave).":r.status===409||r.status===422?"O conteúdo mudou no GitHub desde que você abriu o painel. Recarregue a página e tente de novo.":(m||"Erro "+r.status));e.status=r.status;throw e}return r.json()}
const getFile=(p,ref)=>gh(`/repos/${S.repo}/contents/${p}?ref=${encodeURIComponent(ref||S.branch)}`);
const putFile=(p,content,sha,msg)=>gh(`/repos/${S.repo}/contents/${p}`,{method:"PUT",body:JSON.stringify({message:msg,content,branch:S.branch,...(sha?{sha}:{})})});
function toast(m,bad){const t=$("#toast");t.textContent=m;t.className="toast on"+(bad?" bad":"");clearTimeout(toast.t);toast.t=setTimeout(()=>t.className="toast",bad?6000:4200)}
// ===== esquema dos formulários =====
const F=(k,l,t="text",o={})=>({k,l,t,...o});
const TIPOS=[["residencial","Residencial"],["comercial","Comercial e indústria"],["rural","Rural e usinas"]];
const TABS=[
 {id:"empresa",t:"Empresa",b:[{h:"Dados da empresa",f:[F("empresa.nome","Nome da empresa"),F("empresa.slogan","Slogan"),F("empresa.whatsapp","WhatsApp (só números, com 55 e DDD)","tel",{h:"Exemplo: 5524999999999. É para este número que vão todos os contatos do site."}),F("empresa.telefone","Telefone exibido"),F("empresa.email","E-mail","email"),F("empresa.endereco","Endereço"),F("empresa.cidade","Cidade / UF"),F("empresa.horario","Horário de atendimento"),F("empresa.instagram","Link do Instagram","url"),F("empresa.cnpj","CNPJ"),F("empresa.crea","Registro CREA"),F("tema.destaque","Cor de destaque do site","color")]}]},
 {id:"topo",t:"Topo do site",b:[{h:"Chamada principal",f:[F("hero.selo","Frase pequena acima do título"),F("hero.a","Título (início)"),F("hero.b","Destaque colorido"),F("hero.c","Título (fim)"),F("hero.sub","Texto de apoio","area"),F("hero.cta1","Texto do botão principal"),F("hero.cta2","Texto do botão do WhatsApp")]}]},
 {id:"numeros",t:"Números e selos",b:[{h:"Números em destaque",l:{p:"stats",nome:"número",ti:i=>`${i.valor}${i.sufixo||""} ${i.rotulo||""}`,it:[F("valor","Valor","number"),F("dec","Casas decimais","number"),F("sufixo","Sufixo (ex.: +, MWp, anos)"),F("rotulo","Descrição")],blank:{valor:0,dec:0,sufixo:"",rotulo:"novo número"}}},{h:"Selos de confiança",l:{p:"selos",nome:"selo",str:1,blank:"Novo selo"}}]},
 {id:"projetos",t:"Projetos",b:[{h:"Portfólio",help:"A primeira foto é a capa do projeto. Fotos novas são otimizadas automaticamente.",l:{p:"projetos",nome:"projeto",ti:i=>i.titulo,it:[F("titulo","Título"),F("tipo","Tipo","sel",{o:TIPOS}),F("cidade","Cidade / UF"),F("kwp","Potência (kWp)","number"),F("placas","Número de painéis","number"),F("geracao","Geração (kWh/mês)","number"),F("economia","Economia (R$/mês)","number"),F("ano","Ano","number"),F("descricao","Descrição","area"),F("imagens","Fotos","imgs")],blank:{id:"",titulo:"Novo projeto",tipo:"residencial",cidade:"",kwp:0,placas:0,geracao:0,economia:0,ano:new Date().getFullYear(),descricao:"",imagens:[]}}}]},
 {id:"como",t:"Como funciona",b:[{h:"Etapas",l:{p:"passos",nome:"etapa",ti:i=>i.t,it:[F("t","Título"),F("d","Descrição","area"),F("prazo","Prazo")],blank:{t:"Nova etapa",d:"",prazo:""}}}]},
 {id:"benef",t:"Benefícios",b:[{h:"Benefícios",l:{p:"beneficios",nome:"benefício",ti:i=>i.t,it:[F("t","Título"),F("d","Descrição","area")],blank:{t:"Novo benefício",d:""}}}]},
 {id:"dep",t:"Depoimentos",b:[{h:"Depoimentos",help:"Use apenas depoimentos reais e autorizados pelos clientes.",l:{p:"depoimentos",nome:"depoimento",ti:i=>i.nome,it:[F("nome","Nome"),F("papel","Cargo ou local"),F("texto","Depoimento","area")],blank:{nome:"Nome do cliente",papel:"",texto:""}}}]},
 {id:"faq",t:"Dúvidas",b:[{h:"Perguntas frequentes",l:{p:"faq",nome:"pergunta",ti:i=>i.q,it:[F("q","Pergunta"),F("a","Resposta","area")],blank:{q:"Nova pergunta",a:""}}}]},
 {id:"sim",t:"Simulador",b:[{h:"Parâmetros de cálculo",help:"Estes valores alimentam as estimativas do simulador. Ajuste com os dados reais da empresa.",f:[F("sim.tarifa","Tarifa de energia (R$/kWh)","number"),F("sim.taxaMin","Taxa mínima (kWh/mês)","number"),F("sim.potenciaPainel","Potência do painel (W)","number"),F("sim.precoKwp","Preço médio por kWp (R$)","number"),F("sim.reajuste","Reajuste anual da tarifa (%)","number"),F("sim.degradacao","Perda anual dos painéis (%)","number"),F("sim.eficiencia","Eficiência do sistema (%)","number")]},{h:"Irradiação por região",help:"HSP = horas de sol pleno por dia (média anual).",l:{p:"sim.regioes",nome:"região",ti:i=>i.nome,it:[F("nome","Região"),F("hsp","HSP (kWh/m²/dia)","number")],blank:{nome:"Nova região",hsp:5}}}]},
 {id:"seo",t:"SEO e medição",b:[{h:"Google e redes",f:[F("seo.titulo","Título da página (aparece no Google)"),F("seo.descricao","Descrição para o Google","area"),F("analytics.ga4","ID do Google Analytics 4 (G-XXXXXXX)"),F("analytics.metaPixel","ID do Meta Pixel")]}]}
];
const getP=(o,p)=>p.split(".").reduce((a,k)=>a==null?a:a[k],o);
function setP(o,p,v){const k=p.split(".");let a=o;for(let i=0;i<k.length-1;i++)a=a[k[i]];a[k[k.length-1]]=v}
const imgSrc=p=>S.pending[p]?S.pending[p].url:(/^(blob:|https?:)/.test(p)?p:"../"+p);
function fld(f,path,v){const i=`data-p="${esc(path)}" data-t="${f.t}"`;
 if(f.t==="area")return`<label>${f.l}<textarea rows="3" ${i}>${esc(v)}</textarea></label>`;
 if(f.t==="sel")return`<label>${f.l}<select ${i}>${f.o.map(([k,l])=>`<option value="${k}"${k===v?" selected":""}>${l}</option>`).join("")}</select></label>`;
 if(f.t==="color")return`<label>${f.l}<input type="color" ${i} value="${esc(v||"#FFA41B")}"></label>`;
 if(f.t==="imgs")return`<div><b class="lblb">${f.l}</b><div class="imgs">${(v||[]).map((u,k)=>`<div class="thumb"><img src="${esc(imgSrc(u))}" alt=""><button type="button" class="rm" data-a="imgdel" data-p="${esc(path)}" data-k="${k}" aria-label="Remover foto">✕</button>${k?`<button type="button" class="cv" data-a="imgcap" data-p="${esc(path)}" data-k="${k}">Tornar capa</button>`:'<span class="cap">Capa</span>'}</div>`).join("")}</div>
  <div class="addimg"><label class="fileb">+ Enviar foto<input type="file" accept="image/*" multiple hidden data-up="${esc(path)}"></label><select data-lib="${esc(path)}"><option value="">Escolher da biblioteca…</option>${S.lib.map(p=>`<option value="${esc(p)}">${esc(p.split("/").pop())}</option>`).join("")}</select></div></div>`;
 return`<label>${f.l}<input ${i} type="${f.t==="email"?"email":f.t==="url"?"url":"text"}" ${f.t==="number"?'inputmode="decimal"':""} value="${esc(v)}">${f.h?`<small class="muted">${f.h}</small>`:""}</label>`}
function listHTML(l){const arr=getP(S.C,l.p)||[];
 return arr.map((it,i)=>{const bp=`${l.p}.${i}`;
  const body=l.str?`<label>Texto<input data-p="${bp}" data-t="text" value="${esc(it)}"></label>`:`<div class="grid2">${l.it.map(f=>f.t==="area"||f.t==="imgs"?`<div style="grid-column:1/-1">${fld(f,`${bp}.${f.k}`,it[f.k])}</div>`:fld(f,`${bp}.${f.k}`,it[f.k])).join("")}</div>`;
  return`<details class="item" data-k="${bp}"${arr.length===1?" open":""}><summary><span>${esc(l.str?it:(l.ti(it)||"(sem título)"))}</span><span class="muted">${i+1}/${arr.length}</span></summary><div class="body">${body}<div class="ops"><button type="button" data-a="up" data-l="${l.p}" data-i="${i}"${i?"":" disabled"}>↑ Subir</button><button type="button" data-a="down" data-l="${l.p}" data-i="${i}"${i<arr.length-1?"":" disabled"}>↓ Descer</button><button type="button" class="danger" data-a="del" data-l="${l.p}" data-i="${i}">Excluir</button></div></div></details>`}).join("")+`<button type="button" data-a="add" data-l="${l.p}">+ Adicionar ${l.nome}</button>`}
const findList=p=>TABS.flatMap(t=>t.b).map(b=>b.l).find(l=>l&&l.p===p);
function renderTab(){const t=TABS.find(x=>x.id===S.tab);$("#tabs").innerHTML=TABS.map(x=>`<button type="button" role="tab" data-tab="${x.id}" aria-selected="${x.id===S.tab}">${x.t}</button>`).join("");
 $("#pane").innerHTML=t.b.map(b=>`<section class="blk"><h2>${b.h}</h2>${b.help?`<p class="help">${b.help}</p>`:""}${b.f?`<div class="grid2">${b.f.map(f=>fld(f,f.k,getP(S.C,f.k))).join("")}</div>`:listHTML(b.l)}</section>`).join("")}
function dirty(){return JSON.stringify(S.C)!==S.orig||Object.keys(S.pending).length>0}
function changed(){const d=dirty();$("#bPub").textContent=d?"Publicar alterações •":"Publicar";onbeforeunload=d?e=>{e.preventDefault();return""}:null;pvSend()}
// ===== eventos do editor =====
$("#pane").addEventListener("input",e=>{const el=e.target.closest("[data-p]");if(!el||el.dataset.a)return;let v=el.value;if(el.dataset.t==="number"){v=parseFloat(String(v).replace(",","."));if(isNaN(v))return}setP(S.C,el.dataset.p,v);changed()});
$("#pane").addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b)return;const a=b.dataset.a;
 if(a==="imgdel"||a==="imgcap"){const arr=getP(S.C,b.dataset.p),k=+b.dataset.k;if(a==="imgdel")arr.splice(k,1);else arr.unshift(arr.splice(k,1)[0]);keep(renderTab);changed();return}
 const L=b.dataset.l,l=findList(L),arr=getP(S.C,L),i=+b.dataset.i;let tf=null;
 if(a==="add"){arr.push(JSON.parse(JSON.stringify(l.blank)));const n=arr.length-1;tf=o=>o.add(L+"."+n)}
 else if(a==="del"){if(!confirm("Excluir este item?"))return;arr.splice(i,1);tf=o=>remap(o,L,j=>j===i?-1:j>i?j-1:j)}
 else if(a==="up"&&i>0){[arr[i-1],arr[i]]=[arr[i],arr[i-1]];tf=o=>remap(o,L,j=>j===i?i-1:j===i-1?i:j)}
 else if(a==="down"&&i<arr.length-1){[arr[i+1],arr[i]]=[arr[i],arr[i+1]];tf=o=>remap(o,L,j=>j===i?i+1:j===i+1?i:j)}
 keep(renderTab,tf);changed()});
$("#pane").addEventListener("change",async e=>{const lib=e.target.dataset.lib,up=e.target.dataset.up;
 if(lib&&e.target.value){getP(S.C,lib).push(e.target.value);keep(renderTab);changed()}
 if(up&&e.target.files.length){for(const f of e.target.files){try{const p=await prep(f);getP(S.C,up).push(p)}catch(err){toast("Não foi possível ler a imagem: "+f.name,1)}}keep(renderTab);changed()}});
function keep(fn,tf){const o=new Set($$("details.item[open]").map(d=>d.dataset.k)),y=scrollY;if(tf)tf(o);fn();$$("details.item").forEach(d=>{if(o.has(d.dataset.k))d.open=true});scrollTo(0,y)}
function remap(o,L,fn){const n=[];o.forEach(k=>{const m=k.match(/^(.*)\.(\d+)$/);if(m&&m[1]===L){const j=fn(+m[2]);if(j>=0)n.push(L+"."+j)}else n.push(k)});o.clear();n.forEach(x=>o.add(x))}
async function prep(file){const bm=await createImageBitmap(file),w=Math.min(1600,bm.width),h=Math.round(bm.height*w/bm.width),c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(bm,0,0,w,h);
 const blob=await new Promise(r=>c.toBlob(r,"image/webp",.82));const path=`assets/uploads/${Date.now()}-${slug(file.name.replace(/\.[^.]+$/,""))}.webp`;S.pending[path]={blob,url:URL.createObjectURL(blob)};return path}
$("#tabs").addEventListener("click",e=>{const b=e.target.closest("[data-tab]");if(!b)return;S.tab=b.dataset.tab;renderTab();scrollTo(0,0)});
// ===== pré-visualização =====
function pvData(){let s=JSON.stringify(S.C);for(const[p,v]of Object.entries(S.pending))s=s.split(JSON.stringify(p).slice(1,-1)).join(v.url);return JSON.parse(s)}
function pvSend(){const f=$("#pvF");if(!$("#pv").hidden&&f.contentWindow){clearTimeout(pvSend.t);pvSend.t=setTimeout(()=>f.contentWindow.postMessage({type:"solar-preview",data:pvData()},location.origin),250)}}
$("#bPrev").onclick=()=>{$("#pv").hidden=false;const f=$("#pvF");if(!f.src)f.src="../index.html?preview=1";else pvSend()};$("#pvF").addEventListener("load",pvSend);
$("#pv").addEventListener("click",e=>{const b=e.target.closest("[data-w]");if(b)$("#pvF").style.width=b.dataset.w});$("#pvX").onclick=()=>$("#pv").hidden=true;
// ===== publicar =====
function validate(){const e=[],C=S.C;if(String(C.empresa.whatsapp).replace(/\D/g,"").length<12)e.push("WhatsApp: informe com 55 + DDD + número (ex.: 5524999999999).");
 C.projetos.forEach((p,i)=>{if(!p.titulo)e.push(`Projeto ${i+1}: falta o título.`);if(!p.imagens.length)e.push(`Projeto "${p.titulo||i+1}": adicione ao menos uma foto.`)});
 C.sim.regioes.forEach(r=>{if(!(r.hsp>0))e.push(`Região "${r.nome}": HSP inválido.`)});if(!(C.sim.tarifa>0))e.push("Simulador: tarifa inválida.");return e}
$("#bPub").onclick=async()=>{if(!dirty()){toast("Nada para publicar.");return}const er=validate();if(er.length){toast(er[0]+(er.length>1?` (+${er.length-1})`:""),1);return}
 const used=new Set();C_ids();const btn=$("#bPub");btn.disabled=true;btn.textContent="Publicando…";
 try{const json=JSON.stringify(S.C);for(const[p,v]of Object.entries(S.pending)){if(!json.includes(p))continue;btn.textContent="Enviando fotos…";await putFile(p,await blobB64(v.blob),null,"Painel: envia foto");}
  btn.textContent="Salvando…";const r=await putFile("data/content.json",b64(JSON.stringify(S.C,null,2)+"\n"),S.sha,"Painel: atualiza conteúdo do site");S.sha=r.content.sha;S.orig=JSON.stringify(S.C);S.pending={};changed();
  toast("Publicado! O site atualiza em 1 a 2 minutos.");}catch(e){toast(e.message,1)}finally{btn.disabled=false;changed()}};
function C_ids(){const u=new Set();S.C.projetos.forEach(p=>{let s=slug(p.titulo),n=s,i=2;while(u.has(n))n=s+"-"+i++;u.add(n);p.id=n})}
// ===== histórico e backup =====
$("#bHist").onclick=async()=>{$("#hist").showModal();const L=$("#histL");L.textContent="Carregando…";
 try{const cs=await gh(`/repos/${S.repo}/commits?path=data/content.json&sha=${encodeURIComponent(S.branch)}&per_page=15`);L.innerHTML=cs.map(c=>`<div><span><b>${new Date(c.commit.author.date).toLocaleString("pt-BR")}</b><br><small class="muted">${esc(c.commit.message.split("\n")[0])}</small></span><button type="button" data-sha="${c.sha}">Carregar</button></div>`).join("")||"Sem histórico."}catch(e){L.textContent=e.message}};
$("#histL").addEventListener("click",async e=>{const b=e.target.closest("[data-sha]");if(!b)return;if(!confirm("Carregar esta versão no editor? Você ainda precisa clicar em Publicar."))return;
 try{const f=await getFile("data/content.json",b.dataset.sha);S.C=JSON.parse(unb64(f.content));$("#hist").close();renderTab();changed();toast("Versão carregada. Clique em Publicar para aplicar.")}catch(er){toast(er.message,1)}});
$("#hX").onclick=()=>$("#hist").close();
$("#hExp").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(S.C,null,2)],{type:"application/json"}));a.download="backup-conteudo-"+new Date().toISOString().slice(0,10)+".json";a.click()};
$("#hImp").onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(!j.empresa||!j.projetos)throw 0;S.C=j;$("#hist").close();renderTab();changed();toast("Backup carregado. Clique em Publicar para aplicar.")}catch(er){toast("Arquivo de backup inválido.",1)}};
// ===== login =====
async function connect(){const r=await gh(`/repos/${S.repo}`);if(!r.permissions||!r.permissions.push)throw new Error("A chave não tem permissão de escrita neste repositório (Contents: Read and write).");
 const f=await getFile("data/content.json");S.sha=f.sha;S.C=JSON.parse(unb64(f.content));S.orig=JSON.stringify(S.C);S.pending={};
 const lib=[];for(const d of["assets/img","assets/uploads"]){try{(await gh(`/repos/${S.repo}/contents/${d}?ref=${encodeURIComponent(S.branch)}`)).forEach(x=>{if(x.type==="file"&&/\.(webp|jpe?g|png)$/i.test(x.name))lib.push(x.path)})}catch(e){}}S.lib=lib}
function enter(){$("#login").hidden=true;$("#app").hidden=false;$("#repoL").textContent=S.repo+" · "+S.branch;renderTab();changed()}
$("#lf").addEventListener("submit",async e=>{e.preventDefault();const g=$("#lGo");g.disabled=true;g.textContent="Conectando…";$("#lErr").hidden=true;
 S.repo=$("#lRepo").value.trim().replace(/^https?:\/\/github\.com\//,"").replace(/\/$/,"");S.branch=$("#lBranch").value.trim();S.token=$("#lToken").value.trim();
 try{await connect();const st=$("#lRem").checked?localStorage:sessionStorage;localStorage.removeItem("adm");sessionStorage.removeItem("adm");st.setItem("adm",JSON.stringify({repo:S.repo,branch:S.branch,token:S.token}));enter()}
 catch(er){$("#lErr").textContent=er.message;$("#lErr").hidden=false}finally{g.disabled=false;g.textContent="Entrar"}});
$("#bOut").onclick=()=>{if(dirty()&&!confirm("Há alterações não publicadas. Sair mesmo assim?"))return;localStorage.removeItem("adm");sessionStorage.removeItem("adm");onbeforeunload=null;location.reload()};
(async function init(){let s=null;try{s=JSON.parse(sessionStorage.getItem("adm")||localStorage.getItem("adm")||"null")}catch(e){}
 const h=location.hostname,seg=location.pathname.split("/").filter(Boolean),guess=h.endsWith(".github.io")?(seg.length>1&&seg[0]!=="admin"?h.split(".")[0]+"/"+seg[0]:h.split(".")[0]+"/"+h):"";
 $("#lRepo").value=(s&&s.repo)||guess;if(s){$("#lBranch").value=s.branch||"main";$("#lToken").value=s.token||"";$("#lRem").checked=!!localStorage.getItem("adm");
  Object.assign(S,s);try{await connect();enter()}catch(e){$("#lErr").textContent=e.message;$("#lErr").hidden=false}}})();
