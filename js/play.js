// Игровая сцена: мир, камера, частицы
class Play {
  constructor() {
    this.player = new Player('zaya', null);
    this.level = { len: 2000, solids: [{ x: -200, y: GROUND, w: 2400, h: 80 }] };
    this.cam = 0; this.parts = []; this.time = 0; this.nearDoor = null;
  }
  sfx() {}
  dust(x, y, n, c = 'W') {
    for (let i = 0; i < n; i++) this.parts.push({ x, y, vx: (Math.random() - 0.5) * 70, vy: -Math.random() * 50, t: 0.35, c, g: 160 });
  }
  update(dt) {
    this.time += dt;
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
    ctx.fillStyle = PAL.G; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = PAL.W; ctx.fillRect(0, GROUND - 2, VIEW_W, 40);
    ctx.save(); ctx.translate(-Math.round(this.cam), 0);
    this.player.draw(ctx);
    this.drawParts(ctx);
    ctx.restore();
  }
  drawParts(ctx) {
    for (const p of this.parts) { ctx.fillStyle = PAL[p.c] || p.c; const s = p.s || 2; ctx.fillRect(Math.round(p.x), Math.round(p.y), s, s); }
  }
}
