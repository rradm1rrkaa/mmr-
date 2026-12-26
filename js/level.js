// Генератор уровней: мир собирается из кусочков, проходимых одним-двумя прыжками
const CHAPTERS = [
  { title: 'ГЛАВА 1', name: 'РАССВЕТ', from: 6.6, to: 12.2, len: 5000, seed: 21 },
  { title: 'ГЛАВА 2', name: 'ПОЛДЕНЬ', from: 12.2, to: 18.9, len: 5800, seed: 77 },
  { title: 'ГЛАВА 3', name: 'ПОСЛЕДНЯЯ НОЧЬ', from: 18.9, to: 23.6, len: 6600, seed: 135 },
];
class Builder {
  constructor(r, hard, speed = 0) {
    this.r = r; this.hard = hard; this.speed = speed; this.x = 0; this.gifts = 0; this.last = null;
    this.level = { solids: [], ents: [], len: Infinity };
    this.cur = this.newGround(-300); this.go(300);
  }
  newGround(x) { const s = { type: 'ground', x, y: GROUND, w: 0, h: 90 }; this.level.solids.push(s); return s; }
  go(n) { this.x += n; this.cur.w = this.x - this.cur.x; }
  pit(w) { this.x += w; this.cur = this.newGround(this.x); }
  add(e) { this.level.ents.push(e); return e; }
  pick(a) { return a[Math.floor(this.r() * a.length)]; }
  gift(x, y) { this.add(new Gift(x, y, this.gifts++)); }
  arc(cx, n, step, base = 26, rise = 26) { for (let i = 0; i < n; i++) { const k = n === 1 ? 0 : i / (n - 1) * 2 - 1; this.gift(cx + k * step * (n - 1) / 2, GROUND - base - (1 - k * k) * rise); } }
  platform(x, y) { this.level.solids.push({ type: 'platform', oneway: true, x: x - 24, y, w: 48, h: 8 }); }
  block(x, y) { this.level.solids.push({ type: 'ice', x: x - 10, y, w: 20, h: 18 }); }

  hop() { const k = this.pick(['snowman', 'tree', 'snowdrift', 'snowman']); this.go(40); this.add(new Obstacle(k, this.x)); if (this.r() < 0.75) this.arc(this.x, 3, 22, 30); this.go(50); }
  double() { this.go(40); this.add(new Obstacle(this.pick(['snowman', 'tree']), this.x)); this.go(98); this.gift(this.x - 49, GROUND - 4); this.add(new Obstacle('snowdrift', this.x)); this.go(50); }
  steps() {
    this.go(36);
    [[0, 1], [20, 2], [40, 2]].forEach(([dx, n]) => { for (let i = 1; i <= n; i++) this.block(this.x + dx, GROUND - 18 * i); });
    this.gift(this.x + 20, GROUND - 42); this.gift(this.x + 40, GROUND - 42); this.go(70); this.add(new Obstacle('snowdrift', this.x + 14)); this.go(60);
  }
  gap() { this.go(44); const w = 36 + this.hard * 5; this.arc(this.x + w / 2, 3, 18, 28, 20); this.pit(w); this.go(50); }
  bridge() { this.go(40); this.platform(this.x + 58, GROUND - 18); this.platform(this.x + 130, GROUND - 34); this.gift(this.x + 58, GROUND - 26); this.gift(this.x + 122, GROUND - 42); this.gift(this.x + 138, GROUND - 42); this.pit(190); this.go(50); }
  ledges() {
    this.go(40); const x = this.x;
    [[30, 34], [96, 66], [162, 34]].forEach(([dx, dy]) => { this.platform(x + dx, GROUND - dy); this.gift(x + dx - 9, GROUND - dy - 6); this.gift(x + dx + 9, GROUND - dy - 6); });
    this.add(new Obstacle(this.pick(['snowman', 'tree']), x + 96)); this.go(210);
  }
  crouch() { this.go(56); this.add(new Obstacle('icicles', this.x)); this.gift(this.x, GROUND - 1); this.gift(this.x + 44, GROUND - 3); this.go(56); }

  mobs() { this.go(70); this.add(new Mob(this.pick(['slime', 'penguin']), this.x)); this.go(40); if (this.hard && this.r() < 0.6) { this.add(new Mob('slime', this.x)); this.go(20); } this.go(60); }
  chunk() {
    const pool = this.speed ? ['hop', 'hop', 'runGap', 'crouch', 'giftRow', 'mobs'] : ['hop', 'double', 'steps', 'gap', 'bridge', 'ledges', 'crouch', 'mobs', 'mobs'];
    let k; do k = this.pick(pool); while (k === this.last && pool.length > 1 && k !== 'hop');
    this.last = k; this[k]();
  }
  // куски для бесконечного забега: размеры растут вместе со скоростью
  runGap() { this.go(30); const w = this.speed * 0.32; this.arc(this.x + w / 2, 3, w / 3, 30, 20); this.pit(w); this.go(40); }
  giftRow() { this.go(10); for (let i = 0; i < 4; i++) this.gift(this.x + i * 20, GROUND - 6); this.go(90); }
}
// Темница: один экран, две полки, босс
function buildRoom(n) {
  const platforms = n === 1 ? [[96, 40], [288, 40]] : [[84, 38], [192, 66], [300, 38]];
  return {
    len: VIEW_W, ents: [new Boss(n)],
    solids: [{ type: 'stone', x: -50, y: GROUND, w: 500, h: 90 }, ...platforms.map(([x, y]) => ({ type: 'platform', oneway: true, x: x - 24, y: GROUND - y, w: 48, h: 8 }))],
  };
}
function buildChapter(n) {
  const c = CHAPTERS[n], b = new Builder(rng(c.seed), n);
  if (n === 0) {
    b.add(new Sign(110, 'A / D ИЛИ СТРЕЛКИ: БЕЖАТЬ')); b.go(60);
    b.add(new Sign(250, 'SPACE: ПРЫЖОК. ЕЩЁ РАЗ В ВОЗДУХЕ: ДВОЙНОЙ')); b.go(20);
    b.hop(); b.add(new Sign(b.x + 10, 'S ИЛИ ВНИЗ: ПРИСЕСТЬ')); b.go(30); b.crouch();
    b.add(new Sign(b.x + 10, 'F ИЛИ КЛИК: СНЕЖОК. ИЛИ ПРЫГАЙ МОБУ НА ГОЛОВУ')); b.go(40); b.mobs();
    b.add(new Sign(b.x + 20, 'E: КОРОННЫЙ ПРИЁМ ГЕРОЯ')); b.go(40);
  }
  let shop = false;
  while (b.x < c.len - 420) {
    if (!shop && b.x > c.len * 0.5) { shop = true; b.go(70); b.add(new Kiosk(b.x)); b.go(80); }
    b.chunk(); b.go(16 + b.r() * 30); }
  b.go(c.len + 300 - b.x);
  b.level.len = c.len; b.add(new Door(c.len - 90));
  return b.level;
}
