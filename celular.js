// Tela do celular: escolher o avatar, responder e acompanhar o ranking
const app=$('app');$('sky').innerHTML=skyHTML;
let net,sala='',pub,pessoas,donos,offs=[],enviada={},aviso='',visto='';
const ouve=(p,f)=>offs.push(net.ouvir('salas/'+sala+'/'+p,f,()=>tela('<p class="wait">Sem permissão para abrir esta sala.</p>')));
const tela=h=>{app.innerHTML=h};
const lista=()=>Object.entries(pessoas||{}).map(([id,p])=>({...p,id})).sort((a,b)=>a.n-b.n);
const eu=()=>lista().find(p=>donos&&donos[p.id]==net.uid);

function entrar(c){
 offs.forEach(f=>f());offs=[];pub=pessoas=donos=undefined;visto='';
 sala=(c||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,5);
 if(sala.length!=5)return pedir('');
 tela('<p class="wait">Entrando na sala...</p>');
 ouve('publico',v=>{pub=v;render()});ouve('pessoas',v=>{pessoas=v;visto='';render()});ouve('donos',v=>{donos=v||{};render()})}
function pedir(m){tela(`<h1 class="big">Quiz da virada</h1><p class="wait">Digite o código que aparece na TV</p><input id="cod" aria-label="Código da sala" maxlength="5" autocapitalize="characters" autocomplete="off" style="max-width:240px;text-align:center;font-size:32px"><button class="go" data-a="cod">Entrar</button><p class="note" role="status">${m}</p>`)}

function render(){
 if(pub===undefined||pessoas===undefined||donos===undefined)return;
 if(!pub||!pessoas)return pedir('Sala não encontrada. Confira o código.');
 const m=eu(),f=pub.fase,k=JSON.stringify([m&&m.id,m?pub:pub.titulo,m?0:donos,enviada,aviso]);
 if(k==visto)return;visto=k; // evita redesenhar à toa quando outra pessoa entra
 if(!m)return tela(`<h1 class="big">${esc(pub.titulo)}</h1><p class="wait">Quem é você?</p><p class="note" role="status">${esc(aviso)}</p><div id="people">`+lista().map(p=>`<button class="p" data-a="sou" data-id="${esc(p.id)}" ${donos[p.id]?'disabled':''}>${face(p)}<b>${esc(p.name)}</b></button>`).join('')+'</div>');
 const pts=pub.pts||{},g=pub.ganho||{},ps=lista().filter(p=>donos[p.id]||pts[p.id]).sort((a,b)=>(pts[b.id]||0)-(pts[a.id]||0)||a.name.localeCompare(b.name)),ids=ps.map(p=>p.id);
 const cara=`<div class="face">${face(m)}${esc(m.name)}</div>`,minha=enviada.q==pub.q?enviada:null;
 if(f=='lobby')tela(cara+'<p class="big">Você está no jogo!</p><p class="wait">Agora é só esperar começar.</p><button data-a="sair">Trocar de avatar</button>');
 else if(f=='ask')tela(`<b>Pergunta ${+pub.i} de ${+pub.n}</b><b>${esc(pub.valor||'')}</b><h2 class="q">${esc(pub.t)}</h2><div class="opts">`+pub.opts.map((o,i)=>`<button data-a="resp" data-i="${i}" style="--c:${COL[i]}" class="${minha&&minha.o==i?'sent':''}" ${minha?'disabled':''}><u>${i+1}</u><span>${esc(o)}</span></button>`).join('')+`</div><p class="wait" role="status">${esc(aviso)}</p>`);
 else if(f=='fechada')tela(cara+'<p class="big">Tempo encerrado!</p><p class="wait">Olhe para a TV.</p>');
 else if(f=='reveal')tela(cara+`<p class="big" role="status">${g[m.id]?'Acertou! +'+(+g[m.id]):minha?'Não foi dessa vez':'Sem resposta'}</p><p class="wait">Resposta certa: ${esc(pub.opts[pub.certa])}</p>`);
 else tela(cara+`<p class="big">${f=='end'?'Fim de jogo! ':''}${placeOf(m.id,pts,ids)}º lugar</p><p class="wait">${+(pts[m.id]||0)} pontos</p>`+rankHTML(ps,pts,f=='rank'?g:{},m.id))}

const act={
 cod(){location.hash=$('cod').value.toUpperCase();entrar($('cod').value)},
 async sou(b){aviso='';try{await net.gravar('salas/'+sala+'/donos/'+b.dataset.id,net.uid);navigator.wakeLock?.request('screen').catch(()=>{})}catch(e){aviso='Alguém acabou de escolher esse avatar. Escolha outro.';render()}},
 sair(){const m=eu();if(m)net.gravar('salas/'+sala+'/donos/'+m.id,null).catch(()=>{})},
 async resp(b){const q=pub.q;if(enviada.q==q)return;enviada={q,o:+b.dataset.i};aviso='Enviando...';render();
  try{await net.gravar('salas/'+sala+'/respostas/'+q+'/'+eu().id,{o:enviada.o,t:net.agora});aviso='Resposta enviada!'}
  catch(e){aviso='Esta pergunta já fechou ou você já tinha respondido.'}
  try{sessionStorage.setItem('enviada',JSON.stringify(enviada))}catch(e){}
  if(pub.q==q)render();aviso=''}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)act[b.dataset.a](b)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)navigator.wakeLock?.request('screen').catch(()=>{})});
addEventListener('hashchange',()=>{const c=location.hash.slice(1);if(net&&c.toUpperCase()!=sala)entrar(c)});
(async()=>{
 try{enviada=JSON.parse(sessionStorage.getItem('enviada'))||{}}catch(e){}
 if(!configurado())return tela('<p class="wait">O jogo ainda não foi configurado.</p>');
 try{net=await conectar();entrar(location.hash.slice(1))}catch(e){tela('<p class="wait">Não consegui conectar. Confira a internet e abra o link de novo.</p>')}
})();
