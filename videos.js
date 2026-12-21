/* CAPTA EVOLVE — Treinamentos da captação (vídeos do Raphael)
   Área de treinamentos com módulos, busca, assistido por pessoa e
   administração simples: o gestor cola o link (YouTube/Vimeo/MP4) e publica.
   Dados na tabela capta_academy_video_lessons (já existente).
   A categoria do módulo vai no 1º item de learning_points como "__cat:<nome>". */

const TRAINING_CATEGORIES=['Abertura','Abordagem','Qualificação do casal','Perfil','Objeções','Fechamento do agendamento','Postura no ponto'];
const LEGACY_CATEGORY={'vid-capta-01':'Abordagem','vid-capta-02':'Qualificação do casal','vid-liner-01':'Abordagem','vid-liner-02':'Perfil','vid-closer-01':'Objeções','vid-closer-02':'Fechamento do agendamento'};
const OFFICIAL_TRAININGS=[
 {id:'capta-evolve-01-abertura',official:true,track:'captador',title:'CAPTA EVOLVE 01 — Por que o CAPTA EVOLVE foi criado',summary:'Abertura do CAPTA EVOLVE: o Raphael conta por que a escola foi criada, na primeira pergunta da Josyene. A continuação vem nos próximos vídeos.',duration_minutes:1,duration_label:'49s',sort_order:0,video_url:'https://youtu.be/x8fsJSr6spU',learning_points:['__cat:Abertura','Assista à abertura e entenda por que o CAPTA EVOLVE existe.','A continuação do manifesto vem nos próximos vídeos.']}
];
const EXAMPLE_TRAININGS=[
 {id:'exemplo-qualificacao',example:true,track:'captador',title:'EXEMPLO — Qualificação sem constranger',summary:'Perguntas de perfil na ordem certa, sem parecer interrogatório. Substitua pelo vídeo do Raphael.',duration_minutes:7,video_url:'',learning_points:['__cat:Qualificação do casal','Confirme renda, carro, casa e cartão conforme o perfil vigente.','Nunca invente resposta do casal.','Dúvida de critério: confirme com o líder.']},
 {id:'exemplo-objecoes',example:true,track:'captador',title:'EXEMPLO — Quebrando a objeção "estou com pressa"',summary:'Respostas verdadeiras para as objeções mais comuns no ponto. Substitua pelo vídeo do Raphael.',duration_minutes:6,video_url:'',learning_points:['__cat:Objeções','Ouça a objeção inteira antes de responder.','Explique tempo e condições reais, sem reduzir artificialmente.','Benefício só o que estiver nas regras oficiais.']},
 {id:'exemplo-fechamento',example:true,track:'captador',title:'EXEMPLO — Fechando o agendamento',summary:'Recapitulação do combinado: horário, local e o que o casal recebe. Substitua pelo vídeo do Raphael.',duration_minutes:5,video_url:'',learning_points:['__cat:Fechamento do agendamento','Confirme horário, local e duração prevista.','Recapitule brindes/condições pelas regras oficiais.','Passe as informações certas para a sala.']}
];

function videoEmbedLink(raw){
 try{
  const u=new URL(raw);
  if(u.protocol!=='https:')return '';
  let id='';
  if(['youtube.com','www.youtube.com','m.youtube.com'].includes(u.hostname)){
   if(u.pathname==='/watch')id=u.searchParams.get('v')||'';
   else if(u.pathname.startsWith('/shorts/')||u.pathname.startsWith('/embed/')||u.pathname.startsWith('/live/'))id=u.pathname.split('/')[2];
  }else if(u.hostname==='youtu.be'||u.hostname==='www.youtu.be'){id=u.pathname.slice(1)}
  if(/^[a-zA-Z0-9_-]{11}$/.test(id))return 'https://www.youtube-nocookie.com/embed/'+id;
  if(['vimeo.com','www.vimeo.com'].includes(u.hostname)&&/^\/[0-9]+/.test(u.pathname))return 'https://player.vimeo.com/video/'+u.pathname.split('/')[1];
  if(/\.(mp4|webm|mov)(\?.*)?$/i.test(u.pathname))return 'file:'+raw;
 }catch(_){}
 return '';
}
function videoThumb(raw){
 try{
  const u=new URL(raw);let id='';
  if(u.hostname.includes('youtube.com'))id=u.pathname==='/watch'?u.searchParams.get('v'):u.pathname.split('/')[2];
  else if(u.hostname.includes('youtu.be'))id=u.pathname.slice(1);
  if(/^[a-zA-Z0-9_-]{11}$/.test(id||''))return 'https://img.youtube.com/vi/'+id+'/hqdefault.jpg';
 }catch(_){}
 return '';
}
const trainingCategory=v=>{
 const marker=(v.learning_points||[]).find(p=>String(p).startsWith('__cat:'));
 if(marker)return String(marker).slice(6);
 return LEGACY_CATEGORY[v.id]||'Abordagem';
};
const trainingPoints=v=>(v.learning_points||[]).filter(p=>!String(p).startsWith('__cat:'));
const watchedKey=id=>'video:'+id;
const isWatched=id=>S.progress.has(watchedKey(id))||localWatched().includes(id);
function localWatched(){try{return JSON.parse(localStorage.getItem('captaTreinosAssistidos')||'[]')}catch{return[]}}
function localTrainings(){try{return JSON.parse(localStorage.getItem('captaTreinosLocais')||'[]')}catch{return[]}}
function hiddenExamples(){try{return JSON.parse(localStorage.getItem('captaExemplosOcultos')||'[]')}catch{return[]}}

