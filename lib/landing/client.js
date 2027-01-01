{
const $=i=>document.getElementById(i),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const M=window.Motion,still=matchMedia('(prefers-reduced-motion:reduce)').matches||!M;
const store={get(k){try{return localStorage.getItem(k)}catch(e){}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

/* ---------- content (moves to one content file in the repo) ---------- */
const {lanes:LANES,teams:TEAMS,price:PRICE,faq:FAQ,projects:PROJECTS}=window.LABS;

/* ---------- drawn screens, sample data ---------- */
const box=(a,b,c)=>`<svg viewBox="0 0 46 46"><rect width="46" height="46" fill="${a}"/>${b}</svg>`;
const sack=box('#f6e3c0','<path d="M14 15c-4 7-5 18-2 22h22c3-4 2-15-2-22z" fill="#b9853f"/><path d="M15 9h16l-3 6H18z" fill="#8f6229"/><path d="M17 24h12v7H17z" fill="#f6e3c0"/>'),
 can=box('#dfe9d0','<path d="M13 14h20v25H13z" fill="#5d7f2d"/><path d="M17 8h7v6h-7z" fill="#42601b"/><path d="M26 10h6v4h-6z" fill="none" stroke="#42601b" stroke-width="2"/><path d="M17 21h12v9H17z" fill="#f3d75a"/>'),
 jar=box('#fbdcd2','<path d="M14 15h18v21c0 2-2 3-3 3H17c-2 0-3-1-3-3z" fill="#c5442a"/><path d="M13 9h20v6H13z" fill="#7a2413"/><path d="M14 22h18v8H14z" fill="#fff3ee"/>'),
 crate=box('#d9e4f4','<path d="M8 17h30v20H8z" fill="#8a5a34"/><path d="M8 23h30M8 30h30" stroke="#d9e4f4" stroke-width="2"/><circle cx="15" cy="14" r="5" fill="#d8382e"/><circle cx="24" cy="12" r="5" fill="#e2622a"/><circle cx="32" cy="14" r="5" fill="#d8382e"/>');
const S={
orders:`<div class="scr web"><div class="side"><b>Counter</b><span class="on">Today</span><span>Orders</span><span>Customers</span><span>Payments</span><span>Messages</span><span>Insights</span></div><div class="main"><div class="ttl"><b>Good morning</b><span>Tuesday</span></div><div class="kp"><div><small>Orders today</small><b>48</b></div><div><small>Sales today</small><b>₹2,16,400</b></div><div><small>Still to collect</small><b>₹84,200</b></div></div><div class="ask"><p>3 customers who usually order on Tuesdays haven’t yet.</p><span>Send a reminder</span></div><div class="two"><div class="cols">${[42,55,48,63,58,74,66,92].map((v,i)=>`<i style="--v:${v};--n:${i}"></i>`).join('')}</div><div class="tb"><div><span>Order 1048</span><span>₹12,400</span><em>Packed</em></div><div><span>Order 1047</span><span>₹6,850</span><em>On the way</em></div><div><span>Order 1046</span><span>₹21,000</span><em class="w">Payment due</em></div><div><span>Order 1045</span><span>₹3,200</span><em>Delivered</em></div></div></div></div></div>`,
shop:`<div class="scr ph"><p class="hd">Order in bulk</p><p class="find">Search rice, oil, spices</p><div>${[[sack,'Basmati rice','25 kg sack',4],[can,'Cooking oil','15 L tin',2],[jar,'Chilli paste','Case of 12',0],[crate,'Tomatoes','20 kg crate',3]].map(([s,n,p,q])=>`<div class="it">${s}<div><b>${n}</b><small>${p}</small></div><div class="qty">${q?`<u>–</u>${q}`:''}<u class="p">+</u></div></div>`).join('')}</div><div class="go"><span>9 items</span><span>Place order</span></div></div>`,
track:`<div class="scr ph"><p class="hd">On its way</p><div class="map"><svg viewBox="0 0 210 140" preserveAspectRatio="xMidYMid slice"><path d="M-10 40h230M-10 104h230M46-10v160M150-10v160" stroke="#fff" stroke-width="13"/><path d="M46 122V104h104V40h38" fill="none" stroke="#4361ee" stroke-width="5" stroke-linejoin="round"/><circle cx="188" cy="40" r="8" fill="#0d2446"/><rect x="92" y="94" width="28" height="19" rx="4" fill="#4361ee"/><rect x="112" y="98" width="8" height="8" fill="#cfe0ff"/></svg></div><div class="stp"><div style="--n:0"><b>Order placed</b><small>11:40 PM</small></div><div style="--n:1"><b>Packed</b><small>5:15 AM</small></div><div style="--n:2"><b>Out for delivery</b><small>7:05 AM</small></div><div class="no" style="--n:3"><b>Delivered</b><small>By 8:30 AM</small></div></div><div class="go"><span>Order again</span><span>9 items</span></div></div>`,
chat:`<div class="scr chat"><p class="msg me" style="--n:0">Which invoices are overdue?</p><p class="msg" style="--n:1">Three. The oldest is 18 days late.</p><div class="tb" style="--n:1.4"><div><span>Invoice 311</span><span>₹21,000</span><em class="w">18 days</em></div><div><span>Invoice 318</span><span>₹9,600</span><em class="w">11 days</em></div><div><span>Invoice 324</span><span>₹14,150</span><em class="w">4 days</em></div></div><p class="msg me" style="--n:2.4">Draft reminders for all three.</p><p class="msg" style="--n:3.4">Done. 3 drafts are waiting for your OK.</p><div class="type"><span>Ask about your business</span><span>Send</span></div></div>`,
land:`<div class="scr land"><div class="bar2"><b>Pedalworks</b><span>Repairs&ensp; Prices&ensp; Visit</span></div><div style="position:absolute;left:2.6em;top:7.2em"><h4 style="left:0;top:0">Your bike, fixed by Friday.</h4></div><span class="cta2">Book a repair</span><svg viewBox="0 0 470 330"><circle cx="300" cy="150" r="145" fill="#ff8a3c"/><g fill="none" stroke="#2a1a05" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><g class="wh"><circle cx="130" cy="240" r="74"/><path d="M130 166v148M56 240h148" stroke-width="3"/></g><g class="wh"><circle cx="360" cy="240" r="74"/><path d="M360 166v148M286 240h148" stroke-width="3"/></g><path d="M130 240l58-112h118l-72 112zM234 240l-52-128M360 240L300 96h34"/><path d="M160 110h46"/></g><circle cx="234" cy="240" r="15" fill="#2a1a05"/></svg></div>`,
leads:`<div class="scr board"><div class="ttl"><b>This week’s leads</b><span>Reddit, X and LinkedIn</span></div><div class="kan"><div><h5>Found<span>18</span></h5><p style="--n:0">Needs an app for bookings<small>Reddit, 2 hours ago</small></p><p style="--n:1">Hiring a second support person<small>LinkedIn, today</small></p><p style="--n:2">Lost orders in chat again<small>X, yesterday</small></p></div><div><h5>Drafted<span>9</span></h5><p style="--n:3">Reply ready for your OK<small>Clinic booking idea</small></p><p style="--n:4">Intro ready for your OK<small>Founder, first product</small></p></div><div><h5>You close<span>4</span></h5><p style="--n:5">Call on Thursday, 4 PM<small>Wants a demo first</small></p><p style="--n:6">Asked for a price<small>Two systems to start</small></p></div></div></div>`};
S.leads=S.leads.replace('Clinic booking idea','Booking app idea');
const SLIDES=[['orders','Orders dashboard','Web app'],['shop','Bulk ordering','Mobile app'],['chat','Ask your business','AI chat'],['land','Repair shop','Landing page'],['leads','Lead board','AI system screen'],['track','Delivery tracking','Mobile app']];

/* ---------- render ---------- */
$('lanes').innerHTML=LANES.map((l,i)=>`<div class="lane" style="--i:${i}"><b>${l.n}</b><div class="lay raw" aria-hidden="true"><span class="slip a">${l.w[1][0]}</span><span class="slip b">${l.w[0][0]}</span></div><div class="lay done"><span class="slip a" aria-hidden="true">${l.w[1][1]}</span><span class="slip b">${l.w[0][1]}</span></div><i class="gate"></i><p><strong>${l.c}</strong> ${l.u}</p></div>`).join('');
const ledger=(rows,story)=>`<div class="row top"><i class="fld"></i><div class="team">${story?'The work':'The team'}</div><div class="sys">${story?'The AI system':'Our AI system'}</div></div>`+rows.map((r,i)=>`<div class="row" style="--i:${i}"><i class="fld"></i><div class="team"><h3>${r[0]}${r.length>4&&r[1]?` <small>${r[1]}</small>`:''}</h3><p>${r.at(-3)}</p></div><div class="sys"><h3>${r.at(-2)}</h3><p>${r.at(-1)}</p></div></div>`).join('');
$('teams').innerHTML=ledger(TEAMS);
const shots=window.LABS.screens||[];
const slides=shots.length?shots.map(s=>`<figure class="slide shot"><div class="pic"><img src="${s.image}" alt="${s.name}, ${s.type}"></div><figcaption><b>${s.name}</b>${s.type}</figcaption></figure>`):SLIDES.map(([k,n,t])=>`<figure class="slide"><div class="pic" role="img" aria-label="${n}, ${t}, drawn with sample data">${S[k]}</div><figcaption><b>${n}</b>${t}, sample data</figcaption></figure>`);
$('reel').innerHTML=`<div class="track" style="--t:${slides.length*7}s">${slides.join('')}${slides.join('').replace(/<figure /g,'<figure aria-hidden="true" ')}</div>`;
$('faqs').innerHTML=FAQ.map(([q,a],i)=>`<details class="q" name="faq"${i?'':' open'}><summary>${q}</summary><p>${a}</p></details>`).join('');
const linked=p=>p.links.map(([t,u])=>`<a class="more" href="${u}" target="_blank" rel="noopener"><i></i>${t}</a>`).join('');
const real=p=>p.images.map(src=>`<img class="scr real" src="${src}" alt="${p.name} screen, sample data">`).join('');
$('cases').innerHTML=Object.entries(PROJECTS).map(([id,p],i)=>`<div class="panel" style="--i:${i}"><article class="case ${p.side}">
 <div class="txt"><p>${p.tag}</p><h3>${p.name}</h3><p>${p.line}</p><h4>AI systems used</h4><ul class="sysl">${p.used.map((u,n)=>`<li style="--n:${n}">${u}</li>`).join('')}</ul>${p.quote?`<blockquote>${p.quote.text}<cite>${p.quote.by}</cite></blockquote>`:p.quoteGap?`<p class="gap qg"><span>${p.quoteGap}</span></p>`:''}<div class="acts">${p.k?`<a class="more" href="#${id}"><i></i>Read the story</a>`:''}${linked(p)}</div></div>
 <div class="art"${p.images.length?` data-n="${p.images.length}"`:` data-art="${p.art.join(',')}"`}><i></i>${real(p)}</div></article></div>`).join('');
/* portrait screenshots are framed as phones */
$$('img.real').forEach(i=>{const f=()=>i.classList.toggle('tall',i.naturalHeight>i.naturalWidth);i.complete?f():i.addEventListener('load',f)});
$$('[data-art]').forEach(a=>a.insertAdjacentHTML('beforeend',a.dataset.art.split(',').map(k=>S[k]).join('')));

/* ---------- currency and cost bars ---------- */
let cur=store.get('gcfl-cur')==='inr'?'inr':'usd';
const ids=['c-dev','c-gro','c-gtm','c-par','c-del'],segs=$$('#hire i');
function cost(){const p=PRICE[cur],v=ids.map(i=>Math.max(0,+$(i).value||0)),t=v.reduce((a,b)=>a+b,0);
 $('sum').textContent=p.sym+t.toLocaleString(p.loc);segs.forEach((s,i)=>s.style.flexGrow=t?v[i]/t*10:0);
 $('aib').style.width=Math.max(1.5,Math.min(100,t?p.runN/t*100:100))+'%'}
function money(c,fill){cur=c;store.set('gcfl-cur',c);const p=PRICE[c];
 $$('[data-c]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===c));
 $$('[data-p]').forEach(e=>{e.textContent=p[e.dataset.p];if(fill&&!still)M.animate(e,{opacity:[0,1],y:[14,0]},{duration:.4,ease:[.16,1,.3,1]})});
 $$('[data-p]').forEach(e=>e.style.display='inline-block');
 $$('[data-sym]').forEach(e=>e.textContent=p.sym);ids.forEach((i,n)=>$(i).value=p.costs[n]);cost()}
$$('[data-c]').forEach(b=>b.onclick=()=>b.dataset.c!==cur&&money(b.dataset.c,1));
ids.forEach(i=>$(i).addEventListener('input',cost));money(cur);

/* ---------- two doors ---------- */
const split=$('split');
$$('[data-side]').forEach(d=>{d.onpointerenter=e=>e.pointerType==='mouse'&&(split.dataset.path=d.dataset.side);d.onfocusin=()=>split.dataset.path=d.dataset.side});
document.addEventListener('click',e=>{const a=e.target.closest('[data-go],[data-why]');if(!a)return;const w=a.dataset.go||a.dataset.why;split.dataset.path=w});
$$('.menu a').forEach(a=>a.addEventListener('click',()=>a.closest('details').open=false));

/* ---------- forms ---------- */
const msg={'pa-site':'Add your website, or one line about your idea.','pa-prob':'Tell us the problem in a few words.'};
const why=e=>!e.value.trim()?(msg[e.id]||'Add your work email.'):e.type==='email'&&!/^\S+@\S+\.\S+$/.test(e.value.trim())?'This email looks incomplete. Check it once.':'';
function check(e){const m=why(e);$(e.id+'-e').textContent=m;m?e.setAttribute('aria-invalid','true'):e.removeAttribute('aria-invalid');return !m}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function form(id,busy,run){const f=$(id),fs=$$('[required]',f),b=f.querySelector('[type=submit]'),t=b.textContent,fail=$(id+'-fail');
 fs.forEach(e=>{e.addEventListener('blur',()=>e.value.trim()&&check(e));e.addEventListener('input',()=>e.hasAttribute('aria-invalid')&&check(e))});
 f.onsubmit=async ev=>{ev.preventDefault();const bad=fs.filter(e=>!check(e));if(bad.length)return bad[0].focus();
  fail.textContent='';b.setAttribute('aria-busy','true');b.textContent=busy;
  try{await run()}catch(e){fail.textContent='That did not send. Please email getcodefree.tech@gmail.com.';return}finally{b.removeAttribute('aria-busy');b.textContent=t}
  f.hidden=true;$(id+'-ok').hidden=false;$(id+'-ok').focus({preventScroll:true});f.reset()}}
const send=async d=>{const r=await fetch('/api/send-email',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)});if(!r.ok)throw new Error('send failed')};
const sheet=$('sheet'),echo=(a,b,d)=>$(a).addEventListener('input',()=>{const v=$(a).value.trim();$(b).textContent=v||d;sheet.dataset.s=$('pa-site').value.trim()||$('pa-prob').value.trim()?1:0});
echo('pa-site','e-site','Your website or idea');echo('pa-prob','e-prob','Your problem, in your own words');
form('pre','Sending',async()=>{sheet.dataset.s=2;await send({name:'Pre-audit request',email:$('pa-mail').value.trim(),projectBrief:`Website or idea: ${$('pa-site').value.trim()}\nProblem: ${$('pa-prob').value.trim()}`});sheet.dataset.s=3;$('stamp').textContent='With a person now'});

/* ---------- project pages ---------- */
const home=$('home'),proj=$('project');
function page(id){const p=PROJECTS[id];if(!p.k)return;
 const drawn=!p.images.length,what=drawn?`${p.name} screens, drawn with sample data`:`${p.name} screens, sample data`;document.title=p.name+' | GetCodeFree Labs';
 proj.innerHTML=`<article class="pg ${p.k}"><div class="in hd1"><a class="more" href="#work"><i></i>All work</a><h1>${p.name}</h1><div class="meta"><p class="sub">${p.line}</p><div class="acts"><p style="font-weight:700">${p.tag}</p>${linked(p)}</div></div></div>
 <div class="stagep${drawn?'':' photo'}" role="img" aria-label="${what}"><i></i>${drawn?p.hero.map(k=>S[k]).join(''):real(p)}</div>
 <section class="sec in duo"><div><h2>The problem</h2><p class="gap qg"><span>One or two lines on the problem go here.</span></p></div><div><h2>What we built</h2>${p.built.map(t=>`<p>${t}</p>`).join('')}</div></section>${p.teams.length?`
 <section class="sec in"><h2 class="h">The teams we’re building</h2><dl class="teamlist">${p.teams.map(([t,d])=>`<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>${p.after.map(t=>`<p class="after">${t}</p>`).join('')}</section>`:''}
 <section class="systems"><div class="in"><h2 class="h">AI systems we built</h2></div><div class="ledger">${ledger(p.sys,true)}</div></section>
 <section class="sec in duo"><div><h2>The result</h2><p class="gap qg"><span>Real numbers only. Add them when you have them.</span></p></div><div><h2>What the client says</h2><p class="gap qg"><span>Quote, name and role go here.</span></p></div></section>
 <section><div class="in"><h2 class="h" style="margin-bottom:0">Screens</h2></div><div class="shots" tabindex="0" role="group" aria-label="${what}">${drawn?p.shots.map(k=>S[k]).join(''):real(p)}</div><p class="in note">${drawn?'Drawn screens with sample data.':'Product screens with sample data.'}</p></section>
 <section class="sec in"><h2 class="h">Screen recording</h2><div class="gap vid"><div><i></i><span>The recording goes here.</span></div></div></section>
 <div class="in"><div class="end"><h2>Want this for your business?</h2><div><a class="btn" href="#book">Book a free call</a><a class="more" href="#${p.next[0]}"><i></i>Next: ${p.next[1]}</a></div></div></div></article>`;
 proj.querySelectorAll('img.real').forEach(i=>{const f=()=>i.classList.toggle('tall',i.naturalHeight>i.naturalWidth);i.complete?f():i.addEventListener('load',f)});
 proj.hidden=false;home.hidden=true}
let back=0,shown='';
function route(){const id=location.hash.slice(1),was=shown;
 if(PROJECTS[id]?.k){if(!was)back=scrollY;shown=id;const from=!was&&$(`home`).querySelector(`[href="#${id}"]`)?.closest('.case')?.querySelector('.art .scr');
  const go=()=>{if(from)from.style.viewTransitionName='';page(id);scrollTo({top:0,behavior:'instant'});const s=proj.querySelector('.stagep .scr');if(from)s.style.viewTransitionName='shot'};
  if(document.startViewTransition&&!still&&from){from.style.viewTransitionName='shot';document.startViewTransition(go).finished.finally(()=>{const s=proj.querySelector('.stagep .scr');if(s)s.style.viewTransitionName='';takeover(proj)})}
  else{go();takeover(proj)}
  return}
 if(shown&&id!=='book'){shown='';proj.hidden=true;proj.innerHTML='';home.hidden=false;document.title='GetCodeFree Labs home page';
  const t=id&&$(id);t&&t!==$('work')?t.scrollIntoView({behavior:'instant'}):scrollTo({top:back,behavior:'instant'})}}
addEventListener('hashchange',route);

/* ---------- motion ---------- */
const E=[.16,1,.3,1],T=[.65,0,.35,1];
/* the teal side takes each row over, top to bottom */
function takeover(root){if(still)return;$$('.ledger',root).forEach(l=>{const f=$$('.fld',l),s=$$('.sys',l),wide=l.clientWidth>980;
 if(!wide||l.dataset.seen)return;f.forEach(e=>e.style.transform='translateX(72%)');s.forEach(e=>e.style.opacity=0);
 M.inView(l,()=>{l.dataset.seen=1;f.forEach((e,i)=>M.animate(e,{x:['72%','0%']},{duration:.85,ease:E,delay:i*.09}));s.forEach((e,i)=>M.animate(e,{opacity:[0,1],x:[26,0]},{duration:.5,ease:E,delay:.28+i*.09}))},{amount:.25})})}
/* who's behind: words rise one by one, numbers count up; booking steps arrive in turn */
const big=document.querySelector('.who .big');
if(!still){
 const arrive=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;arrive.unobserve(e.target);e.target.classList.add('shown');
  $$('[data-count]',e.target).forEach(b=>M.animate(0,+b.dataset.count,{duration:1.2,ease:[.16,1,.3,1],onUpdate:v=>b.textContent=Math.round(v)+'+'}))}),{threshold:.3});
 ['.who','.book'].forEach(s=>{const el=document.querySelector(s);el.classList.add('anim');arrive.observe(el)})}
/* screens: one continuous slide, pauses on hover */
const reel=$('reel');
$('play').onclick=()=>{const p=reel.classList.toggle('paused');$('play').textContent=p?'Play':'Pause';$('play').setAttribute('aria-pressed',p)};
/* work: a panel plays its entrance when it arrives, and shrinks back as the next one covers it */
const panels=$$('.panel');
if(!still){const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const first=!e.target.classList.contains('in-view');e.target.classList.add('in-view');$$('.scr',e.target).forEach((s,n,all)=>{s.classList.add('on');if(first)M.animate(s,{opacity:[0,1],y:[120,0],rotate:[n%2?9:-9,0]},{type:'spring',stiffness:120,damping:n===all.length-1?11:18,delay:n*.08,opacity:{duration:.35,delay:n*.08}})})}else if(e.boundingClientRect.top>0){e.target.classList.remove('in-view');$$('.scr',e.target).forEach(s=>s.classList.remove('on'))}}),{threshold:.35});
 panels.forEach(p=>{p.classList.add('anim');seen.observe(p)});
 let queued=0;const paint=()=>{queued=0;panels.forEach((p,i)=>{const n=panels[i+1],c=p.firstElementChild;let k=0;
  if(n&&getComputedStyle(p).position==='sticky')k=Math.max(0,Math.min(1,1-(n.getBoundingClientRect().top-p.getBoundingClientRect().top)/p.offsetHeight));
  c.style.transform=k?`scale(${1-.08*k})`:'';c.style.opacity=k?1-.6*k:''})};
 addEventListener('scroll',()=>queued||(queued=requestAnimationFrame(paint)),{passive:true});paint()}

if(!still){
 takeover(document);
 const fill=$('fill');M.scroll(M.animate(fill,{scaleX:[0,1]},{ease:'linear'}),{target:$('time'),offset:['start 0.85','start 0.3']});
 const bs=document.querySelector('.book .slash i');bs.style.transformOrigin='50% 0';M.inView('.book',()=>{M.animate(bs,{scaleY:[0,1]},{duration:.9,ease:T})},{amount:.2});

 /* hero: raw work waits at the slash, you OK it, finished work comes out */
 const stage=$('stage'),you=$('you'),tickP=you.querySelector('path'),L=$$('.lane').map((el,i)=>({el,a:$$('.slip.a',el),b:$$('.slip.b',el),n:1,c:LANES[i].c,num:el.querySelector('strong'),gate:el.querySelector('.gate')}));
 let play=true,vis=true;const pause=$('pause');pause.hidden=false;
 pause.onclick=()=>{play=!play;pause.textContent=play?'Pause':'Play'};
 new IntersectionObserver(([e])=>vis=e.isIntersecting).observe(stage);
 const ready=async()=>{while(!play||!vis||document.hidden||home.hidden)await wait(250)};
 const dist=e=>parseFloat(getComputedStyle(e).width)+gap(e);
 const gap=e=>{const l=e.closest('.lay'),h=l.clientHeight,sw=parseFloat(getComputedStyle(e.closest('.hero')).getPropertyValue('--sw'));return sw+h*.462+20};
 const place=i=>{const s=stage.getBoundingClientRect(),g=L[i].gate.getBoundingClientRect(),o=L[0].gate.getBoundingClientRect();return{x:g.left-o.left,y:g.top-o.top}};
 const set=(els,o)=>els.forEach(e=>Object.assign(e.style,o));
 (async()=>{await wait(1100);
  for(let k=0;;k=(k+1)%L.length){await ready();const l=L[k],w=LANES[k].w,D=dist(l.a[0]);
   await M.animate(you,place(k),{duration:k?.42:.7,ease:T});
   tickP.style.strokeDasharray=20;M.animate(tickP,{strokeDashoffset:[20,0]},{duration:.3,ease:'easeOut'});
   await M.animate(you,{scale:[1,.92,1]},{duration:.28});
   M.animate(l.b,{x:[D,D+90],opacity:[1,0]},{duration:.4,ease:[.4,0,1,1]});
   await M.animate(l.a,{x:[0,D]},{duration:.85,ease:T});
   l.num.textContent=++l.c;M.animate(l.num,{y:[-9,0],opacity:[.2,1]},{duration:.35,ease:E});
   l.n=(l.n+1)%w.length;l.b.forEach((e,j)=>e.textContent=w[l.n][j]);
   M.animate(l.b,{x:[-70,0],opacity:[0,1]},{duration:.5,ease:E});
   [l.a,l.b]=[l.b,l.a];await wait(520)}})();
 addEventListener('resize',()=>{clearTimeout(stage.t);stage.t=setTimeout(()=>L.forEach(l=>{const D=dist(l.a[0]);M.animate(l.b,{x:D},{duration:0});M.animate(l.a,{x:0},{duration:0})}),200)});
}
if(PROJECTS[location.hash.slice(1)]?.k)route();
}
