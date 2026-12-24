'use strict';
// Draw each fish along the same circular spine. The swim wave travels from
// the shoulders out through the silk fins, growing toward the tips.
function piscesSky(moving) {
  const prefix = 'pool' + ++artSerial;
  const paint = (key) => 'url(#' + prefix + key + ')';
  const fixed = (n) => Number(n.toFixed(1));
  function fish(key, light, pearl, mid, deep) {
    const id = prefix + key;
    const fill = (part) => paint(key + part);
    const turn = Math.PI * 2;
    function point(s, w, phase = 0) {
      const a = -0.54 - s / 79;
      const r = 79 + w + Math.sin(phase - s / 24) * Math.max(0, s - 48) * 0.117;
      return [fixed(r * Math.cos(a)), fixed(r * Math.sin(a))].join(' ');
    }
    // All frames of a fin have corresponding Bezier control points.
    function path(curve, attrs, undulate = false) {
      const shape = (phase) =>
        curve.map((c) => (typeof c === 'string' ? c : point(c[0], c[1], phase))).join(' ');
      const wave =
        moving && undulate
          ? `<animate attributeName="d" values="${Array.from({ length: 13 }, (_, i) => shape((i * turn) / 12)).join(';')}" dur="${key === 'dawn' ? 3.7 : 4.2}s" repeatCount="indefinite"/>`
          : '';
      return `<path d="${shape(0)}" ${attrs}>${wave}</path>`;
    }
    function plume(a, b, c, d, e, f) {
      const lerp = (x, y, t) => x.map((n, i) => n + (y[i] - n) * t);
      return (
        path(
          ['M', a, 'C', b, c, d, 'Q', e, f, 'Z'],
          `fill="${fill('veil')}" stroke="${pearl}" stroke-width=".85"`,
          true,
        ) +
        Array.from({ length: 6 }, (_, i) => {
          const t = (i + 1) / 7;
          return path(
            ['M', lerp(a, f, t), 'C', lerp(b, f, t), lerp(c, e, t), lerp(d, e, t * 0.38)],
            `stroke="${i % 2 ? light : pearl}" stroke-width="${i % 2 ? 0.5 : 1}" opacity=".75" fill="none"`,
            true,
          );
        }).join('')
      );
    }
    let scales = '';
    for (let s = 26; s < 72; s += 6) {
      for (let j = -2; j <= 2; j++) {
        const h = j * 5 + (s % 12 < 6 ? 2.5 : 0);
        if (Math.abs(h) > 13 - (s - 26) * 0.22) continue;
        scales += path(
          ['M', [s, h - 3], 'Q', [s + 7, h], [s, h + 3]],
          `stroke="${pearl}" opacity=".66" stroke-width=".85" fill="none"`,
        );
      }
    }
    const eye = (side) => `<g transform="translate(${point(11, side * 9.3)})">
      <circle r="3" fill="#ffe79c"/><circle r="2.2" fill="#0c1833"/><circle r=".9" cx=".65" cy="-.7" fill="white"/></g>`;
    const body = [
      'M',
      [0, 0],
      'C',
      [0, -10],
      [14, -16],
      [30, -16],
      'S',
      [67, -4],
      [80, -4],
      'Q',
      [85, 0],
      [80, 4],
      'C',
      [61, 5],
      [52, 16],
      [30, 16],
      'S',
      [0, 10],
      [0, 0],
      'Z',
    ];
    return `<defs>
      <linearGradient id="${id}body" x1="1" x2=".02" y1=".75" y2="0">
        <stop stop-color="${light}"/><stop offset=".22" stop-color="${pearl}"/><stop offset=".65" stop-color="${mid}"/><stop offset="1" stop-color="${deep}"/></linearGradient>
      <linearGradient id="${id}veil" x1=".85" x2=".1" y1="0" y2="1">
        <stop stop-color="${mid}" stop-opacity=".92"/><stop offset=".44" stop-color="${deep}" stop-opacity=".52"/>
        <stop offset=".86" stop-color="${light}" stop-opacity=".22"/><stop offset="1" stop-color="${pearl}" stop-opacity=".06"/></linearGradient>
     </defs>
     <g stroke-linecap="round">
     ${plume([75, 0], [110, 39], [145, -1], [183, 31], [132, -6], [79, -4])}
     ${plume([74, -1], [104, -34], [134, -12], [166, -33], [133, 1], [76, 4])}
     ${plume([72, -2], [112, 12], [118, -16], [154, -8], [129, 9], [79, 3])}
     ${plume([20, 12], [34, 45], [60, 23], [84, 32], [60, 13], [32, 10])}
     ${plume([19, -11], [36, -46], [58, -31], [76, -37], [56, -12], [31, -10])}
     ${path(body, `fill="${fill('body')}" stroke="${light}" stroke-width="1.25"`)}
     ${scales}
     ${path(['M', [19, -14], 'Q', [29, 0], [19, 14]], `fill="none" stroke="${deep}" stroke-width="1.2" opacity=".8"`)}
     ${path(['M', [19, 0], 'C', [45, 7], [59, -4], [89, 0], 'Q', [64, -9], [27, -4], 'Z'], `fill="${fill('veil')}" stroke="${light}" stroke-width=".95"`, true)}
     ${[1, -1].map((side) => path(['M', [2, side * 6], 'Q', [-3, side * 10], [-8, side * 7]], `fill="none" stroke="${light}" stroke-width=".9"`)).join('')}
     ${eye(-1)}${eye(1)}
     ${Array.from({ length: 29 }, (_, i) => `<circle transform="translate(${point(18 + ((i * 47) % 152), ((i * 29) % 39) - 19)})" r="${0.35 + (i % 5) * 0.22}" fill="${light}" opacity=".88"/>`).join('')}
     </g>`;
  }
  const stars = Array.from({ length: 92 }, (_, i) => {
    const x = (i * 151 + 13) % 244,
      y = (i * i * 17 + 41 * i + 21) % 243;
    return i % 10 === 0
      ? `<path transform="translate(${x - 122} ${y - 122}) scale(${0.54 + (i % 3) * 0.15})" d="M0-6Q.7 0 5 0Q0 .7 0 6Q-.7 0-5 0Q0-.7 0-6" fill="#ffe7b3"/>`
      : `<circle cx="${x - 122}" cy="${y - 122}" r="${0.33 + (i % 5) * 0.2}" fill="#ecfcff" opacity="${0.3 + (i % 6) / 10}"/>`;
  }).join('');
  return `<svg class="twinFish" viewBox="-126 -126 252 252" aria-hidden="true">
   <defs><radialGradient id="${prefix}light"><stop stop-color="#ffda87" stop-opacity=".46"/><stop offset=".44" stop-color="#d286fe" stop-opacity=".15"/><stop offset="1" stop-color="#3792f1" stop-opacity="0"/></radialGradient></defs>
   <circle r="115" fill="${paint('light')}"/>
   <g stroke="#ffe5a6" fill="none">
    <circle r="116" opacity=".35" stroke-dasharray="1 6"/><circle r="108" opacity=".22"/>
    <circle r="50" opacity=".47"/><circle r="43" stroke-dasharray="1 4" opacity=".7"/>
    <ellipse rx="122" ry="42" opacity=".26" transform="rotate(-36)"/>
    <g stroke="#ffedc3" transform="scale(1.18)">${signMark(2)}</g>
   </g>
   <g class="fishLights">${stars}${moving ? '<animate attributeName="opacity" values=".92;.4;.92" dur="3.8s" repeatCount="indefinite"/>' : ''}</g>
   <g class="school">
     ${moving ? '<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="24s" repeatCount="indefinite"/>' : ''}
     <g class="blueKoi">${fish('tide', '#ebfffb', '#a9fff9', '#3db5e3', '#604bd2')}</g>
     <g transform="rotate(180)" class="roseKoi">${fish('dawn', '#fff6d9', '#ffdebb', '#ff97ad', '#b665dc')}</g>
   </g>
  </svg>`;
}
