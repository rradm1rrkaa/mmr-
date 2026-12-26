const SNOWBALL_LIMIT = 10, SNOWBALL_COOLDOWN = 5;
// Физика и управление героем
const VIEW_W = 384, VIEW_H = 216, GROUND = 178;
const GRAVITY = 900, JUMP_V = 292;

class Player {
  constructor(heroId, hat) {
    this.heroId = heroId; this.hero = HEROES[heroId]; this.hat = hat;
    this.x = 60; this.y = GROUND; this.vx = 0; this.vy = 0; this.w = 10; this.h = 20;
    this.dir = 1; this.ground = true; this.coyote = 0; this.buffer = 0; this.anim = 0;
    this.crouching = false; this.inv = 0; this.hurtT = 0; this.jumps = 0; this.reload = 0; this.snowballs = SNOWBALL_LIMIT;
    this.cd = 0; this.brat = 0; this.flow = 0; this.guardT = 0; this.bubble = null;
    this.bonus = 0; this.armor = this.rapid = this.rainbow = 0;
    this.hearts = this.maxHearts; this.board = null; this.boardCd = 0; this.shoes = SHOES[Save.data.shoes] || {};
  }
  get extra() { return nyOn(this.heroId) ? HATS.santa : (this.hat && HATS[this.hat]) || {}; }
  get speedStat() { return this.hero.speed + (this.extra.speed || 0); }
  get power() { return (this.hero.power + (this.extra.power || 0)) * (this.brat > 0 ? 3 : 1) * (this.rainbow > 0 ? 2 : 1); }
  get maxHearts() { return 3; }
  // переодевание в ларьке посреди уровня
  wear(heroId, hat) {
    const lost = this.maxHearts - this.hearts;
    if (heroId !== this.heroId) { this.brat = this.flow = 0; this.cd = Math.max(this.cd, 3); }
    this.heroId = heroId; this.hero = HEROES[heroId]; this.hat = hat; this.hearts = Math.max(1, this.maxHearts - lost);
  }
  get maxSpeed() { return this.speedStat * 5 * (this.flow > 0 ? 1.5 : 1); }
  box() { return { x: this.x - this.w / 2, y: this.y - this.h, w: this.w, h: this.h }; }

