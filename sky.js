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
  function birthInstant(dob) {
    const p = typeof profile !== 'undefined' && profile?.dob === dob ? profile : null;
    if (p && /^([01]\d|2[0-3]):[0-5]\d$/.test(p.birthTime) &&
        Number.isInteger(p.utcMinutes) && p.utcMinutes >= -720 && p.utcMinutes <= 840) {
      return new Date(Date.parse(dob+'T'+p.birthTime+':00Z') - p.utcMinutes*60000);
    }
    return new Date(dob+'T12:00:00Z');
  }
  function natal(dob) {
    const instant = birthInstant(dob);
    if (instant.getTime() !== savedDob) {
      sun = longitude('Sun', instant);
      savedDob = instant.getTime();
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
    const natalPositions = bodies.map(body => longitude(body, birthInstant(dob)));
    return { birth, natalPositions, positions, phase, closest, sector, theme:sector % 13 };
  }
  function describe(chart) {
    const {positions,closest} = chart;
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
    const focus = closest.orb <= 6 ? closest : positions[0];
    return `<p>${prompts[focus.i]}</p>`;
  }
  // The Moon moves roughly 12–15 degrees per day. Compare it with the
  // birth planet for each topic, preserving waxing vs waning direction.
  function topic(chart, index) {
    const body = [2,3,1,4][index];
    const lon = chart.natalPositions[body];
    const angle = (chart.positions[0].lon - lon + 360) % 360;
    const arc = Math.min(angle,360-angle);
    const aspects = [0,60,90,120,180];
    const contact = aspects.findIndex(v => Math.abs(arc-v) <= 6);
    const phase = contact >= 0 ? contact : angle < 180 ? 5 : 6;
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
    return `<span>${tr(...lines[index][phase])}</span>`;
  }
  function natalChart(p) {
    const date=birthInstant(p.dob), A=Astronomy;
    const positions=['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto'].map(body=>longitude(body,date));
    const exact=/^([01]\d|2[0-3]):[0-5]\d$/.test(p.birthTime)&&Number.isInteger(p.utcMinutes);
    const result={positions,exact};
    if(!exact || !Number.isFinite(p.latitude)||!Number.isFinite(p.longitude)||Math.abs(p.latitude)>=90||Math.abs(p.longitude)>180)return result;
    const observer=new A.Observer(p.latitude,p.longitude,0);
    const rot=A.CombineRotation(A.Rotation_ECT_EQD(date),A.Rotation_EQD_HOR(date,observer));
    // Intersect the ecliptic with the horizon and meridian. HOR axes point north, west and up.
    const [x,y]=rot.rot;
    function crossing(axis,side,positive){
      const angle=Math.atan2(-x[axis],y[axis]);
      const value=x[side]*Math.cos(angle)+y[side]*Math.sin(angle);
      if(Math.abs(value)<1e-9)return null;
      return (angle*180/Math.PI+((value>0)===positive?360:540))%360;
    }
    result.asc=crossing(2,1,false);
    result.mc=crossing(1,2,true);
    return result;
  }
  return {natalChart,label,topic, calculate, describe, birthSign:dob=>sign(natal(dob))};
})();
