/* Medição com consentimento (LGPD): GA4 e Meta Pixel só carregam depois do "Aceitar". Os IDs ficam no painel admin. */
(function(){
 const K="solar_consent";window.dataLayer=window.dataLayer||[];
 const utm=(()=>{try{const q=new URLSearchParams(location.search),o={};["utm_source","utm_medium","utm_campaign","gclid","fbclid"].forEach(k=>{if(q.get(k))o[k]=q.get(k)});if(Object.keys(o).length)sessionStorage.setItem("utm",JSON.stringify(o));return JSON.parse(sessionStorage.getItem("utm")||"{}")}catch(e){return{}}})();
 let ids={ga4:"",pixel:""},loaded=false;
 function load(){if(loaded||localStorage.getItem(K)!=="1")return;loaded=true;
  if(ids.ga4){const s=document.createElement("script");s.async=1;s.src="https://www.googletagmanager.com/gtag/js?id="+encodeURIComponent(ids.ga4);document.head.appendChild(s);window.gtag=function(){dataLayer.push(arguments)};gtag("js",new Date());gtag("config",ids.ga4)}
  if(ids.pixel){!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");fbq("init",ids.pixel);fbq("track","PageView")}}
 window.Track={utm,
  init(a){ids={ga4:(a&&a.ga4||"").trim(),pixel:(a&&a.metaPixel||"").trim()};load()},
  event(n,p){window.dataLayer.push(Object.assign({event:n},p||{}));if(loaded){window.gtag&&gtag("event",n,p||{});window.fbq&&(n==="lead_submit"?fbq("track","Lead"):fbq("trackCustom",n,p||{}))}},
  consent(v){localStorage.setItem(K,v?"1":"0");if(v)load()},status(){return localStorage.getItem(K)}};
})();
