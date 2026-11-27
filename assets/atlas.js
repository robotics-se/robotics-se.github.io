// Original collaboration map concept and implementation: Ricardo Diniz Caldas.
// Integrated with the maintained RSE knowledge base. Third-party notices: assets/vendor/.
(async()=>{const root=document.querySelector('#research-atlas');if(!root)return;
const atlasScript=document.currentScript;
try{
const {selectAtlasPapers}=await import(new URL('atlas-model.js',atlasScript.src));
const [dataset,W]=await Promise.all([fetch(root.dataset.atlas).then(r=>{if(!r.ok)throw Error();return r.json()}),fetch(root.dataset.geography).then(r=>{if(!r.ok)throw Error();return r.json()})]);
const AREAS=dataset.topics.map(t=>t.title),REC=root.dataset.publicationBase;
const institutions=dataset.institutions.filter(i=>i.coordinates),index=new Map(institutions.map((i,n)=>[i.id,n]));
const D={inst:institutions.map(i=>[i.title,i.country,i.city,i.coordinates.latitude,i.coordinates.longitude])};
function selectPapers(){return selectAtlasPapers(dataset.publications,{evidence:root.querySelector('#atlas-evidence').value}).map(p=>({id:p.slug,t:p.title,y:p.year,v:p.venue,tp:p.topics.map(t=>dataset.topics.findIndex(x=>x.id===t)),affiliationStatus:p.affiliationStatus,partial:p.affiliationCompleteness==='partial',hasEvidence:p.authorAffiliations.some(a=>a.institutionIds.length),unresolved:p.unresolvedAuthors.length,au:p.authorAffiliations.map(a=>[a.name,a.institutionIds.filter(id=>index.has(id)).map(id=>index.get(id)),a.status==='inferred'?1:0,a.status])}));}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const CN=new Intl.DisplayNames(["en"],{type:"region"});const cname=c=>{try{return CN.of(c)}catch(e){return c}};
let P=selectPapers();
const YEARS=[...new Set(dataset.publications.map(p=>p.year))].sort((a,b)=>a-b);
const S={yi:YEARS.length-1,cum:true,topic:-1,sel:null};
const $=id=>document.getElementById(id);
$("topic").innerHTML='<option value="-1">All research areas</option>'+AREAS.map((a,i)=>`<option value="${i}">${esc(a)}</option>`).join("");
const yrs=$("yrs");yrs.max=YEARS.length-1;yrs.value=S.yi;
const cols=`repeat(${YEARS.length},minmax(0,1fr))`;$("hist").style.gridTemplateColumns=cols;$("yl").style.gridTemplateColumns=cols;
$("yl").innerHTML=YEARS.map((y,i)=>`<span>${i===0||i===YEARS.length-1?y:"’"+String(y).slice(2)}</span>`).join("");

function compute(){
 const Y=YEARS[S.yi];
 const ps=P.filter(p=>(S.cum?p.y<=Y:p.y===Y)&&(S.topic<0||p.tp.includes(S.topic)));
 const nodes=new Map(),edges=new Map();
 for(const p of ps){
  const per=p.au.map(a=>a[1]);const all=new Set(per.flat());
  for(const i of all){const n=nodes.get(i)||{i,papers:[],first:p.y};n.papers.push(p);n.first=Math.min(n.first,p.y);nodes.set(i,n)}
  const pair=[...all].sort((a,b)=>a-b);
  for(let x=0;x<pair.length;x++)for(let z=x+1;z<pair.length;z++){const a=pair[x],b=pair[z],key=a+"-"+b;const edge=edges.get(key)||{a,b,papers:[],first:p.y};edge.papers.push(p);edge.first=Math.min(edge.first,p.y);edges.set(key,edge);}

 }
 return {Y,ps,mapped:ps.filter(p=>p.au.some(a=>a[1].length)),pending:ps.filter(p=>!p.au.some(a=>a[1].length)),nodes,edges};
}

const svg=d3.select("#map"),g=svg.append("g"),gl=g.append("g"),ge=g.append("g"),gn=g.append("g");
const proj=d3.geoEqualEarth(),path=d3.geoPath(proj);
const land=topojson.feature(W,W.objects.countries).features.filter(f=>f.id!=="010");
let k=1,cur;
const zoom=d3.zoom().scaleExtent([1,14]).on("zoom",ev=>{k=ev.transform.k;g.attr("transform",ev.transform);gn.selectAll("circle").attr("r",d=>(d.i===S.sel?6:3.6)/k).attr("stroke-width",1/k)});
svg.call(zoom);
function size(){const w=$("fig").clientWidth,h=$("fig").clientHeight;proj.fitExtent([[8,8],[w-8,h-8]],{type:"FeatureCollection",features:land});svg.call(zoom.transform,d3.zoomIdentity);gl.selectAll("path").data(land).join("path").attr("class","land").attr("d",path);drawMap()}
const PRESET={world:[[-170,-55],[180,75]],eu:[[-11,35],[30,62]],na:[[-128,22],[-62,52]]};
function goto(z){const w=$("fig").clientWidth,h=$("fig").clientHeight,[[a,b],[c,d]]=PRESET[z],p1=proj([a,d]),p2=proj([c,b]);
 const s=Math.min(14,.92/Math.max((p2[0]-p1[0])/w,(p2[1]-p1[1])/h));const t=d3.zoomIdentity.translate(w/2,h/2).scale(z==="world"?1:s).translate(z==="world"?-w/2:-(p1[0]+p2[0])/2,z==="world"?-h/2:-(p1[1]+p2[1])/2);
 svg.transition().duration(matchMedia("(prefers-reduced-motion: reduce)").matches?0:650).call(zoom.transform,t)}
document.querySelectorAll("[data-z]").forEach(b=>b.onclick=()=>goto(b.dataset.z));

const tip=$("tip");
function showTip(ev,html){tip.innerHTML=html;const r=$("fig").getBoundingClientRect();let x=ev.clientX-r.left+12,y=ev.clientY-r.top+12;if(x>r.width-270)x-=285;tip.style.left=x+"px";tip.style.top=y+"px";tip.style.opacity=1}
const hideTip=()=>tip.style.opacity=0;

function drawMap(){
 if(!cur)return;const I=D.inst,Y=cur.Y,ll=i=>[I[i][4],I[i][3]];
 const nb=new Set();if(S.sel!=null)for(const e of cur.edges.values()){if(e.a===S.sel)nb.add(e.b);if(e.b===S.sel)nb.add(e.a)}
 g.classed("dim",S.sel!=null&&cur.nodes.has(S.sel));
 const ev=[...cur.edges.values()].sort((a,b)=>(a.first===Y)-(b.first===Y));
 ge.selectAll("path").data(ev,d=>d.a+"-"+d.b).join("path")
  .attr("class",d=>"rt"+(S.cum&&d.first===Y?" new":"")+(S.sel!=null&&(d.a===S.sel||d.b===S.sel)?" hl":""))
  .attr("d",d=>path({type:"LineString",coordinates:[ll(d.a),ll(d.b)]}));
 const nv=[...cur.nodes.values()];
 gn.selectAll("circle").data(nv,d=>d.i).join("circle")
  .attr("tabindex",0).attr("role","button").attr("aria-label",d=>I[d.i][0]+": "+d.papers.length+" library papers").on("keydown",(ev,d)=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();S.sel=S.sel===d.i?null:d.i;render();}})
  .attr("class",d=>"st"+(S.cum&&d.first===Y&&YEARS[0]!==Y?" new":"")+(d.i===S.sel?" sel":"")+(nb.has(d.i)?" nb":""))
  .attr("cx",d=>proj(ll(d.i))[0]).attr("cy",d=>proj(ll(d.i))[1]).attr("r",d=>(d.i===S.sel?6:3.6)/k).attr("stroke-width",1/k)
  .on("mousemove",(e,d)=>showTip(e,`<b>${esc(I[d.i][0])}</b><br>${esc(I[d.i][2]||"")}${I[d.i][2]?", ":""}${esc(cname(I[d.i][1]))}<br>${d.papers.length} library paper${d.papers.length>1?"s":""}`)).on("mouseleave",hideTip)
  .on("click",(e,d)=>{S.sel=S.sel===d.i?null:d.i;render()});
}

function placementLabel(p){return p.au.some(a=>a[1].length)?(p.partial?'Geographically placed · partial author affiliations':'Geographically placed'):p.affiliationStatus==='unknown'?'Affiliation evidence pending':'Not placed under this evidence filter';}
function plist(ps){return "<ul>"+ps.slice().sort((a,b)=>b.y-a.y||a.t.localeCompare(b.t)).map(p=>`<li><a href="${REC}${encodeURIComponent(p.id)}/">${esc(p.t)}</a><small>${p.y} · ${esc(p.v||'')} · ${placementLabel(p)}</small></li>`).join("")+"</ul>";}
function corpusList(){
 const choice=$('atlas-list-scope').value;
 const papers=choice==='pending'?cur.pending:choice==='mapped'?cur.mapped:cur.ps;
 $('atlas-list-heading').textContent=cur.ps.length+' publications in this view ('+(S.cum?YEARS[0]+'–'+cur.Y:cur.Y)+')';
 $('atlas-list-count').textContent=papers.length+' papers shown; '+cur.mapped.length+' geographically placed and '+cur.pending.length+' not placed under the selected evidence filter.';
 $('atlas-paper-list').innerHTML=plist(papers);
}
function panel(){
 const I=D.inst,el=$("panel");
 if(S.sel!=null&&cur.nodes.has(S.sel)){
  const n=cur.nodes.get(S.sel),part=new Map();
  for(const e of cur.edges.values()){const o=e.a===S.sel?e.b:e.b===S.sel?e.a:null;if(o!=null)part.set(o,(part.get(o)||0)+e.papers.length)}
  const people=new Map();for(const p of n.papers)for(const a of p.au)if(a[1].includes(S.sel))people.set(a[0],(people.get(a[0])??true)&&!!a[2]);
  const ppl=[...people].map(([nm,f])=>esc(nm)+(f?" <small style='display:inline'>(inferred)</small>":"")).join(", ");
  el.innerHTML=`<h2>${esc(I[S.sel][0])}</h2><p>${esc(I[S.sel][2]||"")}${I[S.sel][2]?", ":""}${esc(cname(I[S.sel][1]))}</p>
  <h3>Partner institutions (${part.size})</h3><div class="chips">${[...part.keys()].sort((a,b)=>I[a][0].localeCompare(I[b][0])).map(o=>`<button data-i="${o}">${esc(I[o][0])}</button>`).join("")||"<p>No co-authors from other institutions in this selection.</p>"}</div>
  <h3>Authors here</h3><p>${ppl}</p><h3>Library papers (${n.papers.length})</h3>${plist(n.papers)}
  <p style="margin-top:12px"><button id="clr">Clear selection</button></p>`;
  el.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{S.sel=+b.dataset.i;render()});$("clr").onclick=()=>{S.sel=null;render()};
 }else{
  const yp=cur.ps.filter(p=>p.y===cur.Y);
  el.innerHTML=`<h2>${S.cum?"New in "+cur.Y:"Papers from "+cur.Y}</h2><p>${yp.length?"Click any institution on the map to see its partners and papers.":"No library papers in this area for "+cur.Y+"."}</p>${yp.length?plist(yp):""}`;
 }
}
function figs(){
 const cc=new Set([...cur.nodes.keys()].map(i=>D.inst[i][1]));
 const cross=[...cur.edges.values()].filter(e=>D.inst[e.a][1]!==D.inst[e.b][1]).length;
 $("figs").innerHTML=[[cur.ps.length,"publications in view"],[cur.mapped.length,"geographically placed"],[cur.pending.length,"not geographically placed"],[cur.nodes.size,"institutions"],[cc.size,"countries"],[cur.edges.size,"institution pairs co-authoring"],[cross,"of them across borders"]].map(([v,l])=>`<div><b>${v}</b>${l}</div>`).join("");
}
function hist(){
 const all=P.filter(p=>S.topic<0||p.tp.includes(S.topic)),c=YEARS.map(y=>all.filter(p=>p.y===y).length),m=Math.max(1,...c);
 $("hist").innerHTML=c.map((v,i)=>`<i title="${YEARS[i]}: ${v} paper${v===1?"":"s"}" class="${i===S.yi?"cur":(S.cum?i<S.yi:false)?"on":""}" style="height:${v?Math.max(8,v/m*100):0}%"></i>`).join("");
}
function render(){P=selectPapers();cur=compute();$("atlas-status").textContent=cur.ps.length+" of "+dataset.coverage.totalPublications+" publications in view · "+cur.mapped.length+" geographically placed · "+cur.pending.length+" not placed. Evidence: "+$("atlas-evidence").selectedOptions[0].text+". All years available: "+YEARS[0]+"–"+YEARS.at(-1)+".";$("yr").textContent=cur.Y;yrs.value=S.yi;figs();hist();drawMap();panel();corpusList()}

