// Directory geography is independent of historical publication affiliations.
export async function createCommunityMap({root,layer,project,scale,showTip,hideTip}){
 const response=await fetch(root.dataset.community,{cache:'no-cache'});if(!response.ok)throw Error('Community data unavailable');
 const {community:C,areas}=await response.json();if(!C)throw Error('Community locations unavailable');
 const $=key=>root.querySelector('[data-map-key="'+key+'"]'),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let active=false,selected=null,records=[],sites=[];const initialProfile=C.records.find(r=>r.key===root.dataset.pendingProfileKey);if(initialProfile){$('community-search').value=initialProfile.title;selected=initialProfile.locationIds[0]||null;}delete root.dataset.pendingProfileKey;
 const locations=new Map(C.locations.map(i=>[i.id,i]));
 const list=rs=>'<ul class="community-records">'+rs.map(r=>`<li><span class="community-kind">${r.kind==='researchers'?'Researcher':'Research group'}</span><a href="${esc(r.url)}">${esc(r.title)}</a><small>${esc(r.institution)}${r.partial?' · Some affiliations not mapped':''}</small></li>`).join('')+'</ul>';
 function choose(id){selected=selected===id?null:id;draw();panel();$('community-institution').value=selected||'';}
 function panel(){
  const location=sites.find(i=>i.id===selected),rs=location?records.filter(r=>r.locationIds.some(id=>location.locationIds.includes(id))):records;
  $('community-panel').innerHTML=`<h2>${location?esc(location.title):'Researchers and groups'}</h2><p>${location?esc(location.city)+', '+esc(location.country)+' · Approximate institutional location.':rs.length+' directory profiles in this view. Select a location or open a profile below.'}</p>${location?'<button type="button" data-community-clear>Clear location</button>':''}${list(rs)}${location?`<details><summary>Location and affiliation sources</summary>${location.locationIds.map(id=>`<p><a href="${esc(/^https?:/.test(locations.get(id).coordinates.source)?locations.get(id).coordinates.source:locations.get(id).sources[0])}">${esc(locations.get(id).title)}: location source</a> · ${esc(locations.get(id).coordinates.status)} city coordinates.</p>`).join('')}${rs.map(r=>`<p><a href="${esc(r.sources[0])}">${esc(r.title)}: affiliation source</a> · Profile checked ${esc(r.verifiedAt||'date unavailable')}.</p>`).join('')}</details>`:''}`;
  $('community-panel').querySelector('[data-community-clear]')?.addEventListener('click',()=>choose(selected));
 }
 function draw(){
  if(!active)return;
  const k=scale(),positions=new Map(),coincident=new Map();
  // Only separate identical city points; keep other institutional geography unchanged.
  for(const i of C.locations){const key=i.coordinates.latitude+','+i.coordinates.longitude;if(!coincident.has(key))coincident.set(key,[]);coincident.get(key).push(i);}
  for(const institutions of coincident.values())institutions.toSorted((a,b)=>a.id.localeCompare(b.id)).forEach((i,index)=>{const anchor=project([i.coordinates.longitude,i.coordinates.latitude]);positions.set(i.id,{anchor,point:[anchor[0]+(index-(institutions.length-1)/2)*22/k,anchor[1]],coincident:institutions.length>1});});
  layer.selectAll('path.community-location-leader').data(sites.filter(d=>{const p=positions.get(d.id);return Math.hypot(p.point[0]-p.anchor[0],p.point[1]-p.anchor[1])>.1;}),d=>d.id).join('path').attr('class','community-location-leader').attr('aria-hidden','true').attr('d',d=>{const p=positions.get(d.id);return `M ${p.anchor[0]} ${p.anchor[1]} L ${p.point[0]} ${p.point[1]}`;});
  layer.selectAll('path.community-marker').data(sites.toSorted((a,b)=>Number(positions.get(a.id).coincident)-Number(positions.get(b.id).coincident)),d=>d.id).join('path')
   .attr('class',d=>'community-marker '+(d.researchers&&d.groups?'community-both':d.groups?'community-groups':'community-researchers')+(selected===d.id?' selected':''))
   .attr('data-community-location',d=>d.id).attr('role','button').attr('tabindex',0).attr('aria-pressed',d=>String(selected===d.id))
   .attr('aria-label',d=>`${d.title}: ${d.researchers} researchers, ${d.groups} groups`)
   .attr('transform',d=>{const p=positions.get(d.id).point;return `translate(${p[0]},${p[1]}) scale(${1/k})`;})
   .attr('d',d=>d.groups&&!d.researchers?'M -6 -6 H 6 V 6 H -6 Z':'M -6 0 a 6 6 0 1 0 12 0 a 6 6 0 1 0 -12 0')
   .on('click',(_,d)=>{hideTip();choose(d.id);})
   .on('keydown',(e,d)=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(d.id);}})
   .on('mousemove',(e,d)=>showTip(e,`<b>${esc(d.title)}</b><br>${esc(d.city)}, ${esc(d.country)}<br>${d.researchers} researchers · ${d.groups} groups<br>Click to explore profiles`)).on('mouseleave',hideTip);
 }
 function refresh(){
  if(!active)return;
  const kind=$('layer').value,q=$('community-search').value.trim().toLocaleLowerCase(),topicIndex=Number($('topic').value),topic=areas[topicIndex]?.id;
  records=C.records.filter(r=>(kind==='community'||r.kind===kind)&&(!topic||r.topics.includes(topic))&&(!q||[r.title,r.institution,r.country].join(' ').toLocaleLowerCase().includes(q))).sort((a,b)=>a.title.localeCompare(b.title));
  const used=new Set(records.flatMap(r=>r.locationIds));sites=C.locations.filter(i=>used.has(i.id)).map(i=>({...i,locationIds:[i.id],researchers:records.filter(r=>r.kind==='researchers'&&r.locationIds.includes(i.id)).length,groups:records.filter(r=>r.kind==='groups'&&r.locationIds.includes(i.id)).length}));
  if(!sites.some(i=>i.id===selected))selected=null;
  const placed=records.filter(r=>r.locationIds.length).length;
  $('community-status').textContent=`${records.filter(r=>r.kind==='researchers').length} researchers · ${records.filter(r=>r.kind==='groups').length} groups · ${sites.length} institutional locations · ${records.length-placed} profiles without a map location. Directory affiliations; publication year and evidence filters do not apply.`;
  $('community-institution').innerHTML='<option value="">All locations</option>'+sites.toSorted((a,b)=>a.title.localeCompare(b.title)).map(i=>`<option value="${esc(i.id)}">${esc(i.title)}</option>`).join('');$('community-institution').value=selected||'';
  $('community-directory').innerHTML='<h2>Profiles in this view ('+records.length+')</h2><p>All matching profiles remain listed, including those without a map location. Multiple documented affiliations can place a profile at more than one institution. Some secondary affiliations are not mapped.</p>'+list(records);
  panel();draw();
 }
 $('community-search').addEventListener('input',()=>{const url=new URL(location.href);url.searchParams.delete('profile');history.replaceState(null,'',url);refresh();});$('community-institution').addEventListener('change',()=>{selected=$('community-institution').value||null;draw();panel();});
 return {get active(){return active;},draw,refresh,activate(value){active=value;layer.attr('display',active?null:'none');hideTip();if(active)refresh();},reset(){selected=null;$('community-search').value='';refresh();}};
}
