const major = `The Fool|El Loco|New beginnings|Nuevos comienzos|Recklessness|Imprudencia
The Magician|El Mago|Resourcefulness|Recursos|Manipulation|Manipulación
The High Priestess|La Sacerdotisa|Intuition|Intuición|Ignoring intuition|Ignorar la intuición
The Empress|La Emperatriz|Nurturing|Cuidado|Neglect|Descuido
The Emperor|El Emperador|Structure|Estructura|Rigidity|Rigidez
The Hierophant|El Hierofante|Tradition|Tradición|Questioning tradition|Cuestionar la tradición
The Lovers|Los Enamorados|Alignment|Armonía|Disharmony|Desarmonía
The Chariot|El Carro|Determination|Determinación|Lack of direction|Falta de dirección
Strength|La Fuerza|Courage|Valor|Self-doubt|Duda personal
The Hermit|El Ermitaño|Reflection|Reflexión|Isolation|Aislamiento
Wheel of Fortune|La Rueda de la Fortuna|Change|Cambio|Resistance to change|Resistencia al cambio
Justice|La Justicia|Fairness|Equidad|Unfairness|Injusticia
The Hanged Man|El Colgado|Perspective|Perspectiva|Stalling|Estancamiento
Death|La Muerte|Transformation|Transformación|Resistance to transformation|Resistencia a la transformación
Temperance|La Templanza|Balance|Equilibrio|Imbalance|Desequilibrio
The Devil|El Diablo|Attachments|Apegos|Release|Liberación
The Tower|La Torre|Disruption|Ruptura|Avoiding change|Evitar el cambio
The Star|La Estrella|Hope|Esperanza|Discouragement|Desánimo
The Moon|La Luna|Uncertainty|Incertidumbre|Clarity emerging|Claridad emergente
The Sun|El Sol|Joy|Alegría|Temporary sadness|Tristeza temporal
Judgement|El Juicio|Awakening|Despertar|Self-criticism|Autocrítica
The World|El Mundo|Completion|Plenitud|Unfinished business|Asuntos pendientes`
  .split('\n')
  .map((x) => x.split('|'));
const deck = [...major];
for (let suit of [
  'Wands|Bastos|creativity|creatividad',
  'Cups|Copas|emotions|emociones',
  'Swords|Espadas|thought|pensamiento',
  'Pentacles|Oros|resources|recursos',
])
  for (let rank of [
    'Ace|As|Opportunity|Oportunidad',
    'Two|Dos|Choice|Elección',
    'Three|Tres|Growth|Crecimiento',
    'Four|Cuatro|Stability|Estabilidad',
    'Five|Cinco|Challenge|Desafío',
    'Six|Seis|Adjustment|Ajuste',
    'Seven|Siete|Assessment|Evaluación',
    'Eight|Ocho|Movement|Movimiento',
    'Nine|Nueve|Maturity|Madurez',
    'Ten|Diez|Completion|Culminación',
    'Page|Sota|Curiosity|Curiosidad',
    'Knight|Caballero|Action|Acción',
    'Queen|Reina|Understanding|Comprensión',
    'King|Rey|Mastery|Dominio',
  ]) {
    let [a, b, c, d] = suit.split('|'),
      [e, f, g, h] = rank.split('|');
    deck.push([e + ' of ' + a, f + ' de ' + b, g + ' · ' + c, h + ' · ' + d]);
  }

