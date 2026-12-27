'use strict';
// Cells 0–5 are crystals. Cards 6–9 fall with gravity but never complete a regular match.
const powers = [17, 19, 18, 21],
  cells = range(64);
const jewelNames = [
  ['Amethyst', 'Amatista'],
  ['Rose quartz', 'Cuarzo rosa'],
  ['Citrine', 'Citrino'],
  ['Emerald', 'Esmeralda'],
  ['Sapphire', 'Zafiro'],
  ['Moonstone', 'Piedra lunar'],
];
const palette = [
  '#dd90ff',
  '#ffa5c2',
  '#ffda70',
  '#46ffc6',
  '#81bfff',
  '#ede9ff',
  '#aff0ff',
  '#ffcf65',
  '#d8acff',
  '#8af7ad',
];
const powerInfo = (n) =>
  [
    t('Clears its row and column', 'Borra su fila y columna'),
    t('Blasts a 5 × 5 area', 'Explota en un área de 5 × 5'),
    t('Clears the most common color', 'Borra el color más abundante'),
    t('Clears every crystal', 'Borra todos los cristales'),
  ][n - 6];
const col = (i) => i % 8,
  row = (i) => Math.floor(i / 8),
  isCard = (n) => n >= 6,
  randomGem = () => Math.floor(Math.random() * 6);
const adjacent = (i, j) => Math.abs(col(i) - col(j)) + Math.abs(row(i) - row(j)) === 1;
function findRuns(b) {
  const hit = new Set();
  let longest = 0;
  for (const step of [1, 8]) {
    for (let start = 0; start < 8; start++) {
      let pos = step === 1 ? start * 8 : start;
      for (let j = 0; j < 8; ) {
        const id = b[pos];
        let size = 1;
        while (j + size < 8 && b[pos + size * step] === id) size++;
        if (!isCard(id) && size >= 3) {
          longest = Math.max(longest, size);
          for (let k = 0; k < size; k++) hit.add(pos + k * step);
        }
        pos += size * step;
        j += size;
      }
    }
  }
  return { hit, longest };
}
function exchange(b, i, j) {
  [b[i], b[j]] = [b[j], b[i]];
}
function possible(b) {
  for (const i of cells) {
    if (isCard(b[i])) continue;
    for (const j of [i + 1, i + 8]) {
      if (j >= 64 || !adjacent(i, j) || isCard(b[j]) || b[i] === b[j]) continue;
      exchange(b, i, j);
      const wins = findRuns(b).hit.size;
      exchange(b, i, j);
      if (wins) return [i, j];
    }
  }
  return [];
}
function refill(special = []) {
  let b;
  do {
    b = [];
    for (const i of cells) {
      let n;
      do {
        n = randomGem();
      } while (
        (col(i) > 1 && b[i - 1] === n && b[i - 2] === n) ||
        (i >= 16 && b[i - 8] === n && b[i - 16] === n)
      );
      b.push(n);
    }
    const spots = shuffle(cells.filter((i) => col(i) > 0 && col(i) < 7 && row(i) > 0 && row(i) < 7));
    special.forEach((card, i) => (b[spots[i]] = card));
  } while (!possible(b).length);
  return b;
}
function restoreMatch() {
  const s = read('caminoMatchV1', {});
  const b = s.board;
  const valid =
    Array.isArray(b) &&
    b.length === 64 &&
    b.every((n) => Number.isInteger(n) && n >= 0 && n < 10) &&
    b.filter(isCard).length <= 4 &&
    !findRuns(b).hit.size;
  let board = valid ? b : refill();
  if (!s.powerVersion && !board.some(isCard)) board[27] = 6;
  if (!possible(board).length) board = refill(board.filter(isCard));
  return { board, score: Number(s.score) || 0, charge: s.charge || 0, next: s.next ?? 7, powerVersion: 1 };
}
let match = restoreMatch(),
  busy = false,
  selected = -1,
  tip = '';
