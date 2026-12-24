'use strict';
// A quest keeps its live board, score and cards between waves. A retry restores
// the snapshot taken before the second wave, never the player's bonus inventory.
const guardiansKey = 'caminoGuardians';
// Lights are jewel IDs, in the order they must be collected.
const finales = [
  { moves: 12, lights: [0, 1, 4, 3, 2] },
  { moves: 12, lights: [0, 5, 0, 4], pattern: 'cross' },
  { moves: 15, lights: [2, 4, 2, 5, 0, 5, 2], pattern: 'square' },
  { moves: 14, lights: [1, 0, 3, 1, 5], pattern: 'heart' },
  { moves: 15, guardian: 17, color: 4, hp: 34, pattern: 'stars' },
  { moves: 14, lights: [5, 4, 0, 2, 5], pattern: 'moon' },
  { moves: 15, lights: [3, 4, 3, 5, 0, 1], pattern: 'square' },
  { moves: 15, lights: [2, 1, 2, 4, 3, 2], pattern: 'cross', layers: 2 },
  { moves: 16, lights: [1, 5, 1, 4, 1, 0], pattern: 'heart' },
  { moves: 17, guardian: 16, color: 2, hp: 44, pattern: 'band' },
  { moves: 16, lights: [0, 4, 5, 2, 0, 4], pattern: 'stars', layers: 2 },
  { moves: 17, lights: [3, 1, 0, 4, 2, 5, 3], pattern: 'corners' },
  { moves: 18, lights: [5, 0, 5, 1, 4, 0, 5], pattern: 'moon', layers: 2 },
  { moves: 18, lights: [1, 2, 0, 3, 2, 4, 1], pattern: 'heart', layers: 2 },
  { moves: 20, guardian: 18, color: 5, hp: 50, pattern: 'moon', layers: 2 },
  { moves: 19, lights: [3, 2, 1, 0, 5, 4, 3, 2], pattern: 'band', layers: 2 },
  { moves: 19, lights: [4, 5, 0, 5, 3, 2, 4, 0], pattern: 'corners', layers: 2 },
  { moves: 20, lights: [2, 0, 5, 1, 3, 4, 1, 2], pattern: 'crown', layers: 2 },
];
const guardianOf = (q) => !q.journey && finales[q.level].guardian;
const shielded = (q) => (q.goals.seals || 0) > (q.tally.seals || 0);
function waveColor(q) {
  if (!q.checkpoint) return;
  const f = finales[q.level];
  return f.lights ? f.lights[q.tally.lights || 0] : shielded(q) ? undefined : f.color;
}
function setSeals(q, pattern, layers = 1) {
  const cells = patterns[pattern];
  q.seals = Object.fromEntries(cells.map((i) => [i, layers]));
  if (cells.length) q.goals.seals = cells.length * layers;
}
function secondWave(q, checkpoint) {
  const f = finales[q.level];
  const next = {
    level: q.level,
    journey: false,
    checkpoint,
    ...checkpoint,
    board: [...checkpoint.board],
    shuffles: 2,
    goals: f.lights ? { lights: f.lights.length } : { damage: f.hp },
    tally: {},
    seals: {},
  };
  if (f.lights && f.pattern) setSeals(next, f.pattern, f.layers);
  return next;
}
function beginFinale() {
  const { board, moves, next, charge, score, level } = match;
  match = secondWave(match, {
    board,
    next,
    charge,
    score,
    moves: finales[level].moves + Math.min(2, moves),
  });
  persistMatch();
  drawBoard();
  showFinale();
}
function retryFinale() {
  if (busy || !match.finished || match.stars || !match.checkpoint) return;
  match = secondWave(match, match.checkpoint);
  selected = -1;
  tip = '';
  pop.close();
  persistMatch();
  drawBoard();
}
// Count a whole move only after its cascades have settled. A single Eclipse
// can earn one light or trigger a shield, but cannot bypass every objective.
function advanceFinale(q, before) {
  const f = finales[q.level];
  const gained = (k) => (q.tally[k] || 0) - (before[k] || 0);
  if (f.lights) {
    const color = waveColor(q);
    if (color !== undefined && gained(color)) {
      q.tally.lights = (q.tally.lights || 0) + 1;
      return t('Star lit', 'Estrella encendida') + ' · ' + q.tally.lights + ' / ' + f.lights.length;
    }
    return;
  }
  if ((before.seals || 0) < (q.goals.seals || 0)) {
    if (!shielded(q)) return t('Shield broken!', '¡Escudo roto!');
    return;
  }
  const damage = gained(f.color) + gained('cards') * 4;
  if (!damage) return;
  const old = q.tally.damage || 0;
  q.tally.damage = Math.min(f.hp, old + damage);
  if (!q.goals.seals && q.tally.damage >= f.hp / 2) {
    q.tally.damage = f.hp / 2;
    setSeals(q, f.pattern, f.layers);
    return t('Shield up! Break the seals.', '¡Escudo activo! Rompe los sellos.');
  }
  return cardName(f.guardian) + '  −' + damage;
}

