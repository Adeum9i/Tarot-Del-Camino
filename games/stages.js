'use strict';
function stageNumber() {
  if (!trail.steps.length) return 1;
  if (trail.steps.length === 1) return trail.passDone ? 3 : 2;
  if (trail.steps.length === 2) return 4;
  return trail.pairsDone ? 6 : 5;
}
const stageLabel = () => t('Stage', 'Etapa') + ' ' + stageNumber() + ' / 6';
const stageName = () =>
  [
    '',
    t('The fork', 'La bifurcación'),
    'Crystal Match',
    'Tarot Master',
    t('Two trails', 'Dos senderos'),
    t('Flip & Match', 'Encuentra parejas'),
    t('Sanctuary', 'Santuario'),
  ][stageNumber()];
function stagePin() {
  const s = stageNumber();
  if (s !== 2 && s !== 5) return '';
  const x = s === 2 ? (trail.steps[0] === 'cave' ? 29 : 71) : 48,
    y = s === 2 ? 57 : 32;
  return `<button class="location open trial" style="left:${x}%;top:${y}%" onclick="go('${s === 2 ? 'pass' : 'pairs'}')">${ico(s === 2 ? 'gem' : 'cards')}<span>${stageName()}</span></button>`;
}
function openPass() {
  if (!trail.crystals) {
    trail.crystals = { journey: true, score: 0, charge: 0, cleared: 0, next: 7, board: refill([6]) };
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
    const id = trail.steps[0] === 'cave' ? 9 : 3;
    const face = shuffle(range(22).filter((i) => i !== id && i !== 14))[0];
    trail.trial = { index: 0, cards: [question({ mode: 0, id: face }), question({ mode: 1, id })] };
    save(trailKey, trail);
  }
  const { cards, index } = trail.trial;
  if (index === 2) return riddle('bridge');
  const q = cards[index],
    label = index
      ? t('What does your first card mean?', '¿Qué significa tu primera carta?')
      : t(
          'Name the card to meet the bridge keeper.',
          'Reconoce la carta para conocer a la guardiana del puente.',
        );
  dialog(
    'Tarot Master',
    `${eyebrow(t('Bridge trial', 'Prueba del puente') + ' · ' + (index + 1) + ' / 3')}
 <div class="prize">${tarot(q.id, !index)}</div><p>${label}</p>
 <div class="answers">${q.options.map((i) => `<button onclick="testBridge(${i},this)">${deck[i][q.offset + l()]}</button>`).join('')}</div>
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
      t('Clue', 'Pista') + ' · ' + (q.mode === 0 ? deck[q.id][2 + l()] : readings[q.id][l()]);
    return;
  }
  notes([440, 554, 660]);
  trail.trial.index++;
  save(trailKey, trail);
  dialog(
    t('Correct', 'Correcto'),
    `<div class="prize">${tarot(q.id)}</div>${summary(q)}<button class="wide gold" onclick="bridgeTrial()">${t('Continue', 'Continuar')}</button>`,
  );
}
let flipping = false;
function showPairs() {
  if (!trail.memory) {
    const ids = [...trail.steps.map((id) => stops[id].card), 21];
    trail.memory = { ids: shuffle([...ids, ...ids]), found: [], moves: 0, open: [] };
    save(trailKey, trail);
  }
  const m = trail.memory;
  root.innerHTML = `<div class="intro">${eyebrow(stageLabel() + ' · El Camino Místico')}<h1>${stageName()}</h1></div>
 <div class="stats pairsStats"><div>${t('Pairs', 'Parejas')}<strong>${m.found.length} / 4</strong></div><div>${t('Turns', 'Turnos')}<strong>${m.moves}</strong></div></div>
 <p id="pairStatus" role="status">${t('Pair your three journey cards and The World to open the sanctuary.', 'Encuentra las parejas de tus tres cartas y El Mundo para abrir el santuario.')}</p>
 <div class="memory">${m.ids
   .map((id, i) => {
     const found = m.found.includes(id),
       face = found || m.open.includes(i);
     return `<button class="${found ? 'foundPair' : ''} ${face ? 'up' : ''}" onclick="flipPair(${i})" aria-label="${face ? cardName(id) : t('Flip card ', 'Voltear carta ') + (i + 1)}" ${face ? 'disabled' : ''}><span class="turner"><span class="cardback">${ico('moon')}${ico('star')}</span>${tarot(id)}</span></button>`;
   })
   .join('')}</div>
 <div id="pairHint">${m.open.length === 1 ? cardName(m.ids[m.open[0]]) : ''}</div>`;
}
async function flipPair(i) {
  const m = trail.memory;
  if (flipping || m.open.includes(i) || m.found.includes(m.ids[i])) return;
  const turn = $('.memory').children[i],
    id = m.ids[i];
  m.open.push(i);
  turn.classList.add('up');
  turn.disabled = true;
  turn.setAttribute('aria-label', cardName(id));
  $('#pairHint').textContent = cardName(id);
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
  if (m.found.length === 4) {
    trail.pairsDone = true;
    delete trail.memory;
    save(trailKey, trail);
    go('path');
    dialog(
      t('The sanctuary opens', 'El santuario se abre'),
      `<div class="award">${ico('crown')}</div><p>${t('Four pairs in ', 'Cuatro parejas en ') + m.moves + t(' turns. Your three cards can now light the lamps.', ' turnos. Ya puedes encender las lámparas con tus tres cartas.')}</p><button class="gold wide" onclick="pop.close()">${t('Return to the map', 'Volver al mapa')}</button>`,
    );
  } else {
    save(trailKey, trail);
    showPairs();
    $('#pairHint').textContent = same
      ? cardName(id) + ' · ' + deck[id][2 + l()]
      : t('Try another pair.', 'Prueba otra pareja.');
  }
}
