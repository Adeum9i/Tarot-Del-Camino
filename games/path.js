'use strict';
const trailKey = 'caminoMysticTrail';
const stops = {
  cave: {
    x: 20,
    y: 72,
    card: 9,
    name: ['Crystal Cave', 'Cueva de cristal'],
    icon: 'gem',
    options: [9, 19, 16],
    clue: [
      'The cave swallows every sound. Find the solitary traveler who carries a lantern into the dark.',
      'La cueva se traga cada sonido. Busca al viajero solitario que lleva una lámpara en la oscuridad.',
    ],
    gift: [
      'The Hermit lights your amethyst. You can see a bridge through the mist.',
      'El Ermitaño enciende tu amatista. Ves un puente entre la niebla.',
    ],
  },
  cottage: {
    x: 80,
    y: 72,
    card: 3,
    name: ['Oracle’s Cottage', 'Casa del oráculo'],
    icon: 'lantern',
    options: [7, 3, 11],
    clue: [
      'The oracle hands you a seed. Which card can nurture it into a garden?',
      'La vidente te da una semilla. ¿Qué carta puede cuidarla hasta que se convierta en un jardín?',
    ],
    gift: [
      'The Empress grows a rose around a shard of quartz. Its light reveals a bridge.',
      'La Emperatriz hace crecer una rosa alrededor de un cuarzo. Su luz revela un puente.',
    ],
  },
  bridge: {
    x: 50,
    y: 52,
    card: 14,
    name: ['Twin Rivers', 'Dos Ríos'],
    icon: 'star',
    options: [14, 15, 16],
    clue: [
      'Two rivers pull the bridge in opposite directions. Who can bring the waters into balance?',
      'Dos ríos tiran del puente en direcciones opuestas. ¿Quién puede equilibrar las aguas?',
    ],
    gift: [
      'Temperance steadies the bridge. Two trails open on the far bank.',
      'La Templanza estabiliza el puente. Se abren dos senderos en la otra orilla.',
    ],
  },
  tree: {
    x: 19,
    y: 42,
    card: 17,
    name: ['Wishing Tree', 'Árbol de deseos'],
    icon: 'star',
    options: [13, 17, 18],
    clue: [
      'A girl hangs a wish for better days among the blossoms. Which card offers hope after a difficult time?',
      'Una niña cuelga un deseo entre las flores. ¿Qué carta ofrece esperanza después de un momento difícil?',
    ],
    gift: [
      'The Star turns every blossom into a tiny lantern. The sanctuary comes into view.',
      'La Estrella convierte cada flor en un farol. El santuario aparece a lo lejos.',
    ],
  },
  falls: {
    x: 81,
    y: 43,
    card: 2,
    name: ['Whispering Falls', 'Cascada'],
    icon: 'moon',
    options: [2, 4, 7],
    clue: [
      'The waterfall drowns out every voice but your own. Which card asks you to trust your intuition?',
      'El agua ahoga todas las voces salvo la tuya. ¿Qué carta te invita a confiar en tu intuición?',
    ],
    gift: [
      'The High Priestess parts the water. Behind it, a silver stair leads to the sanctuary.',
      'La Sacerdotisa separa las aguas. Una escalera plateada lleva al santuario.',
    ],
  },
  temple: { x: 50, y: 21, name: ['Sanctuary', 'Santuario'], icon: 'crown' },
};
const paths = {
  cave: 'M49 88 C44 80 20 82 20 72',
  cottage: 'M49 88 C57 81 78 81 80 72',
  left: 'M20 72 Q20 53 40 54 L50 52',
  right: 'M80 72 Q80 53 60 54 L50 52',
  tree: 'M50 52 C37 53 19 51 28 47 Q42 43 19 42',
  falls: 'M50 52 Q76 56 72 47 L81 43',
  bloom: 'M19 42 Q44 42 45 35 C23 27 50 27 50 21',
  water: 'M81 43 C35 38 92 30 50 25 L50 21',
};
const endings = [
  [
    'Keeper of Hope',
    'Guardián de la esperanza',
    'Your lantern scatters a thousand pink sparks. Lost travelers follow them home.',
    'Tu farol esparce mil chispas rosadas. Los viajeros perdidos las siguen hasta casa.',
  ],
  [
    'Keeper of Dreams',
    'Guardián de los sueños',
    'Your amethyst reflects a silver moon. Every sleeper in the valley dreams of the sea.',
    'Tu amatista refleja una luna plateada. Todo el valle sueña con el mar.',
  ],
  [
    'Keeper of Spring',
    'Guardián de la primavera',
    'Roses bloom along the bridge. By dawn, a secret garden surrounds the cottage.',
    'Florecen rosas en el puente. Al amanecer, un jardín secreto rodea la casa.',
  ],
  [
    'Keeper of Tides',
    'Guardián de las mareas',
    'A rose falls into the pool and the spring returns to the village wells.',
    'Una rosa cae en el estanque y el agua vuelve a los pozos del pueblo.',
  ],
];
let trail = read(trailKey, { steps: [], endings: [] }),
  attempt = [],
  order = [];
