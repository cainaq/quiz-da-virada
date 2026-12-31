// Tela da TV: comanda o jogo, soma os pontos e mostra o ranking
const app=$('app'),bar=$('bar'),dlg=$('dlg'),KEY='quiz-virada-tv-1';
const uid=()=>Math.random().toString(36).slice(2,9);
const look=i=>({skin:[1,2,3,0,4][i%5],hair:[0,1,2,5,3,0,4][i%7],hc:[0,1,0,2,4,3][i%6],shirt:i*5%6,beard:[0,0,0,0,0,1,2][i%7],extra:[0,0,1,0,3,0,0,2,0,4][i%10]});
const person=(name,i)=>({id:uid(),name,...look(i)});
let S={title:'Quiz da virada',rounds:'15',secs:30,bonus:true,sound:true,sample:true,phase:'lobby',game:null,qs:PERGUNTAS,sala:'',dono:'',
 people:['Vovó Lia','Vovô Zeca','Tia Nice','Tio Beto','Carol','Duda','Rafa','Bia','Theo','Nina','Primo Léo','Madrinha'].map(person)};
let net=null,erro='',donos={},resp={},t0=0,offResp=null,tick,wait,closing=false;

const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch(e){return false}};
const go=(p,v)=>net?net.gravar('salas/'+S.sala+'/'+p,v).catch(falhou):Promise.resolve();
function falhou(e){erro='Falha ao falar com o Firebase: '+(e&&e.code||e&&e.message||e);note(erro)}
const jogando=()=>S.people.filter(p=>donos[p.id]);                       // quem entrou pelo celular
const noRank=()=>S.people.filter(p=>donos[p.id]||S.game.pts[p.id]);
const pt=id=>S.game.pts[id]||0;
const order=()=>noRank().sort((a,b)=>pt(b.id)-pt(a.id)||a.name.localeCompare(b.name));
const NIVEL={1:'Fácil',2:'Médio',3:'Difícil'},PONTOS={1:100,2:200,3:300};
const ultima=()=>S.game.i==S.game.n,vale=()=>PONTOS[S.game.cur.nivel]*(ultima()?2:1);
const valor=()=>NIVEL[S.game.cur.nivel]+': vale '+vale()+' pontos'+(ultima()?' (última, em dobro!)':'');
// Sorteia n perguntas, divididas entre os níveis, e ordena das fáceis para as difíceis.
// Dá preferência às que ainda não saíram; as repetidas voltam da mais antiga para a mais recente.
function sortear(n){
 const v=S.vistas||[],l={};for(const k of [1,2,3])l[k]=shuf(S.qs.map((_,i)=>i).filter(i=>S.qs[i].nivel==k)).sort((a,b)=>v.indexOf(S.qs[a].t)-v.indexOf(S.qs[b].t));
 const f=[];for(let k=1;f.length<n;k=k%3+1)if(l[k].length)f.push(l[k].shift());
 return f.sort((a,b)=>S.qs[a].nivel-S.qs[b].nivel)}
const link=()=>new URL('jogar.html',location.href).href.split('#')[0]+'#'+S.sala;
function qr(){const q=qrcode(0,'M');q.addData(link());q.make();return q.createSvgTag({cellSize:4,margin:8,scalable:true})}

let ac;function tone(f,t=.12,w=0){if(!S.sound)return;try{ac=ac||new AudioContext;const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.type='triangle';g.gain.setValueAtTime(.18,ac.currentTime+w);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+w+t);o.connect(g).connect(ac.destination);o.start(ac.currentTime+w);o.stop(ac.currentTime+w+t)}catch(e){}}
const yes=()=>[523,659,784].forEach((f,i)=>tone(f,.25,i*.1)),nope=()=>[220,165].forEach((f,i)=>tone(f,.3,i*.16));


function stop(){clearInterval(tick);clearTimeout(wait)}

// O que os celulares enxergam. A resposta certa só vai depois que a pergunta fecha.
function publicar(){
 const g=S.game,c=g&&g.cur,f=S.phase,p={titulo:S.title,fase:f};
 if(g){p.pts=g.pts;p.n=g.n;p.i=g.i}
 if(c&&f!='lobby'){p.q=c.q;p.t=c.t;p.opts=c.opts;p.valor=valor()}
 if(f=='ask')p.t0=net?net.agora:0;
 if(f=='reveal'||f=='rank'){p.certa=c.certa;p.ganho=g.gain}
 return go('publico',p)}
