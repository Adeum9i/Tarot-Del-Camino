'use strict';
const $ = (s) => document.querySelector(s);
const root = $('#game'),
  pop = $('#popup');
function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
let saveWarningShown = false;
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    if (!saveWarningShown) {
      saveWarningShown = true;
      alert(
        t(
          'Progress could not be saved. Check your available space and allow website data.',
          'No se pudo guardar el progreso. Revisa el espacio disponible y permite guardar datos.',
        ),
      );
    }
  }
}
let lang =
  (new URLSearchParams(location.search).get('lang') || read('caminoProfile', {})?.lang) === 'es'
    ? 'es'
    : 'en';
const t = (en, es) => (lang === 'es' ? es : en),
  l = () => (lang === 'es' ? 1 : 0);
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches || !read('caminoMotion', true);
const sleep = (ms) => new Promise((done) => setTimeout(done, reduced() ? 12 : ms));
const range = (n) => Array.from({ length: n }, (_, i) => i);
function shuffle(list) {
  let a = [...list];
  for (let j = a.length - 1; j > 0; j--) {
    let k = Math.floor(Math.random() * (j + 1));
    [a[j], a[k]] = [a[k], a[j]];
  }
  return a;
}
const icons = {
  puzzle: 'M3 4h6a3 3 0 1 1 6 0h6v6a3 3 0 1 0 0 6v5h-6a3 3 0 1 0-6 0H3v-6a3 3 0 1 1 0-6Z',
  back: 'M20 12H4m7-7-7 7 7 7',
  next: 'm9 5 7 7-7 7',
  close: 'm5 5 14 14M5 19 19 5',
  book: 'M12 6Q7 2 2 5v15q5-3 10 1 5-4 10-1V5q-5-3-10 1v15',
  sun: 'M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2M6 12a6 6 0 1 0 12 0 6 6 0 1 0-12 0',
  moon: 'M21 15A10 10 0 0 1 9 2a10 10 0 1 0 12 13Z M16 2v6m-3-3h6',
  star: 'M12 1 14.2 9.8 23 12l-8.8 2.2L12 23l-2.2-8.8L1 12l8.8-2.2Z M4 4l2.5 2.5m11 11L20 20M4 20l2.5-2.5m11-11L20 4',
  gem: 'M2 9 7 3h10l5 6-10 12ZM2 9h20M7 3l1 6 4 12 4-12 1-6M8 9l4-6 4 6',
  card: 'M5 2h14v20H5ZM12 7l1.2 3.6L16 12l-2.8 1.4L12 17l-1.2-3.6L8 12l2.8-1.4Z',
  cards: 'M4 18 1 6l8-2m11 14 3-12-8-2M7 6h10v15H7Zm5 4v7m-3-3.5h6',
  crown: 'M2 6l5 5 5-8 5 8 5-5-3 12H5ZM6 21h12',
  path: 'M7 21c18-5-7-8 9-13M4 20q-6-7 7-10 4-1 3-3M13 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  music: 'M9 17V5l12-3v13M9 17a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0m12-2a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
  mute: 'M2 2l20 20M10 5l10-3v13M8 9v8a3 3 0 1 1-3-3h3m8 1a3 3 0 0 0 4 4',
  help: 'M2 12a10 10 0 1 1 20 0 10 10 0 1 1-20 0M9 9a3 3 0 1 1 4 2.8q-1 .4-1 2.2m0 3v.1',
  check: 'M4 13l5 5L21 6',
  shuffle: 'M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
  bulb: 'M9 18c0-3-4-4-4-9a7 7 0 1 1 14 0c0 5-4 6-4 9ZM10 21h4M12 18v-6l-2-2m2 2 2-2',
  replay: 'M4 9a9 9 0 1 1 1 9M4 3v6h6',
  lock: 'M5 10h14v11H5Zm3 0V7a4 4 0 0 1 8 0v3m-4 4v3',
  lantern: 'M8 6h8l4 4H4ZM6 10l2 10h8l2-10M9 6a3 3 0 0 1 6 0M12 13v4M7 22h10',
};
function ico(name) {
  return `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
}
function cardName(id) {
  return deck[id][l()];
}
function tarot(id, hide = false, rev = false) {
  return `<span class="tarot ${rev ? 'rev' : ''}" aria-hidden="true">${id < 22 ? `<i class="numeral">${hide ? '✧' : majorNumber[id]}</i><img src="${art(id)}" alt=""><b>${hide ? '✧' : cardName(id)}</b>` : suitCard(id, hide)}</span>`;
}
const halo = () =>
  `<svg class="halo" viewBox="0 0 300 300" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="150" cy="150" r="120"/><circle cx="150" cy="150" r="126" stroke-dasharray="1 4"/><circle cx="150" cy="150" r="106"/>${range(
    48,
  )
    .map(
      (i) =>
        `<path transform="rotate(${i * 7.5} 150 150)" d="M150 45V${i % 4 ? 22 : 6} ${i % 4 ? '' : 'M150 28l-4 9 4 8 4-8Z'}"/>`,
    )
    .join('')}</svg>`;
const fan = () =>
  `<div class="fan" aria-hidden="true">${halo()}${[17, 2, 19].map((id) => tarot(id)).join('')}</div>`;
const gem = (n) =>
  `<i class="gem" style="background-position:${(n % 3) * 50}% ${Math.floor(n / 3) * 50}%"></i>`;
const eyebrow = (s) => `<div class="eyebrow">${s}</div>`;
let view = 'games',
  timer,
  noticeTimer,
  context,
  music = false,
  beat = 0;
function notify(s) {
  const el = $('#notice');
  el.textContent = s;
  el.classList.add('on');
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => el.classList.remove('on'), 2100);
}
function notes(list, long = false) {
  if (!music || !context) return;
  list.forEach((n, i) => {
    const a = context.createOscillator(),
      g = context.createGain(),
      at = context.currentTime + i * 0.075;
    a.type = 'sine';
    a.frequency.value = n;
    a.connect(g);
    g.connect(context.destination);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(long ? 0.022 : 0.062, at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, at + (long ? 2 : 0.58));
    a.start(at);
    a.stop(at + (long ? 2.05 : 0.6));
  });
}
function soundLabel() {
  $('#music').innerHTML = ico(music ? 'music' : 'mute');
  $('#music').setAttribute('aria-label', t('Music and sound', 'Música y sonido'));
  $('#music').setAttribute('aria-pressed', music);
}
$('#music').onclick = async () => {
  try {
    if (!context) context = new (window.AudioContext || window.webkitAudioContext)();
    if (music) {
      music = false;
      clearInterval(timer);
      await context.suspend();
    } else {
      await context.resume();
      music = true;
      const tune = () =>
        notes(
          [
            [196, 392],
            [294],
            [330],
            [247],
            [165, 330],
            [294],
            [392],
            [440],
            [130.8, 262],
            [330],
            [392],
            [294],
            [146.8, 294],
            [370],
            [440],
            [294],
          ][beat++ % 16],
          true,
        );
      tune();
      timer = setInterval(tune, 610);
    }
    soundLabel();
  } catch {
    notify(t('Sound unavailable', 'Sonido no disponible'));
  }
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden && music) $('#music').click();
});
function dialog(title, body, css = '') {
  pop.className = css;
  pop.innerHTML = `<button class="close" aria-label="${t('Close', 'Cerrar')}" onclick="pop.close()">${ico('close')}</button><h2 id="popTitle">${title}</h2>${body}`;
  if (!pop.open) pop.showModal();
  pop.scrollTop = 0;
}
pop.onclick = (e) => {
  if (e.target === pop) {
    let r = pop.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) pop.close();
  }
};
function showGames() {
  const quest = read('caminoCrystalQuest', null);
  const classic = read('caminoCrystalMode', 'quest') === 'classic';
  const board = classic
    ? t('Classic', 'Clásico') + ' · ' + read('caminoMatchBest', 0).toLocaleString(lang)
    : quest
      ? t('Level ', 'Nivel ') + (quest.level + 1) + ' · ' + quests[quest.level][l()]
      : t('Match gems and unleash tarot powers', 'Combina gemas y activa las cartas');
  const route =
    trail.steps.length || bag.length
      ? (trail.dark ? t('Dark', 'Oscuridad') : t('Light', 'Luz')) + ' · ' + stageLabel()
      : t('Light the way to the sanctuary', 'Ilumina el camino al santuario');
  const round =
    lesson && !lesson.finished
      ? t('Resume', 'Continuar') + ' · ' + (lesson.index + 1) + ' / ' + lesson.questions.length
      : t('Five ways to read the cards', 'Cinco formas de leer las cartas');
  const pieces = read(puzzleKey, null);
  const painting = pieces?.loose.length
    ? t('Pieces left', 'Piezas restantes') + ' · ' + pieces.loose.length
    : t('Restore all 22 paintings', 'Restaura las 22 ilustraciones');
  root.innerHTML = `<div class="intro">${eyebrow('Tarot del Camino')}<h1>${t('Mystic Games', 'Juegos Místicos')}</h1></div>
 <button class="poster adventure" onclick="go('path')"><span>${eyebrow(t('Adventure', 'Aventura'))}<strong>El Camino Místico</strong><small>${route}</small></span>${ico('next')}</button>
 <button class="poster" onclick="go('quiz')"><span>${eyebrow(t('Learn', 'Aprende'))}<strong>Tarot Master</strong><small>${round}</small></span>${fan()}</button>
 <button class="poster jigsawPoster" onclick="go('puzzle')"><span>${eyebrow(t('Puzzle', 'Rompecabezas'))}<strong>${puzzleTitle()}</strong><small>${painting}</small></span><div>${tarot(17)}${ico('puzzle')}</div></button>
 <button class="poster crystal" onclick="go('match')"><span>${eyebrow(t('Puzzle', 'Rompecabezas'))}<strong>Crystal Match</strong><small>${board}</small></span><div class="cluster">${gem(1)}${gem(0)}${gem(4)}</div></button>
 <button class="poster sequencePoster" onclick="go('sequence')"><span>${eyebrow(t('Memory', 'Memoria'))}<strong>${sequenceTitle()}</strong><small>${sequenceCaption()}</small></span><img src="games/lantern.svg" alt=""></button>`;
}
function render() {
  document.documentElement.lang = lang;
  document.body.dataset.page = view;
  const hub = view === 'games',
    sub = ['journal', 'round', 'result'].includes(view),
    inPath = ['pairs', 'pass', 'restore', 'lanterns'].includes(view),
    inPuzzle = view === 'jigsaw';
  const back = $('#back');
  back.innerHTML =
    ico('back') +
    (hub
      ? t('Home', 'Inicio')
      : sub
        ? 'Tarot Master'
        : inPuzzle
          ? puzzleTitle()
          : inPath
            ? t('Map', 'Mapa')
            : t('Games', 'Juegos'));
  back.href = hub ? 'index.html' : sub ? '#quiz' : inPuzzle ? '#puzzle' : inPath ? '#path' : '#games';
  back.onclick = hub
    ? null
    : (e) => {
        e.preventDefault();
        go(sub ? 'quiz' : inPuzzle ? 'puzzle' : inPath ? 'path' : 'games');
      };
  $('#help').hidden = hub;
  $('#help').innerHTML = ico('help');
  $('#help').setAttribute('aria-label', t('How to play', 'Cómo jugar'));
  $('#help').onclick = () =>
    view === 'sequence'
      ? sequenceHelp()
      : ['match', 'pass'].includes(view)
        ? crystalHelp()
        : ['puzzle', 'jigsaw', 'restore'].includes(view)
          ? puzzleHelp()
          : ['path', 'pairs', 'lanterns'].includes(view)
            ? pathHelp()
            : tarotHelp();
  $('#language').textContent = t('ES', 'EN');
  $('#language').setAttribute('aria-label', t('Español', 'English'));
  soundLabel();
  ({
    games: showGames,
    quiz: tarotHome,
    round: showRound,
    result: showResult,
    journal: showJournal,
    path: showPath,
    puzzle: showAlbum,
    jigsaw: showPuzzle,
    restore: showPuzzle,
    lanterns: showLanterns,
    sequence: showLanterns,
    match: drawBoard,
    pass: drawBoard,
    pairs: showPairs,
  })[view]();
  document.title =
    ({
      games: t('Mystic Games', 'Juegos Místicos'),
      path: 'El Camino Místico',
      pairs: stageName(),
      puzzle: puzzleTitle(),
      jigsaw: puzzleTitle(),
      restore: puzzleTitle(),
      lanterns: stageName(),
      sequence: sequenceTitle(),
      pass: 'Crystal Match',
      match: 'Crystal Match',
    }[view] || 'Tarot Master') + ' · Tarot del Camino';
}
function updateLocation() {
  const dest = ['round', 'result', 'journal'].includes(view)
    ? 'quiz'
    : view === 'jigsaw'
      ? 'puzzle'
      : ['pass', 'pairs', 'restore', 'lanterns'].includes(view)
        ? 'path'
        : view;
  const target = '?lang=' + lang + '#' + dest;
  if (location.search + location.hash !== target) history.replaceState(null, '', target);
}
function go(next) {
  if (busy || flipping) {
    updateLocation();
    return;
  }
  if (next === 'puzzle') puzzle = read(puzzleKey, null);
  if (next === 'restore') {
    if (!trail.puzzle) {
      trail.puzzle = createPuzzle(takeFresh('mosaic', range(22), 1)[0], trail.dark ? 1 : 0);
      save(trailKey, trail);
    }
    puzzle = trail.puzzle;
  }
  if (next === 'pass') openPass();
  if (next === 'match') {
    match = openMatch();
    selected = -1;
    tip = '';
  }
  if (view === 'pass' && next !== 'pass' && next !== 'match') match = restoreMatch();
  if (pop.open) pop.close();
  $('#notice').classList.remove('on');
  view = next;
  updateLocation();
  render();
  window.scrollTo(0, 0);
}
$('#language').onclick = () => {
  if (busy || flipping) return;
  lang = t('es', 'en');
  updateLocation();
  render();
};
function route() {
  const loc = location.hash.slice(1);
  if (loc === 'meanings') {
    if (lesson && !lesson.finished) {
      if (lesson.mode === 1) return go('round');
      go('quiz');
    }
    return startQuiz(1);
  }
  go(['match', 'quiz', 'path', 'puzzle', 'sequence'].includes(loc) ? loc : 'games');
}
window.addEventListener('hashchange', route);
document.addEventListener('DOMContentLoaded', () => {
  if (reduced()) document.body.classList.add('still');
  $('#sky').innerHTML = range(70)
    .map(
      (i) =>
        `<i style="left:${(i * 37.83) % 100}%;top:${(i * i * 3.27) % 99}%;animation-delay:-${i % 9}s"></i>`,
    )
    .join('');
  route();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http'))
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {});
});
