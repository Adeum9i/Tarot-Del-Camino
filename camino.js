(()=>{
const animate=()=>motionOn&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
// Page artwork and titles use the same room when a reading or a card opens.
const eyebrow = text=>`<div class="eyebrow">${text}</div>`;
const vista=(kicker,title,extra='',cls='')=>`<div class="vista ${cls}"><div>${eyebrow(kicker)}<h2>${title}</h2>${extra}</div></div>`;
const chapter=title=>`<h3 class="chapter">${title}</h3>`;
const dateLabel=stamp=>{
 const date=new Date(stamp+'T12:00:00');
 if(Number.isNaN(date.getTime()))return esc(stamp);
 return new Intl.DateTimeFormat(lang,{day:'numeric',month:'long',year:'numeric'}).format(date)
};
const cardName=id=>tr(cards[id][0],cards[id][1]);
const photo=(id,rev=false)=>`<span class="miniature ${rev?'inverted':''}" aria-hidden="true">${id===null||id<22?stillCard(id):suitCard(id,false)}</span>`;
const bundle=arr=>`<span class="bundle" aria-hidden="true">${arr.slice(0,3).map(d=>photo(d.id,d.rev)).join('')}</span>`;
const routeLink=(fn,image,title,sub)=>`<button class="routeLink" onclick="${fn}">${image}<span class="copy"><strong>${title}</strong><small>${sub}</small></span>${ico('arrow')}</button>`;
const signName=()=>tr(signs[zodiac()],esSigns[zodiac()]);
const crystalPic=mineralImage;
const line=(copy)=>`<div class="subline">${copy}</div>`;
// December wraps to Capricorn, just like January.
window.skyArt=(z,compact=false)=>signSky(z%12,animate(),compact);
const ornaments=()=>[
 ['','',true],
 ['✦ ☽ ✦',tr('Moon','Luna'),new Set(Object.values(gems)).size>=3],
 ['✧ ◇ ✧',tr('Crystal','Cristal'),new Set(Object.values(gems)).size>=15],
 ['☼ ✶ ☼',tr('Solar','Solar'),load('caminoAcademy',[]).length>=7],
 ['♛',tr('Crown','Corona'),new Set(Object.values(gems)).size>=60],
];
function crest(){
 const item=ornaments()[profile.crest||0];
 return item?.[0]&&item[2]?`<div aria-hidden="true" style="color:#ffe6ae;font-size:1.6rem;letter-spacing:.18em;text-shadow:0 0 12px #ffbc49">${item[0]}</div>`:'';
}
window.chooseCrest=i=>{
 if(!ornaments()[i]?.[2])return;
 profile.crest=i;save('caminoProfile',profile);settings('look')
};
function crestButtons(){
 const goal=['',tr('3 crystals','3 cristales'),tr('15 crystals','15 cristales'),tr('7 lessons','7 lecciones'),tr('60 crystals','60 cristales')];
 return `<h3>${tr('Home ornaments','Adornos de inicio')}</h3>`+ornaments().map(([icon,label,ok],i)=>
 `<button class="wide" ${ok?'':'disabled'} aria-pressed="${i===(profile.crest||0)}" onclick="chooseCrest(${i})">${i===(profile.crest||0)?'✓ ':''}${icon} ${label||tr('None','Ninguno')}${ok?'':' · '+goal[i]}</button>`).join('')
}
home=function(){
 window.rememberJourney?.();
 const z=zodiac();
 const row=(fn,title,symbol,status="")=>`<button class="pathRow" onclick="${fn}()"><span aria-hidden="true">${symbol}</span><div>${title}${status?`<small class="pathStatus">${status}</small>`:""}</div><b aria-hidden="true">›</b></button>`;
 render('home',`<div class="valley">${crest()}<h1>TAROT DEL CAMINO</h1><h2>${tr('Welcome','Hola')}, ${esc(profile.name)}</h2>${tr(signs[z],esSigns[z])} · ${caminoGuide.pathInfoButton()}</div>
 <h3>${tr('Daily rituals','Rituales diarios')}</h3>
 ${row('horoscope',tr('Daily Horoscope','Horóscopo diario'),skyArt(z,true))}
 ${row('dailyFlip',tr('Daily Tarot','Tarot diario'),cardArt(),daily?.date===dateKey()?tr('✓ Drawn today','✓ Carta revelada'):tr('Reveal your card','Revela tu carta'))}
 ${row('geode',tr('Daily Geode','Geoda diaria'),gemArt(crystals[0][4]),gems[dateKey()]!==undefined?tr('✓ Opened today','✓ Abierta hoy'):tr('Ready to open','Lista para abrir'))}
 <h3>${tr('Explore your path','Explora tu camino')}</h3>
 ${row('caminoPlus.academy',tr('Tarot Academy','Academia del tarot'),'✦',load('caminoAcademy',[]).length+' / '+cards.length)}
 ${row('readMenu',tr('Begin a reading','Iniciar lectura'),'✧')}
 ${row('collection',tr('Crystal collection','Colección de cristales'),'◇',new Set(Object.values(gems)).size+' / '+crystals.length)}
 <h3 id="games"><a class="gamesAll" href="games.html?lang=${lang}">${tr("View all","Ver todos")} ›</a>${tr('Mystic Games','Juegos Místicos')}</h3>
 ${row('pathGame','El Camino Místico','<i class="path-landscape"></i>')}
 ${row('matchGame','Crystal Match','<i class="path-crystal"></i>')}
 ${row('quizGame','Tarot Master',cardArt())}
 ${row('puzzleGame',tr('Tarot Jigsaw','Rompecabezas'),'<i class="path-puzzle"></i>')}
 ${row('sequenceGame',tr('Lantern Sequence','Secuencia de faroles'),'<i class="path-sequence"></i>')}
 <h3>${tr('Personal','Personal')}</h3>
 ${row('showJournal',tr('Your journal','Tu diario'),'✎')}
 ${row('caminoPlus.info',tr('Privacy & use','Privacidad y uso'),'ⓘ')}
 ${row('settings',tr('Voice & settings','Voz y ajustes'),'♫')}`);
};
welcome=function(){
 render('welcome',`<div class="arrival center">
 ${eyebrow(tr('Your sacred space','Tu espacio sagrado'))}
 <h2>${tr('Every soul has a path.','Cada alma tiene un camino.')}</h2>
 <p>${tr('Draw a daily card, explore your horoscope and collect 150 crystals as you learn tarot.','Saca tu carta del día, explora tu horóscopo y reúne 150 cristales mientras aprendes tarot.')}</p>
 <button class="wide primary" onclick="editProfile()">${tr('Begin your journey','Comienza tu camino')}</button>
 <button class="wide welcomeBackup" onclick="openBackup()">${ico('restore')} ${tr('Back up & restore','Copia y restauración')}</button>
 <button class="wide lang" onclick="lang=lang==='en'?'es':'en';welcome()">English / Español</button>
 </div>`)
};
// These positions and queries only live in the current window.
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const deckPlace={query:'',suit:0,y:0},journalPlace={query:'',y:0};
function rememberLists(){
 if($('#cardsearch'))Object.assign(deckPlace,{
  query:$('#cardsearch').value,
  suit:Number($('#suits [aria-pressed=true]').dataset.suit),y:window.scrollY
 });
 if($('#journalSearch'))Object.assign(journalPlace,{query:$('#journalSearch').value,y:window.scrollY})
}
let currentSpread=null,pausedReading=null;
window.visitTab=tab=>{
 rememberLists();
 if(page==='readMenu'&&document.body.dataset.room==='day'&&tab!==page)pausedReading=dailyView.pause();
 if(page==='readMenu'&&document.body.dataset.room==='reading'&&tab!==page){
  if($('#q')&&currentSpread)pausedReading={mode,picks:currentSpread,intention:$('#q').value,
   revealed:[...screen.querySelectorAll('.flip')].map(b=>b.disabled),y:window.scrollY};
  else if($('#entry'))pausedReading={mode,drawn,question,note:$('#entry').value,y:window.scrollY}
 }
 const views={home:'',readMenu:'readings',library:'cards',showJournal:'journal',settings:'profile'};
 const view=views[tab];
 const path=location.pathname+(view?'?view='+view:'');
 if(location.pathname+location.search+location.hash!==path)history.replaceState(null,'',path);
 if(tab==='library')return library(deckPlace.query,deckPlace.suit,page===tab&&$('#cardsearch')?0:deckPlace.y);
 if(tab==='showJournal')return showJournal(journalPlace.query,page===tab&&$('#journalSearch')?0:journalPlace.y);
 if(tab==='readMenu'&&pausedReading&&page!==tab){
  const saved=pausedReading;
  pausedReading=null;
  if(saved.day)return dailyView.resume(saved);
  mode=saved.mode;
  if(saved.picks)pickScreen(saved);
  else{
   drawn=saved.drawn;question=saved.question;
   result();$('#entry').value=saved.note
  }
  window.scrollTo(0,saved.y);
  return
 }
 ({home,readMenu,settings})[tab]()
};
library=function(query='',suit=0,scroll=0){
 const suits=[['All','Todas'],['Major','Mayores'],['Wands','Bastos'],['Cups','Copas'],['Swords','Espadas'],['Pentacles','Oros']];
 render('library',`${vista(tr('Living Arcana','Arcanos vivientes'),tr('The 78 cards','Las 78 cartas'))}
 <div class="deck-tools"><div class="search-field">${ico('search')}<input id="cardsearch" type="search" placeholder="${tr('Search by card or meaning','Busca una carta o significado')}" aria-label="${tr('Search cards','Buscar cartas')}"></div>
 <div class="filter-strip" id="suits">${suits.map((s,i)=>`<button data-suit="${i}">${tr(...s)}</button>`).join('')}</div></div>
 <div id="cardlist"></div>`);
 const search=$('#cardsearch');search.value=query;
 const fill=()=>{
  $('#suits').querySelectorAll('button').forEach((el,i)=>el.setAttribute('aria-pressed',i===suit));
  const term=fold(search.value.trim());
  $('#cardlist').innerHTML=cards.map((c,id)=>{
   const group=id<22?1:2+Math.floor((id-22)/14);
   if(suit&&suit!==group||!c.slice(0,4).some(x=>fold(x).includes(term)))return '';
   return `<button class="gallery-card" data-card="${id}">${photo(id)}<strong>${cardName(id)}</strong><small>${tr(c[2],c[3])}</small></button>`
  }).join('')||`<p role="status">${tr('No matching cards','No hay cartas coincidentes')}</p>`
 };
 const refresh=()=>{
  fill();
  const list=$('#cardlist'),tools=$('.deck-tools');
  if(list.getBoundingClientRect().top<tools.getBoundingClientRect().bottom)list.scrollIntoView({block:'start'})
 };
 search.oninput=refresh;
 $('#suits').onclick=e=>{const el=e.target.closest('button');if(el){suit=Number(el.dataset.suit);refresh()}};
 $('#cardlist').onclick=e=>{
  const el=e.target.closest('button');if(!el)return;
  rememberLists();
  cardDetail(Number(el.dataset.card),()=>library(deckPlace.query,deckPlace.suit,deckPlace.y))
 };
 fill();
 const active=$('#suits [aria-pressed=true]');
 if(active)$('#suits').scrollLeft=active.offsetLeft-$('#suits').offsetLeft-20;
 if(scroll)window.scrollTo(0,scroll)
};
cardDetail=function(id,back=library){
 const c=cards[id],r=readings[id];
 render('library',`<button id="deckBack" class="backlink">‹ ${back===settings?tr('Profile','Perfil'):tr('Cards','Cartas')}</button>
 <div class="center focus-panel panel">
 <div class="face">${cardArt(id)}</div>
 ${eyebrow(id<22?tr('Major Arcana','Arcanos mayores'):tr('Minor Arcana','Arcanos menores'))}
 <h2>${cardName(id)}</h2><p>${tr(c[2],c[3])}</p>
 <div class="meaning">${eyebrow(tr('Upright','Derecha'))}<p>${tr(r[0],r[1])}</p></div>
 <div class="meaning">${eyebrow(tr('Reversed','Invertida'))}<p>${tr(r[2],r[3])}</p></div>
 <div class="quote">${eyebrow(tr('Reflection','Reflexión'))}<p>${tr(r[4],r[5])}</p></div></div>`);
 $('#deckBack').onclick=()=>back===settings?settings('birth'):back();
 readingControl(true,false,id)
};
showJournal=function(query='',scroll=0,archive=false){
 openedJournal=-1;
 const visible=journal.map((j,i)=>({j,i})).filter(({j})=>archive?j.mode!==0:j.mode===0||j.note?.trim());
 const total=visible.length;
 const count=total===1?tr('1 saved reading','1 lectura guardada'):total+tr(' saved readings',' lecturas guardadas');
 const prompt=tr('Search cards, questions or notes','Busca cartas, preguntas o notas');
 render(archive?'readMenu':'showJournal',`${archive?`<button class="backlink" onclick="readMenu()">‹ ${tr('Readings','Lecturas')}</button>`+vista(tr('Readings','Lecturas'),tr('Saved spreads','Tiradas guardadas'),line(count)):vista(tr('Your reflections','Tus reflexiones'),tr('My journal','Mi diario'),line(count))}
 ${total?`<div class="search-field">${ico('search')}<input type="search" id="journalSearch" aria-label="${prompt}" placeholder="${prompt}" autocomplete="off"></div>
 <div id="entries">${visible.map(({j,i})=>`<button class="routeLink journal-open" onclick="journalDetail(${i})">
 ${bundle(j.drawn)}<span class="copy"><small class="stamp">${dateLabel(j.date)}</small><strong>${tr(...modes[j.mode])}</strong>
 <span class="names">${j.drawn.map(d=>cardName(d.id)).join(' · ')}</span>
 ${j.question?`<span class="intention">${esc(j.question)}</span>`:''}
 ${j.note?`<span class="note-label">${ico('quill')}${tr('Reflection saved','Reflexión guardada')}</span>`:''}</span>${ico('arrow')}</button>`).join('')}</div>
 <p id="noEntries" role="status" hidden>${tr('No readings match your search.','No hay lecturas que coincidan con tu búsqueda.')}</p>`:
 `<div class="panel blank center">${ico('quill')}<h3>${tr('Your first entry','Tu primera entrada')}</h3>
 <p>${tr('Save your daily card or write a note on a spread to see it here.','Guarda tu carta diaria o escribe una nota en una tirada para verla aquí.')}</p>
 <button class="wide primary" onclick="dailyFlip()">${tr('Daily Tarot','Tarot diario')}</button></div>`}`);
 if(!total)return;
 const search=$('#journalSearch'),entries=[...$('#entries').children];
 const terms=visible.map(({j})=>fold([j.date,dateLabel(j.date),...modes[j.mode],j.question,j.note,...j.drawn.map(d=>cards[d.id].slice(0,2).join(' '))].join(' ')));
 search.value=query;
 search.oninput=()=>{
  const term=fold(search.value.trim());
  entries.forEach((el,i)=>el.hidden=!terms[i].includes(term));
  $('#noEntries').hidden=entries.some(el=>!el.hidden)
 };
 search.oninput();window.scrollTo(0,scroll)
};
collection=function(){
 const dates=Object.keys(gems).sort().reverse();
 render('collection',`${vista(tr('Your treasures','Tus tesoros'),tr('Crystal collection','Colección de cristales'),line(new Set(Object.values(gems)).size+' / '+crystals.length+' '+tr('discovered','descubiertos')))}
 <p class="muted">${tr('Discover all '+crystals.length+' before the next collection cycle begins.','Descubre los '+crystals.length+' antes de empezar otro ciclo.')}</p>
 ${dates.length?`<div class="specimens">${dates.map(date=>{
  const id=gems[date],c=crystals[id];
  return `<button onclick="crystalDetail('${date}')">${crystalPic(id)}<strong>${tr(c[0],c[1])}</strong><small>${tr(c[2],c[3])}</small><small>${journeyStats.rarity(id)} · ${dateLabel(date)}</small></button>`
 }).join('')}</div>`:`<div class="panel blank center">${crystalPic(0)}<p>${tr('Open your first Daily Geode to begin your collection.','Abre tu primera geoda diaria para iniciar tu colección.')}</p></div>`}
 <button class="wide primary" onclick="geode()">${tr('Daily Geode','Geoda del día')}</button>`);
 document.body.dataset.room='gems'
};
// The five main tabs stay fixed. Group secondary controls inside Profile.
Object.assign(icons, {
 audio: '<path d="M3 10h3l5-5v14l-5-5H3zM15 8q4 4 0 8M18 5q7 7 0 14"/>',
 globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
 privacy: '<path d="M12 2 4 5v6c0 5 4 9 8 11 4-2 8-6 8-11V5zM8 12l3 3 5-6"/>',
 award: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H3q0 6 5 6m9-6h4q0 6-5 6m-4 2v5m-5 1h10"/>'
});
const prefTitle=(icon,title,hint='')=>`${ico(icon)}<span>${title}</span>${hint?`<small>${hint}</small>`:''}${ico('arrow','mini-icon chevron')}`;
const pref=(key,icon,title,body,hint='')=>`<details id="pref-${key}"><summary>${prefTitle(icon,title,hint)}</summary><div class="pref-body">${body}</div></details>`;
const prefLink=(action,icon,title)=>`<button class="pref-link" onclick="${action}">${prefTitle(icon,title)}</button>`;
const toggleRow=(id,title,on,info='')=>`<label class="switchrow"><span>${title}${info?`<small>${info}</small>`:''}</span><input id="${id}" type="checkbox" ${on?'checked':''}></label>`;

function achievements(){
 const countIds=key=>Object.keys(load(key,{})).length;
 const learned=new Set(load('caminoQuizJournalV1',[]).filter(x=>x.ok).map(x=>x.id)).size;
 const entries=[
  ['pathGame','El Camino Místico',load('caminoKeepsakes',[]).length,11,tr('treasures','tesoros')],
  ['matchGame','Crystal Match',countIds('caminoQuestStars'),18,tr('levels won','niveles ganados')],
  ['quizGame','Tarot Master',learned,78,tr('cards learned','cartas aprendidas')],
  ['puzzleGame',tr('Tarot Jigsaw','Rompecabezas'),countIds('caminoRestored'),66,tr('puzzles solved','puzles resueltos')],
  ['sequenceGame',tr('Lantern Sequence','Secuencia de faroles'),load('caminoSequenceV1',{}).best||0,6,tr('rounds cleared','rondas superadas')]
 ];
 return entries.map(([fn,title,n,total,unit])=>`<button class="stat-link" onclick="${fn}()"><span>${title}<small>${n} / ${total} ${unit}</small><progress value="${n}" max="${total}" aria-label="${title}"></progress></span>${ico('arrow')}</button>`).join('');
}
const recordedVoices = {en:['Charlotte','Connor'],es:['Violeta','Diego']};
function selectedVoice(){
 const choices=recordedVoices[lang];
 const saved=load('reader-'+lang,'');
 return choices.includes(saved)?saved:choices[0];
}
function voiceHint(){
 return voiceOn?selectedVoice():tr('Off','Desactivada');
}
function audioPreferences(){
 const chosen=selectedVoice();
 return `${toggleRow('narration',tr('Narration','Narración'),voiceOn,tr('Card summaries, horoscopes and crystals','Resúmenes de cartas, horóscopos y cristales'))}
 <fieldset class="recordedVoices"><legend>${tr('Default narrator · English','Voz predeterminada · Español')}</legend>
 <div class="voices" id="story-voices">${recordedVoices[lang].map(n=>`<label><input type="radio" name="story" value="${n}" ${n===chosen?'checked':''}> ${n}</label>`).join('')}</div>
 <div class="voice-row"><button class="voice-test">${ico('audio')} ${tr('Preview voice','Probar voz')}</button><button class="voice-stop">${tr('Stop','Detener')}</button></div>
 <small role="status" class="clipStatus"></small>
 <label for="voice-speed">${tr('Reading speed','Velocidad de lectura')} · <output id="rate-value">${narrationRate()}×</output></label>
 <input id="voice-speed" type="range" min="0.75" max="1.25" step="0.05" value="${narrationRate()}">
 ${window.speechSynthesis && window.SpeechSynthesisUtterance ? toggleRow('deviceReading',tr('Device voice','Voz del dispositivo'),deviceReadingEnabled(),tr('Show a separate button to read the full tarot text aloud.','Mostrar un botón aparte para escuchar la lectura completa del tarot.')) : ''}
 </fieldset>
 ${toggleRow('geodeSound',tr('Geode sound','Sonido de geoda'),sound)}
 ${toggleRow('music',tr('Music throughout the app','Música en toda la app'),soundtrack.enabled)}
 <label for="volume">${tr('Music volume','Volumen de música')} · <output id="music-value">${soundtrack.volume}%</output></label>
 <input id="volume" type="range" min="0" max="100" value="${soundtrack.volume}">
 <label for="effects-volume">${tr('Game effects volume','Volumen de efectos de juego')} · <output id="effects-value">${load('caminoEffectsVolume',65)}%</output></label>
 <input id="effects-volume" type="range" min="0" max="100" value="${load('caminoEffectsVolume',65)}">`
}
function profilePage(){
 const z=zodiac(),a=astro[z%12],total=life();
 const birth=total>21?total%10+Math.floor(total/10):total;
 const ids=[birth,...(birth>9?[birth%10+Math.floor(birth/10)]:[])].filter(i=>i>=1&&i<=21);
 const facts=[[tr('Element','Elemento'),tr(a[0],a[1])]];
 const birthCards=`<div class="birth-list">${ids.map(id=>`<button onclick="cardDetail(${id},settings)">${photo(id)}<span><strong>${cardName(id)}</strong><small>${tr(cards[id][2],cards[id][3])}</small></span>${ico('arrow')}</button>`).join('')}</div>
 <p class="muted">${tr('These cards come from your life path number. Other tarot traditions may use a different method.','Estas cartas se basan en tu número de camino de vida. Otras tradiciones pueden usar otro método.')}</p>`;
 const appearance=`${crestButtons()}<button class="stat-link" onclick="draft={...profile};chooseTheme()"><span>${tr('Change theme','Cambiar tema')}<small>${tr(...themes[profile.theme||0].slice(0,2))}</small></span>${ico('arrow')}</button>
 ${toggleRow('motion',tr('Living motion','Movimiento vivo'),motionOn,tr('Cards, horoscopes and geodes','Cartas, horóscopos y geodas'))}`;
 const language=`<div id="languages">${[['en','English'],['es','Español']].map(([key,label])=>`<button lang="${key}" aria-pressed="${key===lang}">${label}</button>`).join('')}</div>`;
 const help=`<p>${tr('Your journal and games are saved on this device. Anyone using this browser or app can switch between its journeys.','Tu diario y tus juegos se guardan en este dispositivo. Quien use este navegador o app puede cambiar entre los caminos guardados.')}</p>
 <p>${tr('Use Back up & restore before switching browsers, installing the Home Screen app or clearing website data. Back up each journey separately and keep the files private.','Usa Copia y restauración antes de cambiar de navegador, instalar la app o borrar datos. Guarda una copia privada de cada camino.')}</p>
 <p>${tr('Tap the question mark in a game for instructions. Voice recordings may need an internet connection.','Toca el signo de interrogación en un juego para ver las instrucciones. Las grabaciones pueden requerir conexión a internet.')}</p>`;
 return `<div class="vista identity">${zodiacArt(z)}<div>${eyebrow(tr('Spiritual profile','Perfil espiritual'))}
 <h2>${esc(profile.name)}</h2>${line(signName()+' · '+dateLabel(profile.dob))}</div></div>
 <div class="lucky profile-facts" style="grid-template-columns:1fr 1fr">${facts.map(([k,v])=>`<div><small>${k}</small><h3>${v}</h3></div>`).join('')}<div class="pathCell">${caminoGuide.pathInfoButton(true)}</div></div>
 ${caminoPlus.chart()}<div class="preferences">
 ${prefLink('editProfile()','settings',tr('My information','Mis datos'))}
 ${pref('birth','library',tr('My birth cards','Mis cartas natales'),birthCards)}
 ${pref('games','award',tr('Achievements & treasures','Logros y tesoros'),journeyStats.panel()+achievements())}
 </div><div class="preferences">
 ${pref('sound','audio',tr('Voice & music','Voz y música'),audioPreferences(),voiceHint())}
 ${pref('look','spark',tr('Appearance','Apariencia'),appearance)}
 ${pref('language','globe',tr('Language','Idioma'),language,tr('English','Español'))}
 </div><div class="preferences">
 ${prefLink('openBackup()','backup',tr('Back up & restore','Copia y restauración'))}
 ${pref('privacy','privacy',tr('Privacy & help','Privacidad y ayuda'),help)}
 </div>`
}
settings=function(section=''){
 render('settings',profilePage());
 const sections=[...screen.querySelectorAll('.preferences details')];
 for(const current of sections){
  current.ontoggle=()=>{
   if(!current.open){if(current.id==='pref-sound')stopSpeech();return}
   for(const other of sections)if(other!==current)other.open=false;
   const top=current.getBoundingClientRect().top;
   if(top<0||top>window.innerHeight*.44)current.scrollIntoView({block:'start'})
  }
 }
 const selected=sections.find(el=>el.id==='pref-'+section);
 if(selected)selected.open=true;
 $('#languages').onclick=e=>{
  const next=e.target.closest('button')?.lang;
  if(!next||next===lang)return;
  lang=next;profile.lang=lang;save('caminoProfile',profile);
  settings('language');
  $('#languages [aria-pressed=true]').focus({preventScroll:true});
 };
 $('#geodeSound').onchange=e=>{sound=e.target.checked;save('caminoSound',sound)};
 const deviceReading=$('#deviceReading');
 const updateVoiceHint=()=>{
  $('#pref-sound summary small').textContent=voiceHint();
  if(deviceReading)deviceReading.disabled=!voiceOn
 };
 if(deviceReading)deviceReading.onchange=e=>save('caminoDeviceReading',e.target.checked);
 updateVoiceHint();
 $('#narration').onchange=e=>{
  voiceOn=e.target.checked;
  save('caminoVoice',voiceOn);
  if(!voiceOn)stopSpeech();
  updateVoiceHint()
 };
 $('#motion').onchange=e=>{motionOn=e.target.checked;save('caminoMotion',motionOn);applyMotion()};
 $('#music').onchange=e=>{
  save('caminoMusic',e.target.checked);
  soundtrack.set(e.target.checked)
 };
 $('#effects-volume').oninput=e=>{
  const value=Number(e.target.value);
  save('caminoEffectsVolume',value);
  $('#effects-value').textContent=value+'%';
  soundtrack.effectLevel(value)
 };
 $('#volume').oninput=e=>{
  const value=Number(e.target.value);
  save('caminoMusicVolume',value);
  $('#music-value').textContent=value+'%';
  soundtrack.level(value)
 };
 const test=screen.querySelector('.voice-test');
 $('#story-voices').onchange=e=>{
  save('reader-'+lang,e.target.value);
  updateVoiceHint();
  test.click()
 };
 test.onclick=()=>playRecording([''],test);
 screen.querySelector('.voice-stop').onclick=()=>stopSpeech();
 $('#voice-speed').oninput=e=>{
  save('caminoRate-'+lang,Number(e.target.value));
  $('#rate-value').textContent=e.target.value+'×';
  if(player)player.playbackRate=narrationRate()/.9
 };
};
// Resolve local civil time on the birth date. Ambiguous or skipped hours stay approximate.
function localOffset(day,clock,zone) {
 if(!clock||!zone)return;
 try {
  const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const instant=Date.parse(day+'T'+clock+':00Z');
  function wall(ms){
   const x=Object.fromEntries(fmt.formatToParts(ms).map(p=>[p.type,p.value]));
   return Date.UTC(+x.year,+x.month-1,+x.day,+x.hour,+x.minute);
  }
  const options=new Set([-1,0,1].map(n=>{
   const probe=instant+n*86400000;
   return (wall(probe)-probe)/60000;
  }));
  const matches=[...options].filter(v=>v>=-720&&v<=840&&wall(instant-v*60000)===instant);
  if(matches.length===1)return matches[0];
 }catch{}
}
let cityList;
function cityPicker(form,prior){
 const input=form.elements.birthPlace,box=$('#cityMatches'),hint=$('#cityHint');
 const norm=s=>fold(s.trim());
 const find=()=>cityList?.find(c=>c[0]===input.value.trim());
 form.birthData=f=>{
  const same=prior&&prior.birthPlace===input.value.trim();
  const unchanged=same&&prior.birthTime===f.get('birthTime')&&prior.dob===f.get('dob');
  if(unchanged&&(prior.utcMinutes!=null||prior.latitude!=null))
   return Object.fromEntries(['utcMinutes','latitude','longitude'].filter(k=>prior[k]!=null).map(k=>[k,prior[k]]));
  const match=find();
  if(!match)return {};
  const utcMinutes=localOffset(f.get('dob'),f.get('birthTime'),match[3]);
  return {latitude:match[1],longitude:match[2],...(utcMinutes==null?{}:{utcMinutes})};
 };
 function suggest(){
  box.replaceChildren();hint.textContent='';
  const q=norm(input.value);
  if(q.length<2||!cityList)return;
  if(find()){hint.textContent=tr('✓ City selected','✓ Ciudad seleccionada');return}
  for(const city of cityList){
   if(!city[5].startsWith(q)&&!city[4].startsWith(q))continue;
   const b=document.createElement('button');
   b.className='wide';b.type='button';b.textContent=city[0];
   b.onclick=()=>{input.value=city[0];suggest();input.focus()};
   box.append(b);
   if(box.childElementCount===5)break;
  }
  hint.textContent=box.childElementCount?tr('Select a match above.','Elige una coincidencia arriba.'):tr('No match. Your city can still be saved as a note.','Sin coincidencias. Puedes guardar tu ciudad como nota.');
 }
 input.oninput=suggest;
 if(!cityList)fetch('cities.json?v=1').then(r=>r.json()).then(rows=>{
  cityList=rows.map(c=>[...c.slice(0,4),norm(c[4]),norm(c[0])]);
  if(form.isConnected&&input.value!==input.defaultValue)suggest();
 }).catch(()=>{hint.textContent=tr('City search unavailable. Your birthday still works.','Búsqueda de ciudades no disponible. Tu fecha de nacimiento sigue funcionando.')});
}
const oldEdit=editProfile;
editProfile=function(fresh=false){
 stopSpeech();
 // The original form reads the current profile to prefill the birthday picker.
 const current=profile;
 if(fresh)profile=null;
 try{oldEdit()}finally{profile=current}
 document.body.dataset.room='edit';
 screen.querySelector('h2').outerHTML=vista(tr('About you','Sobre ti'),tr('Your profile','Tu perfil'));
 const form=$('#pf');
 cityPicker(form,fresh?null:current);
 if(fresh)form.dataset.fresh='true';
 form.classList.add('panel');
 form.elements.dob.insertAdjacentHTML('afterend',`<p id="birthHint" style="font-size:14px;line-height:1.5;color:var(--soft);margin:8px 0 16px">${tr('Your birthday sets your sign. Add birth details for a more precise chart, now or later. Your profile stays in this browser.','Tu fecha de nacimiento determina tu signo. Añade más datos ahora o después para precisar tu carta natal. Tu perfil se guarda en este navegador.')}</p>`);
 form.elements.dob.setAttribute('aria-describedby','birthHint');
 for (const el of form.querySelectorAll('[name]')){
   if(el.name==='dob')continue;
   el.id='profile-'+el.name;
   el.previousElementSibling.htmlFor=el.id
 }
 const submit=form.querySelector('button:not([type=button])');submit.classList.add('wide');
 if(profile&&!fresh)submit.textContent=tr('Save changes','Guardar cambios');
 form.insertAdjacentHTML('afterend',`<button class="wide" onclick="${fresh?'chooseJourney':profile?'settings':'welcome'}()">${tr('Back','Volver')}</button>`)
};
chooseTheme=function(){
 const fresh=$('#pf')?.dataset.fresh==='true';
 if(profile&&$('#pf')&&!fresh){
  profile=draft;
  save('caminoProfile',profile);
  return settings()
 }
 if(fresh)draft.theme=0;
 render('settings',`${vista(tr('Make it yours','Hazlo tuyo'),tr('Choose your realm','Elige tu reino'))}
 <div class="grid worlds">${themes.map((theme,i)=>`<button class="theme-tile realm-${i}" style="--base:${palettes[i][0]};--label:${palettes[i][1]}" onclick="${fresh?'saveNewJourney':'finish'}(${i})">
 <span class="swatches">${palettes[i].slice(0,3).map(c=>`<i style="background:${c}"></i>`).join('')}</span><strong>${tr(theme[0],theme[1])}</strong>${draft.theme===i?ico('check'):''}</button>`).join('')}</div>
 <p class="muted">${tr('You can change your theme anytime.','Puedes cambiar tu tema cuando quieras.')}</p>
 ${fresh||profile?`<button class="wide" onclick="${fresh?'chooseJourney()':"settings('look')"}">${tr('Cancel','Cancelar')}</button>`:''}`)
 if(fresh)$('#nav').replaceChildren();
};

const gameLink=game=>location.href='games.html?lang='+encodeURIComponent(lang)+'#'+game;
window.pathGame=()=>gameLink('path');
window.matchGame=()=>gameLink('match');
window.quizGame=()=>gameLink('quiz');
window.puzzleGame=()=>gameLink('puzzle');
window.sequenceGame=()=>gameLink('sequence');
const dailyView=createDailyView({photo,cardName,signName,readingControl,animate});
window.dailyFlip=()=>{pausedReading=null;dailyView.open()};
modes[6]=['Quick Flip','Carta rápida'];contexts[6]=contexts[0];
modes[7]=['Celtic Cross','Cruz celta'];
contexts[7]=contexts[1];
const spreads=[
 ['Today','Hoy'],
 ['Past|Present|Future','Pasado|Presente|Futuro'],
 ['You|Connection|Potential','Tú|Vínculo|Potencial'],
 ['Situation|Challenge|Opportunity','Situación|Reto|Oportunidad'],
 ['Energy|Lessons|Obstacles|Healing|Direction','Energía|Lecciones|Obstáculos|Sanación|Rumbo'],
 ['Situation|Hidden influence|Advice','Situación|Influencia oculta|Consejo'],
 ['Your card','Tu carta'],
 ['Situation|Challenge|Roots|Recent past|Aim|Next step|Your stance|Outside influences|Hopes and fears|Possible outcome','Situación|Reto|Raíces|Pasado reciente|Meta|Próximo paso|Tu postura|Influencias externas|Deseos y temores|Posible resultado']
];
const roles=i=>tr(...spreads[i]).split('|');
function synthesis(){
 const ideas=drawn.map(d=>{
  return readingTheme(d).toLowerCase();
 });
 const [a,b,c,d,e,f,g,h,i,j]=ideas;
 const lines={
  1:[`Your past points to ${a}. Where do you see its influence on ${b} today? Try one small step toward ${c} this week.`,`Tu pasado señala ${a}. ¿Cómo influye en ${b} hoy? Da un pequeño paso hacia ${c} esta semana.`],
  2:[`You bring ${a} to this connection. Talk about ${b} together and ask what ${c} might look like for each of you.`,`Aportas ${a} a este vínculo. Hablen de ${b} y de lo que podría significar ${c} para cada uno.`],
  3:[`At work, ${a} sets the scene. The challenge involves ${b}. What could you try in your next project to explore ${c}?`,`En el trabajo destaca ${a}. El reto gira en torno a ${b}. ¿Qué puedes probar en tu próximo proyecto para explorar ${c}?`],
  4:[`Your energy points to ${a}, with a lesson in ${b}. When ${c} gets in the way, make space for ${d}. What daily practice would help you explore ${e}?`,`Tu energía señala ${a} y la lección trata de ${b}. Si surge un obstáculo en torno a ${c}, deja espacio para ${d}. ¿Qué práctica diaria te ayudaría a explorar ${e}?`],
  5:[`Look at your question through the lens of ${a}. If ${b} has been shaping your choices quietly, how would you act on the advice about ${c}?`,`Mira tu pregunta desde la perspectiva de ${a}. Si ${b} ha influido en tus decisiones, ¿cómo aplicarías el consejo sobre ${c}?`],
  7:[`The tension between ${a} and ${b} has roots in ${c}. Consider how ${d} shaped your goal of ${e}. Your next step involves ${f}. Compare your own focus on ${g} with the outside influence of ${h}. How might your feelings about ${i} affect the possibility of ${j}?`,`La tensión entre ${a} y ${b} tiene raíces en ${c}. Piensa en cómo ${d} influyó en tu meta de ${e}. Tu próximo paso implica ${f}. Compara tu enfoque en ${g} con la influencia externa de ${h}. ¿Cómo afectan tus emociones sobre ${i} a la posibilidad de ${j}?`]
 };
 return tr(...lines[mode])
}
readMenu=function(){
 pausedReading=null;
 const spreadsList=[
 [6,[0],tr('One card for a moment of clarity','Una carta para aclarar tus ideas')],
 [3,[1,7],tr('Situation, challenge, opportunity','Situación, reto, oportunidad')],
 [2,[6,3],tr('You, connection, potential','Tú, vínculo, potencial')],
 [1,[9,10,17],tr('How your story is unfolding','Cómo evoluciona tu historia')],
 [4,[2,14,21],tr('Energy, lessons and direction','Energía, lecciones y rumbo')],
 [5,[18,11],tr('Hidden influences and advice','Influencias ocultas y consejo')],
 [7,[4,5,19],tr('A deeper look at your situation','Una mirada profunda a tu situación')]
 ];
 render('readMenu',`${vista(tr('Your tarot table','Tu mesa de tarot'),tr('Readings','Lecturas'))}
 ${journal.some(j=>j.mode!==0)?`<button class="wide" onclick="showJournal('',0,true)">${tr('Saved spreads','Tiradas guardadas')} ›</button>`:''}
 ${spreadsList.map(([id,art,description])=>{
 const n=roles(id).length;
 return `<button class="routeLink spreadChoice" onclick="start(${id})">
 ${bundle(art.map(id=>({id})))}<span class="copy"><small class="stamp">${n===1?tr('1 card','1 carta'):n+tr(' cards',' cartas')}</small><strong>${tr(...modes[id])}</strong>
 <small>${description}</small></span>${ico('arrow')}</button>`
 }).join('')}`)
};
pickScreen=function(saved=null){
 pausedReading=null;
 const positions=roles(mode),count=positions.length;
 const picks=saved?.picks||pool.slice(0,count).map(id=>({id,rev:Math.random()<.3}));
 render('readMenu',`${vista(tr("Your reading","Tu lectura"),tr(...modes[mode]),"","compact")}<label for="q">${tr('Your intention (optional)','Tu intención (opcional)')}</label><input id="q" maxlength="300"><div class="row spread${mode}">${picks.map((d,i)=>`<div><small>${count===1?'':mode===7?i+1:positions[i]}</small><button class="flip" aria-label="${tr('Flip','Voltear')} ${positions[i]}"><span>${cardArt()}</span><span></span></button></div>`).join('')}</div>
 <button id="all" class="primary">${count===1?tr('Flip card','Voltear carta'):tr('Reveal all','Revelar todas')}</button>
 <button onclick="readMenu()">${tr('Readings','Lecturas')}</button><div id="summary">${mode===7?positions.map((t,i)=>`<div>${i+1}. ${t}</div>`).join(''):''}</div>`);
 document.body.dataset.room='reading';const buttons=[...screen.querySelectorAll('.flip')],all=$('#all'),summary=$('#summary');
 currentSpread=picks;
 let finished=0;
 function flip(i,delay=0,restored=false){
 const el=buttons[i],d=picks[i];if(el.disabled)return;
 el.disabled=true;el.lastElementChild.innerHTML=cardArt(d.id);
 if(d.rev)el.lastElementChild.querySelector('svg').style.transform='rotate(180deg)';
 el.style.transition=!restored&&animate()?'transform .74s ease-in-out '+delay+'ms':'none';el.classList.add('turned');
 setTimeout(()=>{
 if(!el.isConnected||++finished<count)return;
 drawn=picks;question=$('#q').value;
 const row=screen.querySelector('.row');
 result();screen.querySelector('article')?.before(row);
 screen.querySelectorAll('article .face').forEach(e=>e.hidden=true);
 row.querySelectorAll('button').forEach((b,j)=>{b.disabled=false;b.onclick=()=>screen.querySelectorAll('article')[j].scrollIntoView({block:'start'})});
 },!restored&&animate()?delay+810:0)
 }
 buttons.forEach((b,i)=>b.onclick=()=>flip(i));
 all.onclick=()=>buttons.forEach((_,i)=>flip(i,370*i));
 if(saved){
  $('#q').value=saved.intention;
  saved.revealed.forEach((up,i)=>{if(up)flip(i,0,true)})
 }
};
// The four recorded catalogs share their numbering. Keep one audio element
// through the whole spread, and invalidate late callbacks on Stop or navigation.
let player=null,activeControl=null;
const cancel=stopSpeech;
function showPlayback(button,playing){
 button.setAttribute('aria-pressed',String(playing));
 if(button.dataset.label)button.textContent=playing?tr('Stop reading','Detener lectura'):button.dataset.label;
 const stop=button.closest('.dailyAudio')?.querySelector('.dailyStop');
 if(stop)stop.disabled=!playing
}
function setPlaying(button){
 soundtrack.duck(true);
 activeControl=button;
 showPlayback(button,true)
}
function resetReadingControl(){
 soundtrack.duck(false);
 if(!activeControl)return;
 const b=activeControl;
 activeControl=null;
 showPlayback(b,false);
 const status=screen.querySelector('.clipStatus');
 if(status)status.textContent=''
}
stopSpeech=function(){
 cancel();
 resetReadingControl();
 if(!player)return;
 const audio=player;
 player=null;
 audio.onended=audio.onerror=null;
 audio.pause();
 audio.removeAttribute('src');
 audio.load()
};
function playRecording(clips,button,voice=selectedVoice()){
 stopSpeech();
 const audio=player=new Audio();
 const status=screen.querySelector('.clipStatus');
 setPlaying(button);
 let pos=0;
 function fail(error){
  if(player!==audio)return;
  stopSpeech();
  if(status)status.textContent=error?.name==='NotAllowedError'?
    tr('Tap Listen to start playback.','Toca Escuchar para iniciar el audio.'):
    tr('Recording unavailable. Check your connection and try again.','Grabación no disponible. Revisa tu conexión e inténtalo de nuevo.')
 }
 function next(){
  if(player!==audio)return;
  if(pos===clips.length){stopSpeech();return}
  const id=clips[pos++];
  if(status&&id!==''&&id<78&&clips.length>2){
   status.textContent=pos+' / '+(clips.length-1)+' · '+cardName(id);
  }else if(status)status.textContent='';
  audio.src='audio/'+voice+id+'.mp3';
  audio.playbackRate=narrationRate()/.9;
  audio.play().catch(fail)
 }
 audio.onended=next;
 audio.onerror=fail;
 next()
}
// Both daily pages use the same saved per-language preference as Profile.
function dailyPlayer(kind,clips,anchor,device=''){
 if(!voiceOn)return;
 const chosen=selectedVoice();
 const options=recordedVoices[lang].map(name=>`<option ${name===chosen?'selected':''}>${name}</option>`).join('');
 const caption=kind==='daily'?tr('Card summary','Resumen de la carta'):tr('Horoscope summary','Resumen del horóscopo');
 anchor.insertAdjacentHTML('afterend',`<div class="read-tools dailyAudio" role="group" aria-label="${caption}">
   <div class="dailyBar">
    <span class="dailyVoice"><select aria-label="${tr('Narrator','Voz')}" id="dailyNarrator">${options}</select></span>
    <button id="readAloud" class="${kind}-listen" aria-pressed="false">
     <span class="startClip">${tr('Listen','Escuchar')}</span><span class="replayClip">${tr('Replay','Repetir')}</span>
    </button>
    <button class="dailyStop ${kind}-stop" disabled>${tr('Stop','Detener')}</button>
   </div>
   ${device}<small class="clipStatus" role="status"></small>
 </div>`);
 const bar=anchor.nextElementSibling;
 const voice=bar.querySelector('select'),listen=bar.querySelector('#readAloud');
 listen.onclick=()=>playRecording(clips,listen,voice.value);
 bar.querySelector('.dailyStop').onclick=()=>stopSpeech();
 voice.onchange=()=>{
  save('reader-'+lang,voice.value);
  if(activeControl===listen)listen.click();
  else bar.querySelector('.clipStatus').textContent=''
 };
 return listen
}
function recordingRow(kind,clips,anchor){
 if(!voiceOn)return;
 const label=tr('Listen','Escuchar')+' · '+selectedVoice();
 const html=`<div class="voice-row"><button class="primary ${kind}-listen">${label}</button><button class="${kind}-stop">${tr('Stop','Detener')}</button></div><small role="status" class="clipStatus"></small>`;
 if(anchor)anchor.insertAdjacentHTML('beforebegin',html);
 else screen.insertAdjacentHTML('beforeend',html);
 const button=screen.querySelector('.'+kind+'-listen');
 button.onclick=()=>playRecording(clips,button);
 screen.querySelector('.'+kind+'-stop').onclick=()=>stopSpeech();
 return button
}
// Each recording is a short overview. Only a separate, deliberate tap requests
// the existing full-text device reader for the personalized interpretation.
function readingControl(detail=false,dayPage=false,cardId){
 if(!voiceOn)return;
 const anchor=dayPage?$('#listenHere'):detail?$('#deckBack'):screen.querySelector('h2');
 const label=tr('Summary','Resumen')+' · '+selectedVoice();
 const fullLabel=tr('Full reading with device voice','Lectura completa con voz del dispositivo');
 const device=deviceReadingEnabled()&&window.speechSynthesis&&window.SpeechSynthesisUtterance?
  `<button id="fullReading" aria-pressed="false" data-label="${fullLabel}">${fullLabel}</button>`:'';
 // 0–77 are cards and 133–138 are the closing reflections for the six themes.
 const theme=mode===6?0:mode===7?1:mode;
 const clips=detail?[cardId]:[...drawn.map(d=>d.id),133+theme];
 if(dayPage)dailyPlayer('daily',clips,anchor,device);
 else{
  anchor.insertAdjacentHTML('afterend',`<div class="read-tools"><button id="readAloud" class="wide" aria-pressed="false" data-label="${label}">${label}</button>${device}<small class="clipStatus" role="status"></small></div>`);
  const summary=$('#readAloud');
  summary.onclick=()=>{
   if(activeControl===summary)return stopSpeech();
   playRecording(clips,summary)
  }
 }
 const button=$('#fullReading');
 if(!button)return;
 const status=screen.querySelector('.clipStatus');
 button.onclick=()=>{
  if(activeControl===button)return stopSpeech();
  status.textContent='';
  const selector=dayPage?'[data-say]':detail?'.focus-panel h2,.focus-panel .eyebrow,.focus-panel p':
    '#screen>h2,#screen>h2~p.muted,article .eyebrow,article h3,article .pill,article .section-head,article p,.woven h3,.woven p,label[for=entry],label[for=note]';
  const text=Array.from(screen.querySelectorAll(selector),el=>el.textContent.trim().replaceAll(' · ','. ').replace(/([^.!?…])$/,'$1.')).join('\n');
  stopSpeech();
  setPlaying(button);
  speakText(text,ok=>{
   resetReadingControl();
   if(!ok)status.textContent=tr('Device voice unavailable. Try the recorded summary.','Voz del dispositivo no disponible. Prueba el resumen grabado.')
  })
 }
}
window.addEventListener('pagehide',()=>stopSpeech());
const oldSky=horoscope;
horoscope=function(){
 oldSky();document.body.dataset.room='sky';document.body.dataset.skyDay=dateKey();const z=zodiac()%12,i=skyChart.calculate(dateKey(),profile.dob).theme;
 const sky=screen.querySelector('.horoscope-hero');
 sky.classList.add('zodiacHero');
 if(z===2)sky.classList.add('pisces');
 sky.style.setProperty('--sign-sky',signColors[z][2]);
 sky.style.setProperty('--sign-horizon',signColors[z][3]);
 sky.style.setProperty('--sign-size',Math.min(11,79/signName().length)+'cqw');
 const listen=dailyPlayer('horoscope',[108+i,121+z],screen.querySelector('.date-line'));
 if(listen)listen.click()
};
function refreshSky(){
 if(!document.hidden && document.body.dataset.room==='sky' && document.body.dataset.skyDay!==dateKey())horoscope()
}
document.addEventListener('visibilitychange',refreshSky);
setInterval(refreshSky,60000);
const questionFor=()=>tr('What stands out to you in this reading?','¿Qué te llama la atención de esta lectura?');
const showResults=result;
result=function(){
 showResults();document.body.dataset.room='reading';screen.querySelectorAll('article.panel').forEach((a,i)=>{
 a.querySelector('.quote')?.insertAdjacentHTML('beforebegin',`<p>${exploreCard(drawn[i])}</p>`);
 if(drawn.length>1)a.querySelector('.eyebrow').textContent=(i+1)+' · '+roles(mode)[i];
 });
 if(drawn.length>1)screen.querySelector('article:last-of-type').insertAdjacentHTML('afterend',`<section class="panel woven"><h3>${tr('Your cards together','Tus cartas en conjunto')}</h3><p>${esc(synthesis())}</p></section>`);
 readingControl();
 const saveButton=screen.querySelector('button[onclick="storeReading()"]');
 if(saveButton)saveButton.textContent=tr('Save spread','Guardar tirada');
 if(saveButton)saveButton.insertAdjacentHTML('beforebegin',`<div id="reflection" class="panel"><label for="entry">${questionFor()}</label><textarea rows="4" maxlength="2000" id="entry"></textarea></div>`)
};
const journalView=journalDetail;
journalDetail=function(i){
 rememberLists();
 if(journal[i]?.mode===0){
  openedJournal=i;
  dailyView.memory(i);
  screen.querySelectorAll('button[onclick="showJournal()"]').forEach(button=>button.onclick=()=>showJournal(journalPlace.query,journalPlace.y));
  return
 }
 const archived=page==='readMenu';
 journalView(i);
 const back=()=>showJournal(journalPlace.query,journalPlace.y,archived);
 const link=document.createElement('button');
 link.className='backlink';link.textContent='‹ '+(archived?tr('Saved spreads','Tiradas guardadas'):tr('Journal','Diario'));
 screen.prepend(link);
 link.onclick=back;
 const bottom=screen.querySelector('button[onclick="showJournal()"]');
 if(bottom){bottom.onclick=back;if(archived)bottom.textContent=tr('Saved spreads','Tiradas guardadas')}
 const update=screen.querySelector('button[onclick^="saveNote"]');
 if(update)update.onclick=()=>{const empty=!$('#note').value.trim();saveNote(i);if(empty)showJournal('',0,true)};
 document.body.dataset.room='memory';$('#reflection')?.remove();const label=screen.querySelector('label[for=note]');if(label)label.textContent=questionFor()};
const saveResult=storeReading;
storeReading=function(){
 pausedReading=null;
 if(mode===0&&document.body.dataset.room==='day')return dailyView.store();
 const note=$('#entry')?.value||'';saveResult();
 const j=journal.find(x=>x.date===dateKey()&&x.mode===mode&&x.question===question&&JSON.stringify(x.drawn)===JSON.stringify(drawn));
 if(j&&!note.trim())return showJournal('',0,true);
 if(j&&note.trim()){j.note=j.note&&j.note!==note?j.note+'\n'+note:note;save('caminoJournal',journal);showJournal()}
};
function displayGem(id){
 const stage=screen.querySelector('.gem-stage');if(!stage)return;
 const panel=document.createElement('div');panel.className='turntable';stage.replaceWith(panel);
 panel.insertAdjacentHTML('beforeend',`<div class="sky"><canvas width="720" height="660" tabindex="0" aria-label="${esc(tr('Rotate crystal','Girar cristal'))}"></canvas></div><p>${tr('Swipe to rotate or tap Spin','Desliza para girar o toca Girar')}</p><button id="left" aria-label="${tr('Turn left','Girar a la izquierda')}">↶</button> <button id="auto">${tr('Spin','Girar')}</button> <button id="center">${tr('Reset','Centrar')}</button> <button id="right" aria-label="${tr('Turn right','Girar a la derecha')}">↷</button>`);
 const c=panel.querySelector('canvas'),ctx=c.getContext('2d'),faces=[],tau=Math.PI*2;
 let seed=82;const rand=()=> (seed=seed*16807%2147483647)/2147483647;
 const point=(a,r,z)=>[Math.cos(a)*r,Math.sin(a)*r*.92,z];
 function tri(a,b,d,h,s,l){faces.push({v:[a,b,d],h,s,l:l+rand()*11})}
 const texture=new Image();texture.src=id?isolated[id]:'media/amethyst.webp';
 let outline=[["3", "63"], ["11", "47"], ["17", "34"], ["25", "29"], ["30", "23"], ["36", "21"], ["40", "14"], ["54", "9"], ["62", "2"], ["69", "4"], ["83", "21"], ["85", "31"], ["98", "46"], ["96", "63"], ["88", "75"], ["80", "91"], ["60", "96"], ["40", "98"], ["22", "94"], ["10", "91"], ["5", "82"]].map(([x,y])=>[(x-50)/50,(y-50)*.01657]);
 function buildShell(){let prev;
 for(const [r,z] of [[0,-.86],[.4,-.79],[.72,-.61],[.92,-.35],[1,0]]){
 const ring=outline.map(([x,y])=>[x*r,y*r,z+(z&&r?rand()*.075:0)]);
 if(prev)ring.forEach((v,i)=>{const j=(i+1)%ring.length;tri(v,ring[j],prev[i],29,22,32);tri(prev[i],prev[j],ring[j],25,17,30)});
 prev=ring}
 }buildShell();let yaw=0,tilt=0,spin=false,drag=null;
 function front(C,S,A,B){
 if(!texture.naturalWidth)return;
 ctx.save();ctx.setTransform(295*C,295*S*B,0,295*A,360,330);ctx.beginPath();
 for(let [x,y] of outline)ctx.lineTo(x,y);ctx.closePath();ctx.clip();
 if(id)paintMineral(ctx,texture,id,-1,-.83,2,1.66);else ctx.drawImage(texture,153*911/255,249*911/255,70*911/255,58*911/255,-1,-.8285,2,1.657);
 ctx.restore()
 }
 function draw(){
 let C=Math.cos(yaw),S=Math.sin(yaw),A=Math.cos(tilt),B=Math.sin(tilt);
 let polys=faces.map(f=>{
 let v=f.v.map(([x,y,z])=>{let t=z*C-x*S;return [x*C+z*S,y*A-t*B,y*B+t*A]});
 return {v,f,z:v[0][2]+v[1][2]+v[2][2]}
 }).sort((a,b)=>a.z-b.z);
 ctx.clearRect(0,0,720,660);
 if(C*A<=0)front(C,S,A,B);for(let {v,f} of polys){
 let [a,b,d]=v,u=b.map((n,i)=>n-a[i]),w=d.map((n,i)=>n-a[i]),x=u[1]*w[2]-u[2]*w[1],y=u[2]*w[0]-u[0]*w[2],z=u[0]*w[1]-u[1]*w[0],m=(Math.hypot(x,y,z)||1)*Math.sign(z||1);
 let light=(-.45*x-.65*y+.6*z)/m,spark=Math.pow(Math.max(0,(-.28*x-.36*y+.89*z)/m),36);
 ctx.fillStyle=ctx.strokeStyle='hsl('+f.h+' '+f.s+'% '+(f.l-10+light*22+spark*40)+'%)';
 ctx.beginPath();for(let p of v)ctx.lineTo(360+p[0]*295,330+p[1]*295);ctx.closePath();ctx.fill();ctx.stroke()
 }if(C*A>0)front(C,S,A,B)}
 const auto=panel.querySelector('#auto');
 function stop(){spin=false;auto.textContent=tr('Spin','Girar')}
 function turn(dx,dy=0){stop();yaw+=dx;tilt+=dy;draw()}
 let raf;
 auto.onclick=()=>{if(spin)return stop();spin=true;auto.textContent=tr('Pause','Pausa');cancelAnimationFrame(raf);let last=performance.now();function tick(t){if(!spin||!c.isConnected)return;yaw+=Math.min(80,t-last)*.0008;last=t;draw();raf=requestAnimationFrame(tick)}raf=requestAnimationFrame(tick)};
 c.onpointerdown=e=>{stop();drag=[e.clientX,e.clientY];try{c.setPointerCapture(e.pointerId)}catch{}};
 c.onpointermove=e=>{if(drag){turn((e.clientX-drag[0])*.014,(drag[1]-e.clientY)*.014);drag=[e.clientX,e.clientY]}};
 c.onpointerup=c.onpointercancel=c.onlostpointercapture=()=>drag=null;
 c.style.userSelect='none';c.style.webkitTouchCallout='none';
 c.addEventListener('touchstart',e=>{e.preventDefault();stop();drag=[e.touches[0].clientX,e.touches[0].clientY]},{passive:false});
 c.addEventListener('touchmove',e=>{e.preventDefault();if(drag)c.onpointermove(e.touches[0])},{passive:false});
 c.addEventListener('touchend',()=>drag=null);
 c.onkeydown=e=>{let p={ArrowLeft:[-.3],ArrowRight:[.3],ArrowUp:[0,.3],ArrowDown:[0,-.3]}[e.key];if(p){e.preventDefault();turn(...p)}};
 panel.querySelector('#left').onclick=()=>turn(-.45);panel.querySelector('#right').onclick=()=>turn(.45);panel.querySelector('#center').onclick=()=>turn(-yaw,-tilt);
 texture.onload=()=>{
 if(id){
 const tmp=document.createElement('canvas');tmp.width=tmp.height=128;
 const t=tmp.getContext('2d');paintMineral(t,texture,id,0,0,128,128);
 const pixels=t.getImageData(0,0,128,128).data;
 outline=Array.from({length:64},(_,i)=>{
 let x=Math.cos(i*tau/64),y=Math.sin(i*tau/64),r=63;
 while(r>9&&pixels[4*(Math.floor(64+x*r)+128*Math.floor(64+y*r))+3]<100)r--;
 return [x*r/64,y*r*.83/64]});
 faces.length=0;buildShell()
 }
 draw()
 };if(animate())c.style.animation='hoverGem 2.2s ease-in-out infinite alternate';draw()
}
function mount(id){
 displayGem(id);
 if(id<30) return recordingRow('crystal',[78+id],screen.querySelector('.detail-actions'));
 if(voiceOn && deviceReadingEnabled() && window.speechSynthesis){
   const button=recordingRow('crystal',[],screen.querySelector('.detail-actions'));
   button.textContent=tr('Device voice','Voz del dispositivo');
   button.onclick=()=>{
     stopSpeech();
     setPlaying(button);
     speakText(crystalMessage(crystals[id]),resetReadingControl)
   }
 }
}
const dailyGem=gemScreen,detail=crystalDetail;
gemScreen=function(a){dailyGem(a);document.body.dataset.room='geode';if(hits===3){
 screen.querySelector('.crystal-hero')?.insertAdjacentHTML('beforeend',journeyStats.reward(dateKey()));
 mount(gems[dateKey()]??gemId())
}};
crystalDetail=function(date){detail(date);if(gems[date]!==undefined){document.body.dataset.room='gemDetail';screen.querySelector('.crystal-hero')?.insertAdjacentHTML('beforeend',journeyStats.reward(date));mount(gems[date])}};
})();