const routeId = () => Number(trail.steps[0] === 'cottage') * 2 + Number(trail.steps[2] === 'falls');
function available() {
  if ([2, 5].includes(stageNumber())) return [];
  return [['cave', 'cottage'], ['bridge'], ['tree', 'falls'], ['temple'], []][trail.steps.length];
}
function showPath() {
  const { steps, endings: done } = trail,
    n = steps.length,
    choices = available(),
    complete = n === 4;
  const route = [
    steps[0],
    steps[0] === 'cave' ? 'left' : 'right',
    steps[2],
    steps[2] === 'tree' ? 'bloom' : 'water',
  ].slice(0, n);
  const last = stops[steps.at(-1)] || { x: 49, y: 88 };
  const instructions = [
    t('Choose where your journey begins.', 'Elige dónde comienza tu viaje.'),
    t('Cross the bridge with your first card.', 'Cruza el puente con tu primera carta.'),
    t('Follow the flowers or the sound of water.', 'Sigue las flores o el sonido del agua.'),
    t('Bring your three cards to the sanctuary.', 'Lleva tus tres cartas al santuario.'),
    endings[routeId()][l()],
  ];
  const objective =
    stageNumber() === 2
      ? t('Clear 24 crystals to reach the bridge.', 'Elimina 24 cristales para llegar al puente.')
      : stageNumber() === 5
        ? t('Find four pairs to open the sanctuary.', 'Encuentra cuatro parejas para abrir el santuario.')
        : instructions[n];
  root.innerHTML = `<div class="pathHead">${eyebrow(complete ? t('Journey complete', 'Viaje completado') : stageLabel() + ' · ' + stageName())}<h1>El Camino Místico</h1><p role="status">${objective}</p></div>
 <div class="map ${complete ? 'complete' : ''}"><img src="el-camino.webp" width="1122" height="1402" alt="">
 <svg class="trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${route.map((d) => `<path d="${paths[d]}" fill="none" stroke="#ffe995" stroke-width=".85" stroke-linecap="round" stroke-dasharray=".3 2"/>`).join('')}</svg>
 ${Object.entries(stops)
   .map(([id, d]) => {
     const clear = steps.includes(id),
       open = choices.includes(id);
     return `<button class="location ${open ? 'open' : clear ? 'visited' : 'locked'}" style="left:${d.x}%;top:${d.y}%" onclick="visit('${id}')" aria-label="${d.name[l()]} · ${open ? t('Travel', 'Viajar') : clear ? t('Visited', 'Visitado') : t('Locked', 'Bloqueado')}" ${open ? '' : 'disabled'}>${ico(clear ? 'check' : open ? d.icon : 'lock')}${open ? `<span>${d.name[l()]}</span>` : ''}</button>`;
   })
   .join('')}
 ${secrets()}${stagePin()}
 ${!n ? `<span class="traveler" style="left:${last.x}%;top:${last.y}%">${ico('lantern')}</span>` : ''}
 </div>
 <div class="pouch"><div class="hand">${range(3)
   .map((i) => (steps[i] ? tarot(stops[steps[i]].card) : `<i>${ico('star')}</i>`))
   .join('')}</div>
 <div><strong>${Math.min(n, 3)} / 3 ${t('cards', 'cartas')}</strong><small>${done.length} / 4 ${t('endings', 'finales')}</small></div>
 <button onclick="inventory()" aria-label="${t('Keepsakes', 'Tesoros')}">${ico('gem')} ${bag.length}/8</button></div>
 ${complete ? `<button class="wide gold" onclick="ending()">${t('View ending', 'Ver final')}</button>` : ''}`;
}
function visit(id) {
  if (!available().includes(id)) return;
  attempt = [];
  if (id === 'temple') {
    order = shuffle(trail.steps.map((s) => stops[s].card));
    return gate();
  }
  if (id === 'bridge') return bridgeTrial();
  riddle(id);
}
function riddle(id) {
  const d = stops[id];
  order = shuffle(d.options);
  dialog(
    d.name[l()],
    `${id === 'bridge' ? eyebrow('Tarot Master · 3 / 3') : ''}<p>${d.clue[l()]}</p><div class="pathsChoice">${order.map((i) => `<button onclick="tryStop('${id}',${i},this)">${tarot(i)}<span>${cardName(i)}</span></button>`).join('')}</div><p id="guide" role="status">${t('Choose a card', 'Elige una carta')}</p>`,
  );
}
function tryStop(id, i, button) {
  if (!available().includes(id)) return;
  if (i !== stops[id].card) {
    $('#guide').textContent = deck[i][2 + l()] + ' · ' + t('Try a different card.', 'Prueba con otra carta.');
    button.disabled = true;
    notes([262, 220]);
    return;
  }
  const loot = collect(id);
  completeStop(id);
  dialog(
    cardName(i),
    `<div class="prize">${tarot(i)}</div><p>${stops[id].gift[l()]}</p>${loot}<button class="wide gold" onclick="pop.close()">${t('Continue the journey', 'Seguir el viaje')}${ico('next')}</button>`,
  );
}
function gate() {
  const sequence = [1, 2, 0].map((i) => stops[trail.steps[i]].card);
  dialog(
    stops.temple.name[l()],
    `<p>${t('Light the three lamps in the order of their meanings.', 'Enciende las tres lámparas en el orden de sus significados.')}</p>
 <div class="lamps">${sequence.map((id, i) => `<span class="${i < attempt.length ? 'lit' : ''}">${ico('lantern')}${deck[id][2 + l()]}</span>`).join('')}</div>
 <div class="pathsChoice">${order.map((i) => `<button onclick="lightLamp(${i})" ${attempt.includes(i) ? 'disabled' : ''}>${tarot(i)}<span>${cardName(i)}</span></button>`).join('')}</div><p id="guide" role="status">${t('Find', 'Busca')} · ${deck[sequence[attempt.length]][2 + l()]}</p>`,
  );
}
function lightLamp(i) {
  const need = stops[trail.steps[[1, 2, 0][attempt.length]]].card;
  if (i !== need) {
    $('#guide').textContent =
      cardName(i) + ' · ' + deck[i][2 + l()] + '. ' + t('Look for ', 'Busca ') + deck[need][2 + l()] + '.';
    notes([294, 262]);
    return;
  }
  attempt.push(i);
  notes([440, 554, 659].slice(0, attempt.length));
  if (attempt.length < 3) return gate();
  completeStop('temple');
  ending();
}
function completeStop(id) {
  trail.steps.push(id);
  if (id === 'temple' && !trail.endings.includes(routeId())) {
    trail.endings.push(routeId());
    save('caminoPower', read('caminoPower', 0) + 1);
  }
  save(trailKey, trail);
  showPath();
  pop.addEventListener('close', walkTrail, { once: true });
  notes([392, 494, 587, 784]);
}
function ending() {
  const e = endings[routeId()];
  dialog(
    e[l()],
    `<div class="award">${ico('crown')}</div><p>${e[2 + l()]}</p>
 <p>${t('Each new ending earns a bonus card in Crystal Match.', 'Cada final nuevo te da una carta extra en Crystal Match.')}</p>
 <button class="gold wide" onclick="newTrail()">${ico('replay')}${t('Walk another path', 'Recorrer otra ruta')}</button><button class="wide" onclick="go('match')">Crystal Match</button>`,
  );
}
function newTrail() {
  trail = { steps: [], endings: trail.endings };
  save(trailKey, trail);
  pop.close();
  showPath();
}
function pathBook() {
  dialog(
    t('Journey journal', 'Diario del viaje'),
    `<button class="wide" onclick="inventory()">${ico('gem')} ${t('Keepsakes', 'Tesoros')} · ${bag.length} / 8</button><p>${
      trail.steps
        .slice(0, 3)
        .map((id) => stops[id].name[l()] + ' · ' + cardName(stops[id].card))
        .join('<br>') || t('Your cards will appear here.', 'Aquí aparecerán tus cartas.')
    }</p>
 ${endings.map((e, i) => `<p>${ico(trail.endings.includes(i) ? 'crown' : 'lock')} ${trail.endings.includes(i) ? e[l()] : t('Undiscovered', 'Sin descubrir')}<br><small>${stops[i < 2 ? 'cave' : 'cottage'].name[l()]} · ${stops[i % 2 ? 'falls' : 'tree'].name[l()]}</small></p>`).join('')}
 ${trail.steps.length === 4 ? `<button class="gold wide" onclick="newTrail()">${t('New journey', 'Nuevo viaje')}</button>` : ''}`,
  );
}
function pathHelp() {
  dialog(
    'El Camino Místico',
    `<p>${t('Visit glowing places, clear 24 crystals, and pass the bridge keeper’s tarot trial. Flip two cards at a time to find four matching pairs. Carry three cards to the sanctuary and light its lamps.', 'Visita lugares brillantes, despeja 24 cristales y supera la prueba de tarot. Voltea dos cartas a la vez para encontrar cuatro parejas. Lleva tres cartas al santuario y enciende sus lámparas.')}</p><p>${t('Look for three sparkling treasures on the map and five more at the stops. Tap the gem counter to see clues. Each fork changes your ending. Discover all four to earn four extra cards for Crystal Match.', 'Hay tres tesoros brillantes en el mapa y cinco en las paradas. Toca el contador de gemas para ver pistas. Cada desvío cambia el final. Descubre los cuatro para ganar cuatro cartas extra en Crystal Match.')}</p>`,
  );
}
function walkTrail() {
  const road = $('.trail path:last-child'),
    map = $('.map');
  if (!road || !map || reduced() || !map.animate) return;
  const token = document.createElement('span');
  token.className = 'traveler';
  token.innerHTML = ico('lantern');
  map.append(token);
  const len = road.getTotalLength();
  const points = range(60).map((i) => {
    const p = road.getPointAtLength((len * i) / 59);
    return { left: p.x + '%', top: p.y + '%', opacity: i > 52 ? (59 - i) / 7 : 1 };
  });
  token.animate(points, { duration: 1200, easing: 'ease-in-out', fill: 'both' }).onfinish = () =>
    token.remove();
}