function waveLabel(q) {
  return t('Wave ', 'Fase ') + (q.checkpoint ? '2' : '1') + ' / 2';
}
function lightTrail(q) {
  const { lights } = finales[q.level];
  const done = q.tally.lights || 0;
  return `<div class="lightTrail" role="img" aria-label="${t('Stars lit', 'Estrellas encendidas')} ${done}/${lights.length}">${lights
    .map(
      (color, i) =>
        `<i class="${i < done ? 'shining' : i === done ? 'focusGem' : 'waiting'}" style="--glow:${palette[color]}">${i < done ? ico('star') : gem(color)}</i>`,
    )
    .join('')}</div>`;
}
function guardianStatus(q) {
  const { guardian, color, hp } = finales[q.level];
  const life = hp - (q.tally.damage || 0);
  const ward = shielded(q);
  return `<div class="guardianStatus ${ward ? 'ward' : ''}">
    <img src="${art(guardian)}" alt="">
    <div><strong>${cardName(guardian)} <small>${life} / ${hp}</small></strong>
    <div class="life" role="meter" aria-label="${t('Guardian health', 'Vida del guardián')}" aria-valuemin="0" aria-valuemax="${hp}" aria-valuenow="${life}"><i style="width:${(100 * life) / hp}%"></i></div></div>
    ${ward ? `<b>◇ ${q.tally.seals || 0}/${q.goals.seals}</b>` : `<b>${gem(color)} −1 ${ico('cards')} −4</b>`}
  </div>`;
}
function finaleTip(q) {
  const color = waveColor(q);
  if (color === undefined)
    return t(
      'Break the remaining seals with nearby matches or card blasts.',
      'Rompe los sellos restantes con combinaciones cercanas o cartas.',
    );
  const name = jewelNames[color][l()];
  if (guardianOf(q))
    return t(
      'Clear ' + name + ' or fire a card to hit ' + cardName(guardianOf(q)) + '.',
      'Elimina ' + name + ' o activa una carta para atacar a ' + cardName(guardianOf(q)) + '.',
    );
  return t(
    'Clear ' + name + ' to light the next star. Blasts count!',
    'Elimina ' + name + ' para encender la siguiente estrella. ¡Las cartas cuentan!',
  );
}
function finaleRules(q) {
  const { guardian, color } = finales[q.level];
  if (guardian) {
    const name = jewelNames[color][l()];
    return t(
      'Each ' +
        name +
        ' deals 1 damage. Each card fired deals 4. At half health, break the shield before attacking again.',
      'Cada gema de ' +
        name.toLowerCase() +
        ' hace 1 punto de daño y cada carta activada hace 4. A media vida, rompe el escudo para seguir atacando.',
    );
  }
  return (
    t(
      'Clear the glowing color to light a star. Follow the gems from left to right, one star per move. Card blasts count.',
      'Elimina el color iluminado para encender una estrella. Sigue las gemas de izquierda a derecha, una estrella por jugada. Las cartas cuentan.',
    ) + (q.goals.seals ? t(' Break all the seals too.', ' Rompe también todos los sellos.') : '')
  );
}
function guardianArt(id) {
  return `<div class="guardianArt">${halo()}${tarot(id)}</div>`;
}
function showFinale() {
  const q = match,
    boss = guardianOf(q);
  dialog(
    boss ? cardName(boss) : t('Light the stars', 'Enciende las estrellas'),
    `${eyebrow(waveLabel(q) + ' · ' + (boss ? t('Guardian', 'Guardián') : t('Constellation', 'Constelación')))}
    ${boss ? guardianArt(boss) : lightTrail(q)}
    <p>${finaleRules(q)}</p>
    <small>${t('Checkpoint saved · Retry from wave 2', 'Progreso guardado · Reintenta desde la fase 2')}</small>
    <button class="wide gold" onclick="pop.close()">${t('Play', 'Jugar')} · ${q.moves} ${t('moves', 'jugadas')} ${ico('next')}</button>`,
    'finale',
  );
}
function guardianGallery() {
  const won = read(guardiansKey, []);
  return `<div class="guardianGallery">${finales
    .map(({ guardian }, i) =>
      guardian
        ? `<div class="${won.includes(guardian) ? 'captured' : ''}"><img alt="" src="${art(guardian)}"><span>${won.includes(guardian) ? '★ ' : ''}${cardName(guardian)}</span><small>${t('Level', 'Nivel')} ${i + 1}</small></div>`
        : '',
    )
    .join('')}</div>`;
}

