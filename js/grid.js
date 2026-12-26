// Палитра с референса и пиксельная сетка, на которой нарисована вся графика.
// Файл работает и в браузере, и в Node (tools/export-assets.js сохраняет PNG).
const PAL = {
  K: '#1c2138', N: '#2b3357', S: '#4a5284',   // тёмно-синие
  B: '#6473a3', G: '#8ea3c4', L: '#b9cbe0',   // серо-голубые
  I: '#dfeaf2', W: '#f7fbfa', X: '#16202e',   // снег и почти чёрный
  D: '#1f5f6b', T: '#2f9089', M: '#4fd6a8',   // бирюза
  C: '#8cf5c0', V: '#7d2a44', R: '#c23b47',   // мята, бордо, красный
  O: '#c98a52', Y: '#d4b02c', P: '#f7ec6a',   // охра, золото, жёлтый
  H: '#efd3a8',                               // кожа: осветлённая охра
};

class Grid {
  constructor(w, h, wrap = false) {
    this.w = w; this.h = h; this.wrap = wrap;
    this.d = new Array(w * h).fill(null);
  }
  set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (this.wrap) x = ((x % this.w) + this.w) % this.w;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return this;
    this.d[y * this.w + x] = c ? (PAL[c] || c) : null;
    return this;
  }
  get(x, y) {
    if (this.wrap) x = ((x % this.w) + this.w) % this.w;
    return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : this.d[y * this.w + x];
  }
  rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
    return this;
  }
  disc(cx, cy, r, c, ry = r) {
    for (let y = -Math.ceil(ry); y <= ry; y++) for (let x = -Math.ceil(r); x <= r; x++)
      if ((x * x) / (r * r) + (y * y) / (ry * ry) <= 1.02) this.set(cx + x, cy + y, c);
    return this;
  }
  line(x0, y0, x1, y1, c, t = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.rect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), t, t, c);
    return this;
  }
  // Рисунок из строк: символ = цвет палитры, точка = прозрачно
  art(rows, x = 0, y = 0) {
    rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') this.set(x + i, y + j, ch); }));
    return this;
  }
  blit(g, x, y, flip = false) {
    for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) {
      const c = g.d[j * g.w + (flip ? g.w - 1 - i : i)];
      if (c) this.set(x + i, y + j, c);
    }
    return this;
  }
  // Тёмный контур вокруг силуэта, как на референсе
  outline(c = 'K') {
    const src = this.d.slice(), w = this.w, h = this.h;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (src[y * w + x]) continue;
      if ((x && src[y * w + x - 1]) || (x < w - 1 && src[y * w + x + 1]) || (y && src[(y - 1) * w + x]) || (y < h - 1 && src[(y + 1) * w + x]))
        this.d[y * w + x] = PAL[c] || c;
    }
    return this;
  }
  canvas() {
    const cv = document.createElement('canvas');
    cv.width = this.w; cv.height = this.h;
    const cx = cv.getContext('2d');
    const im = cx.createImageData(this.w, this.h);
    this.d.forEach((c, i) => {
      if (!c) return;
      const n = parseInt(c.slice(1), 16);
      im.data[i * 4] = n >> 16; im.data[i * 4 + 1] = (n >> 8) & 255; im.data[i * 4 + 2] = n & 255; im.data[i * 4 + 3] = 255;
    });
    cx.putImageData(im, 0, 0);
    return cv;
  }
}

// Реестр спрайтов: Sprites.def рисует сетку, Sprites.get отдаёт готовый canvas
const Sprites = {
  defs: {}, cache: {}, flash: {},
  def(name, w, h, fn, wrap) { this.defs[name] = { w, h, fn, wrap }; },
  grid(name) {
    const d = this.defs[name];
    if (!d) throw new Error('Нет спрайта ' + name);
    const g = new Grid(d.w, d.h, d.wrap);
    d.fn(g);
    return g;
  },
  get(name) { return this.cache[name] || (this.cache[name] = this.grid(name).canvas()); },
  white(name) {
    if (this.flash[name]) return this.flash[name];
    const s = this.get(name), cv = document.createElement('canvas');
    cv.width = s.width; cv.height = s.height;
    const c = cv.getContext('2d');
    c.drawImage(s, 0, 0);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = PAL.W; c.fillRect(0, 0, cv.width, cv.height);
    return (this.flash[name] = cv);
  },
  // Опорная точка: середина нижнего края, поэтому при смене кадров ничего не прыгает
  draw(ctx, name, x, y, { flip = false, flash = false, scale = 1 } = {}) {
    const s = flash ? this.white(name) : this.get(name);
    const density = s.density || 1;
    const w = s.width * scale / density, h = s.height * scale / density;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (density > 1) ctx.imageSmoothingEnabled = true;
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(s, Math.round(-w / 2), -h, w, h);
    ctx.restore();
  },
};

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

if (typeof module !== 'undefined') Object.assign(globalThis, { PAL, Grid, Sprites, rng });
