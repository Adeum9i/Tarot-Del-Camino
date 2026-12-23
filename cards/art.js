'use strict';
// The readings, games and offline cache use the same set of paintings.
function art(id) {
  const file = { 2: 'high-priestess', 17: 'star', 19: 'sun' }[id] ?? id;
  return 'cards/' + file + '.webp?v=15';
}
const majorNumber = '0 I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX XXI'.split(
  ' ',
);