  update(dt, g) {
    for (const key of ['rapid', 'rainbow']) this[key] = Math.max(0, this[key] - dt);
    if (this.rainbow > 0) {
      if (this.rainbow <= 4 && this.rainbow + dt > 4) g.heal(1);
      g.parts.push({ x: this.x, y: this.y - Math.random() * 22, vx: 0, vy: -15, t: 0.3, c: HUES[Math.floor(this.rainbow * 10) % 8] });
    }
    const stun = this.hurtT > 0;
    let ax = 0;
    if (!stun) ax = (Input.down('right') ? 1 : 0) - (Input.down('left') ? 1 : 0);
    this.crouching = this.ground && Input.down('down') && !stun;
    this.h = this.crouching ? 11 : 20;
    if (ax) this.dir = ax;
    let target = ax * this.maxSpeed * (this.crouching ? 0.55 : 1);
    if (g.auto) { target = g.auto + ax * 45 + (this.flow > 0 ? 50 : this.rainbow > 0 ? 35 : 0); this.dir = 1; }   // забег: мир гонит вперёд сам
    const acc = this.ground ? 900 : 620;
    if (!stun) this.vx += Math.max(-acc * dt, Math.min(acc * dt, target - this.vx));

    // прыжок: буфер нажатия, запас на краю и высота по удержанию
    const jumpKey = Input.pressed('jump') || (Input.pressed('up') && !g.nearDoor);
    if (jumpKey) this.buffer = 0.12; else this.buffer -= dt;
    this.coyote = this.ground ? 0.09 : this.coyote - dt;
    if (this.ground) this.jumps = 0;
    if (this.buffer > 0 && !stun) {
      if (this.coyote > 0) this.doJump(g, JUMP_V);
      else if (this.jumps < this.hero.jump) { this.jumps++; this.doJump(g, JUMP_V * 0.85); }
    }
    if (this.vy < -110 && !Input.down('jump') && !Input.down('up') && !this.bounced) this.vy = -110;
    if (this.vy >= 0) this.bounced = false;
    this.vy = Math.min(this.vy + GRAVITY * dt, 420);

    this.reload = Math.max(0, this.reload - dt);
    if (this.reload < 1e-8) {
      this.reload = 0;
      if (!this.snowballs) this.snowballs = SNOWBALL_LIMIT;
    }
    tickAbility(this, dt); this.guardT -= dt; this.brat -= dt; this.flow -= dt;
    if (this.bubble && (this.bubble.t -= dt) <= 0) this.bubble = null;
    this.boardCd -= dt; if (this.board && (this.board.t -= dt) <= 0) { this.board = null; this.boardCd = 20; }
    if (Input.pressed('board')) { const b = BOARDS[Save.data.board]; if (b && !this.board && this.boardCd <= 0) { this.board = { t: b.time * Meta.bonus(), id: Save.data.board }; g.sfx('slide'); } else g.sfx('no'); }
    if (Input.pressed('ability') && !stun) { if (this.cd <= 0) { this.cd = this.heroId === 'vest' ? VEST_RECHARGE : ABILITY_CD; ABILITIES[this.heroId](this, g); } else g.sfx('no'); }
    if (this.flow > 0) { this.inv = Math.max(this.inv, 0.05); g.parts.push({ x: this.x - this.dir * 6, y: this.y - 4 - Math.random() * 18, vx: -this.dir * 60, vy: 0, t: 0.35, c: ['M', 'P', 'R'][Math.floor(Math.random() * 3)], s: 3 }); }
    if (this.brat > 0 && Math.random() < 0.3) g.parts.push({ x: this.x + (Math.random() - 0.5) * 16, y: this.y - Math.random() * 24, vx: 0, vy: -40, t: 0.4, c: 'P' });
    if ((Input.pressed('fire') || Input.down('fire')) && this.reload <= 0 && !stun) this.fire(g);

    const wasAir = !this.ground;
    moveBody(this, dt, g.level);
    if (wasAir && this.ground) g.dust(this.x, this.y, 3);
    this.inv -= dt; this.hurtT -= dt;
    this.anim += Math.abs(this.vx) > 12 ? dt * Math.abs(this.vx) / 9 : dt * 2.2;
  }
  doJump(g, v) {
    this.vy = -v * (1 + (this.shoes.jump || 0)); this.ground = false; this.coyote = 0; this.buffer = 0;
    g.dust(this.x, this.y, 4); g.sfx('jump');
  }
  fire(g) {
    if (this.reload > 0 || !this.snowballs) return;
    this.reload = --this.snowballs ? (this.rapid > 0 ? 0.15 : 0.3) : SNOWBALL_COOLDOWN; g.sfx('throw');
    g.ents.push(new Snowball(this.x + this.dir * 9, this.y - (this.crouching ? 3 : 9), this.dir, this.power, this.brat > 0 ? { word: 'БРАТ', pierce: true, life: 1.1 } : {}));
  }
  frame() {
    if (this.hurtT > 0) return 'hurt';
    if (!this.ground) return 'jump';
    if (this.crouching) return 'crouch';
    if (Math.abs(this.vx) > 12) return 'run_' + (1 + Math.floor(this.anim) % 4);
    return 'idle_' + (1 + Math.floor(this.anim) % 2);
  }
  draw(ctx) {
    if (this.armor > 0) {
      ctx.save(); ctx.globalAlpha = 0.36;
      UI.frame(ctx, this.x - 14, this.y - 34, 28, 37, 'C', 'W');
      ctx.restore();
    }
    if (this.inv > 0 && this.flow <= 0 && this.hurtT <= 0 && Math.floor(this.inv * 14) % 2) return;
    Sprites.draw(ctx, heroSprite(this.heroId, this.frame(), this.hat), this.x, this.y + 2 - (this.board ? 4 : 0), { flip: this.dir < 0 });
    if (this.board) Sprites.draw(ctx, 'board_' + this.board.id, this.x, this.y + 3);
    if (Save.data.pet) Sprites.draw(ctx, petSprite(Save.data.pet, this.anim * 0.3), this.x - 26, this.y + 1 - (['spirit', 'dragon', 'robo'].includes(Save.data.pet) ? 24 : 0));
  }
}

const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

// Движение с коллизиями: solids твёрдые, oneway держат только сверху
function moveBody(b, dt, level) {
  const near = level.solids.filter(s => s.x < b.x + 60 && s.x + s.w > b.x - 60);
  b.x += b.vx * dt;
  b.wall = 0;
  for (const s of near) {
    if (s.oneway) continue;
    const r = { x: b.x - b.w / 2, y: b.y - b.h, w: b.w, h: b.h - 0.01 };
    if (!overlap(r, s)) continue;
    if (b.y - s.y < 4 && b.vy >= 0) continue;      // мелкая ступенька
    b.wall = b.x < s.x + s.w / 2 ? 1 : -1;
    b.x = b.wall > 0 ? s.x - b.w / 2 : s.x + s.w + b.w / 2;
    b.vx = 0;
  }
  const oldY = b.y;
  b.y += b.vy * dt;
  b.ground = false;
  for (const s of near) {
    if (b.x + b.w / 2 <= s.x || b.x - b.w / 2 >= s.x + s.w) continue;
    if (b.vy >= 0 && oldY <= s.y + 4 && b.y >= s.y) { b.y = s.y; b.vy = 0; b.ground = true; b.on = s; }
    else if (!s.oneway && b.vy < 0 && oldY - b.h >= s.y + s.h - 1 && b.y - b.h < s.y + s.h) { b.y = s.y + s.h + b.h; b.vy = 0; }
  }
}
