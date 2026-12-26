// Динамический свет: слой мира умножается на карту освещения из ступенчатых пятен
// тёплый и холодный свет ярче самих красок палитры
const LIGHTS = { O: '#ff9a3a', P: '#ffd25a', T: '#2fd0b4', C: '#7dffe0', S: '#4a5a94', R: '#ff3c4a', M: '#4fe6a8', L: '#a8c8ff' };
const Light = {
  spots: new Map(), buf: null,
  init() {
    if (this.buf) return;
    this.buf = [RES, 1, RES].map(k => { const c = document.createElement('canvas'); c.width = VIEW_W * k; c.height = VIEW_H * k; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return x; });
  },
  spot(r, color) {
    const key = r + color; let c = this.spots.get(key); if (c) return c;
    c = document.createElement('canvas'); c.width = c.height = r * 2; const x = c.getContext('2d'), im = x.createImageData(r * 2, r * 2), n = parseInt((LIGHTS[color] || PAL[color] || color).slice(1), 16);
    const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    for (let j = 0; j < r * 2; j++) for (let i = 0; i < r * 2; i++) {
      let k = 1 - Math.hypot(i - r + 0.5, j - r + 0.5) / r; if (k <= 0) continue;
      k = k * k * (3 - 2 * k); const s = Math.floor(k * 8 + bayer[(j % 4) * 4 + i % 4] / 16) / 8, o = (j * r * 2 + i) * 4;   // ступени с дизерингом
      im.data[o] = (n >> 16) * s; im.data[o + 1] = ((n >> 8) & 255) * s; im.data[o + 2] = (n & 255) * s; im.data[o + 3] = 255;
    }
    x.putImageData(im, 0, 0); this.spots.set(key, c); return c;
  },
  // paint рисует мир на прозрачном слое, lights: [{x, y, r, c, k}] в экранных координатах
  render(ctx, ambient, lights, paint) {
    this.init(); const [a, l, o] = this.buf;
    a.setTransform(RES, 0, 0, RES, 0, 0); a.globalAlpha = 1; a.clearRect(0, 0, VIEW_W, VIEW_H); paint(a);
    l.globalCompositeOperation = 'source-over'; l.globalAlpha = 1; l.fillStyle = ambient; l.fillRect(0, 0, VIEW_W, VIEW_H);
    l.globalCompositeOperation = 'lighter';
    for (const s of lights) {
      if (s.x + s.r < 0 || s.x - s.r > VIEW_W || s.y + s.r < 0 || s.y - s.r > VIEW_H) continue;
      l.globalAlpha = clamp(s.k ?? 1, 0, 1); l.drawImage(this.spot(Math.round(s.r), s.c), Math.round(s.x - s.r), Math.round(s.y - s.r));
    }
    o.globalCompositeOperation = 'copy'; o.drawImage(a.canvas, 0, 0);
    o.globalCompositeOperation = 'multiply'; o.drawImage(l.canvas, 0, 0, o.canvas.width, o.canvas.height);
    o.globalCompositeOperation = 'destination-in'; o.drawImage(a.canvas, 0, 0);
    ctx.drawImage(o.canvas, 0, 0, VIEW_W, VIEW_H);
  },
};
