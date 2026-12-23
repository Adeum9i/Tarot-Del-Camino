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
const crystalPic=i=>`<img class="crystal-pic" src="${isolated[i]}" alt="">`;
const line=(copy)=>`<div class="subline">${copy}</div>`;
home=function(){
 window.rememberJourney?.();
 const z=zodiac();
 const row=(fn,title,symbol)=>`<button class="pathRow" onclick="${fn}()"><span aria-hidden="true">${symbol}</span>${title}<b aria-hidden="true">›</b></button>`;
 render('home',`<div class="valley"><h1>TAROT DEL CAMINO</h1><h2>${tr('Welcome','Hola')}, ${esc(profile.name)}</h2>${tr(signs[z],esSigns[z])} · ${tr('Life path','Camino de vida')} ${life()}</div>
 <h3>${tr('Daily rituals','Rituales diarios')}</h3>
 ${row('horoscope',tr('Daily Horoscope','Horóscopo diario'),skyArt(z))}
 ${row('dailyFlip',tr('Daily Tarot','Tarot diario'),cardArt())}
 ${row('geode',tr('Daily Geode','Geoda diaria'),gemArt(crystals[0][4]))}
 <h3>${tr('Explore your path','Explora tu camino')}</h3>
 ${row('readMenu',tr('Begin a reading','Iniciar lectura'),'✧')}
 ${row('collection',tr('Crystal collection','Colección de cristales'),'◇')}
 <h3 id="games">${tr('Mystic Games','Juegos Místicos')}</h3>
 ${row('pathGame','El Camino Místico','<i class="path-landscape"></i>')}
 ${row('matchGame','Crystal Match','<i class="path-crystal"></i>')}
 ${row('quizGame','Tarot Master',cardArt())}
 ${row('puzzleGame',tr('Tarot Jigsaw','Rompecabezas'),'<i class="path-puzzle"></i>')}
 <h3>${tr('Personal','Personal')}</h3>
 ${row('showJournal',tr('Your journal','Tu diario'),'✎')}
 ${row('settings',tr('Voice & settings','Voz y ajustes'),'♫')}`);
};
welcome=function(){
 render('welcome',`<div class="arrival center">
 ${eyebrow(tr('Your sacred space','Tu espacio sagrado'))}
 <h2>${tr('Every soul has a path.','Cada alma tiene un camino.')}</h2>
 <p>${tr('Discover yours through tarot, the stars and the magic of crystals.','Descubre el tuyo con el tarot, las estrellas y la magia de los cristales.')}</p>
 <button class="wide primary" onclick="editProfile()">${tr('Begin your journey','Comienza tu camino')}</button>
 <button class="wide welcomeBackup" onclick="openBackup()">${ico('restore')} ${tr('Back up & restore','Copia y restauración')}</button>
 <button class="wide lang" onclick="lang=lang==='en'?'es':'en';welcome()">English / Español</button>
 </div>`)
};
library=function(query='',suit=0,scroll=0){
 const suits=[['All','Todas'],['Major','Mayores'],['Wands','Bastos'],['Cups','Copas'],['Swords','Espadas'],['Pentacles','Oros']];
 render('library',`${vista(tr('Living Arcana','Arcanos vivientes'),tr('The 78 cards','Las 78 cartas'))}
 <div class="search-field">${ico('search')}<input id="cardsearch" type="search" placeholder="${tr('Search by card or meaning','Busca una carta o significado')}" aria-label="${tr('Search cards','Buscar cartas')}"></div>
 <div class="filter-strip" id="suits">${suits.map((s,i)=>`<button data-suit="${i}">${tr(...s)}</button>`).join('')}</div>
 <div id="cardlist"></div>`);
 const search=$('#cardsearch');search.value=query;
 const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const fill=()=>{
  $('#suits').querySelectorAll('button').forEach((el,i)=>el.setAttribute('aria-pressed',i===suit));
  const term=fold(search.value.trim());
  $('#cardlist').innerHTML=cards.map((c,id)=>{
   const group=id<22?1:2+Math.floor((id-22)/14);
   if(suit&&suit!==group||!c.slice(0,4).some(x=>fold(x).includes(term)))return '';
   return `<button class="gallery-card" data-card="${id}">${photo(id)}<strong>${cardName(id)}</strong><small>${tr(c[2],c[3])}</small></button>`
  }).join('')||`<p role="status">${tr('No matching cards','No hay cartas coincidentes')}</p>`
 };
 search.oninput=fill;
 $('#suits').onclick=e=>{const el=e.target.closest('button');if(el){suit=Number(el.dataset.suit);fill()}};
 $('#cardlist').onclick=e=>{
  const el=e.target.closest('button');if(!el)return;
  const y=window.scrollY;
  cardDetail(Number(el.dataset.card),()=>library(search.value,suit,y))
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
 $('#deckBack').onclick=()=>back();
 readingControl(true)
};
showJournal=function(){
 openedJournal=-1;
 const last=latestCrystalDate();
 const total=journal.length;
 const count=total===1?tr('1 saved reading','1 lectura guardada'):total+tr(' saved readings',' lecturas guardadas');
 render('showJournal',`${vista(tr('Your reflections','Tus reflexiones'),tr('My journal','Mi diario'),line(count))}
 ${total?journal.map((j,i)=>`<button class="routeLink journal-open" onclick="journalDetail(${i})">
 ${bundle(j.drawn)}<span class="copy"><small class="stamp">${dateLabel(j.date)}</small><strong>${tr(...modes[j.mode])}</strong>
 <span class="names">${j.drawn.map(d=>cardName(d.id)).join(' · ')}</span>
 ${j.question?`<span class="intention">${esc(j.question)}</span>`:''}
 ${j.note?`<span class="note-label">${ico('quill')}${tr('Reflection saved','Reflexión guardada')}</span>`:''}</span>${ico('arrow')}</button>`).join(''):
 `<div class="panel blank center">${ico('quill')}<h3>${tr('Your first entry','Tu primera entrada')}</h3>
 <p>${tr('Save a reading to keep the cards, your question and your notes together.','Guarda una lectura para reunir tus cartas, tu pregunta y tus notas.')}</p>
 <button class="wide primary" onclick="readMenu()">${tr('Begin a reading','Iniciar lectura')}</button></div>`}
 ${chapter(tr('Your crystals','Tus cristales'))}
 ${last?routeLink("crystalDetail('"+last+"')",crystalPic(gems[last]),tr(crystals[gems[last]][0],crystals[gems[last]][1]),dateLabel(last)):''}
 ${rowAction('collection()','collection',tr('Crystal collection','Colección de cristales'),tr('See your discoveries','Ver tus descubrimientos'))}`)
};
collection=function(){
 const dates=Object.keys(gems).sort().reverse();
 render('showJournal',`${vista(tr('Your treasures','Tus tesoros'),tr('Crystal collection','Colección de cristales'),line(new Set(Object.values(gems)).size+' / '+crystals.length+' '+tr('discovered','descubiertos')))}
 ${dates.length?`<div class="specimens">${dates.map(date=>{
  const id=gems[date],c=crystals[id];
  return `<button onclick="crystalDetail('${date}')">${crystalPic(id)}<strong>${tr(c[0],c[1])}</strong><small>${tr(c[2],c[3])}</small><small>${dateLabel(date)}</small></button>`
 }).join('')}</div>`:`<div class="panel blank center">${crystalPic(0)}<p>${tr('Open your first Daily Geode to begin your collection.','Abre tu primera geoda diaria para iniciar tu colección.')}</p></div>`}
 <button class="wide primary" onclick="geode()">${tr('Daily Geode','Geoda del día')}</button>`);
 document.body.dataset.room='gems'
};
window.profilePage=function(){
 const z=zodiac(),a=astro[z%12],total=life();
 const birth=total>21?total%10+Math.floor(total/10):total;
 const ids=[birth,...(birth>9?[birth%10+Math.floor(birth/10)]:[])].filter(i=>i>=1&&i<=21);
 const facts=[[tr('Element','Elemento'),tr(a[0],a[1])],[tr('Ruling planet','Planeta regente'),tr(a[2],a[3])],[tr('Life path','Camino de vida'),total]];
 return `<div class="vista identity">${zodiacArt(z)}<div>${eyebrow(tr('Spiritual profile','Perfil espiritual'))}
 <h2>${esc(profile.name)}</h2>${line(signName()+' · '+dateLabel(profile.dob))}</div></div>
 <div class="lucky profile-facts">${facts.map(([k,v])=>`<div><small>${k}</small><h3>${v}</h3></div>`).join('')}</div>
 ${rowAction('openBackup()','backup',tr('Back up & restore','Copia y restauración'),tr('Move your progress to the Home Screen or a new phone','Lleva tu progreso a la pantalla de inicio o a otro teléfono'))}
 ${chapter(tr('Your birth cards','Tus cartas natales'))}
 <div class="birth-list">${ids.map(id=>`<button onclick="cardDetail(${id},settings)">${photo(id)}<span><strong>${cardName(id)}</strong><small>${tr(cards[id][2],cards[id][3])}</small></span>${ico('arrow')}</button>`).join('')}</div>
 <p class="muted">${tr('These cards come from your life path number. Other tarot traditions may use a different method.','Estas cartas se basan en tu número de camino de vida. Otras tradiciones pueden usar otro método.')}</p>
 ${chapter(tr('Preferences','Preferencias'))}
 ${rowAction('editProfile()','settings',tr('Edit profile & language','Editar perfil e idioma'),tr('Name, birthday and language','Nombre, fecha de nacimiento e idioma'))}
 ${rowAction('draft={...profile};chooseTheme()','spark',tr('Change theme','Cambiar tema'),tr(...themes[profile.theme||0].slice(0,2)))}
 <div class="panel settings-row"><b>${tr('Geode sound','Sonido de geoda')}</b><button id="geodeSound" aria-pressed="${sound}">${sound?tr('On','Sí'):tr('Off','No')}</button></div>`
};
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
 if(fresh)form.dataset.fresh='true';
 form.classList.add('panel');
 for (const el of form.querySelectorAll('[name]')){
   if(el.name==='dob')continue;
   el.id='profile-'+el.name;
   el.previousElementSibling.htmlFor=el.id
 }
 const submit=form.querySelector('button');submit.classList.add('wide');
 form.insertAdjacentHTML('afterend',`<button class="wide" onclick="${fresh?'chooseJourney':profile?'settings':'welcome'}()">${tr('Back','Volver')}</button>`)
};
chooseTheme=function(){
 const fresh=$('#pf')?.dataset.fresh==='true';
 if(fresh)draft.theme=0;
 render('settings',`${vista(tr('Make it yours','Hazlo tuyo'),tr('Choose your realm','Elige tu reino'))}
 <div class="grid worlds">${themes.map((theme,i)=>`<button class="theme-tile realm-${i}" style="--base:${palettes[i][0]};--label:${palettes[i][1]}" onclick="${fresh?'saveNewJourney':'finish'}(${i})">
 <span class="swatches">${palettes[i].slice(0,3).map(c=>`<i style="background:${c}"></i>`).join('')}</span><strong>${tr(theme[0],theme[1])}</strong>${draft.theme===i?ico('check'):''}</button>`).join('')}</div>
 <p class="muted">${tr('You can change your theme anytime.','Puedes cambiar tu tema cuando quieras.')}</p>
 ${fresh?`<button class="wide" onclick="chooseJourney()">${tr('Cancel','Cancelar')}</button>`:''}`)
 if(fresh)$('#nav').replaceChildren();
};

