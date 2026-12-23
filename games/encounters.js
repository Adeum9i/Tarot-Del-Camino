'use strict';
// A per-activity draw history survives restarts. Unseen cards come first, then oldest seen.
function takeFresh(activity, pool, n, exclude = []) {
  const key = 'caminoDraw:' + activity,
    history = read(key, []);
  const choices = shuffle(pool.filter((id) => !exclude.includes(id)));
  choices.sort((a, b) => history.indexOf(a) - history.indexOf(b));
  const drawn = choices.slice(0, n);
  save(key, history.filter((id) => !drawn.includes(id)).concat(drawn));
  return drawn;
}
const otherVisitors = {
  5: [
    'An apprentice learns the village rites from an elder. Who guards these teachings?',
    'Un aprendiz descubre los ritos del pueblo con un anciano. ¿Quién protege esas enseñanzas?',
  ],
  6: [
    'A couple must decide what they both stand for before making a promise. Which card fits?',
    'Una pareja debe aclarar qué valores comparte antes de comprometerse. ¿Qué carta le corresponde?',
  ],
  7: [
    'Two horses pull apart. Which card brings them under one will and keeps the journey moving?',
    'Dos caballos tiran en direcciones opuestas. ¿Qué carta los guía hacia una sola meta?',
  ],
  10: [
    'The harvest fails, then a new trade route opens. Which card speaks of turning fortune?',
    'Se pierde la cosecha y luego se abre una ruta comercial. ¿Qué carta habla de un giro de la suerte?',
  ],
  13: [
    'A weaver leaves a lifelong trade to begin a new life. Which card marks the end that makes this possible?',
    'Una tejedora deja su oficio para empezar otra vida. ¿Qué carta marca el fin que lo hace posible?',
  ],
  15: [
    'A bargain that once felt sweet now holds a traveler captive. Which card names the attachment?',
    'Un trato que parecía dulce ahora ata a un viajero. ¿Qué carta representa esa atadura?',
  ],
  16: [
    'A single lightning strike exposes cracks in a palace built on sand. Which card captures the collapse?',
    'Un rayo revela grietas en un palacio de arena. ¿Qué carta representa el derrumbe?',
  ],
  20: [
    'A bell calls the villagers to face their past and answer a new calling. Which card has sounded?',
    'Una campana invita a los vecinos a afrontar su pasado y escuchar una nueva vocación. ¿Qué carta ha sonado?',
  ],
};
Object.assign(stories, otherVisitors);
// Minor Arcana in deck order. The short clues are also used by the sanctuary.
const minorScenes =
  `A first idea|Primera idea|One spark inspires a potter to try a new glaze.|Una chispa inspira a una alfarera a probar otro esmalte.
Planning ahead|Hacer planes|Map in hand, a merchant compares two routes before leaving port.|Con un mapa, un mercader compara dos rutas antes de zarpar.
Expansion|Expansión|A shopkeeper watches her first shipments sail beyond the bay.|Una comerciante ve partir sus primeros envíos más allá de la bahía.
Homecoming|Bienvenida|The village builds a flower arch to welcome the travelers home.|El pueblo levanta un arco de flores para recibir a los viajeros.
Rivalry|Rivalidad|Five cooks compete to make the best festival bread.|Cinco cocineros compiten por hacer el mejor pan de la feria.
Recognition|Reconocimiento|A rider returns to cheers and a victory wreath.|Un jinete regresa entre aplausos y recibe una corona de victoria.
Standing firm|Defenderse|Outnumbered, a speaker defends her right to be heard.|Aunque está en minoría, una oradora defiende su derecho a hablar.
Swift news|Noticias rápidas|Letters arrive all at once and the caravan must leave today.|Llegan varias cartas a la vez y la caravana debe salir hoy.
Resilience|Resistencia|A tired guard with an old wound takes one last watch.|Un guardia cansado y herido hace una última guardia.
Heavy duties|Sobrecarga|A baker carries every bundle herself because she refuses to delegate.|Una panadera lleva todos los bultos porque se niega a delegar.
Exploration|Exploración|A young scout wants to try a craft he has never seen before.|Un joven explorador quiere probar un oficio desconocido.
Bold pursuit|Audacia|A restless rider charges off in pursuit of a new adventure.|Un jinete inquieto sale al galope en busca de aventuras.
Warm confidence|Confianza|A radiant host gives a shy singer the courage to step on stage.|Una anfitriona radiante anima a una cantante tímida a subir al escenario.
Visionary leadership|Liderazgo|A founder rallies a whole village around his vision for a theater.|Un fundador inspira a todo un pueblo con su visión de un teatro.
Opening the heart|Abrir el corazón|After a long silence, a new feeling wells up like a spring.|Tras un largo silencio nace una emoción como un manantial.
Mutual affection|Afecto mutuo|Two friends exchange cups and admit their feelings are mutual.|Dos amigos intercambian copas y confiesan un amor correspondido.
Friendship|Amistad|Three friends raise a toast to a reunion under the vines.|Tres amigas brindan por su reencuentro bajo las parras.
Indifference|Apatía|Lost in thought, a guest barely notices the cup offered to him.|Absorto, un invitado apenas nota la copa que le ofrecen.
Grief|Duelo|A traveler mourns what spilled and cannot see what remains.|Un viajero llora lo derramado sin ver lo que aún queda.
Childhood memories|Recuerdos|A flower from an old neighbor brings back a childhood kindness.|Una flor de un vecino le recuerda un gesto amable de su infancia.
Tempting options|Fantasías|Seven dazzling visions make it difficult to choose a single dream.|Siete visiones deslumbrantes le impiden elegir un solo sueño.
Walking away|Alejarse|Even with a full table, the guest leaves in search of deeper meaning.|Aunque la mesa está llena, la invitada se marcha en busca de sentido.
Wish fulfilled|Deseo cumplido|A musician sits alone, savoring the prize he always wished for.|Un músico saborea a solas el premio que siempre deseó.
Family harmony|Armonía familiar|Under a rainbow, a family settles into a happy life together.|Bajo un arcoíris, una familia disfruta de una vida feliz.
Tender surprise|Sorpresa tierna|A child finds a fish in a cup and writes a whimsical poem.|Un niño encuentra un pez en una copa y escribe un poema fantástico.
Romantic offer|Invitación|A rider brings a love letter inviting a poet to the ball.|Un jinete trae una carta de amor que invita a una poeta al baile.
Empathy|Empatía|A compassionate listener gives a grieving friend space to speak.|Una amiga compasiva escucha con paciencia a quien sufre.
Emotional balance|Calma emocional|A captain stays kind and composed as emotions flare on deck.|El capitán conserva la calma y la bondad mientras la tripulación discute.
Clarity|Claridad|One precise question cuts through weeks of confusion.|Una pregunta precisa aclara semanas de confusión.
Stalemate|Indecisión|A blindfolded judge holds two positions in perfect deadlock.|Una jueza vendada no logra elegir entre dos posturas.
Heartbreak|Corazón roto|Three cruel words pierce a lover’s heart.|Tres palabras crueles atraviesan el corazón de un enamorado.
Rest|Descanso|A weary messenger puts down his weapons to recover in silence.|Un mensajero agotado deja sus armas para recuperarse en silencio.
Hollow victory|Victoria amarga|Winning the dispute costs a sailor the trust of his crew.|Un marino gana la discusión y pierde la confianza de su gente.
Transition|Travesía|A boat carries a family away from troubled waters toward peace.|Una barca aleja a una familia de aguas turbulentas en busca de paz.
Stealth|Sigilo|Under cover of dawn, a scout slips away with the enemy’s swords.|Al amanecer, un espía se escapa con las espadas enemigas.
Feeling trapped|Sentirse atrapada|A woman thinks she is trapped, yet the path behind her is open.|Una mujer se cree atrapada, pero el sendero detrás está libre.
Night worries|Ansiedad|A sleepless traveler imagines every possible disaster before dawn.|Sin dormir, un viajero imagina todos los desastres antes del alba.
Painful ending|Final doloroso|A final betrayal leaves no way to continue an old alliance.|Una última traición impide continuar una antigua alianza.
Investigation|Investigación|A curious apprentice checks every detail of a strange rumor.|Una aprendiz curiosa comprueba cada detalle de un extraño rumor.
Decisive action|Decisión veloz|A rider rushes into a debate with a sharp argument and no patience.|Un jinete irrumpe en un debate con un argumento agudo y sin paciencia.
Clear boundaries|Límites claros|With a few honest words, a widow sets a firm personal boundary.|Con palabras sinceras, una viuda establece un límite personal firme.
Sound judgment|Buen juicio|A strategist uses evidence and the same standard for every case.|Un estratega aplica pruebas y el mismo criterio a cada caso.
A tangible start|Oportunidad real|A small grant lets a farmer buy the first seeds for a new orchard.|Una ayuda permite comprar las primeras semillas para un huerto.
Juggling tasks|Malabares|A vendor adjusts her schedule to manage two jobs at once.|Una vendedora adapta su horario para atender dos trabajos.
Teamwork|Trabajo en equipo|An architect, a mason and an artist build a chapel together.|Una arquitecta, un albañil y un artista construyen una capilla juntos.
Holding tightly|Aferrarse|A merchant clutches his savings, afraid to spend a single coin.|Un comerciante se aferra a sus ahorros por miedo a gastar una moneda.
Hardship|Escasez|Two penniless travelers pass a lit shelter without noticing it.|Dos viajeros sin dinero pasan sin ver un refugio iluminado.
Generosity|Generosidad|A benefactor weighs coins and shares them with those in need.|Una benefactora pesa monedas y las reparte entre quienes las necesitan.
Patience|Paciencia|A gardener pauses to assess the slow growth of her vines.|Una jardinera se detiene para evaluar el lento crecimiento de sus vides.
Practice|Práctica|An engraver repeats the same design each day to refine his craft.|Un grabador repite el mismo diseño cada día para perfeccionarlo.
Independence|Independencia|A woman enjoys the garden her own earnings made possible.|Una mujer disfruta del jardín que pagó con sus propios ingresos.
Legacy|Legado|A family orchard now supports three generations.|El huerto familiar ya da sustento a tres generaciones.
Practical study|Aprendizaje|A student turns a new fascination with coins into a hands-on lesson.|Una estudiante convierte su interés por las monedas en una lección práctica.
Steady progress|Constancia|A farmer follows a dependable routine even on uneventful days.|Un agricultor sigue una rutina fiable incluso en días tranquilos.
Practical care|Cuidado práctico|A hostess prepares warm beds and a filling meal for tired guests.|Una anfitriona prepara camas cálidas y comida para sus huéspedes.
Stewardship|Administración|An experienced landowner invests wisely to keep the village supplied for years.|Un terrateniente experimentado invierte con prudencia para abastecer al pueblo durante años.`
    .split('\n')
    .map((line) => line.split('|'));
minorScenes.forEach((row, i) => (stories[22 + i] = row.slice(2)));
const insight = (id) => (id < 22 ? deck[id][2 + l()] : minorScenes[id - 22][l()]);
function alternatives(id, pool, count) {
  const others = shuffle(pool.filter((n) => n !== id));
  const suit = (n) => (n < 22 ? -1 : Math.floor((n - 22) / 14));
  const close = others.filter((i) => suit(id) === suit(i));
  return shuffle([id, ...new Set([close[0] ?? others[0], ...others])].slice(0, count));
}