function sync(){if(!net)return;const o={};S.people.forEach((p,n)=>o[p.id]=JSON.parse(JSON.stringify({...p,n})));go('pessoas',o);
 Object.keys(donos).filter(id=>!o[id]).forEach(id=>go('donos/'+id,null));publicar()}

function begin(){
 if(!net)return note(erro||'Ainda conectando. Espere um instante.');
 if(!jogando().length)return note('Espere pelo menos uma pessoa entrar pelo celular.');
 if(!S.qs.length)return note('Adicione pelo menos uma pergunta.');
 S.game={id:uid(),n:Math.min(+S.rounds,S.qs.length),i:0,fila:sortear(Math.min(+S.rounds,S.qs.length)),pts:{},gain:{},back:{},cur:null};next()}
function next(){const g=S.game;if(g.i>=g.n){S.phase='end';render();publicar();yes();return}
 g.i++;g.gain={};
 const q=S.qs[g.fila[g.i-1]];S.vistas=[...(S.vistas||[]).filter(x=>x!=q.t),q.t];
 const opts=shuf(q.o.filter(Boolean));
 g.cur={q:g.id+'-'+g.i,t:q.t,nivel:q.nivel,opts,certa:opts.indexOf(q.o[0]),fim:+S.secs?Date.now()+S.secs*1000:0};
 S.phase='ask';resp={};t0=0;closing=false;render();publicar();escutar()}
function escutar(){offResp&&offResp();offResp=net.ouvir('salas/'+S.sala+'/respostas/'+S.game.cur.q,v=>{resp=v||{};conta()},falhou)}
function conta(){if(S.phase!='ask')return;const j=jogando(),n=j.filter(p=>resp[p.id]).length;
 if($('cnt'))$('cnt').textContent=n+' de '+j.length+(n==1?' respondeu':' responderam');
 if(j.length&&n==j.length&&!closing)wait=setTimeout(fechar,500)}
function clock(){const c=S.game.cur,el=$('t');if(!c.fim)return;
 tick=setInterval(()=>{const r=Math.max(0,c.fim-Date.now());if(el)el.style.width=r/(S.secs*10)+'%';if(!r)fechar()},100)}
async function fechar(){
 if(S.phase!='ask'||closing)return;closing=true;stop();
 await go('publico/fase','fechada');                 // a partir daqui o banco recusa respostas
 await new Promise(r=>setTimeout(r,500));            // chegam as que já estavam a caminho
 const g=S.game,c=g.cur;g.back={...g.pts};g.gain={};
 for(const p of S.people){const r=resp[p.id];if(!r||r.o!==c.certa)continue;
  let v=vale();if(S.bonus&&+S.secs&&t0)v+=Math.round((ultima()?100:50)*Math.min(1,Math.max(0,1-(r.t-t0)/(S.secs*1000))));
  g.pts[p.id]=pt(p.id)+v;g.gain[p.id]=v}
 c.cont=c.opts.map((_,i)=>Object.values(resp).filter(r=>r.o===i).length);
 S.phase='reveal';render();publicar();Object.keys(g.gain).length?yes():nope()}
function ranking(){if(S.phase!='reveal')return;S.phase='rank';render();publicar()}
function note(t){$('msg')&&($('msg').textContent=t)}

const sel=(id,v,o)=>`<select id="${id}">`+o.map(([a,b])=>`<option value="${a}" ${a==v?'selected':''}>${b}</option>`).join('')+'</select>';
const grid=()=>`<div id="people" class="${net?'join':''}">`+S.people.map(p=>`<button class="p ${donos[p.id]?'in':''}" data-a="edit" data-id="${esc(p.id)}">${face(p)}<b>${esc(p.name)}</b></button>`).join('')+'</div>';
const entrada=()=>net?`<div class="entry" data-a="sala" role="button" tabindex="0" aria-label="Ampliar o QR code">${qr()}<span><b>Entre pelo celular</b>Aponte a câmera e escolha o seu avatar.<br>Clique aqui para ampliar. Sala <strong>${S.sala}</strong></span></div>`:'';

