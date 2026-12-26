// Слои окружения: 01_sky, 02_mountains, 03_forest, 04_snow, 05_ground.
// Каждый слой бесшовный: сетка с wrap рисует через край и стыкуется сама с собой.
const BG_W = 512;
const SNOW_Y = 157;

function paintPeak(g, cx, base, h, r) {
  let ragL = 0, ragR = 0;
  for (let y = 0; y < h; y++) {
    const half = Math.round(y * 0.92);
    if (y % 3 === 0) { ragL = Math.floor(r() * 5); ragR = Math.floor(r() * 6); }
    for (let x = -half; x <= half; x++) {
      const cap = h * 0.3 + ((x * 7 + 100) % 5) + (x % 4 === 0 ? 4 : 0);
      let c = x > half * 0.12 + ragR - 2 ? 'N' : 'S';
      if (x < -half + 2 + ragL * 0.4) c = 'B';
      if (y < cap - Math.abs(x) * 0.25) c = x > half * 0.3 ? 'L' : 'W';
      g.set(cx + x, base - h + y, c);
    }
  }
}
function paintTree(g, x, base, h) {
  const tiers = Math.max(3, Math.round(h / 13)), th = (h - 5) / tiers;
  g.rect(x - 1, base - 5, 3, 5, 'N');
  for (let t = tiers - 1; t >= 0; t--) {
    const y0 = base - h + t * th - (t ? 3 : 0), rows = Math.round(th + 3), wmax = 3 + (t + 1) * h * 0.085;
    for (let y = 0; y < rows; y++) {
      const w = Math.round((y / rows) * wmax + (t ? t * 0.9 : 0));
      for (let i = -w; i <= w; i++) {
        let c = i < -w * 0.1 ? 'M' : i < w * 0.45 ? 'T' : 'D';
        if (y > rows - 3) c = (i + t) % 3 ? 'D' : 'T';
        if (y < 3 && i <= 0) c = 'C';
        if (y > rows * 0.35 && y < rows - 2 && i < -w + 2) c = 'W';
        g.set(x + i, y0 + y, c);
      }
    }
  }
}
function paintHouse(g, x, base, w, lights) {
  const h = Math.round(w * 0.42), roof = Math.round(w * 0.52);
  if (!lights) {
    g.rect(x - w / 2, base - h, w, h, 'K');
    for (let y = 0; y < h; y += 4) g.rect(x - w / 2, base - h + y, w, 1, 'N');
    for (let y = 0; y < roof; y++) {
      const half = Math.round(y * (w / 2 + 5) / roof);
      g.rect(x - half, base - h - roof + y, half * 2 + 1, 1, 'K');
      g.rect(x - half - 2, base - h - roof + y, 5, 1, 'W').rect(x + half - 2, base - h - roof + y, 5, 1, y % 5 ? 'W' : 'L');
    }
    g.rect(x + w / 4, base - h - roof, 5, Math.round(roof * 0.6), 'S').rect(x + w / 4 - 1, base - h - roof - 2, 7, 2, 'W');
    g.rect(x - 4, base - 13, 8, 13, 'T').rect(x - 4, base - 13, 8, 1, 'M').set(x + 2, base - 6, 'Y');
  }
  const win = (a, b, s) => { g.rect(a, b, s, s, 'P'); g.rect(a, b + s - 2, s, 2, 'Y'); g.rect(a + (s >> 1), b, 1, s, 'O').rect(a, b + (s >> 1), s, 1, 'O'); };
  win(x - 3, base - h - roof * 0.45, 7); win(x - w / 2 + 4, base - h + 4, 8); win(x + w / 2 - 12, base - h + 4, 8);
  // гирлянда под крышей
  for (let i = 0; i < w; i += 5) g.set(x - w / 2 + i, base - h + ((i / 5) % 2), ['R', 'P', 'M'][(i / 5) % 3]);
}
const HOUSES = [[150, 40], [352, 54]];

