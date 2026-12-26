'use strict';
const modes = [
  ['card', 'Name the card', 'Reconoce la carta', 'Identify the painting', 'Identifica la ilustración', 3],
  [
    'star',
    'Guess the meaning',
    'Adivina el significado',
    'Major Arcana · 22 cards',
    'Arcanos mayores · 22 cartas',
    0,
  ],
  ['gem', 'Mystic', 'Mística', 'Suits and numbers', 'Palos y números', 1],
  ['moon', 'Oracle', 'Oráculo', 'Reversed meanings', 'Cartas invertidas', 2],
  ['crown', 'Tarot Master', 'Maestría', '78 visitor stories', '78 historias', 4],
  ['star','Read the message','Lee el mensaje','78 upright clues','78 pistas al derecho',5],
  ['moon','Shadow readings','Lecturas de sombras','78 reversed clues','78 pistas invertidas',6],
];
// A visitor asks for a particular quality. The feedback connects that quality to the card.
const stories = {
  0: [
    'Inés has a ticket to a city she has never seen. Which card celebrates taking that first step?',
    'Inés tiene un boleto a una ciudad desconocida. ¿Qué carta celebra ese primer paso?',
  ],
  1: [
    'A craftsman has all the tools he needs but doubts his skill. Which card reminds him to use what he has?',
    'Un artesano tiene todas las herramientas pero duda de su talento. ¿Qué carta le recuerda usar lo que tiene?',
  ],
  2: [
    'Everyone has advice for Ana. Which card invites her to trust her own inner voice?',
    'Todos aconsejan a Ana. ¿Qué carta la invita a confiar en su voz interior?',
  ],
  3: [
    'Lola is tending a community garden. Which card celebrates growing things through care?',
    'Lola cuida un huerto comunitario. ¿Qué carta celebra el crecimiento gracias al cuidado?',
  ],
  4: [
    'Mateo’s team needs clear rules and responsibilities. Which card represents that structure?',
    'El equipo de Mateo necesita reglas y responsabilidades claras. ¿Qué carta representa esa estructura?',
  ],
  8: [
    'Rosa wants to face a fear with quiet courage and patience. Which card embodies that courage?',
    'Rosa quiere enfrentar un miedo con valor y paciencia. ¿Qué carta encarna ese valor?',
  ],
  9: [
    'Andrés needs solitude to understand what he wants. Who carries the lantern of reflection?',
    'Andrés necesita estar a solas para saber lo que quiere. ¿Quién lleva la luz de la reflexión?',
  ],
  11: [
    'Two sisters ask for a fair solution to a dispute. Which card weighs both sides?',
    'Dos hermanas buscan una solución justa a un conflicto. ¿Qué carta sopesa ambas partes?',
  ],
  12: [
    'Elena is stuck in a familiar argument. Which card suggests pausing to see it from a new angle?',
    'Elena repite una discusión. ¿Qué carta sugiere detenerse y verla desde otro ángulo?',
  ],
  14: [
    'Nico has gone from one extreme to the other. Which card asks him to blend the two in moderation?',
    'Nico ha ido de un extremo a otro. ¿Qué carta le pide combinarlos con moderación?',
  ],
  17: [
    'After a hard winter, Luz sees her first green shoot. Which card speaks of renewed hope?',
    'Tras un invierno difícil, Luz ve el primer brote verde. ¿Qué carta habla de esperanza renovada?',
  ],
  18: [
    'In the dark, a shadow looks like a wolf. Which card asks Sol to question what she thinks she sees?',
    'En la oscuridad, una sombra parece un lobo. ¿Qué carta le pide a Sol cuestionar lo que cree ver?',
  ],
  19: [
    'Lucía has sold her very first painting. Which card invites her to share the joy?',
    'Lucía vendió su primer cuadro. ¿Qué carta la invita a compartir esa alegría?',
  ],
  21: [
    'A dancer finishes a tour and returns to where she began. Which card marks a cycle completed?',
    'Una bailarina termina una gira y vuelve al inicio. ¿Qué carta marca el cierre de un ciclo?',
  ],
};
const historyKey = 'caminoQuizJournalV1',
  playKey = 'caminoLessonV2';
