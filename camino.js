(()=>{
const animate=()=>motionOn&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
const originalFrame=frame;
frame=function(){document.body.classList.remove('landing');originalFrame();document.body.classList.toggle('paper',profile?.theme===0&&page!=='settings')};
home=function(){
 const z=zodiac();
 const row=(fn,title,symbol)=>`<button class="pathRow" onclick="${fn}()"><span>${symbol}</span>${title}<b>›</b></button>`;
 render('home',`<div class="valley"><strong>TAROT DEL CAMINO</strong><h2>${tr('Welcome','Hola')}, ${esc(profile.name)}</h2>${tr(signs[z],esSigns[z])} · ${tr('Life path','Camino de vida')} ${life()}</div>
 <h3>${tr('Daily rituals','Rituales diarios')}</h3>
 ${row('horoscope',tr('Daily Horoscope','Horóscopo diario'),skyArt(z))}
 ${row('dailyFlip',tr('Daily Tarot','Tarot diario'),cardArt())}
 ${row('geode',tr('Daily Geode','Geoda diaria'),gemArt(crystals[0][4]))}
 <h3>${tr('Explore your path','Explora tu camino')}</h3>
 ${row('readMenu',tr('Begin a reading','Iniciar lectura'),'✧')}
 ${row('collection',tr('Crystal collection','Colección de cristales'),'◇')}
 <h3 id="games">${tr('Mystic Games','Juegos Místicos')}</h3>
 ${row('pathGame','El Camino Místico','<i style="width:44px;height:44px;background:url(el-camino.webp) center 18%/150%"></i>')}
 ${row('matchGame','Crystal Match','<i style="width:36px;height:36px;background:url(jewels.png) 0 0/300%"></i>')}
 ${row('quizGame','Tarot Master',cardArt())}
 <h3>${tr('Personal','Personal')}</h3>
 ${row('showJournal',tr('Your journal','Tu diario'),'✎')}
 ${row('settings',tr('Voice & settings','Voz y ajustes'),'♫')}`);
 document.body.classList.add('landing')
};
const gameLink=game=>location.href='games.html?lang='+encodeURIComponent(lang)+'#'+game;
window.pathGame=()=>gameLink('path');
window.matchGame=()=>gameLink('match');
window.quizGame=()=>gameLink('quiz');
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
 render('readMenu','<h2>'+tr('Begin a reading','Iniciar lectura')+'</h2>'+[6,3,2,1,4,5,7].map(i=>`<button class="pathRow" onclick="start(${i})">${tr(...modes[i])}<b>${roles(i).length>1?roles(i).length+tr(' cards',' cartas'):tr('1 card','1 carta')} ›</b></button>`).join(''))
};
pickScreen=function(){
 const positions=roles(mode),count=positions.length;
 const picks=pool.slice(0,count).map(id=>({id,rev:Math.random()<.3}));
 render('readMenu',`<h2>${tr(...modes[mode])}</h2><label for="q">${tr('Your intention (optional)','Tu intención (opcional)')}</label><input id="q" maxlength="300"><div class="row spread${mode}">${picks.map((d,i)=>`<div><small>${count===1?'':mode===7?i+1:positions[i]}</small><button class="flip" aria-label="${tr('Flip','Voltear')} ${positions[i]}"><span>${cardArt()}</span><span></span></button></div>`).join('')}</div>
 <button id="all" class="primary">${count===1?tr('Flip card','Voltear carta'):tr('Reveal all','Revelar todas')}</button>
 <button onclick="readMenu()">${tr('Readings','Lecturas')}</button><div id="summary">${mode===7?positions.map((t,i)=>`<div>${i+1}. ${t}</div>`).join(''):''}</div>`);
 const buttons=[...screen.querySelectorAll('.flip')],all=$('#all'),summary=$('#summary');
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
stopSpeech=function(){cancel();if(player){player.onended=null;player.pause();player=null}};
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
const oldPrefs=settings;
settings=function(){
 oldPrefs();const menu=$('#narrator'),test=screen.querySelector('.voice-test');
 const box=document.createElement('div');
 box.innerHTML=tr(['Charlotte','Connor'],['Violeta','Diego']).map(n=>`<label><input style="width:auto" type="radio" name="story" value="${n}" ${n===name()?'checked':''}> ${n}</label>`).join('');
 if(menu)menu.replaceWith(box);else test.parentNode.before(box);
 box.onchange=e=>{save('reader-'+lang,e.target.value);test.click()};
 test.onclick=()=>play([''],tr('At dusk, a single star appeared above the hills.','Al anochecer, una estrella apareció sobre las colinas.'))
};
const oldSky=horoscope;
horoscope=function(){
 oldSky();const z=zodiac()%12,i=hashText(dateKey()+'|'+z)%dailyThemes.length;
 const b=screen.querySelector('.horoscope-listen');if(b)b.onclick=()=>play([108+i,121+z],screen.innerText)
};
const questionFor=()=>tr('What stands out to you in this reading?','¿Qué te llama la atención de esta lectura?');
const showResults=result;
result=function(){
 showResults();screen.querySelectorAll('article.panel').forEach((a,i)=>{
 if(drawn.length>1)a.querySelector('.eyebrow').textContent=(i+1)+' · '+roles(mode)[i];
 const b=a.querySelector('.voice-row button');if(b)b.textContent=tr('Listen to summary','Escuchar resumen');if(b)b.onclick=()=>play([drawn[i].id,133+(mode===6?0:mode===7?1:mode)],a.innerText)
 });
 if(drawn.length>1)screen.querySelector('article:last-of-type').insertAdjacentHTML('afterend',`<section class="panel woven"><h3>${tr('Your cards together','Tus cartas en conjunto')}</h3><p>${esc(synthesis())}</p></section>`);
 const saveButton=screen.querySelector('button[onclick="storeReading()"]');
 if(saveButton)saveButton.insertAdjacentHTML('beforebegin',`<div id="reflection" class="panel"><label for="entry">${questionFor()}</label><textarea rows="4" maxlength="2000" id="entry"></textarea></div>`)
};
const journalView=journalDetail;
journalDetail=function(i){journalView(i);$('#reflection')?.remove();const label=screen.querySelector('label[for=note]');if(label)label.textContent=questionFor()};
const saveResult=storeReading;
storeReading=function(){
 const note=$('#entry')?.value||'';saveResult();
 const j=journal.find(x=>x.date===dateKey()&&x.mode===mode&&x.question===question&&JSON.stringify(x.drawn)===JSON.stringify(drawn));
 if(j&&note.trim()){j.note=j.note&&j.note!==note?j.note+'\n'+note:note;save('caminoJournal',journal);showJournal()}
};
function displayGem(id){
 const stage=screen.querySelector('.gem-stage');if(!stage)return;
 const panel=document.createElement('div');panel.className='turntable';stage.replaceWith(panel);
 panel.insertAdjacentHTML('beforeend',`<div class="sky"><canvas width="720" height="660" tabindex="0" aria-label="${esc(tr('Rotate crystal','Girar cristal'))}"></canvas></div><p>${tr('Swipe to rotate or tap Spin','Desliza para girar o toca Girar')}</p><button id="left" aria-label="Turn left">↶</button> <button id="auto">${tr('Spin','Girar')}</button> <button id="center">${tr('Reset','Centrar')}</button> <button id="right" aria-label="Turn right">↷</button>`);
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
gemScreen=function(a){dailyGem(a);if(hits===3)mount(gems[dateKey()]??gemId())};
crystalDetail=function(date){detail(date);if(gems[date]!==undefined)mount(gems[date])};
})();
