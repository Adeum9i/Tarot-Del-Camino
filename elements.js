(() => {
  let seq = 0;
  const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const star = (x, y, r = 5, c = '#ffedbe') =>
    `<path transform="translate(${x} ${y})scale(${r / 10})" fill="${c}" d="M0-10Q.7-1 7 0Q.7 1 0 10Q-.7 1-7 0Q-.7-1 0-10Z"/>`;
  const gradient = (id, colors, opt = 'x2=".12" y2="1"', type = 'linearGradient') =>
    `<${type} id="${id}" ${opt}>${colors.map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c.slice(0, 7)}" stop-opacity="${c.length > 7 ? parseInt(c.slice(7), 16) / 255 : 1}"/>`).join('')}</${type}>`;
  const radial = (id, colors, at = '') => gradient(id, colors, at, 'radialGradient');
  const circle = (x, y, r, fill, extra = '') =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
  const line = (d, color, width = 1, alpha = 1) =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" opacity="${alpha}"/>`;
  const fill = (d, color, other = '') => `<path d="${d}" fill="${color}" ${other}/>`;
  function elementPic(element, label) {
    const id = 'el' + ++seq;
    const gold = 'url(#' + id + 'gold)',
      surface = 'url(#' + id + 'paint)';
    const colors = {
      Water: ['#e4fffe', '#60efff', '#25a5f6', '#384ab7'],
      Fire: ['#ffbd51', '#ff7443', '#f54136', '#ad1336'],
      Air: ['#fffce3', '#bbefff', '#9fbcff', '#ad7ef4'],
      Earth: ['#fff7b7', '#a2f5ba', '#29b992', '#126678'],
    }[element];
    const inverted = element === 'Earth' || element === 'Water';
    const tri = inverted ? 'M7 19H93L50 92Z' : 'M7 82L50 8L93 82Z';
    const triangle = fill(tri, colors[1] + '12') + line(tri, gold, 2.7);
    const bar =
      element === 'Air'
        ? line('M14 53H86', gold, 2.55)
        : element === 'Earth'
          ? line('M14 47H86', gold, 2.55)
          : '';
    let art = '';
    if (element === 'Water') {
      art = fill(
        'M5 64C23 63 29 42 40 33C56 18 80 21 85 43C79 37 70 37 66 41C58 50 69 63 89 61C76 71 60 75 44 73C32 71 24 76 5 64Z',
        surface,
        'stroke="#99f7ff" stroke-width="1.65"',
      );
      art += fill(
        'M17 59C38 44 35 23 61 23C72 23 84 29 85 43Q81 37 77 42Q75 38 70 42Q63 39 62 48C59 43 60 36 69 34Q60 29 49 39C57 29 47 31 37 43Q31 55 17 59Z',
        '#ecffff',
      );
      art += line('M6 68Q22 74 43 63T80 64M36 62C51 57 46 39 67 34M58 48Q56 64 82 64', '#adffff', 1.8);
      art +=
        line('M25 77C48 70 63 84 81 70', '#68d5ff', 2) + line('M32 55C43 47 44 35 57 32', '#dfffff', 1.5);
      art +=
        star(26, 35, 7) +
        circle(36, 27, 2, '#afffff') +
        circle(90, 51, 2.5, '#97e8ff') +
        circle(79, 49, 1.8, '#f4fffe') +
        star(11, 52, 4, '#afffff');
    } else if (element === 'Fire') {
      art = fill(
        'M51 91C18 91 15 63 30 45Q30 56 37 53C28 34 50 34 50 14C75 34 61 44 69 52Q75 47 73 39C93 67 78 89 51 91Z',
        surface,
        'stroke="#ffc775" stroke-width="1.8"',
      );
      art += fill(
        'M50 86C34 85 25 70 40 52C39 60 44 61 45 57C44 50 57 42 53 31C69 48 55 59 65 65Q70 64 71 57C77 77 65 85 50 86Z',
        '#ffbc36',
      );
      art +=
        fill('M48 85C37 76 54 66 50 53Q75 84 48 85Z', '#fff7b2') +
        star(18, 46, 7) +
        star(81, 32, 6) +
        circle(39, 26, 2, '#ffdba1');
    } else if (element === 'Earth') {
      art = fill(
        'M47 66C20 70 18 54 12 37C30 41 46 42 47 66M51 55C42 31 64 25 80 22Q76 57 51 55Z',
        surface,
        'stroke="#d8ffb7" stroke-width="1.6"',
      );
      art += fill('M53 71Q56 50 87 55Q74 78 53 71Z', surface, 'stroke="#d8ffb7" stroke-width="1.7"');
      art +=
        line('M50 88Q44 52 72 30M52 80Q50 68 77 59M50 74Q42 56 21 44', '#f2fac1', 2.2) +
        line('M57 45L59 35M59 43L70 41M33 53L31 46M35 55L26 54', '#daffbc', 1.3) +
        star(38, 30, 7) +
        star(84, 39, 4) +
        circle(24, 71, 2, '#ffecae');
    } else {
      art = line(
        'M9 42C28 45 34 41 49 37C83 27 83 54 69 54Q60 54 64 46M10 54C38 64 53 39 82 56C94 63 86 73 80 68M14 64C36 77 52 53 62 66Q71 80 56 82Q46 81 51 73',
        '#1e2559',
        9,
      );
      art +=
        line(
          'M9 42C28 45 34 41 49 37C83 27 83 54 69 54Q60 54 64 46M10 54C38 64 53 39 82 56C94 63 86 73 80 68M14 64C36 77 52 53 62 66Q71 80 56 82Q46 81 51 73',
          surface,
          5.4,
        ) +
        star(28, 23, 6) +
        star(84, 39, 6) +
        circle(73, 23, 2, '#ddf6ff');
    }
    return `<svg viewBox="0 0 100 100" class="elementPic" role="img" aria-label="${label}" stroke-linecap="round" stroke-linejoin="round"><title>${label}</title><defs>${gradient(id + 'gold', ['#ffedb9', '#f2bc6e', '#ffecb0'])}${gradient(id + 'paint', colors)}${radial(id + 'halo', [colors[1] + '5a', colors[2] + '25', colors[3] + '00'])}</defs>${circle(50, 50, 50, 'url(#' + id + 'halo)')}${triangle}${bar}${art}</svg>`;
  }

  const paints = {
    Neptune: ['#5dc9ff', '#3587fc', '#2351dd', '#092797', '#091754'],
    Mars: ['#ffcf91', '#ff966a', '#ec5f39', '#a33322', '#571625'],
    Jupiter: ['#ffefcd', '#f0cc99', '#c57b53', '#ab674a', '#673539'],
    Saturn: ['#fff4c7', '#f1d191', '#ca9d64', '#a66949', '#5c3644'],
    Uranus: ['#cefffa', '#8bece8', '#46cfdc', '#2ba3c2', '#11618c'],
    Moon: ['#fffce6', '#e8e5e2', '#c1c2d0', '#9593a6', '#585574'],
    Mercury: ['#fff1d1', '#decbb3', '#b19783', '#867577', '#504458'],
    Pluto: ['#ffe4cc', '#d6a59a', '#b87063', '#8f4e47', '#442d49'],
    Venus: ['#fff2af', '#ffd26c', '#ef9c40', '#cc6425', '#843b2c'],
    Sun: ['#ffffe4', '#fff07a', '#ffbc2b', '#ff7419', '#fc4525'],
  };
  function planetPic(name) {
    const id = 'planet' + ++seq,
      col = paints[name],
      isSun = name === 'Sun',
      saturn = name === 'Saturn',
      uranus = name === 'Uranus';
    const r = saturn ? 28 : uranus ? 32 : isSun ? 31 : 37;
    const ref = (s) => 'url(#' + id + s + ')';
    const clip = `<clipPath id="${id}clip"><circle r="${r}"/></clipPath>`;
    const defs =
      gradient(id + 'paint', col, 'x1=".15" y1="0" x2=".46" y2="1"') +
      radial(id + 'glow', [col[1] + 'bb', col[1] + '70', col[2] + '32', col[3] + '00']) +
      radial(
        id + 'shade',
        ['#ffffff35', '#ffffff00', '#15163200', '#060b2533', '#0709218a', '#050820cd'],
        'cx=".32" cy=".25" r=".79"',
      ) +
      radial(
        id + 'edge',
        ['#fffaff00', '#fffaff00', col[0] + '08', col[0] + '12', col[0] + '79'],
        'cx=".5" cy=".5" r=".5"',
      ) +
      gradient(id + 'rim', [col[0], col[1] + 'a6', col[1] + '45', col[0] + '89']) +
      clip;
    let surface = '',
      outer = '',
      front = '';
    const band = (y, height, c, opacity = 1, sag = 6, wobble = 0) =>
      fill(
        `M-43 ${y}q15 ${sag + wobble} 42 ${sag}t45 -${sag}v${height}q-25 ${sag + wobble} -44 ${sag}t-43 -${sag}Z`,
        c,
        `opacity="${opacity}"`,
      );
    const spot = (x, y, w, h, c) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>`;
    if (name === 'Neptune') {
      surface =
        band(-30, 6, '#a2ebff', 0.53) +
        band(-23, 1.4, '#d7f7ff', 0.75) +
        band(-18, 6, '#3577ef', 0.52) +
        band(-12, 3, '#7fcfff', 0.7) +
        band(-6, 5, '#1645c0', 0.75) +
        band(0, 2.3, '#5c9cff', 0.88) +
        band(8, 7, '#002889', 0.68) +
        band(19, 3, '#4599ff', 0.62) +
        band(25, 1.3, '#fffdf6', 0.45);
      surface +=
        spot(-11, 9, 9, 4, '#12308f') +
        line('M-21 9Q-12 3 2 8M-7 14Q-1 15 6 13M10-8Q19-8 29-12', '#d2fcff', 1.65) +
        line('M-28 -14Q-23 -11 -15 -11M7-4L17-5', '#f8ffff', 0.9);
    } else if (name === 'Jupiter' || saturn || uranus || name === 'Venus') {
      const j = name === 'Jupiter',
        venus = name === 'Venus';
      const tones = j
        ? ['#edb391', '#ffedcd', '#94452c', '#fed4a4', '#fcf2ca', '#ac563d', '#ffdfb3']
        : uranus
          ? ['#79e9e9', '#b2fff6', '#83daf3']
          : ['#fee1a4', col[3], col[0], col[2]];
      for (let k = 0; k < 23; k++)
        surface += band(
          -44 + k * 3.7,
          1.2 + Math.sin(1.5 * k) + (k % 4),
          tones[k % tones.length],
          j ? 0.76 : uranus ? 0.29 : 0.55,
          venus ? 10 : 5,
          venus ? Math.sin(k) * 5 : Math.sin(k) * 2,
        );
      if (j)
        surface +=
          band(4, 5.5, '#9b3721', 0.6) +
          spot(-9, 13, 11, 6, '#f8dfb4') +
          spot(-9, 13, 8.5, 4.6, '#cb522a') +
          spot(-10, 13, 5, 2.8, '#a23b21');
      if (saturn || uranus) {
        for (let k = 0; k < (saturn ? 9 : 3); k++) {
          const rx = 36 + k * (saturn ? 1.95 : 5),
            ry = rx * 0.29;
          const tone = saturn ? ['#ad7934', '#fcde99', '#fff4c2', '#dcb581'][k % 4] : '#cbfffb';
          if (k === 5) continue;
          outer += line(`M-${rx} 0A${rx} ${ry} 0 0 1 ${rx} 0`, tone, saturn ? 1.9 : 0.8, 0.78);
          front += line(`M-${rx} 0A${rx} ${ry} 0 0 0 ${rx} 0`, tone, saturn ? 1.75 : 1, k === 0 ? 0.42 : 0.9);
        }
      }
    } else if (isSun) {
      outer = repeat(36, (k) =>
        line(`M0 -35V-${k % 2 ? 39 : k % 4 ? 44 : 48}`, '#ffd05a', k % 2 ? 1 : 1.7, 0.95).replace(
          '<path ',
          `<path transform="rotate(${k * 10})" `,
        ),
      );
      surface =
        circle(0, 0, r, ref('sun')) +
        repeat(53, (k) =>
          circle(
            Math.sin(7 * k) * 29,
            Math.cos(2 * k) * 27,
            0.55 + (k % 3) * 0.35,
            k % 2 ? '#fff6c677' : '#ff932355',
          ),
        );
    } else if (name === 'Mars') {
      surface =
        fill(
          'M-43-7L-25-3L-13-7L-5-4L10-8L11-15L24-10L31-13L45-6V13L21 10L17 17L8 19L-2 7L-19 6L-28 1Z',
          '#a6311eac',
        ) +
        fill('M-21-32Q-11-23 15-30L26-38H-18Z', '#ffe3c7') +
        fill('M0 35L9 29L19 35L4 39Z', '#ffd7a3') +
        line('M-35-17L-19-13L-10-16L-2-14M-20 20L-10 16L3 21', '#fa934f', 3);
    } else if (name === 'Pluto') {
      surface =
        fill('M-38-2L-22-9L14-5L24-13L45-4L25 18L-7 26L-45 13Z', '#6e3830') +
        fill('M7 23C-22-8 -3-21 9-10C20-25 42-22 32-4C24 8 12 11 7 23Z', '#ffe0bb');
    } else {
      if (name === 'Moon')
        surface = fill(
          'M-33-19L-26-31L-15-22L-2-19L2-8L-6 0L-13-3L-17 12L-28 7L-29-5L-36-6ZM9 -25L21-24L27-13L18-7L7-11Z',
          '#84899ead',
        );
      for (let k = 0; k < 28; k++) {
        const x = 31 * Math.sin(k * 2.13),
          y = 30 * Math.sin(k * 4.37 + 3),
          v = k % 6 === 0 ? 5.8 : 1.1 + (k % 4) * 0.6;
        surface += circle(x, y + 0.8, v, col[0] + '90') + circle(x, y, v, col[4] + '74');
      }
      if (name === 'Moon') surface += star(5, 15, 8, '#fff9dc');
    }
    const lean = uranus ? 69 : saturn ? -20 : name === 'Venus' ? -35 : name === 'Neptune' ? -17 : 10;
    return `<svg class="planetPic" aria-hidden="true" viewBox="-56 -52 112 104" stroke-linecap="round"><defs>${defs}${isSun ? radial(id + 'sun', col, 'cx=".38" cy=".32" r=".7"') : ''}</defs>
 ${circle(0, 0, 52, ref('glow'))}
 <g transform="rotate(${lean})">${outer}${circle(0, 0, r, ref('paint'))}<g clip-path="${ref('clip')}">${surface}</g>
 <g transform="rotate(${-lean})">${isSun ? '' : circle(0, 0, r, ref('shade'))}
 ${circle(0, 0, r, ref('edge'), 'stroke="' + ref('rim') + '" stroke-width="1.5"')}</g>${front}</g>
 ${star(35, -33, 5)}${star(-41, 22, 3.4)}${circle(41, -22, 1, col[0])}${circle(-35, -32, 1.4, col[0])}
 </svg>`;
  }
  window.elementPanel = (z) => {
    const a = astro[z % 12];
    return `<div class="skyPair">${elementPic(a[0], tr(a[0], a[1]))}<i class="skySeam" aria-hidden="true"></i><span class="skyRuler">${tr(a[2], a[3])}${planetPic(a[2])}</span></div>`;
  };
})();
