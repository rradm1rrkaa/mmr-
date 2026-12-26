// Тайлы, стены и задние планы
const mix = (a, b, k) => mixHex(PAL[a] || a, PAL[b] || b, k);
const SKINS = {
  snow: { base: mix('N', 'D', 0.35), hi: 'S', lo: 'K', stone: mix('S', 'B', 0.4), top: 'snow' },
  cave: { base: mix('N', 'K', 0.35), hi: 'S', lo: 'X', stone: mix('S', 'D', 0.5), top: 'moss' },
  wood: { base: mix('V', 'K', 0.35), hi: mix('O', 'V', 0.4), lo: 'K', top: 'floor', plank: true },
  house: { base: mix('V', 'N', 0.6), hi: mix('V', 'O', 0.3), lo: 'K', top: 'floor', brick: true },
  tower: { base: mix('S', 'N', 0.45), hi: 'B', lo: 'K', top: 'slab', brick: true },
};
for (const [skin, s] of Object.entries(SKINS)) {
  for (let v = 0; v < 4; v++) Sprites.def(`tile_${skin}_${v}`, 16, 16, g => {
    const r = rng(v * 71 + skin.length * 13 + 5); g.rect(0, 0, 16, 16, s.base);
    if (s.plank) { for (let y = 0; y < 16; y += 5) { g.rect(0, y, 16, 1, s.lo).rect(0, y + 1, 16, 1, s.hi); g.set((v * 5 + y * 3) % 16, y + 3, s.lo); } g.rect((v * 6 + 3) % 16, 1, 1, 4, s.lo); return; }
    if (s.brick) { for (let y = 0; y < 16; y += 4) { g.rect(0, y + 3, 16, 1, s.lo); const o = (y / 4 % 2) * 4; for (let x = o; x < 16; x += 8) { g.rect(x, y, 1, 3, s.lo); if (r() < 0.45) g.rect(x + 1, y, 6, 1, s.hi); if (r() < 0.12) g.rect(x + 1, y, 7, 3, mix(s.base, 'K', 0.35)); } } return; }
    for (let i = 0; i < 3; i++) { const x = r() * 13, y = r() * 13, w = 3 + r() * 5; g.rect(x, y, w, 2 + r() * 3, mix(s.base, s.stone, 0.45)).rect(x, y, w - 1, 1, s.stone).rect(x, y + 4, w, 1, s.lo); }
    for (let i = 0; i < 7; i++) g.set(r() * 16, r() * 16, r() < 0.5 ? s.hi : s.lo);
    if (skin === 'cave' && v === 3) g.rect(6, 7, 2, 4, 'M').rect(8, 5, 2, 6, 'T').set(6, 6, 'C').set(8, 4, 'C');
    if (skin === 'snow' && v === 2) g.line(4, 3, 7, 12, mix('O', 'K', 0.5)).line(7, 8, 11, 11, mix('O', 'K', 0.5));
  });
  for (let v = 0; v < 3; v++) Sprites.def(`tile_top_${skin}_${v}`, 16, 13, g => {
    const r = rng(v * 17 + 3);
    if (s.top === 'snow') { for (let x = 0; x < 16; x++) { const u = Math.round(Math.sin((x + v * 5) / 16 * 6.28) * 0.8 + 1.4), d = 8 + Math.round(r() * 3) + (x % 5 === 0 ? 2 : 0); g.rect(x, u, 1, d - u, 'W').rect(x, d - 2, 1, 2, 'I').set(x, d, 'G'); } g.rect(r() * 12, 4, 3, 1, 'L').rect(r() * 12, 6, 2, 1, 'L'); }
    else if (s.top === 'moss') { g.rect(0, 5, 16, 3, mix('D', 'T', 0.5)).rect(0, 5, 16, 1, 'M'); for (let x = 0; x < 16; x += 2) g.rect(x, 8, 1, 1 + r() * 3, 'D'); if (v === 1) g.rect(5, 2, 1, 3, 'I').rect(3, 0, 5, 2, 'C').set(4, 0, 'W'); }
    else if (s.top === 'floor') g.rect(0, 5, 16, 4, 'O').rect(0, 5, 16, 1, mix('O', 'P', 0.4)).rect(0, 8, 16, 1, 'V').rect(v * 5 + 2, 5, 1, 4, 'V');
    else g.rect(0, 5, 16, 3, 'G').rect(0, 5, 16, 1, 'L').rect(0, 8, 16, 1, 'K').rect(v * 5 + 1, 5, 1, 3, 'S');
  });
}
for (let v = 0; v < 3; v++) Sprites.def('tile_drip_' + v, 16, 12, g => { const r = rng(v + 9); for (let x = 1; x < 15; x += 3) { const h = r() * 10; if (h > 3) for (let y = 0; y < h; y++) g.rect(x + (y > h / 2 ? 1 : 0), y, y > h / 2 ? 1 : 2, 1, y < 2 ? 'I' : y > h - 2 ? 'C' : 'G'); } });
Sprites.def('tile_ladder', 16, 16, g => { g.rect(2, 0, 2, 16, 'O').rect(12, 0, 2, 16, 'O').rect(3, 0, 1, 16, 'V').rect(13, 0, 1, 16, 'V'); for (let y = 2; y < 16; y += 5) g.rect(2, y, 12, 2, 'O').rect(2, y + 1, 12, 1, 'V'); });
Sprites.def('tile_spike', 16, 16, g => { for (let i = 0; i < 4; i++) for (let y = 0; y < 11; y++) { const w = Math.ceil(y / 11 * 4); g.rect(i * 4 + 2 - w / 2, 5 + y, w, 1, y > 8 ? 'T' : 'C').set(i * 4 + 2 - w / 2, 5 + y, 'W'); } });
Sprites.def('tile_crack', 16, 16, g => g.line(3, 2, 8, 7, 'X').line(8, 7, 5, 13, 'X').line(8, 7, 13, 10, 'X').line(9, 6, 13, 3, 'X').set(4, 4, 'L').set(9, 8, 'L'));
Sprites.def('tile_plat_snow', 16, 9, g => { g.rect(0, 2, 16, 4, 'O').rect(0, 5, 16, 2, 'V').rect(0, 0, 16, 3, 'W').rect(0, 2, 16, 1, 'I').rect(3, 3, 2, 1, 'W').rect(10, 3, 3, 2, 'W').rect(7, 3, 1, 3, 'V').rect(0, 7, 16, 1, 'K'); });
Sprites.def('tile_plat_wood', 16, 9, g => { g.rect(0, 0, 16, 5, 'O').rect(0, 0, 16, 1, mix('O', 'P', 0.45)).rect(0, 4, 16, 2, 'V').rect(7, 1, 1, 3, 'V').rect(0, 6, 16, 1, 'K'); });

