// EDIT THIS PART
const TEACHINGS=[
// {title:'',book:'John',passage:'John 3:1-21',type:'Sunday Sermon',date:'2026-12-27',speaker:'Pastor Fred',summary:'',image:'',youtube:'VIDEO_ID',audio:'audio/file.mp3',cues:[[0,'John 3:1'],[600,'John 3:16']]}
];
const SONGS=[/* {title:'',audio:'audio/song.mp3'} */];
const PRODUCTS=[/* {title:'',price:500,image:'',text:''} */];
const CFG={whatsapp:'',/* e.g. 2547XXXXXXXX */ mpesa:'',/* e.g. Paybill 000000, account TITHE */ spotify:'',apple:'',youtube:'',supabaseUrl:'',supabaseKey:''/* publishable key only */};
// END OF EDITABLE PART
const $=id=>document.getElementById(id);
const player=t=>`<h3>${t.title}</h3>${t.youtube?`<iframe id="yf" allowfullscreen title="${t.title}" src="https://www.youtube.com/embed/${t.youtube}"></iframe>`:''}${t.audio?`<h3>Audio only</h3><audio controls src="${t.audio}"></audio>`:''}`;
async function verse(ref){if(!ref)return;$('vr').value=ref;$('vs').textContent='Loading '+ref+'…';
 for(const [id,v] of [['en','kjv'],['sw','swahili']]){try{const r=await fetch(`https://bible-api.com/${encodeURIComponent(ref)}?translation=${v}`);if(!r.ok)throw 0;$(id).textContent=(await r.json()).text}catch(e){$(id).textContent='Not found. Check the reference and your connection.'}}
 $('vs').textContent=ref}
$('vf').onsubmit=e=>{e.preventDefault();verse($('vr').value.trim())};
function play(i){const t=TEACHINGS[i];location.hash='sermons';$('player').innerHTML=player(t);verse(t.passage);
 const au=$('player').querySelector('audio');let last;if(au&&t.cues)au.ontimeupdate=()=>{const c=t.cues.filter(c=>c[0]<=au.currentTime).pop();if(c&&c[1]!==last)verse(last=c[1])};
 setTimeout(()=>$('player').scrollIntoView(),50)}
function book(n){$('bt').textContent=n;document.querySelectorAll('#books66 button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===n));
 const l=TEACHINGS.map((t,i)=>[t,i]).filter(x=>x[0].book===n);
 $('tl').innerHTML=l.length?l.map(([t,i])=>`<div class="row"><div><b>${t.title}</b><br>${t.passage}<br>${t.type}, ${t.date}</div><button class="btn" onclick="play(${i})">Play</button></div>`).join(''):'<p>No teachings from this book yet.</p>'}
$('books66').innerHTML=[['Old Testament',0,39],['New Testament',39,66]].map(([h,a,b])=>`<h3>${h}</h3>`+bk.slice(a,b).map(n=>`<button onclick="book('${n}')">${n}</button>`).join('')).join('');book('Genesis');
const weeks={};TEACHINGS.map((t,i)=>({...t,i})).sort((a,b)=>b.date.localeCompare(a.date)).forEach(t=>{const d=new Date(t.date+'T12:00');d.setDate(d.getDate()-d.getDay());(weeks[d.toDateString()]??=[]).push(t)});
$('weeks').innerHTML=Object.entries(weeks).map(([w,l])=>`<h3>Week of ${w}</h3><div class="cards">${l.map(t=>`<article class="card">${t.image?`<img src="${t.image}" alt="">`:''}<h3>${t.title}</h3><p class="note">${t.speaker}, ${t.date}</p><p>${t.summary}</p><button class="btn" onclick="play(${t.i})">View sermon</button></article>`).join('')}</div>`).join('')||'<p>This Sunday’s teaching will appear here.</p>';
$('songs').innerHTML=SONGS.map(s=>`<div class="row"><b>${s.title}</b><audio controls src="${s.audio}"></audio></div>`).join('')||'<p>Songs are coming soon.</p>';
for(const [id,k] of [['sp','spotify'],['am','apple'],['yt','youtube']])CFG[k]?$(id).href=CFG[k]:$(id).hidden=true;
$('shop').innerHTML=PRODUCTS.map(p=>`<article class="card">${p.image?`<img src="${p.image}" alt="">`:''}<h3>${p.title}</h3><p>${p.text}</p><b>KES ${p.price}</b><br>${CFG.whatsapp?`<a class="btn" href="https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent('I would like to order '+p.title)}">Order on WhatsApp</a>`:'<a class="btn" href="#visit">Contact us to order</a>'}</article>`).join('')||'<p>Books and materials are coming soon.</p>';
$('gf').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),t=f.get('type');$('gout').textContent=t.startsWith('Resources')||!CFG.mpesa?`Please contact the church office to give your ${t.toLowerCase()}.`:`Send KES ${f.get('what')} by M-Pesa to ${CFG.mpesa}.`};
// Listening for spoken references (Chrome and Edge)
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec;
if(!SR)$('ear').hidden=true;else $('ear').onclick=()=>{if(rec){rec.stop();rec=null;$('ear').textContent='Listen for references';return}
 rec=new SR();rec.continuous=true;rec.lang='en-KE';rec.onresult=e=>{const s=e.results[e.results.length-1][0].transcript;for(const b of [...bk].reverse()){const m=s.match(new RegExp(`\\b${b}\\b\\D{0,12}(\\d+)(?:\\D{1,10}(\\d+))?`,'i'));if(m){verse(`${b} ${m[1]}${m[2]?':'+m[2]:''}`);break}}};rec.onend=()=>rec&&rec.start();rec.start();$('ear').textContent='Stop listening'};
// Live: members sign in; only the pastor can change the stream (enforced by supabase.sql)
const box=$('livebox');
if(!CFG.supabaseUrl||!window.supabase)box.innerHTML='<p>Live services are not set up yet.</p>';else{const db=supabase.createClient(CFG.supabaseUrl,CFG.supabaseKey);
 const draw=async()=>{const {data:{user}}=await db.auth.getUser();
  if(!user){box.innerHTML='<p>Sign in to watch.</p><input id="em" type="email" placeholder="Email"><input id="pw" type="password" placeholder="Password"><br><button class="btn" id="in">Sign in</button><button class="btn line" id="up">Create account</button><p id="le"></p>';
   for(const [id,fn] of [['in','signInWithPassword'],['up','signUp']])$(id).onclick=async()=>{const {data,error}=await db.auth[fn]({email:$('em').value,password:$('pw').value});if(error)$('le').textContent=error.message;else if(data.session)draw();else $('le').textContent='Check your email to confirm your account.'};return}
  const {data}=await db.from('live').select('video').single(),v=data?.video;
  box.innerHTML=(/^[\w-]{11}$/.test(v)?player({title:'Live now',youtube:v}):'<p>No service is live right now.</p>')+'<div id="adm"></div><button class="btn line" id="out">Sign out</button>';
  $('out').onclick=async()=>{await db.auth.signOut();draw()};
  const {data:p}=await db.rpc('is_pastor');if(p){$('adm').innerHTML='<input id="vid" placeholder="YouTube live video ID (empty to end)"><button class="btn" id="go">Update live</button>';$('go').onclick=async()=>{await db.from('live').update({video:$('vid').value.trim()}).eq('id',1);draw()}}};draw()}
