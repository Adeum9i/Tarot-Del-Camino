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
  if (suit < 2 && rank > 0 && rank < 10) return countedScene(suit, rank+1, uid);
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

// Arrange physical suit emblems in the scene, without a second row of tiny pips.
function countedScene(suit, count, uid) {
  const rows = [[], [], [2], [3], [2,2], [2,1,2], [3,3], [2,3,2], [3,2,3], [3,3,3], [3,4,3]][count];
  const gold = 'url(#' + uid + 'metal)';
  const object = suit
    ? `<path fill="${gold}" d="M-10-9Q-9 1-2 3L-1 8L-7 10V12H7V10L1 8L2 3Q9 1 10-9Z"/>
       <ellipse cy="-9" rx="10" ry="3" fill="#5edbec" stroke="#fff2ab"/>
       <path d="M-7-5Q0-1 7-5M-4 4H4" stroke="#fff0a4" fill="none"/>
       <path d="M0-6L2-3L0 0L-2-3Z" fill="#006a92"/> `
    : `<path fill="${gold}" d="M-2 15L-2-11L0-15L2-11L2 15Z"/>
       <path d="M-2-4Q-9-4-9-11Q-2-11-2-4M2-7Q3-14 9-14Q9-7 2-7" fill="#96d072" stroke="#493410"/>
       <path d="M-2 1L2-1M-2 4L2 2M-2 12H2" stroke="#ffe89c"/>`;
  const step = 99 / rows.length;
  const size = Math.min(100 / Math.max(...rows) / 24, step / (suit ? 28 : 34));
  const figures = rows.map((n,r) => Array.from({length:n}, (_,i) => {
    const x = 60 + (i-(n-1)/2)*Math.min(47,100/n);
    const y = 86 + (r-(rows.length-1)/2)*step;
    return `<g data-emblem="${suit}" transform="translate(${x} ${y}) scale(${size})" stroke="#341b12" stroke-width="1" stroke-linejoin="round">${object}</g>`;
  }).join('')).join('');
  return `<defs><clipPath id="${uid}painting"><rect x="5" y="31" width="110" height="110" rx="2"/></clipPath></defs>
    <g clip-path="url(#${uid}painting)">
      <rect width="120" height="180" fill="#10162c"/>
      <image href="cards/landscapes.webp" x="${4-((count*37)%110)}" y="${30-suit*112}" width="224" height="224"/>
      <rect width="120" height="180" fill="#090518" opacity=".36"/>${figures}
    </g><rect x="5" y="31" width="110" height="110" rx="2" fill="none" stroke="#eac681"/>`;
}
