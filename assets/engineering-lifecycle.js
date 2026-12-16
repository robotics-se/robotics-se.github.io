// Progressive enhancement: the static explanation and every research-area link remain in the HTML.
for (const root of document.querySelectorAll('.engineering-lifecycle')) {
 const controls=[...root.querySelectorAll('[data-lifecycle-select]')];
 const panels=[...root.querySelectorAll('[data-lifecycle-panel]')];
 const stages=[...root.querySelectorAll('.lc-stage')];
 const edges=[...root.querySelectorAll('.lc-edge')];
 const status=root.querySelector('.lc-selection-status');
 const reset=root.querySelector('[data-lifecycle-reset]');
 let selected=null,hovered=null,focused=null;
 const title=id=>controls.find(c=>c.dataset.lifecycleSelect===id)?.querySelector('span:not(.lc-number)')?.textContent;
 function emphasize(){
  const active=hovered||focused||selected;
  const isConcern=active&&!stages.some(s=>s.dataset.lifecycleSelect===active);
  const connected=new Set([active]);
  for(const edge of edges)if([edge.dataset.from,edge.dataset.to].includes(active)){connected.add(edge.dataset.from);connected.add(edge.dataset.to);}
  root.dataset.lifecycleEmphasis=active||'';
  root.dataset.lifecycleConcern=String(Boolean(isConcern));
  for(const control of controls){const id=control.dataset.lifecycleSelect;control.dataset.emphasis=!active?'normal':id===active?'active':isConcern&&control.classList.contains('lc-stage')?'related':connected.has(id)?'related':'muted';}
  for(const edge of edges)edge.dataset.emphasis=!active?'normal':isConcern||[edge.dataset.from,edge.dataset.to].includes(active)?'related':'muted';
 }
 function select(id){
  selected=id===selected?null:id;
  for(const control of controls)control.setAttribute('aria-pressed',String(control.dataset.lifecycleSelect===selected));
  for(const panel of panels){const visible=panel.dataset.lifecyclePanel===(selected||'overview');panel.dataset.visible=String(visible);panel.setAttribute('aria-hidden',String(!visible));panel.inert=!visible;}
  status.textContent=selected?`${title(selected)} selected. Related research areas are shown above.`:'Complete lifecycle shown.';
  reset.disabled=!selected;
  emphasize();
 }
 for(const control of controls){
  control.setAttribute('role','button');control.setAttribute('aria-pressed','false');
  control.setAttribute('aria-controls','lifecycle-'+control.dataset.lifecycleSelect);
  control.addEventListener('click',event=>{event.preventDefault();select(control.dataset.lifecycleSelect);});
  control.addEventListener('keydown',event=>{if(event.key===' '){event.preventDefault();control.click();}});
  control.addEventListener('pointerenter',event=>{if(event.pointerType!=='touch'){hovered=control.dataset.lifecycleSelect;emphasize();}});
  control.addEventListener('pointerleave',()=>{hovered=null;emphasize();});
  control.addEventListener('focus',()=>{focused=control.matches(':focus-visible')?control.dataset.lifecycleSelect:null;emphasize();});
  control.addEventListener('blur',()=>{focused=null;emphasize();});
 }
 root.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();hovered=null;focused=null;select(null);}});
 reset.addEventListener('click',()=>{hovered=null;focused=null;select(null);});
 root.querySelector('[data-lifecycle-instruction]').hidden=false;
 root.querySelector('[data-lifecycle-controls]').hidden=false;
 select(null);
 root.classList.add('lc-enhanced');
}
