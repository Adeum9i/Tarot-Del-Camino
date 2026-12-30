'use strict';
// A shared edge and its reverse use the same cubic curves, including the tab.
const cuts = [
  [2, 3],
  [3, 4],
  [4, 5],
];
const puzzleKey = 'caminoPuzzleV1',
  galleryKey = 'caminoRestored';
const album = () => read(galleryKey, {});
const puzzleTitle = () => t('Tarot Jigsaw', 'Rompecabezas');
let puzzle = read(puzzleKey, null),
  pieceSelection = null,
  dragPiece = null;
function createPuzzle(id, size) {
  const [cols, rows] = cuts[size];
  return { id, size, loose: shuffle(range(cols * rows)), turns: 0, hints: 0 };
}
function startPuzzle(id, size) {
  puzzle = createPuzzle(id, size);
  save(puzzleKey, puzzle);
  go('jigsaw');
}
function openPuzzle(id) {
  const records = album();
  dialog(
    cardName(id),
    `<div class="prize">${tarot(id)}</div>${cuts.map(([w, h], i) => `<button class="wide ${i === 1 ? 'gold' : ''}" onclick="startPuzzle(${id},${i})">${w * h} ${t('pieces', 'piezas')} ${records[id + '-' + i] ? ico('check') : ''}</button>`).join('')}`,
  );
}
function showAlbum() {
  const records = album();
  const done = range(22).filter((id) => cuts.some((_, i) => records[id + '-' + i])).length;
  root.innerHTML = `<div class="intro">${eyebrow(done + ' / 22 · ' + t('Restored', 'Restauradas'))}<h1>${puzzleTitle()}</h1></div>
 ${puzzle?.loose.length ? `<button class="gold wide" onclick="go('jigsaw')">${t('Resume', 'Continuar')} · ${cardName(puzzle.id)}</button>` : ''}
 <p class="hint">${t('Choose a Major Arcana card and solve it in 6, 12 or 20 pieces.', 'Elige un arcano mayor y arma 6, 12 o 20 piezas.')}</p>
 <div class="album">${[17, 19, 18, ...range(22).filter((i) => ![17, 19, 18].includes(i))].map((id) => `<button onclick="openPuzzle(${id})">${tarot(id)}<span>${cardName(id)}</span><small>${cuts.map((_, i) => (records[id + '-' + i] ? '★' : '☆')).join(' ')}</small></button>`).join('')}</div>`;
}
function piecePath(i, w, h) {
  const x = i % w,
    y = Math.floor(i / w);
  const side = (axis, sign, tab) => {
    const line = axis === 'h' ? 'h' : 'v';
    if (!tab) return line + 100 * sign;
    const pairs = [
      [14, 0],
      [-7, 18],
      [17, 18],
      [24, 0],
      [3, -18],
      [17, -18],
    ];
    return (
      line +
      33 * sign +
      'c' +
      pairs.map(([a, b]) => (axis === 'h' ? [a * sign, b * tab] : [b * tab, a * sign]).join(' ')).join(' ') +
      line +
      33 * sign
    );
  };
  const bend = (k) => ((k * 17 + puzzle.id) % 5 < 2 ? 1 : -1);
  return (
    'M0 0' +
    side('h', 1, y && bend(i)) +
    side('v', 1, x < w - 1 && bend(i + 7)) +
    side('h', -1, y < h - 1 && bend(i + w)) +
    side('v', -1, x && bend(i + 6)) +
    'Z'
  );
}
function pieceImage(i, blank = false) {
  const [w, h] = cuts[puzzle.size],
    id = 'piece' + ++artSerial;
  const shape = piecePath(i, w, h);
  return `<svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" overflow="visible">
 <defs><clipPath id="${id}"><path d="${shape}"/></clipPath></defs>
 ${blank ? '' : `<g clip-path="url(#${id})"><image href="${art(puzzle.id)}" x="${-100 * (i % w)}" y="${-100 * Math.floor(i / w)}" width="${w * 100}" height="${h * 100}" preserveAspectRatio="none"/></g>`}
 <path d="${shape}" fill="${blank ? '#17112999' : 'none'}" stroke="${blank ? '#efd49fba' : '#fff2bf77'}" stroke-width="${blank ? 1.6 : 0.65}"/></svg>`;
}
function showPuzzle() {
  const { id, size, loose } = puzzle,
    [w, h] = cuts[size];
  pieceSelection = null;
  root.innerHTML = `<div class="intro">${eyebrow((view === 'restore' ? stageLabel() : puzzleTitle()) + ' · ' + (w * h - loose.length) + ' / ' + w * h)}<h1>${cardName(id)}</h1></div>
 <div class="jigFrame" style="--w:${w};--h:${h}"><div class="jigField" style="background-image:url('${art(id)}')">${range(
   w * h,
 )
   .map(
     (i) =>
       `<button data-place="${i}" aria-label="${t('Row', 'Fila')} ${Math.floor(i / w) + 1}, ${t('column', 'columna')} ${(i % w) + 1}" ${loose.includes(i) ? '' : 'disabled'}>${pieceImage(i, loose.includes(i))}</button>`,
   )
   .join('')}</div><b>${cardName(id)}</b></div>
 <p class="piecePrompt" role="status">${t('Drag a piece into place, or tap it and its spot.', 'Arrastra una pieza o toca la pieza y su lugar.')}</p>
 <div class="tray" style="--w:${w};--h:${h}">${loose
   .slice(0, 4)
   .map(
     (i, n) =>
       `<button data-piece="${i}" aria-label="${t('Piece', 'Pieza')} ${n + 1}" aria-pressed="false">${pieceImage(i)}</button>`,
   )
   .join('')}</div>
 <div class="tools"><button onclick="peek()">${ico('card')}${t('Peek', 'Ver')}</button><button onclick="pieceHint()">${ico('bulb')}${t('Hint', 'Pista')}</button><button onclick="cyclePieces()" ${loose.length <= 4 ? 'disabled' : ''}>${ico('shuffle')}${t('More', 'Más')}</button></div>`;
  const choose = (el) => {
    pieceSelection = +el.dataset.piece;
    root.querySelectorAll('[data-piece]').forEach((b) => b.setAttribute('aria-pressed', b === el));
    root.querySelector('.litSlot')?.classList.remove('litSlot');
    $('.piecePrompt').textContent = t('Where does this piece fit?', '¿Dónde encaja la pieza?');
  };
  const tray = $('.tray');
  tray.onclick = (e) => {
    const el = e.target.closest('button');
    if (el) choose(el);
  };
  tray.onpointerdown = (e) => {
    const el = e.target.closest('button');
    if (!el || !e.isPrimary || e.button !== 0) return;
    choose(el);
    el.setPointerCapture(e.pointerId);
    dragPiece = { el, x: e.clientX, y: e.clientY };
  };
  tray.onpointermove = (e) => {
    if (!dragPiece || !e.isPrimary) return;
    const { el, x, y } = dragPiece;
    el.style.transform = `translate(${e.clientX - x}px,${e.clientY - y}px) scale(1.15)`;
  };
  tray.onpointercancel = () => {
    if (dragPiece) dragPiece.el.style.transform = '';
    dragPiece = null;
  };
  tray.onpointerup = (e) => {
    if (!dragPiece || !e.isPrimary) return;
    tray.onpointercancel();
    const slot = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-place]');
    if (slot && !slot.disabled) fitPiece(+slot.dataset.place);
  };
  $('.jigField').onclick = (e) => {
    const el = e.target.closest('button');
    if (el && !el.disabled) fitPiece(+el.dataset.place);
  };
}
function savePuzzle() {
  if (view === 'restore') save(trailKey, trail);
  else save(puzzleKey, puzzle);
}
function peek() {
  dialog(
    cardName(puzzle.id),
    `<div class="jigPeek" style="aspect-ratio:1"><img src="${art(puzzle.id)}" alt=""></div><button class="wide gold" onclick="pop.close()">${t('Back to puzzle', 'Volver al juego')}</button>`,
  );
}
function cyclePieces() {
  puzzle.loose.push(...puzzle.loose.splice(0, 4));
  savePuzzle();
  showPuzzle();
}
function pieceHint() {
  if (pieceSelection === null) $('.tray button').click();
  puzzle.hints++;
  savePuzzle();
  $('[data-place="' + pieceSelection + '"]').classList.add('litSlot');
  $('.piecePrompt').textContent = t('Tap the golden space.', 'Toca el espacio dorado.');
}
function fitPiece(i) {
  if (pieceSelection === null || !puzzle.loose.includes(i)) return;
  puzzle.turns++;
  if (i !== pieceSelection) {
    notes([260, 220]);
    $('.piecePrompt').textContent = t(
      'Look at the edges and try again.',
      'Mira los bordes y prueba otra vez.',
    );
    savePuzzle();
    return;
  }
  puzzle.loose.splice(puzzle.loose.indexOf(i), 1);
  notes([523, 659, 784]);
  savePuzzle();
  if (puzzle.loose.length) {
    showPuzzle();
    $('[data-place="' + i + '"]').classList.add('snapped');
    return;
  }
  const { id, size, turns, hints } = puzzle,
    book = album(),
    key = id + '-' + size;
  const journey = view === 'restore';
  const fresh = !book[key];
  book[key] = Math.min(book[key] || Infinity, turns);
  save(galleryKey, book);
  if (fresh) save('caminoPower', read('caminoPower', 0) + 1);
  if (journey) {
    trail.restored = true;
    delete trail.puzzle;
    save(trailKey, trail);
    go('path');
  } else go('puzzle');
  dialog(
    t('Card restored', 'Carta restaurada'),
    `<div class="prize">${tarot(id)}</div><strong>${cardName(id)}</strong><p>${readings[id][l()]}</p>
 <p>${turns} ${t('tries', 'intentos')} · ${hints} ${t('hints', 'pistas')}${fresh ? ' · ' + t('+1 Crystal Match card', '+1 carta de Crystal Match') : ''}</p>
 <button class="gold wide" onclick="pop.close()">${journey ? t('Return to the map', 'Volver al mapa') : t('Choose another card', 'Elegir otra carta')}</button>`,
  );
}
function puzzleHelp() {
  dialog(
    puzzleTitle(),
    `<p>${t('Tap a piece, then its space, or drag it onto the card. Each correct piece locks into place. Peek shows the whole painting. Hint lights up the right spot. More cycles through your loose pieces. Restore a card at a new size to earn a Crystal Match power.', 'Toca una pieza y luego su espacio, o arrástrala a la carta. Cada acierto fija la pieza. Ver muestra la imagen completa. Pista ilumina el lugar correcto. Más cambia las piezas disponibles. Cada tamaño nuevo que completes te da un poder de Crystal Match.')}</p>`,
  );
}
