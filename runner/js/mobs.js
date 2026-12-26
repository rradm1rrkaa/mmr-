// Мобы и снежки. Моба можно закидать снежками, затоптать сверху или обойти.
const MOBS = {
  slime: { w: 14, h: 12, hp: 2, drop: 1 }, penguin: { w: 12, h: 19, hp: 2, drop: 1 },
  crow: { w: 16, h: 9, hp: 1, drop: 1, high: true }, courier: { w: 20, h: 26, hp: 3, drop: 3 },
};
class Mob extends Ent {
  constructor(kind, x, y = GROUND) {
    const m = MOBS[kind]; super(x, y, m.w, m.h);
    this.kind = kind; this.hp = m.hp; this.drop = m.drop; this.high = m.high; this.isMob = true; this.dir = -1; this.wait = 0.4; this.slide = 0; this.ground = true;
  }
  edge(g) { const x = this.x + this.dir * 14; return !g.level.solids.some(s => s.x <= x && s.x + s.w >= x && s.y >= this.y - 3 && s.y < this.y + 20); }
  update(dt, g) {
    if (this.ice > 0) { this.ice -= dt; return; }
    this.t += dt; this.flash -= dt; this.wait -= dt;
    const p = g.player, d = p.x - this.x;
    if (this.kind === 'crow') { this.x -= 74 * dt; this.y = this.baseY = this.baseY || this.y; this.y += Math.sin(this.t * 3) * 2; }
    else {
      if (this.kind === 'slime' && this.ground) {
        this.vx = 0;
        if (this.wait <= 0 && Math.abs(d) < 170) { this.dir = Math.sign(d) || -1; this.wait = 0.8; if (!this.edge(g)) { this.vx = this.dir * 48; this.vy = -170; this.ground = false; } }
      }
      if (this.kind === 'penguin') {
        if (this.slide > 0) { this.slide -= dt; this.vx = this.dir * 135; if (this.slide <= 0) this.wait = 1.4; }
        else { this.vx = this.dir * 20; if (this.wait <= 0 && Math.abs(d) < 120 && Math.abs(p.y - this.y) < 40) { this.dir = Math.sign(d) || -1; this.slide = 0.9; g.sfx('slide'); } }
        this.h = this.slide > 0 ? 10 : 19;
        if (this.ground && this.edge(g)) { this.dir *= -1; this.slide = 0; this.wait = 1; this.vx = 0; }
      }
      if (this.kind === 'courier') { this.vx = this.dir * 125; if (!this.honk && Math.abs(d) < 190) { this.honk = 1.2; g.sfx('honk'); } if (this.ground && this.edge(g)) this.vy = -260; if (this.honk > 0) this.honk -= dt; }
      this.vy += GRAVITY * dt; moveBody(this, dt, g.level);
      if (this.wall && this.kind !== 'courier') this.dir = -this.wall;
      if (this.wall && this.kind === 'courier') this.vy = -240;
      if (this.y > GROUND + 60) { this.dead = true; return; }
    }
    if (this.x < g.cam - 110) this.dead = true;
    if (!overlap(this.box(), p.box())) return;
    if (p.flow > 0) return this.hit(9, g);
    if (p.vy > 40 && p.y < this.y - this.h + 11) { p.vy = -235; p.bounced = true; p.jumps = 0; g.sfx('stomp'); this.hit(3, g); }
    else g.hurt(this, 'mob');
  }
  hit(dmg, g) {
    this.hp -= dmg; this.flash = 0.1; g.sfx('hit');
    g.text(String(dmg), this.x, this.y - this.h - 6, 'W');
    if (this.hp > 0 || this.dead) return;
    this.dead = true; g.kills++; g.dust(this.x, this.y - 8, 14, this.kind === 'crow' ? 'S' : 'W');
    g.dropGifts(this.drop, this.x, this.y - 6);
  }
  draw(ctx) {
    const f = 1 + Math.floor(this.t * (this.kind === 'courier' ? 12 : 6)) % 2;
    const n = this.kind === 'penguin' && this.slide > 0 ? 'mob_penguin_slide' : this.kind === 'slime' ? 'mob_slime_' + (this.ground ? 1 : 2) : `mob_${this.kind}_${f}`;
    Sprites.draw(ctx, n, this.x, this.y + 2, { flip: this.dir > 0, flash: this.flash > 0 });
  }
  overlay(ctx) {
    if (this.ice > 0) {
      ctx.save(); ctx.globalAlpha = 0.6;
      UI.frame(ctx, this.x - this.w / 2 - 3, this.y - this.h - 4, this.w + 6, this.h + 6, 'C', 'W');
      UI.box(ctx, this.x - this.w / 2, this.y - this.h, 2, this.h / 2, 'W');
      ctx.restore();
      return;
    }
    if (this.honk > 0) UI.bubble(ctx, 'ДОРОГУ! ЗАКАЗ!', this.x, this.y - 38); }
}
class Snowball extends Ent {
  constructor(x, y, dir, dmg, opt = {}) {
    super(x, y, opt.word ? Font.width(opt.word) : 7, 7);
    this.vx = dir * (opt.speed || 270); this.vy = opt.vy ?? -20; this.dmg = dmg; this.life = opt.life || 0.85; this.opt = opt; this.seen = new Set();
  }
  update(dt, g) {
    this.life -= dt; this.vy += (this.opt.grav ?? 110) * dt; this.x += (this.vx + g.auto) * dt; this.y += this.vy * dt;
    const b = this.box();
    for (const e of g.ents) {
      if (e.dead || !e.hit || e === this || e.breakable === false || this.seen.has(e) || !overlap(b, e.box())) continue;
      this.seen.add(e); e.hit(this.dmg, g);
      if (!this.opt.pierce) this.life = 0;
    }
    if (g.level.solids.some(s => !s.oneway && overlap(b, s))) this.life = 0;
    if (this.life <= 0) { this.dead = true; g.dust(this.x, this.y - 3, 5); }
  }
  draw(ctx) { if (this.opt.word) Font.draw(ctx, this.opt.word, this.x, this.y - 7, { align: 'center', color: this.opt.color || 'P', shadow: 'K' }); else Sprites.draw(ctx, this.opt.sprite || 'shot_snowball', this.x, this.y); }
}
