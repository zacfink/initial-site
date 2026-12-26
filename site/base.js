/* shared helpers. Sections talk through send() and on(), so one can break or be removed without taking the others down */
const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)');
/* anything that changes the page's height goes through grow(): it plays the change from the old height to the new one,
   so what's below slides instead of jumping. Plain height animation, because Safari can't do it from CSS alone.
   keep: an element that stays put on screen meanwhile (the "Show less" button, so the page rolls up above it) */
const EASE='cubic-bezier(.22,1,.36,1)';
const grow=(el,change,{keep,to}={})=>{const from=el.getBoundingClientRect().height,y=keep?.getBoundingClientRect().top;el._grow?.cancel();change();if(calm.matches)return Promise.resolve();
  const end=to?.()??el.getBoundingClientRect().height,d=Math.abs(end-from);if(d<1)return Promise.resolve();
  el.style.overflow='clip';const a=el._grow=el.animate({height:[from+'px',end+'px']},{duration:Math.min(620,300+d*.35),easing:EASE});
  if(keep){const hold=()=>{if(el._grow!==a)return;const off=keep.getBoundingClientRect().top-y;if(Math.abs(off)>.5)scrollBy({top:off,behavior:'instant'});if(a.playState==='running')requestAnimationFrame(hold)};hold()}
  return a.finished.then(()=>{el._grow=null;el.style.overflow='';return true},()=>false)};
const fadeIn=els=>calm.matches||[...els].forEach((x,i)=>x.animate({opacity:[0,1],transform:['translateY(8px)','none']},{duration:380,delay:Math.min(i,6)*25,easing:EASE,fill:'backwards'}));
/* dropdowns. In a group (name="…"), opening one closes the other at the same pace */
document.querySelectorAll('details[name]').forEach(d=>{d.dataset.group=d.getAttribute('name');d.removeAttribute('name')});
const toggle=(d,open,keep)=>{if(open===(d.open&&!d.classList.contains('closing')))return;const bar=d.querySelector('summary');
  if(open)grow(d,()=>{d.classList.remove('closing');d.open=true});
  else grow(d,()=>d.classList.add('closing'),{keep,to:()=>{d.open=false;const h=d.getBoundingClientRect().height;d.open=true;return h}}).then(done=>{if(done!==false){d.classList.remove('closing');d.open=false}});
  if(open)fadeIn([...d.children].filter(x=>x!==bar))};
document.addEventListener('click',e=>{const bar=e.target.closest?.('summary'),d=bar?.parentElement;if(!d||d.tagName!=='DETAILS')return;e.preventDefault();const open=!d.open||d.classList.contains('closing');
  if(open&&d.dataset.group)document.querySelectorAll(`details[data-group="${d.dataset.group}"][open]`).forEach(x=>x!==d&&toggle(x,false,bar));toggle(d,open)});
const esc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
/* ---- words and links from the backend ----
   data-b="text:home.hero.text href:home.hero.link" fills an element from that field. data-list="setup.prompts" repeats its children, one per item;
   inside it the names are the item's own. A blank field hides its element, a missing one keeps the copy typed here.
   Text can hold **bold** and [a link](https://…). Never put markup from the backend on the page without esc() or rich(). */
const ROOT='../',DB={url:"https://pstkmidnowzkfwinktqn.supabase.co",key:"sb_publishable_QgpbTzYlJd4J4s9VvQAkjA_SYr5IJfH"};
const link=v=>{const u=String(v??'').trim();return /^(https?:|mailto:|#)/i.test(u)?u:/^[\w-]+\/[\w./-]*$/.test(u)?ROOT+u:''};
const rich=v=>esc(v).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,(m,t,u)=>link(u)?`<a href="${link(u)}">${t}</a>`:t);
const at=(o,path)=>path.split('.').reduce((x,k)=>x?.[k],o);
const bits=el=>el.dataset.b.split(' ').map(x=>{const i=x.indexOf(':');return [x.slice(0,i),x.slice(i+1)]});
const inside=(root,sel)=>[...(root.matches?.(sel)?[root]:[]),...root.querySelectorAll(sel)].filter(x=>{const l=x.parentElement?.closest('[data-list]');return !l||l===root.parentElement||!root.contains(l)});
const fill=(root,data,fresh)=>{
  inside(root,'[data-b]').forEach(el=>{let hide=false,set=false;bits(el).forEach(([to,path])=>{let v=at(data,path);if(v==null&&fresh)v='';if(v==null||typeof v==='object')return;v=String(v).trim();set=true;
    if(to==='text'){if(v){if(el.dataset.was!==v){el.innerHTML=rich(v);el.dataset.was=v}}else hide=true}
    else if(to==='href'||to==='src'){const u=link(v);if(u)el.setAttribute(to,u);else hide=true}
    else if(to==='alt'||to.startsWith('data-'))el.setAttribute(to,v)});if(set)el.hidden=hide});
  inside(root,'[data-list]').forEach(box=>{const items=at(data,box.dataset.list);if(!Array.isArray(items)||!items.length)return;
    const kids=box._kids??=[...box.children],key=el=>{const t=inside(el,'[data-b]').find(x=>bits(x)[0][0]==='text');return [t?.textContent.trim(),bits(t)[0][1]]};kids.forEach(k=>k._key??=key(k)[0]);const name=key(kids[0])[1];
    box.replaceChildren(...items.filter(x=>x&&typeof x==='object').map(x=>{let k=kids.find(k=>k._key===String(x[name]).trim()),fresh=!k;if(!k){k=kids[0].cloneNode(true);k.querySelectorAll('[data-own]').forEach(o=>o.remove());k.removeAttribute('open')}fill(k,x,fresh);k.querySelectorAll('[data-own]').forEach(o=>o.style.display=x.image?'none':'');return k}))})};
const send=(name,detail)=>document.dispatchEvent(new CustomEvent(name,{detail}));
const on=(name,fn)=>document.addEventListener(name,e=>{try{fn(e.detail)}catch(x){console.warn('Kept the built-in copy:',name,x)}});