yrs.oninput=()=>{S.yi=+yrs.value;render()};
$("topic").onchange=e=>{S.topic=+e.target.value;S.sel=null;render()};
const mode=c=>{S.cum=c;$("mCum").setAttribute("aria-pressed",c);$("mOne").setAttribute("aria-pressed",!c);render()};
$("mCum").onclick=()=>mode(true);$("mOne").onclick=()=>mode(false);
$("atlas-all-years").onclick=()=>{S.yi=YEARS.length-1;S.sel=null;mode(true)};
let timer=null;
$("play").onclick=()=>{if(timer){clearInterval(timer);timer=null;$("play").textContent="▶ Play";return}
 if(S.yi===YEARS.length-1)S.yi=0;render();$("play").textContent="❚❚ Pause";
 timer=setInterval(()=>{if(S.yi>=YEARS.length-1){clearInterval(timer);timer=null;$("play").textContent="▶ Play";return}S.yi++;render()},900)};
$("atlas-list-scope").onchange=corpusList;
$("atlas-evidence").onchange=()=>{S.sel=null;render()};
const ro=new ResizeObserver(()=>size());ro.observe($("fig"));
render();

}catch(error){document.querySelector("#atlas-status").textContent="The interactive map could not load. Use the full publication list and data downloads below.";console.error(error);}})();
