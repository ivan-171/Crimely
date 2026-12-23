import {
  GAME_VERSION, SAVE_KEY, generateCase, verifyCase, dailySeed, endlessSeed,
  defaultSave, normalizeSave, dateKeyLocal, rewardForResult, levelFromReputation,
  getDecorCatalog, checkAchievements, achievementDefinitions, dailyArchiveKeys, residentRoster, recordResidentCase, meetResident, dailyVisitor, residentLine, residentKey, normalizeBoard, setBoardLink, setBoardNote, emptyBoard, storyCatalog, storyUnlocked, generateStoryCase, completeStory, railFinished, festivalUnlocked, festivalCardForDay, claimFestivalCard, FESTIVAL_CARDS, dayPhase, ERRANDS, errandState, hearErrand, chooseErrand, resetErrandDraft, completeErrand, villageState, VILLAGE_PLACES, normalizeComparison, comparisonView, selectComparisonPerson, selectComparisonClue, VILLAGE_DISCOVERIES, normalizeDiscoveries, discoveryList, collectDiscovery, contextualResidentLine, CARILLON_SYMBOLS, CARILLON_CLUES, normalizeCarillon, startCarillon, readCarillonClue, rotateCarillon, resetCarillon, solveCarillon, MOSAIC_TARGETS, MOSAIC_OBJECTS, normalizeMosaic, beginMosaic, findMosaic, swapMosaic, solveMosaic, observationFields, normalizeObservations, observeField, observationReady
} from './engine.js';

const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => [...root.querySelectorAll(sel)];
const view = $('#view');
const hud = $('#hud');
const toast = $('#toast');
const modalRoot = $('#modal-root');
const catalog = getDecorCatalog();
let route = 'home';
let caseTab = 'map';
let archiveDays = 30;
let toastTimer = null;


function esc(v='') { return String(v).replace(/[&<>'"]/g,c=>({ '&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;' }[c])); }
function fmt(v='') { return esc(v).replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>'); }
function cap(s='') { return s ? s[0].toUpperCase()+s.slice(1) : ''; }
function modeLabel(mode){ return mode==='quick'?'rápido':mode==='long'?'largo':'normal'; }
function dateLabel(key) { return new Intl.DateTimeFormat('es-ES',{weekday:'short',day:'2-digit',month:'short',year:'numeric'}).format(new Date(`${key}T12:00:00`)); }

function loadSave() {
  try { return normalizeSave(JSON.parse(localStorage.getItem(SAVE_KEY) || 'null')); }
  catch { return defaultSave(); }
}
let save = loadSave();
if (save.activeCase?.caseData && !verifyCase(save.activeCase.caseData).ok) save.activeCase = null;

// The original eight-bar score: a gentle, sparse music-box/piano arrangement.
let audioCtx=null,audioMaster=null,audioMusic=null,audioFx=null,audioTimer=null,audioNext=0,audioBar=0,audioArmed=false,noteTick=-1;
const playingTones=new Set();
const SCORE=[
  [[48,55,64],[72,76,74,67]],[[45,52,60],[69,72,76,72]],
  [[41,48,57],[65,69,72,69]],[[43,50,59],[67,74,71,67]],
  [[48,55,64],[72,76,79,76]],[[45,52,60],[72,69,67,64]],
  [[41,48,57],[65,69,72,74]],[[43,50,59],[71,67,62,67]]
];
const beat=60/80;
function tone(midi,t,d,amp,bus,shape='sine'){
  if(!audioCtx||!bus)return;
  const o=audioCtx.createOscillator(),g=audioCtx.createGain();
  o.type=shape;o.frequency.value=440*2**((midi-69)/12);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g);g.connect(bus);const entry={o,bus};playingTones.add(entry);o.start(t);o.stop(t+d+.04);o.onended=()=>{playingTones.delete(entry);o.disconnect();g.disconnect();};
}
function nextMusic(){
  if(!audioCtx||audioCtx.state!=='running'||document.hidden||!audioArmed||!save.settings.sound||!save.settings.music)return;
  const now=audioCtx.currentTime;if(audioNext<now)audioNext=now+.05;
  while(audioNext<now+.35){
    const [chord,melody]=SCORE[audioBar++%SCORE.length],t=audioNext;
    chord.forEach((n,i)=>{tone(n,t+i*.13,2.6,.035,audioMusic);tone(n+12,t+i*.13,1.4,.012,audioMusic);});
    melody.forEach((n,i)=>{tone(n,t+i*beat,Math.min(1.45,beat*1.7),.045,audioMusic);tone(n+12,t+i*beat,.36,.008,audioMusic);});
    audioNext+=beat*4;
  }
}
function syncAudio(){
  if(!audioCtx)return;
  const t=audioCtx.currentTime,playing=audioArmed&&save.settings.sound&&!document.hidden;
  audioMaster.gain.setTargetAtTime(playing?save.settings.volume:0,t,.035);
  audioMusic.gain.setTargetAtTime(playing&&save.settings.music?1:0,t,.035);
  audioFx.gain.setTargetAtTime(playing&&save.settings.effects?1:0,t,.025);
  for(const entry of playingTones){if(!playing||(entry.bus===audioMusic&&!save.settings.music)||(entry.bus===audioFx&&!save.settings.effects)){try{entry.o.stop();}catch{} playingTones.delete(entry);}}
  if(!playing||!save.settings.music){if(audioTimer!==null)clearInterval(audioTimer);audioTimer=null;audioNext=0;}
  else if(audioTimer===null){audioNext=t+.06;nextMusic();audioTimer=setInterval(nextMusic,120);}
  if(!playing&&audioCtx.state==='running')audioCtx.suspend().catch(()=>{});
}
async function enableAudio(){
  const C=window.AudioContext||window.webkitAudioContext;if(!C){showToast('El sonido no está disponible en este navegador.');return;}
  try{
    if(!audioCtx){audioCtx=new C();audioMaster=audioCtx.createGain();audioMusic=audioCtx.createGain();audioFx=audioCtx.createGain();
      audioMaster.gain.value=0;audioMusic.gain.value=0;audioFx.gain.value=0;
      audioMusic.connect(audioMaster);audioFx.connect(audioMaster);audioMaster.connect(audioCtx.destination);}
    await audioCtx.resume();if(audioCtx.state!=='running')throw Error('Audio suspendido');
    audioArmed=true;save.settings.sound=true;persist();if(route==='stats')renderStats();
  }catch{audioArmed=false;syncAudio();renderHud();showToast('No se pudo activar el sonido. Pulsa de nuevo para probar.');}
}
function silenceAudio(){audioArmed=false;save.settings.sound=false;syncAudio();persist();if(route==='stats')renderStats();}
function effect(kind){
  if(!audioCtx||audioCtx.state!=='running'||!audioArmed||!save.settings.sound||!save.settings.effects||document.hidden)return;
  const t=audioCtx.currentTime+.015;
  if(kind==='paper'){tone(67,t,.13,.09,audioFx,'triangle');tone(74,t+.085,.24,.07,audioFx);}
  if(kind==='note'){if(t-noteTick<.22)return;noteTick=t;tone(72,t,.17,.055,audioFx);}
  if(kind==='closed'){[60,64,67,72].forEach((n,i)=>tone(n,t+i*.12,.8,.08,audioFx));}
  if(kind==='carillon'){[67,72,76,79,76,72].forEach((n,i)=>{tone(n,t+i*.3,1.3,.07,audioFx);tone(n+12,t+i*.3,.47,.012,audioFx);});}
}
function audioIcon(){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3z"/>'+(audioArmed&&save.settings.sound?'<path d="M16 8q5 4 0 8m3-11q8 7 0 14"/>':'<path d="m16 9 6 6m0-6-6 6"/>')+'</svg>';}
function soundPanel(){return `<section class="sound-panel"><div class="sound-heading"><div><div class="eyebrow">AMBIENTE</div><h3>La radio del despacho</h3><p>Una melodía original y sonidos suaves. Nada se reproduce hasta que lo activas.</p></div><button class="sound-switch" data-action="audio-toggle" aria-label="${audioArmed?'Silenciar audio':'Activar audio'}">${audioIcon()}<span>${audioArmed?'Silenciar':'Escuchar'}</span></button></div><label class="audio-volume" for="audio-volume">Volumen <input id="audio-volume" type="range" min="0" max="100" value="${Math.round(save.settings.volume*100)}" /><output id="audio-level">${Math.round(save.settings.volume*100)}%</output></label><div class="audio-options"><label><input type="checkbox" id="audio-music" ${save.settings.music?'checked':''}/> Música</label><label><input type="checkbox" id="audio-effects" ${save.settings.effects?'checked':''}/> Efectos</label><label><input type="checkbox" id="quiet-motion" ${save.settings.reducedMotion?'checked':''}/> Menos movimiento</label></div></section>`;}
function updateAmbience(){const phase=dayPhase(new Date().getHours());if(document.documentElement){document.documentElement.dataset.dayPhase=phase;document.documentElement.dataset.quietMotion=String(save.settings.reducedMotion);}}

function persist() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); }
  catch (e) { showToast('No se pudo guardar en este navegador.'); console.error(e); }
  renderHud();
  syncAudio();
}
function showToast(msg) {
  toast.textContent = msg; toast.classList.add('show');
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>toast.classList.remove('show'),2500);
}
function renderHud() {
  const lv=levelFromReputation(save.reputation);
  hud.innerHTML=`<span class="hud-pill">🪙 ${save.coins}</span><span class="hud-pill">⭐ Nv. ${lv.level}</span><button class="hud-sound" data-action="audio-toggle" aria-label="${audioArmed&&save.settings.sound?'Silenciar audio':'Activar audio'}" aria-pressed="${audioArmed&&save.settings.sound}">${audioIcon()}</button>`;
}
function setRoute(next) {
  route=next;mosaicSelected=null;mosaicHint='';if(next==='errands')selectedErrand='';if(next==='village')villagePlace='';
  $$('.bottom-nav button').forEach(b=>b.classList.toggle('active',(b.dataset.route===route||((route==='residents'||route==='errands'||route==='village'||route==='discoveries'||route==='carillon'||route==='mosaic')&&b.dataset.route==='archive'))));
  render();
  window.scrollTo({top:0,behavior:'instant'});
}

function activeCase() { return save.activeCase; }
function makeCaseState(caseData, replay=false) {
  return { caseData, board:emptyBoard(), observations:{}, revealed:[], interviewed:[], marks:{}, wrongCount:0, focus:caseData.focusMax, solved:false, reward:0, replay, resolutionDraft:{culpritId:'',method:'',motive:''}, startedAt:Date.now(), finishedAt:null };
}
function startCase(caseData, replay=false) {
  if (save.activeCase && !save.activeCase.solved) {
    if (save.activeCase.caseData.id===caseData.id) { caseTab='map'; mapTime=''; mapPlace=''; boardPerson=''; setRoute('case'); return false; }
    if (!confirm('Tienes un caso sin terminar. ¿Quieres archivarlo sin resolver y empezar este?')) return false;
  }
  save.activeCase=makeCaseState(caseData,replay);
  persist(); caseTab='map'; mapTime=''; mapPlace=''; boardPerson=''; setRoute('case'); return true;
}
function startDaily(key) {
  const solved=!!save.dailySolved[key];
  const c=generateCase(dailySeed(key),'standard',{isDaily:true,dateKey:key});
  startCase(c,solved);
}
function startEndless(mode) {
  const counter=save.endlessCounter || 1;
  const c=generateCase(endlessSeed(counter,mode),mode,{isDaily:false});
  if (startCase(c,false)) { save.endlessCounter=counter+1; persist(); }
}

