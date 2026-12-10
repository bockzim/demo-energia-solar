/* Simulador de economia: cálculo + gráfico SVG de 25 anos (sem bibliotecas). Parâmetros vêm de data/content.json (sim). */
(function(){
 const $=s=>document.querySelector(s),brl=n=>n.toLocaleString("pt-BR",{style:"currency",currency:"BRL",maximumFractionDigits:0}),num=(n,d=0)=>n.toLocaleString("pt-BR",{minimumFractionDigits:d,maximumFractionDigits:d});
 let P=null,wired=false,started=false,last=null,raf=0;const st={tipo:"residencial"};
 function calc(conta,reg){const ef=P.eficiencia/100,perKwp=reg.hsp*30*ef,consumo=conta/P.tarifa,comp=Math.max(0,consumo-P.taxaMin);
  const pan=Math.max(2,Math.ceil(comp/perKwp*1000/P.potenciaPainel)),kwp=pan*P.potenciaPainel/1000,ger=kwp*perKwp,eco=Math.min(ger,comp)*P.tarifa,inv=kwp*P.precoKwp;
  const cum=[-inv];let tot=-inv,gen25=0,pay=null;
  for(let y=1;y<=25;y++){const g=Math.min(ger*12*Math.pow(1-P.degradacao/100,y-1),comp*12),sav=g*P.tarifa*Math.pow(1+P.reajuste/100,y-1);gen25+=ger*12*Math.pow(1-P.degradacao/100,y-1);const prev=tot;tot+=sav;cum.push(tot);if(pay===null&&tot>=0)pay=y-1+(-prev/sav)}
  return{conta,consumo,kwp,pan,area:pan*2.6,ger,eco,inv,cum,pay:pay??25,gain:tot,co2:gen25*.075/1000}}
 function chart(r){const svg=$("#cSvg"),W=320,H=170,pl=6,pr=6,pt=18,pb=24,v=r.cum,min=Math.min(...v),max=Math.max(...v),X=i=>pl+(W-pl-pr)*i/25,Y=x=>pt+(H-pt-pb)*(1-(x-min)/((max-min)||1)),y0=Y(0);
  const d=v.map((x,i)=>(i?"L":"M")+X(i).toFixed(1)+","+Y(x).toFixed(1)).join(""),px=X(r.pay);
  svg.innerHTML=`<defs><linearGradient id="cg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--ac)" stop-opacity=".4"/><stop offset="1" stop-color="var(--ac)" stop-opacity="0"/></linearGradient></defs>
  <line x1="${pl}" x2="${W-pr}" y1="${y0}" y2="${y0}" stroke="#3d5575" stroke-dasharray="4 4"/><path d="${d}L${X(25)},${y0}L${X(0)},${y0}Z" fill="url(#cg)"/><path id="cLine" d="${d}" fill="none" stroke="var(--ac)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
  <circle cx="${px}" cy="${y0}" r="5" fill="#fff" stroke="var(--ac)" stroke-width="3"/><text x="${Math.min(Math.max(px,34),W-40)}" y="${y0-10}" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">retorno ~${num(r.pay,1)} anos</text>
  <text x="${pl}" y="${H-6}" fill="#9BB0CA" font-size="10">hoje</text><text x="${W-pr}" y="${H-6}" fill="#9BB0CA" font-size="10" text-anchor="end">ano 25</text>
  <line id="cM" x1="0" x2="0" y1="${pt}" y2="${H-pb}" stroke="#fff" stroke-opacity=".5" visibility="hidden"/><circle id="cD" r="5" fill="#fff" visibility="hidden"/>`;
  const hit=e=>{const b=svg.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*W,i=Math.max(0,Math.min(25,Math.round((x-pl)/(W-pl-pr)*25))),m=$("#cM"),dd=$("#cD");
   m.setAttribute("x1",X(i));m.setAttribute("x2",X(i));m.setAttribute("visibility","visible");dd.setAttribute("cx",X(i));dd.setAttribute("cy",Y(v[i]));dd.setAttribute("visibility","visible");
   $("#cTip").textContent=`Ano ${i}: ${v[i]>=0?"+":"−"}${brl(Math.abs(v[i]))} acumulados`};
  svg.onpointermove=hit;svg.onpointerdown=hit;svg.onpointerleave=()=>{$("#cM").setAttribute("visibility","hidden");$("#cD").setAttribute("visibility","hidden");$("#cTip").textContent="Toque no gráfico para ver cada ano"}}
 function update(){if(!P)return;const conta=Math.max(100,+$("#sConta").value||100),reg=P.regioes[+$("#sReg").value]||P.regioes[0],r=calc(conta,reg);last=Object.assign(r,{tipo:st.tipo,regiao:reg.nome});
  $("#rEco").textContent=brl(r.eco);$("#rAno").textContent=brl(r.eco*12);$("#rKwp").textContent=num(r.kwp,2)+" kWp";$("#rPan").textContent=r.pan+" painéis";$("#rAre").textContent="≈ "+num(r.area)+" m²";$("#rGer").textContent=num(r.ger)+" kWh/mês";$("#rInv").textContent="≈ "+brl(r.inv);$("#rPay").textContent=num(r.pay,1)+" anos";
  $("#rGain").textContent="+"+brl(r.gain);$("#rCo2").textContent=`Estimativa: cerca de ${num(r.co2,0)} toneladas de CO₂ evitadas em 25 anos.`;chart(r);
  const temp=conta>=1500?"alto consumo (prioritário)":conta>=600?"consumo médio":"consumo baixo";
  const o=window.Track?Track.utm:{};const orig=o.utm_source?`\n(Origem: ${o.utm_source}${o.utm_medium?"/"+o.utm_medium:""})`:"";
  const wa=(window.__WA||"")+"?text="+encodeURIComponent(`Olá! Fiz a simulação no site:\n• Imóvel: ${st.tipo}, região ${reg.nome}\n• Conta de luz: ${brl(conta)}\n• Sistema estimado: ${num(r.kwp,2)} kWp (${r.pan} painéis)\n• Economia: ${brl(r.eco)}/mês\n• Investimento aproximado: ${brl(r.inv)}\n• Retorno: ~${num(r.pay,1)} anos\n• Perfil: ${temp}\nQuero receber a proposta detalhada.${orig}`);
  $("#rCta").href=wa;$("#rCta").target="_blank";$("#rCta").rel="noopener"}
 function sched(){cancelAnimationFrame(raf);raf=requestAnimationFrame(update);if(!started){started=true;window.Track&&Track.event("sim_start")}}
 function fillRange(){const r=$("#sRange"),v=Math.min(+$("#sConta").value||100,+r.max);r.value=v;r.style.setProperty("--p",((v-r.min)/(r.max-r.min)*100)+"%")}
 window.Sim={last:()=>last,
  init(C,waBase){P=Object.assign({tarifa:.95,taxaMin:50,potenciaPainel:550,precoKwp:4300,reajuste:6,degradacao:.7,eficiencia:78,regioes:[{nome:"Brasil (média)",hsp:5}]},C&&C.sim||{});if(!P.regioes||!P.regioes.length)P.regioes=[{nome:"Brasil (média)",hsp:5}];window.__WA=waBase;const sel=$("#sReg"),cur=sel.value;sel.innerHTML=P.regioes.map((x,i)=>`<option value="${i}">${x.nome}</option>`).join("");sel.value=cur&&P.regioes[+cur]?cur:0;
   if(!wired){wired=true;$("#sConta").addEventListener("input",()=>{fillRange();sched()});$("#sRange").addEventListener("input",e=>{$("#sConta").value=e.target.value;fillRange();sched()});sel.addEventListener("change",sched);
    $("#sTipo").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;st.tipo=b.dataset.v;[...$("#sTipo").children].forEach(x=>x.setAttribute("aria-pressed",x===b));sched()})}
   fillRange();update()}};
})();
