'use strict';
// Derive rewards from the existing journey so restoring a backup never pays twice.
const journeyStats = (() => {
  const rarity = value => { const id = rarityIndex(value); return id < 15 ? tr('Common','Común') : id < 24 ? tr('Rare','Raro')
    : id < 28 ? tr('Epic','Épico') : tr('Legendary','Legendario'); };
  function rarityIndex(id) {
    if(id>=75)return ((id-75)*13+8)%30;
    if(id>=60)return [18,2,3,28,17,4,25,6,24,7,20,8,23,11,29][id-60];
    return id<30 ? id : [28,27,26,29,25,24,23,22,21,20,19,18,0,17,1,2,3,16,4,15,5,6,7,8,9,10,11,12,13,14][id-30];
  }
  const dayNumber = key => Date.parse(key) / 86400000;
  function ledger() {
    let last, streak = 0, best = 0, xp = 0, repeats = 0;
    const seen = new Set(), earned = {};
    for (const day of Object.keys(gems).sort()) {
      const id = gems[day], n = dayNumber(day);
      streak = n === last + 1 ? streak + 1 : 1;
      last = n;
      best = Math.max(best, streak);
      repeats = seen.has(id) ? repeats + 1 : 0;
      seen.add(id);
      const bonus = streak % 7 === 0 ? 50 : 0;
      const points = 10 + (repeats ? 5 : 0) + bonus;
      earned[day] = { points, bonus, duplicate: repeats > 0 };
      xp += points;
    }
    if (dayNumber(dateKey()) - last > 1) streak = 0;
    return { xp, streak, best, seen, earned, repeats };
  }
  function draw(today = dateKey()) {
    if (gems[today] !== undefined) return gems[today];
    const history = Object.keys(gems).sort().map(key => gems[key]);
    const cycle = new Set();
    for (const id of history) {
      cycle.add(id);
      if (cycle.size === crystals.length) cycle.clear();
    }
    const recent = new Set(history.slice(-15));
    const candidates = crystals.map((_,i) => i).filter(i => !cycle.has(i));
    const fresh = candidates.filter(i => !recent.has(i));
    const pool = fresh.length ? fresh : candidates;
    const tickets = pool.flatMap(i => Array(rarityIndex(i) < 15 ? 8 : rarityIndex(i) < 24 ? 4 : rarityIndex(i) < 28 ? 2 : 1).fill(i));
    return tickets[hashText(today + '|' + profile.dob) % tickets.length];
  }
  function reward(day) {
    const row = ledger().earned[day];
    if (!row) return '';
    return `<p class="muted">${rarity(gems[day])} · +${row.points} XP
      ${row.duplicate ? tr(' · Includes 5 duplicate XP',' · Incluye 5 XP por repetido') : ''}
      ${row.bonus ? tr(' · Includes 50 streak XP',' · Incluye 50 XP por racha') : ''}</p>`;
  }
  function panel() {
    const g = ledger();
    const endless = load('caminoEndlessV1', null);
    const clears = endless ? endless.stage - (endless.stars ? 0 : 1) : 0;
    const answers = load('caminoQuizJournalV1', []).filter(e => e.ok).length;
    const stars = Object.values(load('caminoQuestStars', {})).reduce((a,b) => a+b, 0);
    const puzzles = Object.keys(load('caminoRestored', {})).length;
    const treasures = load('caminoKeepsakes', []).length;
    const lights = load('caminoSequenceV1', {}).best || 0;
    const lessons = new Set(load("caminoAcademy", [])).size;
    const xp = lessons*10 + g.xp + answers*2 + stars*10 + clears*25 + puzzles*10 + treasures*20 + lights*10;
    const level = 1 + Math.floor(xp / 100);
    const ranks = [['Seeker','Buscador'],['Apprentice','Aprendiz'],['Guide','Guía'],['Oracle','Oráculo'],['Sage','Sabio'],['Guardian','Guardián']];
    const rank = [1,5,10,20,35,50].filter(n => n <= level).length - 1;
    const badges = [
      [g.best >= 7, tr('Seven suns','Siete soles')],
      [g.seen.size >= 60, tr('Crystal keeper','Guardián de cristales')],
      [clears >= 10, tr('Trailblazer','Pionero')],
      [answers >= 100, tr('Arcana scholar','Erudito del tarot')],
    ];
    const tracks = [
      [tr('Academy','Academia'), lessons, [1,7,14,22,36,50,64,78]],
      [tr('Geode streak','Racha de geodas'),g.best,[3,14,30,60,90,180,365]],
      [tr('Crystals','Cristales'),g.seen.size,[5,10,15,20,30,40,50,60,75,90,105,120,135,150]],
      [tr('Endless','Infinito'),clears,[1,5,20,35,50,75,100,150,250,500,1000]],
      [tr('Quiz','Preguntas'),answers,[10,25,50,150,250,500,1000,2000]],
      [tr('Puzzles','Puzles'),puzzles,[1,5,10,22,44,66]],
      [tr('Treasures','Tesoros'),treasures,[1,3,6,9,11]],
      [tr('Lanterns','Faroles'),lights,[1,3,6]],
    ];
    return `<details class="panel" style="background:#251d3c;color:#f8e6c1"><summary style="color:inherit">${tr(...ranks[rank])} · ${tr('Level','Nivel')} ${level} · ${xp} XP
      <br><small>${tr('Geode streak','Racha de geodas')} · ${g.streak} ${g.streak===1?tr('day','día'):tr('days','días')}</small></summary>
      <p><progress max="100" value="${xp%100}"></progress> ${100-xp%100} XP ${tr('to level up','para subir')}</p>
      <p>${tr('Endless stages cleared','Etapas infinitas superadas')} · ${clears}</p>
      <p>${tr('Open a geode for 10 XP. Duplicates add 5 XP. Every seven consecutive days earn 50 extra XP.', 'Abre una geoda por 10 XP. Los repetidos suman 5 XP. Cada siete días seguidos ganas 50 XP extra.')}</p>
      <p>${tr('Earn 25 XP per Endless stage, 2 per correct answer, 20 per treasure and 10 per quest star, puzzle or lantern round.', 'Gana 25 XP por etapa infinita, 2 por acierto, 20 por tesoro y 10 por estrella, puzle o ronda de faroles.')}</p>
      ${badges.map(([ok,name],i)=>`<p>${ok?'★':'☆'} ${name} · ${[Math.min(g.best,7)+'/7 '+tr('days','días'),Math.min(g.seen.size,60)+'/60 '+' '+tr('crystals','cristales'),Math.min(clears,10)+'/10 '+tr('stages','etapas'),Math.min(answers,100)+'/100 '+tr('correct','aciertos')][i]}</p>`).join('')}
      <p>${tr('Each new Academy card earns 10 XP once.','Cada nueva carta en la Academia da 10 XP una vez.')}</p>
      <details><summary>${tr('Milestones','Metas')}</summary>
      ${tracks.map(([label,n,levels])=>`<p>${label} · ${levels.filter(k=>n>=k).length}/${levels.length}<br>${levels.map(k=>(n>=k?'★':'☆')+k).join(' ')}</p>`).join('')}
      </details></details>`;
  }
  return { draw, panel, rarity, reward };
})();
