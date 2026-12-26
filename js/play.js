// Игровая сцена: мир, камера, частицы
class Play {
  constructor() {
    this.player = new Player('zaya', null);
    this.level = { len: 2000, solids: [{ type: 'ground', x: -200, y: GROUND, w: 2400, h: 80 }] };
    this.cam = 0; this.parts = []; this.time = 0; this.hour = 6.4; this.nearDoor = null;
  }
  sfx() {}
  dust(x, y, n, c = 'W') {
    for (let i = 0; i < n; i++) this.parts.push({ x, y, vx: (Math.random() - 0.5) * 70, vy: -Math.random() * 50, t: 0.35, c, g: 160 });
  }
  update(dt) {
    this.time += dt;
    this.hour += dt * 0.2;
    this.player.update(dt, this);
    this.player.x = Math.max(8, Math.min(this.level.len - 8, this.player.x));
    this.updateParts(dt);
    const want = this.player.x - VIEW_W * 0.38 + this.player.dir * 14;
    this.cam += (want - this.cam) * Math.min(1, dt * 7);
    this.cam = Math.max(0, Math.min(this.level.len - VIEW_W, this.cam));
  }
  updateParts(dt) {
    for (const p of this.parts) { p.t -= dt; p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    this.parts = this.parts.filter(p => p.t > 0);
  }
  draw(ctx) {
    const cam = Math.round(this.cam);
    Background.draw(ctx, cam, this.hour, this.time);
    Background.water(ctx, this.time);
    ctx.save(); ctx.translate(-cam, 0);
    Background.ground(ctx, cam, this.level.solids);
    this.player.draw(ctx);
    this.drawParts(ctx);
    ctx.restore();
    Background.snow(ctx, 1 / 60, this.player.vx * 0.4);
    Background.shade(ctx, cam, this.hour);
    Background.lights(ctx, cam, this.hour);
  }
  drawParts(ctx) {
    for (const p of this.parts) { ctx.fillStyle = PAL[p.c] || p.c; const s = p.s || 2; ctx.fillRect(Math.round(p.x), Math.round(p.y), s, s); }
  }
}
