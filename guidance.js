'use strict';
const caminoGuide = (() => {
  // A Life Path reading uses the same life() result as Home and Profile.
  const pathThemes = {
    1: [
      'Independence',
      'Independencia',
      'One is about taking the lead. What would you start if you trusted your own judgment?',
      'El uno habla de tomar la iniciativa. ¿Qué empezarías si confiaras en tu criterio?',
    ],
    2: [
      'Partnership',
      'Cooperación',
      'Two is about listening and working together. Where could you make space for both your needs and someone else’s?',
      'El dos invita a escuchar y colaborar. ¿Dónde puedes dar espacio a tus necesidades y a las de otra persona?',
    ],
    3: [
      'Creative expression',
      'Expresión creativa',
      'Three is about expressing yourself. What feeling could you put into words, a drawing or a song today?',
      'El tres habla de expresarte. ¿Qué sentimiento podrías convertir en palabras, un dibujo o una canción?',
    ],
    4: [
      'Stability',
      'Estabilidad',
      'Four is about building a steady foundation. What small routine would make tomorrow easier?',
      'El cuatro habla de crear una base sólida. ¿Qué pequeña rutina te facilitaría el día de mañana?',
    ],
    5: [
      'Freedom',
      'Libertad',
      'Five is about learning through new experiences. What would you like to try just once?',
      'El cinco invita a aprender con experiencias nuevas. ¿Qué te gustaría probar al menos una vez?',
    ],
    6: [
      'Care',
      'Cuidado',
      'Six is about caring for others. How could you offer yourself the same kindness today?',
      'El seis habla de cuidar a los demás. ¿Cómo podrías darte hoy el mismo cariño?',
    ],
    7: [
      'Curiosity',
      'Curiosidad',
      'Seven is about looking beneath the surface. What question keeps coming back when you have a moment to yourself?',
      'El siete invita a mirar más allá de lo evidente. ¿Qué pregunta vuelve a ti cuando tienes un momento a solas?',
    ],
    8: [
      'Ambition',
      'Ambición',
      'Eight is about how you use your influence and resources. What would success mean to you on your own terms?',
      'El ocho habla del uso de tu influencia y tus recursos. ¿Qué significa para ti el éxito según tus propios valores?',
    ],
    9: [
      'Compassion',
      'Compasión',
      'Nine is about compassion and letting go. What could you release to make room for something you care about?',
      'El nueve habla de la compasión y de soltar. ¿Qué podrías dejar atrás para dar espacio a algo que te importa?',
    ],
    11: [
      'Intuition',
      'Intuición',
      'Eleven is about noticing quiet signals. What has your intuition been asking you to pay attention to?',
      'El once invita a percibir señales sutiles. ¿A qué te pide tu intuición que prestes atención?',
    ],
    22: [
      'Building a vision',
      'Dar forma a una visión',
      'Twenty-two is about turning big ideas into something useful. What is one step you could take this week?',
      'El veintidós habla de hacer realidad las grandes ideas. ¿Qué paso podrías dar esta semana?',
    ],
    33: [
      'Guiding others',
      'Guiar a los demás',
      'Thirty-three is about teaching through kindness. What have you learned that could help someone feel less alone?',
      'El treinta y tres habla de enseñar con cariño. ¿Qué aprendiste que podría ayudar a alguien a sentirse menos solo?',
    ],
  };
  function pathInfoButton(inProfile = false) {
    const name = tr('Life Path', 'Camino de vida'),
      n = life();
    const help = tr('What does my Life Path mean?', '¿Qué significa mi camino de vida?');
    const hint =
      '<svg aria-hidden="true" width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="10" cy="10" r="8.25"/><path d="M10 9v5M10 5.9v1"/></svg>';
    return `<button type="button" class="pathHelp ${inProfile ? 'factHelp' : 'valleyHelp'}" aria-haspopup="dialog" aria-label="${name} ${n}. ${help}" onclick="caminoGuide.openPathInfo(this)">${inProfile ? '<small>' + name + '</small><strong>' + n + ' ' + hint + '</strong>' : name + ' ' + n + ' ' + hint}</button>`;
  }
  function openPathInfo(opener) {
    if (document.querySelector('dialog.pathSheet')) return;
    const n = life(),
      info = pathThemes[n];
    if (!info) return;
    const sheet = document.createElement('dialog');
    sheet.className = 'pathSheet';
    sheet.setAttribute('aria-labelledby', 'pathTitle');
    sheet.setAttribute('aria-describedby', 'pathDefinition');
    sheet.lang = tr('en', 'es');
    const close = tr('Close', 'Cerrar');
    const example = birthDigitSum();
    const steps =
      example === n ? String(n) : example + ' → ' + String(example).split('').join(' + ') + ' = ' + n;
    const rays = Array.from(
      { length: 40 },
      (_, idx) =>
        `<path d="M50 5v${idx % 5 === 0 ? 7 : idx % 2 ? 2 : 3.7}" transform="rotate(${idx * 9} 50 50)" stroke="currentColor" stroke-width=".8"/>`,
    ).join('');
    sheet.innerHTML = `<div class="pathInside">
 <button class="pathX" type="button" aria-label="${close}" autofocus><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 5L19 19M5 19L19 5"/></svg></button>
 <div aria-hidden="true" class="pathNumber"><svg viewBox="0 0 100 100" stroke="currentColor" fill="none" stroke-width=".65">${rays}<circle cx="50" cy="50" r="34"/><circle cx="50" cy="50" r="47" stroke-dasharray="1 5"/><ellipse cx="50" cy="50" rx="52" ry="23" transform="rotate(-38 50 50)" opacity=".55"/><path fill="#ffedab" d="M83 11Q84 19 89 19Q84 19 83 27Q82 19 77 19Q82 19 83 11Z"/></svg><span>${n}</span></div>
 <h2 id="pathTitle">${tr('Your Life Path', 'Tu camino de vida')} ${n}</h2>
 <p id="pathDefinition">${tr('In numerology, a Life Path is a number based on your birth date. People use it to reflect on their strengths and the lessons they keep coming back to.', 'En numerología, el camino de vida es un número que se calcula con tu fecha de nacimiento. Sirve para reflexionar sobre tus fortalezas y las lecciones que se repiten en tu vida.')}</p>
 <div class="pathMeaning"><strong>${tr(info[0], info[1])}</strong><p>${tr(info[2], info[3])}</p></div>
 <details><summary>${tr('How did I get ', '¿Cómo se calcula el ')}${n}?</summary>
 <p>${tr('Add the digits in your birth date. Keep adding the digits of each total until you reach a single digit or one of the master numbers, 11, 22 or 33.', 'Suma los dígitos de tu fecha de nacimiento. Repite con cada resultado hasta llegar a un solo dígito o a uno de los números maestros, 11, 22 o 33.')}</p>
 <p class="pathSum">${tr('Your total', 'Tu suma')} &nbsp; ${steps}</p></details>
 <button type="button" class="pathDone">${tr('Got it', 'Entendido')}</button></div>`;
    document.body.append(sheet);
    sheet.addEventListener(
      'close',
      () => {
        sheet.remove();
        if (opener?.isConnected) opener.focus({ preventScroll: true });
      },
      { once: true },
    );
    sheet.addEventListener('click', (e) => {
      if (e.target === sheet || e.target.closest('.pathX,.pathDone')) sheet.close();
    });
    sheet.querySelector('details').addEventListener('toggle', (e) => {
      if (e.currentTarget.open) sheet.querySelector('.pathDone').scrollIntoView({ block: 'nearest' });
    });
    sheet.showModal();
  }

  // Four original crystal charms for the daily horoscope.
  const palettes = [
    ['#ffb8cd', '#f466a4', '#822753', '#391b3d', '#ff92bd'],
    ['#ffdda0', '#ffbc53', '#7e4623', '#332235', '#ffc673'],
    ['#98ffe2', '#36d9b4', '#116865', '#103241', '#66e3c1'],
    ['#e3ccff', '#ba8bff', '#553798', '#282552', '#c2a5ff'],
  ];
  const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const path = (d, f = 'none', s = 'none', w = 1, a = '') =>
    `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" ${a}/>`;
  const ln = (d, c = '#ffe7ac', w = 1, a = '') => path(d, 'none', c, w, a);
  const dot = (x, y, r, f, a = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${a}/>`;
  const ell = (x, y, w, h, f, c = 'none', t = 0.75, a = '') =>
    `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${f}" stroke="${c}" stroke-width="${t}" ${a}/>`;
  const group = (body, c = '', tr = '', a = '') =>
    `<g class="${c}" ${tr ? 'transform="' + tr + '"' : ''} ${a}>${body}</g>`;
  const svg = (body, box = '0 0 100 100', cls = '') =>
    `<svg class="${cls}" aria-hidden="true" viewBox="${box}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  const gradient = (id, colors, opts = 'x1="0" y1="0" x2="0.25" y2="1"', radial = false) => {
    const tag = radial ? 'radialGradient' : 'linearGradient';
    return `<${tag} id="charm-${id}" ${opts}>${colors.map((color, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${color.slice(0, 7)}" stop-opacity="${color.length === 9 ? parseInt(color.slice(7), 16) / 255 : 1}"/>`).join('')}</${tag}>`;
  };
  const sh = (s) => 'url(#charm-' + s + ')',
    metal = sh('metal'),
    warm = sh('warm');
  const star = (x, y, r, f = '#fff3cc', a = 0) =>
    group(
      path('M0-10Q.9-1 7.4 0Q.9 1 0 10Q-.9 1-7.4 0Q-.9-1 0-10Z', f),
      '',
      `translate(${x} ${y}) rotate(${a}) scale(${r / 10})`,
    );
  function glint(x, y, r, k = 0, color = '#fff6c9') {
    return group(
      dot(x, y, r * 1.55, sh('glow')) + star(x, y, r, color),
      'glint',
      '',
      `style="--delay:${-k * 0.843}s;--period:${2.3 + (k % 4) * 0.48}s"`,
    );
  }
  const defs = svg(
    `<defs>
 ${gradient('metal', ['#fffaca', '#ebb252', '#fffad2', '#f5c06a', '#ac5f25', '#ffe38e'])}
 ${gradient('warm', ['#fffde5', '#ffedac', '#ffc466', '#f5af4c'])}
 ${gradient('glow', ['#ffdb85bb', '#ffd47836', '#ffda6d00'], '', true)}
 ${gradient('blue', ['#c1fcff', '#42d5eb', '#4878cd', '#47408a', '#092b59', '#38cde3'], 'cx=".22" cy=".38" r=".8"', true)}
 ${gradient('rose', ['#ffb9e8', '#fc72a2', '#cd2263', '#7c194a', '#f979b1'], 'cx=".4" cy=".35" r=".7"', true)}
 ${gradient('jade', ['#c9fff0', '#7bfad1', '#15987a', '#0d3f4c', '#64dfb8'], 'cx=".35" cy=".29" r=".78"', true)}
 ${gradient('opal', ['#fffaff', '#eab5ff', '#969df7', '#6b44c3', '#f1affc'], 'x1="0" y1="0" x2=".7" y2="1"')}
 </defs>`,
    '0 0 100 100',
    'charmDefs',
  );
  const crescent = 'M58 11A40 40 0 1 0 88 63A35 35 0 0 1 58 11Z';
  function point(x, y, r, ang) {
    const t = (ang * Math.PI) / 180;
    return [(x + r * Math.cos(t)).toFixed(2), (y + r * Math.sin(t)).toFixed(2)];
  }
  const rays = (x, y, n, r1, r2, col, w = 1) =>
    repeat(n, (i) => ln('M' + point(x, y, r1, (360 * i) / n) + 'L' + point(x, y, r2, (360 * i) / n), col, w));
  function roseHeart() {
    const outline = 'M50 26L62 16L75 17L86 27L89 40L83 53L50 85L17 53L11 40L14 27L25 17L38 16Z';
    const facets = [
      ['M50 26L62 16L67 30Z', '#ffd1d8'],
      ['M62 16L75 17L67 30Z', '#ff779d'],
      ['M75 17L86 27L67 30Z', '#fe4c84'],
      ['M67 30L86 27L78 40Z', '#ffa0bf'],
      ['M86 27L89 40H78Z', '#ffe7e2'],
      ['M89 40L83 53L78 40Z', '#fa427d'],
      ['M78 40L83 53L64 58Z', '#ce064e'],
      ['M83 53L50 85L64 58Z', '#f83782'],
      ['M50 85L50 49L64 58Z', '#8f104a'],
      ['M78 40L64 58L50 49Z', '#ff71a6'],
      ['M67 30L78 40L50 49Z', '#ea1156'],
      ['M50 26L67 30L50 49Z', '#ff99c5'],
    ];
    const side = facets.map(([d, f]) => path(d, f, '#ffccce4a', 0.6)).join('');
    return (
      path(outline, sh('rose'), metal, 4.2) +
      side +
      group(side, '', 'translate(100) scale(-1 1)') +
      path('M14 27L38 16L33 30L50 26L22 40L17 53L11 40Z', '#fff2df73') +
      path('M50 26L67 30L78 40L64 58H36L22 40L33 30Z', '#f3458266', '#ffe3d099', 0.95) +
      ln('M17 27L25 19L37 18M14 32L13 39M53 80L68 66', '#fffae5', 1.85) +
      group(glint(25, 19, 12, 1) + glint(73, 61, 7, 3), 'shine')
    );
  }
  function compass() {
    return (
      dot(50, 50, 38, metal) +
      dot(50, 50, 34, '#532436') +
      dot(50, 50, 32, sh('blue')) +
      rays(50, 50, 48, 28, 31, '#e2fff1', 0.57) +
      rays(50, 50, 8, 25, 32, '#ffebae', 1.4) +
      ell(50, 50, 20, 20, 'none', '#fff2b4ac', 0.8) +
      repeat(8, (i) =>
        group(
          path('M50 17L56 44L50 50L44 44Z', i % 2 ? '#ffc675' : '#fffadf', '#954b1f', 0.45) +
            path('M50 17L56 44L50 50Z', '#c3742f'),
          '',
          `rotate(${45 * i} 50 50) scale(1)`,
        ),
      ) +
      group(
        path('M50 4L60 49L50 96L40 50Z', '#ffbc65', '#fff2b1', 1.15) +
          path('M50 4L50 50L40 50Z', '#fffbd8') +
          path('M50 50H60L50 96Z', '#ae4c1c') +
          path('M50 50H40L50 96Z', '#f3ddb1'),
        'needle',
      ) +
      dot(50, 50, 7.8, metal) +
      dot(50, 50, 5, sh('blue')) +
      glint(20, 26, 9, 3) +
      glint(53, 47, 4, 2)
    );
  }
  function coins() {
    const back = group(
      dot(62, 37, 30, metal) +
        dot(62, 37, 26, '#a86c29') +
        dot(62, 37, 24, warm) +
        rays(62, 37, 32, 24, 28, '#fff7ca', 0.95) +
        star(62, 37, 18, '#a3582e'),
      'coinBehind',
    );
    return (
      back +
      dot(39, 58, 34, '#804729') +
      dot(39, 55, 34, metal) +
      dot(39, 55, 30, '#a06326') +
      dot(39, 55, 28, sh('jade')) +
      rays(39, 55, 44, 25.5, 28, '#fff7b5', 1) +
      ell(39, 55, 22, 22, 'none', '#ffe187', 0.95) +
      path('M39 33L44 48L59 48L47 58L52 73L39 64L26 73L31 58L18 48H34Z', metal, '#fff6ba', 0.6) +
      path(
        'M39 33L39 55L34 48M59 48L39 55L44 48M52 73L39 55L47 58M26 73L39 55L39 64M18 48L39 55L31 58',
        '#fff7cd',
      ) +
      dot(39, 55, 4, sh('jade')) +
      glint(13, 34, 9, 3) +
      glint(84, 18, 8, 1)
    );
  }
  function moonstone() {
    return (
      path(crescent, sh('opal'), metal, 2.8) +
      path(
        'M58 11L32 40L23 23L15 49L28 57L18 68L43 76L50 89L58 73L77 80L68 69L88 63L58 65L45 46L32 40Z',
        '#9659c780',
        '#fff5faaf',
        0.7,
      ) +
      path('M58 11L32 40L42 37L43 23Z', '#fdefff') +
      path('M32 40L28 57L43 76L45 46L58 73L68 69L58 65L43 76L28 57L15 49Z', '#ddd8ffb5', '#fff9e0ad', 0.8) +
      ln('M46 16Q18 22 17 49M51 85Q72 83 83 67', '#fff6cf', 1.6) +
      star(67, 36, 17, metal) +
      star(67, 36, 9, '#fff9e7') +
      glint(81, 17, 8, 0) +
      glint(27, 70, 10, 1) +
      star(87, 46, 4)
    );
  }
  function jewel(i) {
    const c = palettes[i],
      obj = [roseHeart, compass, coins, moonstone][i]();
    const back =
      ell(60, 60, 51, 51, 'none', c[0] + '4a', 0.8) +
      ell(60, 60, 57, 57, 'none', c[0] + '99', 0.95, 'stroke-dasharray="1 8"') +
      ell(60, 60, 64, 28, 'none', c[0] + '99', 0.9, 'transform="rotate(-33 60 60)"');
    const spin = group(
      dot(60, 9, 1.8, '#ffe9ab') + dot(60, 111, 1.4, '#fffcef') + star(9, 60, 5, c[0]),
      'orbit',
    );
    return svg(
      back +
        spin +
        group(group(obj, 'emblem jewel' + i), '', 'translate(10 10)') +
        glint(108, 46, 7, i + 1) +
        glint(22, 95, 5, i + 2),
      '-3 -3 126 126',
      'jewelPic',
    );
  }

  // Use the existing date and sign so the reading stays the same offline.
  function horoscopeTiles(chart, z, number, color, intention) {
    const rows = scopes
      .map(([label, labelEs, , options], i) => {
        const t = options[(chart.sector + z + i) % options.length];
        const [light, , edge, ink] = palettes[i];
        return `<button type="button" class="charmTile" style="--tone:${light};--edge:${edge};--base:${ink};--shift:${-i * 1.7}s" onclick="caminoGuide.bloom(this)">
    ${jewel(i)}
    <span class="charmText"><strong>${tr(label, labelEs)}</strong>${skyChart.topic(chart,i)}<span>${tr(...t)}</span></span>
   </button>`;
      })
      .join('');
    const luck = [
      [tr('Lucky number', 'Número simbólico'), number],
      [
        tr('Lucky color', 'Color simbólico'),
        `<i class="charmPearl" aria-hidden="true" style="--pearl:${color[2]}"></i><span>${tr(color[0], color[1])}</span>`,
      ],
      [tr('Intention', 'Intención'), intention],
    ]
      .map(
        ([label, value]) =>
          `<button type="button" class="luckyCharm" onclick="caminoGuide.bloom(this)"><small>${label}</small><strong>${value}</strong></button>`,
      )
      .join('');
    return `<div class="astro-sections">${defs}${rows}</div><div class="lucky charmLuck">${luck}</div>`;
  }
  function bloom(tile) {
    // A fresh node restarts the glow even on a quick second tap.
    tile.querySelector('.charmBloom')?.remove();
    const light = document.createElement('span');
    light.className = 'charmBloom';
    light.setAttribute('aria-hidden', 'true');
    if (document.body.dataset.motion !== 'off' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      light.innerHTML = repeat(
        9,
        (i) => `<i style="--angle:${40 * i}deg;--distance:${31 + (i % 3) * 7}px"></i>`,
      );
    }
    tile.append(light);
    setTimeout(() => light.remove(), 870);
  }
  return { pathInfoButton, openPathInfo, horoscopeTiles, bloom };
})();
