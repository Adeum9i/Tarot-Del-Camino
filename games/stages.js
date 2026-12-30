'use strict';
function stageNumber() {
  if (!trail.steps.length) return 1;
  if (trail.steps.length === 1) return trail.passDone ? 3 : 2;
  if (trail.steps.length === 2) return trail.restored ? 5 : 4;
  if (trail.steps.length === 3 && !trail.pairsDone) return 6;
  if (trail.steps.length === 3 && !trail.songDone) return 7;
  return 8;
}
const stageLabel = () => t('Stage', 'Etapa') + ' ' + stageNumber() + ' / 8';
const stageName = () =>
  [
    '',
    t('The fork', 'La bifurcación'),
    'Crystal Match',
    'Tarot Master',
    puzzleTitle(),
    t('Two trails', 'Dos senderos'),
    t('Flip & Match', 'Encuentra parejas'),
    t('Echoing lanterns', 'Faroles de eco'),
    t('Sanctuary', 'Santuario'),
  ][stageNumber()];
function stagePin() {
  const pin = {
    2: ['pass', 'gem', trail.steps[0] === 'cave' ? 29 : 71, 57],
    4: ['restore', 'puzzle', 50, 36],
    6: ['pairs', 'cards', 48, 35],
    7: ['lanterns', 'lantern', 48, 35],
  }[stageNumber()];
  if (!pin) return '';
  const [v, icon, x, y] = pin;
  return `<button class="location open trial" style="left:${x}%;top:${y}%" onclick="go('${v}')">${ico(icon)}<span>${stageName()}</span></button>`;
}
function openPass() {
  if (!trail.crystals) {
    trail.crystals = createQuest(
      takeFresh('pass', trail.dark ? [6, 8, 9, 10, 12] : [0, 1, 2, 3, 4], 1)[0],
      true,
    );
    save(trailKey, trail);
  }
  match = trail.crystals;
  selected = -1;
  tip = '';
}
function finishPass() {
  trail.passDone = true;
  delete trail.crystals;
  save(trailKey, trail);
  go('path');
  notes([330, 494, 660, 784]);
  dialog(
    t('The bridge is clear', 'El puente está libre'),
    `<div class="award">${ico('gem')}</div><p>${t('The crystals scatter into the river. A card reader waits at the bridge.', 'Los cristales caen al río. Una tarotista te espera en el puente.')}</p>
 <button class="gold wide" onclick="pop.close()">${t('Return to the map', 'Volver al mapa')}</button>`,
  );
}
function bridgeTrial() {
  if (!trail.trial) {
    const count = trail.dark ? 4 : 3;
    const exclude = Object.values(trail.encounters)
      .map((q) => q.id)
      .concat(trail.steps.map(trailCard));
    const first = takeFresh('paintings', range(22), 1, exclude)[0];
    const ids = takeFresh('interpretations', range(78), count - 1, [...exclude, first]);
    const cards = [
      question({ mode: 0, id: first }),
      ...ids.map((id, i) => ({
        id,
        mode: trail.dark ? 3 : 1,
        offset: trail.dark ? 4 : 2,
        options: alternatives(id, range(78), 4),
        message: true,
      })),
    ];
    trail.trial = { index: 0, cards };
    save(trailKey, trail);
  }
  const { cards, index } = trail.trial;
  if (index === cards.length) return riddle('bridge');
  const q = cards[index],
    reversed = q.offset === 4;
  const label =
    q.mode === 0
      ? t('Name the card.', 'Reconoce la carta.')
      : reversed
        ? t('Which warning fits this reversal?', '¿Qué advertencia da esta carta invertida?')
        : t('Which message fits this card?', '¿Qué mensaje encaja con esta carta?');
  dialog(
    'Tarot Master',
    `${eyebrow(t('Bridge trial', 'Prueba del puente') + ' · ' + (index + 1) + ' / ' + (cards.length + 1))}
  <div class="prize">${tarot(q.id, q.mode === 0, reversed)}</div><p>${label}</p>
  <div class="answers">${q.options.map((i) => `<button onclick="testBridge(${i},this)">${q.message ? readings[i][(reversed ? 2 : 0) + l()] : deck[i][q.offset + l()]}</button>`).join('')}</div>
  <p id="guide" role="status"></p>`,
  );
}
function testBridge(i, button) {
  const q = trail.trial.cards[trail.trial.index];
  if (!q || button.disabled) return;
  if (i !== q.id) {
    button.classList.add('wrong');
    button.disabled = true;
    notes([294, 247]);
    $('#guide').textContent =
      t('Clue', 'Pista') + ' · ' + (q.offset === 4 ? readings[q.id][2 + l()] : insight(q.id));
    return;
  }
  notes([440, 554, 660]);
  trail.trial.index++;
  save(trailKey, trail);
  dialog(
    t('Correct', 'Correcto'),
    `<div class="prize">${tarot(q.id, false, q.offset === 4)}</div>${q.message ? readings[q.id][(q.offset === 4 ? 2 : 0) + l()] : summary(q)}<button class="wide gold" onclick="bridgeTrial()">${t('Continue', 'Continuar')}</button>`,
  );
}
let flipping = false;
function showPairs() {
  if (!trail.memory) {
    const ids = trail.steps.map(trailCard);
    ids.push(...takeFresh('memory', range(22), trail.dark ? 3 : 1, ids));
    trail.memory = { ids: shuffle([...ids, ...ids]), found: [], moves: 0, open: [] };
    save(trailKey, trail);
  }
  const m = trail.memory;
  root.innerHTML = `<div class="intro">${eyebrow(stageLabel() + ' · El Camino Místico')}<h1>${stageName()}</h1></div>
 <div class="stats pairsStats"><div>${t('Pairs', 'Parejas')}<strong>${m.found.length} / ${m.ids.length / 2}</strong></div><div>${t('Turns', 'Turnos')}<strong>${m.moves}</strong></div></div>
 <p id="pairStatus" role="status">${trail.dark ? t('Find six pairs. Match each painting to its upright meaning.', 'Encuentra seis parejas. Une cada carta con su significado al derecho.') : t('Find the four pairs to enter the lantern garden.', 'Encuentra cuatro parejas para entrar al jardín de faroles.')}</p>
 <div class="memory">${m.ids
   .map((id, i) => {
     const word = trail.dark && m.ids.indexOf(id) !== i,
       found = m.found.includes(id),
       face = found || m.open.includes(i);
     return `<button class="${found ? 'foundPair' : ''} ${face ? 'up' : ''}" onclick="flipPair(${i})" aria-label="${face ? (word ? insight(id) : cardName(id)) : t('Flip card ', 'Voltear carta ') + (i + 1)}" ${face ? 'disabled' : ''}><span class="turner"><span class="cardback">${ico('moon')}${ico('star')}</span>${word ? `<span class="tarot wordFace">${insight(id)}</span>` : tarot(id)}</span></button>`;
   })
   .join('')}</div>
 <div id="pairHint">${m.open.length === 1 ? pairCaption(m, m.open[0]) : ''}</div>`;
}
async function flipPair(i) {
  const m = trail.memory;
  if (flipping || m.open.includes(i) || m.found.includes(m.ids[i])) return;
  const turn = $('.memory').children[i],
    id = m.ids[i];
  m.open.push(i);
  turn.classList.add('up');
  turn.disabled = true;
  turn.setAttribute('aria-label', pairCaption(m, i));
  $('#pairHint').textContent = pairCaption(m, i);
  notes([440 + i * 44]);
  if (m.open.length === 1) {
    save(trailKey, trail);
    return;
  }
  flipping = true;
  const same = m.ids[m.open[0]] === id;
  m.moves++;
  await sleep(same ? 540 : 980);
  if (same) {
    m.found.push(id);
    notes([523, 659, 784]);
  }
  m.open = [];
  flipping = false;
  if (m.found.length === m.ids.length / 2) {
    trail.pairsDone = true;
    delete trail.memory;
    save(trailKey, trail);
    go('path');
    dialog(
      t('Lantern garden', 'Jardín de faroles'),
      `<div class="award">${ico('crown')}</div><p>${m.moves + t(' turns. Listen for the lanterns.', ' turnos. Escucha los faroles.')}</p><button class="gold wide" onclick="pop.close()">${t('Return to the map', 'Volver al mapa')}</button>`,
    );
  } else {
    save(trailKey, trail);
    showPairs();
    $('#pairHint').textContent = same
      ? cardName(id) + ' · ' + insight(id)
      : t('Try another pair.', 'Prueba otra pareja.');
  }
}
function pairCaption(m, i) {
  const id = m.ids[i];
  return trail.dark && m.ids.indexOf(id) !== i ? insight(id) : cardName(id);
}
const lanternNotes = [392, 494, 587, 784];
function lanternLight(icon){
 const colors={sun:['#fff994','#ff8d14','#c53b05'],moon:['#c3f6ff','#7fa7ff','#394cc3'],star:['#ffdcff','#ed75ff','#6e22bf'],gem:['#93ffea','#16e0ca','#006977']};
 const [pale,mid,deep]=colors[icon],id='light-'+icon;
 const shine=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" fill="white" d="M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10"/>`;
 let art;
 if(icon==='sun'){
  art=range(16).map(i=>`<path transform="rotate(${i*22.5})" d="M-3-26 Q-1-32 0-${i%2?38:46} Q2-34 3-26Z" fill="${i%2?mid:pale}"/>`).join('')+
  `<circle r="25" stroke="#fff6ae" stroke-width="1.5"/><circle r="20" stroke="white" opacity=".35" fill="none"/><path d="M-18-6 Q-13-20 2-19" stroke="white" stroke-width="3" stroke-linecap="round" fill="none"/>`;
 }else if(icon==='moon'){
  art=`<path d="M9-38A39 39 0 1 0 38 13A32 32 0 0 1 9-38" stroke="#edffff" stroke-width="1.6"/>
   <path d="M-22-24Q-50 15-5 36Q-38 12-22-24" fill="#3672ce" opacity=".45"/>
   <g fill="#5277ca" opacity=".3"><circle cx="-19" cy="4" r="6"/><circle cx="-9" cy="20" r="4"/><circle cx="-26" cy="-8" r="3"/></g>
   ${shine(23,-19,1.2)}${shine(33,-6,.48)}${shine(9,-7,.55)}`;
 }else if(icon==='star'){
  art=range(8).map(i=>`<g transform="rotate(${i*45}) scale(${i%2?.64:1})"><path d="M0 0L-12-12 0-47 12-12Z" stroke="${pale}" stroke-width=".8"/><path d="M0 0V-47L-12-12Z" fill="white" opacity=".68"/></g>`).join('')+shine(0,0,1.7);
 }else{
  art=`<g stroke="#cafff8" stroke-width="1.2" stroke-linejoin="round">
   <path d="M-42-10L-23-32H23L42-10 0 39Z"/>
   <path d="M-42-10H42L18-10 0 39-18-10Z" fill="${deep}"/>
   <path d="M-18-10L0-32 18-10 0 39Z" fill="${mid}"/>
   <path d="M-42-10L-23-32-18-10 0-32 18-10 23-32 42-10Z" fill="${pale}"/>
   <path d="M-18-10H0V39Z" fill="#fff" opacity=".55"/>
   <path d="M-42-10L0 39-18-10Z" fill="#07949a"/>
   </g>${shine(-22,-25,1.23)}`;
 }
 return `<svg class="lanternLight" viewBox="-54 -54 108 108" aria-hidden="true">
  <defs><radialGradient id="${id}" cx=".34" cy=".26" r=".8"><stop stop-color="#fff"/><stop offset=".31" stop-color="${pale}"/><stop offset=".75" stop-color="${mid}"/><stop offset="1" stop-color="${deep}"/></radialGradient></defs>
  <g fill="url(#${id})">${art}</g><g class="motes">${shine(-36,-31,.62)}${shine(39,28,.8)}${shine(34,-36,.37)}${shine(-38,25,.45)}</g></svg>`;
}
const lanternSymbols = ['sun', 'moon', 'star', 'gem'];
const sequenceKey = 'caminoSequenceV1';
const sequenceTitle = () => t('Lantern Sequence', 'Secuencia de faroles');
// The trail and standalone game share the board, but never each other's save.
let sequenceRun = read(sequenceKey, null);
function newLights(size) {
  const sequence = [];
  while (sequence.length < size) sequence.push(shuffle(range(4).filter((n) => n !== sequence.at(-1)))[0]);
  return { sequence, length: 3 };
}
function startSequence() {
  sequenceRun = { ...newLights(8), best: sequenceRun?.best || 0, complete: false };
  save(sequenceKey, sequenceRun);
}
function sequenceCaption() {
  if (sequenceRun?.complete) return t('All six rounds complete', 'Seis rondas superadas');
  if (sequenceRun?.length > 3)
    return t('Resume round ', 'Continuar ronda ') + (sequenceRun.length - 2) + ' / 6';
  return t('Watch the lights and repeat the pattern', 'Mira las luces y repite el patrón');
}
function sequenceHelp() {
  if ($('#sing')?.disabled) showLanterns();
  dialog(
    sequenceTitle(),
    `<p>${t('Tap Show sequence. Watch the four lanterns and wait for “Your turn”. Then tap the symbols in the order they lit up.', 'Toca Mostrar secuencia. Observa los cuatro faroles y espera a que aparezca «Tu turno». Toca los símbolos en el orden en que se encendieron.')}</p>
    <p>${t('Each round adds one light. Replay the pattern as often as you like. If you miss a light, you can retry the same round.', 'Cada ronda añade una luz. Puedes volver a ver la secuencia cuando quieras. Si fallas, puedes repetir la misma ronda.')}</p>
    <p>${t('Finish all six rounds for the first time to earn a bonus card for Crystal Match.', 'Completa las seis rondas por primera vez para ganar una carta extra para Crystal Match.')}</p>
    <p>${t('Your round saves separately from El Camino.', 'Tu ronda se guarda por separado de El Camino.')}</p>`,
  );
}
function sequenceWin(firstWin = false) {
  root.innerHTML = `<div class="intro">${eyebrow(t('6 of 6 rounds', '6 de 6 rondas'))}<h1>${sequenceTitle()}</h1></div>
    <div class="songPanel sequenceWin"><img src="games/lantern.svg" alt="">
    <h2>${t('All eight lights!', '¡Las ocho luces!')}</h2>
    <p>${firstWin ? t('First win! +1 bonus card for Crystal Match.', '¡Primera victoria! +1 carta extra para Crystal Match.') : t('You repeated the whole sequence.', 'Has repetido toda la secuencia.')}</p>
    <button class="gold wide" id="playAgain">${ico('replay')} ${t('Play again', 'Jugar de nuevo')}</button>
    <button class="wide" onclick="go('games')">${t('Back to games', 'Volver a juegos')}</button></div>`;
  $('#playAgain').onclick = () => {
    startSequence();
    showLanterns();
  };
}
let showToken = 0,
  echoIndex = 0;
