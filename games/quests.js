'use strict';
const questKey = 'caminoCrystalQuest',
  starsKey = 'caminoQuestStars';
// Each level sets a move budget, a pattern fixed to the board, and goals.
// A number means a gem color. Other goals count total gems, cards or broken layers.
const patterns = {
  none: [],
  cross: [19, 26, 28, 35],
  square: [18, 21, 42, 45],
  stars: [9, 14, 27, 36, 49, 54],
  heart: [10, 13, 17, 20, 22, 26, 29, 35, 36, 43],
  band: [18, 19, 20, 21, 26, 29, 34, 37, 42, 43, 44, 45],
  corners: [9, 10, 13, 14, 17, 22, 41, 46, 49, 50, 53, 54],
  moon: [11, 12, 18, 25, 33, 42, 51, 52, 45, 38],
  crown: [17, 22, 26, 29, 35, 36, 41, 42, 43, 44, 45, 46],
};
const quests = [
  ['First spark', 'Primera chispa', 10, 'none', 1, { all: 35 }],
  ['Amethyst mine', 'Mina de amatista', 12, 'none', 1, { 0: 12 }],
  ['Twin suns', 'Soles gemelos', 10, 'cross', 1, { cards: 2 }],
  ['Rose garden', 'Jardín de rosas', 13, 'square', 1, { 1: 14 }],
  ['Star fall', 'Lluvia de estrellas', 13, 'stars', 1, { all: 96 }],
  ['The eclipse', 'El eclipse', 13, 'moon', 1, { cards: 5, all: 112 }],
  ['Hidden spring', 'Manantial secreto', 14, 'square', 2, { 3: 19 }],
  ['Golden hour', 'Hora dorada', 14, 'none', 1, { 2: 20, 4: 17 }],
  ['Heart of glass', 'Corazón de cristal', 13, 'heart', 1, { 1: 23 }],
  ['The vault', 'La bóveda', 13, 'band', 1, { cards: 6, all: 145 }],
  ['Cold flame', 'Llama fría', 12, 'cross', 2, { 0: 28, 4: 24 }],
  ['Four winds', 'Cuatro vientos', 14, 'corners', 1, { all: 172 }],
  ['Moon temple', 'Templo lunar', 14, 'moon', 2, { 5: 28, all: 165 }],
  ['Wild roses', 'Rosas silvestres', 14, 'heart', 2, { 1: 28, 4: 25 }],
  ['Night watch', 'Guardia nocturna', 15, 'stars', 2, { cards: 7, all: 204 }],
  ['The labyrinth', 'El laberinto', 15, 'band', 2, { 3: 32, 2: 30 }],
  ['Midnight gates', 'Puertas de medianoche', 17, 'corners', 2, { all: 208, cards: 7 }],
  ['Crystal crown', 'Corona de cristal', 17, 'crown', 2, { cards: 8, 5: 33 }],
];
function createQuest(level, journey = false) {
  const [, , moves, pattern, layers, goals] = quests[level];
  // Teach fusion together, then place cards where they can reach each layout's seals.
  const starts = [
    [27],
    [35],
    [27, 28],
    [20],
    [19, 44],
    [26, 34],
    [18, 45],
    [29, 42],
    [17, 38],
    [19, 44],
    [27, 28],
    [18, 45],
    [11, 52],
    [18, 37],
    [35, 36],
    [27, 44],
    [17, 46],
    [34, 45],
  ];
  let board;
  do {
    board = refill();
    starts[level].forEach((i, n) => (board[i] = 6 + n));
  } while (!possible(board).length);
  const q = {
    level,
    board,
    moves,
    journey,
    score: 0,
    charge: 0,
    next: starts[level].length === 1 ? 7 : 8,
    shuffles: 2,
    goals: { ...goals },
    tally: {},
  };
  setSeals(q, pattern, layers);
  return q;
}
function openMatch() {
  if (read('caminoCrystalMode', 'quest') === 'endless') {
    const run = read(endlessKey, null) || createEndless(1);
    save(endlessKey, run);
    return run;
  }
  if (read('caminoCrystalMode', 'quest') === 'classic') return restoreMatch();
  return read(questKey, null) || createQuest(0);
}
function playMode(mode) {
  if (busy) return;
  persistMatch();
  save('caminoCrystalMode', mode);
  go('match');
}
function chooseLevel(level) {
  if (busy || level < 0 || level >= quests.length || !Number.isInteger(level)) return;
  const stars = read(starsKey, {});
  if (level && !stars[level - 1]) return;
  match = createQuest(level);
  selected = -1;
  tip = '';
  pop.close();
  persistMatch();
  drawBoard();
}
function levels() {
  if (busy) return;
  const stars = read(starsKey, {});
  dialog(
    t('Crystal quests', 'Retos de cristal'),
    `${guardianGallery()}
 <p>${Object.keys(stars).length} / ${quests.length} · ${t('Win both waves to advance. Beat a guardian for the first time to earn its portrait and 3 bonus cards.', 'Supera ambas fases para avanzar. Vence a un guardián por primera vez para ganar su retrato y 3 cartas extra.')}</p>
 <div class="levelGrid">${quests
   .map((q, i) => {
     const locked = i && !stars[i - 1],
       boss = finales[i].guardian;
     return `<button onclick="chooseLevel(${i})" ${locked ? 'disabled' : ''} aria-label="${i + 1} ${q[l()]}${boss ? ' · ' + cardName(boss) : ''}" class="${match.level === i ? 'here' : ''} ${boss ? 'guardianLevel' : ''}"><span>${boss ? ico('crown') : ''}${i + 1}</span><small>${stars[i] ? '★'.repeat(stars[i]) : locked ? ico('lock') : '✦'}</small></button>`;
   })
   .join('')}</div>
 <small>${t('Choosing a level restarts it from wave 1.', 'Al elegir un nivel, vuelves a la fase 1.')}</small>
 <button class="wide" onclick="pop.close()">${t('Back', 'Volver')}</button>`,
  );
}
const goalName = (k) =>
  ({
    seals: t('Seals', 'Sellos'),
    cards: t('Cards', 'Cartas'),
    all: t('Crystals', 'Cristales'),
    lights: t('Stars', 'Estrellas'),
    damage: t('Damage', 'Daño'),
  })[k] || jewelNames[k]?.[l()];
