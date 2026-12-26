/* the words, live from Supabase: one row per part of the site. Read only: the key is the public one and the table only lets visitors read.
   The last copy is kept in the browser so a return visit shows the new words straight away. If anything fails, the copy built into the page stays */
const ROWS=['home','projects','setup','timeline','log','fun','contact','apps','apple'];
const show=d=>{try{fill(document.body,d)}catch(x){console.warn('Kept the built-in copy:',x)}send('content',d)};
let last='';try{last=localStorage.getItem('words')||'';if(last)show(JSON.parse(last))}catch{}
fetch(`${DB.url}/rest/v1/site_content?id=in.(${ROWS})&select=id,data`,{cache:'no-store',headers:{apikey:DB.key,authorization:'Bearer '+DB.key}}).then(r=>r.ok?r.json():null).then(rows=>{
  if(!Array.isArray(rows)||!rows.length)return;const d=Object.fromEntries(rows.map(r=>[r.id,r.data])),now=JSON.stringify(d);if(now===last)return;show(d);try{localStorage.setItem('words',now)}catch{}}).catch(()=>{});
