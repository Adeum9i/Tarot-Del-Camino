'use strict';
// Tropical, geocentric ecliptic longitudes of date. No location is sent off device.
const skyChart = (() => {
  const longitude = (body, date) =>
    Astronomy.Ecliptic(Astronomy.GeoVector(body, date, true)).elon;
  const sign = lon => (Math.floor(lon / 30) + 3) % 12;
  const label = lon => {
    const i = sign(lon);
    return tr(signs[i], esSigns[i]) + ' ' + (Math.floor(lon % 30 * 10) / 10).toFixed(1) + '°';
  };
  let savedDob, sun;
  function natal(dob) {
    if (dob !== savedDob) {
      sun = longitude('Sun', new Date(dob + 'T12:00:00Z'));
      savedDob = dob;
    }
    return sun;
  }
  function calculate(day, dob) {
    const date = new Date(day + 'T12:00:00');
    const birth = natal(dob);
    const bodies = ['Moon','Mercury','Venus','Mars','Jupiter','Saturn','Sun'];
    const angles = [0,60,90,120,180];
    const positions = bodies.map((body,i) => {
      const lon = longitude(body,date);
      const delta = Math.abs(lon - birth);
      const distance = Math.min(delta,360-delta);
      const errors = angles.map(a => Math.abs(distance-a));
      const orb = Math.min(...errors);
      return {i, lon, distance, orb, aspect:errors.indexOf(orb)};
    });
    const moon = positions[0].lon;
    const phase = Astronomy.MoonPhase(date);
    const sector = Math.floor(((moon-birth+360)%360)/10);
    const closest = [...positions].sort((a,b)=>a.orb-b.orb)[0];
    const natalPositions = bodies.map(body => longitude(body, new Date(dob+'T12:00:00Z')));
    return { birth, natalPositions, positions, phase, closest, sector, theme:sector % 13 };
  }
  function describe(chart) {
    const {birth,positions,closest,phase} = chart;
    const names = tr(['Moon','Mercury','Venus','Mars','Jupiter','Saturn','Sun'],['Luna','Mercurio','Venus','Marte','Júpiter','Saturno','Sol']);
    const prompts = tr([
      'Notice which feeling comes up before you put it into words.',
      'Try putting the key point of a conversation into one sentence.',
      'Consider what makes an exchange feel mutual.',
      'Choose where to spend your energy before agreeing to another task.',
      'Look for a small way to broaden your experience.',
      'Set a realistic limit on one commitment.',
      'Give a personal priority a place in your schedule.'
    ],[
      'Observa qué emoción aparece antes de ponerla en palabras.',
      'Resume en una frase lo esencial de una conversación.',
      'Piensa en qué hace que un intercambio sea recíproco.',
      'Decide dónde invertir tu energía antes de aceptar otra tarea.',
      'Busca una forma sencilla de ampliar tu experiencia.',
      'Pon un límite realista a un compromiso.',
      'Reserva tiempo para una prioridad personal.'
    ]);
    const aspects = tr(['Conjunction','Sextile','Square','Trine','Opposition'],['Conjunción','Sextil','Cuadratura','Trígono','Oposición']);
    const phases = tr(['New Moon','Waxing crescent','First quarter','Waxing gibbous','Full Moon','Waning gibbous','Last quarter','Waning crescent'],['Luna nueva','Creciente','Cuarto creciente','Gibosa creciente','Luna llena','Gibosa menguante','Cuarto menguante','Menguante']);
    const focus = closest.orb <= 6 ? closest : positions[0];
    const aspect = focus.orb <= 6 ? aspects[focus.aspect] + ' · ' + tr('orb','orbe') + ' ' + focus.orb.toFixed(1) + '°' : tr('Moon distance from natal Sun','Distancia de la Luna al Sol natal') + ' ' + focus.distance.toFixed(1) + '°';
    return `<section class="panel" id="transits">
      <div class="eyebrow">${tr('Your natal Sun','Tu Sol natal')} · ${label(birth)}</div>
      <h3>${phases[Math.floor((phase+22.5)/45)%8]} · ${label(positions[0].lon)}</h3>
      <p>${names[focus.i]} · ${label(focus.lon)}<br>${aspect}</p>
      <p>${prompts[focus.i]}</p>
      <details><summary>${tr('Planet positions','Posiciones planetarias')}</summary>
      ${positions.map(p=>`<p>${names[p.i]} · ${label(p.lon)} · ${tr('Birth','Natal')} ${label(chart.natalPositions[p.i])}</p>`).join('')}</details>
      </section>`;
  }
  // The Moon moves roughly 12–15 degrees per day. Compare it with the
  // birth planet for each topic, preserving waxing vs waning direction.
  function topic(chart, index) {
    const body = [2,3,1,4][index];
    const planet = tr(['Venus','Mars','Mercury','Jupiter'],['Venus','Marte','Mercurio','Júpiter'])[index];
    const lon = chart.natalPositions[body];
    const angle = (chart.positions[0].lon - lon + 360) % 360;
    const arc = Math.min(angle,360-angle);
    const aspects = [0,60,90,120,180];
    const contact = aspects.findIndex(v => Math.abs(arc-v) <= 6);
    const phase = contact >= 0 ? contact : angle < 180 ? 5 : 6;
    const aspect = tr(['Conjunction','Sextile','Square','Trine','Opposition','Opening arc','Closing arc'],
      ['Conjunción','Sextil','Cuadratura','Trígono','Oposición','Arco creciente','Arco menguante'])[phase];
    const lines = [
      [
        ['Affection may feel easier to name today. Tell someone exactly what made you feel seen.','Hoy puede ser más fácil nombrar el cariño. Cuenta qué gesto te hizo sentir que te tenían en cuenta.'],
        ['A small invitation can open a conversation you have both been postponing.','Una invitación sencilla puede abrir una conversación que ambos habéis aplazado.'],
        ['A wish for closeness may clash with a need for space. Ask how much time each of you has.','El deseo de cercanía puede chocar con la necesidad de espacio. Pregunta cuánto tiempo tiene cada persona.'],
        ['A familiar ritual can restore warmth. Return to a place you both enjoy.','Un ritual compartido puede devolver la calidez. Volved a un lugar que os guste.'],
        ['Notice the gap between how you give affection and how someone asks to receive it.','Observa la diferencia entre cómo das afecto y cómo la otra persona desea recibirlo.'],
        ['A new preference is taking shape. Share it while there is still room to change the plan.','Surge una nueva preferencia. Compártela mientras haya margen para cambiar el plan.'],
        ['Think back to a recent exchange. Which part felt generous and which part felt expected?','Recuerda una conversación reciente. ¿Qué gesto fue generoso y cuál parecía una obligación?']
      ],[
        ['Channel a burst of initiative into the first draft of a stalled project.','Canaliza el impulso inicial hacia el primer borrador de un proyecto detenido.'],
        ['A colleague may have the missing piece. Ask a focused question before working around the problem.','Alguien del equipo puede tener la pieza que falta. Haz una pregunta concreta antes de improvisar.'],
        ['Urgency can make feedback feel personal. Pause before defending a decision.','La prisa puede hacer que una crítica parezca personal. Haz una pausa antes de defender tu decisión.'],
        ['Use a stretch of momentum to tackle the part that needs your full attention.','Aprovecha el impulso para abordar la parte que necesita toda tu atención.'],
        ['Two priorities may pull in opposite directions. Agree on which deadline takes precedence.','Dos prioridades pueden tirar en sentidos opuestos. Aclara qué fecha tiene preferencia.'],
        ['There is room to experiment. Try a small version before promising a finished result.','Hay margen para experimentar. Prueba una versión pequeña antes de prometer el resultado final.'],
        ['A task may have served its purpose. Decide what can be handed over or closed.','Una tarea quizá ya cumplió su propósito. Decide qué puedes delegar o cerrar.']
      ],[
        ['Bring one number into focus. Check the actual cost of a recurring commitment.','Céntrate en una cifra. Comprueba el coste real de un compromiso periódico.'],
        ['A simple comparison can clarify the difference between two offers.','Una comparación sencilla puede aclarar la diferencia entre dos ofertas.'],
        ['A strong feeling about a purchase deserves a second look at the terms.','Si una compra te emociona mucho, vuelve a revisar las condiciones.'],
        ['Make a useful calculation easier to repeat by recording the steps.','Anota los pasos de un cálculo útil para poder repetirlo con facilidad.'],
        ['A shared expense can reveal different assumptions. Clarify who expects to cover what.','Un gasto compartido puede revelar expectativas distintas. Aclara quién paga cada parte.'],
        ['Give a new savings goal a concrete name and a realistic first step.','Pon nombre a una nueva meta de ahorro y define un primer paso realista.'],
        ['Look at a past purchase and compare what it promised with how often you use it.','Compara lo que prometía una compra pasada con la frecuencia con que la utilizas.']
      ],[
        ['A larger question may be surfacing. Write it down before reaching for an answer.','Puede surgir una pregunta profunda. Escríbela antes de buscar una respuesta.'],
        ['A different perspective could enrich a practice you already enjoy.','Una perspectiva distinta puede enriquecer una práctica que ya disfrutas.'],
        ['Notice where a belief asks more of you than your energy allows.','Observa dónde una creencia te exige más de lo que permite tu energía.'],
        ['Revisit a lesson you learned through experience. How could you pass it on?','Recuerda algo que aprendiste con la experiencia. ¿Cómo podrías transmitirlo?'],
        ['Leave room for doubt alongside conviction. What would change your mind?','Deja espacio para la duda junto a la convicción. ¿Qué te haría cambiar de opinión?'],
        ['Follow one thread of curiosity into a book, a walk or a conversation.','Sigue el hilo de tu curiosidad en un libro, un paseo o una conversación.'],
        ['A lesson may need time to settle. Notice which insight still feels true in silence.','Una lección puede necesitar reposo. Observa qué idea sigue pareciendo cierta en silencio.']
      ]
    ];
    return `<span>${tr('Moon','Luna')} · ${tr('natal '+planet, planet+' natal')} · ${aspect} · ${arc.toFixed(1)}°</span><span>${tr(...lines[index][phase])}</span>`;
  }
  return {topic, calculate, describe, birthSign:dob=>sign(natal(dob))};
})();
