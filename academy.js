'use strict';
window.caminoPlus=(function caminoPlus(){
 const t=(en,es)=>tr(en,es), button=(action,label)=>`<button class="wide" onclick="caminoPlus.${action}">${label}</button>`;
 const back=()=>`<button class="backlink" onclick="home()">‹ ${t('Home','Inicio')}</button>`;
 const done=()=>new Set(load('caminoAcademy',[]));
 const name=id=>esc(t(cards[id][0],cards[id][1]));
 const academyTitle=()=>t('Tarot Academy','Academia del tarot');
 const day=()=>Date.parse(dateKey())/86400000;
 const week=()=>Math.floor((day()+3)/7);
function eventPanel(){
 const d=new Date(dateKey()+'T12:00:00Z'),month=d.getUTCMonth(),q=Math.floor(month/3);
 const titles=t(['Lantern festival','Garden of cups','Sunlit path','Crystal nights'],['Festival de faroles','Jardín de copas','Camino del sol','Noches de cristal']);
 const start=week()*7-3;
 const quiz=new Set(load('caminoQuizJournalV1',[]).filter(e=>{
   const x=new Date(e.date);
   const stamp=Date.UTC(x.getFullYear(),x.getMonth(),x.getDate())/86400000;
   return e.ok && stamp>=start && stamp<=day()
 }).map(e=>e.id)).size;
 const opened=Object.keys(gems).filter(k=>Date.parse(k)/86400000>=start && Date.parse(k)/86400000<=day()).length;
 const selected=(week()*13+q)%22;
 const tasks=[
  [t('Open geodes','Abre geodas'),opened,3,'geode'],
  [t('Different correct cards','Cartas distintas acertadas'),quiz,5,'quizGame'],
  [name(selected),done().has(selected)?1:0,1,'caminoPlus.study.bind(null,'+selected+')']
 ];
 const won=tasks.every(([,n,k])=>n>=k);
 return `<details class="panel"><summary>${won?'★':'☆'} ${titles[q]} · ${t('Weekly challenge','Reto semanal')}</summary>
  ${tasks.map(([label,n,k,fn])=>`<button class="wide" onclick="${fn}()">${label} · ${Math.min(n,k)}/${k}</button>`).join('')}
  ${won?`<div class="quote">${t('Festival reflection','Reflexión del festival')} · ${t(...readings[(week()+q)%78].slice(4))}</div>`:t('Complete all three to reveal the festival reflection. Resets on Monday.','Completa las tres metas para descubrir la reflexión del festival. Se reinicia el lunes.')}</details>`
}
 function academy(){
  const learned=done(), start=week()*7;
  const ids=Array.from({length:7},(_,i)=>(start+i)%78);
  const lessons=ids=>ids.map(i=>button(`study(${i})`,(learned.has(i)?'★ ':'☆ ')+name(i))).join('');
  const ranks=[1,3,7,14,22,36,50,65,78];
  render('library',back()+`<div class="panel"><h2>${academyTitle()}</h2>
   <p>${t('Read the image first. Name one detail that supports your interpretation, then compare both meanings.','Observa la imagen. Elige un detalle que apoye tu interpretación y compara los dos significados.')}</p>
   <progress value="${learned.size}" max="78"></progress> ${learned.size}/78
   <p>${t('Study milestones','Metas de estudio')} · ${ranks.map(n=>(learned.size>=n?'★':'☆')+n).join(' ')}</p>
   <a rel="noopener noreferrer" target="_blank" href="https://www.youtube.com/@TarotDelCamino">Tarot del Camino · YouTube ↗</a></div>${eventPanel()}
   <details class="panel" open><summary>${t('This week','Esta semana')} · ${ids.filter(i=>learned.has(i)).length}/7</summary>${lessons(ids)}</details>
   ${[0,22,36,50,64].map((n,j)=>`<details class="panel"><summary>${j?name(n):t('Major Arcana','Arcanos mayores')}</summary>${lessons(Array.from({length:j?14:22},(_,i)=>n+i))}</details>`).join('')}
   ${learned.size>=2?button('pair()',t('Practice a pair','Practica con dos cartas')):t('Pass two lessons to unlock pair practice.','Supera dos lecciones para practicar combinaciones.')}`)
 }
 function pair(){
  const ids=[...done()];if(ids.length<2)return academy();
  const a=ids.splice(Math.floor(Math.random()*ids.length),1)[0],b=ids[Math.floor(Math.random()*ids.length)];
  render('library',button('academy()',academyTitle())+`<div class="panel"><h2>${name(a)} + ${name(b)}</h2>
   <p>${t('What does the first card invite you to try? How could the second card complicate that choice?','¿Qué te invita a probar la primera carta? ¿Cómo podría complicar esa decisión la segunda?')}</p>
   <details><summary>${t('Compare','Comparar')}</summary><p>${name(a)} · ${t(...readings[a])}</p><p>${name(b)} · ${t(...readings[b].slice(2))}</p></details></div>`+button('pair()',t('Another pair','Otra pareja')))
 }
 function study(i){
  cardDetail(i,academy);
  screen.insertAdjacentHTML('beforeend',button(`test(${i})`,t('Check my understanding','Ponme a prueba')))
 }
 function test(i){
  const rev=Math.random()<.5, r=readings[i], choices=[i,(i+1+Math.floor(Math.random()*38))%78,(i+39+Math.floor(Math.random()*39))%78];
  for(let j=2;j>0;j--){const k=Math.floor(Math.random()*(j+1));[choices[k],choices[j]]=[choices[j],choices[k]]}
  render('library',button('academy()',academyTitle())+`<div class="panel"><h2>${rev?t('Reversed','Invertida'):t('Upright','Derecha')}</h2><p>${t(...r.slice(rev?2:0))}</p>${choices.map(n=>button(`answer(${i},${n})`,name(n))).join('')}<p id="feedback" role="status"></p></div>`)
 }
 function answer(i,n){
  if(n!==i){document.getElementById('feedback').textContent=t('Look again at the clue and try another card.','Lee la pista y prueba otra carta.');return}
  save('caminoAcademy',[...done().add(i)]);
  render('library',`<div class="panel"><h2>★ ${name(i)}</h2><p>${t(...readings[i].slice(4))}</p></div>`+button('academy()',academyTitle())+button(`study(${(i+1)%78})`,t('Next card','Siguiente carta')))
 }
 function periods(){
  const now=new Date(dateKey()+'T12:00:00Z'), y=now.getUTCFullYear(),m=now.getUTCMonth();
  function group(month){
   const start=month?Date.UTC(y,m,1):week()*604800000-259200000;
   const slots=month?[0,7,14,21,27]:[0,3,6];
   const used=new Set();
   return `<details class="panel"><summary>${month?t('This month','Este mes'):t('This week','Esta semana')}</summary>`+slots.map((offset,i)=>{
    const dt=new Date(start+offset*86400000),iso=dt.toISOString().slice(0,10);
    const chart=skyChart.calculate(iso,profile.dob);
    let k=chart.theme;
    while(used.has(k))k=(k+1)%dailyThemes.length;
    used.add(k);
    const d=dailyThemes[k];
    return `<h3>${dt.toLocaleDateString(lang,{timeZone:'UTC',month:'short',day:'numeric'})} · ${t(...d)}</h3><p>${t(...d.slice(2))}</p>${skyChart.topic(chart,(i+m)%4)}`;
   }).join('')+'</details>'
  }
  return group(false)+group(true)
 }
 function info(){
  render('settings',back()+`<div class="panel"><h2>${t('Privacy & use','Privacidad y uso')}</h2>
   <p>${t('Your profile, birth details, journal and progress are saved in this browser. Anyone using this browser profile can see them. Clearing site data or changing devices may lose progress. Keep a private backup.','Tu perfil, datos de nacimiento, diario y progreso se guardan en este navegador. Quien use este perfil puede verlos. Borrar los datos del sitio o cambiar de dispositivo puede hacer que pierdas tu progreso. Guarda una copia privada.')}</p>
   <button class="wide" onclick="openBackup()">${t('Manage backups','Gestionar copias')}</button>
   <p>${t('To remove local data, clear site storage in browser settings. This may affect other apps on the same host. Delete exported files separately.','Para eliminar datos locales, borra el almacenamiento del sitio en el navegador. Esto puede afectar a otras aplicaciones del mismo servidor. Elimina las copias exportadas por separado.')}</p>
   <p>${t('GitHub Pages serves the app and may log requests. YouTube opens separately. Some device voices may use online services.','GitHub Pages aloja la aplicación y puede registrar solicitudes. YouTube se abre por separado. Algunas voces pueden usar servicios en línea.')}</p>
   <p>${t('Use the app for personal study and reflection. Readings cannot guarantee outcomes or replace medical, financial or legal advice. Crystal meanings describe traditions.','Usa la aplicación para estudiar y reflexionar. Las lecturas no garantizan resultados ni sustituyen el asesoramiento médico, financiero o legal. Los significados de los cristales describen tradiciones.')}</p></div>`)
 }
 function chart(){
  const c=skyChart.natalChart(profile), houses=Number.isFinite(c.asc);
  const names=t(['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto'],['Sol','Luna','Mercurio','Venus','Marte','Júpiter','Saturno','Urano','Neptuno','Plutón']);
  const house=x=>1+(Math.floor(x/30)-Math.floor(c.asc/30)+12)%12;
  const place=(n,x,show=false)=>`<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px;padding:.6em 0;border-bottom:1px solid currentColor"><strong>${n}</strong><span>${skyChart.label(x)}${show&&houses?' · '+t('House ','Casa ')+house(x):''}</span></div>`;
  return `<details class="panel"><summary>${t('Birth chart','Carta natal')}</summary>
  <p>${c.exact?t('Birth time with UTC offset','Hora natal con diferencia UTC'):t('Approximate · noon UTC','Aproximada · mediodía UTC')}</p>
  ${houses?place(t('Rising','Ascendente'),c.asc)+(Number.isFinite(c.mc)?place(t('Midheaven','Medio cielo'),c.mc):'')+'<p>'+t('Whole sign houses','Casas de signo entero')+'</p>':'<p>'+t('For your rising sign and houses, enter your birth time, UTC offset and birthplace coordinates in My information.','Para ver tu ascendente y las casas, añade hora, diferencia UTC y coordenadas del lugar de nacimiento en Mis datos.')+'</p>'}
  ${c.positions.map((x,i)=>place(names[i],x,true)).join('')}
  <button class="wide" onclick="editProfile()">${t('My information','Mis datos')}</button></details>`
 }
 return {chart,academy,study,test,answer,pair,periods,info}
})();
