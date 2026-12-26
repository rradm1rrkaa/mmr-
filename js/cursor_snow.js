// Снежинки в координатах игрового экрана. Свой генератор не влияет на трассу.
const CursorSnow = {
  flakes: [],
  random: rng(2084),
  init(canvas) {
    let last;
    const reset = () => { last = null; };
    canvas.addEventListener('pointerleave', reset);
    window.addEventListener('blur', reset);
    canvas.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) * VIEW_W / rect.width;
      const y = (e.clientY - rect.top) * VIEW_H / rect.height;
      const now = performance.now();
      if (!last) { last = { x, y }; return; }
      const dx = x - last.x, dy = y - last.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 1) return;
      const count = Math.min(12, Math.ceil(distance / 5));
      for (let i = 0; i < count; i++) {
        const k = (i + 0.5) / count;
        this.flakes.push({
          x: last.x + dx * k, y: last.y + dy * k, born: now,
          drift: (this.random() - 0.5) * 14, life: 240 + this.random() * 180,
          star: this.random() < 0.16,
          color: ['#ffffff', '#a5ecff', '#bcbaff', '#77f4da'][Math.floor(this.random() * 4)],
        });
      }
      if (this.flakes.length > 48) this.flakes.splice(0, this.flakes.length - 48);
      last = { x, y };
    });
  },
  draw(ctx) {
    if (!this.flakes.length) return;
    const now = performance.now();
    ctx.save();
    let kept = 0;
    for (const f of this.flakes) {
      const age = (now - f.born) / f.life;
      if (age >= 1) continue;
      this.flakes[kept++] = f;
      const x = Math.round(f.x + f.drift * age), y = Math.round(f.y + 12 * age * age);
      ctx.fillStyle = f.color;
      ctx.globalAlpha = 0.85 * (1 - age);
      const size = age < 0.45 ? 2 : 1;
      if (f.star && age < 0.72) {
        ctx.fillRect(x - size, y, 2 * size + 1, 1);
        ctx.fillRect(x, y - size, 1, 2 * size + 1);
      } else ctx.fillRect(x, y, size, size);
    }
    this.flakes.length = kept;
    ctx.restore();
  },
};