Sprites.def('02_mountains', BG_W, 120, g => {
  const r = rng(7);
  for (const [x, h] of [[210, 48], [330, 40], [500, 52], [90, 44]]) paintPeak(g, x, 120, h, r);
  for (const [x, h] of [[50, 86], [165, 62], [265, 82], [395, 92], [470, 58]]) paintPeak(g, x, 120, h, r);
}, true);
Sprites.def('03_forest', BG_W, 100, g => {
  for (let x = 0; x < BG_W; x++) {
    const y = 88 + Math.sin(x / BG_W * Math.PI * 4) * 3;
    g.rect(x, y, 1, 100 - y, 'L');
  }
  for (const [x, h] of [[60, 34], [92, 40], [222, 36], [290, 32], [425, 38], [120, 28]]) paintTree(g, x, 92, h);
  HOUSES.forEach(([x, w]) => paintHouse(g, x, 95, w));
  for (const [x, h] of [[18, 84], [190, 58], [255, 72], [405, 62], [462, 88], [490, 50]]) paintTree(g, x, 97, h);
}, true);
Sprites.def('03_forest_lights', BG_W, 100, g => HOUSES.forEach(([x, w]) => paintHouse(g, x, 95, w, true)), true);
Sprites.def('04_snow', BG_W, 40, g => {
  for (let x = 0; x < BG_W; x++) {
    const a = x / BG_W * Math.PI * 2, y = Math.round(6 + Math.sin(a * 3) * 3 + Math.sin(a * 5 + 1) * 2);
    g.rect(x, y, 1, 40 - y, 'I').set(x, y, 'W').set(x, y + 1, 'W');
  }
  const r = rng(3);
  for (let i = 0; i < 46; i++) g.rect(r() * BG_W, 13 + r() * 12, 3 + r() * 8, 1, r() < 0.5 ? 'W' : 'L');
}, true);
Sprites.def('05_ground', BG_W, 44, g => {
  const r = rng(11);
  g.rect(0, 0, BG_W, 12, 'W').rect(0, 7, BG_W, 3, 'I');
  g.rect(0, 12, BG_W, 32, 'D');
  for (let y = 18; y < 44; y += 9) {
    g.rect(0, y + 8, BG_W, 1, 'K');
    for (let x = (y % 2) * 9; x < BG_W + 9; x += 16) g.rect(x, y, 1, 9, 'K').rect(x + 2, y + 1, 5, 1, 'T');
  }
  for (let x = 0; x < BG_W; x++) {
    const n = 2 + Math.floor(r() * 6);
    g.rect(x, 10, 1, n, 'W').rect(x, 10 + n, 1, 1 + Math.floor(r() * 4), r() < 0.6 ? 'M' : 'T');
  }
}, true);
Sprites.def('cloud', 46, 12, g => {
  g.rect(8, 6, 30, 3, 'L').rect(14, 3, 14, 4, 'L').rect(18, 1, 7, 3, 'I').rect(0, 8, 20, 2, 'L').rect(24, 9, 20, 1, 'L').rect(14, 4, 9, 2, 'I').rect(3, 8, 12, 1, 'I');
});
Sprites.def('sun', 34, 34, g => {
  g.disc(17, 17, 13, 'Y').disc(17, 17, 12, 'P').disc(14, 14, 6, 'W');
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.rect(16 + Math.cos(a) * 15, 16 + Math.sin(a) * 15, 2, 2, 'P'); }
});
Sprites.def('moon', 34, 34, g => g.disc(17, 17, 14, 'P').disc(16, 16, 13, 'W').disc(12, 13, 3, 'I').disc(20, 21, 2, 'I').disc(21, 10, 1.5, 'I').disc(10, 22, 1.5, 'I'));

