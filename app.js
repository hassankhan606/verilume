'use strict';
const $=s=>document.querySelector(s),E=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STOP=new Set('the and for are was were what who how why when which with from that this does did has have into about than then its not you your can will'.split(' '));
const W=s=>(String(s).toLowerCase().match(/[a-z0-9]+/g)||[]).filter(w=>w.length>2&&!STOP.has(w));
const J=async u=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),7000);try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw 0;return await r.json()}finally{clearTimeout(t)}};
const enc=encodeURIComponent,TYPE={wiki:'Encyclopedia',paper:'Research',book:'Book',hn:'Community'};
const SRC={
wiki:async q=>{const d=await J(`https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrsearch=${enc(q)}&gsrlimit=5&prop=extracts|info&exintro=1&explaintext=1&exsentences=5&inprop=url`);
 return Object.values(d.query?.pages||{}).sort((a,b)=>a.index-b.index).filter(p=>p.extract&&!/may refer to/.test(p.extract)).map(p=>({type:'wiki',title:p.title,url:p.fullurl,text:p.extract,score:78,meta:'Wikipedia'}))},
paper:async q=>{const d=await J(`https://api.openalex.org/works?search=${enc(q)}&per-page=5&select=id,title,doi,publication_year,cited_by_count,primary_location`);
 return (d.results||[]).filter(w=>w.title).map(w=>{const c=w.cited_by_count||0,v=w.primary_location?.source?.display_name||'Journal';
 return{type:'paper',title:w.title,url:w.doi||w.id,text:`${v}, ${w.publication_year||''} · cited ${c.toLocaleString()} times`,score:Math.min(95,80+Math.round(Math.log10(c+1)*3)),meta:v}})},
book:async q=>{const d=await J(`https://openlibrary.org/search.json?q=${enc(q)}&limit=4&fields=key,title,author_name,first_publish_year`);
 return (d.docs||[]).map(b=>({type:'book',title:b.title,url:'https://openlibrary.org'+b.key,text:`${(b.author_name||['Unknown author']).slice(0,2).join(', ')} · first published ${b.first_publish_year||'n/a'}`,score:68,meta:'Open Library'}))},
hn:async q=>{const d=await J(`https://hn.algolia.com/api/v1/search?query=${enc(q)}&tags=story&hitsPerPage=4`);
 return (d.hits||[]).filter(h=>h.title).map(h=>{let host='news.ycombinator.com';try{host=new URL(h.url).hostname.replace(/^www\./,'')}catch(e){}
 const b=/\.(gov|edu)$/.test(host)?25:0;return{type:'hn',title:h.title,url:h.url||`https://news.ycombinator.com/item?id=${h.objectID}`,text:`${host} · ${h.points||0} points · ${h.num_comments||0} comments`,score:42+b+Math.min(10,Math.round((h.points||0)/100)),meta:host}})}};
let S=null,filt='all';
const NM={wiki:'Wikipedia',paper:'OpenAlex',book:'Open Library',hn:'Hacker News'};
const sents=t=>(t.replace(/\s+/g,' ').match(/[^.!?]+[.!?]+(?=\s|$)/g)||[]).map(s=>s.trim()).filter(s=>s.length>30);
const nums=s=>new Set((s.match(/\b\d[\d,]*(?:\.\d+)?\b/g)||[]).map(x=>x.replace(/,/g,'')).filter(x=>!(/^\d{4}$/.test(x)&&x>=1000&&x<=2100)));
const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return''}};
function analyze(items){const wk=items.filter(i=>i.type==='wiki'),qs=new Set(W(S.q)),all=[];
 wk.forEach((it,n)=>sents(it.text).forEach((s,p)=>{const w=W(s),o=w.filter(x=>qs.has(x)).length;all.push({s,n:items.indexOf(it),sc:o*3-p*.7-n*1.2+(n===0?2:0),w:new Set(w)})}));
 const pick=[...all].sort((a,b)=>b.sc-a.sc).slice(0,3).sort((a,b)=>a.n-b.n||all.indexOf(a)-all.indexOf(b));
 const clash=[];for(let i=0;i<all.length&&!clash.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j];if(a.n===b.n)continue;
  const sh=[...a.w].filter(x=>b.w.has(x)).length,na=nums(a.s),nb=nums(b.s);
  if(sh>=5&&na.size&&nb.size&&![...na].some(x=>nb.has(x))){clash.push([a,b]);break}}
 return{pick,clash}}
