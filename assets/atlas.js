// Map-only Atlas entry point. Historical taxonomy work remains documented in the project archive.
(async()=>{
 const root=document.querySelector('#research-atlas');if(!root)return;
 const geo=root.querySelector('#atlas-geographic'),status=root.querySelector('#atlas-status');
 const url=new URL(location.href),params=url.searchParams;
 try{
  // Resolve saved links from the former views into an appropriate map context.
  const entity=params.get('entity'),profile=params.get('profile')||(/^(researchers|groups):/.test(entity||'')?entity:null);
  let area=params.get('area')||params.get('topic');
  if(entity||profile){
   const response=await fetch(root.dataset.landscape,{cache:'no-cache'});if(!response.ok)throw Error('Atlas context unavailable');const data=await response.json();
   const record=Object.values(data.collections).flat().find(r=>r.key===(profile||entity));
   if(profile&&data.community.records.some(r=>r.key===profile)){geo.dataset.pendingProfileKey=profile;params.set('profile',profile);if(!params.has('layer'))params.set('layer','community');}
   else if(record&&!area)area=record.topics[0];
  }
  geo.dataset.pendingArea=area||'';
  for(const key of ['view','entity','type','q','year','mode','basis','topic'])params.delete(key);
  if(area)params.set('area',area);history.replaceState(null,'',url);
  geo.hidden=false;
  const asset=name=>new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=root.dataset.base+'assets/'+name;script.onload=resolve;script.onerror=()=>reject(Error('Could not load '+name));document.head.appendChild(script);});
  const css=document.createElement('link');css.rel='stylesheet';css.href=root.dataset.base+'assets/atlas-map.css?v=map-only-20261218';document.head.appendChild(css);
  if(!window.d3)await asset('vendor/d3-7.9.0.min.js');
  if(!window.topojson)await asset('vendor/topojson-client-3.1.0.min.js');
  await asset('atlas-map.js?v=map-only-20261218');root.classList.add('atlas-enhanced');status.textContent='Map View. Switch layers to explore publication co-authorship, researchers or research groups.';
  geo.addEventListener('atlas-map-area-change',event=>{const url=new URL(location.href);if(event.detail)url.searchParams.set('area',event.detail);else url.searchParams.delete('area');history.replaceState(null,'',url);});
 }catch(error){status.textContent='The interactive map could not load. The complete scientific records and directory links remain available below.';console.error('Atlas:',error);}
})();
