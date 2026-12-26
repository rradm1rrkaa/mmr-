// Коронные приёмы героев
const ABILITY_CD = 12;
const ABILITIES = {
  danila(p, g) {
    for (const e of g.ents) if (e instanceof RunnerHelper) e.dead = true;
    g.ents.push(new RunnerHelper(p));
    g.sfx('magic');
  },
  zaya(p, g) { g.text('ХРУСТЬ!', p.x, p.y - 40, 'O'); for (let i = -3; i <= 3; i++) g.ents.push(new Snowball(p.x + p.dir * 8, p.y - 9, p.dir, p.power, { sprite: 'shot_carrot', vy: i * 32 - 10, grav: 0, pierce: true })); g.sfx('throw'); },
  macan(p, g) { p.brat = 6; p.bubble = { s: 'БРАТ.', t: 1.6 }; g.sfx('brat'); g.dust(p.x, p.y - 14, 16, 'Y'); },
  madk1d(p, g) { p.flow = 4; p.bubble = { s: 'ФЛОУ!', t: 1 }; g.sfx('flow'); },
  shlepa(p, g) {
    g.sfx('slap'); g.shake = 0.4; g.text('ШЛЁП!', p.x, p.y - 42, 'P');
    pawStrike(g, p.x, p.y);
    for (const e of [...g.ents]) if (!e.dead && Math.hypot(e.x - p.x, e.y - p.y) < 110) { if (e.foe) e.dead = true; else if (e.hit && e.breakable !== false) e.hit(6, g); }
  },
  capy(p, g) { g.slowT = 5; p.bubble = { s: 'ЧИЛЛ.', t: 1.4 }; if (p.hearts < p.maxHearts) g.heal(1); g.sfx('chill'); },
};

// Урон от волны проходит по каждому объекту один раз.
class SoundWave extends Ent {
  constructor(p) {
    super(p.x, p.y - 12, 1, 1);
    this.radius = 0;
    this.damage = 3 * p.power;
    this.seen = new Set();
  }
  update(dt, g) {
    this.radius += 340 * dt;
    for (const e of [...g.ents]) {
      if (e.dead || !e.hit || e.breakable === false || this.seen.has(e)) continue;
      if (Math.hypot(e.x - this.x, e.y - e.h / 2 - this.y) > this.radius + e.w / 2) continue;
      this.seen.add(e);
      e.hit(this.damage, g);
    }
    this.dead = this.radius >= 160;
  }
  draw(ctx) {
    for (let n = 0; n < 3; n++) {
      const r = this.radius - n * 10;
      if (r <= 0) continue;
      for (let i = 0; i < 96; i++) {
        const a = i * Math.PI / 48;
        UI.box(ctx, this.x + Math.cos(a) * r, this.y + Math.sin(a) * r, 2, 2, ['C', 'W', 'M'][n]);
      }
    }
  }
}

class RunnerRocket extends Ent {
  constructor(p, angle) {
    super(p.x, p.y - 12, 8, 6);
    this.vx = Math.cos(angle) * 310;
    this.vy = Math.sin(angle) * 310;
    this.life = 1.1;
    this.damage = 2 * p.power;
  }
  update(dt, g) {
    this.x += (g.auto + this.vx) * dt;
    this.y += this.vy * dt;
    this.life -= dt;
    const targets = g.ents.filter(e => e.hit && !e.dead && e.breakable !== false);
    if (this.life > 0 && this.y < GROUND && !targets.some(e => overlap(this.box(), e.box()))) return;
    this.dead = true;
    g.dust(this.x, this.y, 16, 'O');
    for (const e of targets) if (Math.hypot(e.x - this.x, e.y - e.h / 2 - this.y) < 40) e.hit(this.damage, g);
  }
  draw(ctx) {
    for (let i = -4; i <= 3; i++) UI.box(ctx, this.x + i * this.vx / 160, this.y + i * this.vy / 160, 3, 3,
      i < -2 ? 'O' : i < 0 ? 'P' : i < 3 ? 'W' : 'R');
  }
}

Object.assign(ABILITIES, {
  vest(p, g) { p.armor = VEST_ACTIVE; g.sfx('guard'); },
  hoodie(p, g) { g.ents.push(new SoundWave(p)); g.sfx('wave'); },
  blond(p, g) {
    p.snowballs = SNOWBALL_LIMIT;
    p.reload = 0;
    p.rapid = 8;
    g.sfx('gift');
  },
  fur(p, g) {
    g.sfx('ice');
    for (const e of g.ents) {
      if (e.x < g.cam || e.x > g.cam + VIEW_W || e.dead) continue;
      if (e.isMob) { e.ice = 4; g.dust(e.x, e.y - 8, 8, 'C'); }
      if (e instanceof Gift) e.pull = true;
    }
  },
  chroma(p, g) { p.rainbow = 8; g.heal(1); },
  punk(p, g) {
    const mouse = Input.mouse;
    const angle = mouse.x < 0 ? 0 : Math.atan2(mouse.y - p.y + 12, mouse.x + g.cam - p.x);
    for (let i = -2; i <= 2; i++) g.ents.push(new RunnerRocket(p, angle + i * 0.12));
    g.sfx('rocket');
  },
});

class RunnerHelper extends Ent {
  constructor(p) {
    super(p.x - 22, p.y - 38, 12, 12);
    this.life = 15;
    this.shot = 0.2;
    this.heal = 5;
    this.hint = 0;
  }
  update(dt, g) {
    if (this.dead) return;
    this.life -= dt;
    if (this.life < 1e-8) {
      this.dead = true;
      g.dust(this.x, this.y, 8, 'M');
      return;
    }
    const p = g.player;
    this.x = p.x - 20;
    this.y = p.y - 40 + Math.sin(g.time * 4) * 3;
    if ((this.heal -= dt) <= 0 && p.hearts < p.maxHearts) {
      g.heal(1);
      this.heal = 5;
    }
    let target = null, distance = 240;
    for (const e of g.ents) {
      if (e.dead || !e.hit || e.breakable === false || e.x <= p.x) continue;
      if (e.x - p.x < distance) { target = e; distance = e.x - p.x; }
    }
    this.hint -= dt;
    if (this.hint <= 0) {
      const edge = g.level.solids.find(s => s.type === 'ground' && s.x <= p.x && s.x + s.w >= p.x);
      const duck = g.ents.some(e => e.kind === 'icicles' && e.x > p.x && e.x - p.x < g.auto);
      if (edge && edge.x + edge.w - p.x < g.auto || duck || target) {
        this.message = duck ? 'ПРИСЯДЬ!' : edge && edge.x + edge.w - p.x < g.auto ? 'ПРЫГАЙ!' : 'ПРИКРОЮ!';
        this.hint = 2;
      }
    }
    if ((this.shot -= dt) > 0 || !target) return;
    const angle = Math.atan2(target.y - target.h / 2 - this.y, target.x - this.x);
    g.ents.push(new Snowball(this.x, this.y, 1, p.power, {
      word: '01', color: 'M', grav: 0, speed: 360 * Math.cos(angle), vy: 360 * Math.sin(angle),
    }));
    this.shot = 0.45;
    g.sfx('tick');
  }
  draw(ctx) { Sprites.draw(ctx, 'helper', this.x, this.y + 12); }
  overlay(ctx) {
    if (this.hint > 1) UI.bubble(ctx, this.message, this.x, this.y - 16, 'C');
  }
}
