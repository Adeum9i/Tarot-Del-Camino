'use strict';
// The zodiac wheel starts at Capricorn. Each scene uses its own light,
// shadow and sky tones. The artwork is shared by Home and Daily Horoscope.
const signColors = [
  ['#9dffdf', '#2da09d', '#13524f', '#3e3665'],
  ['#9beaff', '#558bf2', '#243e79', '#245e78'],
  ['#b2ffed', '#bc6ec3', '#126577', '#5e3973'],
  ['#ffdda5', '#e95353', '#782d53', '#8e4126'],
  ['#adffd8', '#37ac83', '#184d4b', '#63542c'],
  ['#ffe8c7', '#e0a5eb', '#3b396c', '#654079'],
  ['#a4f6ff', '#659bd9', '#175175', '#423275'],
  ['#ffdf8b', '#ea7b31', '#7b3734', '#633759'],
  ['#e3ffbd', '#81ba78', '#23594d', '#52486e'],
  ['#ffe7b4', '#ec91ba', '#4f466f', '#703861'],
  ['#ffb1de', '#c8519e', '#55245c', '#323c83'],
  ['#d8beff', '#9269e0', '#44357a', '#29567d'],
];

function signSky(index, moving, small = false) {
  const z = index % 12;
  if (z === 2) return piscesSky(moving);
  const id = 'constellation' + ++artSerial;
  const [light, shade] = signColors[z];
  const gold = '#ffdd98',
    white = '#fff8df',
    ink = '#17152f';
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const url = (name) => 'url(#' + id + name + ')';
  const metal = url('metal'),
    enamel = url('enamel'),
    silk = url('silk'),
    pearl = url('pearl');
  const defs = `<defs>
    <linearGradient id="${id}metal" x2=".36" y2="1"><stop stop-color="#fffcdb"/><stop offset=".3" stop-color="#fbce78"/><stop offset=".55" stop-color="#ad6426"/><stop offset=".84" stop-color="#ffedbc"/><stop offset="1" stop-color="#df9a46"/></linearGradient>
    <linearGradient id="${id}enamel" x2=".24" y2="1"><stop stop-color="${light}"/><stop offset=".32" stop-color="${shade}"/><stop offset=".8" stop-color="${ink}"/><stop offset="1" stop-color="${shade}"/></linearGradient>
    <linearGradient id="${id}silk" x2=".9" y2=".38"><stop stop-color="${shade}" stop-opacity=".2"/><stop offset=".58" stop-color="${shade}"/><stop offset="1" stop-color="${light}"/></linearGradient>
    <radialGradient id="${id}pearl" cx=".4" cy=".25" r=".83"><stop stop-color="white"/><stop offset=".32" stop-color="${light}"/><stop offset=".9" stop-color="${shade}"/><stop offset="1" stop-color="${ink}"/></radialGradient>
    <radialGradient id="${id}haze"><stop stop-color="${light}" stop-opacity=".35"/><stop offset="1" stop-color="${shade}" stop-opacity="0"/></radialGradient>
  </defs>`;
  const path = (d, fill = 'none', stroke = gold, width = 1.3) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const line = (d, color = gold, width = 1.25) => path(d, 'none', color, width);
  const orb = (x, y, r, fill = pearl, stroke = white) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`;
  const group = (transform, body) => `<g transform="${transform}">${body}</g>`;
  const mirror = (body) => body + group('scale(-1 1)', body);
  const star = (x, y, r = 6, color = white) =>
    group(
      `translate(${x} ${y}) scale(${r / 8})`,
      path('M0-9Q1-1 7 0Q1 1 0 9Q-1 1-7 0Q-1-1 0-9Z', color, 'none'),
    );
  const motion = (type, values, seconds, offset = 0) =>
    moving
      ? `<animateTransform attributeName="transform" type="${type}" values="${values}" dur="${seconds}s" begin="-${offset}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".42 0 .58 1;.42 0 .58 1"/>`
      : '';
  const rock = (angle, x, y, time, offset = 0) =>
    motion('rotate', `${-angle} ${x} ${y};${angle} ${x} ${y};${-angle} ${x} ${y}`, time, offset);
  const drift = (x, y, time, offset = 0) =>
    motion('translate', `${-x} ${-y};${x} ${y};${-x} ${-y}`, time, offset);
  const pulse = (time, offset = 0) =>
    moving
      ? `<animate attributeName="opacity" values=".45;1;.45" begin="-${offset}s" dur="${time}s" repeatCount="indefinite"/>`
      : '';
  const crest = (x, y, r = 18) =>
    `<g>${orb(x, y, r, ink, gold)}${group(`translate(${x} ${y}) scale(${r / 32})`, `<g stroke="${white}">${signMark(z)}</g>`)}</g>`;
  const stars = small
    ? ''
    : repeat(52, (i) => {
        const n = hashText('lights' + z + '-' + i);
        const x = (n % 238) - 119,
          y = ((n >>> 10) % 224) - 112;
        return i % 6 === 0
          ? `<g>${pulse(2 + (i % 3), i * 0.41)}${star(x, y, 3 + (i % 4))}</g>`
          : orb(x, y, 0.5 + (i % 4) * 0.23, light, 'none');
      });
  const halo = `<circle r="125" fill="${url('haze')}"/><g opacity=".48" stroke="${gold}" fill="none">
    <circle r="112" stroke-dasharray="1 5.5"/><circle r="105" stroke-width=".8"/>
    <circle r="84" opacity=".5"/><ellipse rx="119" ry="54" transform="rotate(-32)" opacity=".48"/></g>
    ${stars}`;
  function tide(y) {
    return repeat(
      3,
      (i) => `<g opacity="${0.82 - i * 0.18}">${drift(6 - i * 2, 2, 4 + i, i)}
      ${group(`translate(0 ${y + i * 8}) scale(${1 - i * 0.16} 1)`, line('M-85 0Q-62-10-42 0T0 0T42 0T85 0', i === 1 ? gold : light, 1.6))}</g>`,
    );
  }
  function moon(x, y, r) {
    return group(
      `translate(${x} ${y}) scale(${r / 25})`,
      path('M7-24A25 25 0 1 0 23 10A23 23 0 0 1 7-24Z', metal, white, 0.9) + star(9, -6, 7),
    );
  }
  function cancer() {
    const legs = repeat(4, (i) =>
      group(
        `rotate(${i * 20} 0 5)`,
        `<g>${rock(3, 40, 6, 3.8, i * 0.65)}
      ${path('M29 6 Q61-2 80-12 L86-7 Q65 9 35 17Z', enamel, light)}
      ${path('M80-12 Q105-11 111 13 Q101 1 84-3Z', silk, gold)}
      ${orb(83, -7, 3.3, metal)}</g>`,
      ),
    );
    const claw = `<g>${rock(6, 43, 1, 4.4)}
      ${path('M37-3Q69-3 75-35L85-31Q81 5 43 10Z', silk, light, 1.6)}
      ${orb(77, -27, 6, metal)}
      ${path('M72-29C49-38 40-54 53-78Q52-64 69-54L75-51Q88-32 72-29Z', enamel, light, 1.9)}
      <g>${rock(11, 78, -35, 3.4)}
        ${path('M74-31Q83-62 61-82C100-73 105-41 81-29Z', pearl, gold, 1.6)}
        ${line('M83-37Q96-54 76-70', white)}
      </g>
      ${line('M72-35L57-47 64-48 54-60', gold)}
    </g>`;
    return (
      moon(0, -75, 23) +
      tide(84) +
      `<g>${drift(4, 2, 7)}${mirror(legs + claw)}
      ${path('M-55-5L-44-9Q-41-30-18-29L0-37 18-29Q41-30 44-9L55-5 47 5Q46 36 0 43Q-46 36-47 5Z', enamel, light, 2)}
      ${mirror(
        orb(23, -27, 6, metal) +
          orb(23, -28, 3.7, ink) +
          orb(24, -29, 1, white) +
          line('M4 36Q38 27 42 4M29-19Q38-11 37-4L27 17 30 1 22-14', gold),
      )}
      ${crest(0, 2, 23)}${star(0, 34, 5)}</g>` +
      repeat(
        8,
        (i) =>
          `<g>${drift(1, 6, 3 + (i % 4), i * 0.7)}${pulse(3.4, i)}${orb((i % 2 ? 1 : -1) * (91 + (i % 3) * 7), 43 - (i % 4) * 21, 1.6 + (i % 3), 'none', light)}</g>`,
      )
    );
  }
  function aquarius() {
    const flow = repeat(
      6,
      (i) => `<g>${drift(2, 0, 3.2, i * 0.35)}
      ${line(`M-38 -15 C${-119 + i * 9} 6 ${-97 + i * 8} 80 ${9 + i * 5} ${77 - i}`, i === 2 ? white : light, 1.2 + i * 0.14)}</g>`,
    );
    return (
      tide(81) +
      path('M-27-21Q-136 51 5 76Q-84 43-22-8Z', silk, light) +
      flow +
      repeat(
        10,
        (i) =>
          `<circle r="${1.6 + (i % 3)}" fill="${white}" opacity=".8">${moving ? `<animateMotion path="M-36 -16C-103 9 -81 67 22 75" dur="2.7s" begin="-${i * 0.27}s" repeatCount="indefinite"/>` : ''}</circle>`,
      ) +
      `<g>${rock(4, -36, -15, 6)}${group(
        'translate(25 -20) rotate(-103)',
        path('M24-36C73-48 67 24 31 28L34 16C54 14 58-30 25-26Z', metal, white) +
          path(
            'M-19-56C-3-18-56-33-48 13Q-42 41-14 53L-22 61H22L14 53Q42 41 48 13C56-33 3-18 19-56Z',
            enamel,
            gold,
            2,
          ) +
          path('M-25-60H25Q32-56 23-51H-23Q-32-56-25-60Z', metal, white) +
          line('M-17-36Q0-33 17-36M-39-12Q0 2 39-12M-31 33Q0 43 31 33M-16 51H16', gold, 3) +
          mirror(line('M-32-7Q-43 15-22 32M-27-1L-26 23', light)),
      )}${crest(25, -20, 20)}</g>` +
      star(-24, -72, 8)
    );
  }
  function libra() {
    const pan = (side) => `<g transform="translate(${side * 67} -41)"><g>${rock(-9, 0, 0, 6)}
      ${line('M-33 71L0 0 33 71M0 0V72', gold, 1.45)}
      ${path('M-35 70H35Q31 92 0 96Q-31 92-35 70Z', enamel, gold, 2)}
      ${line('M-26 76Q0 85 26 76', white)}
      ${side === 1 ? moon(0, 54, 13) : orb(0, 54, 11, metal) + repeat(8, (i) => group(`translate(0 54) rotate(${i * 45})`, line('M0 12v4', white)))}
      ${star(0, 96)}</g></g>`;
    return (
      path('M-5-68L-6 49Q-10 68-35 74L-43 82H43L35 74Q10 68 6 49L5-68Z', metal, white) +
      line('M0-36V45M-23 73H23', ink, 2) +
      star(0, -87, 16) +
      `<g>${rock(9, 0, -41, 6)}
      ${path('M-78-44Q-63-30-30-49Q0-65 30-49Q63-30 78-44L67-35Q57-28 27-40Q0-50-27-40Q-57-28-67-35Z', metal, white)}
      ${pan(1) + pan(-1)}${mirror(orb(67, -41, 5))}</g>` +
      crest(0, -46, 19) +
      orb(0, 42, 6, pearl, gold)
    );
  }
  function sagittarius() {
    return (
      group(
        'rotate(40)',
        path(
          'M-97 61Q-81-22-38-43Q0-59 38-43Q81-22 97 61C70 4 68-25 29-26H-29C-68-25-70 4-97 61Z',
          enamel,
          gold,
          2,
        ) +
          mirror(
            path('M19-38Q54-64 73-21Q46-39 19-31Z', metal, white) +
              line('M41-30Q78-13 97 61', light, 2) +
              orb(97, 61, 4, metal),
          ) +
          `<path d="M-97 61L0 82L97 61" stroke="${white}" stroke-width="1.7" fill="none">${moving ? '<animate attributeName="d" dur="4.6s" values="M-97 61L0 74L97 61;M-97 61L0 98L97 61;M-97 61L0 54L97 61;M-97 61L0 74L97 61" keyTimes="0;.72;.78;1" repeatCount="indefinite"/>' : ''}</path>` +
          `<g>${moving ? '<animateTransform attributeName="transform" type="translate" values="0 -8;0 16;0 -28;0 -8" keyTimes="0;.72;.78;1" dur="4.6s" repeatCount="indefinite"/>' : ''}
      ${line('M0-65V82', white, 4)}
      ${mirror(path('M0-92L-17-51L0-62Z', metal, white) + path('M-2 44L-17 61V90L-2 78Z', silk, light) + line('M0 59L-17 76M0 68L-17 85', gold))}
      ${star(0, -92, 10)}</g>`,
      ) + crest(0, 0, 17)
    );
  }
  // A mirrored profile for the twins. The maiden has a taller crown of hair
  // and ears of wheat that sway from the base of each stalk.
  function profileArt() {
    const hair = repeat(
      5,
      (i) => `<g>${rock(3, -48, 0, 4.7, i * 0.66)}
      ${path(`M-42 -25Q${-89 + i * 6} 0 ${-71 + i * 5} 34Q${-51 + i * 3} 65 ${-90 + i * 13} 74Q${-23 + i * 5} 76 -35 38L-23-16Z`, enamel, i % 2 ? gold : light, 1)}</g>`,
    );
    return (
      hair +
      path('M-62 82Q-39 59-49 6L-21 8Q-30 60-1 76Q-34 69-62 82Z', enamel, gold) +
      path(
        'M-51 21Q-76-16-48-45C-28-66-6-42-6-24L-9-15Q-9-10-2-5L-2-3L-8-1L-7 3L-12 5L-8 7L-10 10Q-8 20-17 20L-36 16',
        ink,
        white,
        1.8,
      ) +
      path('M-9-30C-25-77-81-49-69-8Q-62 10-67 24Q-43 15-35-17Z', silk, gold) +
      line('M-18-40Q-54-65-64-18M-16-35Q-45-46-49-15Q-51 2-61 6M-14-32Q-30-33-43-22', white) +
      line('M-26-14Q-18-19-12-14M-14-10Q-18-6-23-10M-8 5H-12', gold, 1.8) +
      orb(-41, 0, 3, metal) +
      line('M-41 3V23') +
      star(-41, 18, 7) +
      star(-30, -26, 8)
    );
  }
  function gemini() {
    return (
      `<g>${drift(0, 4, 6)}${group('translate(-6 -6)', profileArt())}</g>
    <g>${drift(0, -4, 6)}${group('translate(6 -6) scale(-1 1)', profileArt())}</g>` +
      line('M-37-72Q0-50 37-72') +
      orb(-37, -72, 7, metal) +
      moon(37, -72, 9) +
      crest(0, 53) +
      `<g>${pulse(3)}${star(0, -66, 10)}</g>`
    );
  }
  function wheat() {
    const seeds = repeat(5, (i) =>
      group(
        `translate(0 ${i * 11 - 69})`,
        mirror(path('M0 14Q-12 9-10-4Q0 0 0 14Z', metal, white, 0.65) + line('M-10-4L-13-16', gold, 0.65)),
      ),
    );
    return line('M0 77V-90', gold, 2) + seeds + path('M0 37Q6 6 21-9Q14 22 0 37Z', enamel, light);
  }
  function virgo() {
    return (
      moon(-27, -82, 17) +
      group('translate(12 -7) scale(1.32)', profileArt()) +
      [12, 32, 52]
        .map((x, i) =>
          group(`translate(${x} 0) rotate(${i * 12 - 4})`, `<g>${rock(4, 0, 75, 5, i * 0.65)}${wheat()}</g>`),
        )
        .join('') +
      crest(8, 69, 20)
    );
  }
  function scorpio() {
    const legs = repeat(4, (i) =>
      group(
        `rotate(${i * 19 - 40} 0 0)`,
        path('M17 1L42-21 53-11 66 8 45-7 24 11Z', enamel, light) + orb(45, -14, 3, metal),
      ),
    );
    const claw = `<g>${rock(8, 23, -20, 3.7)}
      ${path('M16-21Q48-23 46-43L59-41Q56-14 18-13Z', metal, gold)}
      ${path('M52-38Q23-51 45-83Q41-64 56-60Q60-71 53-85Q81-66 60-39Z', enamel, light, 2)}
      ${line('M54-41Q39-60 45-64M59-42Q71-56 61-69')}</g>`;
    const tail = [
      [0, 44],
      [6, 58],
      [16, 72],
      [33, 81],
      [51, 81],
      [69, 72],
      [81, 57],
      [88, 40],
      [88, 23],
    ];
    return (
      `<g>${rock(5, 0, 43, 4)}
      ${tail.map(([x, y], i) => orb(x, y, 8 + i * 0.33, enamel, gold)).join('')}
      <g>${rock(14, 87, 20, 4)}${path('M79 18Q74-13 94-33Q93-17 104-13Q117 1 98 17Z', silk, light, 1.5)}${star(93, -33)}</g></g>` +
      mirror(legs + claw) +
      repeat(5, (i) =>
        path(
          `M-${25 - i * 2} ${i * 11 - 8} q${25 - i * 2} -16 ${50 - i * 4} 0 q-${25 - i * 2} 26 -${50 - i * 4} 0Z`,
          enamel,
          gold,
        ),
      ) +
      path('M-22-13Q-30-35-14-45H14Q30-35 22-13L0 0Z', silk, light) +
      mirror(orb(9, -37, 3, white)) +
      crest(0, -14, 16) +
      star(0, -72, 10)
    );
  }
  // Ram, bull, lion and sea-goat use independent silhouettes around a
  // mirrored face. Moving light follows the horns, mane and sea-goat's tail.
  function beast() {
    const lion = z === 7,
      ram = z === 3,
      bull = z === 4;
    let crown;
    if (lion) {
      const mane = repeat(26, (i) =>
        group(
          `rotate(${(i * 360) / 26})`,
          `<g>${rock(5, 0, -46, 3.4, i * 0.4)}
        ${path(`M-14-46 Q-31-81 4-${i % 2 ? 99 : 114} Q-5-91 15-70 L9-44Z`, i % 2 ? enamel : metal, gold, 0.95)}
        ${line('M-9-52Q-15-72 0-91', white, 0.9)}</g>`,
        ),
      );
      crown =
        mane +
        orb(0, 2, 67, enamel, gold) +
        mirror(
          path('M19-37C27-77 78-65 56-16L29-12Z', metal, white) +
            path('M33-35C38-54 61-53 49-23Z', ink, gold),
        );
    } else if (ram) {
      crown = mirror(
        path(
          'M11-45C70-131 138-22 93 22C64 48 40 20 51 3Q58-8 69-2Q56 12 73 13C95 10 95-42 69-39Q50-34 43-7L12-27Z',
          metal,
          white,
          1.8,
        ) +
          line('M32-34C63-104 130-15 83 21Q72 30 58 21', ink, 2) +
          line(
            'M35-62L48-46M54-70L63-52M75-69L74-51M94-58L84-47M105-41L94-36M110-24L98-23M108-5L97-8M100 11L92 6',
            white,
            2,
          ),
      );
    } else if (bull) {
      crown = mirror(
        path('M25-42Q79-35 91-89Q106-24 32-10Z', metal, white, 1.8) +
          line('M36-29Q78-33 88-58', ink, 2) +
          path('M38-17Q71-34 93-18Q62 12 37-6Z', silk, gold, 2) +
          line('M43-11L76-17', white),
      );
    } else {
      crown = mirror(
        path('M13-36C8-101 58-113 82-65Q46-96 39-30Z', metal, white, 1.8) +
          line('M25-44Q24-86 55-93M17-63L33-59M23-79L40-70M34-91L48-81', ink, 1.8) +
          path('M33-19L76-39Q70-9 37-5Z', enamel, gold) +
          line('M36-12L68-32', light),
      );
    }
    const cheek = lion
      ? 'M-50-32Q-33-55 0-56Q33-55 50-32L54 4L45 30L23 42L0 66L-23 42L-45 30L-54 4Z'
      : bull
        ? 'M-47-22L-33-47L0-53L33-47L47-22L40 15L24 43L0 62L-24 43L-40 15Z'
        : 'M-42-22L-29-44L0-53L29-44L42-22L34 12L17 42L0 60L-17 42L-34 12Z';
    const snout = lion
      ? mirror(
          path('M0 13Q37 11 28 35Q16 47 0 36Z', metal, gold) +
            line('M11 22L49 17M13 25L56 28M11 30L46 40', white, 1.4),
        ) +
        path('M-14 13Q0 8 14 13L0 26Z', ink, gold) +
        line('M0 25V36', ink, 2)
      : bull
        ? orb(0, 57, 16, 'none', gold) +
          path('M-24 44Q-27 28 0 33Q27 28 24 44Q21 59 0 58Q-21 59-24 44Z', enamel, light, 1.6) +
          mirror(orb(13, 45, 4, ink, gold)) +
          line('M-13 47A18 18 0 1 0 13 47', gold, 3)
        : path('M-15 36Q0 30 15 36L0 48Z', ink, gold) +
          mirror(line('M0 48Q8 55 14 46', gold, 1.6)) +
          path('M-12 55Q0 62 12 55L0 76Z', metal, white);
    const eyes = mirror(
      path('M13 0Q23-9 34-6Q27 9 13 0Z', white, ink, 1.5) +
        orb(23, -2, 2.6, ink, gold) +
        line('M8 4L14-10 33-14M32 6L18 20 10 7M26-22L12-31', gold, 1.65),
    );
    const ornament = lion
      ? star(0, -82, 12)
      : ram
        ? `<g>${pulse(2.8)}${path('M0-51C-30-69 4-84 0-108C31-83 0-78 17-71Q16-58 0-51Z', silk, gold) + star(0, -66, 8)}</g>`
        : bull
          ? moon(0, -79, 17)
          : line('M-17 43C-75 45-85 81-48 90Q-17 98 19 80Q53 64 67 81', light, 9) +
            `<g>${rock(12, 57, 79, 4)}${path('M53 77Q55 36 88 27Q88 54 71 65L110 56Q96 84 53 77Z', silk, light) + line('M54 77Q77 58 82 39M54 77L98 64', gold)}</g>`;
    const sparks = mirror(
      `<g>${drift(2, 6, 4)}${star(79, lion ? 33 : 45, 8)}${star(63, lion ? 65 : 20, 5, light)}</g>`,
    );
    const emblem = crest(0, -28, 16);
    return (
      crown +
      ornament +
      path(cheek, enamel, gold, 2) +
      mirror(path('M-1-50Q-34-50-40-23L-14-32L-5-12L0-20Z', silk, light, 0.9)) +
      eyes +
      snout +
      emblem +
      sparks
    );
  }
  const renderer = [
    beast,
    aquarius,
    null,
    beast,
    beast,
    gemini,
    cancer,
    beast,
    virgo,
    libra,
    scorpio,
    sagittarius,
  ][z];
  return `<svg class="signScene" viewBox="-126 -126 252 252" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
    ${defs}${halo}
    <g class="signFigure">${drift(0, 2.3, 5.6)}${renderer()}</g>
  </svg>`;
}
