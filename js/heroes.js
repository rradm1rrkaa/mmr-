// Герои: внешний вид, характеристики и кадры анимации.
// Новый герой = ещё одна запись в HEROES. Кадры собираются автоматически.
const HEROES = {
  zaya: {
    name: 'ЗАЯ', price: 0, speed: 20, power: 1, hearts: 3, jump: 1,
    desc: 'ОБЫЧНЫЙ ЗАЯЦ С НЕОБЫЧНЫМ ДЕДЛАЙНОМ',
    lines: { intro: 'НУ ВСЁ, ДЕД. ТЫ РАЗБУДИЛ НЕ ТОГО ЗАЙЦА.', boss: 'У МЕНЯ ЛАПКИ. И СНЕЖКИ.', win: 'ВРЕМЯ НЕ ЖДЁТ. ПОСКАКАЛИ!' },
    body: ['B', 'S'], legs: 'S', scarf: 'R', hand: 'W', hatY: 6, hatX: 0,
    head: [
      '...WWW.WWW..', '...WRW.WRW..', '...WRW.WRW..', '...WRW.WRW..', '...WWW.WWW..',
      '..WWWWWWWWW.', '.WWWWWWWWWWW', '.WWWWWWWWWWW', '.WWWWKWWWKWW', '.WWWWKWWWKWW', '.LWWRWWKWWRW', '.LLWWWWWWWWW', '..LLWWWWWWW.',
    ],
  },
};

const HERO_FRAMES = ['idle_1', 'idle_2', 'run_1', 'run_2', 'run_3', 'run_4', 'jump', 'crouch', 'hurt'];

// Кадр 32x36, ступни на нижней строке, герой смотрит вправо
function paintHero(g, h, frame, hat) {
  const fx = 16, foot = 34;
  const crouch = frame === 'crouch', jump = frame === 'jump', hurt = frame === 'hurt';
  const run = frame.startsWith('run') ? +frame.slice(-1) : 0;
  const bob = frame === 'idle_2' || run === 2 || run === 4 ? 1 : 0;
  const legH = crouch ? 1 : 3, torsoH = crouch ? 4 : 7;
  const top = foot - legH - torsoH + (crouch ? 0 : run ? -bob : bob);
  const [c1, c2] = h.body;
  // ноги
  const foots = { 1: [-5, 3, 0, -1], 2: [-2, 1, -1, 0], 3: [3, -5, -1, 0], 4: [1, -2, 0, -1] }[run];
  const shoe = h.shoe || 'N';
  if (foots) {
    const [a, b, la, lb] = foots;
    g.line(fx - 2, foot - 4, fx + a + 1, foot - 2 + la, c2, 2).rect(fx + a, foot - 1 + la, 4, 2, shoe);
    g.line(fx + 1, foot - 4, fx + b + 1, foot - 2 + lb, h.legs, 2).rect(fx + b, foot - 1 + lb, 4, 2, shoe);
  } else if (jump) {
    g.line(fx - 2, foot - 5, fx - 5, foot - 3, c2, 2).rect(fx - 7, foot - 3, 3, 3, shoe);
    g.line(fx + 1, foot - 5, fx + 4, foot - 4, h.legs, 2).rect(fx + 4, foot - 4, 4, 2, shoe);
  } else {
    const s = crouch ? 5 : 4;
    g.rect(fx - 3, foot - 3, 2, 3, h.legs).rect(fx + 1, foot - 3, 2, 3, h.legs);
    g.rect(fx - s, foot - 1, 4, 2, shoe).rect(fx + s - 3, foot - 1, 4, 2, shoe);
  }
  // туловище
  g.rect(fx - 4, top, 8, torsoH, c1).rect(fx - 4, top, 2, torsoH, c2).rect(fx - 4, top + torsoH - 1, 8, 1, c2);
  if (h.torso) h.torso(g, fx, top, torsoH);
  // руки
  const hand = h.hand || 'H';
  if (jump || hurt) g.rect(fx - 7, top - 1, 3, 2, c2).rect(fx - 8, top - 2, 2, 2, hand).rect(fx + 4, top - 1, 3, 2, c1).rect(fx + 6, top - 2, 2, 2, hand);
  else if (run) {
    const s = run < 3 ? 1 : -1;
    g.rect(fx + (s > 0 ? 3 : 1), top + 2, 4, 2, c2).rect(fx + (s > 0 ? 7 : 4), top + 2, 2, 2, hand);
    if (s > 0) g.rect(fx - 6, top + 3, 2, 2, c2).rect(fx - 7, top + 4, 2, 2, hand);
  } else g.rect(fx - 5, top + 1, 2, torsoH - 3, c2).rect(fx - 5, top + torsoH - 2, 2, 1, hand).rect(fx + 3, top + 1, 2, torsoH - 3, c2).rect(fx + 3, top + torsoH - 2, 2, 1, hand);
  // голова
  const hh = h.head.length, hy = top - hh + 1;
  g.art(h.head, fx - 6, hy);
  if (h.scarf) {
    g.rect(fx - 4, top, 9, 2, h.scarf);
    if (run) g.rect(fx - 8, top + (run % 2), 4, 2, h.scarf); else if (jump) g.rect(fx - 7, top - 2, 3, 2, h.scarf); else g.rect(fx - 4, top + 2, 2, 3, h.scarf);
  }
  if (hat && HATS[hat].art) g.art(HATS[hat].art, fx - 7 + (h.hatX || 0), hy + h.hatY - HATS[hat].art.length + 2);
  g.outline('K');
}