const entries = () => read(historyKey, []).filter((e) => e && deck[e.id] && deck[e.choice]);
const bestKey = (m) => 'caminoQuizBest' + modes[m][5];
let lesson = read(playKey, null);
function mastered() {
  return new Set(
    entries()
      .filter((e) => e.ok)
      .map((e) => e.id),
  ).size;
}
function revision() {
  const misses = new Map();
  for (const e of entries()) {
    const mode = e.mode ?? ((e.offset === 4 || e.mode === 6) ? 3 : e.id >= 22 ? 2 : 1);
    const key = mode + '-' + e.id;
    if (e.ok) misses.delete(key);
    else misses.set(key, { mode, id: e.id });
  }
  return Array.from(misses.values()).reverse().slice(0, 10);
}
function tarotHome() {
  const n = mastered();
  root.innerHTML = `<div class="intro">${eyebrow(t('School of the arcana', 'Escuela de arcanos'))}<h1>Tarot Master</h1></div>
 ${fan()}
 <div class="study"><div><strong>${n} / 78</strong> ${t('cards learned', 'cartas aprendidas')}<div class="track"><i style="width:${(n / 78) * 100}%"></i></div></div><button onclick="go('journal')">${ico('book')}${t('Journal', 'Diario')}</button></div>
 ${lesson && !lesson.finished ? `<button class="gold wide" onclick="go('round')">${t('Resume', 'Continuar')} · ${lesson.index + 1} / ${lesson.questions.length} ${ico('next')}</button>` : ''}
 <div class="caption">${t('Choose a challenge', 'Elige un desafío')}</div>
 <div class="lessons">${[1, 0, 2, 3, 5, 6, 4]
   .map((i) => {
     const m = modes[i];
     return `<button onclick="startQuiz(${i})"><i class="seal">${ico(m[0])}</i><span><strong>${m[l() + 1]}</strong><small>${m[l() + 3]}</small></span><em>${read(bestKey(i), 0) ? read(bestKey(i), 0) + '/10' : ''}</em>${ico('next')}</button>`;
   })
   .join('')}</div>
 <p class="hint">${ico('gem')} ${t('Score 7/10 to earn a bonus card in Crystal Match.', 'Logra 7/10 y gana una carta extra en Crystal Match.')}</p>`;
}
function poolFor(m) {
  if (m >= 5) return range(78);
  return m === 4 ? Object.keys(stories).map(Number) : m === 2 ? range(56).map((i) => i + 22) : range(22);
}
function question({ mode, id }) {
  const offset = [0, 2, 2, 4, 0, 0, 0][mode];
  const options = shuffle([
    id,
    ...shuffle(poolFor(mode).filter((n) => n !== id)).slice(0, mode === 4 ? 2 : 3),
  ]);
  return {
    mode,
    id,
    offset,
    options: mode >= 4 ? alternatives(id, poolFor(mode), mode === 4 ? 3 : 4) : options,
    choice: null,
  };
}
function startQuiz(mode, confirm = false) {
  if (lesson && !lesson.finished && !confirm) {
    dialog(
      t('Start a new round?', '¿Empezar otra ronda?'),
      `<p>${t('This replaces your unfinished round. Your journal keeps the answers you already gave.', 'La nueva ronda reemplaza la anterior. Tu diario conserva tus respuestas.')}</p><button class="gold wide" onclick="startQuiz(${mode},true)">${t('Start round', 'Empezar ronda')}</button><button class="wide" onclick="go('round')">${t('Resume previous round', 'Continuar ronda anterior')}</button>`,
    );
    return;
  }
  const set =
    mode === -1
      ? revision()
      : takeFresh(mode === 4 ? 'visitors' : 'tarot' + mode, poolFor(mode), 10).map((id) => ({ id, mode }));
  if (!set.length) return go('quiz');
  lesson = { mode, questions: set.map(question), index: 0, points: 0, finished: false };
  save(playKey, lesson);
  go('round');
}
function summary(q) {
  if (q.mode === 6) return `<strong>${cardName(q.id)} · ${t('Reversed','Invertida')}</strong><p>${readings[q.id][2+l()]}</p>`;
  const id = q.id;
  return `<strong>${cardName(id)} · ${q.offset === 4 ? deck[id][4 + l()] : insight(id)}</strong><p>${readings[id][(q.offset === 4 ? 2 : 0) + l()]}</p>`;
}
function showRound() {
  const { questions, index, points } = lesson,
    q = questions[index],
    done = q.choice !== null,
    ok = q.choice === q.id;
  const prompt = [
    t('Which card is this?', '¿Qué carta es?'),
    t('What does this card mean?', '¿Qué significa esta carta?'),
    t('Which meaning fits this card?', '¿Qué significa esta carta?'),
    t('What does this reversal suggest?', '¿Qué sugiere esta carta invertida?'),
    stories[q.id]?.[l()] + (q.id >= 22 ? t(' Which card fits?', ' ¿Qué carta encaja?') : ''),
    readings[q.id][l()],
    readings[q.id][2 + l()],
  ][q.mode];
  root.innerHTML = `<section class="round">
 <div class="between">${eyebrow(modes[q.mode][1 + l()])}<b>${index + 1} / ${questions.length}</b><span class="score">${ico('star')} ${points}</span></div>
 <div class="steps">${questions.map((x, i) => `<i class="${x.choice === null ? (i === index ? 'now' : '') : x.id === x.choice ? 'yes' : 'no'}"></i>`).join('')}</div>
 ${
   q.mode >= 4
     ? `<div class="story">${ico('lantern')}<h2>${prompt}</h2>${q.mode >= 5 ? t('Which card fits?', '¿Qué carta encaja?') : ''}</div>`
     : `<div class="focusCard">${halo()}<button onclick="inspectQuestion()" aria-label="${t('Enlarge illustration', 'Ampliar ilustración')}">${tarot(q.id, q.mode === 0 && !done, q.offset === 4)}</button></div>
 ${q.mode === 0 && !done ? '' : `<h2>${cardName(q.id)}</h2>`}<p class="question">${prompt}</p>`
 }
 <div class="answers ${q.mode === 4 ? 'stories' : ''}">${q.options
   .map((id, i) => {
     const right = done && id === q.id,
       wrong = done && !ok && id === q.choice;
     return `<button class="${right ? 'correct' : wrong ? 'wrong' : ''}" onclick="answer(${id})" ${done ? 'disabled' : ''}>${q.mode === 4 ? tarot(id) : `<i>${String.fromCharCode(65 + i)}</i>`}<span>${q.mode === 2 ? insight(id) : deck[id][q.offset + l()]}</span>${right || wrong ? ico(right ? 'check' : 'close') : ''}</button>`;
   })
   .join('')}</div>
 ${
   done
     ? `<div class="feedback" role="status">${eyebrow(ok ? t('Correct', 'Correcto') : t('Remember this card', 'Recuerda esta carta'))}${summary(q)}</div>
 <button class="gold wide advance" onclick="advance()">${index + 1 === questions.length ? t('See results', 'Ver resultados') : t('Next card', 'Siguiente carta')} ${ico('next')}</button>`
     : ''
 }</section>`;
}
function inspectQuestion() {
  const q = lesson.questions[lesson.index],
    hidden = q.mode === 0 && q.choice === null;
  dialog(
    hidden ? t('Name the card', 'Reconoce la carta') : cardName(q.id),
    tarot(q.id, hidden, q.offset === 4),
    'enlarge',
  );
}
function answer(choice) {
  const q = lesson.questions[lesson.index];
  if (q.choice !== null || !q.options.includes(choice)) return;
  q.choice = choice;
  const ok = choice === q.id;
  if (ok) lesson.points++;
  notes(ok ? [523, 659, 784] : [392, 330]);
  const log = entries();
  log.push({ id: q.id, offset: q.offset, mode: q.mode, choice, ok, date: Date.now() });
  save(historyKey, log);
  save(playKey, lesson);
  showRound();
  $('.advance').focus({ preventScroll: true });
  $('.advance').scrollIntoView({ block: 'nearest', behavior: reduced() ? 'instant' : 'smooth' });
}
function advance() {
  if (lesson.index < lesson.questions.length - 1) {
    lesson.index++;
    save(playKey, lesson);
    go('round');
    return;
  }
  lesson.finished = true;
  if (lesson.mode >= 0) {
    const key = bestKey(lesson.mode);
    save(key, Math.max(read(key, 0), lesson.points));
    if (lesson.points >= 7) {
      lesson.bonus = true;
      save('caminoPower', read('caminoPower', 0) + 1);
    }
  }
  save(playKey, lesson);
  notes([392, 523, 659, 784, 1046]);
  go('result');
}
function showResult() {
  const n = lesson.questions.length,
    points = lesson.points;
  root.innerHTML = `<div class="intro">${eyebrow(t('Round complete', 'Ronda terminada'))}<h1>${points} / ${n}</h1></div>${fan()}
 <h2>${points === n ? t('A perfect reading', 'Lectura perfecta') : t('Your progress', 'Tu progreso')}</h2>
 <p class="hint">${mastered()} / 78 ${t('cards learned', 'cartas aprendidas')}</p>
 ${lesson.bonus ? `<button class="gold wide" onclick="go('match')">${ico('gem')}${t('Use your bonus card in Crystal Match', 'Usa tu carta extra en Crystal Match')}</button>` : ''}
 ${revision().length ? `<button class="wide" onclick="startQuiz(-1)">${t('Review missed cards', 'Repasar errores')}</button>` : ''}
 <button class="wide" onclick="go('journal')">${ico('book')} ${t('Open journal', 'Abrir diario')}</button><button class="wide" onclick="go('quiz')">${t('Choose another challenge', 'Elegir otro desafío')}</button>`;
}
let shown = 24;
function showJournal() {
  const log = entries().reverse(),
    ok = log.filter((e) => e.ok).length;
  root.innerHTML = `<div class="intro">${eyebrow('Tarot Master')}<h1>${t('Your journal', 'Tu diario')}</h1></div>
 <div class="stats"><div>${t('Answers', 'Respuestas')}<strong>${log.length}</strong></div><div>${t('Correct', 'Aciertos')}<strong>${ok}</strong></div><div>${t('Accuracy', 'Precisión')}<strong>${log.length ? Math.round((ok / log.length) * 100) : 0}%</strong></div></div>
 ${revision().length ? `<button class="wide gold" onclick="startQuiz(-1)">${t('Review missed cards', 'Repasar errores')}</button>` : ''}
 ${!log.length ? `${fan()}<p class="hint">${t('Every card you practice will appear here.', 'Aquí aparecerá cada carta que practiques.')}</p><button class="gold wide" onclick="go('quiz')">${t('Choose a challenge', 'Elegir un desafío')}</button>` : ''}
 ${log
   .slice(0, shown)
   .map(
     (
       e,
     ) => `<article class="entry"><button onclick="dialog(cardName(${e.id}),tarot(${e.id},false,${(e.offset === 4 || e.mode === 6)}),'enlarge')" aria-label="${t('Enlarge', 'Ampliar')} ${cardName(e.id)}">${tarot(e.id, false, (e.offset === 4 || e.mode === 6))}</button>
 <div><small class="${e.ok ? 'good' : 'miss'}">${e.ok ? t('Correct', 'Correcto') : t('Review', 'Repasar')} · ${(e.offset === 4 || e.mode === 6) ? t('Reversed', 'Invertida') : t('Upright', 'Derecha')} · ${new Date(e.date).toLocaleDateString(lang)}</small>
 ${summary(e)}${e.ok ? '' : `<small>${t('You chose', 'Elegiste')} · ${e.mode === 2 ? insight(e.choice) : deck[e.choice][e.offset + l()]}</small>`}</div></article>`,
   )
   .join('')}
 ${shown < log.length ? `<button class="wide" onclick="shown+=24;showJournal()">${t('Show more', 'Ver más')}</button>` : ''}`;
}
function tarotHelp() {
  dialog(
    'Tarot Master',
    `<p>${t('Choose a ten-card challenge. Tap a painting to see it up close. In the final challenge, pick the card that fits each visitor’s story.', 'Elige un desafío de diez cartas. Toca la imagen para ampliarla. En el último desafío, elige la carta que encaja con la historia de cada visitante.')}</p><p>${t('Each different card you get right counts once toward 78. Revisit mistakes in your journal. A score of 7 or more in a full round earns a bonus blast card for Crystal Match.', 'Cada carta distinta que aciertes cuenta una vez para las 78. Repasa tus errores en el diario. Con 7 o más aciertos en una ronda completa ganas una carta explosiva para Crystal Match.')}</p>`,
  );
}