function persistMatch() {
  if (match.journey) {
    save(trailKey, trail);
    return;
  }
  if (match.stage) return save(endlessKey, match);
  if (match.goals) return save(questKey, match);
  save('caminoMatchV1', match);
  save('caminoMatchBest', Math.max(match.score, read('caminoMatchBest', 0)));
}
persistMatch();
function powerName(n) {
  return cardName(powers[n - 6]);
}
function cellLabel(n, i) {
  return isCard(n) ? powerName(n) + ' · ' + powerInfo(n) : jewelNames[n][l()] + ' ' + (i + 1);
}
function boardMarkup() {
  return match.board
    .map(
      (n, i) =>
        `<button data-cell="${i}" class="${match.seals?.[i] ? 'sealed seal' + match.seals[i] + ' ' : ''}${isCard(n) ? 'special ' : ''}${selected === i ? 'selected' : ''}" style="--aura:${palette[n]}" aria-label="${cellLabel(n, i)}${match.seals?.[i] ? ' · ' + goalName('seals') + ' × ' + match.seals[i] : ''}" aria-pressed="${selected === i}">${isCard(n) ? tarot(powers[n - 6], true) : gem(n)}</button>`,
    )
    .join('');
}
function drawBoard() {
  const { score, board, charge, next } = match,
    first = board.find(isCard),
    bonus = read('caminoPower', 0);
  root.innerHTML = `<div class="matchTitle">${match.journey ? eyebrow(stageLabel() + ' · El Camino Místico') : ''}<h1>Crystal Match</h1></div>
 ${
   match.journey
     ? ''
     : `<div class="switchMode"><button onclick="playMode('quest')" aria-pressed="${!!match.goals && !match.stage}">${t('Quests', 'Retos')}</button><button onclick="playMode('endless')" aria-pressed="${!!match.stage}">${t('Endless','Infinito')}</button><button onclick="playMode('classic')" aria-pressed="${!match.goals}">${t('Classic', 'Clásico')}</button></div>`
 }
 ${
   match.goals
     ? questStats()
     : match.journey
       ? `<div class="goal"><strong>${t('Clear 24 crystals', 'Elimina 24 cristales')}</strong><span id="score">${Math.min(24, match.cleared)} / 24</span></div>`
       : `
 <div class="stats"><div>${t('Score', 'Puntos')}<strong id="score">${score.toLocaleString(lang)}</strong></div><div>${t('Cards', 'Cartas')}<strong>${board.filter(isCard).length}</strong></div><div>${t('Best', 'Récord')}<strong>${Math.max(score, read('caminoMatchBest', 0)).toLocaleString(lang)}</strong></div></div>`
 }
 ${match.finished ? `<button class="gold wide" onclick="questEnd()">${match.stars ? t('Level complete', 'Nivel superado') : t('Out of moves · Retry', 'Sin jugadas · Reintentar')}</button>` : ''}
 <div class="charge">${tarot(powers[next - 6])}<div><div class="between"><b>${t('Next card', 'Próxima carta')} · ${powerName(next)}</b><span>${charge} / 3</span></div><div class="track"><i style="width:${(charge / 3) * 100}%"></i></div></div></div>
 <div class="boardFrame"><div class="board" aria-label="${t('Crystal board', 'Tablero de cristales')}">${boardMarkup()}</div><div id="fx" aria-hidden="true"></div></div>
 <div id="tip" role="status">${tip || (match.goals ? questTip(match) : first ? t('Tap the glowing card. ', 'Toca la carta brillante. ') + powerName(first) + ' · ' + powerInfo(first) : t('Swap two neighbors to match 3. Match 4 to summon a card.', 'Intercambia vecinas para unir 3. Une 4 para invocar una carta.'))}</div>
 <div class="tools"><button onclick="hintMove()">${ico('bulb')}${t('Hint', 'Pista')}</button><button onclick="shuffleBoard()" ${match.goals && !match.journey && !match.shuffles ? 'disabled' : ''}>${ico('shuffle')}${t('Shuffle', 'Mezclar')}${match.goals && !match.journey ? ' ' + match.shuffles : ''}</button><button onclick="crystalHelp()">${ico('cards')}${t('Powers', 'Poderes')}</button></div>
 ${!match.journey && read('caminoWorldReady', false) ? `<button class="gold wide" onclick="useBonus(true)">${ico('crown')}${t('Play The World', 'Jugar El Mundo')}</button>` : ''}
 ${!match.journey && bonus ? `<button class="gold wide" onclick="useBonus()">${ico('gem')} ${t('Play bonus card', 'Usar carta extra')} · ${bonus}</button>` : ''}`;
  const grid = $('.board');
  if (match.finished) {
    root
      .querySelectorAll('.board button,.tools button,[onclick^=useBonus]')
      .forEach((el) => (el.disabled = true));
    return;
  }
  let touch = null;
  grid.onpointerdown = (e) => {
    const tile = e.target.closest('button');
    if (!tile || busy || !e.isPrimary || e.button !== 0) return;
    touch = [Number(tile.dataset.cell), e.clientX, e.clientY, e.pointerId];
    tile.setPointerCapture(e.pointerId);
  };
  grid.onpointercancel = () => {
    touch = null;
  };
  grid.onpointerup = (e) => {
    if (!touch || touch[3] !== e.pointerId || busy) return;
    const [i, x, y] = touch;
    touch = null;
    const dx = e.clientX - x,
      dy = e.clientY - y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 13) return pick(i);
    const j = i + (Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : 8 * Math.sign(dy));
    if (j >= 0 && j < 64 && adjacent(i, j)) {
      if (isCard(match.board[i])) move(i, undefined, j);
      else if (isCard(match.board[j])) move(j, undefined, i);
      else move(i, j);
    }
  };
  grid.onclick = (e) => {
    if (e.detail === 0 && e.target.closest('button')) pick(Number(e.target.closest('button').dataset.cell));
  };
}
const tile = (i) => $('#game [data-cell="' + i + '"]');
function pick(i) {
  if (busy || !['match', 'pass'].includes(view)) return;
  if (isCard(match.board[i]))
    return move(i, undefined, selected !== -1 && adjacent(i, selected) ? selected : undefined);
  if (selected !== -1 && adjacent(i, selected)) return move(selected, i);
  selected = selected === i ? -1 : i;
  document.querySelectorAll('[data-cell]').forEach((el, j) => {
    el.classList.toggle('selected', selected === j);
    el.classList.remove('hinted');
    el.setAttribute('aria-pressed', selected === j);
  });
}
function hintMove() {
  if (busy) return;
  selected = -1;
  const linked = cells.find(
    (i) => isCard(match.board[i]) && cells.some((j) => adjacent(i, j) && isCard(match.board[j])),
  );
  if (linked !== undefined) {
    const other = cells.find((j) => adjacent(linked, j) && isCard(match.board[j]));
    tip = t(
      'Swipe between these two cards for a full blast.',
      'Desliza una carta sobre la otra para una explosión total.',
    );
    drawBoard();
    [linked, other].forEach((i) => tile(i).classList.add('hinted'));
    return;
  }
  const suggestion = match.checkpoint ? waveHint(match) : possible(match.board);
  tip =
    suggestion.length === 1
      ? t('Tap the highlighted card.', 'Toca la carta resaltada.')
      : t('Swap the two lit crystals.', 'Intercambia los dos cristales iluminados.');
  drawBoard();
  suggestion.forEach((i) => tile(i).classList.add('hinted'));
}
function shuffleBoard() {
  if (busy || match.finished) return;
  if (match.goals && !match.journey) {
    if (!match.shuffles) return;
    match.shuffles--;
  }
  selected = -1;
  tip = '';
  match.board = refill(match.board.filter(isCard));
  persistMatch();
  drawBoard();
  notes([392, 494, 587]);
}
function summon(world = false) {
  const b = match.board;
  if (b.filter(isCard).length >= 4) return -1;
  const spots = cells.filter((i) => !isCard(b[i]) && col(i) > 0 && col(i) < 7 && row(i) > 0 && row(i) < 7);
  const neighbors = spots.filter((i) => cells.some((j) => isCard(b[j]) && adjacent(i, j)));
  const i = shuffle(neighbors.length && Math.random() < 0.36 ? neighbors : spots)[0];
  if (world) b[i] = 9;
  else {
    b[i] = match.next;
    match.next = match.next >= (unlocked() ? 9 : 8) ? 6 : match.next + 1;
  }
  return i;
}
function useBonus(world = false) {
  const count = read('caminoPower', 0);
  if (busy || match.finished || (world ? !read('caminoWorldReady', false) : count <= 0)) return;
  const i = summon(world);
  if (i === -1) return notify(t('Use a glowing card first', 'Usa una carta brillante primero'));
  if (world) save('caminoWorldReady', false);
  else save('caminoPower', count - 1);
  if (!possible(match.board).length) match.board = refill(match.board.filter(isCard));
  persistMatch();
  tip = '';
  drawBoard();
  tile(i)?.classList.add('dealt');
  notes([392, 523, 784]);
}
// A card hit by another card fires once, even if several areas overlap.
function blast(b, origin) {
  const hit = new Set(),
    queue = [origin],
    triggered = new Set();
  const counts = range(6).map((n) => b.filter((x) => x === n).length),
    popular = counts.indexOf(Math.max(...counts));
  while (queue.length) {
    const p = queue.shift();
    if (triggered.has(p)) continue;
    triggered.add(p);
    for (const i of cells) {
      const dx = Math.abs(col(i) - col(p)),
        dy = Math.abs(row(i) - row(p));
      if (
        b[p] === 9 ||
        i === p ||
        (b[p] === 6 && (dx === 0 || dy === 0)) ||
        (b[p] === 7 && dx <= 2 && dy <= 2) ||
        (b[p] === 8 && b[i] === popular)
      ) {
        if (isCard(b[i]) && !hit.has(i)) queue.push(i);
        hit.add(i);
      }
    }
  }
  return { hit, longest: 0, triggered };
}
function gravity(b, hit) {
  const distance = Array(64).fill(0);
  for (let c = 0; c < 8; c++) {
    let dest = 56 + c;
    for (let i = dest; i >= 0; i -= 8)
      if (!hit.has(i)) {
        distance[dest] = (dest - i) / 8;
        b[dest] = b[i];
        dest -= 8;
      }
    const holes = (dest - c) / 8 + 1;
    for (let i = dest; i >= 0; i -= 8) {
      b[i] = randomGem();
      distance[i] = holes;
    }
  }
  return distance;
}
function animateTile(i, frames, duration, delay = 0) {
  const el = tile(i);
  if (reduced() || !el?.animate) return;
  el.animate(frames, { duration, delay, easing: 'cubic-bezier(.22,.75,.27,1)', fill: 'both' });
}
function flare(x, y, color, count = 6) {
  const stage = $('#fx');
  if (!stage || reduced()) return;
  for (let j = 0; j < count; j++) {
    const spark = document.createElement('i'),
      angle = Math.random() * Math.PI * 2,
      r = 18 + Math.random() * 50;
    spark.style.cssText = `left:${x}%;top:${y}%;background:${j % 3 ? color : '#fff'};color:${color}`;
    stage.append(spark);
    const dx = r * Math.cos(angle),
      dy = r * Math.sin(angle);
    spark.animate(
      [
        { transform: 'scale(1.6)' },
        { transform: `translate(${dx}px,${dy}px) scale(.1) rotate(250deg)`, opacity: 0 },
      ],
      { duration: 320 + Math.random() * 270, easing: 'ease-out' },
    ).onfinish = () => spark.remove();
  }
}
// A short bass thump punctuates the flash, only while game sounds are on.
function impact(fused) {
  if (!music || !context) return;
  const at = context.currentTime,
    osc = context.createOscillator(),
    gain = context.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(fused ? 240 : 330, at);
  osc.frequency.exponentialRampToValueAtTime(55, at + 0.24);
  gain.gain.setValueAtTime(0.001, at);
  gain.gain.exponentialRampToValueAtTime(fused ? 0.34 : 0.19, at + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, at + (fused ? 0.66 : 0.38));
  osc.connect(gain);
  gain.connect(soundtrack.effects);
  osc.start(at);
  osc.stop(at + 0.68);
}
async function revealPower(i, run) {
  const fx = $('#fx');
  if (!fx) return;
  const n = match.board[i];
  notes([196, 392, 494, 587, 784]);
  fx.innerHTML = `<div class="cast" style="--aura:${palette[n]}"><div>${halo()}${tarot(powers[n - 6])}</div><b>${run.fused ? t('Eclipse!', '¡Eclipse!') : powerName(n)}</b><span>${run.fused ? t('Full board blast', 'Explosión total') : powerInfo(n)}${run.triggered.size > 1 ? ' × ' + run.triggered.size : ''}</span></div>`;
  await sleep(1030);
  fx.replaceChildren();
  blastLight(i, run.fused);
  impact(run.fused);
  for (const p of run.triggered) {
    const ring = document.createElement('b');
    ring.style.cssText = `left:${(col(p) + 0.5) * 12.5}%;top:${(row(p) + 0.5) * 12.5}%;color:${palette[match.board[p]]}`;
    fx.append(ring);
  }
  notes([196, 262, 523, 784]);
}
// Keep move feedback in the hint area so it never covers a control.
function moveFeedback(text) {
  if (!match.goals || match.journey) return notify(text);
  const line = $('#tip'),
    hint = line.textContent;
  line.textContent = text;
  line.classList.add('scored');
  setTimeout(() => {
    if (!line.isConnected) return;
    line.textContent = hint;
    line.classList.remove('scored');
  }, 1350);
}
async function move(a, b, aim) {
  if (busy || match.finished || !['match', 'pass'].includes(view)) return;
  busy = true;
  selected = -1;
  tip = '';
  const before = match.checkpoint ? { ...match.tally } : null;
  const grid = match.board,
    card = b === undefined;
  let gain = 0,
    combo = 0,
    earned = false,
    spark = false;
  try {
    let run;
    if (card) {
      if (aim !== undefined && adjacent(a, aim)) {
        if (isCard(grid[aim])) {
          run = {
            fused: true,
            hit: new Set(cells),
            longest: 0,
            triggered: new Set(cells.filter((i) => isCard(grid[i]))),
          };
        } else {
          exchange(grid, a, aim);
          a = aim;
          $('.board').innerHTML = boardMarkup();
        }
      }
      run ??= blast(grid, a);
      await revealPower(a, run);
    } else {
      const dx = tile(b).offsetLeft - tile(a).offsetLeft,
        dy = tile(b).offsetTop - tile(a).offsetTop;
      for (const [id, sign] of [
        [a, 1],
        [b, -1],
      ])
        animateTile(
          id,
          [{ transform: 'none' }, { transform: `translate(${dx * sign}px,${dy * sign}px)` }],
          155,
        );
      await sleep(160);
      exchange(grid, a, b);
      run = findRuns(grid);
      if (!run.hit.size) {
        exchange(grid, a, b);
        tip = t('Try again. Line up 3 of the same color.', 'Inténtalo de nuevo. Alinea 3 del mismo color.');
        notes([220, 196]);
        await sleep(80);
        return;
      }
      match.charge++;
      if (['match', 'pass'].includes(view)) drawBoard();
    }
    if (match.goals && !match.journey) match.moves--;
    while (run.hit.size && combo < 35) {
      if (run.longest >= 4 || match.charge >= 3) earned = true;
      combo++;
      if (before && !spark && !reduced()) spark = flySpark(run);
      if (match.goals) questHit(run);
      else if (match.journey) match.cleared += Array.from(run.hit).filter((i) => !isCard(grid[i])).length;
      const points = run.hit.size * 10 * combo;
      gain += points;
      match.score += points;
      if (['match', 'pass'].includes(view)) {
        const stage = $('#fx'),
          label = document.createElement('strong');
        label.textContent = '+' + points + (combo > 1 ? '  ×' + combo : '');
        stage.append(label);
        // Short glass transients climb as the cascade builds.
        const pitch = 2 ** (Math.min(combo - 1, 6) / 12);
        const chimes = run.longest >= 4 || card && combo === 1
          ? [660, 990, 1320, 1980] : [880, 1320];
        notes(chimes.map(f => f * pitch));
        for (const i of run.hit) {
          const delay = card && combo === 1 ? Math.hypot(col(a) - col(i), row(a) - row(i)) * 18 : 0;
          animateTile(
            i,
            [
              { filter: 'brightness(1)' },
              { transform: 'scale(1.18)', filter: 'brightness(2.4)' },
              { transform: 'scale(.15) rotate(40deg)', opacity: 0 },
            ],
            235,
            delay,
          );
          flare((col(i) + 0.5) * 12.5, (row(i) + 0.5) * 12.5, palette[grid[i]], run.hit.size > 24 ? 4 : 7);
        }
        await sleep(card && combo === 1 ? 390 : 310);
      }
      const drops = gravity(grid, run.hit);
      if (['match', 'pass'].includes(view)) {
        $('.board').innerHTML = boardMarkup();
        if (match.goals) $('.questStatus').outerHTML = questStats();
        else
          $('#score').textContent = match.journey
            ? Math.min(24, match.cleared) + ' / 24'
            : match.score.toLocaleString(lang);
        drops.forEach((d, i) => {
          if (d)
            animateTile(
              i,
              [
                { transform: `translateY(-${d * 109}%)`, opacity: 0.55 },
                { transform: 'translateY(4%)', opacity: 1, offset: 0.84 },
                { transform: 'none', opacity: 1 },
              ],
              260,
            );
        });
        await sleep(275);
      }
      run = findRuns(grid);
    }
    const dealt = earned ? summon() : -1;
    if (dealt >= 0) match.charge = 0;
    else match.charge = Math.min(3, match.charge);
    if (run.hit.size || !possible(grid).length) match.board = refill(grid.filter(isCard));
    const message = before && advanceFinale(match, before);
    if (match.goals && checkQuest()) return;
    if (match.journey && match.cleared >= 24) {
      busy = false;
      finishPass();
      return;
    }
    persistMatch();
    if (['match', 'pass'].includes(view)) {
      drawBoard();
      if (dealt >= 0) {
        tile(dealt)?.classList.add('dealt');
        notes([523, 659, 784, 1046]);
      }
      if (message) {
        moveFeedback(message);
        if (!reduced())
          $('.questStatus').animate([{ filter: 'brightness(1.65)' }, { filter: 'none' }], { duration: 520 });
        return;
      }
      moveFeedback(
        (dealt >= 0
          ? t('Card dealt', 'Carta nueva')
          : combo > 1
            ? 'Combo ×' + combo
            : t('Crystals', 'Cristales')) +
          '  +' +
          gain,
      );
    }
  } finally {
    busy = false;
    if (!gain && ['match', 'pass'].includes(view)) drawBoard();
  }
}
function crystalHelp() {
  dialog(
    t('Tarot powers', 'Poderes del tarot'),
    `<p>${t('Swipe a card onto a neighbor to aim, or onto another card to unleash an Eclipse. Two cards together clear the entire board.', 'Desliza una carta a la casilla vecina para apuntar o sobre otra carta para activar un Eclipse que despeja todo el tablero.')}</p>
 ${
   match.goals
     ? `<p>${match.journey || match.stage ? '' : waveLabel(match) + ' · '}${questSummary(match)}</p>
 ${match.checkpoint ? `<p>${finaleRules(match)}</p>` : ''}
 <p>${t('Match on or beside seals, or hit them with a card blast. Double seals take two hits. Cards count when activated.', 'Combina sobre un sello o a su lado, o golpéalo con una explosión. Los dobles necesitan dos golpes. Las cartas cuentan.')}</p>
 ${
   match.journey
     ? ''
     : match.stage ? `<p>${t('Clear every goal to advance. Two free shuffles per stage. Retries add up to six extra moves.', 'Cumple todas las metas para avanzar. Dos mezclas gratis por etapa. Los reintentos añaden hasta seis jugadas.')}</p>`
     : `<p>${t('Win both waves to advance. Your cards and up to 2 spare moves carry over. Wave 2 has a checkpoint and fresh moves. Finish with 2 or 5 moves left for extra stars.', 'Supera ambas fases para avanzar. Conservas las cartas y hasta 2 jugadas sobrantes. La fase 2 añade jugadas y un punto de guardado. Termina con 2 o 5 jugadas para ganar estrellas extra.')}</p>
 <p>${t('Each swap that makes a match or triggers a card costs one move. You have two free shuffles per wave.', 'Cada intercambio válido o activación de carta cuesta una jugada. Puedes mezclar dos veces por fase.')}</p>`
 }`
     : ''
 }
 <p>${t('Swipe or tap two neighbors to line up 3 crystals. Tap a glowing tarot card to fire it. Blasts can trigger other cards.', 'Desliza o toca dos gemas vecinas para alinear 3. Toca una carta brillante para activarla. Las explosiones pueden activar otras cartas.')}</p>
 ${powers.map((id, i) => `<div class="powerHelp">${tarot(id)}<div><strong>${cardName(id)}</strong><br>${powerInfo(i + 6)}${i === 3 && !unlocked() ? '<br><small>' + t('Find all 8 treasures in El Camino Místico.', 'Encuentra los 8 tesoros en El Camino Místico.') + '</small>' : ''}</div></div>`).join('')}
 <p>${t('Get a card after 3 successful swaps or a line of 4 or more. Up to 4 cards fit on the board. Each cascade multiplies points.', 'Recibe una carta tras 3 movimientos válidos o una línea de 4 o más. Caben 4 cartas en el tablero. Cada cascada multiplica los puntos.')}</p>
 <button class="gold wide" onclick="pop.close()">${t('Play', 'Jugar')}</button>`,
  );
}