// Prefer a move that advances the current objective. If there is no direct
// shot, favor a long match to charge a new card or change the board.
function waveHint(q) {
  const color = waveColor(q);
  const b = q.board;
  let best = -1,
    suggested;
  function consider(run, action) {
    if (!run.hit.size) return;
    let score = run.hit.size + (run.longest >= 4 ? 8 : 0);
    if (color !== undefined && Array.from(run.hit).some((i) => b[i] === color)) score += 100;
    if (run.triggered && q.goals.damage && !shielded(q)) score += 45;
    for (const key of Object.keys(q.seals)) {
      if (q.seals[key] && touchesSeal(run, +key)) score += 12;
    }
    if (score > best) {
      best = score;
      suggested = action;
    }
  }
  for (const i of cells) {
    if (isCard(b[i])) {
      consider(blast(b, i), [i]);
      continue;
    }
    for (const j of [i + 1, i + 8]) {
      if (j >= 64 || !adjacent(i, j) || isCard(b[j]) || b[i] === b[j]) continue;
      exchange(b, i, j);
      consider(findRuns(b), [i, j]);
      exchange(b, i, j);
    }
  }
  return suggested || [];
}

// Send one spark from the clearing tile to the active light or guardian.
function flySpark(run) {
  const target = $('.focusGem, .guardianStatus img');
  const color = waveColor(match);
  if (!target || color === undefined) return false;
  const from = Array.from(run.hit).find(
    (i) => match.board[i] === color || (guardianOf(match) && isCard(match.board[i])),
  );
  if (from === undefined) return false;
  const fx = $('#fx'),
    start = tile(from).getBoundingClientRect(),
    end = target.getBoundingClientRect();
  const x = start.x + start.width / 2,
    y = start.y + start.height / 2;
  const dx = end.x + end.width / 2 - x,
    dy = end.y + end.height / 2 - y;
  const origin = fx.getBoundingClientRect();
  const spark = document.createElement('span');
  spark.className = 'starFlight';
  spark.style.cssText = `left:${x - origin.x}px;top:${y - origin.y}px;color:${palette[color]}`;
  spark.innerHTML = ico('star');
  fx.append(spark);
  spark.animate(
    [
      { transform: 'scale(.55)', opacity: 0.35 },
      {
        transform: `translate(${dx * 0.38}px,${dy * 0.54}px) scale(1.45) rotate(110deg)`,
        opacity: 1,
        offset: 0.54,
      },
      { transform: `translate(${dx}px,${dy}px) scale(.6) rotate(210deg)`, opacity: 0.9 },
    ],
    { duration: 490, easing: 'ease-out' },
  ).onfinish = () => spark.remove();
  return true;
}
