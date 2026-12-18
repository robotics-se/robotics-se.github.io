// Shared pure selection logic: missing affiliation evidence never removes a paper.
export function selectAtlasPapers(papers,{year,annual=false,topic=null,evidence='reported'}={}){
 return papers.filter(p=>(year==null||(annual?p.year===year:p.year<=year))&&(topic==null||p.topics.includes(topic))).map(p=>{
  const authors=p.authorAffiliations.map(a=>({...a,institutionIds:(evidence==='verified'&&a.status!=='verified'||evidence!=='all'&&a.status==='inferred')?[]:a.institutionIds}));
  return {...p,authorAffiliations:authors,placed:authors.some(a=>a.institutionIds.length)};
 });
}

export const atlasViewKinds={map:[],landscape:['topics'],contributions:['publications','projects','resources'],community:['researchers','groups'],connections:['publications','projects','resources','researchers','groups']};
export const atlasNormalise=s=>String(s||'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
export function atlasEntities(dataset){return [...dataset.areas.map(a=>({...a,key:'topics:'+a.id,kind:'topics',topics:[a.id]})),...Object.values(dataset.collections).flat()];}
export function atlasResults(dataset,{view='landscape',area=null,type='all',q='',year=null,annual=false}={}){
 const kinds=atlasViewKinds[view]||atlasViewKinds.landscape,terms=atlasNormalise(q).trim().split(/\s+/).filter(Boolean);
 return atlasEntities(dataset).filter(r=>kinds.includes(r.kind)&&(type==='all'||r.kind===type)&&(!area||r.topics.includes(area))&&(r.kind!=='publications'||year==null||(annual?r.year===Number(year):r.year<=Number(year)))&&terms.every(t=>atlasNormalise([r.title,r.summary,r.institution,...r.topics.map(id=>dataset.areas.find(a=>a.id===id)?.title)].join(' ')).includes(t))).sort((a,b)=>kinds.indexOf(a.kind)-kinds.indexOf(b.kind)||(a.kind==='publications'?b.year-a.year:0)||a.title.localeCompare(b.title,'en')||a.key.localeCompare(b.key));
}
export function atlasNeighbors(dataset,entity,{basis='all'}={}){return dataset.relationships.filter(e=>(e.source===entity||e.target===entity)&&(basis==='all'||e.basis===basis));}
export function atlasState(dataset,params){
 const get=k=>params.get(k),views=Object.keys(atlasViewKinds),area=get('area')||get('topic'),entity=get('entity');
 const view=views.includes(get('view'))?get('view'):entity?'connections':'landscape';
 const kinds=atlasViewKinds[view],year=Number(get('year'));
 return {view,area:dataset.areas.some(a=>a.id===area)?area:null,entity:atlasEntities(dataset).some(r=>r.key===entity)?entity:null,type:kinds.includes(get('type'))?get('type'):'all',q:get('q')||'',year:get('year')&&Number.isInteger(year)&&dataset.collections.publications.some(p=>p.year===year)?year:null,annual:get('mode')==='annual',basis:['recorded','derived'].includes(get('basis'))?get('basis'):'all'};
}
