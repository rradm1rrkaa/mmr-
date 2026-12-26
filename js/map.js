// Тайловая карта: строится кодом, затем один раз рисуется в холсты
const T = { AIR: 0, SOLID: 1, ONEWAY: 2, LADDER: 3, SPIKE: 4, FAKE: 5, BREAK: 6, WATER: 7, WOOD: 8 };
class GameMap {
  constructor(id, w, h, o = {}) {
    Object.assign(this, { id, w, h, name: '', skin: 'snow', sky: 'forest', ambient: null, dark: 1, t: new Uint8Array(w * h), backs: [], decor: [], front: [], lights: [], emit: [], ents: [], spawns: {}, garlands: [] }, o);
    this.pw = w * TILE; this.ph = h * TILE; this.r = rng(w * 31 + h * 7 + id.length * 101);
  }
  at(x, y) { if (x < 0 || x >= this.w) return T.SOLID; if (y < 0 || y >= this.h) return T.AIR; return this.t[y * this.w + x]; }
  solid(x, y) { const t = this.at(x, y); return t === T.SOLID || t === T.BREAK || t === T.WOOD; }
  atPx(x, y) { return this.at(Math.floor(x / TILE), Math.floor(y / TILE)); }
  solidPx(x, y) { return this.solid(Math.floor(x / TILE), Math.floor(y / TILE)); }
  fill(x, y, w, h, t = T.SOLID) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < this.w && j < this.h) this.t[j * this.w + i] = t; return this; }
  // земля по профилю [[x, y], ...]: ступени по одному-двум тайлам
  ground(pts) { for (let k = 0; k < pts.length; k++) { const [x, y] = pts[k], x2 = k + 1 < pts.length ? pts[k + 1][0] : this.w; this.fill(x, y, x2 - x, this.h - y); } return this; }
  plat(x, y, w) { return this.fill(x, y, w, 1, T.ONEWAY); }
  ladder(x, y, h) { return this.fill(x, y, 1, h, T.LADDER); }
  back(x, y, w, h, style) { this.backs.push({ x, y, w, h, style }); return this; }
  put(name, x, y, o = {}) { this.decor.push({ name, x: x * TILE, y: y * TILE, ...o }); const L = DECOR_LIGHT[name]; if (L && !o.off) this.lights.push({ x: x * TILE, y: y * TILE - L[0], r: L[1], c: L[2], fl: L[3] || 0 }); return this; }
  light(x, y, r, c, fl = 0) { this.lights.push({ x: x * TILE, y: y * TILE, r, c, fl }); return this; }
  garland(x0, y0, x1, y1, sag = 10) { this.garlands.push([x0 * TILE, y0 * TILE, x1 * TILE, y1 * TILE, sag]); return this; }
  spawn(name, x, y) { this.spawns[name] = [x * TILE, y * TILE]; return this; }
  add(e) { this.ents.push(e); return e; }
  // y первой твёрдой клетки под точкой
  floor(x, from = 0) { let y = from; while (y < this.h && !this.solid(Math.floor(x), y)) y++; return y; }
  scatter(names, x0, x1, step, prob = 1, from = 0) { for (let x = x0; x < x1; x += step * (0.6 + this.r() * 0.8)) if (this.r() < prob) { const y = this.floor(x, from); if (y < this.h && this.floor(x + 0.6, from) === y && this.floor(x - 0.6, from) === y) this.put(pick(names, this.r), x, y, { flip: this.r() < 0.5 }); } return this; }

  bake() {
    const mk = () => { const c = document.createElement('canvas'); c.width = this.pw; c.height = this.ph; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return x; };
    const b = mk(), f = mk(); this.backC = b.canvas; this.frontC = f.canvas;
    for (const r of this.backs) paintBack(b, r);
    for (const d of this.decor) Sprites.draw(d.front ? f : b, d.name, d.x, d.y + 1, d);
    this.fx = f; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) this.paintTile([T.LADDER, T.ONEWAY, T.WATER].includes(this.at(x, y)) ? b : f, x, y);
    for (const d of this.front) Sprites.draw(f, d.name, d.x, d.y + 1, d);
    return this;
  }
  setTile(x, y, t) { this.t[y * this.w + x] = t; for (let j = y - 1; j <= y + 1; j++) for (let i = x - 1; i <= x + 1; i++) { this.fx.clearRect(i * TILE, j * TILE, TILE, TILE); } for (let j = y - 2; j <= y + 2; j++) for (let i = x - 2; i <= x + 2; i++) if (i >= 0 && i < this.w && j >= 0 && j < this.h && Math.max(Math.abs(i - x), Math.abs(j - y)) < 2) this.paintTile(this.fx, i, j); }
  paintTile(c, x, y) {
    const t = this.at(x, y); if (!t) return;
    const X = x * TILE, Y = y * TILE, v = (x * 7 + y * 13 + ((x * y) % 5)) % 4;
    if (t === T.LADDER) return void c.drawImage(Sprites.get('tile_ladder'), X, Y);
    if (t === T.SPIKE) return void c.drawImage(Sprites.get('tile_spike'), X, Y);
    if (t === T.ONEWAY) { const l = this.at(x - 1, y) !== t, r = this.at(x + 1, y) !== t; c.drawImage(Sprites.get('tile_plat_' + (this.skin === 'snow' || this.skin === 'cave' ? 'snow' : 'wood')), X, Y); c.fillStyle = PAL.K; if (l) c.fillRect(X, Y, 1, 7); if (r) c.fillRect(X + 15, Y, 1, 7); return; }
    if (t === T.WATER) { c.fillStyle = PAL.S; c.fillRect(X, Y + 4, 16, 12); c.fillStyle = PAL.G; c.fillRect(X, Y + 4, 16, 1); return; }
    const same = (i, j) => { const q = this.at(i, j); return q === T.SOLID || q === T.FAKE || q === T.BREAK || q === T.WOOD; };
    const skin = t === T.WOOD ? 'wood' : this.skin;
    c.drawImage(Sprites.get(`tile_${skin}_${v}`), X, Y);
    const up = !same(x, y - 1) && y > 0, dn = !same(x, y + 1) && y < this.h - 1, le = !same(x - 1, y) && x > 0, ri = !same(x + 1, y) && x < this.w - 1;
    // глубина: чем дальше от края, тем темнее
    let d = 4; for (let k = 1; k <= 3; k++) if (!same(x, y - k) || !same(x - k, y) || !same(x + k, y) || !same(x, y + k)) { d = k; break; }
    if (d > 1 && y > 0) { c.globalAlpha = [0, 0, 0.35, 0.6, 0.82][d]; c.fillStyle = PAL.X; c.fillRect(X, Y, 16, 16); c.globalAlpha = 1; }
    c.fillStyle = PAL.K; if (le) c.fillRect(X, Y, 1, 16); if (ri) c.fillRect(X + 15, Y, 1, 16); if (dn) c.fillRect(X, Y + 15, 16, 1);
    if (dn && (skin === 'snow' || skin === 'cave')) c.drawImage(Sprites.get('tile_drip_' + (v % 3)), X, Y + 14);
    if (up) c.drawImage(Sprites.get(`tile_top_${skin}_${v % 3}`), X, Y - 5);
    if (t === T.BREAK) c.drawImage(Sprites.get('tile_crack'), X, Y);
  }
}
// Движение тела по тайлам
function moveTiles(b, dt, map) {
  const hw = b.w / 2; b.wall = 0; b.hitHead = false; const wasG = b.ground;
  const nx = b.x + b.vx * dt, dir = Math.sign(b.vx);
  if (dir) {
    const ex = nx + dir * hw; let hit = false;
    for (let y = b.y - 1; y > b.y - b.h; y -= 7) if (map.solidPx(ex, y)) { hit = true; break; }
    if (!hit && map.solidPx(ex, b.y - b.h + 1)) hit = true;
    if (hit) { b.wall = dir; b.x = dir > 0 ? Math.floor(ex / TILE) * TILE - hw - 0.01 : Math.ceil(ex / TILE) * TILE + hw + 0.01; b.vx = 0; } else b.x = nx;
  }
  const oy = b.y; b.y += b.vy * dt; b.ground = false;
  const x0 = Math.floor((b.x - hw + 0.5) / TILE), x1 = Math.floor((b.x + hw - 0.5) / TILE);
  if (b.vy >= 0) {
    const ty = Math.floor(b.y / TILE);
    for (let x = x0; x <= x1; x++) for (let j = Math.floor((oy + 0.01) / TILE); j <= ty; j++) {
      const t = map.at(x, j), top = j * TILE;
      if (map.solid(x, j) && oy <= top + 0.5 || ((t === T.ONEWAY || (t === T.LADDER && map.at(x, j - 1) !== T.LADDER && !b.climb)) && oy <= top + 0.5 && !(b.drop > 0))) { b.y = top; b.vy = 0; b.ground = true; b.onOneway = !map.solid(x, j); }
      if (b.ground) break;
    }
  } else for (let x = x0; x <= x1; x++) if (map.solidPx(x * TILE + 1, b.y - b.h)) { b.y = (Math.floor((b.y - b.h) / TILE) + 1) * TILE + b.h + 0.01; b.vy = 0; b.hitHead = true; break; }
  if (b.y > map.ph + 40) b.fell = true;
  b.landed = b.ground && !wasG;
}