function render(){
 stop();const g=S.game,ph=S.phase;let h='';
 bar.innerHTML=(ph=='lobby'?`<button data-a="names">Participantes</button><button data-a="qs">Perguntas</button>`:`<button data-a="sala">Sala ${S.sala}</button><button data-a="home">Encerrar jogo</button>`)+`<button data-a="snd">${S.sound?'Som ligado':'Som desligado'}</button><button data-a="full">Tela cheia</button>`;
 if(ph=='lobby')h=titleHTML(S.title)+grid()+`<div class="row">${entrada()}<button class="go" data-a="start">Começar</button><b id="qtd" style="font-size:24px">${jogando().length} de ${S.people.length} entraram</b></div>
 <div class="row"><label>Perguntas ${sel('rounds',S.rounds,[['5','5'],['10','10'],['15','15'],['20','20'],['30','30'],['40','40']])}</label><label>Tempo ${sel('secs',S.secs,[['15','15 s'],['20','20 s'],['30','30 s'],['45','45 s'],['60','60 s'],['0','Sem tempo']])}</label><label>Bônus de rapidez ${sel('bonus',S.bonus?'1':'0',[['1','Sim'],['0','Não']])}</label></div>
 <p class="note" id="msg" role="status">${esc(erro||(net?(S.sample?'Nomes de exemplo. Abra Participantes para colocar os seus.':'Clique em um avatar para mudar o nome, a foto ou o visual.'):'Conectando...'))}</p>`;
 if(ph=='ask'||ph=='reveal'){const c=g.cur,d=ph=='reveal',m=Object.keys(g.gain).length;
  h=`<div class="row"><b>Pergunta ${g.i} de ${g.n}</b><b>${valor()}</b></div><h2 class="q">${esc(c.t)}</h2>
  <div class="opts">`+c.opts.map((o,i)=>`<button disabled class="${d?(i==c.certa?'ok':'dim'):''}"><u style="--c:${COL[i]}">${i+1}</u><span>${esc(o)}</span>${d?`<span class="cnt">${c.cont[i]}</span>`:''}</button>`).join('')+`</div>${d||!c.fim?'':'<div class="time"><div id="t"></div></div>'}
  <p class="wait" id="cnt" role="status">${d?(m?m+(m==1?' pessoa acertou':' pessoas acertaram'):'Ninguém acertou desta vez!'):''}</p><p class="note" id="msg" role="status"></p>
  <button class="go" data-a="${d?'rank':'fechar'}">${d?'Ver ranking':'Mostrar resposta'}</button>`}
 if(ph=='rank')h=`<h2 class="q">Ranking</h2>`+rankHTML(order(),g.pts,g.gain)+`<p class="note" id="msg" role="status"></p><div class="row">${Object.keys(g.gain).length?'<button data-a="anular">Anular esta pergunta</button>':''}<button class="go" data-a="next">${g.i>=g.n?'Ver o pódio':'Próxima pergunta'}</button></div>`;
 if(ph=='end'){const o=order(),ids=o.map(p=>p.id),pl=p=>placeOf(p.id,g.pts,ids);h=`<h2 class="q">${o[1]&&pl(o[1])==1?'Empate no topo!':esc(o[0]?o[0].name:'')+' venceu!'}</h2><div class="pod">`+[1,0,2].filter(i=>o[i]).map(i=>`<div>${face(o[i])}${esc(o[i].name)}<p style="--c:${['#ffd02e','#fffaf0','#ffa45c'][pl(o[i])-1]};height:${[150,115,90][pl(o[i])-1]}px">${pl(o[i])}º<br>${pt(o[i].id)}</p></div>`).join('')+`</div>`+rankHTML(o.slice(3),g.pts,{},'',o)+`<p class="note" id="msg" role="status"></p><div class="row"><button data-a="lobby">Voltar ao painel</button><button class="go" data-a="start">Jogar de novo</button></div>`}
 app.innerHTML=h;scrollTo(0,0);if(!save())note('Este navegador não conseguiu salvar. Não feche a página.');
 if(ph=='ask'){conta();clock()}if(ph=='reveal')wait=setTimeout(ranking,5000)}

const field=(id,l,v)=>`<label>${l}<input id="${id}" value="${esc(v)}"></label>`;
function openNames(){dlg.innerHTML=`<h2>Participantes</h2>${field('dt','Título da tela',S.title)}<label>Um nome por linha<textarea id="dn" rows="12">${esc(S.sample?'':S.people.map(p=>p.name).join('\n'))}</textarea></label><p style="margin:0">Depois, clique em cada avatar para pôr foto, mudar o visual ou marcar como criança.</p><div class="row"><button data-a="close">Cancelar</button><button class="go" data-a="setnames">Salvar</button></div>`;dlg.showModal()}
let ed;
function openEdit(p){ed={...p};const o=(n,l,a)=>`<label>${l}${sel('e-'+n,ed[n],a.map((b,i)=>[i,b]))}</label>`;
 dlg.innerHTML=`<h2>Editar participante</h2><div class="prev" id="pv">${face(ed)}</div>${field('e-name','Nome',ed.name)}<label>Foto ou caricatura<input type="file" id="e-file" accept="image/*"></label><button data-a="nophoto">Usar o avatar desenhado</button>
 <div class="two">${o('skin','Pele',['Muito clara','Clara','Morena','Marrom','Escura'])}${o('hair','Cabelo',HN)}${o('hc','Cor do cabelo',['Preto','Castanho','Ruivo','Loiro','Grisalho'])}${o('beard','Barba',BN)}${o('extra','Acessório',XN)}${o('shirt','Roupa',['Rosa','Branca','Amarela','Verde','Laranja','Roxa'])}</div>
 ${donos[ed.id]?'<button data-a="free">Liberar avatar (outra pessoa entrou com ele)</button>':''}<div class="row"><button data-a="del">Remover</button><button data-a="close">Cancelar</button><button class="go" data-a="setp">Salvar</button></div>`;dlg.showModal()}
