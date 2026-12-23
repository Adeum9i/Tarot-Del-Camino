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
const lanternSymbols = ['sun', 'moon', 'star', 'gem'];
let showToken = 0,
  echoIndex = 0;
function showLanterns() {
  showToken++;
  echoIndex = 0;
  if (!trail.song) {
    const sequence = [];
    while (sequence.length < 6) sequence.push(shuffle(range(4).filter((n) => n !== sequence.at(-1)))[0]);
    trail.song = { sequence, length: 3 };
    save(trailKey, trail);
  }
  const len = trail.song.length;
  root.innerHTML = `<div class="intro">${eyebrow(stageLabel() + ' · El Camino Místico')}<h1>${stageName()}</h1></div>
 <div class="songPanel">
 <p>${t('Round', 'Ronda')} ${len - 2} / ${trail.dark ? 4 : 3}</p>
 <div class="songGrid">${lanternSymbols.map((icon, i) => `<button disabled onclick="echoNote(${i})" style="--glow:${['#ffbc58', '#9cdfff', '#eb98fb', '#52f2d7'][i]}">${ico(icon)}${[t('Sun', 'Sol'), t('Moon', 'Luna'), t('Star', 'Estrella'), t('Gem', 'Gema')][i]}</button>`).join('')}</div>
 <div class="songDots">${range(len)
   .map(() => '<i></i>')
   .join('')}</div>
 <p id="echo" role="status">${t('Watch the lights, then tap them in the same order.', 'Mira las luces y tócalas en el mismo orden.')}</p>
 <button class="gold wide" id="sing" onclick="sing()">${ico('replay')} ${t('Show sequence', 'Mostrar secuencia')}</button></div>`;
}
async function sing() {
  const token = ++showToken,
    seq = trail.song;
  const buttons = [...root.querySelectorAll('.songGrid button')];
  echoIndex = 0;
  buttons.forEach((b) => (b.disabled = true));
  $('#sing').disabled = true;
  root.querySelectorAll('.songDots i').forEach((n) => n.classList.remove('lit'));
  for (const i of seq.sequence.slice(0, seq.length)) {
    if (token !== showToken || view !== 'lanterns') return;
    buttons[i].classList.add('lit');
    notes([lanternNotes[i]]);
    $('#echo').textContent = buttons[i].textContent;
    await new Promise((done) => setTimeout(done, 620));
    buttons[i].classList.remove('lit');
    await new Promise((done) => setTimeout(done, 140));
  }
  if (token !== showToken || view !== 'lanterns') return;
  buttons.forEach((b) => (b.disabled = false));
  $('#sing').disabled = false;
  $('#echo').textContent = t('Your turn', 'Tu turno');
}
function echoNote(i) {
  const song = trail.song;
  if (i !== song.sequence[echoIndex]) {
    showLanterns();
    $('#echo').textContent = t(
      'Listen again. You keep this round.',
      'Vuelve a escuchar. Conservas esta ronda.',
    );
    notes([262, 220]);
    return;
  }
  notes([lanternNotes[i]]);
  root.querySelectorAll('.songDots i')[echoIndex++].classList.add('lit');
  if (echoIndex !== song.length) return;
  if (song.length < (trail.dark ? 6 : 5)) {
    song.length++;
    save(trailKey, trail);
    showLanterns();
    $('#echo').textContent = t('Perfect! One more light.', '¡Perfecto! Una luz más.');
    return;
  }
  trail.songDone = true;
  save(trailKey, trail);
  go('path');
  notes([523, 659, 784, 1046]);
  notify(t('Sanctuary unlocked', 'Santuario abierto'));
}