// Стены комнат: рисуются сразу в холст карты
const WALLS = {
  green: { a: mix('D', 'K', 0.35), b: mix('T', 'K', 0.5), kind: 'paper' }, red: { a: mix('V', 'K', 0.35), b: mix('R', 'K', 0.55), kind: 'paper' },
  blue: { a: mix('S', 'K', 0.35), b: mix('B', 'K', 0.45), kind: 'paper' }, gold: { a: mix('O', 'K', 0.62), b: mix('Y', 'K', 0.62), kind: 'paper' },
  planks: { a: mix('V', 'K', 0.62), b: mix('O', 'K', 0.7), kind: 'planks' }, brick: { a: mix('N', 'K', 0.5), b: mix('S', 'K', 0.5), kind: 'brick' },
  cave: { a: mix('K', 'X', 0.4), b: mix('N', 'K', 0.4), kind: 'rock' }, lab: { a: mix('S', 'D', 0.5), b: mix('B', 'T', 0.4), kind: 'tile' }, tile: { a: mix('L', 'S', 0.55), b: mix('L', 'B', 0.4), kind: 'tile' },
};
function paintBack(c, r) {
  const s = WALLS[r.style], X = r.x * TILE, Y = r.y * TILE, W = r.w * TILE, H = r.h * TILE, q = (x, y, w, h, col) => { c.fillStyle = PAL[col] || col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }, rr = rng(r.x * 7 + r.y * 3 + 1);
  q(X, Y, W, H, s.a);
  if (s.kind === 'paper') {
    for (let x = 0; x < W; x += 12) { q(X + x, Y, 5, H, mix(s.a, s.b, 0.45)); for (let y = (x / 12 % 2) * 10 + 5; y < H; y += 20) { q(X + x + 8, Y + y, 1, 5, s.b); q(X + x + 6, Y + y + 2, 5, 1, s.b); } }
    q(X, Y + H - 15, W, 15, mix('V', 'K', 0.5)); q(X, Y + H - 16, W, 2, mix('O', 'K', 0.3)); for (let x = 4; x < W; x += 18) { q(X + x, Y + H - 12, 13, 9, mix('V', 'K', 0.3)); q(X + x, Y + H - 12, 13, 1, mix('O', 'V', 0.6)); }
    q(X, Y, W, 3, mix('O', 'K', 0.4));
  }
  if (s.kind === 'planks') { for (let x = 0; x < W; x += 11) { q(X + x, Y, 1, H, 'K'); q(X + x + 1, Y, 1, H, s.b); for (let i = 0; i < H / 40; i++) q(X + x + 4 + rr() * 4, Y + rr() * H, 2, 3, 'K'); } q(X, Y + H * 0.4, W, 5, mix(s.b, 'O', 0.2)); q(X, Y + H * 0.4 + 5, W, 1, 'K'); }
  if (s.kind === 'brick') for (let y = 0; y < H; y += 8) { q(X, Y + y + 7, W, 1, 'K'); for (let x = (y / 8 % 2) * 9; x < W; x += 18) { q(X + x, Y + y, 1, 7, 'K'); if (rr() < 0.3) q(X + x + 1, Y + y, 17, 7, mix(s.a, s.b, 0.5)); if (rr() < 0.25) q(X + x + 3, Y + y + 1, 8, 1, s.b); } }
  if (s.kind === 'tile') for (let y = 0; y < H; y += 10) for (let x = 0; x < W; x += 10) { q(X + x, Y + y, 9, 9, (x + y) % 30 === 0 ? s.b : mix(s.a, s.b, rr() * 0.35)); q(X + x, Y + y, 9, 1, s.b); }
  if (s.kind === 'rock') for (let i = 0; i < W * H / 420; i++) { const x = rr() * W, y = rr() * H, w = 6 + rr() * 22; q(X + x, Y + y, w, 3 + rr() * 7, mix(s.a, s.b, rr() * 0.7)); q(X + x, Y + y, w - 3, 1, s.b); }
  c.globalAlpha = 0.28; q(X, Y, W, 7, 'X'); q(X, Y, 6, H, 'X'); q(X + W - 6, Y, 6, H, 'X'); c.globalAlpha = 1;
}