const Background = {
  stars: (() => { const r = rng(5); return Array.from({ length: 60 }, () => [r() * VIEW_W, r() * 110, r()]); })(),
  flakes: Array.from({ length: 70 }, () => ({ x: Math.random() * VIEW_W, y: Math.random() * VIEW_H, z: 0.4 + Math.random() })),
  orbs(ctx, hour, alpha) {
    for (const [name, k] of [['sun', (hour - 5.5) / 13.7], ['moon', ((hour + 24 - 17.8) % 24) / 13]]) {
      if (k <= 0 || k >= 1) continue;
      const y = 172 - Math.sin(k * Math.PI) * 122;
      ctx.globalAlpha = typeof alpha === 'function' ? alpha(y) : alpha;
      Sprites.draw(ctx, name, 14 + k * (VIEW_W - 28), y);
    }
    ctx.globalAlpha = 1;
  },
  tile(ctx, name, off, y) {
    const s = Sprites.get(name);
    let x = -(((Math.round(off)) % BG_W) + BG_W) % BG_W;
    for (; x < VIEW_W; x += BG_W) ctx.drawImage(s, x, y);
  },
  draw(ctx, cam, hour, t, route) {
    const sky = DayCycle.at(hour);
    sky.bands.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, i * 19, VIEW_W, 20); });
    if (sky.stars > 0) {
      ctx.fillStyle = PAL.W;
      for (const [x, y, k] of this.stars) {
        ctx.globalAlpha = sky.stars * (0.45 + 0.55 * Math.abs(Math.sin(t * (0.6 + k) + k * 20)));
        ctx.fillRect(Math.round(x), Math.round(y), k > 0.85 ? 2 : 1, k > 0.85 ? 2 : 1);
      }
      ctx.globalAlpha = 1;
    }
    this.orbs(ctx, hour, 1);
    for (let i = 0; i < 5; i++) {
      const x = ((i * 113 - cam * 0.05 - t * (2 + i % 3)) % 460 + 460) % 460 - 40;
      ctx.globalAlpha = 0.75; Sprites.draw(ctx, 'cloud', x, 34 + (i * 37) % 56); ctx.globalAlpha = 1;
    }
    this.tile(ctx, '02_mountains', cam * 0.12, 52);
    if (route) route.draw(ctx, cam);
    else this.tile(ctx, '03_forest', cam * 0.35, 68);
    this.tile(ctx, '04_snow', cam * 0.65, SNOW_Y);
  },
  ground(ctx, cam, solids) {
    const tex = Sprites.get('05_ground');
    for (const s of solids) {
      if (s.type !== 'ground' || s.x > cam + VIEW_W || s.x + s.w < cam) continue;
      const a = Math.max(s.x, Math.floor(cam)), b = Math.min(s.x + s.w, Math.ceil(cam) + VIEW_W);
      for (let x = a; x < b;) {
        const o = ((x % BG_W) + BG_W) % BG_W, n = Math.min(b - x, BG_W - o);
        ctx.drawImage(tex, o, 0, n, 44, x, GROUND - 2, n, 44);
        x += n;
      }
      ctx.fillStyle = PAL.K;
      ctx.fillRect(s.x, GROUND + 6, 1, 40); ctx.fillRect(s.x + s.w - 1, GROUND + 6, 1, 40);
    }
  },
  // Вода в провалах рисуется до земли
  water(ctx, t) {
    ctx.fillStyle = PAL.X; ctx.fillRect(0, GROUND - 2, VIEW_W, 44);
    ctx.fillStyle = PAL.N; ctx.fillRect(0, GROUND + 18, VIEW_W, 24);
    ctx.fillStyle = PAL.S;
    for (let x = 0; x < VIEW_W; x += 8) ctx.fillRect(x, GROUND + 17 + Math.round(Math.sin(t * 3 + x * 0.4)), 5, 1);
  },
  // Ночью мир темнеет умножением, а окна, луна и огни остаются яркими
  shade(ctx, cam, hour) {
    const sky = DayCycle.at(hour);
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = sky.tint; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.globalCompositeOperation = 'source-over';
  },
  // Персонажи темнеют на отдельном слое, поэтому свет окон остаётся у них за спиной
  layers: null,
  tinted(ctx, hour, paint) {
    if (!this.layers) this.layers = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = VIEW_W * RES; c.height = VIEW_H * RES; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.scale(RES, RES); return x; });
    const [a, b] = this.layers;
    a.clearRect(0, 0, VIEW_W, VIEW_H); paint(a);
    b.globalCompositeOperation = 'copy'; b.drawImage(a.canvas, 0, 0, VIEW_W, VIEW_H);
    this.shade(b, 0, hour);
    b.globalCompositeOperation = 'destination-in'; b.drawImage(a.canvas, 0, 0, VIEW_W, VIEW_H);
    ctx.drawImage(b.canvas, 0, 0, VIEW_W, VIEW_H);
  },
  lights(ctx, cam, hour, route) {
    this.orbs(ctx, hour, y => Math.max(0, Math.min(1, (96 - y) / 14)));   // пока светило выше гор
    const n = DayCycle.at(hour).stars * (route ? route.villageLight : 1);
    if (n <= 0) return;
    // Сугробы движутся быстрее домов. Вырезаем их силуэт только из подсветки.
    if (!this.windowLayer) {
      const canvas = document.createElement('canvas');
      canvas.width = VIEW_W; canvas.height = VIEW_H;
      this.windowLayer = canvas.getContext('2d');
    }
    const layer = this.windowLayer;
    layer.clearRect(0, 0, VIEW_W, VIEW_H);
    this.tile(layer, '03_forest_lights', cam * 0.35, 68);
    layer.globalCompositeOperation = 'destination-out';
    this.tile(layer, '04_snow', cam * 0.65, SNOW_Y);
    layer.globalCompositeOperation = 'source-over';
    ctx.save();
    ctx.globalAlpha = n;
    ctx.drawImage(layer.canvas, 0, 0);
    ctx.restore();
  },
  snow(ctx, dt, wind) {
    ctx.fillStyle = PAL.W;
    for (const f of this.flakes) {
      f.y += f.z * 26 * dt; f.x -= (f.z * 9 + wind * f.z) * dt;
      if (f.y > VIEW_H) { f.y = -2; f.x = Math.random() * VIEW_W; }
      f.x = ((f.x % VIEW_W) + VIEW_W) % VIEW_W;
      const s = f.z > 1.15 ? 2 : 1;
      ctx.globalAlpha = Math.min(1, 0.35 + f.z * 0.45);
      ctx.fillRect(Math.round(f.x), Math.round(f.y), s, s);
    }
    ctx.globalAlpha = 1;
  },
};

if (typeof module !== 'undefined') Object.assign(globalThis, { paintTree, paintHouse });
