'use strict';
// Direct-file preview uses the same generated pages; hosted URLs remain unchanged.
const runtimeScript = document.querySelector('script[data-site-root]');
const filePreview = location.protocol === 'file:';
const localRoot = runtimeScript ? new URL('../', runtimeScript.src) : null;
const hostedRoot = runtimeScript?.dataset.siteRoot || '/';
function previewHref(raw) {
  if (!filePreview || !localRoot || !raw.startsWith(hostedRoot)) return raw;
  const target = new URL(raw.slice(hostedRoot.length), localRoot);
  if (target.pathname.endsWith('/')) target.pathname += 'index.html';
  return target.href;
}
if (filePreview) document.querySelectorAll('a[href]').forEach(anchor => {
  anchor.setAttribute('href', previewHref(anchor.getAttribute('href')));
});
let offlinePromise;
function offlineData() {
  if (!offlinePromise) offlinePromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = new URL('assets/offline-data.js', localRoot).href;
    script.onload = () => resolve(window.RSEOfflineData);
    script.onerror = () => reject(new Error('Offline data unavailable'));
    document.head.append(script);
  });
  return offlinePromise;
}

const menu = document.querySelector('.menu-button');
const nav = document.querySelector('#primary-nav');
menu?.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  nav?.classList.toggle('is-open', open);
});
document.addEventListener('keydown', event => {
  if(event.key!=='Escape')return;
  const expanded=nav?.querySelector('.nav-group[open]');
  if(expanded){expanded.open=false;expanded.querySelector('summary').focus();return;}
  if(menu?.getAttribute('aria-expanded')==='true'){
    menu.setAttribute('aria-expanded','false');nav?.classList.remove('is-open');menu.focus();
  }
});
const normalise = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const form = document.querySelector('[data-filter-form]');
if (form) {
  const records = [...document.querySelectorAll('[data-record]')];
  const fields = [...form.querySelectorAll('input,select')];
  const empty = document.querySelector('[data-empty]');
  const count = document.querySelector('[data-count]');
  function apply(writeUrl = true) {
    const values = Object.fromEntries(fields.map(field => [field.name,field.value]));
    let shown = 0;
    records.forEach(record => {
      const match = Object.entries(values).every(([key,value]) => !value || (key === 'q'
        ? normalise(value).trim().split(/\s+/).every(term => normalise(record.dataset.search || '').includes(term))
        : (key === 'topic' || key === 'category') ? (record.dataset[key] || '').split(' ').includes(value) : record.dataset[key] === value));
      record.hidden = !match;if(match) shown++;
    });
    count.textContent = `${shown} of ${records.length} ${records.length === 1 ? 'record' : 'records'}`;
    document.querySelectorAll('[data-community-category]').forEach(section => {
      section.hidden = ![...section.querySelectorAll('[data-record]')].some(record => !record.hidden);
    });
    empty.hidden = shown !== 0;
    if (writeUrl) {
      const url = new URL(location.href);
      fields.forEach(field => {if(field.value)url.searchParams.set(field.name,field.value);else url.searchParams.delete(field.name);});
      if(!filePreview)history.replaceState(null,'',url);
    }
  }
  function fromUrl() {
    const params = new URLSearchParams(location.search);
    fields.forEach(field => {
      const value = params.get(field.name) || '';
      field.value = field.tagName === 'SELECT' && ![...field.options].some(option => option.value === value) ? '' : value;
    });
    apply(false);
  }
  form.addEventListener('input',()=>apply());form.addEventListener('change',()=>apply());
  form.addEventListener('submit',event=>{event.preventDefault();apply();});
  form.addEventListener('reset',event=>{event.preventDefault();fields.forEach(field=>{field.value='';});apply();});
  document.querySelector('[data-reset]')?.addEventListener('click',()=>{form.reset();fields[0].focus();});
  window.addEventListener('popstate',fromUrl);fromUrl();
}
let citationData;
document.querySelectorAll('[data-copy]').forEach(button => button.addEventListener('click',async()=>{
  const status=document.querySelector(`[data-copy-status="${button.dataset.copy}"]`);
  try {
    const script = document.querySelector('script[src$="site.js"]');
    if(!citationData){if(filePreview)citationData=(await offlineData()).citations;else{const response=await fetch(new URL('../citations.json',script.src));if(!response.ok)throw Error();citationData=await response.json();}}
    await navigator.clipboard.writeText(citationData[button.dataset.copy]);status.textContent='Citation copied';
    document.dispatchEvent(new CustomEvent('rse:citation-copied',{detail:{id:button.dataset.copy}}));
  } catch {status.textContent='Copy unavailable. Use the BibTeX download.';}
}));
const searchForm=document.querySelector('#site-search');
if(searchForm){
  const input=searchForm.querySelector('input');const output=document.querySelector('#search-results');const status=document.querySelector('#search-status');
  let indexPromise,request=0;
  async function search(writeUrl=true){
    const current=++request;const query=input.value.trim();output.replaceChildren();
    if(writeUrl){const url=new URL(location.href);if(query)url.searchParams.set('q',query);else url.searchParams.delete('q');if(!filePreview)history.replaceState(null,'',url);}
    if(!query){status.textContent='Enter a keyword to search the portal.';return;}
    status.textContent='Searching…';
    try {
      indexPromise ||= filePreview?offlineData().then(data=>data.search):fetch(output.dataset.index).then(r=>{if(!r.ok)throw Error();return r.json();});
      const index=await indexPromise;if(current!==request)return;
      const terms=normalise(query).split(/\s+/);
      const matches=index.filter(record=>terms.every(term=>normalise(record.title+' '+record.description+' '+record.text).includes(term)))
        .map(record=>({...record,score:terms.reduce((n,term)=>n+(normalise(record.title).includes(term)?10:0)+(normalise(record.description).includes(term)?3:0),0)}))
        .sort((a,b)=>b.score-a.score||a.title.localeCompare(b.title));
      status.textContent=matches.length?`${matches.length} ${matches.length===1?'result':'results'} for “${query}”`:`No results for “${query}”. Try a broader keyword.`;
      for(const record of matches){const article=document.createElement('article');article.className='record';const heading=document.createElement('h2');const anchor=document.createElement('a');anchor.href=previewHref(record.url);anchor.textContent=record.title;heading.append(anchor);const description=document.createElement('p');description.textContent=record.description;article.append(heading,description);output.append(article);}
    }catch{indexPromise=null;status.textContent='Search could not load. Please use the research, library and resource links in the navigation.';}
  }
  input.value=new URLSearchParams(location.search).get('q')||'';
  searchForm.addEventListener('submit',event=>{event.preventDefault();search();});
  let timer;input.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(()=>search(),180);});
  window.addEventListener('popstate',()=>{input.value=new URLSearchParams(location.search).get('q')||'';search(false);});search(false);
}
// Move fully dated events to the historical archive as time passes, without inventing dates for proposed editions.
const archive=document.querySelector('[data-events-past]');
const upcoming=document.querySelector('[data-events-upcoming]');
if(archive&&upcoming){
  const today=new Date().toISOString().slice(0,10);
  upcoming.querySelectorAll('[data-event-date]').forEach(el=>{
    const end=el.dataset.eventEnd||el.dataset.eventDate;
    if(end&&end<today){const row=el.closest('article');row.querySelector('.tag').textContent='Archive';archive.prepend(row);}
  });
  if(!upcoming.querySelector('article')){const p=upcoming.querySelector('p')||document.createElement('p');p.textContent='No future event with a confirmed date is currently recorded. Check the official series pages for announcements.';if(!p.parentNode)upcoming.append(p);}
}

const contributionForm=document.querySelector('#contribution-form');
contributionForm?.addEventListener('submit',event=>{
 event.preventDefault();const fields=new FormData(contributionForm);
 const body=['Contribution: '+fields.get('kind'),'Source: '+fields.get('source'),'Research area: '+fields.get('area'),'Details: '+fields.get('details')].join('\n\n');
 const target='mailto:'+contributionForm.dataset.recipient+'?subject='+encodeURIComponent('RSE portal — '+fields.get('kind'))+'&body='+encodeURIComponent(body);
 const status=document.querySelector('#contribution-status');status.replaceChildren();const link=document.createElement('a');link.href=target;link.textContent='Open this draft in your email application';status.append(link);status.append(' — review and send it there.');
});

// Native disclosure menus also work without JavaScript. Enhance focus and dismissal.
const navigationGroups=[...document.querySelectorAll('.nav-group')];
navigationGroups.forEach(group=>group.addEventListener('toggle',()=>{
 if(group.open)navigationGroups.forEach(other=>{if(other!==group)other.open=false;});
}));
document.addEventListener('click',event=>{
 if(!nav?.contains(event.target))navigationGroups.forEach(group=>{group.open=false;});
});
