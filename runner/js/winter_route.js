// Слои расположены на той же высоте, что и дома, за передним сугробом.
const routeNames = ['ЕЛОВЫЙ ЛЕС', 'ДЕРЕВНЯ', 'ЛЕДЯНЫЙ ПЕРЕВАЛ', 'ЗИМНИЙ ЗАМОК'];
const routeTiles = ['route_pines', '03_forest', 'route_pass', 'route_castle'];
const routeLength = 150;

function ridge(g) {
  for (let x = 0; x < BG_W; x++) {
    const y = 92 + Math.round(Math.sin((Math.PI * 8 * x) / BG_W) * 3);
    g.rect(x, y, 1, 100 - y, 'L').set(x, y, 'W');
  }
}
Sprites.def(
  'route_pines',
  BG_W,
  100,
  (g) => {
    ridge(g);
    const random = rng(84);
    for (let x = 0; x < BG_W; x += 17) paintTree(g, x, 93, 22 + Math.floor(random() * 32));
    for (const [x, h] of [
      [20, 82],
      [68, 64],
      [118, 94],
      [211, 69],
      [255, 88],
      [295, 53],
      [351, 74],
      [398, 91],
      [464, 58],
    ]) {
      paintTree(g, x, 97, h);
      for (let j = 0; j < 12; j++) {
        const y = 25 + random() * 60;
        const dx = Math.round((random() - 0.5) * y * 0.3);
        const sy = Math.round(97 - h + (y * h) / 100);
        if (g.get(x + dx, sy) === PAL.D || g.get(x + dx, sy) === PAL.T)
          g.rect(x + dx, sy, 2, 1, j % 2 ? 'P' : 'R');
      }
    }
  },
  true,
);
Sprites.def(
  'route_pass',
  BG_W,
  100,
  (g) => {
    const random = rng(52);
    for (let x = 0; x < BG_W; x += 60) paintPeak(g, x, 97, 50 + Math.floor(random() * 49), random);
    ridge(g);
    for (let x = 0; x < BG_W; x += 14) {
      const h = 10 + Math.floor(random() * 48);
      for (let y = 0; y < h; y++) {
        const w = 1 + Math.floor((9 * y) / h);
        const left = x + Math.round((h - y) * 0.18) - w;
        g.rect(left, 96 - h + y, 2 * w, 1, '#4781b2')
          .rect(left, 96 - h + y, w, 1, '#8ed8f4')
          .rect(left, 96 - h + y, 2, 1, 'I');
        if (y < 4) g.rect(left, 96 - h + y, 2 * w, 1, 'W');
      }
    }
    for (const x of [43, 191, 358, 473]) paintTree(g, x, 98, 45);
  },
  true,
);
Sprites.def(
  'route_castle',
  BG_W,
  100,
  (g) => {
    ridge(g);
    for (const center of [110, 370]) {
      const left = center - 95;
      g.rect(left, 57, 190, 40, 'N').rect(left, 57, 190, 3, 'I');
      for (let x = left; x < left + 190; x += 10)
        g.rect(x, 50, 6, 8, 'S').rect(x, 49, 6, 2, 'W').rect(x, 66, 2, 6, 'O');
      for (const [dx, h] of [
        [-78, 63],
        [78, 63],
        [-38, 77],
        [38, 77],
        [0, 95],
      ]) {
        const x = center + dx,
          y = 97 - h;
        g.rect(x - 13, y + 24, 27, h - 24, 'K')
          .rect(x - 11, y + 24, 16, h - 24, 'S')
          .rect(x - 8, y + 24, 10, h - 24, 'N')
          .rect(x - 14, y + 26, 29, 3, 'B');
        for (let j = 0; j < 24; j++) {
          const w = Math.floor(j * 0.73);
          g.rect(x - w, y + j, w * 2 + 1, 1, 'N')
            .rect(x - w, y + j, w + 1, 1, 'V')
            .rect(x - w, y + j, 3, 1, 'I')
            .set(x + w, y + j, 'L');
        }
        g.rect(x - 17, y + 23, 35, 3, 'W');
        for (let sy = y + 33; sy < 86; sy += 14)
          for (const ox of [-7, 3])
            g.rect(x + ox, sy, 4, 8, 'K')
              .rect(x + ox + 1, sy + 1, 2, 6, 'Y')
              .rect(x + ox + 1, sy + 1, 2, 3, 'P');
      }
      g.disc(center, 85, 12, 'S')
        .rect(center - 12, 85, 25, 12, 'S')
        .disc(center, 85, 9, 'K')
        .rect(center - 9, 85, 19, 12, 'K');
    }
    for (const x of [0, 63, 215, 241, 318, 430, 480]) paintTree(g, x, 97, 37);
  },
  true,
);

class WinterRoute {
  constructor() {
    this.index = 0;
    this.fade = 0;
    this.storm = 0;
    this.wind = 0;
    this.warning = false;
    const random = rng(913);
    this.flakes = Array.from({ length: 155 }, () => ({
      x: random() * VIEW_W,
      y: random() * VIEW_H,
      z: 0.45 + random(),
    }));
  }
  update(distance, dt) {
    const local = distance % routeLength;
    this.index = Math.floor(distance / routeLength) % routeNames.length;
    this.fade = distance < routeLength ? 1 : Math.min(1, local / 12);
    this.warning = local >= 58 && local < 78;
    this.storm = Math.max(0, Math.min(1, (local - 78) / 12, (132 - local) / 12));
    this.wind += dt * this.storm * 210;
  }
  get villageLight() {
    return this.index === 1 ? this.fade : this.index === 2 ? 1 - this.fade : 0;
  }
  draw(ctx, cam) {
    ctx.save();
    const offset = cam * 0.35;
    if (this.fade < 1) {
      ctx.globalAlpha = 1 - this.fade;
      Background.tile(ctx, routeTiles[(this.index + 3) % 4], offset, 68);
    }
    ctx.globalAlpha = this.fade;
    Background.tile(ctx, routeTiles[this.index], offset, 68);
    ctx.restore();
  }
  weather(ctx, t) {
    if (!this.storm) return;
    ctx.save();
    ctx.globalAlpha = this.storm * 0.32;
    UI.box(ctx, 0, 0, VIEW_W, VIEW_H, 'I');
    for (const f of this.flakes) {
      const x = Math.round((((f.x - this.wind * f.z) % VIEW_W) + VIEW_W) % VIEW_W);
      const y = Math.round((f.y + t * 48 * f.z) % VIEW_H);
      ctx.globalAlpha = this.storm * (0.24 + f.z * 0.45);
      const w = Math.round(4 * f.z);
      UI.box(ctx, x, y, w, 1, 'W');
      if (f.z > 1) UI.box(ctx, x + w, y - 1, w, 1, 'I');
    }
    ctx.restore();
  }
  hud(ctx) {
    Font.draw(ctx, routeNames[this.index], 192, 25, { align: 'center', shadow: 'K' });
    if (this.warning || this.storm > 0)
      Font.draw(ctx, this.warning ? 'СКОРО МЕТЕЛЬ!' : 'МЕТЕЛЬ', 192, 37, {
        align: 'center',
        color: this.warning ? 'P' : 'C',
        shadow: 'K',
      });
  }
}