const gameLink=game=>location.href='games.html?lang='+encodeURIComponent(lang)+'#'+game;
window.pathGame=()=>gameLink('path');
window.matchGame=()=>gameLink('match');
window.quizGame=()=>gameLink('quiz');
window.puzzleGame=()=>gameLink('puzzle');
window.dailyFlip=()=>start(0);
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
  const idea=tr(cards[d.id][2],cards[d.id][3]).toLowerCase();
  return d.rev?tr('a new perspective on ','otra perspectiva sobre ')+idea:idea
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
 ${spreadsList.map(([id,art,description])=>{
 const n=roles(id).length;
 return `<button class="routeLink spreadChoice" onclick="start(${id})">
 ${bundle(art.map(id=>({id})))}<span class="copy"><small class="stamp">${n===1?tr('1 card','1 carta'):n+tr(' cards',' cartas')}</small><strong>${tr(...modes[id])}</strong>
 <small>${description}</small></span>${ico('arrow')}</button>`
 }).join('')}`)
};
pickScreen=function(){
 const positions=roles(mode),count=positions.length;
 const picks=pool.slice(0,count).map(id=>({id,rev:Math.random()<.3}));
 render('readMenu',`${vista(tr("Your reading","Tu lectura"),tr(...modes[mode]),"","compact")}<label for="q">${tr('Your intention (optional)','Tu intención (opcional)')}</label><input id="q" maxlength="300"><div class="row spread${mode}">${picks.map((d,i)=>`<div><small>${count===1?'':mode===7?i+1:positions[i]}</small><button class="flip" aria-label="${tr('Flip','Voltear')} ${positions[i]}"><span>${cardArt()}</span><span></span></button></div>`).join('')}</div>
 <button id="all" class="primary">${count===1?tr('Flip card','Voltear carta'):tr('Reveal all','Revelar todas')}</button>
 <button onclick="readMenu()">${tr('Readings','Lecturas')}</button><div id="summary">${mode===7?positions.map((t,i)=>`<div>${i+1}. ${t}</div>`).join(''):''}</div>`);
 document.body.dataset.room='reading';const buttons=[...screen.querySelectorAll('.flip')],all=$('#all'),summary=$('#summary');
 let finished=0;
 function flip(i,delay=0){
 const el=buttons[i],d=picks[i];if(el.disabled)return;
 el.disabled=true;el.lastElementChild.innerHTML=cardArt(d.id);
 if(d.rev)el.lastElementChild.querySelector('svg').style.transform='rotate(180deg)';
 el.style.transition=animate()?'transform .74s ease-in-out '+delay+'ms':'none';el.classList.add('turned');
 setTimeout(()=>{
 if(!el.isConnected||++finished<count)return;
 drawn=picks;question=$('#q').value;
 if(mode===0){daily={date:dateKey(),drawn,question};save('caminoDaily',daily)}
 const row=screen.querySelector('.row');
 result();screen.querySelector('article')?.before(row);
 screen.querySelectorAll('article .face').forEach(e=>e.hidden=true);
 row.querySelectorAll('button').forEach((b,j)=>{b.disabled=false;b.onclick=()=>screen.querySelectorAll('article')[j].scrollIntoView({block:'start'})});
 },animate()?delay+810:0)
 }
 buttons.forEach((b,i)=>b.onclick=()=>flip(i));
 all.onclick=()=>buttons.forEach((_,i)=>flip(i,370*i))
};
let player;
const cancel=stopSpeech;
stopSpeech=function(){cancel();resetReadingControl();if(player){player.onended=null;player.pause();player=null}};
const name=()=>load('reader-'+lang,tr('Charlotte','Violeta'));
function play(list,fallback){
 stopSpeech();
 const audio=player=new Audio();
 function next(){
 if(player!==audio||!list.length)return;
 audio.src='audio/'+name()+list.shift()+'.mp3';audio.playbackRate=narrationRate()/.9;
 audio.play().catch(()=>{if(player===audio)speakText(fallback,true)})
 }
 audio.onended=next;next()
}

// Read the actual rendered interpretation in order, omitting artwork, controls and private notes.
function resetReadingControl(){
 const button=$('#readAloud');
 if(!button)return;
 button.textContent=button.dataset.label;
 button.setAttribute('aria-pressed','false');
}
function readingControl(detail=false){
 if(!voiceOn)return;
 const anchor=detail?$('#deckBack'):screen.querySelector('h2');
 const label=detail?tr('Listen to card','Escuchar carta'):tr('Listen to full reading','Escuchar lectura completa');
 anchor.insertAdjacentHTML('afterend',`<div class="read-tools"><button id="readAloud" class="wide" aria-pressed="false" data-label="${label}">${label}</button><small role="status"></small></div>`);
 const button=$('#readAloud'),status=button.nextElementSibling;
 button.onclick=()=>{
  if(button.getAttribute('aria-pressed')==='true')return stopSpeech();
  status.textContent='';
  const selector=detail?'.focus-panel h2,.focus-panel .eyebrow,.focus-panel p':
    '#screen>h2,#screen>h2~p.muted,article .eyebrow,article h3,article .pill,article .section-head,article p,.woven h3,.woven p,label[for=entry],label[for=note]';
  const text=Array.from(screen.querySelectorAll(selector),el=>el.textContent.trim().replaceAll(' · ','. ').replace(/([^.!?…])$/,'$1.')).join('\n');
  const finish=ok=>{
   resetReadingControl();
   if(!ok)status.textContent=tr('Voice unavailable. Check the tarot voice in Profile or try a different browser.','Voz no disponible. Revisa la voz del tarot en Perfil o prueba otro navegador.')
  };
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return finish(false);
  speakText(text,false,finish);
  if(!status.textContent){
   button.setAttribute('aria-pressed','true');
   button.textContent=tr('Stop reading','Detener lectura')
  }
 };
}
window.addEventListener('pagehide',()=>stopSpeech());
const oldPrefs=settings;
settings=function(){
 oldPrefs();
 const toggle=$('#geodeSound');
 toggle.onclick=()=>{sound=!sound;save('caminoSound',sound);toggle.textContent=sound?tr('On','Sí'):tr('Off','No');toggle.setAttribute('aria-pressed',sound)};
 screen.insertAdjacentHTML('beforeend',`<p class="muted device">${tr('Your data is saved here. Use Back up & restore before switching browsers, installing the app or clearing website data.','Tus datos se guardan aquí. Usa Copia y restauración antes de cambiar de navegador, instalar la app o borrar datos.')}</p>`);
 const menu=$('#narrator'),test=screen.querySelector('.voice-test');
 const box=document.createElement('div');
 box.className='voices';
 box.id='story-voices';box.setAttribute('role','radiogroup');box.setAttribute('aria-label',tr('Recorded voice for horoscopes and crystals','Voz grabada para horóscopos y cristales'));

 box.innerHTML=tr(['Charlotte','Connor'],['Violeta','Diego']).map(n=>`<label><input style="width:auto" type="radio" name="story" value="${n}" ${n===name()?'checked':''}> ${n}</label>`).join('');
 if(menu){
  const preview=()=>speakText(tr('A new path opens before you.','Un nuevo camino se abre ante ti.'),true);
  menu.onchange=()=>{save('caminoNarrator-'+lang,menu.value);preview()};
  test.parentNode.insertAdjacentHTML('beforebegin',`<div class="voice-row"><button id="previewTarot">${tr('Test tarot voice','Probar voz del tarot')}</button><button id="stopPreview">${tr('Stop','Detener')}</button></div>`);
  $('#previewTarot').onclick=preview;
  $('#stopPreview').onclick=()=>stopSpeech()
 }
 test.textContent=tr('Test recording','Probar grabación');
 test.parentNode.before(box);
 box.insertAdjacentHTML('beforebegin',`<label>${tr('Recorded voice for horoscopes and crystals','Voz grabada para horóscopos y cristales')}</label>`);
 for(const el of screen.querySelectorAll('.switchrow input[type=checkbox]'))el.setAttribute('aria-label',el.closest('.switchrow').querySelector('b,span').textContent);
 box.onchange=e=>{save('reader-'+lang,e.target.value);test.click()};
 test.onclick=()=>play([''],tr('At dusk, a single star appeared above the hills.','Al anochecer, una estrella apareció sobre las colinas.'))
};
const oldSky=horoscope;
horoscope=function(){
 oldSky();document.body.dataset.room='sky';const z=zodiac()%12,i=hashText(dateKey()+'|'+z)%dailyThemes.length;
 const b=screen.querySelector('.horoscope-listen');if(b)b.onclick=()=>play([108+i,121+z],screen.innerText)
};
const questionFor=()=>tr('What stands out to you in this reading?','¿Qué te llama la atención de esta lectura?');
const showResults=result;
result=function(){
 showResults();document.body.dataset.room='reading';screen.querySelectorAll('article.panel').forEach((a,i)=>{
 if(drawn.length>1)a.querySelector('.eyebrow').textContent=(i+1)+' · '+roles(mode)[i];
 });
 if(drawn.length>1)screen.querySelector('article:last-of-type').insertAdjacentHTML('afterend',`<section class="panel woven"><h3>${tr('Your cards together','Tus cartas en conjunto')}</h3><p>${esc(synthesis())}</p></section>`);
 readingControl();
 const saveButton=screen.querySelector('button[onclick="storeReading()"]');
 if(saveButton)saveButton.insertAdjacentHTML('beforebegin',`<div id="reflection" class="panel"><label for="entry">${questionFor()}</label><textarea rows="4" maxlength="2000" id="entry"></textarea></div>`)
};
const journalView=journalDetail;
journalDetail=function(i){journalView(i);document.body.dataset.room='memory';$('#reflection')?.remove();const label=screen.querySelector('label[for=note]');if(label)label.textContent=questionFor()};
const saveResult=storeReading;
storeReading=function(){
 const note=$('#entry')?.value||'';saveResult();
 const j=journal.find(x=>x.date===dateKey()&&x.mode===mode&&x.question===question&&JSON.stringify(x.drawn)===JSON.stringify(drawn));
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
 const texture=new Image();texture.src=id?isolated[id]:'amethyst.png';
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
 if(id)ctx.drawImage(texture,-1,-.83,2,1.66);else ctx.drawImage(texture,153*911/255,249*911/255,70*911/255,58*911/255,-1,-.8285,2,1.657);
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
 const t=tmp.getContext('2d');t.drawImage(texture,0,0,128,128);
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
 const b=screen.querySelector('.crystal-listen,.voice-row button');
 if(b)b.onclick=()=>play([78+id],crystalMessage(crystals[id]))
}
const dailyGem=gemScreen,detail=crystalDetail;
gemScreen=function(a){dailyGem(a);document.body.dataset.room='geode';if(hits===3)mount(gems[dateKey()]??gemId())};
crystalDetail=function(date){detail(date);if(gems[date]!==undefined){document.body.dataset.room='gemDetail';mount(gems[date])}};
})();