function townArt() {
  const house=(x,y,w,h,body,roof)=>`<g transform="translate(${x} ${y})"><path d="M-5 0L${w/2} -${w*.43}L${w+5} 0Z" fill="${roof}" stroke="#3b4240" stroke-width="2"/><rect width="${w}" height="${h}" fill="${body}" stroke="#53504a" stroke-width="2"/><path d="M0 4H${w}M0 ${h-4}H${w}" stroke="#795d48" opacity=".45"/><rect x="${w*.39}" y="${h*.44}" width="${w*.24}" height="${h*.56}" rx="2" fill="#584c3e"/><g fill="#f3c379" stroke="#67594f" stroke-width="2"><rect x="7" y="12" width="${w*.22}" height="15"/><rect x="${w*.70}" y="12" width="${w*.22}" height="15"/></g><path d="M${w*.70+5} 12v15M12 12v15" stroke="#665649"/></g>`;
  return `<svg class="town-art" viewBox="0 0 640 230" role="img" aria-label="Ilustración de Bramblewick, con luz según la hora local" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="sky" x2="0" y2="1"><stop class="sky-top" stop-color="#647c83"/><stop class="sky-bottom" offset="1" stop-color="#e7bb92"/></linearGradient><linearGradient id="land" x2="0" y2="1"><stop stop-color="#748676"/><stop offset="1" stop-color="#344b45"/></linearGradient></defs><rect width="640" height="230" fill="url(#sky)"/><circle class="town-sun" cx="488" cy="61" r="37" fill="#f1d4a0" opacity=".88"/><g class="town-stars" fill="#fff3cf"><circle cx="48" cy="32" r="1.5"/><circle cx="164" cy="24" r="1.6"/><circle cx="250" cy="48" r="1.5"/><circle cx="398" cy="20" r="1.6"/><circle cx="570" cy="38" r="1.5"/><circle cx="607" cy="14" r="1.4"/></g><path d="M0 119Q134 42 264 112Q417 42 640 105V230H0Z" fill="#8a9990"/><path d="M0 142Q188 80 350 139Q507 102 640 118V230H0Z" fill="url(#land)"/><path d="M0 190Q240 116 400 170T640 178V230H0" fill="#5b7767"/><path d="M180 230Q278 181 298 158Q316 139 392 148L440 158Q337 166 330 195L313 230Z" fill="#b9a789"/><g opacity=".95">${house(60,139,72,49,'#b1aa91','#64646a')}${house(134,126,69,55,'#b28b70','#76564c')}${house(208,120,100,66,'#ccad88','#626d65')}${house(323,104,75,80,'#ccb899','#925e4e')}${house(409,132,90,54,'#a6a99a','#62666a')}${house(505,122,77,64,'#b9a083','#735c55')}</g><g stroke="#3e5448" stroke-width="3" fill="#3c6357"><path d="M32 167V103M14 139Q-2 124 19 109Q8 86 31 88Q51 76 57 103Q76 123 52 140Q48 153 32 146Z"/><path d="M604 176V114M584 153Q565 137 586 121Q578 97 605 98Q628 93 628 117Q650 138 625 153Z"/></g><rect x="348" y="78" width="24" height="39" fill="#9b9981" stroke="#424c48" stroke-width="2"/><path d="M340 79L360 53L380 79Z" fill="#54645d"/><circle cx="360" cy="92" r="8" fill="#e7d4a5" stroke="#4b5148"/><path d="M360 87v6l4 2" stroke="#4b5148" fill="none"/><g stroke="#443f36" stroke-width="3"><path d="M240 209v-29m-4-1h8"/><path d="M434 202v-29m-4-1h8"/></g><g class="lanterns" fill="#f2d89b"><rect x="236" y="178" width="8" height="9" rx="1"/><rect x="430" y="171" width="8" height="9" rx="1"/></g><path d="M0 222l50-13 22 5 35-5 20 21H0M640 205l-54 9-30 16h84" fill="#2b443f"/><g fill="#d2b988" opacity=".65"><circle cx="124" cy="214" r="2"/><circle cx="153" cy="201" r="2"/><circle cx="541" cy="219" r="2"/></g></svg>`;
}
function portrait(s) {
  // Presentation only: read the person's name, never case solution or attributes.
  let n=0; for(const ch of s.name) n=(Math.imul(n,31)+ch.charCodeAt(0))>>>0;
  const pick=(a,sh=0)=>a[(n>>>sh)%a.length];
  const art={
    'Mabel Kettle':['#e4b996','#8c6955','#a35a48','<path d="M20 66h32l4 18H16Z" fill="#e6d6a8" stroke="#ae906c" stroke-width="1"/><path d="M22 62l5 22m23-22-5 22" stroke="#e6d6a8" stroke-width="4"/>'],
    'Arlo Tern':['#a96850','#443f35','#577b81','<path d="M12 28Q12 7 36 7Q57 7 60 24L62 31H11Z" fill="#4c6874" stroke="#354c51" stroke-width="1.5"/><path d="M17 28q23-8 48 0l-3 5q-28-5-44 1Z" fill="#364e5b"/><rect x="31" y="15" width="11" height="6" rx="2" fill="#d6b16b"/>'],
    'Elara Wick':['#f1c9a6','#453f48','#795e83','<g fill="none" stroke="#654a63" stroke-width="2"><circle cx="28" cy="40" r="8"/><circle cx="46" cy="40" r="8"/><path d="M36 40h2"/></g><circle cx="36" cy="70" r="4" fill="#bfa468" stroke="#876b49"/>'],
    'Briar Huxley':['#d39b76','#8b4e35','#688767','<path d="M10 65l52-1M11 64h50" stroke="#45634e" stroke-width="2"/><path d="M12 25q20-16 47 0l6 6H6Z" fill="#c0a16a" stroke="#806c46" stroke-width="1.5"/><path d="M21 24q-1-15 15-16 14 0 15 16" fill="#d6b77a" stroke="#806c46" stroke-width="1.5"/><path d="M48 24l7-4 4 3-5 4Z" fill="#6b8766"/>'],
    'Jasper Rooke':['#dfbd9e','#9c9a90','#927553','<path d="M29 48q7-5 10 0l9-1q0 9-12 6-12 3-12-5Z" fill="#928c7d"/><path d="M26 68l10 5 11-6-3 13h-15Z" fill="#674f42"/><circle cx="36" cy="77" r="2" fill="#e0bd73"/>']
  }[s.name];
  const skin=art?.[0]||pick(['#e4b996','#d39b76','#a96850','#f1c9a6'],2),hair=art?.[1]||pick(['#4d3e35','#6f4a36','#b38b5d','#8a8e8a','#453f48'],5),coat=art?.[2]||pick(['#50716b','#a15e48','#786c8c','#9a8256','#577188'],9);
  return `<svg viewBox="0 0 72 84" aria-hidden="true" class="portrait"><rect width="72" height="84" fill="#e6d9bb"/><circle cx="36" cy="34" r="28" fill="#c6d1bc"/><path d="M3 84Q6 60 24 57L48 57Q67 60 70 84Z" fill="${coat}" stroke="#4b4945" stroke-width="1.5"/><path d="M26 52v12l10 8 10-8V52" fill="${skin}" stroke="#795647" stroke-width="1.2"/><path d="M23 60L36 73L49 60 45 80 27 80Z" fill="#ede0c1"/><path d="M18 38Q9 11 31 8Q57 3 58 34L55 52H17Z" fill="${hair}"/><ellipse cx="17" cy="40" rx="4" ry="7" fill="${skin}"/><ellipse cx="55" cy="40" rx="4" ry="7" fill="${skin}"/><path d="M18 31Q19 17 36 17Q54 17 54 35V45Q53 58 36 61Q19 58 18 44Z" fill="${skin}" stroke="#775446" stroke-width="1"/><path d="${pick(['M16 33Q17 8 37 10Q58 9 57 34Q48 33 46 21Q30 34 16 33Z','M16 36Q5 14 29 10Q55 3 58 30Q44 19 29 28L21 23 19 36Z','M16 34Q16 12 36 10Q54 12 58 34L49 28 41 16 32 29Z'],12)}" fill="${hair}"/><path d="M23 34l9-1m9 0 9 1" stroke="${hair}" stroke-width="1.7" stroke-linecap="round"/><g fill="#4a423b"><ellipse cx="28" cy="40" rx="1.8" ry="2.3"/><ellipse cx="46" cy="40" rx="1.8" ry="2.3"/></g><path d="M36 40l-2 7 4 1M30 51q6 4 12 0" fill="none" stroke="#905a4d" stroke-linecap="round"/>${!art&&(n&3)===0?'<g fill="none" stroke="#59574c" stroke-width="1.4"><circle cx="28" cy="40" r="7"/><circle cx="46" cy="40" r="7"/><path d="M35 40h4"/></g>':''}<path d="M18 68l-3 16m39-16 3 16" stroke="#393f3b" opacity=".45"/>${art?.[3]||''}</svg>`;
}
function evidenceArt(revealed) {
  return `<svg viewBox="0 0 100 82" aria-hidden="true" class="evidence-art"><path d="M16 21L39 21 45 13H83V67H16Z" fill="#cda974" stroke="#9c7d52" stroke-width="2"/><rect x="25" y="17" width="49" height="50" transform="rotate(-8 49 42)" rx="1" fill="#fff5da" stroke="#bca680"/><path d="M32 29h32M32 36h25M32 43h30M32 50h20" stroke="#b6a382" stroke-width="2"/><path d="M10 31H90L84 74H17Z" fill="#dfbd84" stroke="#a38760" stroke-width="2"/><circle cx="50" cy="52" r="12" fill="${revealed?'#526f62':'#984f43'}"/><path d="${revealed?'M43 52l5 5 9-11':'M46 47q0-5 5-5t5 5q0 3-6 7m0 4v2'}" fill="none" stroke="#fff1d2" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

function residentCount(r){return r.meetings>=3?'Vecino habitual':r.meetings>=1?'Conocido':'Por conocer';}
function residentGuestCard(){
  const guest=dailyVisitor(save),met=guest.lastMeeting===dateKeyLocal();
  return `<aside class="guest-card"><div class="guest-photo">${portrait(guest)}</div><div class="guest-copy"><div class="eyebrow">VISITA DE HOY</div><h3>${esc(guest.name)}</h3><p>${esc(guest.fixed?guest.bio:'Un rostro conocido de tus investigaciones.')}</p><button class="btn secondary" data-action="resident-visit" data-id="${esc(guest.key)}">${met?'Volver a charlar':'Recibir visita'}</button></div></aside>`;
}
function renderResidents(){
  const roster=residentRoster(save),fixed=roster.filter(r=>r.fixed),known=roster.filter(r=>!r.fixed);
  view.innerHTML=`<section class="residents-intro"><div class="eyebrow">CUADERNO DE BRAMBLEWICK</div><h1>Caras conocidas</h1><p>El pueblo no desaparece al cerrar un expediente. Haz amistades, vuelve a visitar a quienes conociste y conserva sus historias. Estas conversaciones son recuerdos del pueblo, no pistas nuevas.</p></section>${residentGuestCard()}<div class="section-title"><h2>El vecindario</h2><p>${fixed.filter(r=>r.meetings>0).length}/${fixed.length} saludados</p></div><div class="resident-grid">${fixed.map(residentCard).join('')}</div><div class="section-title"><h2>Personas de tus casos</h2><p>${known.length} registradas</p></div>${known.length?`<div class="resident-grid">${known.map(residentCard).join('')}</div>`:'<div class="empty residents-empty"><h3>Tu cuaderno espera el primer caso</h3><p>Cuando cierres un expediente, sus personas aparecerán aquí con un recuerdo verificable de la investigación.</p><button class="btn" data-route="home">Buscar un expediente</button></div>'}`;
}
function residentCard(r){
  const familiarity=residentCount(r);
  return `<button class="resident-card" data-action="resident-visit" data-id="${esc(r.key)}"><div class="resident-photo">${portrait(r)}</div><div class="resident-info"><strong>${esc(r.name)}</strong><small>${esc(r.role)}</small><span>${esc(r.fixed?r.home:r.cases[0]?.scene||'Bramblewick')}</span><em>${r.meetings>0?esc(familiarity):r.cases.length?'Del expediente':'Por conocer'}</em></div><span class="resident-chevron" aria-hidden="true">›</span></button>`;
}
function visitResident(key){
  let roster=residentRoster(save),r=roster.find(x=>x.key===key);
  if(!r)return;
  const fresh=meetResident(save,key);
  if(fresh){persist();if(route==='residents')renderResidents();else if(route==='home')renderHome();else if(route==='office')renderOffice();}
  roster=residentRoster(save);r=roster.find(x=>x.key===key);
  const related=r.fixed?r.friends.map(name=>roster.find(q=>q.name===name&&q.fixed)).filter(Boolean):r.contacts.map(id=>roster.find(q=>q.key===id)).filter(Boolean);
  modalRoot.innerHTML=`<div class="modal-backdrop"><div class="modal resident-modal" role="dialog" aria-modal="true" aria-label="Visita a ${esc(r.name)}"><div class="modal-title-row"><div class="interview-avatar">${portrait(r)}</div><div><div class="eyebrow">${esc(r.fixed?r.home:'Bramblewick')}</div><h2>${esc(r.name)}</h2><small>${esc(r.role)}</small></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div><blockquote class="dialogue">«${esc(contextualResidentLine(save,r))}»</blockquote><div class="resident-bond"><span>${esc(residentCount(r))}</span><span>${r.meetings} ${r.meetings===1?'encuentro':'encuentros'}</span></div>${fresh?'<p class="small encounter-note">Encuentro de hoy anotado en el cuaderno.</p>':''}${r.cases.length?`<h3>Recuerdos de expedientes</h3><div class="memory-list">${r.cases.map(c=>`<div class="memory-slip"><strong>${esc(c.title)}</strong><small>${esc(c.date)} · ${esc(c.scene)} · ${c.interviewed?'Hablaste con esta persona':'Consta en el expediente'}</small></div>`).join('')}</div>`:r.fixed?`<p>${esc(r.bio)}</p>`:''}${related.length?`<h3>${r.fixed?'Conoce a':'Compartió expedientes con'}</h3><div class="related-residents">${related.slice(0,6).map(q=>`<button data-action="resident-visit" data-id="${esc(q.key)}"><span>${portrait(q)}</span><small>${esc(q.name)}</small></button>`).join('')}</div>`:''}<p class="small">Las charlas del pueblo no forman parte de las pruebas de un caso.</p><button class="btn" data-action="close-modal">Hasta pronto</button></div></div>`;
}

function festivalArt(){
  const stall=(x,y,w,color)=>`<g transform="translate(${x} ${y})"><path d="M8 18v64m${w-16} -64v64" stroke="#6f533c" stroke-width="5"/><rect x="5" y="46" width="${w-10}" height="36" rx="1" fill="#c8a37c" stroke="#78583e" stroke-width="2"/><path d="M0 20L9 2H${w-9}L${w} 20V31H0Z" fill="${color}" stroke="#755a44" stroke-width="2"/>${Array.from({length:5},(_,i)=>`<path d="M${i*w/5+3} 4l-3 19h${w/10}l2-19Z" fill="#f1dbac"/>`).join('')}<path d="M4 46h${w-8}" stroke="#67543f" stroke-width="5"/><g fill="#e3bb78" stroke="#82664c" stroke-width="1.3"><ellipse cx="19" cy="43" rx="8" ry="5"/><ellipse cx="35" cy="42" rx="8" ry="5"/><ellipse cx="51" cy="43" rx="8" ry="5"/></g><path d="M9 59q${w/2-9} 8 ${w-18} 0M9 71h${w-18}" stroke="#9f7c58" stroke-width="2" fill="none"/></g>`;
  const person=(x,y,coat,skin)=>`<g transform="translate(${x} ${y})"><ellipse cx="0" cy="37" rx="12" ry="3" fill="#483c3050"/><path d="M-7 17L-11 32h22L7 17Z" fill="${coat}" stroke="#51473b" stroke-width="1.5"/><circle cx="0" cy="9" r="8" fill="${skin}" stroke="#765743" stroke-width="1.2"/><path d="M-9 7Q0-8 9 7Z" fill="#4f5145"/><path d="M-5 33v6m10-6v6" stroke="#665347" stroke-width="3"/></g>`;
  return `<svg class="festival-art" viewBox="0 0 640 265" role="img" aria-label="Feria de invierno en la plaza iluminada de Bramblewick"><rect width="640" height="265" fill="#657c83"/><circle cx="536" cy="38" r="26" fill="#e9d5a5"/><g fill="#f5e6c7" opacity=".7"><circle cx="32" cy="27" r="1.5"/><circle cx="77" cy="48" r="1.7"/><circle cx="164" cy="14" r="1.5"/><circle cx="297" cy="28" r="1.4"/><circle cx="418" cy="14" r="1.7"/><circle cx="607" cy="42" r="1.7"/></g><path d="M0 126Q134 44 270 115Q423 49 640 105V265H0Z" fill="#82958b"/><path d="M0 148L80 115 149 139 205 100 290 136 385 120 467 142 550 110 640 131V265H0Z" fill="#b6bdab"/><g fill="#c3ae91" stroke="#6a6b5b" stroke-width="2"><path d="M17 135V87L63 55 106 87V135Z"/><path d="M118 141V97L163 66 205 97V141Z"/><path d="M443 143V91L493 60 540 91V143Z"/><path d="M551 135V92L592 60 633 92V135Z"/></g><g fill="#666761"><path d="M12 88 63 49 111 88Z"/><path d="M113 99 163 60 210 99Z"/><path d="M437 92 493 53 546 92Z"/><path d="M546 93 592 54 638 93Z"/></g><g fill="#edd096" stroke="#826f52"><rect x="31" y="98" width="17" height="20"/><rect x="76" y="98" width="17" height="20"/><rect x="134" y="107" width="17" height="20"/><rect x="175" y="107" width="17" height="20"/><rect x="457" y="103" width="18" height="19"/><rect x="508" y="103" width="18" height="19"/><rect x="562" y="104" width="16" height="18"/><rect x="606" y="104" width="16" height="18"/></g><path d="M288 138V56H350V138Z" fill="#c9b696" stroke="#716a55" stroke-width="2"/><path d="M276 57 319 14 362 57Z" fill="#566b65"/><circle cx="319" cy="75" r="18" fill="#f3db9d" stroke="#7f7153" stroke-width="4"/><path d="M319 63v12l10 5" stroke="#6a6050" stroke-width="3" fill="none"/><path d="M305 95h28v43h-28Z" fill="#7e7460"/><path d="M0 151Q210 141 320 154T640 150V265H0Z" fill="#e0d4b8"/><path d="M0 196q150-23 292-7t348-17v93H0Z" fill="#c4b59a"/><path d="M16 54Q165 93 320 50Q478 92 624 54" stroke="#6b5a45" fill="none" stroke-width="2"/><g fill="#ffd98f" stroke="#8e7951" stroke-width="1.5">${Array.from({length:15},(_,i)=>{const x=32+i*41,y=55+Math.sin(i*Math.PI/7)*22;return `<circle cx="${x}" cy="${y}" r="4"/>`;}).join('')}</g><g>${stall(38,128,112,'#a36555')}${stall(171,139,109,'#658879')}${stall(377,137,103,'#b58a50')}${stall(496,128,107,'#927e92')}</g><g>${person(152,205,'#a46954','#e2b58d')}${person(296,181,'#527468','#d39b76')}${person(341,204,'#816984','#eec8a6')}${person(367,218,'#9f8b5f','#ca946d')}${person(480,204,'#527987','#9b644c')}</g><g fill="#eee4cb" opacity=".75"><circle cx="71" cy="242" r="2"/><circle cx="226" cy="236" r="2"/><circle cx="421" cy="239" r="2"/><circle cx="598" cy="229" r="2"/></g></svg>`;
}
function festivalCardArt(card){return `<div class="festival-card-art">${card.id==='lanterns'||card.id==='home'?festivalArt():placeArt(card.scene,true)}<span class="postal-stamp">B</span></div>`;}
function festivalPanel(){
  if(!festivalUnlocked(save))return '';
  const today=festivalCardForDay(),owned=save.festivalCards||[],got=owned.includes(today.id);
  return `<section class="festival-panel"><div class="eyebrow">RECUERDO DE LA FERIA</div><h2>Una postal para el despacho</h2><p>Gracias a ti el concurso terminó bien. Cada día encontrarás un recuerdo diferente de la celebración. Las siete postales vuelven cada semana; no pierdes nada si no entras.</p><article class="festival-today">${festivalCardArt(today)}<h3>${esc(today.name)}</h3><p>${esc(today.caption)}</p><button class="btn" data-action="claim-postcard" ${got?'disabled':''}>${got?'Ya guardada':'Guardar postal de hoy'}</button></article><div class="section-title"><h2>Álbum de la feria</h2><p>${owned.length}/${FESTIVAL_CARDS.length}</p></div><div class="festival-album">${FESTIVAL_CARDS.map(card=>owned.includes(card.id)?`<article class="postcard owned">${festivalCardArt(card)}<strong>${esc(card.name)}</strong><small>${esc(card.caption)}</small></article>`:`<article class="postcard locked"><div class="postal-placeholder" aria-hidden="true">· B ·</div><strong>Postal por descubrir</strong><small>Volverá durante la semana</small></article>`).join('')}</div></section>`;
}
function claimPostcard(){
  if(claimFestivalCard(save)){persist();renderStory();showToast('Postal guardada en tu álbum.');}
}

function storyCover(){
  const solved=storyCatalog().filter(e=>save.storySolved?.[e.id]).length,total=storyCatalog().length;
  const next=storyCatalog().find(e=>!save.storySolved?.[e.id])||storyCatalog()[0];
  return `<section class="story-cover"><div class="story-cover-art">${placeArt('Café Bellota',true)}<div class="cover-stamp">CAPÍTULOS</div></div><div class="story-cover-info"><div class="eyebrow">MODO HISTORIA</div><h2>La feria de invierno</h2><p>Tres misterios conectados y cinco vecinos que conocerás de verdad.</p><div class="story-progress"><span>${solved}/${total} capítulos</span><div><i style="width:${solved/total*100}%"></i></div></div><button class="btn" data-route="story">${solved===total?'Volver al relato':solved?'Continuar historia':'Comenzar historia'}</button></div></section>`;
}
function renderStory(){
  const eps=storyCatalog(),done=eps.filter(e=>save.storySolved?.[e.id]).length;
  view.innerHTML=`<section class="story-hero">${storyUnlocked(save,'ribbon')?festivalArt():townArt()}<div><div class="eyebrow">CRÓNICAS DE BRAMBLEWICK · TEMPORADA 1</div><h1>La feria de invierno</h1><p>Una historia breve de recetas extraviadas, cartas y pequeños secretos. Conoce a Mabel, Arlo, Elara, Briar y Jasper mientras te ganas un lugar en la comunidad.</p><p class="story-progress-line">${done}/${eps.length} capítulos resueltos • Puedes volver cuando quieras.</p></div></section><div class="chapter-track">${eps.map(e=>{const unlocked=storyUnlocked(save,e.id),complete=!!save.storySolved?.[e.id];return `<article class="chapter-card ${complete?'complete':unlocked?'available':'locked'}"><div class="chapter-art">${e.id==='ribbon'&&unlocked?festivalArt():placeArt(e.scene,unlocked)}<span>CAPÍTULO ${e.number}</span></div><div class="chapter-body"><small>${complete?'EXPEDIENTE CERRADO':unlocked?'DISPONIBLE':'PENDIENTE DE DESBLOQUEAR'}</small><h2>${unlocked?esc(e.title):'Un asunto pendiente'}</h2><p>${unlocked?esc(e.intro):'Resuelve el capítulo anterior para descubrir cómo continúa la historia de la feria.'}</p><button class="btn ${complete?'secondary':''}" data-action="start-story" data-id="${esc(e.id)}" ${unlocked?'':'disabled'}>${complete?'Volver a jugar':unlocked?'Investigar':'Capítulo bloqueado'}</button></div></article>`}).join('')}</div>${festivalPanel()}<button class="btn ghost" data-route="home">Volver a la agencia</button>`;
}
function startStory(id){
  if(!storyUnlocked(save,id)){showToast('Resuelve primero el capítulo anterior.');return;}
  const c=generateStoryCase(id);if(c)startCase(c,!!save.storySolved?.[id]);
}
function railwayArt(){
 return `<svg class="railway-art" viewBox="0 0 640 265" role="img" aria-label="Estación de Bramblewick y un tren de vapor junto al andén"><defs><linearGradient id="railsky" x2="0" y2="1"><stop stop-color="#6e8b94"/><stop offset="1" stop-color="#d5c9ab"/></linearGradient></defs><rect width="640" height="265" fill="url(#railsky)"/><circle cx="509" cy="49" r="29" fill="#f3d89b"/><path d="M0 121Q114 44 227 113Q373 46 640 110V265H0Z" fill="#8ca995"/><path d="M0 139Q202 93 365 138T640 125V265H0Z" fill="#5f806c"/><path d="M0 170H640V265H0Z" fill="#bba787"/> <g stroke="#6f5b41" stroke-width="2.5"><rect x="30" y="81" width="270" height="103" fill="#d2bd99"/><path d="M14 82 164 28 315 82Z" fill="#5c776a"/><rect x="47" y="105" width="51" height="44" fill="#eacb87"/><path d="M72 105v44m-25-22h51" stroke="#8d704b"/><rect x="234" y="105" width="48" height="44" fill="#eacb87"/><path d="M258 105v44m-24-22h48" stroke="#8d704b"/><rect x="144" y="117" width="43" height="67" fill="#6b8273"/><path d="M92 80h145v24H92Z" fill="#44675c"/><text x="164" y="96" text-anchor="middle" fill="#f5e1b4" stroke="none" font-family="Georgia" font-size="15" font-weight="bold">BRAMBLEWICK</text><path d="M21 184h306v8H21z" fill="#e1c89d"/></g><g stroke="#6b6152" stroke-width="3"><path d="M0 224h640M0 245h640" fill="none"/>${Array.from({length:15},(_,i)=>`<path d="M${14+i*46} 217v36" stroke="#8b7557" stroke-width="5"/>`).join('')}</g><g transform="translate(347 110)" stroke="#384c46" stroke-width="3"><rect x="0" y="74" width="265" height="11" fill="#4a5149"/><rect x="100" y="12" width="67" height="62" rx="3" fill="#547668"/><path d="M91 13h87L170 2h-72Z" fill="#384e46"/><rect x="117" y="25" width="34" height="31" rx="3" fill="#e5c78b"/><rect x="15" y="36" width="89" height="37" rx="15" fill="#617b6b"/><path d="M26 37V14h18v23M19 14h32V9H19Z" fill="#394c46"/><rect x="182" y="43" width="76" height="32" fill="#94704f"/><path d="M175 42h91v8h-91Z" fill="#655640"/><g fill="#4a5048" stroke="#293b34"><circle cx="38" cy="87" r="15"/><circle cx="81" cy="87" r="18"/><circle cx="136" cy="87" r="17"/><circle cx="207" cy="87" r="12"/><circle cx="239" cy="87" r="12"/></g><path d="M38 87h98" stroke="#b09b75" stroke-width="5"/><path d="M0 73 17 63v18H0Z" fill="#b78357"/></g><g fill="#eee7d6" opacity=".8"><ellipse cx="371" cy="108" rx="15" ry="7"/><ellipse cx="390" cy="92" rx="26" ry="10"/><ellipse cx="422" cy="80" rx="33" ry="12"/><ellipse cx="469" cy="70" rx="39" ry="13"/></g><g fill="#d9c69d" stroke="#987d55" stroke-width="2"><rect x="303" y="143" width="32" height="25"/><rect x="329" y="159" width="27" height="19"/></g></svg>`;
}
function railCover(){
 const eps=storyCatalog('rail'),done=eps.filter(e=>save.storySolved?.[e.id]).length;
 return `<section class="story-cover rail-cover"><div class="story-cover-art">${railwayArt()}<div class="cover-stamp">TEMPORADA 2</div></div><div class="story-cover-info"><div class="eyebrow">MODO HISTORIA</div><h2>El último tren de Bramblewick</h2><p>Dos misterios en la estación y una reapertura que depende de ti.</p><div class="story-progress"><span>${done}/${eps.length} capítulos</span><div><i style="width:${done/eps.length*100}%"></i></div></div><button class="btn" data-route="rail">${done===eps.length?'Volver al relato':done?'Continuar historia':'Comenzar historia'}</button></div></section>`;
}
function renderRail(){
 const eps=storyCatalog('rail'),done=eps.filter(e=>save.storySolved?.[e.id]).length;
 view.innerHTML=`<section class="story-hero rail-hero">${railwayArt()}<div><div class="eyebrow">CRÓNICAS DE BRAMBLEWICK · TEMPORADA 2</div><h1>El último tren de Bramblewick</h1><p>El viejo andén vuelve a abrir. Una exposición y una lista de asistentes esconden dos pequeños misterios.</p><p class="story-progress-line">${done}/${eps.length} capítulos resueltos · historia independiente</p></div></section><div class="chapter-track">${eps.map(e=>{const open=storyUnlocked(save,e.id),complete=!!save.storySolved?.[e.id];return `<article class="chapter-card ${complete?'complete':open?'available':'locked'}"><div class="chapter-art">${railwayArt()}<span>CAPÍTULO ${e.number}</span></div><div class="chapter-body"><small>${complete?'EXPEDIENTE CERRADO':open?'DISPONIBLE':'PENDIENTE DE DESBLOQUEAR'}</small><h2>${open?esc(e.title):'Un asunto pendiente'}</h2><p>${open?esc(e.intro):'Resuelve el primer expediente para continuar la reapertura.'}</p><button class="btn ${complete?'secondary':''}" data-action="start-story" data-id="${e.id}" ${open?'':'disabled'}>${complete?'Volver a jugar':open?'Investigar':'Capítulo bloqueado'}</button></div></article>`;}).join('')}</div>${railFinished(save)?`<section class="rail-memento"><div class="eyebrow">ESTACIÓN REABIERTA</div>${railwayArt()}<h2>Un recuerdo del andén</h2><p>La lista ya está corregida y han vuelto las visitas. El plano recuperado está en el archivo y el programa de la reapertura en correos.</p><button class="btn" data-route="village">Visitar el pueblo</button></section>`:''}<button class="btn ghost" data-route="home">Volver a la agencia</button>`;
}

function storyEnding(c){
  if(!c.storyId)return '';
  const rail=c.storyCampaign==='rail',next=storyCatalog(rail?'rail':'festival').find(e=>e.number===c.storyNumber+1);
  return `<section class="chapter-ending"><div class="eyebrow">FIN DEL CAPÍTULO ${c.storyNumber}</div><div class="ending-art">${rail?railwayArt():c.storyId==='ribbon'?festivalArt():placeArt(c.scene,true)}</div><h3>${next?'Una cosa lleva a otra':rail?'El andén vuelve a abrir':'Una feria para recordar'}</h3><p>${esc(c.ending)}</p><button class="btn" data-route="${rail?'rail':'story'}">${next?'Ver siguiente capítulo':rail?'Ver recuerdo del andén':'Abrir álbum de la feria'}</button></section>`;
}

let selectedErrand='';
function errandArt(e,o){
 const paths={post:'<rect x="14" y="23" width="72" height="51" rx="3" fill="#ead7af" stroke="#997a50" stroke-width="2"/><path d="M15 24l35 28 35-28M15 73l27-25m43 25L58 48" fill="none" stroke="#ab8d62" stroke-width="2"/><circle cx="50" cy="51" r="10" fill="#a45b48"/><path d="M46 51l4 4 5-7" stroke="#f8dfaf" fill="none" stroke-width="2"/>',seeds:'<path d="M22 18H78L82 81H18Z" fill="#e1c494" stroke="#9c7f54" stroke-width="2"/><path d="M22 18l56 0-5 15H27Z" fill="#f3e2be" stroke="#a88c61"/><path d="M18 45h64v7H18z" fill="'+(o?.color||'#547761')+'"/><path d="M50 49l-12-10 3 12-6 7 15-6 12 6-5-8 3-11Z" fill="'+(o?.color||'#547761')+'"/>'+(!o?'<path d="M40 68q10-15 20 0-10 15-20 0Z" fill="#9c885f"/>':o.symbol==='sun'?'<circle cx="50" cy="68" r="7" fill="#c68e47"/><path d="M50 56v5m0 14v5m-12-12h5m14 0h5" stroke="#c68e47" stroke-width="2"/>':'<path d="M54 60a10 10 0 1 0 1 16 11 11 0 0 1-1-16" fill="#597c79"/>'),clock:'<circle cx="50" cy="50" r="35" fill="#a27e51" stroke="#614d36" stroke-width="2"/><circle cx="50" cy="50" r="29" fill="#f8e8c1" stroke="#665743"/>'+[0,90,180,270].map(a=>'<path d="M50 25v5" stroke="#5d503e" stroke-width="2" transform="rotate('+a+' 50 50)"/>').join('')+(o?'<path d="M50 50V31" stroke="#50483e" stroke-width="4" stroke-linecap="round" transform="rotate('+(o.hour*30+o.minute*.5)+' 50 50)"/><path d="M50 50V24" stroke="#486c5c" stroke-width="2.5" stroke-linecap="round" transform="rotate('+(o.minute*6)+' 50 50)"/><circle cx="50" cy="50" r="3" fill="#987443"/>':'<path d="M44 45q0-6 6-6t6 6q0 3-6 7v3m0 5v2" stroke="#846a46" stroke-width="3" stroke-linecap="round" fill="none"/>')};
 return '<svg class="errand-art" viewBox="0 0 100 100" aria-hidden="true">'+paths[e.id]+'</svg>';
}
function errandCount(){return ERRANDS.filter(e=>errandState(save,e.id).done).length;}
function errandCover(){return `<button class="commission-cover" data-route="errands"><span class="commission-cover-art">${errandArt(ERRANDS[0])}${errandArt(ERRANDS[1])}</span><span><small>EL TABLÓN DEL PUEBLO · ${errandCount()}/3</small><strong>Pequeños encargos</strong><em>Una visita, unas pistas y un favor para un vecino.</em></span><i aria-hidden="true">›</i></button>`;}
function renderErrands(){
 const e=ERRANDS.find(e=>e.id===selectedErrand);
 if(!e){view.innerHTML=`<section class="commission-board"><div class="commission-heading"><div class="eyebrow">NOTAS DE LOS VECINOS</div><h1>El tablón del pueblo</h1><p>Tres pequeñas investigaciones sin prisa. No interrumpen tu expediente y nunca caducan.</p><span class="commission-progress">${errandCount()}/3 sellos conseguidos</span></div><div class="commission-papers">${ERRANDS.map(x=>{const r=errandState(save,x.id);return `<button class="commission-paper ${r.done?'complete':''}" data-action="errand-open" data-id="${x.id}"><span class="commission-pin"></span>${errandArt(x)}<span class="commission-copy"><small>${esc(x.place)} · ${r.done?'Resuelto':r.seen.length?'En curso':'Nuevo'}</small><strong>${esc(x.title)}</strong><em>${esc(x.client)}</em></span><span class="commission-stamp">${r.done?'✓':'›'}</span></button>`;}).join('')}</div></section><button class="btn secondary" data-route="home">Volver a la agencia</button>`;return;}
 const s=errandState(save,e.id),full=s.seen.length===e.clues.length;
 view.innerHTML=`<button class="btn ghost commission-back" data-action="errand-back">‹ Volver al tablón</button><section class="errand-brief">${errandArt(e)}<div><div class="eyebrow">${esc(e.place)}</div><h1>${esc(e.title)}</h1><p>${esc(e.intro)}</p></div></section><div class="section-title"><h2>Habla con los vecinos</h2><p>${s.seen.length}/${e.clues.length}</p></div><div class="errand-witnesses">${e.clues.map(c=>{const r=residentRoster(save).find(x=>x.fixed&&x.name===c.name),seen=s.seen.includes(c.name);return `<article class="errand-witness"><span class="errand-portrait">${portrait(r||{name:c.name})}</span><div><h3>${esc(c.name)}</h3>${seen?`<blockquote>«${esc(c.text)}»</blockquote>`:`<button class="btn secondary" data-action="errand-hear" data-id="${e.id}" data-name="${esc(c.name)}">Preguntar</button>`}</div></article>`;}).join('')}</div><section class="errand-work"><div class="eyebrow">MESA DE TRABAJO</div><h2>${esc(e.instruction)}</h2>${e.kind==='order'?`<div class="errand-order" aria-label="Orden elegido">${e.options.map((_,i)=>`<button data-action="errand-choose" data-id="${e.id}" data-option="${s.draft[i]||''}" ${!s.draft[i]||s.done?'disabled':''}><span>${i+1}</span><strong>${esc(e.options.find(o=>o.id===s.draft[i])?.label||'Vacío')}</strong></button>`).join('')}</div>`:''}<div class="errand-options">${e.options.map(o=>`<button class="errand-option ${s.draft.includes(o.id)?'picked':''}" aria-pressed="${s.draft.includes(o.id)}" data-action="errand-choose" data-id="${e.id}" data-option="${o.id}" ${s.done?'disabled':''}>${errandArt(e,o)}<strong>${esc(o.label)}</strong>${e.kind==='order'&&s.draft.includes(o.id)?`<span class="choice-number">${s.draft.indexOf(o.id)+1}</span>`:''}</button>`).join('')}</div>${s.done?`<div class="errand-reward"><span>${errandArt(e)}</span><div><h3>Sello de ${esc(e.stamp)} conseguido</h3><p>${esc(e.ending)}</p><strong>+ ${e.reward} monedas (una vez)</strong></div></div><button class="btn" data-action="errand-back">Volver al tablón</button>`:`<p class="small">${full?'Revisa las declaraciones y tu elección.':'Escucha primero a los dos vecinos.'}</p><div class="btn-row"><button class="btn ghost" data-action="errand-reset" data-id="${e.id}" ${!s.draft.length?'disabled':''}>Reordenar / borrar</button><button class="btn" data-action="errand-submit" data-id="${e.id}" ${!full||s.draft.length!==e.solution.length?'disabled':''}>Entregar encargo</button></div>`}</section>`;
}

let villagePlace='';
let shownVillagePhase='';
const villagePositions={cafe:[20,26],post:[76,23],archive:[48,25],garden:[19,73],clock:[77,72],office:[48,74]};
function villageFacade(p){
 const art={
 cafe:'<rect x="17" y="34" width="93" height="45" fill="#e1c49c" stroke="#705740" stroke-width="2"/><path d="M10 35 64 7 117 35Z" fill="#a26955" stroke="#6b4c42" stroke-width="2"/><rect x="25" y="43" width="34" height="26" fill="#d9bc7d" stroke="#806443" stroke-width="2"/><path d="M42 43v26m-17-13h34" stroke="#806443" stroke-width="2"/><path d="M27 37h30l6 12H21Z" fill="#859f86"/><path d="M24 37h8l-3 12h-8m19-12h8l3 12h-9" fill="#eee0be"/><rect x="76" y="47" width="18" height="32" fill="#597264" stroke="#4e5847"/><path d="M25 75h34v5H25Z" fill="#96744d"/>',
 post:'<rect x="17" y="35" width="95" height="44" fill="#b9c9b3" stroke="#6d7561" stroke-width="2"/><path d="M11 35 64 8 118 35Z" fill="#627c79" stroke="#4d635e" stroke-width="2"/><rect x="53" y="45" width="24" height="34" fill="#688274" stroke="#4b6259"/><rect x="28" y="48" width="15" height="18" fill="#e1c895" stroke="#6e7662"/><rect x="88" y="48" width="15" height="18" fill="#e1c895" stroke="#6e7662"/><rect x="55" y="24" width="18" height="12" rx="1" fill="#f3e7c7"/><path d="M55 24l9 7 9-7" fill="none" stroke="#7f6545"/><path d="M8 53h15v25H8z" fill="#a5604b" stroke="#754f3f"/><path d="M11 58h9" stroke="#f2d5a5" stroke-width="2"/>',
 archive:'<rect x="16" y="34" width="96" height="44" fill="#c7c1a8" stroke="#706d5c" stroke-width="2"/><path d="M9 34 64 9 119 34Z" fill="#647b72" stroke="#52605a" stroke-width="2"/><path d="M22 39v35m25-35v35m33-35v35m25-35v35" stroke="#f0ddba" stroke-width="7"/><rect x="54" y="42" width="20" height="35" fill="#6c6659"/><path d="M18 77h93v5H18zm-6 5h105v4H12z" fill="#a69d86"/><path d="M51 25h26" stroke="#ecd6ab" stroke-width="3"/>',
 garden:'<path d="M17 38 38 11h49l25 27v45H17Z" fill="#b9d1c5" fill-opacity=".92" stroke="#547b69" stroke-width="3"/><path d="M17 38h95M38 11l9 27v45M87 11l-9 27v45M17 60h95M64 11v72" stroke="#6a907a" stroke-width="2"/><rect x="52" y="44" width="23" height="39" fill="#cbdcd0" stroke="#648d78" stroke-width="2"/><path d="M25 71q-15-22 8-14 3-17 8-6 10-12 11 4v20Z" fill="#698e64"/><path d="M80 73q-4-22 8-19 4-9 9 1 11-2 10 14v6Z" fill="#63895d"/>',
 clock:'<rect x="18" y="35" width="92" height="45" fill="#c5ab8e" stroke="#77593f" stroke-width="2"/><path d="M12 35 64 6 115 35Z" fill="#805d50" stroke="#65483f" stroke-width="2"/><circle cx="64" cy="27" r="13" fill="#e9d8ae" stroke="#8a6c45" stroke-width="3"/><path d="M64 19v8l5 4" stroke="#5d503e" stroke-width="2" fill="none"/><rect x="48" y="47" width="25" height="33" fill="#74604e"/><rect x="25" y="45" width="15" height="22" fill="#dbba7a" stroke="#8d704f"/><rect x="83" y="45" width="15" height="22" fill="#dbba7a" stroke="#8d704f"/>',
 office:'<rect x="19" y="35" width="89" height="46" fill="#d3bd96" stroke="#796448" stroke-width="2"/><path d="M12 35 64 7 115 35Z" fill="#45685d" stroke="#4b5a4f" stroke-width="2"/><rect x="54" y="47" width="21" height="34" fill="#507266"/><rect x="27" y="45" width="20" height="22" fill="#d4c591" stroke="#7c765c"/><rect x="84" y="45" width="17" height="22" fill="#d4c591" stroke="#7c765c"/><circle cx="61" cy="27" r="8" fill="#e2c47f"/><path d="m66 32 6 6" stroke="#685e48" stroke-width="3"/>'};
 return `<svg viewBox="0 0 128 90" class="village-facade" aria-hidden="true"><ellipse cx="64" cy="80" rx="58" ry="7" fill="#405846" opacity=".27"/>${art[p.id]}</svg>`;
}
function villageCover(){return `<button class="village-cover" data-route="village"><span>${villageFacade({id:'cafe'})}${villageFacade({id:'garden'})}</span><div><small>PASEO POR BRAMBLEWICK</small><strong>Salir al pueblo</strong><em>Visita los locales y sus habitantes.</em></div><i aria-hidden="true">›</i></button>`;}
function villageMapArt(){return `<svg viewBox="0 0 640 440" class="village-ground" aria-hidden="true" preserveAspectRatio="none"><defs><linearGradient id="vland" x2="0" y2="1"><stop stop-color="#b8c5a1"/><stop offset="1" stop-color="#88a188"/></linearGradient></defs><rect width="640" height="440" fill="url(#vland)"/><path d="M0 5Q160 20 266 0M0 419Q124 393 246 440M600 0Q570 139 622 245T640 437" fill="none" stroke="#708f77" stroke-width="45" opacity=".6"/><path d="M0 206Q147 176 321 210T640 190M318 0Q300 150 318 215T313 440" stroke="#77866a" stroke-width="38" fill="none"/><path d="M0 206Q147 176 321 210T640 190M318 0Q300 150 318 215T313 440" stroke="#d7c6a0" stroke-width="29" fill="none"/><path d="M122 95L122 185M489 93L489 210M122 312L122 201M489 310L489 210" stroke="#c6b58c" stroke-width="17" fill="none"/><ellipse cx="320" cy="208" rx="55" ry="34" fill="#c5b78e" stroke="#a49a77" stroke-width="3"/><ellipse cx="320" cy="209" rx="25" ry="13" fill="#799b98" stroke="#b09a73" stroke-width="4"/><path d="M320 190v18m-12-10q12-15 24 0" fill="none" stroke="#e4ecdc" stroke-width="2"/>${[[39,25],[207,24],[409,25],[596,88],[31,315],[205,398],[414,398],[590,383],[35,395],[595,320]].map(([x,y])=>`<g transform="translate(${x} ${y})"><ellipse cy="15" rx="20" ry="9" fill="#4d7157" opacity=".4"/><path d="M0 15V-9" stroke="#725b42" stroke-width="5"/><path d="M-19 0Q-25-14-10-19Q0-34 11-18Q27-13 18 2Q8 11 0 5Q-11 13-19 0Z" fill="#587c62" stroke="#476e55" stroke-width="2"/></g>`).join('')}<g fill="#e6d7b4" stroke="#9b855d" stroke-width="2"><path d="M278 196h13v7h-13zM350 220h13v7h-13z"/></g></svg>`;}
function villageSprite(r){
 const palette={
 'Mabel Kettle':['#e4b996','#8c6955','#a35a48','#e6d6a8'],
 'Arlo Tern':['#a96850','#443f35','#577b81','#4c6874'],
 'Elara Wick':['#f1c9a6','#453f48','#795e83','#c6bd91'],
 'Briar Huxley':['#d39b76','#8b4e35','#688767','#c0a16a'],
 'Jasper Rooke':['#dfbd9e','#9c9a90','#927553','#bda575']
 }[r.name]||['#d39b76','#5a4940','#6c8a78','#e6d6a8'];
 const [skin,hair,coat,accent]=palette;
 const hat=r.name==='Arlo Tern'?'<path d="M17 25Q17 9 37 10T57 25L60 30H15Z" fill="#4c6874" stroke="#354d50"/><path d="M17 28h45l-4 5H17Z" fill="#354d50"/>':r.name==='Briar Huxley'?'<path d="M24 22q0-12 13-12t13 12" fill="#c0a16a" stroke="#806c46"/><ellipse cx="37" cy="27" rx="26" ry="5" fill="#cfb073" stroke="#947749"/>':'';
 const accessories=r.name==='Elara Wick'?'<g fill="none" stroke="#665164" stroke-width="1.7"><circle cx="30" cy="39" r="6"/><circle cx="45" cy="39" r="6"/><path d="M36 39h3"/></g>':r.name==='Jasper Rooke'?'<path d="M28 52q5-6 10-1 5-5 10 1-3 5-10 2-7 3-10-2Z" fill="#8d8a80"/>':'';
 return `<svg class="village-sprite" viewBox="0 0 74 119" aria-hidden="true"><ellipse cx="37" cy="113" rx="26" ry="5" fill="#5f503a" opacity=".27"/><g class="village-sprite-body"><path d="M24 92h12v17H23zm15 0h12v17H39z" fill="#645d4b" stroke="#4d473b"/><path d="M22 106h14v8H18q-3-7 4-8m18 0h14q7 1 4 8H40Z" fill="#54463a"/><path d="M19 61q-9 13-10 26 3 6 8 3l11-19m27-10q10 14 10 26-3 6-8 3L46 71" fill="${coat}" stroke="#66513d" stroke-width="1.5"/><path d="M19 85q-8-3-9 4 1 6 7 3l5-4m34-3q8-3 9 4-1 6-7 3l-5-4" fill="${skin}" stroke="#795747"/><path d="M23 60h28l6 36H17Z" fill="${coat}" stroke="#5d503e" stroke-width="1.5"/><path d="M27 67l20 0-3 25H30Z" fill="${accent}" opacity=".85"/><path d="M30 54v10l7 6 7-6V54" fill="${skin}" stroke="#795747"/><path d="M16 40Q9 15 33 12Q58 8 58 38L55 52H19Z" fill="${hair}"/><ellipse cx="18" cy="43" rx="4" ry="6" fill="${skin}"/><ellipse cx="56" cy="43" rx="4" ry="6" fill="${skin}"/><path d="M19 33Q20 21 37 21Q54 21 55 38V47Q54 59 37 61Q21 59 19 47Z" fill="${skin}" stroke="#795747"/><path d="M16 34Q18 11 38 14Q57 15 57 34Q45 32 43 23Q29 33 16 34Z" fill="${hair}"/>${hat}<g fill="#4a423b"><circle cx="30" cy="40" r="2"/><circle cx="45" cy="40" r="2"/></g><path d="M37 41l-2 6 3 1M32 52q5 3 10 0" fill="none" stroke="#95634e" stroke-linecap="round"/>${accessories}</g></svg>`;
}
function villageInterior(p){
 const plant=(x,y,n=1)=>`<g transform="translate(${x} ${y}) scale(${n})"><path d="M-15 4h30l-5 24h-20Z" fill="#b67754" stroke="#80523c" stroke-width="2"/><path d="M0 5v-37M0-12q-23-18-22-5 12 16 22 17M0-20q25-20 21-4-9 11-21 12" fill="#6e946a" stroke="#4c7656" stroke-width="2"/></g>`;
 const shelves=(x,y)=>`<g transform="translate(${x} ${y})"><rect width="155" height="136" fill="#967453" stroke="#66533d" stroke-width="4"/><rect x="9" y="10" width="137" height="116" fill="#c19d72"/>${[0,1,2].map(r=>`<g transform="translate(15 ${15+r*37})">${[0,1,2,3,4,5,6].map((v)=>`<rect x="${v*18}" y="${(v%3)*3}" width="${12+v%3}" height="${28-v%3*3}" fill="${['#718e75','#b37e5e','#d1b273','#808d9b'][v%4]}" stroke="#746149"/>`).join('')}<path d="M-5 30h137" stroke="#6e543c" stroke-width="4"/></g>`).join('')}</g>`;
 const desk=(x,y,w=170)=>`<g transform="translate(${x} ${y})"><path d="M0 8 20-9H${w-20}L${w} 8Z" fill="#c49f71" stroke="#765c41" stroke-width="3"/><rect x="5" y="9" width="${w-10}" height="31" fill="#a27e56" stroke="#71553c" stroke-width="2"/><path d="M10 40v40h12V40m${w-44} 0v40h12V40" fill="#92704c" stroke="#71553c" stroke-width="2"/></g>`;
 const windowArt=(x,y)=>`<g transform="translate(${x} ${y})"><rect width="152" height="101" fill="#a7865e" stroke="#715b41" stroke-width="3"/><rect x="7" y="7" width="138" height="87" fill="#adc6bd" class="village-window"/><path d="M7 67q39-29 70 0t68-9v36H7Z" fill="#809e85"/><path d="M76 7v87M7 51h138" stroke="#93744f" stroke-width="5"/></g>`;
 const clock=(x,y,r)=>`<g transform="translate(${x} ${y})"><circle r="${r}" fill="#b89462" stroke="#755c3f" stroke-width="3"/><circle r="${r-5}" fill="#f5e5bb" stroke="#9a7f51"/><path d="M0 ${-r+9}V0L${r*.45} ${r*.18}" stroke="#62503a" stroke-width="2.5" fill="none"/></g>`;
 const props={
 cafe:windowArt(235,28)+'<rect x="22" y="21" width="151" height="128" fill="#9d7a54" stroke="#765638" stroke-width="3"/><rect x="30" y="30" width="135" height="110" fill="#c69e75"/>'+[0,1,2].map(r=>'<g transform="translate(36 '+(35+r*34)+')"><path d="M-5 29h133" stroke="#765638" stroke-width="4"/>'+[0,1,2,3].map(i=>'<g transform="translate('+(i*31)+' 0)" fill="'+(['#eee1c3','#759481','#b2785b','#b7ab82'][i])+'" stroke="#8e7357" stroke-width="1.4"><path d="M3 9h20l-3 17H6Z"/><path d="M23 12q10 0 5 7h-5" fill="none"/><ellipse cx="13" cy="9" rx="10" ry="3" fill="#dfcba2"/></g>').join('')+'</g>').join('')+desk(350,173,225)+'<g fill="#e9d4a9" stroke="#9c7d52" stroke-width="1.5"><ellipse cx="433" cy="164" rx="14" ry="5"/><path d="M422 147h22l-3 17h-16Z"/><path d="M444 150q13-1 6 8h-7" fill="none"/><path d="M475 151h49v15h-49Z" fill="#b9774e"/></g>'+desk(54,218,148)+(p.restored?plant(275,137,.7)+plant(345,137,.7)+'<g fill="#d9c9e6"><circle cx="275" cy="113" r="8"/><circle cx="344" cy="111" r="8"/></g>':plant(309,140,.7)),
 post:windowArt(240,28)+`<g fill="#b99c6b" stroke="#8c704e" stroke-width="3"><rect x="18" y="18" width="182" height="169"/>${Array.from({length:12},(_,i)=>`<rect x="${27+(i%4)*42}" y="${27+Math.floor(i/4)*51}" width="36" height="43" fill="#f0ddb3"/><path d="M${31+i%4*42} ${50+Math.floor(i/4)*51}h27" stroke="#957952"/>`).join('')}</g>`+desk(335,184,235)+`<g fill="#f4e3bc" stroke="#a78b59" stroke-width="2">${Array.from({length:p.restored?4:6},(_,i)=>`<rect x="${369+i*(p.restored?41:22)}" y="${p.restored?169:166+(i%2)*8}" width="34" height="17" transform="rotate(${p.restored?0:i%2?13:-12} ${385+i*22} 175)"/>`).join('')}</g>`,
 archive:shelves(19,24)+shelves(466,24)+windowArt(235,26)+desk(188,190,258)+(p.restored?clock(310,23,17):'<circle cx="310" cy="23" r="15" fill="#ad9a79" stroke="#89765c" stroke-width="2"/><path d="M301 23h18" stroke="#987d59" stroke-width="2"/>')+'<g fill="#f7e9c2" stroke="#a08a60" stroke-width="2"><path d="M260 180q20-6 41 2v14q-21-9-41-4Z"/><path d="M301 182q20-8 39-2v14q-19-4-39 2Z"/></g>',
 garden:'<g fill="#c5dacf" stroke="#789587" stroke-width="5"><path d="M15 15h610v136H15Z"/><path d="M120 15v136M240 15v136M360 15v136M480 15v136M15 81h610" fill="none"/></g>'+desk(17,188,190)+desk(424,188,195)+[51,115,176,470,531,584].map((x,i)=>plant(x,174,i%2?.72:.88)).join('')+(p.restored?'<g fill="#d2bd84" stroke="#9c8154"><rect x="253" y="220" width="133" height="28"/><path d="M270 220v-15m25 15v-22m27 22v-13m26 13v-19m20 19v-15" stroke="#668f62" stroke-width="5"/></g>':'<path d="M259 238h120" stroke="#a9b28a" stroke-width="3" stroke-dasharray="6 8"/>'),
 clock:shelves(445,24)+windowArt(243,28)+desk(24,184,240)+clock(80,45,24)+clock(140,67,32)+clock(205,37,18)+(p.restored?'<rect x="68" y="164" width="80" height="14" rx="2" fill="#e5cdaa" stroke="#9f7d50"/>':clock(95,164,22))+'<path d="M164 166l32-5m-10-4 9 4-7 6M217 168l17-14" stroke="#6a6b63" stroke-width="4" stroke-linecap="round"/>'
 };
 return `<svg class="village-room-art" viewBox="0 0 640 315" role="img" aria-label="Interior ilustrado de ${esc(p.name)}"><rect width="640" height="199" fill="${p.id==='garden'?'#9eb4a3':'#d9c5a3'}"/><path d="M0 0h640v9H0ZM0 190h640v12H0Z" fill="#907452"/><rect y="202" width="640" height="113" fill="#a68a62"/><g stroke="#806b50" stroke-width="1.5" opacity=".7"><path d="M0 232h640M0 268h640M0 305h640M0 315l110-113M160 315l62-113M320 315v-113M480 315l-60-113M640 315l-110-113"/></g>${props[p.id]}${p.railRestored?'<g transform="translate(397 31)"><rect width="52" height="78" fill="#96754d" stroke="#75553a" stroke-width="3"/><rect x="5" y="5" width="42" height="68" fill="#f3e2b9"/>'+(p.id==='archive'?'<path d="M10 15l9 15 18-11m-27 30 18-10 14 12M26 8v62" stroke="#81977b" stroke-width="2" fill="none"/><circle cx="35" cy="48" r="5" fill="#b07c4a"/>':'<path d="M11 16h30m-30 9h30m-30 9h22m-22 9h28m-28 9h25m-25 9h30" stroke="#a98859" stroke-width="2"/><circle cx="35" cy="62" r="6" fill="#5d8065"/>')+'</g>':''}<rect width="640" height="315" class="village-night-shade" fill="#354661" pointer-events="none"/></svg>`;
}
function discoveryArt(d,active=false){
 const kind=d.art,shapes={
 tea:'<path d="M25 42q-10-25 16-25h20q25 0 16 25L75 68Q49 87 27 68Z" fill="#728f7c" stroke="#435e50" stroke-width="2.5"/><path d="M29 40 14 29 9 40 25 53M77 37q28-6 14 21l-15 4" fill="none" stroke="#567765" stroke-width="6" stroke-linecap="round"/><ellipse cx="51" cy="21" rx="22" ry="5" fill="#b7c4a4" stroke="#5d7967"/><path d="M48 16q3-7 7 0" fill="#9e8a61" stroke="#6b6549"/><path d="M28 52h47" stroke="#d7cc9d" stroke-width="3"/><g class="discovery-effect steam-effect" fill="none" stroke="#fff1cd" stroke-width="3" stroke-linecap="round"><path d="M42 13q-8-7 0-13m14 13q8-10 0-16"/></g>',
 letters:'<rect x="12" y="13" width="76" height="76" rx="4" fill="#ab895c" stroke="#745c40" stroke-width="3"/><path d="M15 38h70M15 65h70M50 16v70" stroke="#765c40" stroke-width="3"/><g fill="#f3e4bc" stroke="#a78b5d" stroke-width="1.5"><rect x="20" y="20" width="24" height="14"/><path d="M20 20l12 8 12-8" fill="none"/><rect x="55" y="45" width="25" height="16"/><path d="M55 45l12 8 13-8" fill="none"/><rect x="20" y="72" width="25" height="11"/></g><g class="discovery-effect sort-effect"><rect x="54" y="21" width="24" height="14" fill="#f6e8c5" stroke="#91764e"/><path d="M54 21l12 8 12-8" stroke="#91764e" fill="none"/></g>',
 book:'<path d="M9 29q25-10 41 2 17-12 41-2v49q-26-8-41 3-16-11-41-3Z" fill="#dbc59c" stroke="#806745" stroke-width="3"/><path d="M13 25q23-7 37 4 15-11 37-4v49q-22-7-37 4-15-11-37-4Z" fill="#fff1c9" stroke="#a88e61" stroke-width="1.5"/><path d="M50 29v49m-31-39h24m-24 8h20m-20 8h24m13-16h25m-25 8h23m-23 8h22" stroke="#b09b71" stroke-width="2"/><path class="discovery-effect page-effect" d="M50 30q20-11 32-6v50q-18-6-32 4Z" fill="#f8eaca" stroke="#b39a69"/>',
 plant:'<path d="M25 58h50l-8 29H33Z" fill="#ba7d5a" stroke="#825b42" stroke-width="3"/><rect x="21" y="54" width="58" height="9" rx="2" fill="#c28a65" stroke="#825b42"/><path d="M50 55V22M50 44Q14 15 15 35 23 48 50 50M50 35q33-27 35-10-2 17-35 22" fill="#71996d" stroke="#4d7657" stroke-width="2.5"/><g fill="#c2a8c9" stroke="#976c95"><circle cx="49" cy="17" r="13"/><circle cx="49" cy="17" r="5" fill="#edd6a2"/></g><g class="discovery-effect water-effect" stroke="#699da4" stroke-width="3" stroke-linecap="round"><path d="M30 43l-4 8m16-13-4 8m32-5-4 8"/></g>',
 clock:'<path d="M49 10q-12-10 0-12 12 2 0 12" fill="none" stroke="#a3894e" stroke-width="4"/><circle cx="50" cy="53" r="36" fill="#bb985f" stroke="#795e3e" stroke-width="3"/><circle cx="50" cy="53" r="29" fill="#f4e3b8" stroke="#826c44" stroke-width="2"/><path d="M50 29v5m0 38v5M25 53h5m40 0h5" stroke="#786442" stroke-width="2"/><path d="M50 53V38m0 15 17 7" stroke="#405c4f" stroke-width="3" stroke-linecap="round"/><path class="discovery-effect clock-effect" d="M50 53l-11 19" stroke="#a45b48" stroke-width="2"/><circle cx="50" cy="53" r="3" fill="#8b7552"/>',
 map:'<path d="M11 18 35 24 61 14 87 20V84L62 77 36 87 11 80Z" fill="#ead6a4" stroke="#8f754f" stroke-width="2.5"/><path d="M35 24v63m27-73v64" stroke="#b4a07b" stroke-width="1.5"/><path d="M15 36q29 21 45 4t23 3M43 83 40 53 60 33 83 24" fill="none" stroke="#72927c" stroke-width="4"/><path d="M15 63q12-19 31 0t35-6" fill="none" stroke="#b18c52" stroke-width="3" stroke-dasharray="4 3"/><circle cx="61" cy="33" r="5" fill="#a4654c"/>',
 program:'<rect x="17" y="10" width="66" height="80" fill="#f6e7c2" stroke="#9c7d52" stroke-width="2.5"/><rect x="24" y="17" width="52" height="15" fill="#638773"/><path d="M29 23h41m-41 5h34" stroke="#ead7ad" stroke-width="2"/><path d="M26 42h46m-46 9h43m-43 9h46m-46 9h35" stroke="#b79b70" stroke-width="2"/><circle cx="67" cy="76" r="8" fill="#a46d52"/><path d="M63 76l3 3 5-6" stroke="#efe1bb" stroke-width="2" fill="none"/>',
 flower:'<path d="M36 72h29l-5 16H41Z" fill="#b67b53" stroke="#835a3f" stroke-width="2"/><path d="M50 75V35q-22-18-21-5 7 16 21 16m0 10q22-18 25-8 0 13-25 14" stroke="#527b59" fill="#779769" stroke-width="2.5"/><g fill="#d0a6bc" stroke="#9b758b"><circle cx="50" cy="24" r="10"/><circle cx="39" cy="31" r="10"/><circle cx="61" cy="31" r="10"/><circle cx="45" cy="42" r="10"/><circle cx="56" cy="42" r="10"/><circle cx="50" cy="33" r="8" fill="#e1bd70"/></g>'
 };
 return `<svg class="discovery-art ${active?'acted':''}" viewBox="0 0 100 100" aria-hidden="true">${shapes[kind]||''}</svg>`;
}
function discoveryCover(){const n=normalizeDiscoveries(save).length;return `<button class="discovery-cover" data-route="discoveries"><span>${discoveryArt({art:'book'})}</span><div><small>CUADERNO DE PASEOS · ${n}/${VILLAGE_DISCOVERIES.length}</small><strong>Pequeños recuerdos</strong><em>Objetos y detalles que vas encontrando.</em></div><i>›</i></button>`;}
function villageObjectButtons(p){
 return discoveryList(save,p.id).filter(d=>d.available).map(d=>`<button class="village-object ${d.collected?'collected':''}" style="left:${d.x}%;top:${d.y}%" data-action="discover-open" data-id="${d.id}" aria-label="Examinar ${esc(d.name)}">${discoveryArt(d)}<span>${d.collected?'✓ ':''}${esc(({tea:'Tetera',letters:'Cartas',book:'Libro',sprout:'Camelia',watch:'Reloj',map:'Plano',program:'Programa',blossom:'Brote'})[d.id]||d.name)}</span></button>`).join('');
}
function renderDiscoveries(){
 const list=discoveryList(save),count=list.filter(d=>d.collected).length;
 view.innerHTML=`<section class="discovery-journal"><div class="eyebrow">CUADERNO DE PASEOS</div><h1>Pequeños recuerdos</h1><p>Un cuaderno de las cosas sencillas que has visto fuera de los expedientes. Nada caduca y no hace falta visitar el pueblo a una hora concreta.</p><div class="discovery-progress">${count}/${list.length} detalles guardados</div><div class="discovery-pages">${list.map(d=>d.collected?`<article class="discovery-page found">${discoveryArt(d)}<h3>${esc(d.name)}</h3><p>${esc(d.memory)}</p></article>`:`<article class="discovery-page missing"><div class="discovery-outline">${d.available?discoveryArt(d):'<span>?</span>'}</div><h3>${d.available?esc(d.name):'Por descubrir'}</h3><p>${d.available?esc(VILLAGE_PLACES.find(p=>p.id===d.place)?.name||'Pueblo'):'Aparecerá cuando avances en el pueblo.'}</p></article>`).join('')}</div></section><button class="btn" data-route="village">Seguir paseando</button>`;
}
function openDiscovery(id,acted=false,fresh=false){
 const d=discoveryList(save,villagePlace).find(d=>d.id===id&&d.available);if(!d)return;
 modalRoot.innerHTML=`<div class="modal-backdrop"><div class="modal discovery-modal" role="dialog" aria-modal="true" aria-label="${esc(d.name)}"><div class="modal-title-row"><div><div class="eyebrow">UN DETALLE DEL PUEBLO</div><h2>${esc(d.name)}</h2></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div><div class="discovery-display">${discoveryArt(d,acted)}</div><p>${esc(d.text)}</p>${acted?`<aside class="discovery-note"><strong>${fresh?'Nuevo recuerdo guardado':'Un recuerdo que ya conoces'}</strong><p>${esc(d.memory)}</p></aside><button class="btn" data-action="close-modal">Continuar paseo</button>`:`<button class="btn" data-action="discover-act" data-id="${esc(d.id)}">${esc(d.action)}</button><button class="btn ghost" data-action="close-modal">Volver</button>`}<p class="small">Los recuerdos no son pruebas y no dan monedas.</p></div></div>`;
}

const CARILLON_NAMES={sun:'Sol',moon:'Luna',leaf:'Hoja',star:'Estrella'};
function carillonSymbol(symbol,x=0,y=0,scale=1){
 const shapes={sun:'<circle r="8" fill="#d2a35a" stroke="#9e753f" stroke-width="1.5"/><path d="M0-15v5M0 10v5M-15 0h5m20 0h5m-26-11 4 4m14 14 4 4m0-22-4 4m-14 14-4 4" stroke="#b48b47" stroke-width="2.5" stroke-linecap="round"/>',moon:'<path d="M5-14a15 15 0 1 0 10 23Q-6 13 5-14" fill="#b9c9b8" stroke="#69857a" stroke-width="1.6"/>',leaf:'<path d="M-13 12Q-15-16 14-13Q17 16-13 12Z" fill="#87a579" stroke="#517b58" stroke-width="1.7"/><path d="M-11 11 8-7M-2 2-4-6M3-2l8 3" fill="none" stroke="#517b58" stroke-width="1.5"/>',star:'<path d="M0-16 5-5 16-5 7 3 10 15 0 9-10 15-7 3-16-5-5-5Z" fill="#dac27c" stroke="#a3894e" stroke-width="1.7"/>'};
 return `<g transform="translate(${x} ${y}) scale(${scale})">${shapes[symbol]||''}</g>`;
}
function carillonArt(solved=false){
 return `<svg class="carillon-art ${solved?'carillon-working':''}" viewBox="0 0 160 145" aria-hidden="true"><path d="M33 35 80 7 127 35V124H33Z" fill="#9e7950" stroke="#654c32" stroke-width="4"/><path d="M24 37 80 0 136 37Z" fill="#4a6960" stroke="#3a514a" stroke-width="3"/><rect x="43" y="41" width="74" height="75" rx="3" fill="#d9c395" stroke="#705a3b" stroke-width="3"/><circle cx="80" cy="73" r="26" fill="#e9dcb0" stroke="#a18047" stroke-width="4"/>${CARILLON_SYMBOLS.map((sym,i)=>carillonSymbol(sym,80+Math.sin(i*Math.PI/2)*15,73-Math.cos(i*Math.PI/2)*15,.35)).join('')}<path d="M80 55v18l12 9" stroke="#4e6153" stroke-width="3" fill="none"/><g class="carillon-bell"><path d="M65 103q0-12 15-12t15 12l5 8H60Z" fill="#c6a463" stroke="#8f6c3e" stroke-width="2"/><circle cx="80" cy="114" r="4" fill="#957545"/></g><path d="M29 123h102v10H29Z" fill="#765839"/>${solved?'<g class="carillon-glow" fill="#eed28b"><circle cx="17" cy="48" r="4"/><circle cx="145" cy="43" r="3"/><circle cx="143" cy="99" r="3"/><circle cx="19" cy="108" r="3"/></g>':''}</svg>`;
}
function carillonCover(){const s=normalizeCarillon(save.carillon);return `<button class="carillon-cover" data-route="carillon"><span>${carillonArt(s.solved)}</span><div><small>AVENTURA DEL PUEBLO · ${s.solved?'RESTAURADO':s.begun?s.seen.length+'/3 INDICIOS':'NUEVO MISTERIO'}</small><strong>El carillón de la plaza</strong><em>${s.solved?'Vuelve a escuchar su melodía.':'Tres pistas, cuatro discos y un mecanismo olvidado.'}</em></div><i>›</i></button>`;}
function carillonClueArt(cl){
 return `<svg viewBox="0 0 120 90" aria-hidden="true" class="carillon-clue-art"><rect x="6" y="6" width="108" height="78" rx="3" fill="#ead6aa" stroke="#93764d" stroke-width="2"/><path d="M15 17h90m-90 55h90" stroke="#b49b69" stroke-width="2"/>${cl.id==='pair'?carillonSymbol('leaf',39,46,1)+carillonSymbol('moon',82,46,1)+'<path d="M55 46h10m-5-5 5 5-5 5" fill="none" stroke="#92764a" stroke-width="2"/>':cl.id==='order'?carillonSymbol('sun',28,46,.9)+carillonSymbol('star',92,46,.9)+'<path d="M47 46h25" stroke="#93784e" stroke-width="2" stroke-dasharray="4 3"/>':carillonSymbol('leaf',28,46,.9)+carillonSymbol('sun',92,46,.9)+'<path d="M47 46h25" stroke="#93784e" stroke-width="2" stroke-dasharray="4 3"/>'}</svg>`;
}
function carillonVillageClue(p){const s=normalizeCarillon(save.carillon);if(!s.begun)return '';const cl=CARILLON_CLUES.find(c=>c.place===p.id);if(!cl)return '';return `<button class="village-object carillon-clue-hotspot ${s.seen.includes(cl.id)?'collected':''}" data-action="carillon-clue" data-id="${cl.id}" style="left:${cl.x}%;top:${cl.y}%" aria-label="Examinar ${esc(cl.name)}"><svg viewBox="0 0 52 44" aria-hidden="true"><rect x="6" y="3" width="40" height="34" fill="#e7d4a0" stroke="#8a6c45" stroke-width="2"/><path d="M13 13h26m-26 7h20m-20 7h24" stroke="#a58a5b" stroke-width="2"/><circle cx="39" cy="31" r="6" fill="#a6644e"/></svg><span>${s.seen.includes(cl.id)?'✓ ':''}Indicio</span></button>`;}
function readCarillon(id){const cl=CARILLON_CLUES.find(c=>c.id===id&&c.place===villagePlace);if(!cl||!normalizeCarillon(save.carillon).begun)return;const fresh=readCarillonClue(save,id,villagePlace);if(fresh){persist();effect('paper');renderVillage();}modalRoot.innerHTML=`<div class="modal-backdrop"><div class="modal carillon-clue-modal" role="dialog" aria-modal="true" aria-label="${esc(cl.name)}"><div class="modal-title-row"><div><div class="eyebrow">INDICIO DEL CARILLÓN</div><h2>${esc(cl.name)}</h2></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div><div class="carillon-clue-display">${carillonClueArt(cl)}</div><p>${esc(cl.text)}</p><p class="small">Guardado en tu cuaderno del mecanismo.</p><button class="btn" data-action="close-modal">Seguir paseando</button><button class="btn secondary" data-action="carillon-return">Volver al mecanismo</button></div></div>`;}
function carillonDial(s,slot){
 const chosen=CARILLON_SYMBOLS.indexOf(s.discs[slot]);
 return `<article class="carillon-dial"><small>DISCO ${slot+1}</small><svg class="carillon-disc" viewBox="0 0 112 112" aria-hidden="true"><circle cx="56" cy="56" r="50" fill="#c1a06a" stroke="#634c32" stroke-width="3"/><circle cx="56" cy="56" r="44" fill="#e8d7a4" stroke="#9f8456" stroke-width="2"/><g transform="rotate(${-chosen*90} 56 56)">${CARILLON_SYMBOLS.map((sym,i)=>carillonSymbol(sym,56+Math.sin(i*Math.PI/2)*29,56-Math.cos(i*Math.PI/2)*29,.78)).join('')}</g><circle cx="56" cy="56" r="11" fill="#a5844e" stroke="#75593b" stroke-width="2"/><path d="M50 4 56 15 62 4Z" fill="#a55e47" stroke="#774431" stroke-width="1.5"/></svg><strong>${CARILLON_NAMES[s.discs[slot]]}</strong><div class="carillon-turns"><button data-action="carillon-turn" data-slot="${slot}" data-delta="-1" aria-label="Girar disco ${slot+1} a la izquierda" ${s.solved?'disabled':''}>‹</button><button data-action="carillon-turn" data-slot="${slot}" data-delta="1" aria-label="Girar disco ${slot+1} a la derecha" ${s.solved?'disabled':''}>›</button></div></article>`;
}
function renderCarillon(){
 const s=normalizeCarillon(save.carillon);
 view.innerHTML=`<section class="carillon-heading"><div>${carillonArt(s.solved)}</div><section><div class="eyebrow">AVENTURA DE BRAMBLEWICK</div><h1>El carillón de la plaza</h1><p>${s.solved?'La melodía vuelve a sonar junto a la fuente. Jasper ha colocado el instrumento reparado.':'Jasper ha encontrado un viejo carillón del pueblo. Sus cuatro discos quedaron desordenados; tres recuerdos de los vecinos explican cómo ajustarlos.'}</p></section></section>${!s.begun?'<button class="btn carillon-start" data-action="carillon-start">Ayudar a Jasper</button><button class="btn ghost" data-route="village">Volver al pueblo</button>':`<section class="carillon-board"><div class="eyebrow">BANCO DEL RELOJERO</div><h2>Los cuatro discos</h2><p>Usa cada símbolo exactamente una vez. Gira los discos con las flechas y lee la figura bajo el indicador rojo, en el orden de los discos 1 a 4.</p><div class="carillon-dials">${s.discs.map((_,i)=>carillonDial(s,i)).join('')}</div>${s.solved?`<div class="carillon-success"><strong>¡El carillón está restaurado!</strong><p>+40 monedas, una sola vez. La plaza tiene ahora su propia pequeña melodía.</p><button class="btn" data-action="carillon-listen">Escuchar el carillón</button><button class="btn secondary" data-route="village">Visitar la plaza</button></div>`:`<div class="btn-row carillon-check"><button class="btn ghost" data-action="carillon-reset">Reiniciar discos</button><button class="btn" data-action="carillon-solve" ${s.seen.length<3?'disabled':''}>Probar mecanismo</button></div><p class="small">${s.seen.length<3?'Encuentra los tres indicios antes de probarlo.':'No se pierde nada si te equivocas. Consulta los indicios que has recogido.'}</p>`}</section><section class="carillon-notes"><div class="section-title"><h2>Indicios del pueblo</h2><p>${s.seen.length}/3</p></div>${CARILLON_CLUES.map(cl=>`<article class="carillon-note"><span>${s.seen.includes(cl.id)?carillonClueArt(cl):'<svg viewBox="0 0 100 80" aria-hidden="true"><rect x="20" y="8" width="60" height="65" fill="#ddc796" stroke="#98794e" stroke-width="2"/><path d="M30 22h40m-40 12h32m-32 12h40" stroke="#b39a69" stroke-width="3"/><circle cx="65" cy="65" r="8" fill="#a3644e"/></svg>'}</span><div><h3>${esc(cl.name)}</h3><p>${s.seen.includes(cl.id)?esc(cl.text):'Búscalo en '+esc(VILLAGE_PLACES.find(p=>p.id===cl.place)?.name||'el pueblo')+'.'}</p><button class="btn secondary" data-action="carillon-visit" data-id="${cl.place}">${s.seen.includes(cl.id)?'Volver al lugar':'Ir al lugar'}</button></div></article>`).join('')}</section><button class="btn ghost" data-route="village">Volver al pueblo</button>`}`;
}

function renderVillage(){
 const state=villageState(save);shownVillagePhase=state.phase;const p=state.places.find(x=>x.id===villagePlace),phaseLabel={morning:'Mañana',afternoon:'Tarde',night:'Noche'}[state.phase];
 if(!p){view.innerHTML=`<section class="village-title"><div class="eyebrow">PASEO LIBRE · ${phaseLabel}</div><h1>Las calles de Bramblewick</h1><p>Toca un edificio para entrar. Las rutinas son las de hoy, no forman parte de tu expediente.</p></section><div class="village-map">${villageMapArt()}${[...state.places,{id:'office',short:'Despacho',people:[]}].map(x=>{const [left,top]=villagePositions[x.id];return `<button class="village-building" style="left:${left}%;top:${top}%" ${x.id==='office'?'data-route="office"':'data-action="village-enter" data-id="'+x.id+'"'} aria-label="Entrar en ${esc(x.name||x.short)}">${villageFacade(x)}<strong>${esc(x.short)}</strong>${x.people.length?`<span class="village-occupants">${x.people.length}</span>`:''}</button>`;}).join('')}${normalizeCarillon(save.carillon).solved?'<button class="plaza-carillon" data-route="carillon" aria-label="Escuchar el carillón restaurado">'+carillonArt(true)+'<span>Carillón</span></button>':''}</div>${carillonCover()}${mosaicCover()}${discoveryCover()}<div class="village-rail-link">${railCover()}</div><div class="section-title"><h2>¿Dónde están los vecinos?</h2><p>${phaseLabel}</p></div><div class="village-routines">${state.people.map(r=>`<button data-action="village-enter" data-id="${r.place}"><span>${portrait(r)}</span><div><strong>${esc(r.name)}</strong><small>${esc(state.places.find(p=>p.id===r.place).short)} · ${esc(r.activity)}</small></div><i>›</i></button>`).join('')}</div>`;return;}
 view.innerHTML=`<button class="btn ghost" data-action="village-back">‹ Volver a las calles</button><section class="village-title"><div class="eyebrow">${phaseLabel} · PASEO LIBRE</div><h1>${esc(p.name)}</h1><p>${esc(p.description)}</p></section><div class="village-scene">${villageInterior(p)}${villageObjectButtons(p)}${carillonVillageClue(p)}${p.id==='archive'&&normalizeMosaic(save.mosaic).solved?'<button class="village-object mosaic-wall" data-route="mosaic" aria-label="Ver mural restaurado">'+mosaicPicture()+'<span>Mural</span></button>':''}${p.id==='clock'?'<button class="village-object village-carillon" style="left:86%;top:40%" data-route="carillon" aria-label="Ver carillón">'+carillonArt(normalizeCarillon(save.carillon).solved)+'<span>Carillón</span></button>':''}${p.people.map(r=>`<button class="village-person" style="left:${r.x}%" data-action="resident-visit" data-id="${esc(r.key)}" aria-label="Hablar con ${esc(r.name)}">${villageSprite(r)}<strong>${esc(r.name.split(' ')[0])}</strong></button>`).join('')}</div>${p.restored?`<aside class="village-restored"><span>✓</span><p>${esc(p.changed)}</p></aside>`:''}${p.railRestored?'<aside class="village-restored rail-restored"><span>✓</span><p>'+(p.id==='archive'?'El plano histórico está en su nuevo marco.':'El programa de la reapertura ya está expuesto.')+'</p></aside>':''}<div class="section-title"><h2>En este momento</h2><p>${p.people.length} vecino${p.people.length===1?'':'s'}</p></div>${p.people.length?`<div class="village-routines">${p.people.map(r=>`<button data-action="resident-visit" data-id="${esc(r.key)}"><span>${portrait(r)}</span><div><strong>${esc(r.name)}</strong><small>${esc(r.activity)}</small></div><i>›</i></button>`).join('')}</div>`:'<p class="village-empty">El local está tranquilo. Puedes visitar a sus habitantes en el paseo o consultar sus encargos sin esperar.</p>'}<button class="commission-cover" data-action="village-errand" data-id="${p.errand}"><span class="commission-cover-art">${errandArt(ERRANDS.find(e=>e.id===p.errand))}</span><span><small>ENCARGO DEL PUEBLO</small><strong>${esc(ERRANDS.find(e=>e.id===p.errand).title)}</strong><em>${p.restored?'Resuelto · vuelve a consultarlo':'Continuar la investigación'}</em></span><i>›</i></button>`;
}

function renderHome() {
  const today=dateKeyLocal();
  const dailyDone=!!save.dailySolved[today];
  const daily=generateCase(dailySeed(today),'standard',{isDaily:true,dateKey:today});
  const lv=levelFromReputation(save.reputation);
  const continueBtn=save.activeCase && !save.activeCase.solved ? `<button class="btn secondary" data-route="case">Continuar caso actual</button>` : '';
  view.innerHTML=`
    <section class="hero">
      ${townArt()}
      <div class="hero-copy">
      <div class="eyebrow">Agencia de investigación • Bramblewick</div>
      <h1>Un pequeño misterio nunca viene solo.</h1>
      <p>Misterios de deducción tranquilos, sin rachas obligatorias. Puedes resolver uno en diez minutos o quedarte con un expediente largo; nada se pierde si dejas de jugar unos días.</p>
      <div class="btn-row">${continueBtn}<button class="btn secondary" data-action="start-daily" data-date="${today}">${dailyDone?'Repetir caso de hoy':'Resolver caso de hoy'}</button><button class="btn secondary" data-action="help">Cómo jugar</button></div>
      </div>
    </section>

    ${villageCover()}
    ${storyCover()}
    ${railCover()}
    ${errandCover()}
    <div class="neighborhood-home">${residentGuestCard()}<button class="btn ghost" data-route="residents">Abrir cuaderno del pueblo · ${residentRoster(save).length} caras</button></div>
    <div class="section-title"><h2>☕ Caso diario</h2><p>Se queda en tu archivo</p></div>
    <section class="grid">
      <article class="card feature half">
        <div class="eyebrow">${esc(dateLabel(today))}</div>
        <h3>${esc(daily.title)}</h3>
        <p>${esc(daily.intro)}</p>
        <div class="meta-row"><span class="tag">${esc(daily.kind)}</span><span class="tag">5 sospechosos</span><span class="tag">≈ 10–20 min</span>${dailyDone?'<span class="tag">✓ Resuelto</span>':''}</div>
        <button class="btn" data-action="start-daily" data-date="${today}">${dailyDone?'Jugar de nuevo':'Abrir expediente'}</button>
      </article>
      <article class="card half">
        <h3>🗂️ Tus casos diarios no caducan</h3>
        <p>Puedes volver a cualquier fecha anterior y resolver ese expediente cuando te apetezca. No hay fuego, racha ni penalización por saltarte un día.</p>
        <div class="meta-row"><span class="tag">${Object.keys(save.dailySolved).length} casos diarios resueltos</span><span class="tag">Archivo por fecha</span></div>
        <button class="btn secondary" data-route="archive">Abrir archivo</button>
      </article>
    </section>

    <div class="section-title"><h2>🔎 Casos libres</h2><p>Un expediente nuevo cada vez</p></div>
    <section class="grid">
      ${modeCard('quick','⚡','Caso rápido','4 sospechosos · 6 pruebas','5–10 min','Para una deducción corta entre cosas.')}
      ${modeCard('standard','🫖','Caso normal','5 sospechosos · 7 pruebas','10–20 min','El equilibrio principal del juego.')}
      ${modeCard('long','🌧️','Expediente largo','7 sospechosos · 9 pruebas','20–35 min','Más recorrido, más cruces y más sospechosos.')}
    </section>

    <div class="section-title"><h2>🏅 Tu agencia</h2><p>Progreso sin obligaciones</p></div>
    <section class="grid">
      <article class="card half level-card"><div class="level-badge">${lv.level}</div><div style="flex:1"><h3>Nivel de reputación</h3><p>${save.reputation} puntos de reputación</p><div class="bar"><span style="width:${Math.max(0,Math.min(100,lv.progress*100))}%"></span></div></div></article>
      <article class="card half"><h3>📌 Expedientes cerrados</h3><p><strong style="font-size:30px;color:var(--ink)">${save.solved}</strong> casos resueltos · ${save.perfect} resueltos sin ningún intento fallido.</p><div class="btn-row"><button class="btn ghost" data-route="stats">Ver progreso</button></div></article>
    </section>
  `;
}
function modeCard(mode,icon,title,meta,time,desc){return `<article class="card third mode-card"><div><div class="mode-icon">${icon}</div><h3>${title}</h3><p>${desc}</p><div class="meta-row"><span class="tag">${meta}</span><span class="tag">${time}</span></div></div><button class="btn" data-action="start-endless" data-mode="${mode}">Nuevo caso</button></article>`;}

function renderCase() {
  const ac=activeCase();
  if (!ac) {
    view.innerHTML=`<div class="empty"><div class="emoji">🗃️</div><h2>No tienes un caso abierto</h2><p>Empieza un caso diario o genera un expediente libre.</p><div class="btn-row" style="justify-content:center"><button class="btn" data-route="home">Buscar un caso</button></div></div>`;
    return;
  }
  const c=ac.caseData;
  const resultBlock=ac.solved ? renderResult(ac) : '';
  view.innerHTML=`
    <section class="case-header">
      <div class="file-tab">AGENCIA BRAMBLEWICK <span>${ac.solved?'CERRADO':'ABIERTO'}</span></div>
      <div class="eyebrow">${c.storyId?`Historia · capítulo ${c.storyNumber}`:c.isDaily?`Caso diario · ${esc(dateLabel(c.dateKey))}`:`Caso ${modeLabel(c.mode)}`} · ${esc(c.kind)}</div>
      <h1>${esc(c.title)}</h1>
      <p>${esc(c.intro)} ${esc(c.stakes)}</p>${c.storyId?'<div class="story-brief"><span>'+portrait(c.suspects.find(s=>s.name===(c.briefingPerson||'Mabel Kettle'))||c.suspects[0])+'</span><blockquote>'+esc(c.briefing)+'</blockquote></div>':''}
      <div class="case-summary">
        <div class="fact"><small>Lugar del incidente</small><strong>${esc(c.scene)}</strong></div>
        <div class="fact"><small>Momento clave</small><strong>${esc(c.crimeTime)}</strong></div>
        <div class="fact"><small>Elemento afectado</small><strong>${esc(c.object)}</strong></div>
        <div class="fact"><small>Duración aproximada</small><strong>${c.mode==='quick'?'5–10 min':c.mode==='long'?'20–35 min':'10–20 min'}</strong></div>
      </div>
      ${!ac.solved?`<div class="case-goal"><strong>Tu objetivo</strong><span>Identifica <b>quién</b> fue, <b>cómo</b> lo hizo y <b>por qué</b>. Ninguna pista aislada debería bastar: cruza varias.</span></div>`:''}
    </section>
    <div class="progress-strip">
      <div class="progress-stat"><strong>${ac.revealed.length}/${c.clues.length}</strong><div class="progress-meter"><i style="width:${100*ac.revealed.length/c.clues.length}%"></i></div><small>Pruebas examinadas</small></div>
      <div class="progress-stat"><strong>${ac.interviewed.length}/${c.suspects.length}</strong><div class="progress-meter"><i style="width:${100*ac.interviewed.length/c.suspects.length}%"></i></div><small>Personas entrevistadas</small></div>
      <div class="progress-stat"><strong>${'●'.repeat(ac.focus)}${'○'.repeat(Math.max(0,c.focusMax-ac.focus))}</strong><small>Margen de error</small></div>
    </div>
    ${resultBlock}
    <div class="section-title"><h2>Investigación</h2><p>Compara hechos, marca personas y reconstruye el caso cuando estés listo</p></div>
    <div class="case-tabs">
      <button data-case-tab="map" class="${caseTab==='map'?'active':''}">Mapa</button>
      <button data-case-tab="suspects" class="${caseTab==='suspects'?'active':''}">Personas</button>
      <button data-case-tab="evidence" class="${caseTab==='evidence'?'active':''}">Pruebas ${ac.revealed.length}/${c.clues.length}</button>
      <button data-case-tab="timeline" class="${caseTab==='timeline'?'active':''}">Cronología</button>
      <button data-case-tab="notes" class="${(caseTab==='notes'||caseTab==='compare')?'active':''}">Tablero</button>
    </div>
    <section id="case-panel">${renderCasePanel(ac)}</section>
    ${!ac.solved?renderResolveCTA():''}
  `;
}

function motiveLabel(n){return n===1?'débil':n===2?'moderado':'fuerte';}
function motiveExplanation(n){return n===1?'El asunto apenas le afectaba personalmente.':n===2?'Tenía algo que ganar o evitar, aunque no era decisivo.':'Se jugaba una consecuencia importante: dinero, reputación, puesto o una decisión relevante.';}
function markLabel(m){return m==='clear'?'✓ Descartada':m==='suspect'?'! Vigilar':'○ Sin clasificar';}
function renderSuspects(ac) {
  const c=ac.caseData;
  return `${compareCover()}<div class="suspect-grid">${c.suspects.map((s,i)=>{
    const interviewed=ac.interviewed.includes(s.id); const mark=ac.marks[s.id]||'';
    return `<article class="suspect-card ${mark?`mark-${mark}`:''}">
      <div class="suspect-head"><div class="suspect-name"><div class="suspect-avatar">${portrait(s)}</div><div><h3>${esc(s.name)}</h3><small>${esc(s.role)} · ${esc(s.personality)}</small></div></div><button class="btn ghost mark-btn" data-action="cycle-mark" data-id="${s.id}" title="Toca para alternar entre vigilar, descartar y sin clasificar">${markLabel(mark)}</button></div>
      <div class="suspect-facts"><div><small>Objeto que llevaba</small><span>${esc(s.item)}</span></div><div><small>Llave o credencial disponible</small><span>${esc(s.access)}</span></div><div><small>Rastro asociado</small><span>${esc(s.trace)}</span></div><div><small>Entrevista</small><span>${interviewed?'Hecha':'Pendiente'}</span></div></div>
      ${interviewed?`<div class="statement"><strong>Vínculo con el asunto:</strong> ${esc(s.relation)}.<br><strong>Interés aparente:</strong> ${motiveLabel(s.motiveStrength)} — ${esc(motiveExplanation(s.motiveStrength))}<br><strong>Declaración:</strong> ${esc(c.statements.find(x=>x.suspectId===s.id)?.text||'')}</div>`:`<div class="btn-row"><button class="btn secondary" data-action="interview" data-id="${s.id}">Entrevistar y ver su contexto</button></div>`}
    </article>`;
  }).join('')}</div>`;
}
function clueIllustration(cl){
  const k=cl.predicateKey||'',category=k.startsWith('route-')||k==='scene'?'location':k==='access'?'key':k==='trace'?'sample':k==='item-kind'||k.startsWith('fallback')?'object':cl.theoryType==='motive'||k==='motive'?'letter':cl.theoryType==='method'?'technical':'document';
  const emph=[...cl.text.matchAll(/\*\*(.*?)\*\*/g)].map(m=>m[1]);
  const time=emph.find(x=>/^\d\d:\d\d$/.test(x));
  const location=category==='location'?emph.find(x=>x!==time):null;
  if(location)return `<div class="clue-location-art">${placeArt(location,true)}<span>${esc(time||'')}</span></div>`;
  const shapes={
    key:`<path d="M22 52a17 17 0 1 1 28 13l34 25-8 10-8-5-5 6-7-6 4-6-20-17a17 17 0 0 1-18-20Z" fill="#c4a05e" stroke="#725b3e" stroke-width="3"/><circle cx="35" cy="51" r="6" fill="#f6e9c7" stroke="#7d673e" stroke-width="2"/><rect x="68" y="19" width="43" height="31" rx="3" fill="#b4c4ad" stroke="#627965" stroke-width="2"/><path d="M74 28h31m-31 7h24m-31 7h21" stroke="#718675" stroke-width="2"/>`,
    sample:`<ellipse cx="66" cy="67" rx="49" ry="30" fill="#d7d2ae" stroke="#77897a" stroke-width="3"/><ellipse cx="66" cy="65" rx="41" ry="24" fill="#f7edc8" stroke="#a6a889" stroke-width="2"/><g fill="#967950" opacity=".85">${Array.from({length:19},(_,i)=>`<circle cx="${40+(i*19)%55}" cy="${52+(i*13)%24}" r="${1.1+(i%4)*.65}"/>`).join('')}</g><path d="M18 17h24v12H18zM23 30v25q7 12 14 0V30" fill="#a6b8ad" stroke="#718a7c" stroke-width="2"/>`,
    object:`<path d="M19 29L82 14 112 42 100 101 34 105Z" fill="#e4c995" stroke="#a2875d" stroke-width="2"/><path d="M19 29l38 21 55-8M57 50l-23 55M55 49l45 52" fill="none" stroke="#ac9163" stroke-width="2"/><rect x="81" y="64" width="24" height="19" transform="rotate(-10 93 74)" fill="#fff2cf" stroke="#bca475" stroke-width="1.5"/><path d="M83 68l17-3m-16 8 15-3" stroke="#b39a70" stroke-width="2"/>`,
    letter:`<rect x="29" y="15" width="70" height="86" transform="rotate(-6 64 58)" fill="#fbf1d4" stroke="#b4a078" stroke-width="2"/><path d="M39 31h45m-43 10h39m-40 9h50m-49 10h29m-31 10h43" stroke="#ac9974" stroke-width="2"/><path d="M10 64L65 49 117 65V103H10Z" fill="#d3b57b" stroke="#9a7c4e" stroke-width="2"/><path d="M10 65l55 23 52-23" stroke="#ad8e58" stroke-width="2" fill="none"/><circle cx="65" cy="86" r="10" fill="#a4614e" stroke="#7d4f3d" stroke-width="2"/>`,
    technical:`<rect x="19" y="18" width="88" height="88" fill="#f9efce" stroke="#b29d70" stroke-width="2"/><path d="M29 30H96M29 86h67m-67 10h53M29 40v37h67" stroke="#b49f77" stroke-width="2"/><path d="M33 72 47 52 62 66 76 43 94 53" stroke="#748f80" fill="none" stroke-width="3"/><circle cx="86" cy="57" r="20" fill="#a2bcb450" stroke="#587c6e" stroke-width="4"/><path d="m101 73 20 24" stroke="#6e5e44" stroke-width="8" stroke-linecap="round"/>`,
    document:`<rect x="22" y="17" width="88" height="90" fill="#f9efce" stroke="#b29d70" stroke-width="2"/><rect x="39" y="11" width="54" height="15" rx="3" fill="#a08d66"/><path d="M33 37h64M33 48h64M33 59h56M33 70h64M33 81h41" stroke="#ac9870" stroke-width="2"/><path d="M78 90l7 7 15-15" stroke="#5d806b" fill="none" stroke-width="4" stroke-linecap="round"/>`
  };
  return `<svg class="clue-artwork" viewBox="0 0 130 120" aria-hidden="true"><rect x="3" y="3" width="124" height="114" rx="3" fill="#e8d9b5" stroke="#c7b18a"/>${shapes[category]}</svg>`;
}
function inspectClue(id){
  const ac=activeCase();if(!ac||!ac.revealed.includes(id))return;
  const c=ac.caseData,cl=c.clues.find(x=>x.id===id);if(!cl)return;
  const i=c.clues.indexOf(cl);
  modalRoot.innerHTML=`<div class="modal-backdrop"><div class="modal inspect-modal" role="dialog" aria-modal="true" aria-label="Prueba ${i+1}"><div class="modal-title-row"><div><div class="eyebrow">MESA DE EXAMEN · PRUEBA ${i+1}</div><h2>${esc(cl.label)}</h2></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div>${inspectionVisual(cl)}<p class="inspection-fact">${fmt(cl.text)}</p><div class="clue-origin">Fuente: ${esc(cl.source)}</div><p class="small">La ilustración recrea el tipo de indicio; los hechos válidos son los del informe.</p><button class="btn" data-action="board-open">Comparar en el tablero</button><button class="btn secondary" data-action="compare-open" data-id="${esc(cl.id)}">Cotejar con dos personas</button><button class="btn ghost" data-action="close-modal">Cerrar prueba</button></div></div>`;
}
let boardPerson='';
const stanceLabels={fits:'Encaja',conflicts:'Contradice',unsure:'Por comprobar'};
function renderBoard(ac){
  const c=ac.caseData,b=normalizeBoard(ac);
  const person=c.suspects.find(s=>s.id===boardPerson)||c.suspects[0];if(!person)return '';
  boardPerson=person.id;
  const clues=c.clues.filter(cl=>ac.revealed.includes(cl.id));
  const links=b.links.filter(l=>l.person===person.id);
  const note=b.notes.find(n=>n.person===person.id)?.text||'';
  return `<section class="detective-board"><div class="board-title"><div class="eyebrow">TABLERO DEL DETECTIVE</div><h3>Une las piezas</h3><p>Elige una persona y marca cómo encaja cada prueba. Los hilos son tu hipótesis, no una corrección automática.</p></div><div class="board-people" aria-label="Personas del expediente">${c.suspects.map(s=>`<button data-action="board-person" data-id="${esc(s.id)}" aria-pressed="${s.id===person.id}" class="${s.id===person.id?'active':''}"><span>${portrait(s)}</span><strong>${esc(s.name.split(' ')[0])}</strong><small>${b.links.filter(l=>l.person===s.id).length} hilos</small></button>`).join('')}</div><div class="board-subject"><div class="board-subject-photo">${portrait(person)}</div><div><h3>${esc(person.name)}</h3><small>${esc(person.role)} · ${esc(markLabel(ac.marks[person.id]||''))}</small><div class="board-facts"><span>Objeto: ${esc(person.item)}</span><span>Acceso: ${esc(person.access)}</span><span>Rastro: ${esc(person.trace)}</span>${ac.interviewed.includes(person.id)?`<span>Interés: ${motiveLabel(person.motiveStrength)}</span>`:''}</div></div></div>
  <div class="thread-anchor"><span>${links.length} enlaces propios</span></div>
  <div class="board-evidence">${clues.length?clues.map(cl=>{const i=c.clues.indexOf(cl),link=links.find(l=>l.clue===cl.id),stance=link?.stance||'';return `<article class="board-slip ${stance?'linked '+stance:''}"><span class="board-pin" aria-hidden="true"></span><div class="board-slip-head"><div class="board-slip-art">${clueIllustration(cl)}</div><div><small>PRUEBA ${i+1}</small><h4>${esc(cl.label)}</h4><p>${fmt(cl.text)}</p></div></div><div class="stance-row" aria-label="Tu opinión sobre esta prueba">${Object.entries(stanceLabels).map(([value,label])=>`<button class="stance-button ${value} ${stance===value?'selected':''}" data-action="board-link" data-id="${esc(cl.id)}" data-person="${esc(person.id)}" data-stance="${stance===value?'':value}" aria-pressed="${stance===value}" ${ac.solved?'disabled':''}>${label}</button>`).join('')}</div></article>`;}).join(''):'<div class="board-empty"><h4>Aún no hay pruebas en tu tablero</h4><p>Examina una prueba para poder conectar sus hechos con una persona.</p><button class="btn" data-case-tab="evidence">Abrir la mesa de pruebas</button></div>'}</div>
  <div class="board-notepad"><label for="board-note">Mis notas sobre ${esc(person.name.split(' ')[0])}</label><textarea id="board-note" data-person="${esc(person.id)}" maxlength="600" rows="4" placeholder="¿Qué encaja? ¿Qué no? Escribe tu hipótesis…" ${ac.solved?'readonly':''}>${esc(note)}</textarea><small>Se guarda automáticamente. No afecta a la puntuación.</small></div><button class="btn secondary" data-action="cycle-mark" data-id="${esc(person.id)}">Cambiar clasificación · ${esc(markLabel(ac.marks[person.id]||''))}</button></section>`;
}
function refreshBoard(){const panel=$('#case-panel');if(panel&&activeCase())panel.innerHTML=renderCasePanel(activeCase());else renderCase();}

function renderEvidence(ac) {
  const c=ac.caseData;
  return `<div class="evidence-desk"><div class="desk-heading"><div class="eyebrow">MESA DE PRUEBAS</div><h3>Examina los indicios</h3><p>Abre los sobres directamente o examina los detalles con tu lupa. Los informes contienen los hechos que debes contrastar.</p></div><div class="desk-grid">${c.clues.map((cl,i)=>ac.revealed.includes(cl.id)?`<article class="clue desk-clue"><button class="desk-art-button" aria-label="Inspeccionar prueba ${i+1}" data-action="inspect-clue" data-id="${esc(cl.id)}">${clueIllustration(cl)}</button><div class="source">Prueba ${i+1} · ${esc(cl.label)}</div><p class="desk-preview">${[...cl.text.matchAll(/\*\*(.*?)\*\*/g)].map(m=>esc(m[1])).join(" · ")||"Informe disponible"}</p><button class="btn secondary" data-action="inspect-clue" data-id="${esc(cl.id)}">Inspeccionar</button></article>`:`<article class="clue hidden desk-clue"><button ${ac.solved?'disabled':''} class="desk-envelope" data-action="reveal-clue" data-id="${esc(cl.id)}" aria-label="Examinar prueba ${i+1}">${evidenceArt(false)}<span class="source">Sobre ${i+1} · Sin examinar</span><span class="envelope-open">Abrir sobre</span></button>${!ac.solved?'<button class="btn secondary lens-launch" data-action="observation-open" data-id="'+esc(cl.id)+'">'+lensIcon()+' Examinar con lupa</button>':''}</article>`).join('')}</div><button class="btn desk-board-link" data-case-tab="notes">Abrir tablero del detective</button></div>`;
}
function placeArt(name,active=false){
  const n=[...name].reduce((h,ch)=>Math.imul(h,33)+ch.charCodeAt(0)>>>0,5381);
  const wall=['#dcc3a0','#b3bbaa','#c6a58c','#d0b89c'][n%4],roof=['#8b6050','#586d69','#82757c','#7c765c'][(n>>>3)%4];
  const green=/jard[ií]n|invernadero/i.test(name),water=/puente|lago/i.test(name);
  const park=/parque/i.test(name),square=/plaza/i.test(name),station=/estaci[oó]n/i.test(name);
  const shop=/caf[eé]|panader[ií]a|t[eé]|tienda|mercado/i.test(name);
  const civic=/ayuntamiento|museo|biblioteca|archivo|teatro/i.test(name);
  const structure=park?`<path d="M10 77Q45 51 120 68L120 78Q58 64 22 83Z" fill="#d5c19a"/><g fill="#6e8c69" stroke="#506e59" stroke-width="2"><path d="M30 68V29M15 49q-13-13 2-24-3-15 13-17 19-3 20 16 14 8 7 20-7 11-27 2z"/><path d="M96 64V37M81 48q-12-12 0-19 2-15 17-17 15 1 18 19 14 5 5 14-9 8-23 2z"/></g><path d="M45 62h40v4H45zM50 67v8m29-8v8m-34-15v-9h40v9" stroke="#7c654e" fill="#b69570" stroke-width="3"/>`:square?`<path d="M12 72h106v8H12z" fill="#b8b29a"/><rect x="51" y="28" width="28" height="44" fill="#c8b59a" stroke="#736c5b" stroke-width="2"/><path d="M45 30 65 9 85 30Z" fill="#706b60"/><circle cx="65" cy="41" r="9" fill="#f6e7ba" stroke="#6d6653" stroke-width="2"/><path d="M65 35v6l5 3" stroke="#6d6653" stroke-width="2" fill="none"/><rect x="60" y="57" width="10" height="15" fill="#756451"/><path d="M27 61v11m-10-12h20m67 1v11m-10-12h20" stroke="#6f6f57" stroke-width="3"/>`:station?`<path d="M1 75h128M1 83h128M12 70v18m20-18v18m20-18v18m20-18v18m20-18v18m20-18v18" stroke="#847561" stroke-width="2"/><rect x="25" y="34" width="80" height="33" fill="#c5a88b" stroke="#776453" stroke-width="2"/><path d="M17 36 65 13 113 36Z" fill="#876458"/><rect x="56" y="44" width="18" height="23" fill="#735b49"/><rect x="34" y="42" width="15" height="14" fill="#f2d397"/><rect x="81" y="42" width="15" height="14" fill="#f2d397"/><path d="M12 51h9v18m-9-18V36" stroke="#736853" stroke-width="3"/>`:green?`<g stroke="#4e6c59" stroke-width="2" fill="#91aa83"><path d="M30 62V31L65 10 100 31V62Z" fill="#bbd1b4"/><path d="M30 31h70M48 21v41M65 12v50M82 21v41"/><path d="M22 58q-16-5-12-17 18-5 21 10M103 59q14-23 23-10 3 10-13 14" fill="#637f60"/><path d="M37 55q12-22 18 0m26 1q9-22 15 1" stroke="#8f765a" fill="none"/></g>`:water?`<path d="M0 65Q30 35 63 55T130 42V90H0Z" fill="#7fa7a2"/><path d="M0 69q30-16 59-5t71-5M0 82q37-12 74-4t56-8" stroke="#b9ccbf" fill="none"/><path d="M20 61Q65 10 110 61L110 69Q65 34 20 69Z" fill="#b8a98b" stroke="#6b7262" stroke-width="2"/><path d="M24 59v-11M43 44V32M65 38V26M86 45V32M105 58V46M24 49Q65 4 105 47" fill="none" stroke="#6e7567" stroke-width="3"/>`:`<g stroke="#5c5547" stroke-width="1.5"><rect x="25" y="32" width="80" height="43" fill="${wall}"/><path d="M16 34L65 10 114 34Z" fill="${roof}"/><path d="M40 23v-9h10v4" fill="#927d70"/><rect x="56" y="48" width="18" height="27" rx="1" fill="#665549"/><g fill="#e7d69e"><rect x="34" y="41" width="15" height="18"/><rect x="81" y="41" width="15" height="18"/></g><path d="M41 41v18m47-18v18" stroke="#897761"/>${shop?'<path d="M23 39H107L113 47H17Z" fill="#ad6a59"/><path d="M30 39l-6 8M45 39l-4 8M60 39l-2 8M75 39l2 8M90 39l4 8M103 39l6 8" stroke="#f7e3c2" stroke-width="5"/>':''}${civic?'<path d="M22 33h86M29 36v39m18-39v39m36-39v39m18-39v39" stroke="#e5d8b8" stroke-width="5"/><circle cx="65" cy="23" r="5" fill="#e8d8a1"/>':''}</g>`;
  return `<svg class="place-art" viewBox="0 0 130 90" aria-hidden="true"><rect width="130" height="90" fill="${active?'#e8d3a5':'#dbe1c9'}"/><path d="M0 56Q40 29 90 55L130 43V90H0Z" fill="#a8b59a"/><path d="M0 84Q46 69 87 79L130 70V90H0Z" fill="#c5b58d"/>${structure}<path d="M3 75V49M0 61q-7-15 7-19 8 0 9 13-3 9-13 6" fill="#648266" stroke="#60765e"/><path d="M121 77V54M116 65q-9-17 5-23 13 4 10 16-1 10-15 7" fill="#648266" stroke="#60765e"/></svg>`;
}
let mapTime='',mapPlace='';
function mapState(c){
  const time=c.times.includes(mapTime)?mapTime:c.crimeTime;
  const occupancy=new Map();
  for(const s of c.suspects){
    const location=s.route[time];
    if(!occupancy.has(location))occupancy.set(location,[]);
    occupancy.get(location).push(s);
  }
  if(!occupancy.has(c.scene))occupancy.set(c.scene,[]);
  const places=[c.scene,...[...occupancy.keys()].filter(x=>x!==c.scene).sort((a,b)=>a.localeCompare(b,'es'))];
  const selected=places.includes(mapPlace)?mapPlace:c.scene;
  return {time,occupancy,places,selected};
}
function renderMap(ac){
  const c=ac.caseData, {time,occupancy,places,selected}=mapState(c);
  const visitors=occupancy.get(selected);
  return `<section class="map-book"><div class="map-heading"><div><small>BRAMBLEWICK · PLANO DE INVESTIGACIÓN</small><h3>Recorre el pueblo</h3></div><span class="map-compass" aria-hidden="true">N ↑</span></div><p>Elige una hora y visita un edificio para consultar quién estaba allí. El plano es esquemático: no indica distancias.</p>
  <div class="map-hours" aria-label="Hora del registro">${c.times.map(t=>`<button class="${t===time?'active':''}" data-action="map-time" data-id="${esc(t)}" aria-pressed="${t===time}">${esc(t)}${t===c.crimeTime?'<small>Incidente</small>':'<small>Registro</small>'}</button>`).join('')}</div>
  <div class="town-map"><div class="map-lane" aria-hidden="true"></div>${places.map((loc,i)=>`<button class="map-building ${loc===selected?'selected':''}" aria-pressed="${loc===selected}" data-action="map-place" data-id="${esc(loc)}">${placeArt(loc,loc===selected)}<span class="place-label">${esc(loc)}</span><small>${loc===c.scene?'Escena · ':''}${occupancy.get(loc).length} ${occupancy.get(loc).length===1?'persona':'personas'}</small></button>`).join('')}</div>
  <section class="location-dossier" aria-label="Lugar seleccionado"><div class="location-heading"><div>${placeArt(selected,true)}</div><div><small>${esc(time)} · REGISTRO VERIFICADO</small><h3>${esc(selected)}</h3>${selected===c.scene?'<span class="scene-stamp">Lugar del incidente</span>':''}</div></div>
  ${visitors.length?visitors.map(s=>`<div class="map-visitor"><span class="map-portrait">${portrait(s)}</span><div><strong>${esc(s.name)}</strong><small>${esc(s.role)} · ${ac.interviewed.includes(s.id)?'Entrevista hecha':'Sin entrevistar'}</small></div><button class="btn secondary" data-action="map-interview" data-id="${esc(s.id)}">${ac.solved||ac.interviewed.includes(s.id)?'Ficha':'Hablar'}</button></div>`).join(''):'<p>Ninguna de las personas investigadas figura aquí a esta hora.</p>'}
  ${selected===c.scene?`<button class="btn map-evidence" data-case-tab="evidence">Abrir carpeta de pruebas · ${ac.revealed.length}/${c.clues.length}</button>`:''}</section></section>`;
}
function mapInterview(id){
  const ac=activeCase();if(!ac)return;
  const s=ac.caseData.suspects.find(x=>x.id===id);if(!s)return;
  if(!ac.solved&&!ac.interviewed.includes(id)){ac.interviewed.push(id);persist();renderCase();}
  const interviewed=ac.interviewed.includes(id);
  modalRoot.innerHTML=`<div class="modal-backdrop"><div class="modal interview-modal" role="dialog" aria-modal="true" aria-label="Ficha de ${esc(s.name)}"><div class="modal-title-row"><span class="interview-avatar">${portrait(s)}</span><div><div class="eyebrow">Conversación</div><h2>${esc(s.name)}</h2><small>${esc(s.role)}</small></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div><div class="suspect-facts"><div><small>Objeto</small><span>${esc(s.item)}</span></div><div><small>Acceso</small><span>${esc(s.access)}</span></div><div><small>Rastro</small><span>${esc(s.trace)}</span></div><div><small>Interés</small><span>${interviewed?motiveLabel(s.motiveStrength):'No entrevistado'}</span></div></div>${interviewed?`<blockquote class="dialogue">${esc(ac.caseData.statements.find(x=>x.suspectId===id)?.text||'')}</blockquote><p><b>Vínculo:</b> ${esc(s.relation)}.</p><p>${esc(motiveExplanation(s.motiveStrength))}</p>`:''}<button class="btn" data-action="close-modal">Volver al mapa</button></div></div>`;
}

function renderTimeline(ac) {
  const c=ac.caseData;
  return `<div class="card" style="overflow:auto"><h3>Movimientos verificados</h3><p style="margin-bottom:12px">Estos lugares están confirmados por registros, recibos o testigos independientes. Busca coincidencias con las pruebas: estar en un lugar concreto por sí solo no basta.</p><table class="timeline"><thead><tr><th>Persona</th>${c.times.map(t=>`<th>${esc(t)}</th>`).join('')}</tr></thead><tbody>${c.suspects.map(s=>`<tr><td>${esc(s.name.split(' ')[0])}</td>${c.times.map(t=>`<td>${esc(s.route[t])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function compareCover(){return `<button class="compare-cover" data-case-tab="compare"><span class="compare-cover-art"><svg viewBox="0 0 96 65" aria-hidden="true"><rect x="4" y="7" width="36" height="49" transform="rotate(-8 22 31)" fill="#f3e5bf" stroke="#a98d5c"/><circle cx="23" cy="21" r="7" fill="#a78b6c"/><path d="M12 38q3-11 11-11t11 11" fill="#688876"/><path d="M12 43h21m-21 6h18" stroke="#aa8d63"/><rect x="49" y="7" width="36" height="49" transform="rotate(8 67 31)" fill="#f3e5bf" stroke="#a98d5c"/><circle cx="67" cy="21" r="7" fill="#d0a47b"/><path d="M56 38q3-11 11-11t11 11" fill="#a77c63"/><path d="M56 43h21m-21 6h18M29 36 61 39" stroke="#a55f4c" stroke-width="2"/><circle cx="41" cy="40" r="4" fill="#b9955d"/><circle cx="47" cy="36" r="12" fill="#aec8ba66" stroke="#54796b" stroke-width="3"/><path d="m55 45 12 13" stroke="#6b573c" stroke-width="5" stroke-linecap="round"/></svg></span><span><small>MESA DE COTEJO</small><strong>Comparar dos fichas</strong><em>Indicios, declaraciones y horarios juntos.</em></span><i aria-hidden="true">›</i></button>`;}
function renderComparison(ac){
 const model=comparisonView(ac);if(!model||model.people.length!==2)return '';
 const {people,roster,times,crimeTime,clues,selection,solved}=model,cl=clues.find(q=>q.id===selection.clue);
 const opts=(slot)=>roster.map(p=>`<option value="${esc(p.id)}" ${p.id===selection.people[slot]?'selected':''}>${esc(p.name)}</option>`).join('');
 const compareFact=(label,get)=>`<div class="compare-fact-name">${label}</div><div class="compare-two">${people.map(p=>`<div class="compare-fact">${get(p)}</div>`).join('')}</div>`;
 const stance=(p)=>{const current=p.links.find(l=>l.clue===cl?.id)?.stance||'';return `<div class="compare-stance" aria-label="Mi hipótesis sobre ${esc(p.name)}">${Object.entries(stanceLabels).map(([v,label])=>`<button class="stance-button ${v} ${current===v?'selected':''}" data-action="board-link" data-person="${esc(p.id)}" data-id="${esc(cl.id)}" data-stance="${current===v?'':v}" aria-pressed="${current===v}" ${solved?'disabled':''}>${label}</button>`).join('')}</div>`;};
 return `<section class="compare-desk"><div class="compare-heading"><div class="eyebrow">MESA DE COTEJO · INVESTIGACIÓN</div><h3>Dos fichas, una misma prueba</h3><p>Elige dos personas y un indicio abierto. Los hechos son los mismos del expediente; sólo tú decides qué encaja.</p><button class="btn ghost" data-case-tab="notes">‹ Volver al tablero</button></div><div class="compare-two compare-selects">${people.map((p,i)=>`<label class="compare-picker">Ficha ${i+1}<select data-compare-slot="${i}" aria-label="Elegir persona ${i+1}">${opts(i)}</select></label>`).join('')}</div><div class="compare-two compare-people">${people.map(p=>`<article class="compare-person"><span class="compare-person-photo">${portrait(p)}</span><strong>${esc(p.name)}</strong><small>${esc(p.role)}</small><button class="btn ghost" data-action="cycle-mark" data-id="${esc(p.id)}" ${solved?'disabled':''}>${esc(markLabel(p.mark))}</button></article>`).join('')}</div><section class="compare-evidence"><div class="eyebrow">INDICIO EN LA MESA · ${clues.length} ABIERTO${clues.length===1?'':'S'}</div>${clues.length?`<div class="compare-clue-picks"><button data-action="compare-clue" data-id="" aria-pressed="${!cl}">Sin fijar</button>${clues.map(q=>`<button data-action="compare-clue" data-id="${esc(q.id)}" aria-pressed="${q.id===cl?.id}">${q.index}. ${esc(q.label)}</button>`).join('')}</div>`:''}${cl?`<article class="compare-clue-paper"><span>${clueIllustration(cl)}</span><div><h4>${esc(cl.label)}</h4><p>${fmt(cl.text)}</p><small>Fuente: ${esc(cl.source)}</small></div></article>`:`<p class="compare-placeholder">${clues.length?'Selecciona una prueba de tu carpeta para leerla junto a las fichas.':'Todavía no has abierto ningún sobre.'}</p>${clues.length?'':'<button class="btn secondary" data-case-tab="evidence">Abrir carpeta de pruebas</button>'}`}</section><section class="compare-table"><div class="compare-two compare-name-strip" aria-label="Personas comparadas">${people.map(p=>`<div><span>${portrait(p)}</span><strong>${esc(p.name)}</strong></div>`).join('')}</div><h3>Hechos de las fichas</h3>${compareFact('Objeto que llevaba',p=>esc(p.item))}${compareFact('Acceso disponible',p=>esc(p.access))}${compareFact('Rastro asociado',p=>esc(p.trace))}<h3>Movimientos verificados</h3>${times.map(t=>`<div class="compare-fact-name ${t===crimeTime?'key-time':''}">${esc(t)}${t===crimeTime?' · momento clave':''}</div><div class="compare-two">${people.map(p=>`<div class="compare-fact">${esc(p.route[t])}</div>`).join('')}</div>`).join('')}<h3>Entrevistas</h3><div class="compare-two compare-statements">${people.map(p=>`<article class="compare-fact">${p.interviewed?`<small>Vínculo</small><p>${esc(p.relation)}</p><small>Interés aparente</small><p>${esc(motiveLabel(p.motiveStrength))}</p><small>Declaración</small><p>«${esc(p.statement)}»</p>`:`<small>Entrevista pendiente</small><p>El contexto todavía no está disponible.</p><button class="btn secondary" data-action="interview" data-id="${esc(p.id)}" ${solved?'disabled':''}>Entrevistar</button>`}</article>`).join('')}</div>${cl?`<h3>Mi hipótesis sobre el indicio</h3><div class="compare-reminder"><strong>${esc(cl.label)}</strong><p>${fmt(cl.text)}</p></div><div class="compare-two">${people.map(p=>`<div class="compare-hypothesis"><strong>${esc(p.name.split(' ')[0])}</strong>${stance(p)}</div>`).join('')}</div><p class="small">Estas marcas son las del tablero. No indican una respuesta correcta.</p>`:''}<h3>Mis apuntes</h3><div class="compare-two compare-notes">${people.map((p,i)=>`<label for="compare-note-${i}">${esc(p.name.split(' ')[0])}<textarea id="compare-note-${i}" data-compare-note="${esc(p.id)}" maxlength="600" rows="4" placeholder="Anota una duda…" ${solved?'readonly':''}>${esc(p.note)}</textarea></label>`).join('')}</div><p class="small">Las notas son las del tablero y se guardan automáticamente.</p></section></section>`;
}

function renderNotes(ac) {
  const groups={suspect:[],clear:[],none:[]};
  ac.caseData.suspects.forEach(s=>groups[ac.marks[s.id]||'none'].push(s));
  const group=(title,emoji,arr)=>`<article class="card"><h3>${emoji} ${title}</h3>${arr.length?`<div class="meta-row">${arr.map(s=>`<span class="tag">${esc(s.name)}</span>`).join('')}</div>`:'<p>Nadie todavía.</p>'}</article>`;
  return `${compareCover()}${renderBoard(ac)}<div class="section-title"><h2>Clasificación del cuaderno</h2></div><section class="grid">${group('Personas a vigilar','!',groups.suspect)}${group('Personas descartadas','✓',groups.clear)}${group('Sin clasificar','○',groups.none)}<article class="card"><h3>💡 Qué significa cada dato</h3><p><strong>Objeto, acceso y rastro</strong> son hechos asociados a cada persona. <strong>La cronología</strong> muestra movimientos verificados. <strong>La entrevista</strong> revela su vínculo y cuánto le afectaba el asunto. Las pruebas te indican qué características debe cumplir la persona responsable.</p></article><article class="card"><h3>🧩 Cómo cerrar el caso</h3><p>Al pulsar <strong>Resolver el caso</strong> tendrás que elegir responsable, método y motivo. Un intento incorrecto reduce tu margen de error; cuando llegue a cero, el juego abrirá todas las pruebas restantes como ayuda, pero podrás seguir intentando.</p></article></section>`;
}
function renderCasePanel(ac){if(caseTab==='map')return renderMap(ac);if(caseTab==='evidence')return renderEvidence(ac);if(caseTab==='timeline')return renderTimeline(ac);if(caseTab==='notes')return renderNotes(ac);if(caseTab==='compare')return renderComparison(ac);return renderSuspects(ac);}
function renderResolveCTA(){return `<div class="resolve-cta"><button class="btn danger" data-action="open-resolution">Reconstruir y resolver el caso</button></div>`;}
function optionSelected(value,current){return value===current?' selected':'';}
function renderAccuse(ac){
  const c=ac.caseData; const draft=ac.resolutionDraft||{};
  const feedback=ac.lastAttempt?`<div class="attempt-feedback"><strong>${ac.lastAttempt.correctCount}/3 respuestas eran correctas.</strong> ${ac.lastAttempt.correctCount===2?'Solo una parte de tu teoría falla.':ac.lastAttempt.correctCount===1?'Una parte encaja, pero las otras dos contradicen el expediente.':'Ninguna de las tres partes encaja con la solución.'}</div>`:'';
  return `<div class="resolution-sheet"><div class="modal-title-row"><div class="accuse-heading"><strong>🧩 Reconstrucción final</strong><span>Debes acertar las tres partes</span></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div>
  <p class="resolution-intro">Usa lo que has visto en las personas, las pruebas y la cronología. Si fallas, te diremos cuántas respuestas eran correctas, pero no cuáles.</p>
  <label class="accuse-label" for="accuse-select">1. Persona responsable</label><select id="accuse-select"><option value="">Elige una persona</option>${c.suspects.map(s=>`<option value="${s.id}"${optionSelected(s.id,draft.culpritId)}>${esc(s.name)} — ${esc(s.role)}</option>`).join('')}</select>
  <label class="accuse-label" for="method-select">2. Método empleado</label><select id="method-select"><option value="">Elige cómo se cometió</option>${c.methodOptions.map(x=>`<option value="${esc(x)}"${optionSelected(x,draft.method)}>${esc(x)}</option>`).join('')}</select>
  <label class="accuse-label" for="motive-select">3. Motivo principal</label><select id="motive-select"><option value="">Elige por qué lo hizo</option>${c.motiveOptions.map(x=>`<option value="${esc(x)}"${optionSelected(x,draft.motive)}>${esc(x)}</option>`).join('')}</select>
  ${feedback}<button class="btn danger" style="width:100%" data-action="accuse">Comprobar reconstrucción</button><button class="btn ghost" style="width:100%;margin-top:8px" data-action="close-modal">Volver a investigar</button><div class="small resolution-hint">Un error consume 1 punto de margen. Al agotarlo se revelan las pruebas que falten; nunca bloquea la partida.</div></div>`;
}
function openResolution(){const ac=activeCase();if(!ac||ac.solved)return;modalRoot.innerHTML=`<div class="modal-backdrop resolution-backdrop"><div class="modal resolution-modal" role="dialog" aria-modal="true" aria-label="Reconstrucción final">${renderAccuse(ac)}</div></div>`;}

function renderResult(ac){const c=ac.caseData;const methodClue=c.clues.find(x=>x.theoryType==='method');const motiveClue=c.clues.find(x=>x.theoryType==='motive');return `<section class="result" style="margin-top:12px"><div class="eyebrow">Expediente cerrado</div><h2>✅ Caso reconstruido</h2><div class="solution-grid"><div><small>Persona responsable</small><strong>${esc(c.solution.culpritName)}</strong></div><div><small>Método empleado</small><strong>${esc(c.solution.method)}</strong></div><div><small>Motivo principal</small><strong>${esc(c.solution.motive)}</strong></div></div><div class="solution-reasoning"><h3>Por qué encaja</h3><p>${esc(c.solution.explanation)}</p>${methodClue?`<p><strong>Método:</strong> ${fmt(methodClue.text)}</p>`:''}${motiveClue?`<p><strong>Motivo:</strong> ${fmt(motiveClue.text)}</p>`:''}</div>${ac.reward>0?`<div class="reward">+${ac.reward} 🪙</div><p class="small">Las monedas sirven para personalizar la oficina; la reputación aumenta tu nivel.</p>`:`<p><strong>Modo repetición:</strong> este expediente ya había dado recompensa.</p>`}${storyEnding(c)}<div class="btn-row"><button class="btn" data-action="share-result">Compartir resultado</button><button class="btn secondary" data-route="home">Elegir otro caso</button></div></section>`;}

function renderArchive() {
  const keys=dailyArchiveKeys(archiveDays);
  const today=dateKeyLocal();
  view.innerHTML=`<div class="section-title"><h2>🗂️ Archivo diario</h2><p>Ningún caso caduca</p></div><div class="btn-row archive-neighbors"><button class="btn secondary" data-route="residents">Cuaderno de vecinos</button></div><article class="card" style="margin-bottom:12px"><h3>Ir a una fecha</h3><p>Cada fecha tiene su propio expediente: volver al mismo día abre el mismo caso.</p><div class="btn-row"><input id="archive-date" type="date" max="${today}" value="${today}" style="border:1px solid var(--line);border-radius:10px;padding:9px;background:var(--card);color:var(--ink)"><button class="btn secondary" data-action="open-archive-date">Abrir fecha</button></div></article><div class="archive-controls"><p class="small">Expedientes recientes</p><select id="archive-range"><option value="30" ${archiveDays===30?'selected':''}>30 días</option><option value="90" ${archiveDays===90?'selected':''}>90 días</option><option value="365" ${archiveDays===365?'selected':''}>365 días</option></select></div><div class="archive-list">${keys.map(key=>{const c=generateCase(dailySeed(key),'standard',{isDaily:true,dateKey:key});const done=!!save.dailySolved[key];return `<article class="archive-item"><span class="status-dot ${done?'done':''}"></span><div class="left" style="flex:1"><strong>${esc(c.title)}</strong><small>${esc(dateLabel(key))} · ${esc(c.kind)} ${done?'· resuelto':''}</small></div><button class="btn ${done?'ghost':'secondary'}" data-action="start-daily" data-date="${key}">${done?'Repetir':'Abrir'}</button></article>`;}).join('')}</div>`;
}

const decorArt={
  plant:`<path d="M29 72h42L63 95H37Z" fill="#b77150" stroke="#745442" stroke-width="3"/><path d="M50 72V26M50 58 31 40M50 46 68 22M50 65 75 47" fill="none" stroke="#3e6450" stroke-width="4"/><g fill="#638d64" stroke="#416851" stroke-width="2"><path d="M50 48Q15 50 14 22 46 15 50 48Z"/><path d="M51 43Q76 7 91 26 91 47 51 43Z"/><path d="M52 65Q86 29 95 61 78 80 52 65Z"/><path d="M47 69Q16 63 13 46 42 33 47 69Z"/><path d="M45 32Q28 1 48 1 67 12 45 32Z"/></g>`,
  catbed:`<ellipse cx="50" cy="77" rx="45" ry="18" fill="#a46e53" stroke="#684c40" stroke-width="3"/><ellipse cx="50" cy="72" rx="35" ry="11" fill="#dabb8b"/><path d="M24 61Q17 46 31 39L34 25 45 38 56 31 65 44Q78 45 77 63 69 79 48 75 29 77 24 61Z" fill="#d7ad6e" stroke="#815b45" stroke-width="3"/><path d="M55 63q37-18 32-1-3 10-20 11M34 53q4 4 7 0m12 0q4 4 7 0M44 60l3 3 3-3" fill="none" stroke="#755641" stroke-width="2.5" stroke-linecap="round"/>`,
  lamp:`<path d="M45 90h25M57 89V58L45 34" stroke="#725c40" stroke-width="5" fill="none"/><path d="M20 31L46 7 72 32 55 50 11 39Z" fill="#bc9155" stroke="#7d693e" stroke-width="3"/><path d="M24 40l28 7 8-11" stroke="#f3d894" stroke-width="4" fill="none"/><ellipse cx="57" cy="93" rx="28" ry="5" fill="#8c754c"/>`,
  bookcase:`<rect x="11" y="8" width="78" height="86" rx="2" fill="#987354" stroke="#604b3a" stroke-width="4"/><rect x="18" y="15" width="64" height="72" fill="#5e4b3e"/><g stroke="#e0c89d" stroke-width="1"><path d="M22 22h10v27H22Z" fill="#6f9080"/><path d="M33 19h9v30h-9Z" fill="#b1765f"/><path d="M43 26h12v23H43Z" fill="#aa965e"/><path d="M56 17h12v32H56Z" fill="#8494a1"/><path d="M69 25h10v24H69Z" fill="#b88e5b"/><path d="M22 57h11v25H22Z" fill="#b1ad78"/><path d="M34 62h10v20H34Z" fill="#a86957"/><path d="M45 55h11v27H45Z" fill="#7e9b94"/><path d="M57 60h10v22H57Z" fill="#c6aa7b"/><path d="M68 54h11v28H68Z" fill="#9c7d89"/></g><path d="M13 51h74M13 88h74" stroke="#ad8a64" stroke-width="5"/>`,
  teaset:`<ellipse cx="50" cy="82" rx="44" ry="7" fill="#8b6a4b"/><path d="M38 37Q22 46 28 69Q45 84 64 70 75 55 60 37Z" fill="#dfcfad" stroke="#7f8064" stroke-width="3"/><path d="M60 48q21-18 28-7-4 16-22 19M29 46q-19-3-15 11 4 8 14 6" fill="none" stroke="#aaa282" stroke-width="5"/><path d="M37 35h24M49 33v-6" stroke="#82785d" stroke-width="4"/><path d="M10 65h15v12q-6 8-14 0Z" fill="#e7c89d" stroke="#8f8162" stroke-width="2"/><path d="M25 68q9-1 4 8l-5 1" stroke="#8f8162" fill="none" stroke-width="2"/>`,
  rug:`<path d="M7 38 68 22 94 60 33 80Z" fill="#9f6554" stroke="#6c5546" stroke-width="3"/><path d="M18 42 67 30 83 57 34 70Z" fill="#c6926f" stroke="#e8c994" stroke-width="2"/><path d="m46 55 7-6 12 3-8 9-11-6Z" fill="#e1c692"/><path d="m7 38-4-7m10 5-4-7m7 5-4-7m20 54 4 7m7-10 4 7m7-10 4 7" stroke="#dcc08e" stroke-width="2"/>`,
  typewriter:`<rect x="28" y="13" width="47" height="39" rx="1" fill="#ebddbd" stroke="#a59170" stroke-width="2"/><path d="M34 22h35M34 28h28M34 34h34" stroke="#b2a181" stroke-width="2"/><rect x="19" y="42" width="68" height="46" rx="6" fill="#49675e" stroke="#2a4640" stroke-width="3"/><rect x="25" y="51" width="57" height="8" fill="#344f47"/><g fill="#d7c5a0">${Array.from({length:4},(_,r)=>Array.from({length:8},(_,c)=>`<circle cx="${28+c*7}" cy="${64+r*5}" r="1.9"/>`).join('')).join('')}</g>`,
  window:`<rect x="15" y="7" width="70" height="88" rx="2" fill="#8c7255" stroke="#655542" stroke-width="3"/><rect x="21" y="14" width="58" height="73" fill="#849c9d"/><path d="M21 65 38 43 60 61 79 46V87H21Z" fill="#5d7971"/><g stroke="#c0d3cb" stroke-width="2" opacity=".9"><path d="M28 20l-5 13m23-7-5 14m20-20-5 14m21-8-5 16M30 52l-5 15m21-4-5 14m23-27-5 16m19 5-5 14"/></g><path d="M50 14v73M21 49h58" stroke="#8c7255" stroke-width="4"/>`,
  fireplace:`<path d="M12 17H88V96H12Z" fill="#9f7665" stroke="#705648" stroke-width="3"/><path d="M20 25h60v63H20Z" fill="#503d36"/><path d="M15 33h8m54 0h8M15 46h8m54 0h8M15 60h8m54 0h8M15 74h8m54 0h8" stroke="#bd9380" stroke-width="2"/><path d="M32 86Q23 74 40 61l-2-15q17 7 17 21l9-17q16 20 3 36Z" fill="#e19652"/><path d="M43 86q-6-13 7-22 8 9 10 22Z" fill="#f9ce77"/><path d="M27 88 73 88" stroke="#795640" stroke-width="5"/><rect x="7" y="14" width="86" height="7" fill="#c6a078" stroke="#795e4a" stroke-width="2"/>`,
  clock:`<circle cx="50" cy="50" r="38" fill="#a88258" stroke="#695239" stroke-width="4"/><circle cx="50" cy="50" r="30" fill="#ecdbb0" stroke="#c19d69" stroke-width="2"/><path d="M50 23v7m0 40v7M23 50h7m40 0h7M50 32v19l15 8" stroke="#635344" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="#665440"/>`
};
function decorIcon(id){return `<svg class="decor-art" viewBox="0 0 100 100" aria-hidden="true">${decorArt[id]||''}</svg>`;}
const roomSlots={plant:[12,61,15,24],catbed:[81,81,17,22],lamp:[56,48,12,20],bookcase:[8.5,33,16,42],teaset:[68,54,12,18],rug:[47,81,38,17],typewriter:[40,55,14,19],window:[50,24,28,37],fireplace:[84,54,20,40],clock:[71,16,12,20]};
function officeRoom(eq){
  const equipped=new Set(eq.map(x=>x.id));
  const window=equipped.has('window'),fire=equipped.has('fireplace');
  const draw=(id)=>{const [x,y,w,h]=roomSlots[id];return `<g transform="translate(${(x-w/2)*6.4} ${(y-h/2)*4})"><svg width="${w*6.4}" height="${h*4}" viewBox="0 0 100 100" preserveAspectRatio="none">${decorArt[id]}</svg></g>`};
  const ordered=['window','bookcase','clock','fireplace','plant','rug','lamp','teaset','typewriter','catbed'];
  return `<div class="room-frame"><div class="room-stage"><svg class="room-art" viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Interior de la oficina del detective, con mobiliario de roble y tus decoraciones"><defs><linearGradient id="wall" x2="0" y2="1"><stop stop-color="#d8c5a5"/><stop offset="1" stop-color="#bda785"/></linearGradient><linearGradient id="wood" x2="0" y2="1"><stop stop-color="#b18b62"/><stop offset="1" stop-color="#806448"/></linearGradient><linearGradient id="pane" x2="0" y2="1"><stop stop-color="#9db6ad"/><stop offset="1" stop-color="#c2c9a8"/></linearGradient><radialGradient id="glow"><stop stop-color="#f5c57b" stop-opacity=".5"/><stop offset="1" stop-color="#f5c57b" stop-opacity="0"/></radialGradient></defs><rect width="640" height="288" fill="url(#wall)"/><path d="M0 0H640V8H0ZM0 277H640V290H0Z" fill="#8b7351"/><path d="M0 280L640 280V400H0Z" fill="#997555"/><g stroke="#72573e" stroke-width="1.5" opacity=".7"><path d="M0 310h640M0 344h640M0 382h640M0 400 108 280M141 400 215 280M275 400 303 280M400 400 390 280M540 400 480 280M640 386 570 280"/></g><g stroke="#b29e7d" stroke-width="2" opacity=".65">${Array.from({length:9},(_,i)=>`<path d="M${i*78+9} 10v267"/>`).join('')}</g>
  <rect x="220" y="22" width="200" height="143" rx="2" fill="#947a59" stroke="#6f5a41" stroke-width="4"/><rect class="office-window-sky" x="229" y="30" width="182" height="125" fill="${window?'#849c9d':'url(#pane)'}"/><path d="M229 117Q283 64 338 109Q379 84 411 117V155H229Z" fill="#7c9983"/><path d="M229 130Q280 105 317 126T411 116V155H229Z" fill="#698a76"/>${window?'<g stroke="#ccdcd4" stroke-width="2.4" opacity=".85"><path d="M248 39l-7 21m30-13-7 22m30-17-8 24m51-28-8 23m32-14-7 22m29-27-8 25M251 104l-7 22m27-13-8 23m31-18-8 24m53-27-8 22m29-13-8 25m28-22-7 19"/></g>':''}<path d="M320 31v124M229 91h182" stroke="#987c5b" stroke-width="7"/><rect x="208" y="155" width="224" height="9" fill="#ac8a61"/><path d="M211 21q-18 49-9 146m216-145q19 54 12 145" stroke="#829482" stroke-width="15" fill="none" opacity=".85"/><path d="M211 23q-7 46-9 143m216-143q8 46 10 143" stroke="#576f60" stroke-width="3" fill="none"/>
  ${festivalUnlocked(save)?'<g><rect x="110" y="8" width="81" height="38" fill="#987b53" stroke="#725638" stroke-width="2"/><rect x="115" y="13" width="71" height="28" fill="#6e8b88"/><path d="M115 29h71v12h-71z" fill="#dbd0ac"/><path d="M146 24v11h10V24z" fill="#c6b38a"/><path d="M145 24l6-7 6 7z" fill="#586d62"/><circle cx="151" cy="26" r="2" fill="#ecd196"/><path d="M119 29h18v10h-18zM164 29h18v10h-18z" fill="#be9b70"/><path d="M118 29l3-5h14l3 5z" fill="#a96a54"/><path d="M163 29l3-5h14l3 5z" fill="#5e8b7a"/><path d="M118 17q34 12 65 0" stroke="#f1cd80" stroke-width="2" stroke-dasharray="3 4" fill="none"/></g>':''}${errandCount()?'<g><rect x="444" y="95" width="113" height="34" fill="#997d51" stroke="#69543a" stroke-width="2"/><rect x="449" y="100" width="103" height="24" fill="#e9d8b2"/>'+ERRANDS.filter(e=>errandState(save,e.id).done).map((e,i)=>'<circle cx="'+(465+i*34)+'" cy="112" r="9" fill="#527b65" stroke="#a78b59"/><path d="M'+(460+i*34)+' 112l3 3 6-6" fill="none" stroke="#f1dfb8" stroke-width="2"/>').join('')+'</g>':''}<rect x="111" y="54" width="79" height="84" rx="2" fill="#977752" stroke="#6d5940" stroke-width="3"/><rect x="119" y="62" width="63" height="68" fill="#c8b68b"/><g fill="#f2dfb9" stroke="#ac986c" stroke-width="1.4"><rect x="124" y="68" width="26" height="32" transform="rotate(-5 137 84)"/><rect x="151" y="73" width="25" height="32" transform="rotate(6 164 89)"/><rect x="135" y="101" width="30" height="23"/></g><circle cx="137" cy="72" r="2" fill="#a05d48"/><circle cx="164" cy="76" r="2" fill="#a05d48"/>
  <rect x="460" y="72" width="121" height="8" fill="#97714f" stroke="#71573e" stroke-width="2"/><g stroke="#655a46" stroke-width="2"><rect x="470" y="37" width="12" height="34" fill="#a87f62"/><rect x="484" y="44" width="12" height="27" fill="#7d9b87"/><rect x="498" y="30" width="13" height="41" fill="#b59a65"/><rect x="513" y="40" width="13" height="31" fill="#84919d"/></g><path d="M548 71h22l-5-21h-12Z" fill="#b5906a"/>
  ${equipped.has('rug')?draw('rug'):''}
  <path d="M174 270L466 270 495 340 143 340Z" fill="#5c493657" opacity=".7"/>
  <path d="M195 217H445L467 237H173Z" fill="#c19a6d" stroke="#75563d" stroke-width="3"/><rect x="179" y="238" width="282" height="41" fill="url(#wood)" stroke="#70533b" stroke-width="3"/><path d="M186 278v51H202v-51M438 278v51H454v-51" fill="#8a6447" stroke="#70533b" stroke-width="3"/><rect x="198" y="246" width="113" height="21" rx="2" fill="#a8805a" stroke="#71543e"/><rect x="329" y="246" width="113" height="21" rx="2" fill="#a8805a" stroke="#71543e"/><path d="M251 256h9m122 0h9" stroke="#dbbe80" stroke-width="3" stroke-linecap="round"/>
  <g fill="#f1e1bb" stroke="#aa956c" stroke-width="1.5"><path d="M261 221h45l9 8h-44Z"/><path d="M308 220h32l11 10h-34Z"/></g><path d="M280 222l17 2m20-1 15 3" stroke="#ad946a"/>
  <path d="M268 338Q266 307 288 300H355Q377 307 375 338L368 381H275Z" fill="#6d8b79" stroke="#4e6c5e" stroke-width="3"/><path d="M276 344h91" stroke="#9eaa8f" stroke-width="3"/><path d="M283 381v10m77-10v10" stroke="#70543c" stroke-width="5"/>
  ${ordered.filter(id=>id!=='rug'&&id!=='window'&&equipped.has(id)).map(draw).join('')}${fire?'<ellipse cx="535" cy="210" rx="100" ry="119" fill="url(#glow)" pointer-events="none"/>':''}<rect class="office-evening" width="640" height="400" fill="#263d61" pointer-events="none"/><ellipse class="office-lamp-light" cx="320" cy="235" rx="220" ry="150" fill="url(#glow)" pointer-events="none"/></svg>
  <button class="room-interact room-desk" data-route="case" aria-label="Escritorio: abrir caso"><span>Expediente</span></button><button class="room-interact room-board" data-route="archive" aria-label="Tablón: abrir archivo"><span>Archivo</span></button>
  ${eq.map(({id,name})=>{const [x,y,w,h]=roomSlots[id];return `<button class="room-interact decor-hotspot" data-action="inspect-decor" data-id="${esc(id)}" aria-label="Examinar ${esc(name)}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></button>`}).join('')}
  </div><div class="room-caption"><span>Despacho del detective</span><span>${eq.length}/6 objetos</span></div></div>`;
}
function inspectDecor(id){
  const x=catalog.find(d=>d.id===id);if(!x)return;
  const owned=save.ownedDecor.includes(id),equipped=save.equippedDecor.includes(id);
  modalRoot.innerHTML=`<div class="modal-backdrop"><div class="modal decor-modal" role="dialog" aria-modal="true" aria-label="${esc(x.name)}"><div class="modal-title-row"><h2>${esc(x.name)}</h2><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div><div class="decor-preview">${decorIcon(id)}</div><p>${owned?(equipped?'Colocado en tu despacho.':'Guardado en tu inventario.'):'Vista previa. Puedes adquirirlo con las monedas que ganas al cerrar expedientes.'}</p><div class="btn-row"><button class="btn" data-action="decor-confirm" data-id="${esc(id)}" ${!owned&&save.coins<x.price?'disabled':''}>${owned?(equipped?'Guardar en inventario':'Colocar en despacho'):`Comprar por ${x.price} monedas`}</button><button class="btn ghost" data-action="close-modal">Cerrar</button></div></div></div>`;
}

function renderOffice() {
  const eq=save.equippedDecor.map(id=>catalog.find(x=>x.id===id)).filter(Boolean);
  view.innerHTML=`<div class="office-heading"><small>MI AGENCIA</small><h1>Tu pequeño despacho</h1><p>Toca el escritorio para investigar, el tablón para abrir el archivo o una decoración instalada para examinarla. Las monedas de cada caso sirven para hacer tuyo este lugar.</p></div>${officeRoom(eq)}${villageCover()}${carillonCover()}${mosaicCover()}${discoveryCover()}${errandCover()}${festivalUnlocked(save)?'<button class="btn secondary festival-office-link" data-route="story">Ver postal de la feria y álbum</button>':''}<div class="neighborhood-office">${residentGuestCard()}<button class="btn ghost" data-route="residents">Cuaderno de vecinos</button></div><div class="section-title"><h2>Tienda del pueblo</h2><p>${save.coins} monedas</p></div><div class="shop-grid">${catalog.map(x=>{const owned=save.ownedDecor.includes(x.id),equipped=save.equippedDecor.includes(x.id);return `<article class="shop-item decor-shop"><button class="shop-art-btn" data-action="inspect-decor" data-id="${esc(x.id)}" aria-label="Ver ${esc(x.name)}">${decorIcon(x.id)}</button><h3>${esc(x.name)}</h3><small>${equipped?'Colocado':owned?'En inventario':`${x.price} monedas`}</small><button class="btn ${owned?'secondary':''}" data-action="inspect-decor" data-id="${esc(x.id)}">${owned?'Examinar':'Ver objeto'}</button></article>`;}).join('')}</div>`;
}

function renderStats() {
  const lv=levelFromReputation(save.reputation); const achievements=achievementDefinitions();
  const kinds=Object.entries(save.statsByKind||{}).sort((a,b)=>b[1]-a[1]);
  view.innerHTML=`<div class="section-title"><h2>🏅 Progreso</h2><p>Versión ${GAME_VERSION}</p></div><section class="grid"><article class="card half level-card"><div class="level-badge">${lv.level}</div><div style="flex:1"><h3>Nivel ${lv.level}</h3><p>${save.reputation} reputación</p><div class="bar"><span style="width:${Math.max(0,Math.min(100,lv.progress*100))}%"></span></div></div></article><article class="card half"><h3>Estadísticas</h3><div class="meta-row"><span class="tag">${save.solved} casos cerrados</span><span class="tag">${save.perfect} sin errores</span><span class="tag">${save.wrongAccusations} teorías fallidas</span><span class="tag">${Object.keys(save.dailySolved).length} casos diarios</span></div>${kinds.length?`<p>${kinds.map(([k,v])=>`${esc(k)}: <strong>${v}</strong>`).join(' · ')}</p>`:''}</article></section>${soundPanel()}<div class="section-title"><h2>Medallas</h2><p>${Object.keys(save.achievements).length}/${achievements.length}</p></div><section class="grid">${achievements.map(a=>{const on=!!save.achievements[a.id];return `<article class="card half achievement ${on?'':'locked'}"><div class="medal">${on?'🏅':'🔒'}</div><div><h3>${esc(a.name)}</h3><p>${esc(a.desc)}</p></div></article>`;}).join('')}</section><div class="section-title"><h2>Datos</h2><p>Guardado local automático</p></div><article class="card"><p>La partida se guarda en este navegador después de cada acción. No necesitas cuenta ni servidor.</p><div class="btn-row"><button class="btn ghost" data-action="export-save">Exportar partida</button><button class="btn ghost" data-action="import-save">Importar</button><button class="btn danger" data-action="reset-save">Borrar partida</button></div><input id="import-file" type="file" accept="application/json" hidden></article>`;
}

function render() {
  updateAmbience();
  renderHud();
  $$('.bottom-nav button').forEach(b=>b.classList.toggle('active',(b.dataset.route===route||((route==='residents'||route==='errands'||route==='village'||route==='discoveries'||route==='carillon'||route==='mosaic')&&b.dataset.route==='archive'))));
  if(route==='case')renderCase(); else if(route==='archive')renderArchive(); else if(route==='office')renderOffice(); else if(route==='stats')renderStats(); else if(route==='residents')renderResidents(); else if(route==='story')renderStory();else if(route==='rail')renderRail(); else if(route==='errands')renderErrands();else if(route==='village')renderVillage();else if(route==='discoveries')renderDiscoveries();else if(route==='carillon')renderCarillon();else if(route==='mosaic')renderMosaic(); else renderHome();
}

function revealClue(id){const ac=activeCase();if(!ac||ac.solved)return;if(!ac.revealed.includes(id)){ac.revealed.push(id);effect('paper');persist();renderCase();}}
function interview(id){const ac=activeCase();if(!ac||ac.solved)return;if(!ac.interviewed.includes(id)){ac.interviewed.push(id);persist();renderCase();}}
function cycleMark(id){const ac=activeCase();if(!ac)return;const cur=ac.marks[id]||'';ac.marks[id]=cur===''?'suspect':cur==='suspect'?'clear':'';persist();renderCase();}
function accuse(){
  const ac=activeCase();if(!ac||ac.solved)return;
  const id=$('#accuse-select')?.value; const method=$('#method-select')?.value; const motive=$('#motive-select')?.value;
  ac.resolutionDraft={culpritId:id||'',method:method||'',motive:motive||''};
  if(!id||!method||!motive){persist();showToast('Completa persona responsable, método y motivo antes de comprobar la teoría.');return;}
  const checks=[id===ac.caseData.culpritId,method===ac.caseData.method,motive===ac.caseData.motive];
  const correctCount=checks.filter(Boolean).length;
  if(correctCount===3){ac.lastAttempt={correctCount:3};closeModal();solveCase(ac);return;}
  ac.lastAttempt={correctCount,at:Date.now()}; ac.wrongCount++; ac.focus=Math.max(0,ac.focus-1); save.wrongAccusations++;
  if(ac.focus===0){ac.revealed=ac.caseData.clues.map(c=>c.id);showToast(`${correctCount}/3 correctas. Se agotó tu margen: he abierto todas las pruebas restantes como ayuda.`);} else showToast(`${correctCount}/3 correctas. Te quedan ${ac.focus} puntos de margen antes de recibir ayuda.`);
  persist();renderCase();openResolution();
}
function solveCase(ac){
  clearTimeout(toastTimer); toast.classList.remove("show");
  const c=ac.caseData; const already=ac.replay || (c.isDaily && !!save.dailySolved[c.dateKey]) || (c.storyId && !!save.storySolved?.[c.storyId]);
  const reward=already?0:rewardForResult(c,ac.wrongCount,ac.revealed.length);
  effect('closed');ac.solved=true; ac.reward=reward; ac.resolutionDraft={culpritId:'',method:'',motive:''}; ac.finishedAt=Date.now();
  if(!already){
    if(c.storyId)completeStory(save,ac);
    recordResidentCase(save,ac);
    save.coins+=reward; save.reputation+=reward; save.solved++; if(ac.wrongCount===0){save.perfect++;}
    save.statsByKind[c.kind]=(save.statsByKind[c.kind]||0)+1;
    if(c.isDaily) save.dailySolved[c.dateKey]={solvedAt:Date.now(),reward,title:c.title};
    const unlocked=checkAchievements(save); if(unlocked.length) setTimeout(()=>showToast(`🏅 Medalla: ${unlocked[0].name}`),250);
  }
  persist();renderCase();window.scrollTo({top:0,behavior:'instant'});
}
async function shareResult(){const ac=activeCase();if(!ac?.solved)return;const c=ac.caseData;const text=`🔎 Misterios de Bramblewick\n${c.title}\n✅ Caso reconstruido: ${c.solution.culpritName} · ${c.solution.method} · ${c.solution.motive}\n${ac.wrongCount} intento${ac.wrongCount===1?'':'s'} fallido${ac.wrongCount===1?'':'s'} · ${ac.revealed.length}/${c.clues.length} pruebas abiertas.`;try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);showToast('Resultado copiado.');}}catch{} }
function buyDecor(id){const x=catalog.find(d=>d.id===id);if(!x||save.ownedDecor.includes(id))return;if(save.coins<x.price){showToast('No tienes suficientes monedas.');return;}save.coins-=x.price;save.ownedDecor.push(id);if(save.equippedDecor.length<6)save.equippedDecor.push(id);else showToast('Objeto comprado y guardado: ya tienes 6 decoraciones colocadas.');checkAchievements(save);persist();renderOffice();}
function toggleDecor(id){if(!save.ownedDecor.includes(id))return;const on=save.equippedDecor.includes(id);if(on)save.equippedDecor=save.equippedDecor.filter(x=>x!==id);else{if(save.equippedDecor.length>=6){showToast('La oficina admite hasta 6 objetos colocados.');return;}save.equippedDecor.push(id);}persist();renderOffice();}
function exportSave(){const blob=new Blob([JSON.stringify(save,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='bramblewick-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
function importSave(){const input=$('#import-file');if(!input)return;input.value='';input.click();input.onchange=()=>{const file=input.files?.[0];if(!file)return;const r=new FileReader();r.onload=()=>{try{const parsed=normalizeSave(JSON.parse(r.result));if(parsed.activeCase?.caseData&&!verifyCase(parsed.activeCase.caseData).ok)throw new Error('Caso activo inválido');save=parsed;if(!save.settings.sound)audioArmed=false;persist();showToast('Partida importada.');render();}catch{showToast('Ese archivo no parece una partida válida.');}};r.readAsText(file);};}
function resetSave(){if(!confirm('¿Borrar toda la partida local? Esta acción no se puede deshacer.'))return;save=defaultSave();audioArmed=false;persist();setRoute('home');showToast('Partida nueva creada.');}

function openHelp(){modalRoot.innerHTML=`<div class="modal-backdrop"><div class="modal" role="dialog" aria-modal="true" aria-label="Cómo jugar"><div class="modal-title-row"><h2>Cómo investigar</h2><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div><p><strong>1. Personas.</strong> Compara el objeto que llevaba cada una, sus llaves o credenciales y los rastros asociados. Entrevistar revela su vínculo con el asunto y la intensidad de su interés.</p><p><strong>2. Pruebas.</strong> Cada prueba añade una condición real: lugar, recorrido, acceso, rastro, perfil, método o motivo. Ninguna pista individual está pensada para resolver todo el caso.</p><p><strong>3. Cronología.</strong> Son movimientos verificados. Úsalos para comprobar quién podía estar donde indican las pruebas.</p><p><strong>4. Cuaderno.</strong> Marca personas a vigilar o descártalas. Tus marcas no cambian la solución: son solo tus notas.</p><p><strong>5. Reconstrucción.</strong> Para cerrar el expediente debes acertar persona responsable + método + motivo. Un fallo reduce el margen de error; al agotarlo se abren las pruebas restantes como ayuda, pero puedes seguir jugando.</p><p><strong>Casos diarios:</strong> no hay racha ni penalización. Si hoy no juegas, el expediente seguirá disponible en el archivo.</p><button class="btn" data-action="close-modal">Entendido</button></div></div>`;}
function closeModal(){modalRoot.innerHTML='';}

document.addEventListener('click',e=>{
  if(e.target?.classList?.contains('modal-backdrop')){closeModal();return;}
  const btn=e.target.closest?.('[data-route],[data-action],[data-case-tab]');if(!btn)return;
  if(btn.dataset.route){setRoute(btn.dataset.route);return;}
  if(btn.dataset.caseTab){caseTab=btn.dataset.caseTab;renderCase();return;}
  const a=btn.dataset.action;
  if(a==='audio-toggle'){if(audioArmed&&save.settings.sound)silenceAudio();else enableAudio();}
  else if(a==='mosaic-start'){if(beginMosaic(save)){persist();renderMosaic();}}
  else if(a==='mosaic-find'){const id=btn.dataset.id;if(findMosaic(save,id)){mosaicHint='';effect('paper');persist();renderMosaic();}else showToast('No es una de las cuatro placas.');}
  else if(a==='mosaic-hint'){const s=normalizeMosaic(save.mosaic);mosaicHint=MOSAIC_TARGETS.find(x=>!s.found.includes(x))||'';renderMosaic();}
  else if(a==='mosaic-swap'){const i=Number(btn.dataset.slot);if(mosaicSelected===null){mosaicSelected=i;renderMosaic();}else{if(swapMosaic(save,mosaicSelected,i)){persist();effect('note');}mosaicSelected=null;renderMosaic();}}
  else if(a==='mosaic-solve'){const r=solveMosaic(save);if(r==='success'){persist();effect('carillon');renderMosaic();showToast('El cuadro vuelve al archivo.');}else if(r==='incorrect')showToast('Las líneas no coinciden todavía.');}
  else if(a==='mosaic-archive'){route='village';villagePlace='archive';render();window.scrollTo({top:0,behavior:'instant'});}
  else if(a==='carillon-start'){if(startCarillon(save)){persist();renderCarillon();}}
  else if(a==='carillon-visit'){if(VILLAGE_PLACES.some(p=>p.id===btn.dataset.id)){route='village';villagePlace=btn.dataset.id;render();window.scrollTo({top:0,behavior:'instant'});}}
  else if(a==='carillon-clue'){if(route==='village')readCarillon(btn.dataset.id);}
  else if(a==='carillon-return'){closeModal();setRoute('carillon');}
  else if(a==='carillon-turn'){if(rotateCarillon(save,Number(btn.dataset.slot),Number(btn.dataset.delta))){effect('note');persist();renderCarillon();}}
  else if(a==='carillon-reset'){if(resetCarillon(save)){persist();renderCarillon();}}
  else if(a==='carillon-solve'){const result=solveCarillon(save);if(result==='success'){effect('carillon');persist();renderCarillon();showToast('El carillón vuelve a funcionar.');}else if(result==='incorrect')showToast('El mecanismo no encaja. Revisa los tres indicios.');else if(result==='incomplete')showToast('Faltan indicios.');}
  else if(a==='carillon-listen'){if(!audioArmed||!save.settings.sound||!save.settings.effects)showToast('Activa el sonido y los efectos para escuchar la melodía.');else effect('carillon');}
  else if(a==='discover-open'){if(route==='village'&&villagePlace)openDiscovery(btn.dataset.id);}
  else if(a==='discover-act'){if(route==='village'&&villagePlace){const fresh=collectDiscovery(save,btn.dataset.id,villagePlace);if(fresh){persist();renderVillage();}effect('paper');openDiscovery(btn.dataset.id,true,fresh);}}
  else if(a==='village-enter'){if(VILLAGE_PLACES.some(p=>p.id===btn.dataset.id)){villagePlace=btn.dataset.id;renderVillage();window.scrollTo({top:0,behavior:'instant'});}}
  else if(a==='village-back'){villagePlace='';renderVillage();window.scrollTo({top:0,behavior:'instant'});}
  else if(a==='village-errand'){if(ERRANDS.some(e=>e.id===btn.dataset.id)){route='errands';selectedErrand=btn.dataset.id;render();window.scrollTo({top:0,behavior:'instant'});}}
  else if(a==='errand-open'){if(ERRANDS.some(e=>e.id===btn.dataset.id)){selectedErrand=btn.dataset.id;renderErrands();window.scrollTo({top:0,behavior:'instant'});}}
  else if(a==='errand-back'){selectedErrand='';renderErrands();window.scrollTo({top:0,behavior:'instant'});}
  else if(a==='errand-hear'){if(hearErrand(save,btn.dataset.id,btn.dataset.name)){effect('paper');persist();renderErrands();}}
  else if(a==='errand-choose'){if(chooseErrand(save,btn.dataset.id,btn.dataset.option)){effect('note');persist();renderErrands();}}
  else if(a==='errand-reset'){if(resetErrandDraft(save,btn.dataset.id)){persist();renderErrands();}}
  else if(a==='errand-submit'){const result=completeErrand(save,btn.dataset.id);if(result==='success'){effect('closed');persist();renderErrands();showToast('Encargo resuelto. Has recibido un sello.');}else if(result==='incorrect')showToast('No coincide con las dos indicaciones. Revisa las notas.');else if(result==='incomplete')showToast('Faltan indicaciones o elecciones.');}
  else if(a==='start-daily')startDaily(btn.dataset.date);
  else if(a==='start-endless')startEndless(btn.dataset.mode);
  else if(a==='start-story')startStory(btn.dataset.id);
  else if(a==='claim-postcard')claimPostcard();
  else if(a==='open-archive-date'){const key=$('#archive-date')?.value;if(key&&key<=dateKeyLocal())startDaily(key);else showToast('Elige una fecha válida que no esté en el futuro.');}
  else if(a==='map-time'){const ac=activeCase();if(ac?.caseData.times.includes(btn.dataset.id)){mapTime=btn.dataset.id;renderCase();}}
  else if(a==='map-place'){const ac=activeCase();if(ac&&mapState(ac.caseData).places.includes(btn.dataset.id)){mapPlace=btn.dataset.id;renderCase();}}
  else if(a==='map-interview')mapInterview(btn.dataset.id);
  else if(a==='reveal-clue')revealClue(btn.dataset.id);
  else if(a==='inspect-clue')inspectClue(btn.dataset.id);
  else if(a==='observation-open')openObservation(btn.dataset.id);
  else if(a==='observation-field'){const ac=activeCase();if(observeField(ac,btn.dataset.id,btn.dataset.field)){persist();effect('note');openObservation(btn.dataset.id,btn.dataset.field);}}
  else if(a==='observation-file'){const ac=activeCase();if(observationReady(ac,btn.dataset.id)){closeModal();revealClue(btn.dataset.id);inspectClue(btn.dataset.id);}}
  else if(a==='observation-read'){closeModal();revealClue(btn.dataset.id);inspectClue(btn.dataset.id);}
  else if(a==='compare-open'){if(selectComparisonClue(activeCase(),btn.dataset.id)){closeModal();caseTab='compare';persist();renderCase();}}
  else if(a==='compare-clue'){if(selectComparisonClue(activeCase(),btn.dataset.id||null)){persist();refreshBoard();}}
  else if(a==='board-open'){closeModal();caseTab='notes';renderCase();}
  else if(a==='board-person'){const ac=activeCase();if(ac?.caseData.suspects.some(s=>s.id===btn.dataset.id)){boardPerson=btn.dataset.id;refreshBoard();}}
  else if(a==='board-link'){if(setBoardLink(activeCase(),btn.dataset.person,btn.dataset.id,btn.dataset.stance)){effect('note');persist();refreshBoard();}}
  else if(a==='interview')interview(btn.dataset.id);
  else if(a==='cycle-mark')cycleMark(btn.dataset.id);
  else if(a==='open-resolution')openResolution();
  else if(a==='accuse')accuse();
  else if(a==='share-result')shareResult();
  else if(a==='resident-visit')visitResident(btn.dataset.id);
  else if(a==='inspect-decor')inspectDecor(btn.dataset.id);
  else if(a==='decor-confirm'){closeModal();if(save.ownedDecor.includes(btn.dataset.id))toggleDecor(btn.dataset.id);else buyDecor(btn.dataset.id);}
  else if(a==='buy-decor')buyDecor(btn.dataset.id);
  else if(a==='toggle-decor')toggleDecor(btn.dataset.id);
  else if(a==='export-save')exportSave();
  else if(a==='import-save')importSave();
  else if(a==='reset-save')resetSave();
  else if(a==='help')openHelp();
  else if(a==='close-modal')closeModal();
});
document.addEventListener('input',e=>{if(e.target.dataset?.compareNote&&setBoardNote(activeCase(),e.target.dataset.compareNote,e.target.value)){effect('note');persist();}if(e.target.id==='board-note'&&setBoardNote(activeCase(),e.target.dataset.person,e.target.value)){effect('note');persist();}if(e.target.id==='audio-volume'){save.settings.volume=Number(e.target.value)/100;const out=$('#audio-level');if(out)out.textContent=e.target.value+'%';persist();}});
document.addEventListener('change',e=>{if(e.target.dataset?.compareSlot!==undefined&&selectComparisonPerson(activeCase(),Number(e.target.dataset.compareSlot),e.target.value)){persist();refreshBoard();}if(e.target.id==='audio-music'||e.target.id==='audio-effects'||e.target.id==='quiet-motion'){const k={'audio-music':'music','audio-effects':'effects','quiet-motion':'reducedMotion'}[e.target.id];save.settings[k]=e.target.checked;persist();updateAmbience();}if(e.target.id==='archive-range'){archiveDays=Number(e.target.value)||30;renderArchive();}});

document.addEventListener('visibilitychange',()=>{if(document.hidden){syncAudio();}else{updateAmbience();if(audioArmed&&save.settings.sound&&audioCtx)audioCtx.resume().then(syncAudio).catch(()=>{});}});
if(document.documentElement)setInterval(()=>{updateAmbience();if(route==='village'&&shownVillagePhase!==dayPhase(new Date().getHours())&&!modalRoot.innerHTML)renderVillage();},60000);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});

if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));}
// A tactile search among the archive's forgotten objects, followed by a picture puzzle.
const mosaicNames={jug:'Jarra',bird:'Golondrina',book:'Libro',clock:'Reloj',lantern:'Farol',key:'Llave',cup:'Taza',shell:'Concha',bell:'Campana',bottle:'Botella',leaf:'Hoja',globe:'Globo'};
const mosaicShapes={
 jug:'<path d="M24 13h20v13q11 6 11 22 0 15-24 15T8 48q0-16 16-22Z"/><path d="M45 32q22-4 17 13l-9 5" fill="none" stroke-width="5"/>',
 bird:'<path d="M4 35q17-1 25 6L23 10q16 4 25 23l12-3-7 12q-7 18-30 15L5 64l12-17Z"/>',
 book:'<path d="M7 10h43l9 8v44H7Z"/><path d="M13 18h35M13 56h39" fill="none"/>',
 clock:'<circle cx="34" cy="33" r="26"/><path d="M34 14v20l13 7" fill="none" stroke-width="3"/><path d="M22 60h24l5 8H17Z"/>',
 lantern:'<path d="M20 17h28l9 46H11Z"/><path d="M24 17q0-14 10-14t10 14M20 26h28M28 26v28m12-28v28" fill="none" stroke-width="3"/>',
 key:'<circle cx="19" cy="20" r="13"/><path d="M28 30 55 57l-7 7-7-7-6 6-7-7 6-6-14-14Z"/><circle cx="19" cy="20" r="5" fill="#6d553c"/>',
 cup:'<path d="M10 24h43l-5 25q-16 13-32 0Z"/><path d="M52 29q18-1 13 13-3 7-16 6M4 60h58" fill="none" stroke-width="4"/>',
 shell:'<path d="M34 62Q1 55 6 27 9 10 18 15 24 6 34 14 44 6 50 15 60 10 62 27q5 28-28 35Z"/><path d="M34 61 18 15m16 46V14m0 47 16-46" fill="none" stroke-width="2"/>',
 bell:'<path d="M30 7h8v9q19 1 19 29l8 10H3l8-10q0-28 19-29Z"/><circle cx="34" cy="61" r="7"/>',
 bottle:'<path d="M25 5h18v21q12 4 12 13v25H13V39q0-9 12-13Z"/><path d="M16 43h36v14H16Z" fill="#e2c89b"/>',
 leaf:'<path d="M10 57Q-3 19 57 5 69 44 27 57L10 66Z"/><path d="M10 62Q31 34 57 5" stroke-width="2" fill="none"/>',
 globe:'<circle cx="34" cy="28" r="24"/><path d="M11 28h46M34 4q-18 25 0 48m0-48q18 25 0 48M34 52v9M15 66h38" fill="none" stroke-width="3"/>'
};
function mosaicIcon(id,silhouette=false){return `<svg viewBox="0 0 68 70" aria-hidden="true"><g fill="${silhouette?'#745e46':(['#c1a06b','#94a68d','#bea8a6','#b8c2bd'][MOSAIC_OBJECTS.indexOf(id)%4])}" stroke="${silhouette?'#745e46':'#55452f'}" stroke-linejoin="round" stroke-width="2">${mosaicShapes[id]}</g></svg>`;}
function mosaicPicture(id=null){
 const i=MOSAIC_TARGETS.indexOf(id),x=i<0?0:(i%2)*120,y=i<0?0:Math.floor(i/2)*90;
 return `<svg viewBox="${x} ${y} ${i<0?240:120} ${i<0?180:90}" aria-hidden="true"><rect width="240" height="180" fill="#e8d4a0"/><circle cx="182" cy="38" r="26" fill="#eab56b"/><path d="M0 94 52 35 103 91 145 48 195 91 240 57v61H0Z" fill="#9ba98c"/><path d="M0 110Q50 84 94 112t146-9v77H0Z" fill="#718f70"/><path d="M-5 160Q95 89 245 156L245 180H-5Z" fill="#a5b99d"/><path d="M-6 167 105 121 242 156M-6 177 105 131 242 167" fill="none" stroke="#755d45" stroke-width="3"/><path d="M62 145l10 10m21-26 9 9m26-7-1 11m27-4-1 12m26-4-1 11m27-5-1 12" stroke="#755d45" stroke-width="2"/><rect x="51" y="71" width="104" height="55" fill="#d0a478" stroke="#85634c" stroke-width="2"/><path d="M42 73 103 41 163 73Z" fill="#9b6552" stroke="#795642" stroke-width="2"/><rect x="97" y="93" width="17" height="33" fill="#5b7766"/><rect x="63" y="88" width="22" height="20" fill="#e8c88d" stroke="#795642"/><rect x="126" y="88" width="18" height="20" fill="#e8c88d" stroke="#795642"/><path d="M181 131v-36m-20 9 20-30 20 30Z" fill="#537966" stroke="#486c58" stroke-width="2"/><path d="M16 139V93m-18 18 18-35 20 35Z" fill="#537966" stroke="#486c58" stroke-width="2"/><path d="M92 17q5-6 10 0 8-7 13-1M28 28q5-6 10 0 8-7 13-1" fill="none" stroke="#7d7760" stroke-width="2"/></svg>`;
}
let mosaicSelected=null,mosaicHint='';
function mosaicCover(){const s=normalizeMosaic(save.mosaic);return `<button class="carillon-cover mosaic-cover" data-route="mosaic"><span>${mosaicPicture()}</span><div><small>EL TALLER DEL ARCHIVO · ${s.solved?'RESTAURADO':s.begun?s.found.length+'/4 PLACAS':'NUEVO MISTERIO'}</small><strong>La imagen perdida</strong><em>Una vitrina desordenada y un cuadro por reconstruir.</em></div><i>›</i></button>`;}
function renderMosaic(){
 const s=normalizeMosaic(save.mosaic);
 view.innerHTML=`<section class="mosaic-header"><div class="eyebrow">EL TALLER DE ELARA</div><h1>La imagen perdida</h1><p>Elara quiere recuperar la antigua imagen de la estación. Cuatro placas de cerámica se confundieron con los objetos de la vitrina.</p></section>${!s.begun?`<div class="mosaic-preview">${mosaicPicture()}</div><button class="btn" data-action="mosaic-start">Examinar la vitrina</button>`:s.solved?`<div class="mosaic-preview restored">${mosaicPicture()}</div><div class="carillon-success"><strong>La estación vuelve a tener su imagen.</strong><p>+45 monedas. El cuadro está expuesto en el archivo.</p><button class="btn" data-action="mosaic-archive">Ver cuadro en el archivo</button></div>`:s.found.length<4?`<section class="mosaic-instructions"><h2>Las cuatro marcas del reverso</h2><p>Busca las formas correspondientes entre los objetos. No hay límite de intentos.</p><div class="mosaic-targets">${MOSAIC_TARGETS.map(id=>`<div class="${s.found.includes(id)?'found':''}" aria-label="${mosaicNames[id]} ${s.found.includes(id)?'encontrada':'por encontrar'}">${mosaicIcon(id,true)}<strong>${s.found.includes(id)?'✓':mosaicNames[id]}</strong></div>`).join('')}</div></section><div class="mosaic-cabinet" aria-label="Vitrina de objetos">${MOSAIC_OBJECTS.map((id,i)=>`<button class="mosaic-object ${s.found.includes(id)?'taken':''} ${mosaicHint===id?'hinted':''}" style="--tilt:${[-9,7,-4,2,5,-12,4,8,-3,6,-5,2][i]}deg" data-action="mosaic-find" data-id="${id}" aria-label="Examinar ${mosaicNames[id]}" ${s.found.includes(id)?'disabled':''}>${s.found.includes(id)?'<span aria-hidden="true">✓</span>':mosaicIcon(id)}</button>`).join('')}</div><button class="btn ghost" data-action="mosaic-hint">Pedir una pista</button>`:`<section class="mosaic-instructions"><h2>Reconstruye la estación</h2><p>Selecciona dos placas para intercambiarlas. Une las vías, los tejados y las montañas; las cuatro piezas forman una sola imagen.</p></section><div class="mosaic-puzzle">${s.order.map((id,i)=>`<button class="mosaic-piece ${mosaicSelected===i?'selected':''}" data-action="mosaic-swap" data-slot="${i}" aria-pressed="${mosaicSelected===i}" aria-label="Placa ${mosaicNames[id]}, posición ${i+1}">${mosaicPicture(id)}</button>`).join('')}</div><button class="btn" data-action="mosaic-solve">Comprobar el cuadro</button>`}<button class="btn ghost" data-route="village">Volver a las calles</button>`;
}

function lensIcon(){return '<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="#cbdac1" stroke="currentColor" stroke-width="2.5"/><path d="m18 18 9 9" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M7 10q2-4 5-4" stroke="#fff4d1" stroke-width="2" fill="none"/></svg>';}
function clockEvidence(value){const [h,m]=value.split(':').map(Number);return `<svg viewBox="0 0 140 100" aria-hidden="true"><circle cx="70" cy="50" r="45" fill="#a17c4d" stroke="#6b5239" stroke-width="3"/><circle cx="70" cy="50" r="38" fill="#f3e5b9"/>${Array.from({length:12},(_,i)=>`<path d="M70 16v5" stroke="#7b6849" stroke-width="2" transform="rotate(${i*30} 70 50)"/>`).join('')}<path d="M70 50V25" transform="rotate(${h%12*30+m*.5} 70 50)" stroke="#4d5e51" stroke-width="5" stroke-linecap="round"/><path d="M70 50V17" transform="rotate(${m*6} 70 50)" stroke="#4d5e51" stroke-width="3" stroke-linecap="round"/><circle cx="70" cy="50" r="3" fill="#a37b4c"/></svg>`;}
function traceEvidence(value){
 const patterns={
 'polen de lavanda':['#9974ad','dots'],'harina fina':['#eee8d2','powder'],'barro rojizo':['#a86549','blot'],'pintura azul':['#658caa','blot'],'hilo dorado':['#c49d4d','thread'],'serrín de roble':['#b48b55','chips'],'ceniza de chimenea':['#77716a','powder'],'tiza blanca':['#efede1','chips'],'hojas de helecho':['#6e9665','fern'],'purpurina plateada':['#bbc3c9','spark'],'cera de vela':['#d0b779','blot'],'arena húmeda':['#a69b78','dots']};
 const [color,type]=patterns[value]||['#b7a587','dots'];
 let detail='';
 if(type==='thread')detail='<path d="M37 73Q22 34 63 42T87 66Q109 83 105 40M52 79Q78 94 102 66" fill="none" stroke="'+color+'" stroke-width="4" stroke-linecap="round"/>';
 else if(type==='fern')detail='<g stroke="'+color+'" stroke-width="3" fill="none"><path d="M44 76 100 24"/>'+Array.from({length:6},(_,i)=>`<path d="M${49+i*8} ${72-i*7}q-18-8-16-16m16 16q17 3 19-9"/>`).join('')+'</g>';
 else if(type==='blot')detail='<path d="M35 57Q21 39 44 31 64 25 80 37 104 25 113 48T96 75Q78 84 60 70 38 78 35 57Z" fill="'+color+'" stroke="#8a765c" stroke-width="1"/>';
 else detail=Array.from({length:type==='powder'?42:22},(_,i)=>{const x=37+i*17%67,y=30+i*23%42;return type==='spark'? `<path d="M${x-4} ${y}h8m-4-4v8" stroke="${color}" stroke-width="2"/>`:type==='chips'?`<path d="M${x} ${y}l7 2-4 5Z" fill="${color}"/>`:`<circle cx="${x}" cy="${y}" r="${type==='powder'?2:2+i%3}" fill="${color}" opacity=".95"/>`;}).join('');
 return `<svg viewBox="0 0 140 100" aria-hidden="true"><ellipse cx="70" cy="51" rx="63" ry="43" fill="#bbbc9b" stroke="#65796b" stroke-width="2"/><ellipse cx="70" cy="50" rx="56" ry="36" fill="#decdb0" stroke="#8b9178"/>${detail}<path d="M23 29q18-17 42-15" stroke="#fff3d4" stroke-width="3" fill="none"/></svg>`;
}
function observationArt(f,seen){
 if(seen&&f.kind==='time')return clockEvidence(f.value);
 if(seen&&f.kind==='trace')return traceEvidence(f.value);
 if(seen&&f.kind==='location')return placeArt(f.value,true);
 if(f.kind==='source')return '<svg viewBox="0 0 140 100" aria-hidden="true"><rect x="17" y="12" width="106" height="76" rx="5" fill="#d9c69b" stroke="#806544" stroke-width="3"/><path d="M28 25h84M28 35h66M28 45h53M28 55h45" stroke="#9e8459" stroke-width="3"/><circle cx="101" cy="70" r="17" fill="#a15f4f" stroke="#794737" stroke-width="2"/><path d="m91 70 7 6 12-15" stroke="#ecc896" fill="none" stroke-width="3"/></svg>';
 if(seen&&f.kind==='access'){
 const key=f.value.startsWith('llave');
 return key?'<svg viewBox="0 0 140 100" aria-hidden="true"><g transform="rotate(-18 70 50)" fill="#c7a361" stroke="#765c39" stroke-width="3"><circle cx="39" cy="48" r="23"/><circle cx="39" cy="48" r="9" fill="#e1cf9f"/><path d="M57 39h65v19h-11v16h-13V58H85v9H73v-9H57Z"/></g></svg>':'<svg viewBox="0 0 140 100" aria-hidden="true"><rect x="13" y="18" width="114" height="64" rx="5" fill="#9caf9c" stroke="#526f5f" stroke-width="3"/><path d="M20 31h100M52 44h63m-63 10h52m-63 10h43" stroke="#6c8a77" stroke-width="3"/><circle cx="36" cy="54" r="11" fill="#d9cba1"/></svg>';
 }
 // Generic report art for fields where physical shape is not supplied by the report.
 return '<svg viewBox="0 0 140 100" aria-hidden="true"><g transform="rotate(-5 70 50)"><rect x="27" y="8" width="86" height="84" fill="#f0dfb5" stroke="#967a50" stroke-width="2"/><path d="M37 22h66m-66 10h56m-56 10h66m-66 26h66m-66 10h48" stroke="#b19b73" stroke-width="3"/><rect x="34" y="46" width="72" height="14" fill="#d1ad66" opacity=".65"/></g></svg>';
}
function inspectionVisual(cl){
 const fields=observationFields(cl).filter(f=>['time','trace','access','location'].includes(f.kind));
 if(!fields.length)return '<div class="inspection-art">'+clueIllustration(cl)+'</div>';
 return '<div class="observed-strip inspection-primary">'+fields.map(f=>'<div>'+observationArt(f,true)+'<span>'+esc(f.value)+'</span></div>').join('')+'</div>';
}
function openObservation(id,focused=''){
 const ac=activeCase(),cl=ac?.caseData?.clues.find(c=>c.id===id);if(!cl)return;
 if(ac.revealed.includes(id)){inspectClue(id);return;}if(ac.solved)return;
 const i=ac.caseData.clues.indexOf(cl),fields=observationFields(cl),seen=normalizeObservations(ac)[id]||[],ready=observationReady(ac,id);
 modalRoot.innerHTML=`<div class="modal-backdrop"><div class="modal observation-modal" role="dialog" aria-modal="true" aria-label="Examinar sobre ${i+1} con lupa"><div class="modal-title-row"><div><div class="eyebrow">MESA DE OBSERVACIÓN · SOBRE ${i+1}</div><h2>Los detalles importan</h2></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div><p class="observation-intro">Acerca la lupa a cada pieza del informe. Los fragmentos conservan las palabras exactas de la prueba.</p><div class="observation-workbench"><div class="observation-number">EXP. ${String(i+1).padStart(2,'0')} · ${seen.length}/${fields.length}</div><div class="observation-pieces">${fields.map((f,j)=>{const done=seen.includes(f.id);return `<button class="observation-piece ${done?'observed':''} ${focused===f.id?'lens-active':''}" data-action="observation-field" data-id="${esc(id)}" data-field="${esc(f.id)}" aria-label="${done?'Examinado: '+esc(f.value):f.kind==='source'?'Examinar sello de la fuente':'Enfocar detalle '+(j+1)}" ${done?'disabled':''}><span class="observation-figure">${observationArt(f,done)}${done?'':'<span class="lens-glass">'+lensIcon()+'</span>'}</span><small>${f.kind==='source'?'SELLO DE PROCEDENCIA':'DETALLE '+(j+1)}</small><strong>${done?esc(f.value):'Por enfocar'}</strong></button>`;}).join('')}</div><div class="observation-meter"><span style="width:${100*seen.length/fields.length}%"></span></div></div><p class="small">Los dibujos son esquemáticos; sólo las palabras del informe constituyen prueba. Un extracto aislado puede perder contexto.</p><button class="btn" data-action="observation-file" data-id="${esc(id)}" ${ready?'':'disabled'}>Archivar el informe completo</button><button class="btn ghost" data-action="observation-read" data-id="${esc(id)}">Leer informe directamente</button></div></div>`;
}

render();

