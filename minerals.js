'use strict';
// Append-only. Slot numbers are stored in journals and exported backups.
const specimens = `Ruby|Rubí|Vitality|Vitalidad|#bc2043|Put ten minutes into something that makes you feel alive.|Dedica diez minutos a algo que te haga sentir vitalidad.
Sapphire|Zafiro|Wisdom|Sabiduría|#2547dc|Recall a lesson you earned through experience.|Recuerda una lección que aprendiste con la experiencia.
Emerald|Esmeralda|Devotion|Devoción|#27b075|Show someone you care through a small reliable gesture.|Muestra cariño con un pequeño gesto constante.
Diamond|Diamante|Endurance|Resistencia|#f1f5ff|Name what helped you through a difficult season.|Nombra lo que te sostuvo en una etapa difícil.
Precious opal|Ópalo noble|Imagination|Imaginación|#ffdbf1|Sketch an idea before judging whether it could work.|Dibuja una idea antes de juzgar si podría funcionar.
Tanzanite|Tanzanita|Perspective|Perspectiva|#6467eb|Describe a familiar situation through another person's eyes.|Describe una situación familiar desde los ojos de otra persona.
Watermelon tourmaline|Turmalina sandía|Tenderness|Ternura|#ed8397|Let someone know what you appreciate about their character.|Dile a alguien qué aprecias de su carácter.
Imperial topaz|Topacio imperial|Purpose|Propósito|#ffaf42|Choose one task that reflects a deeper priority.|Elige una tarea que refleje una prioridad profunda.
Larimar|Larimar|Serenity|Serenidad|#64d9ee|Take a slow breath before responding to a request.|Respira despacio antes de responder a una petición.
Charoite|Charoíta|Transformation|Transformación|#9055dc|Mark one change you have quietly made this year.|Reconoce un cambio discreto que hiciste este año.
Rhodochrosite|Rodocrosita|Self-love|Amor propio|#ff88a3|Give yourself permission to enjoy something simple.|Date permiso para disfrutar de algo sencillo.
Blue kyanite|Cianita azul|Alignment|Alineación|#4879cb|Check whether your schedule reflects your values.|Comprueba si tu agenda refleja tus valores.
Orange calcite|Calcita naranja|Playfulness|Espíritu lúdico|#ffa02a|Try a playful variation on an ordinary routine.|Añade un toque de juego a una rutina cotidiana.
Ruby in zoisite|Rubí en zoisita|Cooperation|Cooperación|#91b34c|Invite a different skill into a shared project.|Incorpora otra habilidad a un proyecto compartido.
Prehnite|Prehnita|Readiness|Preparación|#b1db80|Prepare one thing tonight to make tomorrow easier.|Prepara algo esta noche para facilitar el día de mañana.
Chrysocolla|Crisocola|Communication|Comunicación|#26c3ce|Say one important thing in your own words.|Di algo importante con tus propias palabras.
Dragon blood jasper|Jaspe sangre de dragón|Perseverance|Perseverancia|#738441|Return to a practice you miss for just five minutes.|Retoma durante cinco minutos una práctica que echas de menos.
Azurite|Azurita|Insight|Intuición|#2c52ba|Look for a pattern in three recent decisions.|Busca un patrón en tres decisiones recientes.
Lepidolite|Lepidolita|Ease|Ligereza|#b996cf|Take one unnecessary step out of your day.|Elimina un paso innecesario de tu día.
Bismuth|Bismuto|Structure|Estructura|#b171c4|Break a complex task into three visible steps.|Divide una tarea compleja en tres pasos visibles.
Desert rose|Rosa del desierto|Adaptation|Adaptación|#e4bc8d|Notice something beautiful that grew under difficult conditions.|Observa algo hermoso que creció en condiciones difíciles.
Dioptase|Dioptasa|Reconciliation|Reconciliación|#0aaf83|Consider what a sincere repair would require.|Piensa en lo que exigiría una reparación sincera.
Vanadinite|Vanadinita|Momentum|Impulso|#e05127|Start a small task while your interest is fresh.|Empieza una tarea pequeña mientras tengas interés.
Amber|Ámbar|Memory|Memoria|#e6941c|Write down a memory you want to carry forward.|Escribe un recuerdo que quieras conservar.
Morganite|Morganita|Grace|Gracia|#ffc8bb|Try a gentler response to a small mistake.|Responde con más suavidad a un pequeño error.
Apatite|Apatito|Curiosity|Curiosidad|#209faf|Ask a question you normally keep to yourself.|Haz una pregunta que normalmente te guardas.
Ametrine|Ametrino|Integration|Integración|#be8acf|Find room for both creativity and order in one task.|Combina creatividad y orden en una misma tarea.
Aragonite|Aragonito|Support|Apoyo|#c98053|Identify one person you can ask for help.|Identifica a alguien a quien puedas pedir ayuda.
Dendritic agate|Ágata dendrítica|Roots|Raíces|#e5dcc4|Remember a tradition that still gives you comfort.|Recuerda una tradición que todavía te reconforta.
Peacock ore|Mineral pavo real|Individuality|Individualidad|#5172bb|Choose a detail that expresses your own taste.|Elige un detalle que exprese tu propio gusto.`.split('\n');
for (const line of specimens) {
  const parts = line.split('|');
  crystals.push(parts.slice(0,5));
  mineralPrompts.push(parts.slice(5));
  isolated.push('media/minerals-' + Math.floor((crystals.length-31)/15) + '.webp');
}
function mineralBox(id) {
  const tile = (id - 30) % 15;
  return [tile % 4, Math.floor(tile / 4)];
}
function mineralImage(id) {
  if (id < 30) return `<img class="crystal-pic" src="${isolated[id]}" alt="">`;
  const [x,y] = mineralBox(id);
  return `<svg class="crystal-pic" aria-hidden="true" viewBox="${x} ${y} 1 1" style="overflow:hidden" preserveAspectRatio="xMidYMid slice"><image href="${isolated[id]}" width="4" height="4" preserveAspectRatio="none"/></svg>`;
}
function paintMineral(ctx, image, id, ...dest) {
  if (id < 30) return ctx.drawImage(image,...dest);
  const [x,y] = mineralBox(id);
  const w=image.naturalWidth/4, h=image.naturalHeight/4;
  ctx.drawImage(image,x*w,y*h,w,h,...dest);
}
