// Золотое сердце появляется на свободном участке трассы.
Sprites.def('gold_heart', 17, 16, (g) => {
  g.art(
    [
      '..OOO...OOO..',
      '.OYYYY.YYYYO.',
      'OYWWYYOYYYYYO',
      'OYWPYYYYYPYYO',
      'OYPYYYYPPYYYO',
      'OYYYYYPPYYYOO',
      '.OYYYPPYYYOO.',
      '..OYYYYYYOO..',
      '...OYYYYOO...',
      '....OYYOO....',
      '.....OOO.....',
      '......O......',
    ],
    2,
    2,
  ).outline();
});
class GoldenHeart extends Ent {
  constructor(x) {
    super(x, GROUND - 6, 17, 16);
  }
  update(dt, g) {
    this.t += dt;
    this.y = GROUND - 6 + 2 * Math.sin(this.t * 4);
    const p = g.player;
    if (this.dead || p.hearts >= p.maxHearts || !overlap(this.box(), p.box())) return;
    this.dead = true;
    g.heal(1);
    g.dust(this.x, this.y - 8, 12, 'P');
  }
  draw(ctx) {
    const y = Math.round(this.y);
    ctx.save();
    ctx.globalAlpha = 0.16 + 0.08 * Math.cos(this.t * 5);
    Sprites.draw(ctx, 'gold_heart', this.x, y + 4, { scale: 1.5 });
    ctx.restore();
    Sprites.draw(ctx, 'gold_heart', this.x, y);
    for (let i = 0; i < 3; i++) {
      const a = this.t * 2 + (i * Math.PI * 2) / 3;
      const x = this.x + Math.cos(a) * 12,
        sy = y - 8 + Math.sin(a) * 10;
      UI.box(ctx, x - 1, sy, 3, 1, 'P');
      UI.box(ctx, x, sy - 1, 1, 3, 'W');
    }
  }
}

// Короткий след хранится в мировых координатах, не зависит от скорости камеры.
const trailColors = {
  zaya: ['#ff9639', '#f8fff8'],
  madk1d: ['#f44074', '#61efbf'],
  capy: ['#cf8654', '#ffd18f'],
  macan: ['#96a4e6', '#ffe174'],
  shlepa: ['#f29045', '#fff3c0'],
  punk: ['#ff3645', '#ff8566'],
  danila: ['#85dbff', '#fffafa'],
  vest: ['#fb5060', '#fff0d2'],
  hoodie: ['#bc89ff', '#ffddfc'],
  fur: ['#ffb439', '#fff68a'],
  blond: ['#47e7b8', '#94feff'],
  chroma: ['#ff4050', '#ff9232', '#ffe049', '#6ee764', '#32ebff', '#6999ff', '#ba76ff', '#ff70ae'],
};
class RunnerTrail {
  constructor() {
    this.points = [];
    this.tick = 0;
  }
  update(p, dt) {
    for (const pt of this.points) pt.life -= dt;
    while (this.points.length && this.points[0].life <= 0) this.points.shift();
    const last = this.points[this.points.length - 1];
    if (Math.abs(p.vx) < 12 || p.hurtT > 0 || (last && Math.abs(last.x - p.x) < 4)) return;
    const colors = trailColors[p.heroId] || trailColors.danila;
    this.points.push({
      x: p.x,
      y: p.y - 3,
      dir: p.dir,
      life: 0.31,
      color: colors[this.tick++ % colors.length],
      phase: this.tick % 3,
    });
  }
  draw(ctx, id) {
    ctx.save();
    for (const pt of this.points) {
      ctx.globalAlpha = Math.min(1, pt.life * 4);
      const x = pt.x - pt.dir * 5,
        y = pt.y - (0.31 - pt.life) * (6 + pt.phase * 11);
      UI.box(ctx, x, y, 2, 2, pt.color);
      if (id === 'fur' || id === 'danila') {
        UI.box(ctx, x - 1, y, 4, 1, pt.color);
        UI.box(ctx, x, y - 1, 1, 4, pt.color);
      } else if (id === 'hoodie') {
        UI.box(ctx, x - 2, y + 2, 3, 1, pt.color);
        UI.box(ctx, x + 1, y - 1, 3, 1, pt.color);
      } else if (id === 'blond') {
        UI.box(ctx, x, y - 3, 1, 3, pt.color);
      } else UI.box(ctx, x - 2, y, 5, 1, pt.color);
    }
    ctx.restore();
  }
}