let artSerial = 0;
function suitCard(id, hideName = false) {
  let suit = Math.floor((id - 22) / 14),
    rank = (id - 22) % 14,
    n = rank < 10 ? rank + 1 : 1,
    u = 'suit' + ++artSerial,
    title = hideName ? '' : cardName(id),
    colors = ['#c88b4b', '#83b4c5', '#a6b6d5', '#d8b35e'],
    c = colors[suit];
  let symbol = (x, y, scale) =>
    `<g transform="translate(${x} ${y}) scale(${scale})" stroke="#e9c78b" stroke-width=".7">${[`<path d="M-2 12L1 -12 4 -12 1 12Z" fill="url(#${u}metal)"/><path d="M1 -7q-9 -6 -7 1q3 3 7 -1M2 -10q9 -6 7 0q-3 4 -7 0" fill="#819569"/>`, `<path d="M-10 -10H10Q9 3 1 4V10H7V12H-7V10H-1V4Q-9 3 -10 -10Z" fill="url(#${u}metal)"/><ellipse cy="-10" rx="10" ry="3" fill="#b8d7de"/>`, `<path d="M0 -15L3 5 1 7H-1L-3 5Z" fill="#d6e2ef"/><path d="M-6 6H6L5 8H1V15H-1V8H-5Z" fill="url(#${u}metal)"/>`, `<circle r="11" fill="url(#${u}metal)"/><circle r="8.5" fill="none"/><path d="M0 -8L4.7 6.5 -7.6 -2.5H7.6L-4.7 6.5Z" fill="none" stroke="#61431e"/>`][suit]}</g>`;
  let items = '';
  if (rank < 10) {
    for (let j = 0; j < n; j++) {
      let cols = n <= 3 ? 1 : n <= 6 ? 2 : 3,
        rows = Math.ceil(n / cols),
        row = Math.floor(j / cols),
        count = Math.min(cols, n - row * cols),
        col = j % cols;
      items += symbol(
        60 + (col - (count - 1) / 2) * 29,
        82 + (row - (rows - 1) / 2) * (n <= 3 ? 40 : n === 10 ? 30 : 35),
        n === 1 ? 1.35 : n <= 3 ? 1.15 : n === 10 ? 0.85 : 0.95,
      );
    }
  } else {
    items =
      symbol(60, 82, 2.5) +
      `<path d="M40 36L45 23 54 34 60 19 66 34 75 23 80 36 77 42H43Z" fill="url(#${u}metal)"/><path d="M31 113Q60 95 89 113L78 130H42Z" fill="#453423" stroke="#b38d55"/>`;
  }
  return `<svg viewBox="0 0 120 180" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="${u}bg"><stop stop-color="${c}" stop-opacity=".42"/><stop offset="1" stop-color="#10101b"/></radialGradient><linearGradient id="${u}metal" x2="1" y2="1"><stop stop-color="#fff1c6"/><stop offset=".35" stop-color="${c}"/><stop offset=".7" stop-color="#60421e"/><stop offset="1" stop-color="#d9ad65"/></linearGradient><clipPath id="${u}clip"><rect x="4" y="4" width="112" height="146" rx="4"/></clipPath></defs><rect width="120" height="180" rx="7" fill="#17101a"/><rect x="4" y="4" width="112" height="146" rx="4" fill="url(#${u}bg)"/><g stroke="#b8945d" stroke-width=".6" fill="none"><path d="M12 144V60Q12 28 60 9Q108 28 108 60V144Z"/><path d="M17 140V60Q17 32 60 15Q103 32 103 60V140Z"/><path d="M9 18Q20 18 20 8M111 18Q100 18 100 8M9 136Q20 136 20 148M111 136Q100 136 100 148"/></g><text x="60" y="${suit<2&&rank>0&&rank<10?23:25}" text-anchor="middle" font-size="${suit<2&&rank>0&&rank<10?16:8}" fill="#ffe6ad">${hideName?'':suit<2&&rank>0&&rank<10?rank+1:rank < 10 ? ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][rank] : ['PAGE', 'KNIGHT', 'QUEEN', 'KING'][rank - 10]}</text><g clip-path="url(#${u}painting)">${items}</g>${minorPainting(id,u)}<g clip-path="url(#${u}clip)"></g><rect x="3" y="3" width="114" height="174" rx="5" stroke="#d8b77a" fill="none"/><path d="M10 151H110" stroke="#d8b77a"/><text x="60" y="164" fill="#f4dfb3" font-size="${title.length > 19 ? 7 : 9}" text-anchor="middle" font-family="Georgia">${title}</text><text x="60" y="173" fill="#d8b77a" font-size="4" text-anchor="middle" letter-spacing="1">${t('MINOR ARCANA', 'ARCANOS MENORES')}</text></svg>`;
}