let videoList=[];
let trainingFilter={q:'',cat:'Todas',status:'todos'};

async function videoAulas(){
 setNav('trilhas');
 app.innerHTML='<div class="loader"><div class="spinner"></div><strong>Carregando treinamentos...</strong></div>';
 const {data,error}=await db.from('capta_academy_video_lessons').select('*').order('sort_order');
 if(error){app.innerHTML='<div class="empty">Não foi possível carregar os treinamentos.</div>';return}
 const hidden=hiddenExamples();
 videoList=[...OFFICIAL_TRAININGS,...(data||[]).filter(v=>!OFFICIAL_TRAININGS.some(o=>o.id===v.id||o.video_url===v.video_url)),...localTrainings(),...EXAMPLE_TRAININGS.filter(x=>!hidden.includes(x.id))];
 renderTrainings();
}

function trainingCard(v){
 const embed=videoEmbedLink(v.video_url),thumb=videoThumb(v.video_url),watched=isWatched(v.id);
 return `<article class="card training-card ${watched?'watched':''}">
  <div class="training-thumb">${thumb?`<img src="${thumb}" alt="" loading="lazy">`:'<span class="training-play">▶</span>'}${watched?'<span class="training-badge done">✓ Assistido</span>':embed?'<span class="training-badge">Vídeo disponível</span>':'<span class="training-badge muted">Aguardando vídeo</span>'}</div>
  <div class="training-body">
   <div class="module-num">${safe(trainingCategory(v).toUpperCase())}${v.example?' • EXEMPLO':''}${v.local?' • NESTE APARELHO':''}</div>
   <h3>${safe(v.title)}</h3><p>${safe(v.summary||'')}</p>
   <div class="module-meta"><span class="pill">${safe(v.duration_label||((Number(v.duration_minutes)||0)+' min'))}</span><span class="pill">${safe(trackLabel(v.track))}</span></div>
  </div>
  <div class="training-actions">
   <button class="${embed?'primary-btn':'secondary-btn'}" onclick="openVideoLesson('${v.id}')">${embed?'▶ Assistir':'Ver roteiro'}</button>
   ${v.example?`<button class="ghost-btn" onclick="hideExample('${v.id}')">Remover exemplo</button>`:''}
   ${S.isManager&&!v.example&&!v.official?`<button class="ghost-btn danger-action" onclick="deleteTraining('${v.id}')">Excluir</button>`:''}
  </div>
 </article>`;
}

