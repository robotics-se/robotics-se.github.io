// Shared pure selection logic: missing affiliation evidence never removes a paper.
export function selectAtlasPapers(papers,{year,annual=false,topic=null,evidence='reported'}={}){
 return papers.filter(p=>(year==null||(annual?p.year===year:p.year<=year))&&(topic==null||p.topics.includes(topic))).map(p=>{
  const authors=p.authorAffiliations.map(a=>({...a,institutionIds:(evidence==='verified'&&a.status!=='verified'||evidence!=='all'&&a.status==='inferred')?[]:a.institutionIds}));
  return {...p,authorAffiliations:authors,placed:authors.some(a=>a.institutionIds.length)};
 });
}
