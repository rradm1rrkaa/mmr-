// Автопилот для проверки проходимости. Подключается вручную из консоли:
//   const s = document.createElement('script'); s.src = 'tools/bot.js'; document.head.append(s)
//   Bot.run(60)  прогоняет до 60 секунд игры мгновенно
const Bot = {
  hold(a, on) { on ? Input.press(a, 'bot') : Input.release(a, 'bot'); },
  think() {
    const g = Game.top, p = g.player, v = Math.max(60, g.auto || p.maxSpeed);
    const near = (e, a, b) => e.x > p.x + a && e.x < p.x + b;
    const danger = g.ents.find(e => ((e instanceof Obstacle && e.kind !== 'icicles') || e.isMob) && !e.high && e.y > p.y - 24 && near(e, -4, v * 0.26 + e.w / 2 + (e.isMob ? 14 : 0)));
    const ice = g.ents.find(e => ((e instanceof Obstacle && e.kind === 'icicles') || e.high) && Math.abs(e.x - p.x) < 40 + (e.high ? 20 : 0));
    const wall = g.level.solids.find(s => s.type === 'ice' && s.x > p.x && s.x < p.x + 20 && s.y < p.y - 2);
    const foot = x => g.level.solids.some(s => s.x <= x && s.x + s.w >= x && s.y >= p.y - 4);
    const edge = p.ground && !foot(p.x + 9);
    const land = !p.ground && p.vy > 60 && !foot(p.x) && !foot(p.x + 14);
    this.hold('right', true); this.hold('down', !!ice && p.ground);
    const j = (p.ground && !ice && (danger || wall || edge)) || (land && p.jumps < 1 && p.y > GROUND - 30);
    if (j) { this.hold('jump', false); this.hold('jump', true); this.t = 0.4; }
    this.t -= 1 / 60; if (this.t <= 0) this.hold('jump', false);
    const mob = g.ents.find(e => e.isMob && near(e, 0, 130));
    this.hold('fire', !!mob);
  },
  run(sec, stop = () => false) {
    const log = [];
    let h = Game.top.player && Game.top.player.hearts;
    for (let i = 0; i < sec * 60; i++) {
      const g = Game.top; if (!(g instanceof Play) || stop(g)) break;
      this.think(); Game.step();
      if (g.player.hearts < h) log.push(`x=${Math.round(g.player.x)} y=${Math.round(g.player.y)} t=${g.time.toFixed(1)} ${g.lastHurt || ''}`);
      h = g.player.hearts;
    }
    ['right', 'left', 'jump', 'down', 'fire'].forEach(a => this.hold(a, false));
    return { scene: Game.top.constructor.name, x: Game.scenes[0].player && Math.round(Game.scenes[0].player.x), log };
  },
};
// Простой боец: держит дистанцию, стреляет, прыгает от снарядов. Хватает, чтобы проверить весь сценарий боя.
Bot.fight = function (sec) {
  const g0 = Game.top; let hits = 0, h = g0.player.hearts; const by = {};
  let i = 0;
  for (; i < sec * 60 && Game.top === g0 && !g0.bossTimer; i++) {
    const p = g0.player, b = g0.boss, far = Math.abs(b.x - p.x);
    const foe = g0.ents.find(e => (e.foe || e.isMob) && Math.abs(e.x - p.x) < 34 + e.w / 2 && Math.abs(e.y - p.y) < 40 && (e.vx * (p.x - e.x) >= 0));
    const warn = g0.ents.find(e => (e instanceof Warn && e.time < 0.2 || e instanceof Spikes) && Math.abs(e.x - p.x) < e.w / 2 + 8);
    const high = foe && foe.word && foe.y < GROUND - 10;
    this.hold('down', !!high);
    const toB = Math.sign(b.x - p.x) || 1; let mv = far > 130 ? toB : far < 80 ? -toB : 0;
    if (p.x < 40 && mv < 0) mv = toB; if (p.x > 344 && mv > 0) mv = toB;
    if (!mv && p.dir !== toB) mv = toB;
    this.hold('right', mv > 0); this.hold('left', mv < 0);
    if (((foe && !high) || warn || (far < 50 && p.ground)) && (p.ground || (p.vy > 0 && p.jumps < 1))) { this.hold('jump', false); this.hold('jump', true); this.t = 0.4; }
    this.t -= 1 / 60; if (this.t <= 0) this.hold('jump', false);
    this.hold('fire', true); this.hold('ability', p.cd <= 0 && far < 150 && i % 2 === 0); Game.step();
    if (p.hearts < h) { hits += h - p.hearts; by[g0.lastHurt + (b.pose)] = (by[g0.lastHurt + (b.pose)] || 0) + 1; }
    h = p.hearts;
  }
  ['right', 'left', 'jump', 'down', 'fire', 'ability'].forEach(a => this.hold(a, false));
  return { time: Math.round(i / 6) / 10, hits, hp: g0.boss.hp, by };
};
// Вся история от меню до финала
Bot.story = function (limit = 60) {
  const out = [], tap = a => { Input.press(a, 'bot'); Game.step(); Input.release(a, 'bot'); Game.step(); };
  Game.go(new Title()); tap('ok');
  for (let n = 0, deaths = 0; n < 900 && deaths < limit && !(Game.top instanceof Ending); n++) {
    const g = Game.top;
    if (g instanceof Dialogue) tap('ok');
    else if (g instanceof GameOver) { deaths++; out.push('поражение'); for (let i = 0; i < 40; i++) Game.step(); tap('restart'); }
    else if (!(g instanceof Play)) { out.push('? ' + g.constructor.name); break; }
    else if (!g.started) Game.step();
    else if (g.boss) { const f = Bot.fight(60); if (f.time) out.push(`босс ${g.chapter + 1}: ${f.time} с, пропущено ${f.hits}, осталось ${f.hp}`); for (let i = 0; i < 300 && Game.top === g; i++) Game.step(); }
    else { const d = g.ents.find(e => e instanceof Door); const r = Bot.run(120, q => Math.abs(q.player.x - d.x) < 8 && q.player.ground); out.push(`глава ${g.chapter + 1}: ${DayCycle.clock(g.hour)}, подарков ${g.score}, пропущено ${r.log.length}`); if (Game.top === g) tap('up'); }
  }
  out.push(Game.top.constructor.name + ', в копилке ' + Save.data.bank);
  return out;
};