function openQs(at=-1){dlg.innerHTML=`<h2>${S.qs.length} perguntas</h2><p style="margin:0 0 10px">A primeira resposta é a certa. Na tela, a ordem é embaralhada.</p><button data-a="addq">Adicionar pergunta</button><div id="ql">`+S.qs.map((q,i)=>`<details data-q="${i}" ${i==at?'open':''}><summary>${esc(q.t||'Nova pergunta')}</summary>${field('q'+i+'t','Pergunta',q.t)}<div class="two">${[0,1,2,3].map(k=>field('q'+i+'o'+k,k?'Errada':'Certa',q.o[k]||'')).join('')}</div><label>Nível${sel('q'+i+'n',q.nivel,[1,2,3].map(k=>[k,NIVEL[k]+' ('+PONTOS[k]+' pontos)']))}</label><button data-a="delq" data-i="${i}">Excluir</button></details>`).join('')+`</div><div class="row"><button class="go" data-a="closeq">Pronto</button></div>`;if(!dlg.open)dlg.showModal()}
const clean=()=>{S.qs=S.qs.filter(q=>q.t.trim()&&q.o[0].trim()&&q.o.filter(x=>x.trim()).length>1)};
dlg.addEventListener('close',()=>{dlg.className='';if(S.phase=='lobby'){if($('ql'))clean();dlg.innerHTML='';render();sync()}});
dlg.addEventListener('input',e=>{const m=e.target.id.match(/^q(\d+)(t|n|o)(\d?)$/);
 if(m){const q=S.qs[m[1]];if(m[2]=='t')q.t=e.target.value;else if(m[2]=='n')q.nivel=+e.target.value;else q.o[m[3]]=e.target.value;save();return}
 const n=e.target.id.slice(2);if(['skin','hair','hc','beard','extra','shirt'].includes(n)&&e.target.id[0]=='e'){ed[n]=+e.target.value;$('pv').innerHTML=face(ed)}});
dlg.addEventListener('change',e=>{const f=e.target.id=='e-file'&&e.target.files[0];if(!f)return;const im=new Image,u=URL.createObjectURL(f);
 im.onload=()=>{const c=document.createElement('canvas');c.width=240;c.height=264;const x=c.getContext('2d',{willReadFrequently:true}),s=Math.max(240/im.width,264/im.height);
  x.drawImage(im,(240-im.width*s)/2,(264-im.height*s)*.3,im.width*s,im.height*s);
  // imagem com fundo transparente (avatar recortado) entra sem moldura; foto comum ganha moldura
  ed.cut=[2,237].every(k=>x.getImageData(k,2,1,1).data[3]<10);
  if(ed.cut)ed.photo=c.toDataURL('image/webp',.9);
  else{const d=document.createElement('canvas');d.width=160;d.height=176;d.getContext('2d').drawImage(c,0,0,160,176);ed.photo=d.toDataURL('image/jpeg',.8)}
  URL.revokeObjectURL(u);if($('pv'))$('pv').innerHTML=face(ed)};
 im.onerror=()=>{$('pv').textContent='Não consegui abrir essa imagem. Tente JPG ou PNG.'};im.src=u});

