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
  // Whole-sign solar houses, not natal ascendant houses. Local noon keeps a day stable.
  const pairs = lines => lines.trim().split('\n').map(line=>line.split('|'));
  const areas = pairs(`
identity|identidad|Try introducing yourself without mentioning work. Which part of that introduction deserves more time today?|Preséntate sin mencionar tu trabajo. ¿Qué parte de esa presentación merece más tiempo hoy?
resources|recursos|Look at a purchase or commitment you make out of habit. Would you still choose it if you were starting today?|Revisa una compra o un compromiso habitual. ¿Lo elegirías si empezaras hoy?
communication|comunicación|Reread the last message you hesitated to send. Try stating the request in the first line and see what you can leave out.|Relee ese mensaje que dudaste en enviar. Pon tu petición en la primera línea y fíjate en lo que puedes omitir.
home|hogar|Think about the first ten minutes after you get home. Change one thing that would make it easier to settle in.|Piensa en los primeros diez minutos al llegar a casa. Cambia algo que te ayude a relajarte.
creativity|creatividad|Give an unfinished idea fifteen minutes without deciding whether to share it. Notice what you enjoy when nobody is watching.|Dedica quince minutos a una idea sin decidir si vas a compartirla. Observa qué disfrutas cuando nadie te mira.
daily routines|hábitos|Notice the task you keep putting off. Set out the tools for it now and see whether starting feels easier later.|Observa qué tarea sigues aplazando. Prepara lo necesario ahora y comprueba si luego te cuesta menos empezar.
partnerships|relaciones|Think of a plan that involves someone else. Ask what would make it work for them, then say what you need too.|Piensa en un plan en común. Pregunta qué necesita la otra persona para que funcione y expresa tus necesidades.
shared commitments|compromisos compartidos|Choose one shared responsibility. Compare what each person agreed to with what each actually does before suggesting a change.|Elige una responsabilidad compartida. Compara lo acordado con lo que hace cada persona antes de proponer un cambio.
learning|aprendizaje|Look for a thoughtful person who disagrees with you. What question would help you understand how they got there?|Piensa en alguien que opina distinto. ¿Qué pregunta te ayudaría a entender cómo llegó a esa conclusión?
public life|vida pública|Which part of your work would you like people to understand better? Share a small example of the process behind it.|¿Qué parte de tu trabajo quieres que se entienda mejor? Comparte un ejemplo de cómo lo haces.
friendships|amistades|Notice who makes room for quieter voices in a group. Try inviting someone into the conversation without putting them on the spot.|Observa quién da espacio a las voces más discretas del grupo. Invita a alguien a participar sin presionarle.
rest|descanso|Leave a short stretch of the evening unplanned. What surfaces when you resist filling the silence with another task?|Deja un rato de la tarde sin planes. ¿Qué surge cuando evitas llenar el silencio con otra tarea?`);
  const lunar = pairs(`
A new lunar cycle invites a small experiment. Choose something you can revisit in a week.|El inicio del ciclo lunar invita a experimentar. Elige algo que puedas revisar en una semana.
The growing crescent favors a first attempt. Keep it small enough to repeat tomorrow.|La luna creciente invita a dar un primer paso que puedas repetir mañana.
The first quarter brings a choice into focus. What would you try if you could change course later?|El cuarto creciente centra la atención en una decisión. ¿Qué probarías si pudieras cambiar de rumbo después?
As the Moon approaches fullness, test a detail before expanding a plan. Ask for one specific piece of feedback.|Al acercarse la luna llena, comprueba un detalle antes de ampliar tus planes. Pide una opinión concreta.
Around the full Moon, compare what you wanted with what actually happened. Give yourself a night before drawing conclusions.|Cerca de la luna llena, compara tus deseos con lo ocurrido. Deja pasar una noche antes de sacar conclusiones.
The waning Moon offers a chance to share what you learned. Who could use an honest account of the part that was difficult?|La luna menguante invita a compartir lo aprendido. ¿A quién le serviría saber qué te costó más?
The last quarter is a useful time to reconsider a commitment. Which part can you finish or hand back?|El cuarto menguante invita a revisar un compromiso. ¿Qué parte puedes terminar o devolver?
As this cycle closes, leave some space in your schedule. Notice which unfinished plan still matters after a pause.|Al cerrarse el ciclo, deja un espacio en tu agenda. Observa qué plan pendiente sigue importándote después de una pausa.`);
  // Change the exercise as the Moon moves through each ten-degree section of a sign.
  const later=pairs(`
Choose a decision you usually leave to others. Say your preference first this time.|Elige una decisión que sueles dejar en manos ajenas. Esta vez expresa primero tu preferencia.|Think back to a moment when you felt most yourself. What made that possible?|Recuerda cuándo te sentiste más tú. ¿Qué lo hizo posible?
Put a price in hours on a purchase you are considering. Does it still appeal to you?|Calcula en horas el coste de una compra. ¿Te sigue atrayendo?|Find something already on your shelf that can meet a need this week.|Busca algo que ya tengas y que te pueda servir esta semana.
Ask someone to explain a phrase you took personally. Leave room for a different meaning.|Pide que te aclaren una frase que te tomaste a pecho. Deja espacio para otro sentido.|Which conversation deserves a follow-up? Send one sentence that shows what you heard.|¿Qué conversación merece retomarse? Envía una frase que demuestre que escuchaste.
Choose a corner that tends to collect clutter. Make room there for something you use every morning.|Despeja un rincón donde se acumulan cosas y deja sitio para algo que uses por la mañana.|Recall a family ritual that felt welcoming. Which part would you like to keep in your home?|Recuerda una costumbre familiar que te hacía sentir en casa. ¿Qué parte quieres conservar?
Try a familiar craft with a playful limit, like one color or ten words. See where the limit leads.|Prueba un límite creativo, como usar un solo color o diez palabras. Observa adónde te lleva.|Return to a pastime you put aside. Which part would you happily do again tomorrow?|Retoma un pasatiempo que dejaste. ¿Qué parte repetirías mañana con gusto?
Attach a task you forget to something you already do every day. Try it once.|Vincula una tarea que olvidas a algo que ya haces cada día. Pruébalo una vez.|Which routine takes more time than it saves? Leave out one step and observe the difference.|¿Qué rutina consume más tiempo del que ahorra? Omite un paso y observa la diferencia.
Let someone finish describing a problem before offering help. Ask what kind of support they want.|Deja que la otra persona termine de explicar el problema. Pregunta qué apoyo necesita.|Recall a recent compromise. Is there anything either of you would like to revisit?|Recuerda un acuerdo reciente. ¿Hay algo que quieran revisar?
Check the dates on a shared bill or project. Agree on who will take the next step.|Revisa las fechas de una cuenta o proyecto en común. Acuerden quién dará el siguiente paso.|What would make a shared agreement easier to trust? Put one expectation into words.|¿Qué daría más confianza a un acuerdo compartido? Expresa una expectativa.
Teach one new idea in your own words. Where do you get stuck explaining it?|Explica una idea nueva con tus palabras. ¿Dónde te atascas?|Write down an opinion you recently changed. Which experience made the difference?|Anota una opinión que cambiaste hace poco. ¿Qué experiencia influyó?
Ask a colleague what made a recent collaboration easier. See if their answer surprises you.|Pregunta qué facilitó una colaboración reciente. Observa si te sorprende la respuesta.|Choose a result you are proud of. Who helped you get there, and how could you thank them?|Elige un logro que te dé orgullo. ¿Quién te ayudó y cómo podrías darle las gracias?
Invite a friend into an ordinary part of your day, even if it is just a walk.|Invita a una amistad a compartir algo cotidiano, aunque solo sea un paseo.|Think of a group you belong to. What keeps you coming back, and what would you change?|Piensa en un grupo al que perteneces. ¿Qué te hace volver y qué cambiarías?
Silence one optional notification for an hour. Where does your attention go?|Silencia una notificación opcional durante una hora. ¿Adónde va tu atención?|Before bed, write down one thing that can wait. Give it a time tomorrow so you can set it aside.|Antes de dormir, anota algo que pueda esperar. Asígnale una hora mañana para poder soltarlo.`);
  function solar(chart) {
    const z=sign(chart.birth), m=sign(chart.positions[0].lon);
    const house=(m-z+12)%12,area=areas[house];
    const step=Math.floor(chart.positions[0].lon%30/10);
    const action=step===0?tr(area[2],area[3]):tr(...later[house].slice(2*(step-1),2*step));
    const name=i=>tr(signs[i],esSigns[i]);
    return {
      area:tr(area[0],area[1]), action,
      moon:name(m), sun:name(z), phase:tr(...lunar[Math.round(chart.phase/45)%8])
    };
  }
  function contact(chart) {
    const f=chart.closest;
    if(f.orb>6) return '';
    const body=tr(['The Moon','Mercury','Venus','Mars','Jupiter','Saturn','The Sun'],
      ['La Luna','Mercurio','Venus','Marte','Júpiter','Saturno','El Sol'])[f.i];
    const relation=tr(['aligns with','forms a sextile to','squares','forms a trine to','opposes'],
      ['está en conjunción con','forma un sextil con','forma una cuadratura con','forma un trígono con','está en oposición a'])[f.aspect];
    const lens=tr(['feelings','words','affections','actions','hopes','boundaries','priorities'],
      ['emociones','palabras','afectos','acciones','ilusiones','límites','prioridades'])[f.i];
    const question=tr([
      `Where do your ${lens} most clearly reflect who you want to be?`,
      `What small opportunity could bring your ${lens} closer to your goals?`,
      `Where do your ${lens} pull against a goal you care about? Try adjusting the timing.`,
      `When do your ${lens} fall into place with little effort? Try recreating those conditions.`,
      `How might someone close to you understand your ${lens} differently? Ask before assuming.`
    ],[
      `¿Dónde reflejan tus ${lens} la persona que quieres ser?`,
      `¿Qué oportunidad podría acercar tus ${lens} a tus metas?`,
      `¿En qué chocan tus ${lens} con una meta importante? Prueba a cambiar el momento.`,
      `¿Cuándo fluyen tus ${lens} con facilidad? Intenta recrear esas condiciones.`,
      `¿Cómo podría alguien cercano interpretar tus ${lens} de otra forma? Pregunta antes de suponer.`
    ])[f.aspect];
    return tr(`${body} ${relation} your natal Sun. `,`${body} ${relation} tu Sol natal. `)+question;
  }
  function describe(chart) {
    const s=solar(chart), influence=contact(chart);
    return `<section class="panel"><div class="eyebrow">${tr('Moon in ','Luna en ')}${s.moon} · ${s.area}</div>
      <p>${tr(`With your Sun in ${s.sun}, today’s Moon highlights ${s.area} in your solar chart.`,`Con tu Sol en ${s.sun}, la Luna de hoy destaca un tema de tu carta solar: ${s.area}.`)} ${s.action}</p>
      ${influence?`<p>${influence}</p>`:''}
      <div class="eyebrow">${tr('This evening','Esta noche')}</div><p>${s.phase}</p></section>`;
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
  return {solar,contact,natalChart,label,topic, calculate, describe, birthSign:dob=>sign(natal(dob))};
})();
