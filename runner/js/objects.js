// Спрайты препятствий, подарков и предметов окружения
const GIFT_COLORS = [['R', 'V', 'P'], ['S', 'N', 'I'], ['O', 'V', 'P'], ['M', 'T', 'R']];
GIFT_COLORS.forEach(([c, s, b], i) => Sprites.def('gift_0' + (i + 1), 15, 16, g => {
  g.rect(2, 6, 11, 9, c).rect(2, 6, 2, 9, s).rect(2, 13, 11, 2, s).rect(1, 5, 13, 3, c).rect(1, 7, 13, 1, s);
  g.rect(6, 5, 3, 10, b).rect(3, 2, 3, 2, b).rect(9, 2, 3, 2, b).rect(5, 3, 5, 2, b).set(3, 4, b).set(11, 4, b);
  g.outline();
}));
Sprites.def('icon_gift', 11, 11, g => g.rect(1, 4, 9, 6, 'R').rect(1, 8, 9, 2, 'V').rect(4, 3, 3, 7, 'P').rect(2, 1, 2, 2, 'P').rect(7, 1, 2, 2, 'P').outline());
Sprites.def('icon_heart', 11, 10, g => g.art(['.RR...RR.', 'RWRR.RRRR', 'RRRRRRRRR', '.RRRRRRV.', '..RRRRV..', '...RRV...', '....V....'], 1, 1).outline());
Sprites.def('icon_heart_empty', 11, 10, g => g.art(['.NN...NN.', 'NNNN.NNNN', 'NNNNNNNNN', '.NNNNNNN.', '..NNNNN..', '...NNN...', '....N....'], 1, 1).outline());
Sprites.def('obstacle_snowman', 22, 32, g => {
  g.disc(10, 24, 7, 'W', 6).disc(10, 13, 5, 'W', 5);
  g.rect(12, 26, 4, 2, 'L').rect(7, 28, 8, 2, 'L').rect(13, 15, 2, 2, 'L');
  g.rect(6, 2, 9, 6, 'N').rect(4, 7, 13, 2, 'N').rect(6, 5, 9, 2, 'R');
  g.set(8, 12, 'K').set(12, 12, 'K').rect(5, 13, 5, 1, 'O').rect(6, 17, 9, 2, 'R').rect(12, 19, 2, 4, 'R').set(9, 22, 'K').set(9, 25, 'K');
  g.outline();
});
Sprites.def('obstacle_tree', 22, 32, g => { paintTree(g, 10, 31, 29); g.outline(); });
Sprites.def('obstacle_ice', 24, 22, g => {
  g.rect(3, 4, 18, 17, 'T').rect(5, 2, 13, 3, 'C').rect(2, 7, 20, 14, 'T').rect(3, 4, 16, 4, 'C').rect(2, 7, 9, 13, 'M').rect(16, 9, 5, 12, 'D');
  g.rect(5, 9, 2, 5, 'W').rect(8, 9, 1, 3, 'W').rect(13, 13, 4, 1, 'M').rect(5, 2, 8, 1, 'W').outline();
});
Sprites.def('obstacle_snowdrift', 30, 14, g => {
  g.disc(9, 11, 7, 'W', 6).disc(18, 11, 8, 'W', 9).disc(24, 12, 4, 'W', 4).rect(20, 9, 5, 4, 'L').rect(5, 11, 20, 2, 'L').rect(2, 12, 26, 1, 'L').outline();
  g.rect(0, 13, 30, 1, null);
});
Sprites.def('obstacle_icicles', 60, 66, g => {
  g.rect(3, 4, 4, 62, 'O').rect(53, 4, 4, 62, 'O').rect(5, 4, 2, 62, 'V').rect(55, 4, 2, 62, 'V');
  g.rect(1, 6, 58, 6, 'O').rect(1, 10, 58, 2, 'V').rect(0, 2, 60, 5, 'W').rect(4, 0, 50, 3, 'W');
  for (let x = 9; x < 51; x += 6) {
    const h = 34 + (x * 7 % 6);
    for (let y = 0; y < h; y++) { const w = Math.ceil((1 - y / h) * 5); g.rect(x + (5 - w) / 2, 12 + y, w, 1, y < 5 ? 'W' : 'G').set(x + (5 - w) / 2, 12 + y, 'W'); }
  }
  for (let x = 4; x < 56; x += 5) g.set(x, 11 + x % 2, ['R', 'P', 'M'][x % 3]);
  g.outline();
});
Sprites.def('platform', 48, 12, g => {
  g.rect(1, 3, 46, 5, 'O').rect(1, 6, 46, 3, 'V').rect(1, 1, 46, 3, 'W');
  for (let x = 3; x < 46; x += 6) g.rect(x, 4, 2, 1 + x % 3, 'W').rect(x + 3, 9, 1, 1, 'L');
  g.outline();
});
Sprites.def('sign', 20, 22, g => g.rect(9, 9, 3, 13, 'V').rect(2, 3, 16, 9, 'O').rect(2, 10, 16, 2, 'V').rect(2, 2, 16, 2, 'W').rect(5, 6, 10, 1, 'V').rect(5, 8, 7, 1, 'V').outline());

