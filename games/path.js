'use strict';
let trailKey = read('caminoPathNight', false) ? 'caminoShadowTrail' : 'caminoMysticTrail';
const stops = {
  cave: {
    x: 20,
    y: 72,
    card: 9,
    name: ['Crystal Cave', 'Cueva de cristal'],
    icon: 'gem',
  },
  cottage: {
    x: 80,
    y: 72,
    card: 3,
    name: ['Oracle’s Cottage', 'Casa del oráculo'],
    icon: 'lantern',
  },
  bridge: {
    x: 50,
    y: 52,
    card: 14,
    name: ['Twin Rivers', 'Dos Ríos'],
    icon: 'star',
  },
  tree: {
    x: 19,
    y: 42,
    card: 17,
    name: ['Wishing Tree', 'Árbol de deseos'],
    icon: 'star',
  },
  falls: {
    x: 81,
    y: 43,
    card: 2,
    name: ['Whispering Falls', 'Cascada'],
    icon: 'moon',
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
const shadows = [
  [
    'Keeper of Embers',
    'Guardián de las brasas',
    'You free the last firefly from its glass cage. The lost trail burns bright again.',
    'Liberas la última luciérnaga de su jaula. El sendero perdido vuelve a brillar.',
  ],
  [
    'Keeper of Echoes',
    'Guardián de los ecos',
    'A buried bell rings below the pool. The village remembers its forgotten name.',
    'Una campana suena bajo el agua. El pueblo recuerda su nombre olvidado.',
  ],
  [
    'Keeper of Thorns',
    'Guardián de las espinas',
    'The thorns withdraw from the gate. A midnight rose opens in your palm.',
    'Las espinas se apartan del portal. Una rosa de medianoche se abre en tu mano.',
  ],
  [
    'Keeper of Fog',
    'Guardián de la niebla',
    'You lead the ferryman through the mist. One by one, the sleeping windows glow.',
    'Guías al barquero entre la niebla. Una a una, las ventanas se iluminan.',
  ],
];
function loadTrail() {
  const t = read(trailKey, { steps: [], endings: [] });
  t.dark = trailKey === 'caminoShadowTrail';
  t.encounters ??= {};
  t.detours ??= [];
  return t;
}
const routeEndings = () => (trail.dark ? shadows : endings);
function switchTrail(dark) {
  save(trailKey, trail);
  trailKey = dark ? 'caminoShadowTrail' : 'caminoMysticTrail';
  save('caminoPathNight', dark);
  trail = loadTrail();
  showPath();
}
const trailCard = (id) => trail.encounters[id]?.id ?? stops[id].card;
function detours() {
  const [first, , second] = trail.steps;
  if (!first || trail.steps.length === 4) return [];
  return [
    first === 'cave' ? 'cottage' : 'cave',
    second ? (second === 'tree' ? 'falls' : 'tree') : null,
  ].filter((id) => id && !trail.detours.includes(id));
}
let trail = loadTrail(),
  attempt = [],
  order = [];
const routeId = () => Number(trail.steps[0] === 'cottage') * 2 + Number(trail.steps[2] === 'falls');
function available() {
  if (![1, 3, 5, 8].includes(stageNumber())) return [];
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
    routeEndings()[routeId()][l()],
  ];
  const objective = complete
    ? instructions[n]
    : {
        2: t(
          'Clear the crystal pass to reach the bridge.',
          'Despeja el paso de cristal para llegar al puente.',
        ),
        4: t(
          'Restore the torn card to reveal the next fork.',
          'Reconstruye la carta para revelar el desvío.',
        ),
        6: t('Find the matching pairs at the garden gate.', 'Encuentra las parejas en la puerta del jardín.'),
        7: t(
          'Repeat the lanterns’ song to open the sanctuary.',
          'Repite el canto de los faroles para abrir el santuario.',
        ),
      }[stageNumber()] || instructions[n];
  root.innerHTML = `<div class="pathHead"><h1>El Camino Místico</h1>
  <div class="switchMode"><button aria-pressed="${!trail.dark}" onclick="switchTrail(false)">${ico('sun')} ${t('Light', 'Luz')}</button><button aria-pressed="${trail.dark}" onclick="switchTrail(true)">${ico('moon')} ${t('Dark', 'Oscuridad')}</button></div>
  ${eyebrow(complete ? t('Journey complete', 'Viaje completado') : stageLabel() + ' · ' + stageName())}
  <p role="status">${objective}</p></div>
 <div class="map ${trail.dark ? 'night' : ''} ${complete ? 'complete' : ''}"><img src="el-camino.webp" width="1122" height="1402" alt="">
 <svg class="trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${route.map((d) => `<path d="${paths[d]}" fill="none" stroke="#ffe995" stroke-width=".85" stroke-linecap="round" stroke-dasharray=".3 2"/>`).join('')}</svg>
 ${Object.entries(stops)
   .map(([id, d]) => {
     const clear = steps.includes(id) || trail.detours.includes(id),
       side = detours().includes(id),
       open = choices.includes(id) || side;
     return `<button class="location ${side ? 'detour' : ''} ${open ? 'open' : clear ? 'visited' : 'locked'}" style="left:${d.x}%;top:${d.y}%" onclick="visit('${id}')" aria-label="${d.name[l()]} · ${open ? t('Travel', 'Viajar') : clear ? t('Visited', 'Visitado') : t('Locked', 'Bloqueado')}" ${open ? '' : 'disabled'}>${ico(clear ? 'check' : side ? 'star' : open ? d.icon : 'lock')}${open ? `<span>${side ? t('Side quest', 'Misión extra') : d.name[l()]}</span>` : ''}</button>`;
   })
   .join('')}
 ${secrets()}${stagePin()}
 ${!n ? `<span class="traveler" style="left:${last.x}%;top:${last.y}%">${ico('lantern')}</span>` : ''}
 </div>
 <div class="pouch"><div class="hand">${range(3)
   .map((i) => (steps[i] ? tarot(trailCard(steps[i]), false, trail.dark) : `<i>${ico('star')}</i>`))
   .join('')}</div>
 <div><strong>${Math.min(n, 3)} / 3 ${t('cards', 'cartas')}</strong><small>${done.length} / 4 ${t('endings', 'finales')}</small></div>
 <button onclick="inventory()" aria-label="${t('Keepsakes', 'Tesoros')}">${ico('gem')} ${kept(trail.dark)}/8</button></div>
 ${complete ? `<button class="wide gold" onclick="ending()">${t('View ending', 'Ver final')}</button>` : ''}`;
}
function visit(id) {
  if (!available().includes(id) && !detours().includes(id)) return;
  attempt = [];
  if (id === 'temple') {
    order = shuffle(trail.steps.map(trailCard));
    trail.lamps ??= shuffle(order);
    save(trailKey, trail);
    return gate();
  }
  if (id === 'bridge') return bridgeTrial();
  riddle(id);
}
function encounter(id) {
  if (!trail.encounters[id]) {
    const exclude = [
      ...trail.steps.map(trailCard),
      ...Object.values(trail.encounters).map((q) => q.id),
      ...(trail.trial?.cards || []).map((q) => q.id),
    ];
    const num = takeFresh(trail.dark ? 'shadow' : 'visitors', range(78), 1, exclude)[0];
    trail.encounters[id] = { id: num, options: alternatives(num, range(78), 3) };
    save(trailKey, trail);
  }
  return trail.encounters[id];
}
function riddle(id) {
  const q = encounter(id);
  const intro = trail.dark
    ? t('Which reversed card casts this shadow?', '¿Qué carta invertida proyecta esta sombra?')
    : t('Which card fits this story?', '¿Qué carta encaja con esta historia?');
  const clue = trail.dark ? readings[q.id][2 + l()] : stories[q.id][l()];
  dialog(
    stops[id].name[l()],
    `${eyebrow(detours().includes(id) ? t('Side quest · Bonus card', 'Misión extra · Carta extra') : id === 'bridge' ? t('Final trial', 'Prueba final') : trail.dark ? t('Dark path', 'Camino oscuro') : t('Light path', 'Camino de luz'))}
 <p>${clue}</p><div class="pathsChoice">${q.options.map((i) => `<button onclick="tryStop('${id}',${i},this)">${tarot(i, false, trail.dark)}<span>${cardName(i)}</span></button>`).join('')}</div><p id="guide" role="status">${intro}</p>`,
  );
}
function tryStop(id, i, button) {
  const side = detours().includes(id);
  if (!available().includes(id) && !side) return;
  const q = encounter(id);
  if (i !== q.id) {
    $('#guide').textContent =
      cardName(i) +
      ' · ' +
      (trail.dark ? readings[i][2 + l()] : insight(i)) +
      ' ' +
      t('Try again.', 'Vuelve a intentar.');
    button.disabled = true;
    notes([262, 220]);
    return;
  }
  const loot = collect(id);
  if (side) {
    trail.detours.push(id);
    save('caminoPower', read('caminoPower', 0) + 1);
    save(trailKey, trail);
    showPath();
  } else completeStop(id);
  dialog(
    cardName(i),
    `<div class="prize">${tarot(i, false, trail.dark)}</div>
 <p>${trail.dark ? t('In the light', 'En la luz') + ' · ' : ''}${readings[i][l()]}</p>
 ${side ? eyebrow(t('+1 Crystal Match card', '+1 carta para Crystal Match')) : ''}${loot}
 <button class="wide gold" onclick="pop.close()">${t('Continue the journey', 'Seguir el viaje')}${ico('next')}</button>`,
  );
}
function gate() {
  const sequence = trail.lamps;
  dialog(
    stops.temple.name[l()],
    `<p>${t('Light the three lamps in the order of their meanings.', 'Enciende las tres lámparas en el orden de sus significados.')}</p>
 <div class="lamps">${sequence.map((id, i) => `<span class="${i < attempt.length ? 'lit' : ''}">${ico('lantern')}${insight(id)}</span>`).join('')}</div>
 <div class="pathsChoice">${order.map((i) => `<button onclick="lightLamp(${i})" ${attempt.includes(i) ? 'disabled' : ''}>${tarot(i)}<span>${cardName(i)}</span></button>`).join('')}</div><p id="guide" role="status">${t('Find', 'Busca')} · ${insight(sequence[attempt.length])}</p>`,
  );
}
function lightLamp(i) {
  const need = trail.lamps[attempt.length];
  if (i !== need) {
    $('#guide').textContent =
      cardName(i) + ' · ' + insight(i) + '. ' + t('Look for ', 'Busca ') + insight(need) + '.';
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
  const scene=afterglow[routeId()+(trail.dark?4:0)];
  const e = routeEndings()[routeId()];
  dialog(
    e[l()],
    `<div class="award">${ico('crown')}</div><p>${e[2 + l()]}</p>
 <p>${scene[l()]}</p><button class="wide" onclick="epilogue(0)">${scene[2+l()]}</button><button class="wide" onclick="epilogue(1)">${scene[6+l()]}</button>
 <p>${t('Each new ending earns a bonus card in Crystal Match.', 'Cada final nuevo te da una carta extra en Crystal Match.')}</p>
 <button class="gold wide" onclick="newTrail()">${ico('replay')}${t('Walk another path', 'Recorrer otra ruta')}</button><button class="wide" onclick="go('match')">Crystal Match</button>`,
  );
}
function newTrail() {
  trail = { steps: [], endings: trail.endings, dark: trail.dark, encounters: {}, detours: [] };
  save(trailKey, trail);
  pop.close();
  showPath();
}
function pathBook() {
  dialog(
    t('Journey journal', 'Diario del viaje'),
    `<button class="wide" onclick="inventory()">${ico('gem')} ${t('Keepsakes', 'Tesoros')} · ${kept(trail.dark)} / 8</button><p>${
      trail.steps
        .slice(0, 3)
        .map((id) => stops[id].name[l()] + ' · ' + cardName(trailCard(id)))
        .join('<br>') || t('Your cards will appear here.', 'Aquí aparecerán tus cartas.')
    }</p>
 ${routeEndings()
   .map(
     (e, i) =>
       `<p>${ico(trail.endings.includes(i) ? 'crown' : 'lock')} ${trail.endings.includes(i) ? e[l()] : t('Undiscovered', 'Sin descubrir')}<br><small>${stops[i < 2 ? 'cave' : 'cottage'].name[l()]} · ${stops[i % 2 ? 'falls' : 'tree'].name[l()]}</small></p>`,
   )
   .join('')}
 ${trail.steps.length === 4 ? `<button class="gold wide" onclick="newTrail()">${t('New journey', 'Nuevo viaje')}</button>` : ''}`,
  );
}
function pathHelp() {
  dialog(
    'El Camino Místico',
    `<p>${t('Light tells stories with upright cards. Dark explores reversals with tougher challenges. Switch paths anytime. Each saves its own eight stages and four endings.', 'Luz cuenta historias con cartas derechas. Oscuridad explora cartas invertidas con retos más difíciles. Cambia de camino cuando quieras. Cada uno guarda sus ocho etapas y cuatro finales.')}</p>
    <p>${t('Follow the lit stops. Optional side quests earn blast cards. Clear the crystal pass, read the cards, rebuild a painting, find pairs, echo the lanterns and light the sanctuary lamps.', 'Sigue las paradas iluminadas. Las misiones extra dan cartas de poder. Despeja los cristales, lee las cartas, reconstruye una imagen, encuentra parejas, repite los faroles y enciende el santuario.')}</p>
    <p>${t('Each path has three floating treasures. Five more come from the stops. Tap your gem counter for clues.', 'Cada camino tiene tres tesoros flotantes. Hay otros cinco en las paradas. Toca el contador de gemas para ver pistas.')}</p>`,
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
const afterglow = [
 ['A little spark stays behind. Where will it sleep?', 'Una chispa se queda atrás. ¿Dónde dormirá?',
 'In the lighthouse','En el faro','At sunrise a paper boat arrives with a map of the coast drawn in pink ink.','Al amanecer llega un barco de papel con un mapa de la costa en tinta rosa.',
 'In a pocket','En un bolsillo','Years later, a child borrows your coat. The lining lights up with a hundred trails.','Años después, una niña se pone tu abrigo. El forro se ilumina con cien senderos.'],
 ['The tide leaves a letter on your pillow.','La marea deja una carta en tu almohada.',
 'Open it','Abrirla','Inside is a pressed sea fern. Its fronds point to a spring under your floor.','Dentro hay un helecho marino prensado. Sus hojas señalan un manantial bajo tu suelo.',
 'Send it onward','Reenviarla','Every sleeper adds a line. By winter the letter has become a song.','Cada soñador añade un verso. En invierno la carta se ha convertido en canción.'],
 ['Two seeds wait beneath the garden gate.','Dos semillas esperan bajo la puerta del jardín.',
 'Plant by the bridge','Plantar junto al puente','Vines weave a second crossing low enough for the hedgehogs.','Las enredaderas tejen otro paso a la altura de los erizos.',
 'Give them away','Regalarlas','Two strangers return next spring. Their roses bloom only when the gardens touch.','Dos desconocidos vuelven en primavera. Sus rosas florecen solo cuando los jardines se tocan.'],
 ['The last well holds a single star.','El último pozo guarda una sola estrella.',
 'Lower a cup','Bajar una taza','The cup comes up full of night. A farmer pours it over a field and the first fireflies hatch.','La taza sube llena de noche. Un campesino la vierte en el campo y nacen las primeras luciérnagas.',
 'Watch in silence','Mirar en silencio','The star rises with the water. It becomes the first light of a new constellation.','La estrella asciende con el agua. Es la primera luz de una nueva constelación.'],
 ['A firefly taps twice on the empty jar.','Una luciérnaga golpea dos veces el frasco vacío.',
 'Tap back','Responder','The tapping carries across the marsh. A hidden band of frogs begins its concert.','El eco recorre la ciénaga. Un coro oculto de ranas comienza su concierto.',
 'Catch the rain','Recoger lluvia','At dawn the jar holds a small rainbow. It follows you from window to window.','Al alba el frasco guarda un arcoíris que te sigue de ventana en ventana.'],
 ['The bell needs a new keeper.','La campana necesita un nuevo guardián.',
 'Choose the wind','Elegir el viento','The village learns to hear the approach of a storm a day early.','El pueblo aprende a oír las tormentas un día antes.',
 'Choose the river','Elegir el río','Each bend takes a note downstream. A second village answers in harmony.','Cada curva lleva una nota río abajo. Otro pueblo responde en armonía.'],
 ['A silver key shines inside the rose.','Una llave de plata brilla en la rosa.',
 'Turn it in the gate','Girar la llave','A staircase opens under the roots. The orchard below bears tiny moons.','Se abre una escalera entre las raíces. En el huerto de abajo crecen lunas diminutas.',
 'Wear it','Llevarla','Each night a different locked dream opens, then folds itself into a petal.','Cada noche se abre un sueño distinto y se pliega en un pétalo.'],
 ['The ferryman offers one last crossing.','El barquero ofrece un último viaje.',
 'Sail east','Ir al este','You catch the dawn in a net. The ferryman hangs it above the pier for foggy days.','Atrapas el alba en una red. El barquero la cuelga en el muelle para los días de niebla.',
 'Stay ashore','Quedarte','You light a lantern for his return. The village keeps it burning for every traveler.','Enciendes un farol para su regreso. El pueblo guarda la llama para cada viajero.']
];
function epilogue(choice) {
 const scene=afterglow[routeId()+(trail.dark?4:0)],i=2+choice*4+l();
 dialog(scene[i],'<div class="award">'+ico('lantern')+'</div><p>'+scene[i+2]+'</p><button class="wide" onclick="ending()">'+t('Return to ending','Volver al final')+'</button>');
}
