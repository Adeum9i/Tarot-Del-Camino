'use strict';
// The readings, games and offline cache use the same set of paintings.
function art(id) {
  const file = { 2: 'high-priestess', 17: 'star', 19: 'sun' }[id] ?? id;
  return 'cards/' + file + '.webp?v=15';
}
const majorNumber = '0 I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX XXI'.split(
  ' ',
);

// Render one square from a suit atlas inside the existing animated gold frame.
// The old suit symbols remain behind the painting as an offline fallback.
function minorPainting(id, uid) {
  const suit = Math.floor((id - 22) / 14);
  const rank = (id - 22) % 14;
  const file = ['wands','cups','swords','pentacles'][suit];
  const x = 3 - (rank % 4) * 114;
  const y = 29 - Math.floor(rank / 4) * 114;
  const icons = [
    '<path d="M0 4V-4M0 0L-2 -2M0 -2L2 -4"/>',
    '<path d="M-3 -3H3Q3 1 0 1Q-3 1 -3 -3M0 1V4M-2 4H2"/>',
    '<path d="M0 -4L1 1H-1ZM-2 1H2M0 1V4"/>',
    '<circle r="3.5"/><path d="M0 -2L1 2L-2 -1H2L-1 2Z"/>'
  ];
  const pips = rank < 10 ? Array.from({length:rank+1},(_,i)=>
    `<g transform="translate(${60+(i-rank/2)*10} 11)" stroke="#f9d68f" stroke-width=".8" fill="none">${icons[suit]}</g>`).join('') : '';
  return `${pips}<defs><clipPath id="${uid}painting"><rect x="5" y="31" width="110" height="110" rx="2"/></clipPath></defs>
    <g clip-path="url(#${uid}painting)"><image href="cards/${file}.webp" x="${x}" y="${y}" width="456" height="456" preserveAspectRatio="none"/></g>
    <rect x="5" y="31" width="110" height="110" rx="2" fill="none" stroke="#eac681" stroke-width=".65"/>`;
}
