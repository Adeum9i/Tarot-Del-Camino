'use strict';
// Transfers are ordinary files chosen by the player. Never export the whole origin
// (other GitHub Pages projects can share it), or trust arbitrary keys in a file.
(() => {
  // Tabs and pages restored from the back-forward cache may still have a game
  // in memory. Reload those views after another tab restores a different save.
  try {
    const stamp = localStorage.getItem('caminoRestoreStamp');
    const refresh = () => {
      if (localStorage.getItem('caminoRestoreStamp') !== stamp) location.reload();
    };
    window.addEventListener('storage', (event) => {
      if (event.key === 'caminoRestoreStamp') refresh();
    });
    window.addEventListener('pageshow', (event) => {
      if (event.persisted) refresh();
    });
  } catch {}
  if (document.getElementById('game')) return;
  const format = 'Tarot del Camino',
    version = 1;
  const undoKey = 'caminoBeforeRestore',
    noticeKey = 'caminoRestoredNotice';
  const plain = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
  const str = (x) => typeof x === 'string';
  const bool = (x) => typeof x === 'boolean';
  const one =
    (...allowed) =>
    (x) =>
      allowed.includes(x);
  const int =
    (max = Number.MAX_SAFE_INTEGER, min = 0) =>
    (x) =>
      Number.isSafeInteger(x) && x >= min && x <= max;
  const count = int(),
    card = int(77);
  const opt = (test) => (x) => x === undefined || test(x);
  const list =
    (test, max = Infinity, min = 0) =>
    (a) =>
      Array.isArray(a) && a.length >= min && a.length <= max && a.every(test);
  const unique = (test, max) => (a) => list(test, max)(a) && new Set(a).size === a.length;
  const dict = (key, test) => (x) => plain(x) && Object.entries(x).every(([k, v]) => key(k) && test(v));
  const shape = (rules) => (x) =>
    plain(x) &&
    Object.keys(x).every((k) => Object.hasOwn(rules, k)) &&
    Object.entries(rules).every(([key, test]) => test(x[key]));
  const date = (x) =>
    str(x) &&
    /^\d{4}-\d\d-\d\d$/.test(x) &&
    Number.isFinite(Date.parse(x)) &&
    new Date(x).toISOString().slice(0, 10) === x;
  const profileData = shape({
    name: (x) => str(x) && !!x.trim(),
    dob: date,
    theme: opt(int(5)),
    crest: opt(int(4)),
    lang: one('en', 'es'),
    birthTime: opt(str),
    birthPlace: opt(str),
    utcMinutes: opt(int(840,-720)),
    latitude: opt(v=>Number.isFinite(v)&&Math.abs(v)<90),
    longitude: opt(v=>Number.isFinite(v)&&Math.abs(v)<=180),
  });
  const reading = shape({
    date,
    drawn: list(shape({ id: card, rev: opt(bool) }), 10, 1),
    question: opt(str),
    mode: opt(int(7)),
    note: opt(str),
  });
  const preferences = {
    caminoProfile: profileData,
    caminoAcademy: unique(card, 78),
    caminoDaily: (x) => reading(x) && x.drawn.length === 1,
    caminoDailyWeek: (x) =>
      plain(x) && Object.keys(x).length <= 7 &&
      Object.entries(x).every(([key, r]) => reading(r) && r.date === key && r.drawn.length === 1),
    caminoJournal: list((x) => reading(x) && int(7)(x.mode)),
    caminoGems: dict(date, int(149)),
    caminoSound: bool,
    caminoMotion: bool,
    caminoVoice: bool,
    caminoDeviceReading: bool,
    caminoMusicVolume: int(100),
    caminoEffectsVolume: int(100),
    'reader-en': one('Charlotte', 'Connor'),
    'reader-es': one('Violeta', 'Diego'),
  };
  for (const language of ['en', 'es']) {
    preferences['caminoRate-' + language] = (v) => Number.isFinite(v) && v >= 0.5 && v <= 2;
    preferences['caminoNarrator-' + language] = str;
  }

  const board = {
    board: list(int(9), 64, 64),
    score: count,
    charge: opt(int(3)),
    next: opt(int(9, 6)),
    powerVersion: opt(count),
  };
  const goalCounts = dict(
    one('lights', 'damage', 'all', 'cards', 'seals', '0', '1', '2', '3', '4', '5'),
    count,
  );
  const matchData = shape({
    ...board,
    charge: int(3),
    next: int(9, 6),
    journey: bool,
    level: int(17),
    moves: count,
    shuffles: int(2),
    checkpoint: opt(
      shape({ board: board.board, charge: int(3), next: int(9, 6), score: count, moves: int(22, 1) }),
    ),
    seals: dict((k) => /^(?:[0-9]|[1-5][0-9]|6[0-3])$/.test(k), int(2)),
    goals: goalCounts,
    tally: goalCounts,
    finished: opt(bool),
    stars: opt(int(3)),
    reward: opt(bool),
  });
  const oldPass = shape({ ...board, journey: one(true), cleared: count });
  const puzzle = (x) =>
    plain(x) &&
    int(2)(x.size) &&
    shape({
      id: int(21),
      size: int(2),
      turns: count,
      hints: count,
      loose: unique(int([5, 11, 19][x.size]), 20),
    })(x);
  const questionData = shape({
    mode: int(6),
    id: card,
    offset: one(0, 2, 4),
    options: unique(card, 4),
    choice: opt((x) => x === null || card(x)),
    message: opt(bool),
  });
  const question = (q) =>
    questionData(q) &&
    q.options.includes(q.id) &&
    q.options.length >= 2 &&
    (q.offset !== 4 || q.message === true || q.options.every(int(21)));
  const lesson = shape({
    mode: int(6, -1),
    questions: list(question, 10, 1),
    index: count,
    points: count,
    finished: bool,
    bonus: opt(bool),
  });
  const stopNames = ['cave', 'cottage', 'bridge', 'tree', 'falls'];
  const stops = one(...stopNames);
  const encounter = shape({ id: card, options: unique(card, 3) });
  const trial = shape({ cards: list(question, 4, 1), index: count });
  const memory = shape({
    ids: list(card, 12, 2),
    open: list(int(11), 1),
    found: unique(card, 6),
    moves: count,
  });
  const path = shape({
    steps: (a) =>
      list(str, 4)(a) &&
      a.every((v, i) => [['cave', 'cottage'], ['bridge'], ['tree', 'falls'], ['temple']][i].includes(v)),
    endings: unique(int(3), 4),
    dark: opt(bool),
    detours: opt(unique(stops, 2)),
    encounters: opt(dict(stops, (x) => encounter(x) && x.options.includes(x.id))),
    passDone: opt(bool),
    pairsDone: opt(bool),
    songDone: opt(bool),
    restored: opt(bool),
    crystals: opt((x) => oldPass(x) || (matchData(x) && x.journey)),
    puzzle: opt(puzzle),
    trial: opt((x) => trial(x) && x.index <= x.cards.length),
    memory: opt((x) => memory(x) && x.open.every((i) => i < x.ids.length)),
    song: opt(shape({ sequence: list(int(3), 6, 6), length: int(6, 3) })),
    lamps: opt(list(card, 3, 3)),
  });
  const games = {
    caminoMusic: bool,
    caminoSequenceV1: shape({
      sequence: list(int(3), 8, 8),
      length: int(8, 3),
      best: int(6),
      complete: bool,
    }),
    caminoPower: count,
    caminoWorldReady: bool,
    caminoMatchBest: count,
    caminoMatchV1: shape(board),
    caminoCrystalMode: one('classic', 'quest', 'endless'),
    caminoEndlessV1: shape({
      ...board, stage: int(Number.MAX_SAFE_INTEGER, 1), assist: int(6),
      charge: int(3), next: int(9, 6), moves: int(23), shuffles: int(2),
      goals: goalCounts, tally: goalCounts,
      seals: dict((k) => /^(?:[0-9]|[1-5][0-9]|6[0-3])$/.test(k), int(2)),
      finished: opt(bool), stars: opt(int(3, 1)),
    }),
    caminoCrystalQuest: (x) => matchData(x) && !x.journey,
    caminoGuardians: unique(one(17, 16, 18), 3),
    caminoQuestStars: dict((k) => /^([0-9]|1[0-7])$/.test(k), int(3, 1)),
    caminoPuzzleV1: puzzle,
    caminoRestored: dict((k) => /^([0-9]|1[0-9]|2[01])-[012]$/.test(k), count),
    caminoPathNight: bool,
    caminoMysticTrail: path,
    caminoShadowTrail: path,
    caminoKeepsakes: unique(one(...stopNames, 'butterfly', 'coin', 'key', 'crescent', 'owl', 'vial'), 11),
    caminoLessonV2: (x) => lesson(x) && x.index < x.questions.length,
    caminoQuizJournalV1: list(
      shape({ id: card, choice: card, mode: opt(int(6)), offset: one(0, 2, 4), ok: bool, date: count }),
    ),
  };
  for (let n = 0; n < 7; n++) games['caminoQuizBest' + n] = count;
  for (const name of [
    'tarot0',
    'tarot1',
    'tarot2',
    'tarot3',
    'tarot4',
    'tarot5',
    'tarot6',
    'visitors',
    'shadow',
    'memory',
    'mosaic',
    'pass',
    'paintings',
    'interpretations',
  ]) {
    games['caminoDraw:' + name] = unique(card, 78);
  }
  const fields = { ...preferences, ...games };
  function validate(file) {
    if (
      !plain(file) ||
      file.app !== format ||
      file.version !== version ||
      !int(8640000000000000)(file.savedAt)
    )
      return false;
    const data = file.data;
    if (!plain(data) || !Object.keys(data).length) return false;
    const allowed = data.caminoProfile ? fields : games;
    return Object.entries(data).every(([k, v]) => Object.hasOwn(allowed, k) && allowed[k](v));
  }
  function snapshot(names = Object.keys(fields)) {
    const data = {};
    for (const k of names) {
      const raw = localStorage.getItem(k);
      if (raw !== null) data[k] = JSON.parse(raw);
    }
    return data;
  }
  function pack(data) {
    const file = { app: format, version, savedAt: Date.now(), data };
    if (!validate(file)) throw Error('Unrecognized save');
    return file;
  }
  const empty = (data) => Object.keys(data).length === 0;
  // Home Screen apps and browsers can share storage, or have separate copies.
  // Remember the choice independently. A backup never contains these flags.
  const standalone = !!navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  const launchKey = standalone ? 'caminoChoseApp' : 'caminoChoseBrowser';
  const slotPrefix = 'caminoJourney:';
  const hasProgress = () => {
    try {
      return !!profile || Object.keys(games).some((k) => localStorage.getItem(k) !== null);
    } catch {
      return !!profile;
    }
  };
  let fromChoice = false;
  window.shouldChooseJourney = () => {
    const view = new URLSearchParams(location.search).get('view');
    if (view === 'start') return true;
    if (view) return false;
    if (!profile && hasProgress()) return true;
    return (standalone || !!profile) && !load(launchKey, false);
  };
  window.rememberJourney = () => {
    fromChoice = false;
    try {
      localStorage.setItem(launchKey, 'true');
    } catch {}
  };
  window.chooseJourney = () => {
    fromChoice = true;
    const found = hasProgress();
    const heading = profile
      ? tr('Welcome back, ', 'Qué gusto verte, ') + esc(profile.name)
      : tr('Choose your path', 'Elige tu camino');
    const copy = found
      ? tr(
          'Your progress is saved here. If you start a new journey, you can switch back in Profile.',
          'Tu progreso está guardado aquí. Si comienzas otro camino, podrás volver al anterior desde Perfil.',
        )
      : tr(
          'Played on this phone before? Bring your progress over from your browser, or start a new journey.',
          '¿Ya jugaste en este teléfono? Trae tu progreso desde el navegador o comienza un nuevo camino.',
        );
    render(
      'welcome',
      `<div class="arrival center journey-choice">
        <div class="eyebrow">${found ? tr('Saved on this device', 'Guardado en este dispositivo') : tr('Your journey', 'Tu camino')}</div>
        <h2>${heading}</h2>
        <p>${copy}</p>
        <button id="resumeJourney" class="wide primary">${found ? tr('Continue where I left off', 'Continuar donde lo dejé') : tr('Continue from a backup', 'Continuar desde una copia')}</button>
        <button id="newJourney" class="wide">${tr('Start a new journey', 'Comenzar un nuevo camino')}</button>
        ${found ? `<button class="wide lang" id="bringJourney">${tr('Restore a different backup', 'Restaurar otra copia')}</button>` : ''}
        <button class="wide lang" id="journeyLanguage">English / Español</button>
      </div>`,
    );
    $('#nav').replaceChildren();
    $('#resumeJourney').onclick = () => {
      if (!found) return openBackup();
      leaveBackup();
      rememberJourney();
      if (profile) home();
      else location.assign('./games.html');
    };
    if (found) $('#bringJourney').onclick = () => openBackup();
    $('#newJourney').onclick = () => editProfile(true);
    $('#journeyLanguage').onclick = () => {
      lang = lang === 'en' ? 'es' : 'en';
      chooseJourney();
    };
  };

  // Only commit a new journey when the player has finished setup. Until then
  // Back, Cancel and a reload all leave the old save exactly as it was.
  window.saveNewJourney = (theme) => {
    try {
      const before = snapshot();
      const file = pack({ caminoProfile: { ...draft, theme } });
      let id = Date.now();
      while (localStorage.getItem(slotPrefix + id) !== null) id++;
      restore(file, before, Object.keys(fields), true, slotPrefix + id);
    } catch {
      alert(noStorage());
    }
  };
  function savedJourneys() {
    return Object.keys(localStorage)
      .filter((k) => /^caminoJourney:\d+$/.test(k))
      .sort()
      .reverse()
      .flatMap((key) => {
        const file = load(key, null);
        return validate(file) ? [{ key, file }] : [];
      });
  }

  function write(names, data) {
    // Shrink first so rollback can fit the old save even at the storage limit.
    const changes = [];
    for (const key of names) {
      const old = localStorage.getItem(key);
      const next = Object.hasOwn(data, key) ? JSON.stringify(data[key]) : null;
      if (old !== next) changes.push({ key, next, delta: (next?.length || 0) - (old?.length || 0) });
    }
    for (const { key, next } of changes.sort((a, b) => a.delta - b.delta)) {
      if (next === null) localStorage.removeItem(key);
      else localStorage.setItem(key, next);
    }
  }
  function restore(file, before, names, full, slot = null) {
    const prior = localStorage.getItem(undoKey);
    // Switching journeys swaps two complete local saves, including their
    // separate undo history. File imports only touch the active journey.
    const parked = slot && localStorage.getItem(slot);
    if (slot && parked !== null && parked !== JSON.stringify(file)) throw Error('Journey changed');
    if (!empty(before)) {
      const current = pack(before);
      if (slot) localStorage.setItem(slot, JSON.stringify({ ...current, undo: JSON.parse(prior) }));
      else localStorage.setItem(undoKey, JSON.stringify({ ...current, full }));
    }
    try {
      if (slot) {
        if (validate(file.undo)) localStorage.setItem(undoKey, JSON.stringify(file.undo));
        else localStorage.removeItem(undoKey);
        if (empty(before)) localStorage.removeItem(slot);
      }
      write(names, file.data);
      localStorage.setItem('caminoRestoreStamp', String(Date.now()));
    } catch (error) {
      localStorage.removeItem(undoKey);
      if (slot) localStorage.removeItem(slot);
      write(names, before);
      if (parked !== null) localStorage.setItem(slot, parked);
      if (prior !== null) localStorage.setItem(undoKey, prior);
      throw error;
    }
    rememberJourney();
    if (slot) {
      location.replace(file.data.caminoProfile ? './index.html' : './games.html');
      return;
    }
    try {
      sessionStorage.setItem(noticeKey, 'done');
    } catch {}
    location.replace('./index.html?view=backup&v=20');
  }

  const title = () => tr('Back up & restore', 'Copia y restauración');
  const noStorage = () =>
    tr(
      'Could not access this save. Check your available space and allow website data. Do not clear your data.',
      'No se pudo acceder a tu progreso. Revisa el espacio disponible y permite guardar datos. No borres los datos del sitio.',
    );
  const timeLabel = (stamp) =>
    new Date(stamp).toLocaleString(lang, { dateStyle: 'medium', timeStyle: 'short' });
  const size = (values) => Object.keys(values || {}).length;
  function summary(data, heading) {
    const stats = [
      [tr('Readings', 'Lecturas'), size(data.caminoJournal)],
      [tr('Crystals', 'Cristales'), size(data.caminoGems)],
      [tr('Treasures', 'Tesoros'), size(data.caminoKeepsakes)],
      [tr('Levels won', 'Niveles ganados'), size(data.caminoQuestStars)],
      [tr('Quiz answers', 'Respuestas'), size(data.caminoQuizJournalV1)],
      [tr('Puzzles', 'Puzles'), size(data.caminoRestored)],
    ];
    return `<section class="panel save-summary">
      <div class="eyebrow">${heading}</div>
      <h3>${esc(data.caminoProfile?.name || tr('Games only', 'Solo juegos'))}</h3>
      <dl>${stats
        .slice(data.caminoProfile ? 0 : 2)
        .map(([label, n]) => `<div><dt>${label}</dt><dd>${n}</dd></div>`)
        .join('')}</dl>
    </section>`;
  }
  function layout(content) {
    render(
      'settings',
      `<div class="transfer">
      <button class="backlink" id="transferBack">‹ ${fromChoice ? tr('Back', 'Volver') : profile ? tr('Profile', 'Perfil') : tr('Welcome', 'Bienvenida')}</button>
      <div class="vista compact"><div><div class="eyebrow">${tr('Your progress', 'Tu progreso')}</div><h2>${title()}</h2></div></div>
      ${content}</div>`,
    );
    $('#transferBack').onclick = () => {
      if (fromChoice) return chooseJourney();
      leaveBackup();
      profile ? settings() : welcome();
    };
  }
  function leaveBackup() {
    if (['backup', 'start'].includes(new URLSearchParams(location.search).get('view')))
      history.replaceState(null, '', './index.html');
  }

  function download(file) {
    const url = URL.createObjectURL(file),
      a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  async function exportBackup(status, forceDownload = false) {
    try {
      const backup = pack(snapshot());
      const stamp = new Date(backup.savedAt).toISOString().slice(0, 19).replace(/[:T]/g, '-');
      // Plain text files work with the iOS share sheet and Files picker.
      const file = new File([JSON.stringify(backup)], 'Tarot-del-Camino-' + stamp + '.txt', {
        type: 'text/plain',
      });
      const options = { files: [file] };
      if (!forceDownload && navigator.share && navigator.canShare?.(options)) {
        try {
          await navigator.share(options);
          status.textContent = tr(
            'Check Files for your backup before switching apps.',
            'Busca la copia en Archivos antes de cambiar de app.',
          );
          return;
        } catch (e) {
          if (e.name === 'AbortError') return;
        }
      }
      download(file);
      status.textContent = tr(
        'Look in Downloads for your Tarot-del-Camino file. On iPhone, check Files → Downloads.',
        'Busca el archivo Tarot-del-Camino en Descargas. En iPhone, abre Archivos → Descargas.',
      );
    } catch {
      status.textContent = noStorage();
    }
  }
  function preview(file, undo = false, slot = null) {
    // Undo covers the same fields as the restore, even if the old device
    // had games and no profile. Never take an undo scope from a picked file.
    const full = !!slot || !!file.data.caminoProfile || (undo && file.full === true);
    const names = Object.keys(full ? fields : games);
    const before = snapshot(names),
      replace = !empty(before);
    const scope = full
      ? tr(
          'This replaces the profile, journal, settings and all game progress here. Saves are not combined.',
          'Se reemplazarán el perfil, el diario, los ajustes y todo el progreso de los juegos aquí. Las partidas no se combinan.',
        )
      : tr(
          'This replaces game progress only. Your profile and journal stay as they are.',
          'Solo se reemplazará el progreso de los juegos. Se conservarán el perfil y el diario.',
        );
    const label = slot
      ? tr('Saved journey', 'Camino guardado')
      : undo
        ? tr('Previous save', 'Copia anterior')
        : tr('Backup', 'Copia');
    layout(`${summary(file.data, label + ' · ' + esc(timeLabel(file.savedAt)))}
      ${replace ? summary(before, tr('Currently here', 'Datos actuales')) : ''}
      <p>${slot ? tr('Both journeys stay saved here. You can switch back anytime.', 'Ambos caminos quedarán guardados aquí. Puedes volver al anterior cuando quieras.') : replace ? scope : tr('Your file is ready. Restoring it will save this progress here.', 'Tu archivo está listo. Al restaurarlo se guardará este progreso aquí.')}</p>
      ${replace && !slot ? `<p class="muted">${tr('You can undo this change here. Only the most recent previous save is kept.', 'Puedes deshacer el cambio aquí. Solo se guarda la última copia anterior.')}</p>` : ''}
      <button id="confirmRestore" class="wide primary">${slot ? tr('Switch journeys', 'Cambiar de camino') : replace ? tr('Replace saved progress', 'Reemplazar progreso') : tr('Restore backup', 'Restaurar copia')}</button>
      <button id="cancelRestore" class="wide">${tr('Cancel', 'Cancelar')}</button>
      <p id="restoreStatus" role="alert"></p>`);
    $('#cancelRestore').onclick = () => openBackup();
    $('#confirmRestore').onclick = () => {
      try {
        if (JSON.stringify(before) !== JSON.stringify(snapshot(names))) {
          openBackup(
            tr(
              'Progress changed in another tab. Please review the file again.',
              'Tu progreso cambió en otra pestaña. Revisa el archivo de nuevo.',
            ),
          );
          return;
        }
        restore(file, before, names, full, slot);
      } catch {
        $('#restoreStatus').textContent = tr(
          'Restore failed. Check available storage and try again. Keep the original file.',
          'No se pudo restaurar la copia. Revisa el espacio disponible e inténtalo de nuevo. Conserva el archivo original.',
        );
        $('#restoreStatus').scrollIntoView({ block: 'nearest' });
      }
    };
  }
  function openBackup(message = '') {
    let data,
      previous,
      journeys,
      done = false;
    try {
      data = snapshot();
      if (!empty(data)) pack(data);
      previous = JSON.parse(localStorage.getItem(undoKey));
      journeys = savedJourneys();
    } catch {
      layout(`<p class="panel" role="alert">${noStorage()}</p>`);
      return;
    }
    try {
      done = sessionStorage.getItem(noticeKey) === 'done';
      sessionStorage.removeItem(noticeKey);
    } catch {}
    const hasData = !empty(data);
    const source = standalone ? tr('This app', 'Esta app') : tr('This browser', 'Este navegador');
    layout(`${
      done
        ? `<div class="transfer-success" role="status">${ico('check')} ${tr('Progress restored', 'Progreso restaurado')}</div>
      <button id="continueSave" class="wide primary">${data.caminoProfile ? tr('Continue home', 'Ir al inicio') : tr('Open games', 'Abrir juegos')}</button>`
        : ''
    }
      ${
        hasData
          ? `${summary(data, source)}
        <p class="muted">${data.caminoProfile ? tr('This file includes the current journey’s profile, journal, crystals, settings and games. Anyone with the file can read it. Keep it private.', 'El archivo incluye el perfil, diario, cristales, ajustes y juegos del camino actual. Quien tenga el archivo podrá leerlo. Guárdalo en privado.') : tr('Your games can be saved even without a profile.', 'Puedes guardar tus juegos aunque no tengas un perfil.')}</p>
        <button id="saveBackup" class="wide primary">${ico('backup')} ${tr('Save backup', 'Guardar copia')}</button>
        <p class="transfer-tip">${tr('On iPhone, choose Save to Files. If it downloads instead, check Downloads.', 'En iPhone, elige Guardar en Archivos. Si se descarga, busca en Descargas.')}</p>`
          : `<section class="panel"><h3>${tr('Already started playing?', '¿Ya empezaste a jugar?')}</h3><p>${tr('No progress found here. Open the browser you played in and go to Profile → Back up & restore → Save backup. Then come back here to choose that file.', 'Aquí no hay progreso guardado. En el navegador donde jugaste, abre Perfil → Copia y restauración → Guardar copia. Luego vuelve aquí y elige el archivo.')}</p></section>`
      }
      <input type="file" hidden id="progressFile">
      <button id="loadBackup" class="wide ${hasData ? '' : 'primary'}">${ico('restore')} ${tr('Restore backup', 'Restaurar copia')}</button>
      <p id="transferStatus" role="status">${esc(message)}</p>
      ${validate(previous) ? `<button id="undoRestore" class="wide">${tr('Undo last restore', 'Deshacer última restauración')}</button>` : ''}
      ${
        journeys.length
          ? `<section class="transfer-help">
        <h3>${tr('Other journeys here', 'Otros caminos aquí')}</h3>
        <p>${tr('Switch journeys to play or back them up separately.', 'Cambia de camino para jugar o hacer una copia de cada uno.')}</p>
        ${journeys.map(({ file }, i) => `<button class="wide saved-journey" data-journey="${i}"><strong>${esc(file.data.caminoProfile?.name || tr('Games only', 'Solo juegos'))}</strong><small>${esc(timeLabel(file.savedAt))}</small>${ico('arrow')}</button>`).join('')}
      </section>`
          : ''
      }
      ${hasData && !fromChoice ? `<button class="wide" id="manageJourneys">${tr('Choose or start a journey', 'Elegir o comenzar un camino')}</button>` : ''}
      ${
        hasData
          ? `<div class="transfer-help">
        <h3>${tr('Moving to the Home Screen?', '¿Vas a usar la pantalla de inicio?')}</h3>
        <p>${tr('Save a backup where you played. Open the Home Screen app and choose Continue from a backup. You can also restore the file from Profile → Back up & restore.', 'Guarda una copia donde jugaste. Abre la app desde la pantalla de inicio y elige Continuar desde una copia. También puedes restaurarla en Perfil → Copia y restauración.')}</p>
        <p>${tr('The app saves progress locally. Browser and Home Screen saves can be separate. Make a fresh backup before switching again.', 'El progreso se guarda localmente. El navegador y la pantalla de inicio pueden tener datos distintos. Haz otra copia antes de volver a cambiar.')}</p>
        ${navigator.share ? `<button id="downloadBackup" class="backlink">${tr('Download file directly', 'Descargar archivo directamente')}</button>` : ''}
      </div>`
          : ''
      }`);
    if (done)
      $('#continueSave').onclick = () => {
        leaveBackup();
        data.caminoProfile ? home() : location.assign('./games.html');
      };
    const status = $('#transferStatus'),
      picker = $('#progressFile');
    if (hasData) $('#saveBackup').onclick = () => exportBackup(status);
    if ($('#downloadBackup')) $('#downloadBackup').onclick = () => exportBackup(status, true);
    if ($('#undoRestore')) $('#undoRestore').onclick = () => preview(previous, true);
    if ($('#manageJourneys')) $('#manageJourneys').onclick = chooseJourney;
    for (const button of screen.querySelectorAll('[data-journey]')) {
      const { file, key } = journeys[button.dataset.journey];
      button.onclick = () => preview(file, false, key);
    }
    $('#loadBackup').onclick = () => {
      picker.value = '';
      picker.click();
    };
    picker.onchange = async () => {
      const file = picker.files?.[0];
      if (!file) return;
      let backup;
      try {
        if (file.size > 20 * 1024 * 1024) throw Error('File too large');
        backup = JSON.parse(await file.text());
        if (!validate(backup)) throw Error('Invalid backup');
      } catch {
        status.textContent = tr(
          'Choose a valid Tarot del Camino backup. Nothing was changed.',
          'Elige una copia válida de Tarot del Camino. No se cambió nada.',
        );
        return;
      }
      if (picker.isConnected) {
        try {
          preview(backup);
        } catch {
          status.textContent = noStorage();
        }
      }
    };
  }
  icons.backup = '<path d="M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4"/>';
  icons.restore = '<path d="M4 5v6h6M4 11a8.5 8.5 0 1 1 1.5 6M12 7v6l3 2"/>';
  window.openBackup = openBackup;
})();