function questSummary(q) {
  return Object.entries(q.goals)
    .map(([k, v]) => goalName(k) + ' × ' + v)
    .join(' · ');
}
function goalMeter(q, k, n) {
  const count = Math.min(q.tally[k] || 0, n);
  const symbol =
    k === 'seals' ? '◇' : k === 'cards' ? ico('cards') : k === 'all' ? ico('gem') : gem(Number(k));
  return `<span role="progressbar" aria-label="${goalName(k)}" aria-valuenow="${count}" aria-valuemax="${n}" class="${count >= n ? 'met' : ''}" style="--done:${(100 * count) / n}%">${symbol} ${isNaN(+k) ? goalName(k) : ''} ${count >= n ? '✓' : count + '/' + n}</span>`;
}
function questStats() {
  const q = match;
  const heading = q.stage ? `<strong>${endlessLabel(q)}</strong>` : q.journey
    ? `<strong>${quests[q.level][l()]}</strong>`
    : `<button onclick="levels()">${ico('crown')} ${q.level + 1} · ${quests[q.level][l()]} ▾</button>`;
  const moves = q.journey
    ? t('Trail', 'Ruta')
    : q.moves + ' ' + (q.moves === 1 ? t('move', 'jugada') : t('moves', 'jugadas'));
  const wave = q.journey || q.stage ? '' : `<small class="waveLabel">${waveLabel(q)}</small>`;
  let targets;
  if (q.checkpoint && guardianOf(q)) {
    targets = guardianStatus(q);
  } else if (q.checkpoint) {
    targets = `<div class="targets">${lightTrail(q)}${q.goals.seals ? goalMeter(q, 'seals', q.goals.seals) : ''}</div>`;
  } else {
    targets = `<div class="targets">${Object.entries(q.goals)
      .map(([k, n]) => goalMeter(q, k, n))
      .join('')}</div>`;
  }
  return `<div class="questStatus"><div class="between">${heading}<div class="waveScore">${wave}<b id="score" class="${!q.journey && q.moves <= 3 ? 'urgent' : ''}">${moves}</b></div></div>${targets}</div>`;
}
function touchesSeal(run, i) {
  return (
    run.hit.has(i) ||
    (!run.triggered && [i - 8, i - 1, i + 1, i + 8].some((j) => adjacent(i, j) && run.hit.has(j)))
  );
}
function questHit(run) {
  const add = (k) => (match.tally[k] = (match.tally[k] || 0) + 1);
  for (const i of run.hit) {
    const gem = match.board[i];
    if (isCard(gem)) add('cards');
    else {
      add('all');
      add(gem);
    }
  }
  // A match touching a seal also cracks it. A cascade can break the next layer.
  for (const key of Object.keys(match.seals)) {
    const i = +key;
    if (match.seals[i] && touchesSeal(run, i)) {
      match.seals[i]--;
      add('seals');
      if (!reduced()) flare((col(i) + 0.5) * 12.5, (row(i) + 0.5) * 12.5, '#74faff', 12);
    }
  }
}
function checkQuest() {
  const q = match;
  const win = Object.entries(q.goals).every(([k, n]) => (q.tally[k] || 0) >= n);
  if (q.journey) {
    if (win) {
      busy = false;
      finishPass();
      return true;
    }
    return false;
  }
  if (!win && q.moves > 0) return false;
  if (q.stage) {
    q.finished = true;
    if (win) {
      q.stars = 1 + Number(q.moves >= 2) + Number(q.moves >= 5);
      notes([392, 494, 587, 784, 988]);
    }
    persistMatch();
    drawBoard();
    endlessResult(q);
    return true;
  }
  if (win && !q.checkpoint) {
    beginFinale();
    return true;
  }
  q.finished = true;
  if (win) {
    const records = read(starsKey, {});
    q.stars = 1 + Number(q.moves >= 2) + Number(q.moves >= 5);
    const boss = guardianOf(q),
      won = read(guardiansKey, []);
    q.reward = boss ? !won.includes(boss) : !records[q.level];
    if (q.reward) {
      if (boss) save(guardiansKey, [...won, boss]);
      save('caminoPower', read('caminoPower', 0) + (boss ? 3 : 1));
    }
    records[q.level] = Math.max(records[q.level] || 0, q.stars);
    save(starsKey, records);
    notes([392, 494, 587, 784, 988, 1175]);
  }
  persistMatch();
  drawBoard();
  questEnd();
  return true;
}
function questEnd() {
  if (match.stage) return endlessResult(match);
  const q = match,
    more = q.level < quests.length - 1;
  const wonBoss = q.stars && q.checkpoint && guardianOf(q);
  const retrySecond = !q.stars && q.checkpoint;
  let title = t('Out of moves', 'Sin jugadas');
  let message = retrySecond
    ? t(
        'Wave 1 is safe. Try again from your checkpoint.',
        'La fase 1 está a salvo. Vuelve a intentarlo desde el punto guardado.',
      )
    : t(
        'Slide a card to aim. Combine neighboring cards to clear the whole board.',
        'Desliza una carta para apuntar. Une cartas vecinas para despejar el tablero.',
      );
  if (q.stars) {
    title = wonBoss
      ? t('Guardian defeated', 'Guardián vencido')
      : more
        ? t('Level complete', 'Nivel superado')
        : t('Crystal champion', 'Campeón de cristal');
    message = !q.reward
      ? t('Your best stars are saved.', 'Tus mejores estrellas se guardaron.')
      : wonBoss
        ? cardName(wonBoss) +
          t(' added to your collection! +3 bonus cards.', ' se suma a tu colección. +3 cartas extra.')
        : t('You earned a bonus tarot card!', '¡Ganaste una carta extra!');
  }
  dialog(
    title,
    `${wonBoss ? guardianArt(wonBoss) : ''}<div class="medal">${q.stars ? '★'.repeat(q.stars) : ico('gem')}</div><strong>${quests[q.level][l()]} · ${q.score} ${t('points', 'puntos')}</strong>
 <p>${message}</p>
 ${q.stars && more ? `<button class="gold wide" onclick="chooseLevel(${q.level + 1})">${t('Next level', 'Siguiente nivel')} ${ico('next')}</button>` : ''}
 ${retrySecond ? `<button class="gold wide" onclick="retryFinale()">${ico('replay')} ${t('Retry wave 2', 'Reintentar fase 2')}</button>` : `<button class="wide" onclick="chooseLevel(${q.level})">${ico('replay')} ${t('Replay level', 'Repetir nivel')}</button>`}
 <button class="wide" onclick="levels()">${t('All levels', 'Todos los niveles')}</button>`,
  );
}
function questTip(q) {
  if (q.stage) return q.finished ? endlessLabel(q) : q.goals.seals
    ? t('Match beside seals or blast them with a card.', 'Combina junto a los sellos o usa una carta.')
    : t('Meet the targets before moves run out. Match four to summon a card.', 'Cumple las metas antes de agotar las jugadas. Une cuatro para invocar una carta.');
  if (q.finished)
    return q.stars
      ? t('Your stars are saved.', 'Tus estrellas se han guardado.')
      : t('Try again when you’re ready.', 'Vuelve a intentarlo cuando quieras.');
  if (q.checkpoint) return finaleTip(q);
  if (q.level === 2 && !q.tally.cards)
    return t(
      'Swipe one glowing card onto the other for a full-board blast!',
      '¡Desliza una carta sobre la otra para despejar el tablero!',
    );
  if (q.goals.seals)
    return t(
      'Match on or beside a seal. Double borders need two hits.',
      'Combina sobre un sello o a su lado. Los dobles necesitan dos golpes.',
    );
  if (q.level === 0)
    return t(
      'Clear 35 gems. Tap a glowing card to fire it, or swipe it to aim.',
      'Elimina 35 gemas. Toca una carta para activarla o deslízala para apuntar.',
    );
  return t(
    'Collect the marked colors. Swipe two cards together to blast the board.',
    'Reúne los colores indicados. Une dos cartas para despejar el tablero.',
  );
}
function blastLight(origin, fused) {
  const stage = $('#fx');
  if (!stage || reduced()) return;
  const burst = document.createElement('div');
  burst.className = 'burst' + (fused ? ' eclipse' : '');
  burst.style.cssText = `left:${(col(origin) + 0.5) * 12.5}%;top:${(row(origin) + 0.5) * 12.5}%;color:${palette[match.board[origin]]}`;
  for (const i of range(fused ? 8 : 2)) {
    const ray = document.createElement('i');
    ray.style.transform = 'rotate(' + i * (fused ? 22.5 : 90) + 'deg)';
    burst.append(ray);
  }
  stage.append(burst);
  $('.boardFrame').animate(
    [
      { transform: 'scale(1)' },
      { transform: 'scale(.98)' },
      { transform: 'scale(1.018)' },
      { transform: 'none' },
    ],
    { duration: 360 },
  );
}