const HATS = {};
function heroSprite(hero, frame, hat) {
  const name = `hero_${hero}_${frame}` + (hat ? '_' + hat : '');
  if (!Sprites.defs[name]) Sprites.def(name, 32, 36, g => paintHero(g, HEROES[hero], frame, hat));
  return name;
}

if (typeof module !== 'undefined') Object.assign(globalThis, { HEROES, HATS, HERO_FRAMES, heroSprite });

// Отпечатки лап расходятся от Шлёпы в обе стороны.
function pawStrike(world, x, y) {
  for (const dir of [-1, 1]) {
    const rows = ['..PP.PP..', '..PP.PP..', 'PP.....PP', 'PP.WWW.PP', '..WWWWW..', '.WWPPPWW.', '.WPPPPPW.', '..WW.WW..'];
    rows.forEach((row, j) => [...row].forEach((c, i) => {
      if (c !== '.') world.parts.push({ x: x + dir * (12 + i * 2), y: y - 24 + j * 2,
        vx: dir * 240, vy: -12, t: 0.36, s: 2, c });
    }));
  }
}

Sprites.def('helper', 22, 24, g => g.rect(3, 5, 16, 12, 'I').rect(16, 5, 3, 12, 'L').rect(5, 7, 11, 8, 'K').rect(7, 9, 2, 3, 'M').rect(12, 9, 2, 3, 'M').rect(9, 13, 3, 1, 'M').rect(10, 1, 1, 4, 'G').rect(9, 0, 3, 2, 'M').rect(7, 18, 8, 2, 'S').rect(9, 20, 4, 1, 'C').rect(10, 21, 2, 1, 'P').outline());
const VEST_ACTIVE = 7, VEST_RECHARGE = 20;
// Пока работает щит, отсчёт восстановления ещё не начался.
function tickAbility(player, dt) {
  const armor = player.buffs ? player.buffs.armor : player.armor;
  if (armor > 0) {
    const left = armor - dt;
    if (player.buffs) player.buffs.armor = left < 1e-8 ? 0 : left;
    else player.armor = left < 1e-8 ? 0 : left;
    dt = Math.max(0, -left);
  }
  player.cd -= dt;
  if (player.cd < 1e-8) player.cd = 0;
}
function vestLabel(armor, cd) {
  return armor > 0 ? 'ЩИТ ' + Math.ceil(armor - 1e-8) + ' С' : cd > 0 ? 'КД ' + Math.ceil(cd - 1e-8) + ' С' : 'БРОНЯ';
}
