/* Optional aggregate analytics. Site controls never depend on this script. */
(() => {
 'use strict';
 const configTag=document.querySelector('script[data-rse-analytics]');
 if(!configTag||window.RSEAnalytics)return;
 let config;try{config=JSON.parse(configTag.dataset.rseAnalytics);}catch{return;}
 if(location.protocol!=='https:'||location.host!==config.hostname||navigator.webdriver)return;
 const safeQuery=()=>[...new URLSearchParams(location.search)].every(([key,value])=>
  Object.hasOwn(config.campaigns,key)&&config.campaigns[key].includes(value));
 // count.js also sends location.search in q; there is no supported q callback.
 // Do not load it, or send later events, on unapproved query-bearing URLs.
 if(!safeQuery())return;
 const canonical=document.querySelector('link[rel="canonical"]');
 if(!canonical)return;
 const page=new URL(canonical.href);
 if(page.origin!=='https://'+config.hostname)return;
 const path=page.pathname.replace(/index\.html$/,'')||'/';
 // A production bundle copied under a same-host preview prefix is still a preview.
 if((location.pathname.replace(/index\.html$/,'')||'/')!==path)return;
 const referrer=()=>{try{return document.referrer?new URL(document.referrer).origin:'';}catch{return '';}};
 window.RSEAnalytics={};
 window.goatcounter={no_onload:true,no_events:true,path,referrer};
 let ready=false;
 function count(event,id,paper='') {
  if(!ready||!safeQuery()||location.host!==config.hostname||typeof window.goatcounter?.count!=='function')return;
  if(!/^[a-z0-9-]+$/.test(id)||paper&&!/^[a-z0-9-]+$/.test(paper))return;
  try {window.goatcounter.count({event:true,path:`${event}/${id}${paper?'/'+paper:''}`,title:event,referrer:referrer()});}catch{/* Analytics must not interrupt a control. */}
 }
 function linkEvent(event) {
  const link=event.target.closest?.('a[href]');
  if(!link)return;
  if(['resource-source','bibtex-click','contribution-click'].includes(link.dataset.rseEvent)) {
   count(link.dataset.rseEvent,link.dataset.rseRecord,link.dataset.rsePublication);return;
  }
  // Atlas/search may create links after the initial HTML render.
  let target;try{target=new URL(link.href,location.href);}catch{return;}
  if(target.origin!==location.origin)return;
  const bib=target.pathname.match(/^\/bibtex\/([a-z0-9-]+)\.bib$/);
  if(bib||target.pathname==='/publications.bib')count('bibtex-click',bib?bib[1]:'library');
  else if(target.pathname==='/contribute/')count('contribution-click','contribute');
 }
 document.addEventListener('click',event=>{if(event.button===undefined||event.button===0)linkEvent(event);});
 document.addEventListener('auxclick',event=>{if(event.button===1)linkEvent(event);});
 document.addEventListener('rse:citation-copied',event=>count('citation-copy',event.detail?.id||''));
 const script=document.createElement('script');
 script.dataset.goatcounter=config.endpoint;script.async=true;
 script.src='https://gc.zgo.at/count.js';script.referrerPolicy='no-referrer';
 script.onload=()=>{
  ready=true;
  let counted=false;
  const pageview=()=>{
   if(counted||document.visibilityState==='hidden')return;
   counted=true;document.removeEventListener('visibilitychange',pageview);
   if(!safeQuery())return;
   try{window.goatcounter.count({path,referrer:referrer()});}catch{/* Optional. */}
  };
  document.addEventListener('visibilitychange',pageview);pageview();
 };
 document.head.append(script);
})();
