// Интерфейс в стиле референса: тёмные панели со снегом, мятные и серые кнопки
const UI = {
  box(ctx, x, y, w, h, c) { ctx.fillStyle = PAL[c] || c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); },
  frame(ctx, x, y, w, h, fill, border) {
    this.box(ctx, x + 1, y, w - 2, h, border); this.box(ctx, x, y + 1, w, h - 2, border);
    this.box(ctx, x + 1, y + 1, w - 2, h - 2, fill);
  },
  panel(ctx, x, y, w, h, snow = true) {
    this.frame(ctx, x - 1, y - 1, w + 2, h + 2, 'K', 'K');
    this.frame(ctx, x, y, w, h, 'N', 'B');
    this.frame(ctx, x + 2, y + 2, w - 4, h - 4, 'N', 'K');
    if (!snow) return;
    this.box(ctx, x + 1, y - 2, w - 2, 4, 'W');
    for (let i = 2; i < w - 4; i += 3) {
      const n = (i * 13 + w) % 7;
      if (i < w * 0.3 || i > w * 0.7) this.box(ctx, x + i, y + 1, 3, n, n > 4 ? 'I' : 'W');
    }
    for (let i = 0; i < w * h / 900; i++) this.box(ctx, x + 6 + (i * 53) % (w - 12), y + 12 + (i * 31) % (h - 18), 1, 1, 'B');
  },
  button(ctx, b, hot) {
    const [f, hi, lo, tx] = b.off ? ['S', 'B', 'N', 'G'] : b.kind === 'alt' ? ['G', 'L', 'B', 'K'] : ['M', 'C', 'T', 'K'];
    const y = b.y + (hot ? -1 : 0);
    this.frame(ctx, b.x - 1, y - 1, b.w + 2, b.h + 3, 'K', hot ? 'W' : 'K');
    this.box(ctx, b.x, y, b.w, b.h, f); this.box(ctx, b.x + 1, y, b.w - 2, 1, hi); this.box(ctx, b.x, y + b.h - 2, b.w, 2, lo);
    Font.draw(ctx, b.label, b.x + b.w / 2, y + Math.floor((b.h - 7) / 2), { color: tx, align: 'center' });
    if (hot) { const o = Math.floor(Game.t * 4) % 2; Font.draw(ctx, '>', b.x - 9 + o, y + (b.h - 7) / 2, { color: 'P', shadow: 'K' }); }
  },
  bubble(ctx, text, x, y, color = 'W') {
    const lines = Font.wrap(text, 130), w = Math.max(...lines.map(l => Font.width(l))) + 10, h = lines.length * 9 + 7;
    x = Math.round(x - w / 2); y = Math.round(y - h);
    this.frame(ctx, x, y, w, h, color, 'K'); this.box(ctx, x + w / 2 - 2, y + h - 1, 5, 2, color); this.box(ctx, x + w / 2 - 1, y + h + 1, 3, 1, color); this.box(ctx, x + w / 2, y + h + 2, 1, 1, color);
    lines.forEach((l, i) => Font.draw(ctx, l, x + w / 2, y + 4 + i * 9, { color: 'K', align: 'center' }));
  },
  dim(ctx, a = 0.6) { ctx.globalAlpha = a; this.box(ctx, 0, 0, VIEW_W, VIEW_H, 'X'); ctx.globalAlpha = 1; },
  counter(ctx, x, y, n, icon = 'icon_gift') {
    const s = String(n).padStart(2, '0');
    this.frame(ctx, x, y, 24 + Font.width(s), 15, 'N', 'K');
    Sprites.draw(ctx, icon, x + 9, y + 13); Font.draw(ctx, s, x + 18, y + 4);
  },
};
// Список кнопок: клавиатура, мышь и касание
class Menu {
  constructor(items) { this.items = items; this.i = Math.max(0, items.findIndex(b => !b.off)); }
  update() {
    const inside = (p, b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
    if (Input.mouse.moved) { const n = this.items.findIndex(b => inside(Input.mouse, b)); if (n >= 0) this.i = n; }
    const move = (dx, dy) => {
      const a = this.items[this.i]; let best = -1, bd = 1e9;
      this.items.forEach((b, i) => {
        const x = b.x + b.w / 2 - a.x - a.w / 2, y = b.y + b.h / 2 - a.y - a.h / 2, f = x * dx + y * dy;
        if (i === this.i || f <= 2) return;
        const d = f + 3 * Math.abs(x * dy + y * dx); if (d < bd) { bd = d; best = i; }
      });
      if (best >= 0) { this.i = best; }
    };
    if (Input.pressed('left')) move(-1, 0); if (Input.pressed('right')) move(1, 0);
    if (Input.pressed('up')) move(0, -1); if (Input.pressed('down')) move(0, 1);
    let run = Input.pressed('ok') ? this.items[this.i] : null;
    if (Input.click) { const n = this.items.findIndex(b => inside(Input.click, b)); if (n >= 0) { this.i = n; run = this.items[n]; } }
    if (run && !run.off) { Game.sfx('ok'); run.act(); }
    return run;
  }
  draw(ctx) { this.items.forEach((b, i) => { if (!b.ghost) UI.button(ctx, b, i === this.i); }); }
}
const stack = (x, y, w, list, gap = 20) => list.map((b, i) => ({ x: x - w / 2, y: y + i * gap, w, h: 14, ...b }));