const act={
 names:openNames,qs:()=>openQs(),close:()=>dlg.close(),start:begin,next,fechar,rank:ranking,
 setnames(){const l=$('dn').value.split('\n').map(x=>x.trim()).filter(Boolean);S.title=$('dt').value.trim()||'Quiz da virada';
  if(l.length){const old=S.sample?[]:[...S.people];S.people=l.map((n,i)=>{const k=old.findIndex(p=>p.name==n);return k<0?person(n,i):old.splice(k,1)[0]});S.sample=false}dlg.close()},
 edit:b=>openEdit(S.people.find(p=>p.id==b.dataset.id)),
 nophoto(){delete ed.photo;delete ed.cut;$('e-file').value='';$('pv').innerHTML=face(ed)},
 setp(){ed.name=$('e-name').value.trim()||ed.name;S.people=S.people.map(p=>p.id==ed.id?ed:p);S.sample=false;dlg.close()},
 del(){S.people=S.people.filter(p=>p.id!=ed.id);dlg.close()},
 free(){go('donos/'+ed.id,null);dlg.close()},
 addq(){S.qs.unshift({t:'',o:['','','',''],nivel:2});openQs(0);$('q0t').focus()},
 delq(b){S.qs.splice(+b.dataset.i,1);openQs()},closeq:()=>dlg.close(),
 anular(){const g=S.game;g.pts={...g.back};g.gain={};render();publicar()},
 sala(){if(dlg.open)return;dlg.className='qrz';dlg.innerHTML=`<div class="qrg">${qr()}</div><div class="qrt"><h2>Entre pelo celular</h2><p>Aponte a câmera para o código ou digite no navegador:</p><p class="url">${esc(link().split('#')[0].replace(/^https?:\/\//,''))}</p><p>Código da sala</p><p class="cod">${S.sala}</p><p id="cop" role="status"></p><div class="row"><button data-a="copiar">Copiar link</button><button class="go" data-a="close">Fechar</button></div></div>`;dlg.showModal()},
 copiar(){navigator.clipboard.writeText(link()).then(()=>$('cop').textContent='Link copiado! Cole no grupo do WhatsApp.',()=>$('cop').textContent=link())},
 home(){dlg.innerHTML='<h2>Encerrar o jogo?</h2><p>A pontuação desta partida será apagada. Participantes e perguntas continuam salvos.</p><div class="row"><button data-a="close">Continuar jogando</button><button class="go" data-a="lobby">Encerrar</button></div>';dlg.showModal()},
 lobby(){S.phase='lobby';S.game=null;if(dlg.open)dlg.close();else{render();sync()}},
 snd(b){S.sound=!S.sound;b.textContent=S.sound?'Som ligado':'Som desligado';save()},
 full(){const d=document;(d.fullscreenElement?d.exitFullscreen():d.documentElement.requestFullscreen()).catch(()=>note('Use F11 para tela cheia.'))}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)act[b.dataset.a](b)});
app.addEventListener('change',e=>{const k=e.target.id,v=e.target.value;if(['rounds','secs','bonus'].includes(k)){S[k]=k=='bonus'?v=='1':v;save()}});

document.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.classList.contains('entry'))act.sala()});
async function iniciar(){
 $('sky').innerHTML=skyHTML;
 try{const l=JSON.parse(localStorage.getItem(KEY));if(l&&l.people)S={...S,...l}}catch(e){}
 S.qs.forEach(q=>{if(!q.nivel){const p=PERGUNTAS.find(p=>p.t==q.t);q.nivel=p?p.nivel:q.easy?1:2}}); // perguntas salvas antes dos níveis
 if(S.phase!='lobby'&&!(S.game&&S.game.fila)){S.phase='lobby';S.game=null}
 if(!configurado()){S.phase='lobby';erro='Falta ligar o Firebase: preencha o arquivo config.js (passo 2 do README).';return render()}
 const volta=S.phase;S.phase='lobby';render();S.phase=volta;
 try{
  net=await conectar();
  if(!S.sala||S.dono!=net.uid){const A='ABCDEFGHJKMNPQRSTUVWXYZ';S.sala=Array.from({length:5},()=>A[rnd(A.length)]).join('');S.dono=net.uid;S.phase='lobby';S.game=null}
  await net.gravar('salas/'+S.sala+'/host',net.uid);
  net.ouvir('salas/'+S.sala+'/donos',v=>{donos=v||{};if(S.phase=='lobby'){S.people.forEach(p=>document.querySelector(`[data-id="${p.id}"]`)?.classList.toggle('in',!!donos[p.id]));if($('qtd'))$('qtd').textContent=jogando().length+' de '+S.people.length+' entraram'}else conta()},falhou);
  net.ouvir('salas/'+S.sala+'/publico',v=>{if(v&&S.game&&S.game.cur&&v.q==S.game.cur.q&&v.t0)t0=v.t0},falhou);
  if(S.phase=='lobby')sync();if(S.phase=='ask')escutar();
 }catch(e){falhou(e);S.phase='lobby'}
 render()}
iniciar();
