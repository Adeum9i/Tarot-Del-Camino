'use strict';
// The stage number determines the goals. Each attempt rolls a fresh board.
const endlessKey = 'caminoEndlessV1';
function createEndless(stage, assist = 0) {
  const tier = Math.min(8, Math.floor((stage - 1) / 4));
  const kind = (stage - 1) % 5;
  // Keep the tutorial predictable, then vary goals and layouts across cycles.
  let seed = stage >>> 0;
  function roll(limit) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor(seed / 4294967296 * limit);
  }
  roll(1); // Discard the correlated first draw for consecutive stage numbers.
  const color = roll(6);
  const extra = tier ? roll(4) : 0;
  const goals = [
    { all: 40 + tier * 12 + extra * 3 },
    { [color]: 12 + tier * 2 + extra },
    { cards: 3 + Math.floor(tier / 2) },
    { [color]: 10 + tier * 2, [(color + 1 + roll(5)) % 6]: 9 + tier * 2 },
    { all: 65 + tier * 10 + extra * 2, cards: 3 + Math.floor(tier / 3) },
  ][kind];
  const q = {
    stage, assist, goals, board: refill([6, 7]), moves: 13 + Math.floor(tier / 2) + assist,
    charge: 0, next: 8, score: 0, shuffles: 2, tally: {}, seals: {},
  };
  if (stage >= 3) {
    const layouts = ['cross','square','stars','moon','heart','band','corners','crown'];
    setSeals(q, layouts[tier ? roll(layouts.length) : stage - 3], tier >= 4 && kind !== 1 ? 2 : 1);
  }
  // Keep the original first 36 stages and saved attempts intact.
  if (stage > 36) {
    const chapter = Math.floor((stage - 37) / 10);
    const pressure = Math.min(5, 1 + Math.floor(chapter / 2));
    const side = (color + 1 + roll(5)) % 6;
    if (stage % 10 === 0) {
      q.goals = { all: 90 + 6*pressure, cards: 3, [side]: 10 + pressure };
      q.seals = {};
      setSeals(q, ['stars','moon','heart','crown'][chapter % 4], 2);
    } else if (kind === 2) {
      q.goals = { cards: 4, [side]: 12 + pressure + roll(4) };
    } else if (kind === 0) {
      q.goals = { [color]: 12 + pressure, [side]: 11 + roll(4), all: 84 + pressure*5 };
    } else {
      q.moves -= Math.min(2, Math.floor(pressure / 2));
    }
    // A lighter stage after each checkpoint.
    if (stage % 10 === 1) q.goals = { all: 72 + roll(24) };
  }
  return q;
}
function endlessLabel(q) {
  return t('Endless · ', 'Infinito · ') + q.stage;
}
function continueEndless() {
  if (busy || !match.stage || !match.finished) return;
  match = match.stars ? createEndless(match.stage + 1)
    : createEndless(match.stage, Math.min(6, match.assist + 2));
  selected = -1;
  tip = '';
  persistMatch();
  pop.close();
  drawBoard();
}
function endlessResult(q) {
  const won = !!q.stars;
  const message = won
    ? t('Stages cleared', 'Etapas superadas') + ' · ' + q.stage
    : t('Fresh board, same goals. Extra moves', 'Nuevo tablero, mismas metas. Jugadas extra') +
      ' · +' + Math.min(6, q.assist + 2);
  dialog(endlessLabel(q),
    `<div class="medal">${won ? '★'.repeat(q.stars) : ico('gem')}</div>
    <strong>${q.score} ${t('points','puntos')}</strong><p>${message}</p>
    <button class="gold wide" onclick="continueEndless()">${won ? t('Next stage','Siguiente etapa') : t('Retry','Reintentar')} ${ico('next')}</button>`);
}