function renderTrainings(){
 const published=videoList.filter(v=>!v.example);
 const withVideo=published.filter(v=>videoEmbedLink(v.video_url));
 const watchedCount=published.filter(v=>isWatched(v.id)).length;
 const q=trainingFilter.q.trim().toLowerCase();
 const visible=videoList.filter(v=>{
  if(trainingFilter.cat!=='Todas'&&trainingCategory(v)!==trainingFilter.cat)return false;
  if(trainingFilter.status==='assistidos'&&!isWatched(v.id))return false;
  if(trainingFilter.status==='a-assistir'&&isWatched(v.id))return false;
  if(q&&!(v.title+' '+(v.summary||'')+' '+trainingCategory(v)).toLowerCase().includes(q))return false;
  return true;
 });
 const byCat=TRAINING_CATEGORIES.map(cat=>[cat,visible.filter(v=>trainingCategory(v)===cat)]).filter(([,list])=>list.length);
 app.innerHTML=`
 <section class="brand-banner" style="border:1px solid rgba(212,175,55,.35);border-radius:24px;overflow:hidden;margin-bottom:20px;background:#000"><img src="${window.CAPTA_BRAND_BANNER}" style="display:block;width:100%;max-width:100%;height:auto" alt="CAPTA EVOLVE — Escola de Captação" /></section>
 <section class="hero compact"><div class="eyebrow">CAPTA EVOLVE • TREINAMENTOS DA CAPTAÇÃO</div>
  <h1>Treinamentos em vídeo</h1>
  <p>Vídeos do Raphael para a equipe de captação: abordagem, qualificação, objeções e fechamento do agendamento. Assista, marque como assistido e evolua no ponto.</p>
  <div class="module-meta"><span class="pill">${withVideo.length} vídeos publicados</span><span class="pill">${watchedCount} assistidos por você</span><span class="pill">${published.length} treinamentos</span></div>
  ${S.isManager?'<div class="hero-actions"><a href="#novo-treino" class="primary-btn" onclick="document.getElementById(\'novoTreino\')?.scrollIntoView({behavior:\'smooth\'})">+ Adicionar vídeo</a></div>':''}
 </section>
 <section class="card training-tools">
  <input id="trainingSearch" type="search" placeholder="Buscar treinamento..." value="${safe(trainingFilter.q)}" oninput="trainingFilter.q=this.value;renderTrainingsList()">
  <div class="rank-filters">
   ${['Todas',...TRAINING_CATEGORIES].map(cat=>`<button class="${trainingFilter.cat===cat?'active':''}" onclick="trainingFilter.cat='${cat}';renderTrainings()">${cat}</button>`).join('')}
  </div>
  <div class="rank-filters">
   ${[['todos','Todos'],['a-assistir','A assistir'],['assistidos','Assistidos']].map(([k,label])=>`<button class="${trainingFilter.status===k?'active':''}" onclick="trainingFilter.status='${k}';renderTrainings()">${label}</button>`).join('')}
  </div>
 </section>
 <div id="trainingList">${byCat.length?byCat.map(([cat,list])=>`
   <div class="section-head"><div><h2>${safe(cat)}</h2><p>${list.length} treinamento(s)</p></div></div>
   <section class="grid">${list.map(trainingCard).join('')}</section>`).join('')
  :'<div class="empty" style="margin-top:18px">Nenhum treinamento encontrado com esse filtro.</div>'}
 </div>
 ${S.isManager?managerTrainingForm():''}`;
 const search=document.getElementById('trainingSearch');
 if(search&&trainingFilter.q){search.focus();search.setSelectionRange(search.value.length,search.value.length)}
 const form=document.getElementById('novoTreino');
 if(form)form.onsubmit=addTraining;
}
function renderTrainingsList(){renderTrainings()}

function managerTrainingForm(){
 const nextOrder=Math.max(0,...videoList.filter(v=>!v.example).map(v=>Number(v.sort_order)||0))+1;
 return `<div class="section-head" id="novo-treino"><div><h2>Adicionar vídeo do Raphael</h2><p>Cole o link do YouTube, Vimeo ou MP4, escolha o módulo e publique. A equipe vê na hora.</p></div></div>
 <form id="novoTreino" class="card form-card training-form">
  <label>Título do treinamento<input name="title" required maxlength="120" placeholder="Ex.: Abordagem no ponto — parte 1"></label>
  <label>Módulo<select name="category">${TRAINING_CATEGORIES.map(c=>`<option>${c}</option>`).join('')}</select></label>
  <label>Link do vídeo (YouTube/Vimeo/MP4)<input name="video_url" type="url" required placeholder="https://www.youtube.com/watch?v=..."></label>
  <label>Descrição<input name="summary" maxlength="240" placeholder="O que a equipe aprende neste vídeo"></label>
  <label>Duração (min)<input name="duration_minutes" type="number" min="1" max="240" value="5" required></label>
  <label>Ordem<input name="sort_order" type="number" min="1" value="${nextOrder}" required></label>
  <label>Trilha<select name="track"><option value="captador">Captador</option><option value="liner">Liner</option><option value="closer">Closer</option></select></label>
  <button class="primary-btn" type="submit">Publicar treinamento</button>
 </form>
 <div class="notice">Vídeo ainda no celular? Suba primeiro no YouTube (pode ser “não listado”) e cole o link aqui — assim a equipe assiste sem pesar o app.</div>`;
}

async function addTraining(e){
 e.preventDefault();if(!S.isManager)return;
 const f=new FormData(e.currentTarget),btn=e.currentTarget.querySelector('button[type=submit]');
 const url=String(f.get('video_url')).trim();
 if(!videoEmbedLink(url)){toast('Informe um link válido do YouTube, Vimeo ou MP4.','error');return}
 const row={
  id:'vid-'+Date.now().toString(36),
  track:String(f.get('track')),
  title:String(f.get('title')).trim(),
  summary:String(f.get('summary')).trim(),
  duration_minutes:Number(f.get('duration_minutes'))||5,
  sort_order:Number(f.get('sort_order'))||99,
  video_url:url,
  learning_points:['__cat:'+String(f.get('category'))]
 };
 setBusy(btn,true,'Publicando...');
 const {error}=await db.from('capta_academy_video_lessons').insert(row);
 setBusy(btn,false);
 if(error){
  const locals=localTrainings();locals.push({...row,local:true});
  localStorage.setItem('captaTreinosLocais',JSON.stringify(locals));
  toast('Salvo neste aparelho. O banco recusou a publicação — avise o suporte para liberar a inserção.','error');
 }else{
  toast('Treinamento publicado para a equipe!','success');
 }
 videoAulas();
}

