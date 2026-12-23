'use strict';
// Inventory belongs to the player. Starting another journey only clears the route.
const treasures = {
  cave: {
    gem: 0,
    name: ['Amethyst', 'Amatista'],
    hint: ['Solve the riddle in the cave.', 'Visita la cueva de cristal.'],
    lore: ['It holds the last echo of the cave.', 'Guarda el último eco de la cueva.'],
  },
  cottage: {
    gem: 1,
    name: ['Rose quartz', 'Cuarzo rosa'],
    hint: ['Visit the oracle’s cottage.', 'Ayuda a la vidente con su jardín.'],
    lore: ['A rose petal is sealed inside.', 'Encierra un pétalo de rosa.'],
  },
  bridge: {
    name: ['Silver feather', 'Pluma de plata'],
    hint: ['Pass the bridge trial.', 'Equilibra los dos ríos.'],
    lore: ['It drifted down as the waters calmed.', 'Cayó cuando las aguas se calmaron.'],
    shape:
      '<path fill="url(#hue)" d="M8 39Q6 13 41 4Q44 17 35 24L26 25 32 28 24 34 17 34Z"/><path d="M4 45 36 10M13 35 14 23M19 29 30 28M24 23 25 16" fill="none"/>',
  },
  tree: {
    name: ['Wishing blossom', 'Flor del deseo'],
    hint: ['Follow the lanterns to the tree.', 'Sigue los faroles hasta el árbol.'],
    lore: ['Each petal carries a wish.', 'Cada pétalo guarda un deseo.'],
    color: '#ed74af',
    shape:
      range(5)
        .map(
          (i) =>
            `<path transform="rotate(${i * 72} 24 24)" fill="url(#hue)" d="M24 26Q7 9 18 4Q21 2 24 6Q28 2 30 4Q40 11 24 26Z"/>`,
        )
        .join('') + '<circle cx="24" cy="24" r="5" fill="#ffda72"/>',
  },
  falls: {
    gem: 5,
    name: ['Moonstone', 'Piedra lunar'],
    hint: ['Listen behind the falls.', 'Escucha detrás de la cascada.'],
    lore: ['A silver drop of the waterfall.', 'Una gota de plata de la cascada.'],
  },
  butterfly: {
    x: 11,
    y: 15,
    name: ['Blue butterfly', 'Mariposa azul'],
    hint: ['Look above the pink tree.', 'Mira sobre el árbol rosa.'],
    lore: ['It followed you down from the mountains.', 'Te siguió desde las montañas.'],
    color: '#369bff',
    shape:
      '<path fill="url(#hue)" d="M24 24Q35 4 45 8Q47 21 36 25Q46 38 34 41Q25 38 24 27Q23 38 14 41Q2 38 12 25Q1 21 3 8Q12 4 24 24Z"/><path fill="none" d="M24 34V21L18 14M24 21 30 14M24 25 9 14M24 25 39 14"/>',
  },
  coin: {
    x: 76,
    y: 29,
    name: ['Sun coin', 'Moneda del sol'],
    hint: ['Search the slope above the waterfall.', 'Busca en la ladera sobre la cascada.'],
    lore: ['Warm even on the coldest nights.', 'Conserva el calor incluso de noche.'],
    color: '#db7922',
    shape:
      '<circle cx="24" cy="24" r="19" fill="url(#hue)"/><circle cx="24" cy="24" r="15" stroke="#b66a19" fill="none"/><path fill="#fff4aa" stroke="#c98927" d="M24 9 27 18 35 13 30 21 39 24 30 27 35 35 27 30 24 39 21 30 13 35 18 27 9 24 18 21 13 13 21 18Z"/>',
  },
  key: {
    x: 50,
    y: 69,
    name: ['Golden key', 'Llave dorada'],
    hint: ['Look in the stream below the bridge.', 'Busca en el río bajo el puente.'],
    lore: [
      'The sanctuary’s lock is shaped like a star.',
      'La cerradura del santuario tiene forma de estrella.',
    ],
    color: '#ffac22',
    shape:
      '<path fill="url(#hue)" fill-rule="evenodd" d="M23 21a11 11 0 1 1 4 4L17 35l4 4-4 4-4-4-4 4-4-4ZM28 15a5 5 0 1 0 10 0 5 5 0 1 0-10 0"/>',
  },
};
const daylight = ['coin', 'butterfly', 'key'],
  night = ['crescent', 'owl', 'vial'];
