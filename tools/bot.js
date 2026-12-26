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