const lvl=s=>s>=75?['hi','High trust','var(--ok)']:s>=55?['me','Medium trust','var(--md)']:['lw','Low trust','var(--lo)'];
function render(){if(!S)return;const o=$('#out');o.hidden=false;
 const prog=`<div class="prog">${Object.keys(NM).map(k=>`<span><i class="d ${['','ok','no'][S.st[k]]}"></i>${NM[k]}</span>`).join('')}</div>`;
 if(!S.done){o.innerHTML=prog+`<div class="card"><div class="sk"></div><div class="sk" style="width:88%"></div><div class="sk" style="width:60%"></div></div>`;return}
 const items=[...S.items].sort((a,b)=>b.score-a.score);
 if(!items.length){o.innerHTML=prog+`<div class="card"><p class="lb">No results</p>${navigator.onLine?'Nothing found. Check spelling or try fewer words.':'You are offline. Reconnect to search.'}</div>`;return}
 const{pick,clash}=analyze(items),avg=Math.round(items.slice(0,5).reduce((t,i)=>t+i.score,0)/Math.min(5,items.length)),[c,l,col]=lvl(avg);
 const main=(pick.length?`<div class="card"><p class="lb"><svg class="i"><use href="#i-shield"/></svg>Evidence-based answer</p><div class="ans">${pick.map(p=>`${E(p.s)}<a href="#s${p.n+1}">${p.n+1}</a>`).join(' ')}</div><button class="btn2" id="share"><svg class="i"><use href="#i-link"/></svg>Copy link</button></div>`:`<div class="card"><p class="lb">Answer</p>No direct summary found. The sources below may still help.</div>`)
 +(clash.length?`<div class="card warn"><p class="lb"><svg class="i"><use href="#i-alert"/></svg>Possible contradiction</p>${clash.map(([a,b])=>`<p><q>${E(a.s)} [${a.n+1}]</q></p><p style="color:var(--mu)">but</p><p><q>${E(b.s)} [${b.n+1}]</q></p>`).join('')}<p style="color:var(--mu)">Numbers differ. Open both and check dates and definitions.</p></div>`:'')
 +`<div class="card"><p class="lb">Sources · ${items.length}</p><div class="fil">${['all',...new Set(items.map(i=>i.type))].map(t=>`<button class="chip ${t===filt?'on':''}" data-f="${t}">${t==='all'?'All':TYPE[t]}</button>`).join('')}</div>`
 +items.map((i,n)=>[i,n]).filter(([i])=>filt==='all'||i.type===filt).map(([i,n])=>{const[tc,tl]=lvl(i.score),h=host(i.url);
  return`<div class="src" id="s${n+1}"><div class="n">${n+1}</div><div><a href="${E(i.url)}" target="_blank" rel="noopener noreferrer">${E(i.title)}</a><p>${E(i.text.slice(0,180))}${i.text.length>180?'…':''}</p><div class="meta"><span class="tag ${tc}">${tl} · ${i.score}</span><span class="tag ty">${TYPE[i.type]}</span><span class="tag ty">${E(h)}</span></div></div></div>`}).join('')+'</div>';
 const side=`<div class="side"><div class="card"><p class="lb">Overall trust</p><div class="ring"><svg viewBox="0 0 100 100"><circle class="t" cx="50" cy="50" r="40"/><circle class="v" id="rv" cx="50" cy="50" r="40" stroke="${col}" stroke-dasharray="0 251.3"/></svg><b>${avg}</b></div><p class="ctr">${l} · based on top ${Math.min(5,items.length)} sources</p></div></div>`;
 o.innerHTML=prog+`<div class="grid"><div>${main}</div>${side}</div>`;
 requestAnimationFrame(()=>requestAnimationFrame(()=>{const r=$('#rv');if(r)r.setAttribute('stroke-dasharray',`${avg*2.513} 251.3`)}));
 const sh=$('#share');if(sh)sh.onclick=async()=>{try{await navigator.clipboard.writeText(location.href);sh.lastChild.textContent='Copied!'}catch(e){sh.lastChild.textContent=location.href}}}
async function go(q){q=q.trim();if(!q)return;$('#q').value=q;$('#hero').hidden=true;$('#how').hidden=true;$('#chips').hidden=true;
 S={q,items:[],done:false,st:{wiki:0,paper:0,book:0,hn:0}};filt='all';history.replaceState(null,'','?q='+enc(q));document.title=q+' – Verilume';saveRecent(q);render();
 await Promise.allSettled(Object.keys(SRC).map(k=>SRC[k](q).then(r=>{S.items.push(...r);S.st[k]=1;if(!S.done)render()}).catch(()=>{S.st[k]=2;render()})));
 S.done=true;render();scrollTo({top:0})}
function saveRecent(q){try{const r=[q,...JSON.parse(localStorage.vq||'[]').filter(x=>x!==q)].slice(0,5);localStorage.vq=JSON.stringify(r);showRecent()}catch(e){}}
function showRecent(){try{const r=JSON.parse(localStorage.vq||'[]');$('#recent').innerHTML=r.length&&!S?'Recent '+r.map(x=>`<button class="chip" data-q="${E(x)}">${E(x)}</button>`).join(''):''}catch(e){}}
$('#f').onsubmit=e=>{e.preventDefault();go($('#q').value)};
document.addEventListener('click',e=>{const q=e.target.closest('[data-q]'),f=e.target.closest('[data-f]');if(q)go(q.dataset.q);if(f){filt=f.dataset.f;render()}});
$('#chips').innerHTML=['Height of Mount Everest','Is coffee bad for you','How do vaccines work','Who invented the telephone'].map(x=>`<button class="chip" data-q="${x}">${x}</button>`).join('');
$('#theme').onclick=()=>{const d=document.documentElement,dark=(d.dataset.t||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'))==='dark';d.dataset.t=dark?'light':'dark'};
showRecent();const p=new URLSearchParams(location.search).get('q');if(p)go(p);
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