// Ель с тяжёлыми снежными лапами
function fir(g, x, base, h, r, far = 0) {
  const t = Math.max(3, Math.round(Math.sqrt(h) * 0.72)), st = (h - 8) / t, f = c => far ? mix(c, 'B', far) : c;
  g.rect(x - 2, base - 9, 4, 9, f(mix('V', 'K', 0.4))).rect(x - 2, base - 9, 1, 9, f('V'));
  for (let i = t - 1; i >= 0; i--) {
    const k0 = (i + 1) / t, y0 = base - h + i * st - (i ? st * 0.35 : 0), H = st * (i ? 1.45 : 1.25), wl = h * 0.27 * Math.pow(k0, 0.85) * (0.86 + r() * 0.28), wr = h * 0.27 * Math.pow(k0, 0.85) * (0.86 + r() * 0.28), patch = r() * 9;
    for (let d = -Math.round(wl); d <= wr; d++) {
      const k = Math.abs(d) / (d < 0 ? wl : wr), top = y0 + H * 0.72 * Math.pow(k, 0.8), bot = y0 + H * (0.86 + 0.2 * k) + (Math.abs(d) % 4 < 2 ? 2 : 0), snow = (Math.sin(d * 0.55 + patch) > -0.25 ? 2 + Math.round(H * 0.13) : 1) + (d < 0 ? 1 : 0);
      for (let y = Math.round(top); y < bot; y++) {
        const q = (y - top) / Math.max(1, bot - top); let c = d < -wl * 0.2 ? (q < 0.55 ? 'M' : 'T') : d < wr * 0.3 ? 'T' : 'D';
        if (q > 0.78) c = mix('D', 'K', 0.35); else if ((d * 3 + y * 5) % 11 === 0) c = mix('D', 'T', 0.4);
        if (y - top < snow) c = d < wr * 0.25 ? 'W' : 'L'; g.set(x + d, y, f(c));
      }
    }
  }
}
function birch(g, x, base, h, r) {
  const br = (x0, y0, a, l, n) => { const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l; g.line(x0, y0, x1, y1, mix('N', 'V', 0.4)).line(x0, y0 - 1, x1, y1 - 1, 'I'); if (n) { br(x1, y1, a - 0.5 - r() * 0.3, l * 0.65, n - 1); br(x1, y1, a + 0.4 + r() * 0.3, l * 0.6, n - 1); } };
  for (let i = 0; i < 7; i++) br(x, base - h * (0.45 + i * 0.08), i % 2 ? -0.5 - r() * 0.5 : -2.6 + r() * 0.5, h * 0.2, 2);
  g.rect(x - 2, base - h, 4, h, 'I').rect(x + 1, base - h, 1, h, 'G'); for (let y = 4; y < h; y += 5 + r() * 6) g.rect(x - 2 + (r() < 0.5 ? 0 : 1), base - y, 2, 1 + (r() < 0.4 ? 1 : 0), 'K');
}
const WALL_W = 640;
Sprites.def('bg_mountains', WALL_W, 150, g => {
  const r = rng(4), peak = (cx, h, far) => { let j = 0; for (let y = 0; y < h; y++) { const half = y * 1.05 + Math.sin(y * 0.4) * 2; if (y % 4 === 0) j = r() * 7 - 3; for (let x = -Math.round(half); x <= half; x++) { const cap = h * 0.34 + Math.sin(x * 0.9) * 4 + (x % 5 === 0 ? 6 : 0); let c = x > j ? mix('N', 'S', 0.35) : 'S'; if ((x * 3 + y * 2) % 17 === 0) c = x > j ? 'N' : 'B'; if (y < cap) c = x > j ? 'L' : 'W'; if (y < cap && (x + y * 2) % 13 === 0) c = 'I'; g.set(cx + x, 150 - h + y, mix(c, 'B', far)); } } };
  for (const [x, h] of [[40, 90], [180, 104], [320, 84], [450, 100], [590, 92]]) peak(x, h, 0.5);
  for (const [x, h] of [[110, 118], [255, 84], [390, 128], [530, 88]]) peak(x, h, 0.12);
}, true);
Sprites.def('bg_forest_far', WALL_W, 90, g => { const r = rng(6); for (let x = 0; x < WALL_W; x++) g.rect(x, 74 + Math.sin(x / WALL_W * 12.56) * 4, 1, 30, mix('L', 'B', 0.35)); for (let x = 4; x < WALL_W; x += 11 + r() * 9) fir(g, Math.round(x), 80 + Math.round(r() * 5), 26 + r() * 26, r, 0.5); }, true);
Sprites.def('bg_forest_near', WALL_W, 130, g => { const r = rng(8); for (let x = 0; x < WALL_W; x++) g.rect(x, 112 + Math.sin(x / WALL_W * 6.28) * 4, 1, 40, 'L'); for (let x = 12; x < WALL_W; x += 34 + r() * 36) r() < 0.22 ? birch(g, Math.round(x), 120, 60 + r() * 30, r) : fir(g, Math.round(x), 120 + Math.round(r() * 4), 50 + r() * 56, r, 0.16); }, true);
// Панельки на горизонте: окна живут отдельным слоем
const FLATS = (() => { const r = rng(12), o = []; for (let x = 8; x < WALL_W - 60;) { const w = 42 + Math.floor(r() * 5) * 10, f = 5 + Math.floor(r() * 5); o.push({ x, w, f, s: r() }); x += w + 10 + r() * 46; } return o; })();
Sprites.def('bg_town', WALL_W, 130, g => {
  for (const b of FLATS) { const h = b.f * 11 + 8, y = 122 - h, c = mix(b.s < 0.5 ? 'B' : 'G', 'S', 0.35); g.rect(b.x, y, b.w, h, c).rect(b.x + b.w - 7, y, 7, h, mix(c, 'N', 0.4)).rect(b.x - 1, y - 3, b.w + 2, 4, 'I').rect(b.x - 1, y - 4, b.w + 2, 1, 'W'); for (let f = 0; f < b.f; f++) { g.rect(b.x, y + f * 11 + 10, b.w, 1, mix(c, 'N', 0.35)); for (let i = 5; i < b.w - 10; i += 10) { g.rect(b.x + i, y + f * 11 + 3, 5, 6, 'N').rect(b.x + i, y + f * 11 + 8, 5, 1, 'I'); if ((i / 5 + f) % 4 === 1) g.rect(b.x + i - 1, y + f * 11 + 7, 8, 3, mix(c, 'K', 0.3)); } } g.rect(b.x + 9, y - 14, 1, 11, 'N').rect(b.x + 6, y - 13, 7, 1, 'N').rect(b.x + 7, y - 10, 5, 1, 'N').rect(b.x + b.w - 18, y - 9, 8, 6, 'S').rect(b.x + b.w - 18, y - 10, 8, 1, 'W'); }
  for (let x = 0; x < WALL_W; x++) g.rect(x, 118 + Math.sin(x / WALL_W * 18.8) * 2, 1, 20, 'L');
}, true);
Sprites.def('bg_town_lights', WALL_W, 130, g => { const r = rng(2); for (const b of FLATS) { const y = 122 - b.f * 11 - 8; for (let f = 0; f < b.f; f++) for (let i = 5; i < b.w - 10; i += 10) { const k = r(); if (k < 0.45) g.rect(b.x + i, y + f * 11 + 3, 5, 5, k < 0.28 ? 'P' : k < 0.36 ? 'O' : 'C').rect(b.x + i + 2, y + f * 11 + 3, 1, 5, 'O'); } } }, true);
Sprites.def('bg_rocks', WALL_W, 270, g => { const r = rng(14); g.rect(0, 0, WALL_W, 270, mix('X', 'K', 0.5)); for (let i = 0; i < 90; i++) { const x = r() * WALL_W, w = 14 + r() * 40, top = r() < 0.5, h = 20 + r() * 90, c = mix('K', 'N', r() * 0.6); for (let y = 0; y < h; y++) { const q = w * (1 - y / h); g.rect(x - q / 2 + Math.sin(y * 0.3) * 2, top ? y : 269 - y, q, 1, c); if (y < h * 0.8) g.set(x - q / 2 + Math.sin(y * 0.3) * 2, top ? y : 269 - y, 'S'); } } for (let i = 0; i < 26; i++) { const x = r() * WALL_W, y = 60 + r() * 150, h = 6 + r() * 12; for (let j = 0; j < h; j++) g.rect(x - (h - j) / 4, y - j, (h - j) / 2 + 1, 1, j % 3 ? mix('T', 'K', 0.35) : mix('M', 'K', 0.3)); } }, true);
Sprites.def('bg_gears', WALL_W, 270, g => { g.rect(0, 0, WALL_W, 270, mix('X', 'K', 0.7)); const r = rng(5); for (let i = 0; i < 13; i++) { const x = r() * WALL_W, y = r() * 270, R = 16 + r() * 38, c = mix('K', 'N', 0.5 + r() * 0.5); g.disc(x, y, R, c).disc(x, y, R * 0.62, mix('X', 'K', 0.7)); for (let k = 0; k < 12; k++) { const a = k / 12 * 6.28; g.rect(x + Math.cos(a) * R - 3, y + Math.sin(a) * R - 3, 6, 6, c); if (k % 3 === 0) g.line(x, y, x + Math.cos(a) * R, y + Math.sin(a) * R, c, 3); } g.disc(x, y, 5, c); } }, true);
Sprites.def('fg_branch', 130, 60, g => { const r = rng(3); g.line(0, 6, 120, 26, 'X', 3); for (let i = 0; i < 24; i++) { const x = i * 5, y = 6 + i * 0.85, l = 10 + r() * 22; for (let k = 0; k < l; k++) g.rect(x + k * 0.35 - 1, y + k, 3 - k / l * 2, 1, 'X'); g.rect(x, y - 2, 5, 2, mix('S', 'X', 0.3)); } });
Sprites.def('fg_bush', 90, 44, g => { const r = rng(5); for (let i = 0; i < 26; i++) { const x = 6 + r() * 78, l = 14 + r() * 26; g.line(45 + (x - 45) * 0.5, 44, x, 44 - l, 'X', 2).rect(x - 2, 43 - l, 5, 2, mix('S', 'X', 0.35)); } g.disc(45, 44, 34, 'X', 9); });

