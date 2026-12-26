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