Object.assign(treasures, {
  crescent: {
    x: 85,
    y: 12,
    name: ['Silver moon', 'Luna de plata'],
    hint: ['Look east of the sanctuary.', 'Busca al este del santuario.'],
    lore: ['Its light reveals invisible ink.', 'Su luz revela tinta invisible.'],
    shape: '<path fill="url(#hue)" d="M32 3A21 21 0 1 0 44 33A20 20 0 0 1 32 3Z"/>',
  },
  owl: {
    x: 16,
    y: 23,
    name: ['Night owl', 'Búho nocturno'],
    hint: ['Listen in the high branches.', 'Escucha en las ramas altas.'],
    lore: ['She remembers every visitor.', 'Recuerda a cada visitante.'],
    color: '#c38aff',
    shape:
      '<path fill="url(#hue)" d="M5 5L17 11H31L43 5L41 30Q24 57 7 30Z"/><circle fill="#161432" cx="16" cy="20" r="6"/><circle fill="#161432" cx="32" cy="20" r="6"/><path fill="gold" d="M19 27H29L24 34Z"/>',
  },
  vial: {
    x: 80,
    y: 91,
    name: ['Bottled mist', 'Niebla en un frasco'],
    hint: ['Search near the trailhead.', 'Busca al inicio del camino.'],
    lore: ['There is a tiny storm inside.', 'Dentro hay una pequeña tormenta.'],
    color: '#65e9fa',
    shape:
      '<path fill="url(#hue)" d="M18 5H30V16Q51 39 27 44H21Q-3 39 18 16Z"/><path d="M15 9H33M10 29Q16 25 24 29T38 29" fill="none"/>',
  },
});
const realmItems = (dark) => Object.keys(treasures).filter((id) => !(dark ? daylight : night).includes(id));
const kept = (dark) => realmItems(dark).filter((id) => bag.includes(id)).length;
let bag = read('caminoKeepsakes', []).filter((k) => Object.hasOwn(treasures, k));
const unlocked = () => kept(true) === 8 || kept(false) === 8;
let trinketId = 0;
function trinket(id) {
  const d = treasures[id],
    u = 'jewel' + ++trinketId;
  if (d.gem !== undefined) return gem(d.gem);
  return `<svg viewBox="0 0 48 48" aria-hidden="true" stroke="#fff1ba" stroke-width="1.6" stroke-linejoin="round"><defs><linearGradient id="${u}" x2="0.4" y2="1"><stop stop-color="#fff9cc"/><stop offset=".4" stop-color="${d.color || '#a1c4fe'}"/><stop offset="1" stop-color="${d.color || '#b2bde7'}"/></linearGradient></defs>${d.shape.replaceAll('#hue', '#' + u)}</svg>`;
}
function secrets() {
  return Object.entries(treasures)
    .filter(([id]) => realmItems(trail.dark).includes(id))
    .filter(([id, d]) => d.x && !bag.includes(id))
    .map(
      ([id, d]) =>
        `<button class="secret" data-id="${id}" aria-label="${t('Collect', 'Recoger')} · ${d.name[l()]}" style="left:${d.x}%;top:${d.y}%" onclick="pickup('${id}')">${trinket(id)}</button>`,
    )
    .join('');
}
function collect(id) {
  if (bag.includes(id)) return '';
  bag.push(id);
  save('caminoKeepsakes', bag);
  const reward = kept(trail.dark) === 8;
  if (reward) save('caminoWorldReady', true);
  notes([587, 740, 880, 1175]);
  return `<div class="found">${trinket(id)}<div>${eyebrow(t('Collected', 'En tu colección') + ' · ' + kept(trail.dark) + '/8')}<strong>${treasures[id].name[l()]}</strong></div></div>${reward ? worldPrize() : ''}`;
}
function pickup(id) {
  const loot = collect(id);
  showPath();
  dialog(
    t('A hidden treasure', 'Un tesoro escondido'),
    `${loot}<p>${treasures[id].lore[l()]}</p><button class="gold wide" onclick="pop.close()">${t('Keep exploring', 'Seguir explorando')}</button>`,
  );
}
function worldPrize() {
  return `<button class="worldPrize" onclick="go('match')">${tarot(21)}<span><strong>${t('The World unlocked', 'El Mundo desbloqueado')}</strong>${t('Clear the whole Crystal Match board.', 'Despeja todo el tablero de Crystal Match.')}</span>${ico('next')}</button>`;
}
function inventory() {
  dialog(
    t('Your keepsakes', 'Tus tesoros'),
    `${eyebrow(kept(trail.dark) + ' / 8 · ' + t('Collected', 'Recogidos'))}
 <div class="collection">${Object.entries(treasures)
   .filter(([id]) => realmItems(trail.dark).includes(id))
   .map(
     ([id, d]) =>
       `<button class="${bag.includes(id) ? 'owned' : ''}" onclick="describeItem('${id}')"><i>${bag.includes(id) ? trinket(id) : ico('lock')}</i>${d.name[l()]}</button>`,
   )
   .join('')}</div>
 <p id="findIt" role="status">${t('Tap a treasure for a clue or its story.', 'Toca un tesoro para leer una pista o su historia.')}</p>
 ${unlocked() ? worldPrize() : `<p>${t('Collect all eight to unlock The World in Crystal Match.', 'Reúne los ocho para desbloquear El Mundo en Crystal Match.')}</p>`}
 <button class="wide" onclick="pathBook()">${ico('book')} ${t('Journey journal', 'Diario del viaje')} · ${trail.endings.length} / 4</button>`,
  );
}
function describeItem(id) {
  const d = treasures[id];
  $('#findIt').textContent = d.name[l()] + ' · ' + (bag.includes(id) ? d.lore : d.hint)[l()];
}