// Небо: дизеринг между полосами, звёзды, северное сияние, снег в три слоя
const Backdrop = {
  cache: { h: -1, c: null }, stars: (() => { const r = rng(5); return Array.from({ length: 110 }, () => [r() * VIEW_W, r() * 150, r()]); })(),
  flakes: Array.from({ length: 150 }, () => ({ x: Math.random() * VIEW_W, y: Math.random() * VIEW_H, z: 0.3 + Math.random() * 1.2, p: Math.random() * 6 })),
  sky(ctx, hour) {
    const h = Math.round(hour * 12) / 12;
    if (this.cache.h !== h) {
      const c = this.cache.c || (this.cache.c = document.createElement('canvas')); c.width = VIEW_W; c.height = 200; const x = c.getContext('2d'), b = DayCycle.at(h).bands, H = 22;
      b.forEach((col, i) => { x.fillStyle = col; x.fillRect(0, i * H, VIEW_W, H); if (i < 8) { x.fillStyle = b[i + 1]; for (let k = 0; k < 6; k++) for (let q = k % 2 ? 1 : 0; q < VIEW_W; q += [6, 4, 3, 2, 2, 2][k]) x.fillRect(q, i * H + H - 6 + k, 1, 1); } });
      this.cache.h = h;
    }
    ctx.drawImage(this.cache.c, 0, 0); ctx.fillStyle = DayCycle.at(h).bands[8]; ctx.fillRect(0, 198, VIEW_W, 80);
  },
  tile(ctx, name, off, y) { const s = Sprites.get(name); let x = -(((Math.round(off) % WALL_W) + WALL_W) % WALL_W); for (; x < VIEW_W; x += WALL_W) ctx.drawImage(s, x, Math.round(y)); },
  orb(ctx, hour, bright) {
    for (const [n, k] of [['sun', (hour - 5.5) / 13.7], ['moon', ((hour + 24 - 17.8) % 24) / 13]]) if (k > 0 && k < 1) {
      const x = 14 + k * (VIEW_W - 28), y = 190 - Math.sin(k * Math.PI) * 148; ctx.globalAlpha = bright ? clamp((120 - y) / 20, 0, 1) : 1;
      if (bright && y < 120) { for (const [R, a] of [[44, 0.05], [32, 0.07], [23, 0.1]]) { ctx.globalAlpha = a; ctx.fillStyle = PAL[n === 'sun' ? 'P' : 'L']; ctx.beginPath(); ctx.arc(Math.round(x), Math.round(y - 17), R, 0, 7); ctx.fill(); } ctx.globalAlpha = clamp((120 - y) / 20, 0, 1); }
      Sprites.draw(ctx, n, x, y);
    }
    ctx.globalAlpha = 1;
  },
  draw(ctx, w) {
    const { map, hour, time: t } = w, cx = w.cam.x, cy = w.cam.y;
    if (map.sky === 'none') { ctx.fillStyle = PAL.X; ctx.fillRect(0, 0, VIEW_W, VIEW_H); return; }
    if (map.sky === 'cave' || map.sky === 'gears') { this.tile(ctx, map.sky === 'cave' ? 'bg_rocks' : 'bg_gears', cx * 0.3, 0); return; }
    const d = DayCycle.at(hour), gy = (map.horizon || map.h - 8) * TILE - cy, hz = k => Math.round(200 + (clamp(gy, 120, 300) - 200) * k);
    this.sky(ctx, hour);
    if (d.stars > 0) { ctx.fillStyle = PAL.W; for (const [x, y, k] of this.stars) { ctx.globalAlpha = d.stars * (0.35 + 0.65 * Math.abs(Math.sin(t * (0.5 + k) + k * 20))); ctx.fillRect(Math.round(x), Math.round(y), k > 0.86 ? 2 : 1, k > 0.86 ? 2 : 1); } ctx.globalAlpha = 1; }
    if (d.stars > 0.6) { // северное сияние
      for (let i = 0; i < VIEW_W; i += 3) { const y = 46 + Math.sin(i * 0.013 + t * 0.12) * 18 + Math.sin(i * 0.031 - t * 0.2) * 9, h = 26 + Math.sin(i * 0.05 + t * 0.4) * 14, a = (d.stars - 0.6) * 0.5 * (0.5 + 0.5 * Math.sin(i * 0.021 + t * 0.23)); ctx.fillStyle = PAL.C; ctx.globalAlpha = a; ctx.fillRect(i, Math.round(y), 3, 5); ctx.fillStyle = PAL.M; ctx.globalAlpha = a * 0.55; ctx.fillRect(i, Math.round(y + 5), 3, Math.round(h * 0.5)); ctx.fillStyle = PAL.T; ctx.globalAlpha = a * 0.3; ctx.fillRect(i, Math.round(y + 5 + h * 0.5), 3, Math.round(h * 0.6)); }
      ctx.globalAlpha = 1;
    }
    this.orb(ctx, hour);
    for (let i = 0; i < 7; i++) { const x = ((i * 131 - cx * 0.04 - t * (2 + i % 3)) % 640 + 640) % 640 - 80; ctx.globalAlpha = 0.55 + (i % 3) * 0.15; Sprites.draw(ctx, 'cloud', x, 40 + (i * 43) % 70, { scale: i % 3 ? 1 : 2 }); } ctx.globalAlpha = 1;
    this.tile(ctx, 'bg_mountains', cx * 0.08, hz(0.5) - 128);
    this.tile(ctx, 'bg_forest_far', cx * 0.18, hz(0.7) - 74);
    const near = map.sky === 'town' ? 'bg_town' : 'bg_forest_near'; this.tile(ctx, near, cx * 0.38, hz(0.9) - 116);
    // дымка у земли
    ctx.fillStyle = d.bands[7]; for (let i = 0; i < 5; i++) { ctx.globalAlpha = 0.1; ctx.fillRect(0, hz(0.8) - 30 + i * 9, VIEW_W, 90); } ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = d.tint; ctx.fillRect(0, 0, VIEW_W, VIEW_H); ctx.globalCompositeOperation = 'source-over';
    this.orb(ctx, hour, true);
    if (map.sky === 'town') { const k = d.stars; if (k > 0) { ctx.globalAlpha = k; this.tile(ctx, 'bg_town_lights', cx * 0.38, hz(0.9) - 116); ctx.globalAlpha = 1; } }
  },
  snow(ctx, w, dt) {
    ctx.fillStyle = PAL.W; const wind = 10 + Math.sin(w.time * 0.3) * 14, dx = w.cam.x - (this.px ?? w.cam.x), dy = w.cam.y - (this.py ?? w.cam.y); this.px = w.cam.x; this.py = w.cam.y;
    const jump = Math.abs(dx) > 100 || Math.abs(dy) > 100;
    for (const f of this.flakes) { f.y += f.z * 28 * dt - (jump ? 0 : dy * f.z * 0.7); f.x -= (f.z * wind + Math.sin(w.time * 1.5 + f.p) * 6) * dt + (jump ? 0 : dx * f.z * 0.7); f.x = ((f.x % VIEW_W) + VIEW_W) % VIEW_W; f.y = ((f.y % VIEW_H) + VIEW_H) % VIEW_H; const s = f.z > 1.25 ? 2 : 1; ctx.globalAlpha = 0.25 + f.z * 0.4; ctx.fillRect(Math.round(f.x), Math.round(f.y), s, s); }
    ctx.globalAlpha = 1;
  },
  front(ctx, w) {
    if (w.map.sky !== 'forest' && w.map.sky !== 'town') return;
    const cx = w.cam.x * 1.45, by = VIEW_H + 14 + (w.map.ph - VIEW_H - w.cam.y) * 0.5; ctx.globalAlpha = 0.93;
    for (let i = Math.floor(cx / 420); i <= Math.floor((cx + VIEW_W + 200) / 420); i++) { const r = (i * 97 % 100) / 100; if (w.map.sky === 'forest') Sprites.draw(ctx, 'fg_branch', i * 420 - cx + 60 + r * 150, 36 - w.cam.y * 0.15 % 20, { flip: i % 2 === 0 }); Sprites.draw(ctx, 'fg_bush', i * 420 - cx + 230 + r * 120, by, { flip: i % 2 !== 0 }); }
    ctx.globalAlpha = 1;
  },
};
Sprites.def('cloud', 46, 12, g => g.rect(8, 6, 30, 3, 'L').rect(14, 3, 14, 4, 'L').rect(18, 1, 7, 3, 'I').rect(0, 8, 20, 2, 'L').rect(24, 9, 20, 1, 'L').rect(14, 4, 9, 2, 'I').rect(3, 8, 12, 1, 'I'));
Sprites.def('sun', 34, 34, g => { g.disc(17, 17, 13, 'Y').disc(17, 17, 12, 'P').disc(14, 14, 6, 'W'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.rect(16 + Math.cos(a) * 15, 16 + Math.sin(a) * 15, 2, 2, 'P'); } });
Sprites.def('moon', 34, 34, g => g.disc(17, 17, 14, 'P').disc(16, 16, 13, 'W').disc(12, 13, 3, 'I').disc(20, 21, 2, 'I').disc(21, 10, 1.5, 'I').disc(10, 22, 1.5, 'I'));
if (typeof module !== 'undefined') Object.assign(globalThis, { SKINS, WALLS, mix, fir, birch, paintBack, Backdrop });