// Press feedback is independent of playback. A quick tap remains visible
// after release, and the next press always replaces the last one.
let tapTimer;
function lightTouch(button) {
  clearTimeout(tapTimer);
  root.querySelector('.songGrid .pressed')?.classList.remove('pressed');
  if (!button) return;
  button.classList.add('pressed');
  tapTimer = setTimeout(() => button.classList.remove('pressed'), 320);
}
function showLanterns() {
  showToken++;
  echoIndex = 0;
  const standalone = view === 'sequence';
  if (standalone) {
    if (!sequenceRun) startSequence();
    if (sequenceRun.complete) return sequenceWin();
  } else if (!trail.song) {
    trail.song = newLights(6);
    save(trailKey, trail);
  }
  const song = standalone ? sequenceRun : trail.song;
  const len = song.length;
  const rounds = standalone ? 6 : trail.dark ? 4 : 3;
  root.innerHTML = `<div class="intro">${eyebrow(standalone ? t('Mystic Games', 'Juegos Místicos') : stageLabel() + ' · El Camino Místico')}<h1>${standalone ? sequenceTitle() : stageName()}</h1></div>
 <div class="songPanel">
 <p class="sequenceStats"><span>${t('Round', 'Ronda')} ${len - 2} / ${rounds}</span>${standalone ? `<span>${ico('crown')} ${t('Best', 'Récord')} ${song.best} / 6</span>` : ''}</p>
 <div class="songGrid">${lanternSymbols.map((icon, i) => `<button disabled onclick="echoNote(${i})" style="--glow:${['#ffbc58', '#9cdfff', '#eb98fb', '#52f2d7'][i]}">${lanternLight(icon)}${[t('Sun', 'Sol'), t('Moon', 'Luna'), t('Star', 'Estrella'), t('Gem', 'Gema')][i]}</button>`).join('')}</div>
 <div class="songDots">${range(len)
   .map(() => '<i></i>')
   .join('')}</div>
 <p id="echo" role="status">${t('Watch the lights, then tap them in the same order.', 'Mira las luces y tócalas en el mismo orden.')}</p>
 <button class="gold wide" id="sing" onclick="sing()">${ico('replay')} ${t('Show sequence', 'Mostrar secuencia')}</button></div>`;
  const grid = $('.songGrid');
  grid.onpointerdown = (event) => {
    const button = event.target.closest('button:enabled');
    if (button && event.button === 0 && event.isPrimary) lightTouch(button);
  };
  grid.onpointercancel = () => lightTouch(null);
}
async function sing() {
  lightTouch(null);
  const board = view;
  const token = ++showToken,
    seq = board === 'sequence' ? sequenceRun : trail.song;
  const buttons = [...root.querySelectorAll('.songGrid button')];
  echoIndex = 0;
  buttons.forEach((b) => (b.disabled = true));
  $('#sing').disabled = true;
  root.querySelectorAll('.songDots i').forEach((dot) => {
    dot.classList.remove('lit');
    dot.style.removeProperty('--glow');
  });
  for (const i of seq.sequence.slice(0, seq.length)) {
    if (token !== showToken || view !== board) return;
    buttons[i].classList.add('lit');
    notes([lanternNotes[i]]);
    $('#echo').textContent = buttons[i].textContent;
    await new Promise((done) => setTimeout(done, 620));
    buttons[i].classList.remove('lit');
    await new Promise((done) => setTimeout(done, 140));
  }
  if (token !== showToken || view !== board) return;
  buttons.forEach((b) => (b.disabled = false));
  $('#sing').disabled = false;
  $('#echo').textContent = t('Your turn', 'Tu turno');
}
function echoNote(i) {
  const standalone = view === 'sequence';
  const song = standalone ? sequenceRun : trail.song;
  const button = root.querySelectorAll('.songGrid button')[i];
  if (!button || button.disabled) return;
  lightTouch(button);
  if (i !== song.sequence[echoIndex]) {
    root.querySelectorAll('.songGrid button').forEach((b) => (b.disabled = true));
    root.querySelectorAll('.songDots i').forEach((dot) => dot.classList.remove('lit'));
    $('#echo').textContent = t(
      'Try again. You keep this round.',
      'Inténtalo de nuevo. Conservas esta ronda.',
    );
    notes([262, 220]);
    return;
  }
  notes([lanternNotes[i]]);
  const dot = root.querySelectorAll('.songDots i')[echoIndex++];
  dot.style.setProperty('--glow', button.style.getPropertyValue('--glow'));
  dot.classList.add('lit');
  if (echoIndex !== song.length) return;
  // Save the outcome now, then leave the final light on for one beat.
  root.querySelectorAll('.songGrid button, #sing').forEach((b) => (b.disabled = true));
  const afterGlow = (done) =>
    setTimeout(() => {
      if (button.isConnected) done();
    }, 300);
  if (standalone) {
    const firstWin = song.best < 6 && song.length === song.sequence.length;
    song.best = Math.max(song.best, song.length - 2);
    song.complete = song.length === song.sequence.length;
    if (!song.complete) song.length++;
    save(sequenceKey, song);
    if (firstWin) save('caminoPower', read('caminoPower', 0) + 1);
    if (song.complete) return afterGlow(() => sequenceWin(firstWin));
  } else if (song.length < (trail.dark ? 6 : 5)) {
    song.length++;
    save(trailKey, trail);
  } else {
    trail.songDone = true;
    save(trailKey, trail);
    return afterGlow(() => {
      go('path');
      notes([523, 659, 784, 1046]);
      notify(t('Sanctuary unlocked', 'Santuario abierto'));
    });
  }
  afterGlow(() => {
    showLanterns();
    $('#echo').textContent = t('Perfect! One more light.', '¡Perfecto! Una luz más.');
  });
}
