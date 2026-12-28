const $=s=>document.querySelector(s);
const paths={
 heart:'<path d="M20.7 4.8a5.6 5.6 0 0 0-7.9 0l-.8.9-.8-.9a5.6 5.6 0 0 0-8 7.9l.9.9L12 21l7.9-7.4.8-.9a5.6 5.6 0 0 0 0-7.9Z"/>',
 share:'<path d="M12 15V2m-4 4 4-4 4 4M7 10H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-2"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
 people:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20v-1c0-6 14-6 14 0v1m0-15a3.3 3.3 0 0 1 0 6.2m2 3.3c3 .8 4 2.5 4 5"/>',
 wallet:'<path d="m4 6 13-3v3M5 6h14a2 2 0 0 1 2 2v11a1 1 0 0 1-1 1H5c-2 0-2-2-2-3V8c0-1 1-2 2-2Z"/><path d="M21 11h-5a2 2 0 1 0 0 4h5"/>',
 left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',
 sort:'<path d="M7 20V4m-4 4 4-4 4 4m6-4v16m-4-4 4 4 4-4"/>',
 tree:'<path d="m12 2 6 8h-3l5 8H4l5-8H6Z M12 18v4"/>',
 tag:'<path d="M3 4v7l10 10 8-8L11 3H4Z"/><circle cx="8" cy="8" r="1.2"/>',
 water:'<path d="M2 7q2 2 5 0t5 0 5 0 5 0M2 12q2 2 5 0t5 0 5 0 5 0M2 17q2 2 5 0t5 0 5 0 5 0"/>',
 music:'<path d="M9 17V5l11-2v12M9 9l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="17" cy="16" rx="3" ry="2.5"/>',
 photos:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9" r="1.6"/><path d="m5 20 10-10 6 6"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 15H3V3h12v1"/>',
 x:'<path d="m6 6 12 12M18 6 6 18"/>'
};
const icon=key=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+paths[key]+'</svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
const byId=id=>venues.find(v=>v.id===id);
const guideTitle=document.title;
const sections={
 '':['Explore venues','Metro Vancouver<br>wedding venues','south-bonson'],
 'best':['Best fits','12 places<br>to start','south-bonson','Start with Fort Langley Lions for value, South Bonson for river views or The Alexander for a city party.'],
 'grace-acres':['Private estates','Homes, estates<br>& gardens','grace-acres-estate','Explore properties like Grace Acres. Ask for a wedding agreement and an indoor plan for rain.'],
 'brock-house':['Alternatives','Venues like<br>Brock House'],
 'waterfront':['Outdoor spaces','Weddings<br>by the water','maritime','Lakeside lawns, ocean terraces and river decks. Check which outdoor areas you can reserve privately.'],
 'party':['Party spaces','Dinner<br>& dancing','alexander','Brick warehouses, rooftop terraces and dance halls. Check DJ hours separately from closing time.']
};
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const anchor=(name,url)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(name)+'</a>';
const valid=arr=>[...new Set(arr.filter(id=>byId(id)))];
let saved=new Set(), filters=new Set(), onlySaved=false, shared=[], active=null, pic=0, featured=0, toastTimer;
let section='', results=[], featuredIds=[], limit=18;
const key='venue-notes-v1';
try{saved=new Set(valid(JSON.parse(localStorage.getItem(key)||'[]')))}catch{}
const detail=$('#detail'),box=$('#sharebox');
const controlIds=['city','type','budget','guests','sort','query'];
const filterButtons=[...document.querySelectorAll('[data-filter]')];
const nav=[...document.querySelectorAll('.bar nav a')];
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const words=new Map(venues.map(v=>[v.id,normalize([v.title,v.city,v.place,v.label,v.summary,v.setup,v.type,v.food,v.late].join(' '))]));
const place=v=>'<div class="where">'+icon('pin')+esc(v.place)+(v.ferry?' · Ferry':v.pair?' · Two sites':v.reference?' · Reference':'')+'</div>';
const seats=v=>v.capacity?v.capacity+(v.seats?' seated':v.party?' standing':' max'):'Check capacity';
function heartLabel(v){return (saved.has(v.id)?'Remove from saved venues: ':'Save ')+v.title}
function card(v,index){
 const p=v.photos[0];
 return '<article class="card" data-id="'+v.id+'"><div class="visual"><img '+(index<3?'':'loading="lazy" ')+'src="'+esc(p.file)+'" alt="'+esc(p.alt)+'">'+(v.photos.length>1?'<div class="quantity">'+icon('photos')+v.photos.length+'</div>':'')+'</div>'+
 '<button class="heart circle" aria-pressed="'+saved.has(v.id)+'" aria-label="'+esc(heartLabel(v))+'" data-save="'+v.id+'">'+icon('heart')+'</button>'+
 place(v)+'<h3><button data-open="'+v.id+'">'+esc(v.title)+'</button></h3>'+
 '<div class="line"><span><b>'+esc(v.cost)+'</b> '+esc(v.priceNote??(v.price?'est.':''))+'</span><span>'+seats(v)+'</span></div>'+
 '<span class="time">'+icon('clock')+esc(v.hours)+'</span><p>'+esc(v.summary)+'</p>'+
 (v.cater||v.byo?'<div class="perks">'+[v.cater?'Outside food or caterer':'',v.byo?'Host supplies alcohol':''].filter(Boolean).join(' · ')+'</div>':'')+'</article>'
}
const urlFor=(params={})=>{
 const url=new URL(location.pathname,location.origin);
 const q=new URLSearchParams();
 for(const [key,value] of Object.entries(params))if(value)q.set(key,value);
 url.hash=q.size===1&&q.has('section')?params.section:q.toString();
 return url.href
};
function setSection(id){
 section=Object.hasOwn(sections,id)?id:'';
 const brock=section==='brock-house', [name,title,lead,description]=sections[section];
 $('#guideHero').hidden=brock;
 $('#estateHero').hidden=!brock;
 if(brock)referencePhoto(0);
 else{
  $('#guideHero h1').innerHTML=title;
  $('#guideHero .kicker').textContent='Summer 2027 · '+(section?groups[section].length:venues.length)+' options';
  $('.facts').hidden=!!section;
  $('#headline').textContent=description||'';
  $('#headline').hidden=!description;
  featuredIds=[...new Set([lead,...(section?groups[section]:['alexander','whonnock','richmond-mansion','heritage','aberthau','old-orchard'])])];
  featured=0;changeHero(0)
 }
 nav.forEach(link=>{
  if(link.hash.slice(1)===section)link.setAttribute('aria-current','page');
  else link.removeAttribute('aria-current')
 });
 document.title=section?name+' · Metro Vancouver Wedding Venues':guideTitle;
}
function collection(){
 if(onlySaved)return [...saved].map(byId);
 if(shared.length)return shared.map(byId);
 return section?groups[section].map(byId):venues
}
function setLocations(){
 const cities=[...new Set(collection().map(v=>v.city))].sort();
 $('#city').innerHTML='<option value="">All locations</option>'+cities.map(city=>'<option>'+esc(city)+'</option>').join('');
}
function settings(){
 const state={section,list:shared.join(','),filters:[...filters].join(',')};
 for(const k of controlIds)if($('#'+k).value&&!(k==='sort'&&$('#sort').value==='picks'))state[k]=$('#'+k).value;
 return state
}
function changed(){return filters.size||controlIds.some(k=>k!=='sort'&&$('#'+k).value)}
function render(){
 const src=collection(), {city,type,guests,budget,query,sort}=settings();
 const terms=normalize(query||'').split(' ');
 const fitsBudget=v=>!budget||(budget==='ask'?v.price==null:v.price!=null&&(budget==='above'?v.price>3000:budget==='3000'?v.price<=3000:v.price<Number(budget)));
 $('.estateIntro').hidden=section!=='brock-house'||onlySaved||shared.length;
 results=src.filter(v=>(!city||city===v.city)&&(!type||type===v.type)&&(!guests||v.seats&&v.capacity>=Number(guests))&&fitsBudget(v)
 &&[...filters].every(f=>f==='inland'?!v.water:v[f])&&terms.every(t=>words.get(v.id).includes(t)));
 if(sort==='cost')results.sort((a,b)=>(a.price??Infinity)-(b.price??Infinity));
 if(sort==='size')results.sort((a,b)=>(b.seats?b.capacity:0)-(a.seats?a.capacity:0));
 if(sort==='alpha')results.sort((a,b)=>a.title.localeCompare(b.title));
 $('#strict').hidden=section!=='best'||onlySaved||shared.length||!!changed();
 const blank=onlySaved&&!saved.size;
 $('#cards').innerHTML=results.length?results.slice(0,limit).map(card).join(''):'<div class="empty"><h3>'+(blank?'No saved venues yet':'No matches for these filters')+'</h3><p>'+(blank?'Tap a heart to save a venue on this device.':'Clear a filter or widen the search to see more options.')+'</p><button class="dark" '+(changed()?'data-clear>Clear filters':'data-all>Show all venues')+'</button></div>';
 $('#listTitle').textContent=onlySaved?'Saved venues':shared.length?'Shared shortlist':sections[section][0];
 $('#count').textContent=results.length;
 $('#saved').setAttribute('aria-pressed',onlySaved);
 $('#nSaved').textContent=saved.size;
 $('#saved').setAttribute('aria-label','Saved venues ('+saved.size+')');
 $('#reset').hidden=!changed();
 $('#more').hidden=limit>=results.length;
 $('#showAll').hidden=limit+18>=results.length;
 $('#more').textContent='Show '+Math.max(0,Math.min(18,results.length-limit))+' more';
 $('#showAll').textContent='Show all '+results.length;
 filterButtons.forEach(b=>b.setAttribute('aria-pressed',filters.has(b.dataset.filter)));
 $('#note').hidden=!onlySaved&&!shared.length;
 $('#note').innerHTML=(onlySaved?'Saved in this browser. Share a link to send your picks.':'Someone shared these venues with you. Tap a heart to save your favourites.')+' <button data-all>Show all venues</button>';
 const notes=[];
 if(budget)notes.push('Base rentals in CAD. Check the day, hours, taxes and required extras.');
 if(filters.has('music')||filters.has('dance'))notes.push('Volume limits may apply. Check last call and DJ hours separately.');
 if(filters.has('byo')||filters.has('cater'))notes.push('Check food rules, liquor permits and server requirements for each space.');
 $('#filterHelp').hidden=!notes.length;
 $('#filterHelp').textContent=notes.join(' ');
}
function update(){
 limit=18;render();
 if(!onlySaved)history.replaceState(null,'',urlFor(settings()))
}
function clearControls(){
 filters.clear();
 for(const k of controlIds)$('#'+k).value=k==='sort'?'picks':''
}
function reset(){clearControls();update()}
function seeList(){ $('#explore').scrollIntoView({block:'start'}) }
function all(){history.pushState(null,'',urlFor());fromUrl();seeList()}
$('#reset').onclick=reset;
for(const id of controlIds)$('#'+id).addEventListener(id==='query'?'input':'change',update);
$('#more').onclick=()=>{limit+=18;render()};
$('#showAll').onclick=()=>{limit=results.length;render()};
$('#top').onclick=seeList;
window.addEventListener('scroll',()=>{$('#top').hidden=window.scrollY<1000},{passive:true});
$('#saved').onclick=()=>{
 onlySaved=!onlySaved;shared=[];setLocations();clearControls();
 history.replaceState(null,'',urlFor({section}));update();seeList()
};
filterButtons.forEach(b=>b.onclick=()=>{
 const f=b.dataset.filter;
 if(filters.has(f))filters.delete(f);
 else{
  const opposite={water:'inland',inland:'water',dance:'music',music:'dance'};
  filters.delete(opposite[f]);filters.add(f)
 }
 update()
});
function save(id){
 const on=!saved.has(id);
 if(on)saved.add(id);else saved.delete(id);
 let msg=on?'Saved to this browser':'Removed from saved venues';
 try{localStorage.setItem(key,JSON.stringify([...saved]))}catch{msg=on?'Saved for this visit':'Removed'}
 const b=$('#cards [data-save="'+id+'"]');
 if(onlySaved){const city=$('#city').value;setLocations();$('#city').value=city;render()}else if(!b)render();else{
 b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',heartLabel(byId(id)));$('#nSaved').textContent=saved.size;
 $('#saved').setAttribute('aria-label','Saved venues ('+saved.size+')')
 }
 if(detail.open){const btn=$('#detail [data-save]');btn.setAttribute('aria-pressed',on);btn.innerHTML=icon('heart')+(on?'Saved':'Save')}
 else{clearTimeout(toastTimer);$('.toast').textContent=msg;toastTimer=setTimeout(()=>$('.toast').textContent='',1600)}
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('button');if(!btn)return;
 if(btn.hasAttribute('data-save'))save(btn.dataset.save);
 if(btn.hasAttribute('data-open'))show(byId(btn.dataset.open));
 if(btn.hasAttribute('data-all'))all();
 if(btn.hasAttribute('data-clear'))reset();
 if(btn.hasAttribute('data-close'))btn.closest('dialog').close()
});
function changeHero(n){
 featured=(featured+n+featuredIds.length)%featuredIds.length;const v=byId(featuredIds[featured]),p=v.photos[0];
 $('#cover').src=p.file;$('#cover').alt=p.alt;$('#featured span').textContent=v.title
}
$('#next').onclick=()=>changeHero(1);$('#prev').onclick=()=>changeHero(-1);
$('#featured').onclick=()=>show(byId(featuredIds[featured]));
function referencePhoto(index){
 const tent=index===1;
 $('#estateImage').src=tent?'images/brock-house-tent.jpg':'images/brock-house.jpg';
 $('#estateImage').alt=tent?'Brock House marquee set for dinner':'The Tudor entrance to Brock House framed by trees';
 $('#reference span').textContent=tent?'Brock House · Marquee':'Brock House · Entrance';
 $('#refPrev').onclick=$('#refNext').onclick=()=>referencePhoto(1-index);
}
function changePhoto(d){
 const ps=active.photos;pic=(pic+d+ps.length)%ps.length;
 const p=ps[pic];$('#full').src=p.file;$('#full').alt=p.alt;
 $('#pos').textContent=(pic+1)+' / '+ps.length;
 $('.credit').innerHTML='<span>'+esc(p.alt)+'</span>'+anchor('Photo · '+p.credit,p.src)
}
function show(v){
 if(!v)return;active=v;pic=0;
 detail.innerHTML='<button class="circle close" data-close aria-label="Close venue" autofocus>'+icon('x')+'</button>'+
 '<div class="album"><img id="full" alt=""><button class="move circle" aria-label="Previous picture">'+icon('left')+'</button><button class="move next circle" aria-label="Next picture">'+icon('right')+'</button><span class="quantity" id="pos" aria-live="polite"></span></div><div class="credit"></div>'+
 '<div class="detailText">'+place(v)+'<h2 id="name">'+esc(v.title)+'</h2><div class="chips"><b>'+esc(v.cost)+'</b><span>'+icon('people')+seats(v)+'</span><span>'+icon('clock')+esc(v.hours)+'</span></div>'+
 '<div class="actions"><button data-save="'+v.id+'" aria-pressed="'+saved.has(v.id)+'">'+icon('heart')+(saved.has(v.id)?'Saved':'Save')+'</button><button id="oneShare">'+icon('share')+'Share venue</button></div>'+
 '<div class="cost"><h3>'+esc(v.basis)+'</h3><p>'+esc(v.extra)+'</p></div>'+
 [['The space',v.setup],['Food and drinks',v.food],['Music and closing time',v.late],['Before booking',v.action]].map(([h,t])=>'<h3>'+h+'</h3><p>'+esc(t)+'</p>').join('')+
 '<div class="contact"><a class="btn dark" target="_blank" rel="noopener" href="'+v.links[0][1]+'">Venue details</a>'+(v.email?anchor(v.email,'mailto:'+v.email):'')+(v.call?anchor(v.call+(v.extension?' ext. '+v.extension:''),'tel:+1'+v.call.split(' ')[0].replace(/\D/g,'')):'')+'</div><h3>Sources and more details</h3><div class="links">'+v.links.map(l=>anchor(...l)).join('')+'</div></div>';
 changePhoto(0);
 if(v.photos.length===1)detail.querySelectorAll('.move,#pos').forEach(el=>el.hidden=true);
 $('.move').onclick=()=>changePhoto(-1);$('.move.next').onclick=()=>changePhoto(1);
 $('#oneShare').onclick=()=>share(v);
 let start=0;const album=$('.album');
 album.addEventListener('touchstart',e=>start=e.touches[0].clientX,{passive:true});
 album.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-start;if(Math.abs(d)>55)changePhoto(d<0?1:-1)},{passive:true});
 if(!detail.open)detail.showModal();detail.scrollTop=0
}
detail.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')changePhoto(-1);if(e.key==='ArrowRight')changePhoto(1)});
for(const dialog of [detail,box])dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)dialog.close()}});
detail.addEventListener('close',()=>{
 if(detail.open)return;
 const params=new URLSearchParams(location.hash.slice(1));
 if(params.get('venue')===active?.id)history.replaceState(null,'',urlFor(settings()));
 active=null;
});
function share(v){
 $('#shareTitle').textContent=v?'Share venue':'Share the guide';
 $('#status').textContent='';
 $('#shareText').textContent=v?v.title+' · Anyone with this link can view the venue.':'Anyone with this link can open it. Saved picks are included only when you choose to share them.';
 const options=[['All venues ('+venues.length+')',urlFor()]];
 let current=0;
 const add=(text,url,selected)=>{if(selected)current=options.length;options.push([text,url])};
 if(section)add(sections[section][0]+' ('+groups[section].length+')',urlFor({section}),true);
 if(saved.size)add('Saved venues ('+saved.size+')',urlFor({list:[...saved].join(',')}),onlySaved);
 if(shared.length)add('Shared shortlist ('+shared.length+')',urlFor({list:shared.join(',')}),true);
 if((changed()||$('#sort').value!=='picks')&&results.length)add('Current results ('+results.length+')',urlFor(onlySaved?{list:results.map(v=>v.id).join(',')}:settings()),true);
 $('#options').innerHTML=v?'':options.map(([name],i)=>'<label><input name="scope" type="radio" value="'+i+'" '+(i===current?'checked':'')+'>'+esc(name)+'</label>').join('');
 $('#shareUrl').value=v?urlFor({venue:v.id,section}):options[current][1];
 $('#options').onchange=e=>{$('#shareUrl').value=options[+e.target.value][1];$('#status').textContent=''};
 $('#native').hidden=!navigator.share;
 $('#native').onclick=async()=>{try{await navigator.share({title:v?v.title:document.title,url:$('#shareUrl').value})}catch(err){if(err.name!=='AbortError')$('#status').textContent='Use Copy link to share instead.'}};
 box.showModal()
}
$('#share').onclick=()=>share(null);$('#shareUrl').onclick=e=>e.target.select();
$('#copy').onclick=async()=>{
 const f=$('#shareUrl');let ok=false;
 try{await navigator.clipboard.writeText(f.value);ok=true}catch{f.focus();f.select();try{ok=document.execCommand('copy')}catch{}}
 $('#status').textContent=ok?'Link copied. Ready to paste into a message.':'Select and copy the link above.'
};
function fromUrl(){
 if(box.open)box.close();
 if(detail.open)detail.close();
 const hash=location.hash.slice(1);
 const p=new URLSearchParams(hash);
 const v=byId(p.get('venue'));
 setSection(p.get('section')||hash);
 shared=valid((p.get('list')||'').split(','));onlySaved=false;
 setLocations();clearControls();
 const fs=(p.get('filters')||'').split(',');
 for(const b of filterButtons)if(fs.includes(b.dataset.filter))filters.add(b.dataset.filter);
 for(const k of controlIds){
  const el=$('#'+k), value=p.get(k);
  if(value&&(k==='query'||[...el.options].some(o=>o.value===value)))el.value=value
 }
 limit=18;render();
 if(!v&&(shared.length||changed()))$('#explore').scrollIntoView({block:'start',behavior:'instant'});
 else window.scrollTo({top:0,behavior:'instant'});
 if(v)show(v);
}
for(const link of nav){
 link.onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  if(link.hash===location.hash){e.preventDefault();fromUrl()}
 };
}
fromUrl();window.addEventListener('hashchange',fromUrl);