class Ent {
  constructor(x, y, w, h) { this.x = x; this.y = y; this.w = w; this.h = h; this.vx = 0; this.vy = 0; this.dead = false; this.t = Math.random() * 6; this.flash = 0; }
  box() { return { x: this.x - this.w / 2, y: this.y - this.h, w: this.w, h: this.h }; }
  update(dt) { this.t += dt; }
}
class Gift extends Ent {
  constructor(x, y, n) { super(x, y, 15, 18); this.n = 1 + (n % 4); this.phys = false; }
  update(dt, g) {
    this.t += dt;
    if (this.phys) { this.vy += 600 * dt; moveBody(this, dt, g.level); if (this.ground) this.vx *= 0.9; if (this.y > GROUND + 60) this.dead = true; }
    if (this.pull) {
      const k = 1 - Math.exp(-14 * dt);
      this.x += (g.player.x + g.auto / 14 - this.x) * k;
      this.y += (g.player.y - 8 - this.y) * k;
    }
    const mg = (g.player.shoes.magnet || 0) + ((PETS[Save.data.pet] || {}).magnet || 0); if (mg && Math.hypot(g.player.x - this.x, g.player.y - 10 - this.y) < mg + 20) { this.x += (g.player.x - this.x) * dt * 10; this.y += (g.player.y - this.y) * dt * 10; }
    if (!(this.wait > 0) && overlap(this.box(), g.player.box())) { this.dead = true; g.addGift(1, this.x, this.y - 8); }
    this.wait -= dt;
  }
  draw(ctx) { Sprites.draw(ctx, 'gift_0' + this.n, this.x, this.y + (this.phys ? 1 : Math.sin(this.t * 4) * 2)); }
}
const OBSTACLES = {
  snowman: { w: 12, h: 25, hp: 2 }, tree: { w: 9, h: 25, hp: 3 }, snowdrift: { w: 20, h: 8, hp: 1 },
  ice: { w: 18, h: 16, hp: 99 }, icicles: { w: 46, h: 36, hp: 99, lift: 15 },
};
class Obstacle extends Ent {
  constructor(kind, x, y = GROUND) { const o = OBSTACLES[kind]; super(x, y, o.w, o.h); this.kind = kind; this.hp = o.hp; this.lift = o.lift || 0; this.breakable = o.hp < 99; }
  box() { return { x: this.x - this.w / 2, y: this.y - this.h - this.lift, w: this.w, h: this.h }; }
  update(dt, g) { this.t += dt; this.flash -= dt; if (overlap(this.box(), g.player.box())) { if (g.player.flow > 0 && this.breakable) this.hit(9, g); else g.hurt(this, 'obstacle'); } }
  hit(dmg, g) {
    if (!this.breakable) return;
    this.hp -= dmg; this.flash = 0.1;
    if (this.hp <= 0) { this.dead = true; g.dust(this.x, this.y - 10, 12, this.kind === 'tree' ? 'M' : 'W'); }
  }
  draw(ctx) { Sprites.draw(ctx, 'obstacle_' + this.kind, this.x, this.y + 2, { flash: this.flash > 0 }); }
}
class Sign extends Ent {
  constructor(x, text) { super(x, GROUND, 90, 60); this.text = text; }
  update(dt, g) { this.near = overlap(this.box(), g.player.box()); }
  draw(ctx) { Sprites.draw(ctx, 'sign', this.x, this.y + 1); }
  overlay(ctx) { if (this.near) UI.bubble(ctx, this.text, this.x, this.y - 58); }
}

if (typeof module !== 'undefined') Object.assign(globalThis, { GIFT_COLORS });
