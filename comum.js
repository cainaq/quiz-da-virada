// Peças usadas pela TV (index.html) e pelo celular (jogar.html)
const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const rnd=n=>Math.floor(Math.random()*n),shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const COL=['#ffd02e','#ff8db0','#7fe3c4','#ffa45c'];
const SKIN=['#ffdcc2','#f0bd95','#d1935f','#a5693f','#6f4328'],HAIR=['#2a1b18','#5d3721','#b0672c','#edc25e','#c9ccd6'],SHIRT=['#ff5c8a','#fffaf0','#ffd02e','#35b99a','#ff8a3d','#8f7bf0'];
const HN=['Curto','Longo','Cacheado','Coque','Careca','Chanel'],BN=['Sem barba','Barba','Bigode'],XN=['Nenhum','Óculos','Óculos escuros','Chapéu','Boné'];

function face(p){
 if(p.photo)return `<img class="${p.cut?'cut':'ph'}" alt="" src="${esc(p.photo)}">`;
 const s=SKIN[p.skin],h=HAIR[p.hc],c=SHIRT[p.shirt],x=p.extra;
 const back=p.hair==1?`<path fill="${h}" d="M25 45C22 8 78 8 75 45L81 88Q50 98 19 88Z"/>`:p.hair==5?`<path fill="${h}" d="M24 44C22 10 78 10 76 44L77 68H23Z"/>`:p.hair==2?`<g fill="${h}"><circle cx="50" cy="27" r="22"/><circle cx="30" cy="36" r="14"/><circle cx="70" cy="36" r="14"/><circle cx="27" cy="52" r="9"/><circle cx="73" cy="52" r="9"/></g>`:p.hair==3?`<circle cx="50" cy="12" r="10" fill="${h}"/>`:'';
 const base=back+`<path fill="${c}" d="M13 108C13 88 32 82 50 82S87 88 87 108Z"/><path fill="${s}" d="M41 66h18v17q-9 9-18 0Z"/><circle cx="29" cy="49" r="5" fill="${s}"/><circle cx="71" cy="49" r="5" fill="${s}"/><ellipse cx="50" cy="47" rx="21" ry="25" fill="${s}"/>`;
 const top=p.hair==4?'':`<path fill="${h}" d="M28 45C25 12 75 12 72 45C69 33 62 30 55 29C46 35 34 34 28 45Z"/>`;
 const hat=x==3?`<path fill="#f3d9a0" d="M20 32Q50 22 80 32Q50 41 20 32M33 28Q34 8 50 10Q66 8 67 28Z"/><path d="M33 27Q50 20 67 27" stroke="#ff5c8a" stroke-width="4" fill="none"/>`:x==4?`<path fill="#ff5c8a" d="M28 33C28 8 72 8 72 33Q50 26 28 33M55 29Q80 26 86 35Q70 33 55 33Z"/>`:'';
 const out=base+top+hat;
 const d='#2a1b18';
 return `<svg viewBox="0 0 100 110" aria-hidden="true"><g style="filter:brightness(0) invert(1)" stroke="#000" stroke-width="7" stroke-linejoin="round">${out}</g>${base}<path d="M55 23A21 25 0 0 1 52 72C66 60 65 36 55 23Z" opacity=".12"/><path fill="#0002" d="M41 73q9 6 18-2v5q-9 7-18 1Z"/>`+
 (p.beard==1?`<path fill="${h}" d="M29 50C30 82 70 82 71 50C68 61 61 59 50 59S32 61 29 50Z"/>`:p.beard==2?`<path fill="${h}" d="M38 60Q44 53 50 57Q56 53 62 60Q55 62 50 60Q45 62 38 60Z"/>`:'')+
 `<g fill="${d}"><circle cx="41" cy="47" r="2.6"/><circle cx="59" cy="47" r="2.6"/></g><path d="M36 41q5-3 9 0M55 41q5-3 9 0M50 48l-2 6h3" stroke="${d}" stroke-width="1.8" fill="none" stroke-linecap="round"/><path fill="#fff" stroke="${d}" stroke-width="1.5" d="M42 62Q50 64 58 62Q50 72 42 62Z"/>`+top+
 (x==1||x==2?`<g fill="${x==2?d:'#fff3'}" stroke="${d}" stroke-width="2"><circle cx="41" cy="47" r="7.5"/><circle cx="59" cy="47" r="7.5"/><path d="M48 46h4"/></g>`:'')+hat+`</svg>`}

// ranking: lista de pessoas já ordenada, pontos, ganho da rodada e quem destacar
const placeOf=(id,pts,ids)=>1+ids.filter(o=>(pts[o]||0)>(pts[id]||0)).length;
function rankHTML(list,pts,gain,me,all=list){const ids=all.map(p=>p.id),m=Math.max(1,...ids.map(i=>pts[i]||0));
 return '<ol class="rank">'+list.map(p=>`<li class="${p.id==me?'me':''}"><strong>${placeOf(p.id,pts,ids)}º</strong>${face(p)}<div>${esc(p.name)} ${gain[p.id]?`<em>+${+gain[p.id]}</em>`:''}<div class="bar" style="width:${(pts[p.id]||0)/m*100}%"></div></div><b>${+(pts[p.id]||0)}</b></li>`).join('')+'</ol>'}
const titleHTML=t=>`<h1 aria-label="${esc(t)}">`+t.split(/\s+/).map((w,a)=>'<span aria-hidden="true">'+[...w].map((l,i)=>{const k=(i*3+a*2+l.charCodeAt(0))%6;return `<i style="background:${['#fffaf0','#ffd02e','#ff5c8a','#141a4a','#7fe3c4','#ffa45c'][k]};color:${k==3?'#fff':'#141a4a'};transform:rotate(${(i*7+a*5)%9-4}deg);font-family:${['inherit','Georgia,serif','Impact,sans-serif'][(i+a)%3]}">${esc(i%3==1?l.toLowerCase():l.toUpperCase())}</i>`}).join('')+'</span>').join('')+'</h1>';
const skyHTML=[[190,210,150,'#ff5c8a'],[1420,180,175,'#ffd02e'],[1180,90,80,'#7fe3c4'],[480,70,75,'#ffa45c'],[70,560,85,'#7fe3c4'],[1540,540,80,'#ff8db0']].map(([x,y,r,c])=>`<g transform="translate(${x} ${y})" stroke="${c}" stroke-width="${r/22}" stroke-linecap="round" fill="${c}" opacity=".5">`+Array.from({length:16},(_,i)=>{const a=i*Math.PI/8,k=i%2?.7:1,C=Math.cos(a)*r*k,D=Math.sin(a)*r*k;return `<path fill="none" d="M${C*.3} ${D*.3}L${C*.85} ${D*.85}"/><circle cx="${C}" cy="${D}" r="${r/34}"/>`}).join('')+'</g>').join('')+
 '<path fill="#1c279f" d="M0 800Q200 750 400 795T800 795T1200 795T1600 790V900H0Z"/><path fill="#17218a" d="M0 850Q200 810 400 848T800 848T1200 848T1600 842V900H0Z"/>';