async function deleteTraining(id){
 if(!S.isManager||!confirm('Excluir este treinamento?'))return;
 const locals=localTrainings().filter(v=>v.id!==id);
 localStorage.setItem('captaTreinosLocais',JSON.stringify(locals));
 const {error}=await db.from('capta_academy_video_lessons').delete().eq('id',id);
 toast(error?'Não foi possível excluir no banco.':'Treinamento excluído.',error?'error':'success');
 videoAulas();
}
function hideExample(id){
 const hidden=hiddenExamples();hidden.push(id);
 localStorage.setItem('captaExemplosOcultos',JSON.stringify(hidden));
 videoList=videoList.filter(v=>v.id!==id);
 renderTrainings();
}

function openVideoLesson(id){
 const v=videoList.find(x=>x.id===id);if(!v){location.hash='videoaulas';return}
 setNav('trilhas');const embed=videoEmbedLink(v.video_url),watched=isWatched(v.id);
 const player=!embed?'':embed.startsWith('file:')
  ?`<video src="${safe(embed.slice(5))}" controls playsinline style="width:100%;aspect-ratio:16/9;display:block;background:#000"></video>`
  :`<iframe src="${embed}" style="width:100%;aspect-ratio:16/9;border:0;display:block" title="${safe(v.title)}" allow="accelerometer;encrypted-media;gyroscope;picture-in-picture" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
 app.innerHTML=`<section class="hero compact"><div class="eyebrow">TREINAMENTO • ${safe(trainingCategory(v).toUpperCase())}</div><h1>${safe(v.title)}</h1><p>${safe(v.summary||'')}</p>
 <div class="module-meta"><span class="pill">${safe(v.duration_label||((Number(v.duration_minutes)||0)+' min'))}</span><span class="pill">${safe(trackLabel(v.track))}</span>${watched?'<span class="pill">✓ Assistido</span>':''}</div>
 <div class="hero-actions"><a href="#videoaulas" class="secondary-btn">← Voltar aos treinamentos</a>
 ${v.example?'':`<button id="watchedBtn" class="primary-btn" ${watched?'disabled':''} onclick="markWatched('${v.id}')">${watched?'✓ Assistido':'Marcar como assistido'}</button>`}</div></section>
 ${embed?`<section class="card" style="overflow:hidden;padding:0">${player}</section>`:'<div class="notice">O vídeo ainda não foi publicado. Use o roteiro abaixo para estudar com sua liderança.</div>'}
 <div class="section-head"><div><h2>Roteiro e objetivos</h2><p>Pontos para praticar no próximo turno.</p></div></div>
 <section class="lesson-list">${trainingPoints(v).map((p,i)=>`<article class="card lesson"><div class="lesson-icon">${i+1}</div><div><strong>Ponto ${i+1}</strong><p>${safe(p)}</p></div></article>`).join('')||'<div class="empty">Sem roteiro cadastrado.</div>'}</section>`;
}

async function markWatched(id){
 const btn=document.getElementById('watchedBtn');setBusy(btn,true,'Salvando...');
 const {error}=await db.from('capta_academy_progress').insert({user_id:S.user.id,lesson_key:watchedKey(id),module_key:'treinamentos',track:S.profile.track});
 if(error){
  const locals=localWatched();if(!locals.includes(id))locals.push(id);
  localStorage.setItem('captaTreinosAssistidos',JSON.stringify(locals));
 }else{
  S.progress.add(watchedKey(id));
 }
 toast('Treinamento marcado como assistido. Bom turno!','success');
 openVideoLesson(id);
}

async function editVideoUrl(e){
 e.preventDefault();if(!S.isManager)return;
 const f=new FormData(e.currentTarget),id=String(f.get('video_id')),url=String(f.get('video_url')).trim();
 if(url&&!videoEmbedLink(url)){toast('Informe um link válido do YouTube, Vimeo ou MP4.','error');return}
 const {error}=await db.from('capta_academy_video_lessons').update({video_url:url||null,updated_at:new Date().toISOString()}).eq('id',id);
 toast(error?'Não foi possível salvar o vídeo.':'Vídeo atualizado.',error?'error':'success');
 if(!error)e.currentTarget.reset();
}
