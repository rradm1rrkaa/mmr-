// Оружие. У каждого своя механика; кончились заряды, ствол пропадает. Снежки бесконечны.
const WEAPONS = {
  snow: { name: 'СНЕЖКИ', ammo: Infinity, rate: 0.27, dmg: 8, desc: 'ВСЕГДА ПОД РУКОЙ', sfx: 'throw' },
  mandarin: { name: 'МАНДАРИНОМЁТ', ammo: 14, rate: 0.62, dmg: 8, desc: 'ДРОБЬ ИЗ ДОЛЕК, ОТТАЛКИВАЕТ', sfx: 'shotgun' },
  salut: { name: 'САЛЮТ-7', ammo: 6, rate: 0.95, dmg: 46, desc: 'РАКЕТА СО ВЗРЫВОМ, ЛОМАЕТ СТЕНЫ', sfx: 'rocket' },
  icicle: { name: 'СОСУЛЬКОСТРЕЛ', ammo: 12, rate: 0.7, dmg: 34, desc: 'ПРОБИВАЕТ ВСЕХ НАСКВОЗЬ', sfx: 'ice' },
  sparkler: { name: 'БЕНГАЛЬСКИЙ ОГОНЬ', ammo: 150, rate: 0.045, dmg: 3, desc: 'СТРУЯ ИСКР ВБЛИЗИ, ПОДЖИГАЕТ', sfx: 'flame', auto: true },
  garland: { name: 'ГИРЛЯНДА-РАЗРЯДНИК', ammo: 16, rate: 0.5, dmg: 18, desc: 'МОЛНИЯ ПРЫГАЕТ ПО ТРЁМ ЦЕЛЯМ', sfx: 'zap' },
  mic: { name: 'ЗОЛОТОЙ МИКРОФОН', ammo: 9, rate: 0.8, dmg: 24, desc: 'ЗВУКОВАЯ ВОЛНА СНОСИТ И ВРАГОВ, И СНАРЯДЫ', sfx: 'wave' },
  skate: { name: 'КОНЁК-БУМЕРАНГ', ammo: 18, rate: 0.5, dmg: 17, desc: 'ВОЗВРАЩАЕТСЯ И РИКОШЕТИТ', sfx: 'throw' },
  blower: { name: 'СНЕГОУБОРЩИК', ammo: 130, rate: 0.065, dmg: 5, desc: 'ПУЛЕМЁТ, ЗАМЕДЛЯЕТ ЦЕЛЬ', sfx: 'blow', auto: true },
};
const RARE = ['mandarin', 'icicle', 'sparkler', 'garland', 'skate', 'blower', 'salut', 'mic'];

// o: { x, y, ang, k (множитель урона), owner, ghost } ghost = чужой выстрел, только картинка
function fireWeapon(w, id, o) {
  const W = WEAPONS[id], c = Math.cos(o.ang), s = Math.sin(o.ang), mx = o.x + c * 15, my = o.y + s * 15, d = W.dmg * (o.k || 1);
  const shot = (ang, v, p) => { const q = new Shot(mx, my, Math.cos(ang) * v, Math.sin(ang) * v, { team: 'p', dmg: d, owner: o.owner, ghost: o.ghost, ...p }); w.shots.push(q); return q; };
  const near = Math.abs(o.x - w.player.x) < 320; if (near) Game.sfx(W.sfx);
  w.flashes.push({ x: mx, y: my, r: id === 'snow' ? 18 : 44, c: id === 'garland' ? 'C' : 'O', t: 0.07 });
  const rnd = (n, i) => ((Math.sin(o.ang * 91.7 + i * 12.9898 + (o.seed || 0)) * 43758.5453) % 1) * n;   // одинаковый разброс у всех игроков
  if (id === 'snow') shot(o.ang, 330, { spr: 'b_snow', grav: 160, life: 1.1 });
  if (id === 'mandarin') for (let i = 0; i < 7; i++) shot(o.ang + rnd(0.22, i), 380 + rnd(60, i + 9), { spr: 'b_slice', grav: 120, life: 0.42, push: 120, spin: 1 });
  if (id === 'salut') shot(o.ang, 210, { spr: 'b_rocket', acc: 260, life: 2.2, boom: 50, trail: ['O', 'P', 'G'], glow: 'O' });
  if (id === 'icicle') shot(o.ang, 680, { spr: 'b_shard', life: 0.9, pierce: true, glow: 'T' });
  if (id === 'sparkler') shot(o.ang + rnd(0.16, 1), 230 + rnd(50, 2), { spark: true, life: 0.36, burn: 1.6, pierce: true, grav: 60, glow: 'O', r: 3 });
  if (id === 'blower') shot(o.ang + rnd(0.09, 1), 420, { spr: 'b_flake', life: 0.8, slow: 1.4, grav: 40 });
  if (id === 'skate') shot(o.ang, 330, { spr: 'b_skate', life: 2.4, bounce: 5, back: 0.55, pierce: true, spin: 14, r: 5 });
  if (id === 'mic') { w.waves.push({ x: o.x, y: o.y, ang: o.ang, t: 0, dmg: d, ghost: o.ghost, owner: o.owner, seen: new Set() }); }
  if (id === 'garland') zap(w, o, mx, my, d);
}
function zap(w, o, x, y, d) {
  const pts = [[x, y]], seen = new Set(); let cx = x, cy = y, hit = false;
  for (let k = 0; k < 3; k++) {
    let best = null, bd = k ? 95 : 175;
    for (const e of w.targetsFor(o)) { if (seen.has(e)) continue; const ey = e.y - e.h / 2, l = Math.hypot(e.x - cx, ey - cy); if (l > bd || (!k && Math.abs(angDiff(Math.atan2(ey - cy, e.x - cx), o.ang)) > 0.55) || !w.map.clear(cx, cy, e.x, ey)) continue; bd = l; best = e; }
    if (!best) break;
    seen.add(best); hit = true; cx = best.x; cy = best.y - best.h / 2; pts.push([cx, cy]);
    if (!o.ghost || best === w.player) best.hit(d * (1 - k * 0.2), w, { x, y, owner: o.owner, team: 'p' });
  }
  if (!hit) { let l = 0; while (l < 150 && !w.map.solidPx(x + Math.cos(o.ang) * l, y + Math.sin(o.ang) * l)) l += 8; pts.push([x + Math.cos(o.ang) * l, y + Math.sin(o.ang) * l]); }
  w.bolts.push({ pts, t: 0.2 }); for (const [a, b] of pts) w.flashes.push({ x: a, y: b, r: 50, c: 'C', t: 0.14 });
}
GameMap.prototype.clear = function (x0, y0, x1, y1) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 7); for (let i = 1; i < n; i++) if (this.solidPx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)) return false; return true; };

class Shot {
  constructor(x, y, vx, vy, o) { Object.assign(this, { x, y, vx, vy, r: 3, life: 1, grav: 0, t: 0, dmg: 5, seen: new Set() }, o); }
  update(dt, w) {
    this.t += dt; this.life -= dt;
    if (this.homing) { const p = w.player, a = Math.atan2(p.y - 10 - this.y, p.x - this.x), v = Math.hypot(this.vx, this.vy); this.vx += Math.cos(a) * this.homing * dt; this.vy += Math.sin(a) * this.homing * dt; const n = Math.hypot(this.vx, this.vy); this.vx *= v / n; this.vy *= v / n; }
    if (this.acc) { const n = Math.hypot(this.vx, this.vy); this.vx += this.vx / n * this.acc * dt; this.vy += this.vy / n * this.acc * dt; }
    if (this.back && this.t > this.back) { this.ret = true; const p = this.owner === undefined || this.owner === w.me ? w.player : w.peerPos(this.owner); if (p) { const a = Math.atan2(p.y - 10 - this.y, p.x - this.x); this.vx += Math.cos(a) * 1500 * dt; this.vy += Math.sin(a) * 1500 * dt; const n = Math.hypot(this.vx, this.vy); if (n > 340) { this.vx *= 340 / n; this.vy *= 340 / n; } if (Math.hypot(p.x - this.x, p.y - 10 - this.y) < 14) this.life = 0; } }
    this.vy += this.grav * dt;
    const n = Math.max(1, Math.ceil(Math.hypot(this.vx, this.vy) * dt / 7));
    for (let i = 0; i < n && !this.dead; i++) {
      const ox = this.x, oy = this.y; this.x += this.vx * dt / n; this.y += this.vy * dt / n;
      if (!this.wall && w.map.solidPx(this.x, this.y)) {
        if (this.bounce > 0) { this.bounce--; if (w.map.solidPx(this.x, oy)) this.vx *= -1; else this.vy *= -1; this.x = ox; this.y = oy; this.seen.clear(); Game.sfx('tick'); } else { this.x = ox; this.y = oy; this.end(w); }
        break;
      }
      this.collide(w);
    }
    if (this.life <= 0 && !this.dead) this.end(w, this.ret);
    if (this.trail && Math.random() < 0.8) w.parts.push({ x: this.x, y: this.y, vx: -this.vx * 0.1, vy: (Math.random() - 0.5) * 30, t: 0.4, c: pick(this.trail), s: 2 });
  }
  collide(w) {
    const b = { x: this.x - this.r, y: this.y - this.r, w: this.r * 2, h: this.r * 2 };
    if (this.team === 'e') { const p = w.player; if (!p.gone && overlap(b, p.box())) { p.hit(this.dmg, w, this); if (!this.pierce) this.end(w); } return; }
    for (const e of w.targetsFor(this)) {
      if (e.dead || this.seen.has(e) || !overlap(b, e.box())) continue;
      this.seen.add(e);
      if (!this.ghost || e === w.player) e.hit(this.dmg, w, this);
      if (!this.pierce) { this.end(w); return; }
    }
    for (const s of w.shots) if (s.team === 'e' && s.hp && !s.dead && overlap(b, { x: s.x - s.r, y: s.y - s.r, w: s.r * 2, h: s.r * 2 })) { s.hp -= this.dmg; if (s.hp <= 0) s.end(w); this.end(w); return; }
  }
  end(w, silent) {
    this.dead = true; if (silent) return;
    if (this.boom) w.boom(this.x, this.y, this.boom, this.dmg, this);
    else if (!this.spark) w.puff(this.x, this.y, 4, this.pc || 'W');
  }
  draw(c) {
    if (this.spark) { c.fillStyle = PAL[this.t < 0.1 ? 'W' : this.t < 0.2 ? 'P' : this.t < 0.28 ? 'O' : 'R']; const s = 2 + Math.floor(this.t * 9); c.fillRect(Math.round(this.x - s / 2), Math.round(this.y - s / 2), s, s); return; }
    if (this.word) { Font.draw(c, this.word, this.x, this.y - 4, { align: 'center', color: 'P', shadow: 'R' }); return; }
    const s = Sprites.get(this.spr); c.save(); c.translate(Math.round(this.x), Math.round(this.y)); c.rotate(this.spin ? this.t * (this.spin === 1 ? 10 : this.spin) : this.upright ? 0 : Math.atan2(this.vy, this.vx)); c.drawImage(s, -Math.round(s.width / 2), -Math.round(s.height / 2)); c.restore();
  }
}

// Расходники
const ITEMS = {
  tangerine: { name: 'МАНДАРИН', desc: '+20 ЗДОРОВЬЯ', price: 6, use: (p, w) => { if (p.hp >= p.maxHp) return false; p.heal(20 * Meta.bonus(), w); } },
  cocoa: { name: 'КАКАО', desc: '+50 ЗДОРОВЬЯ', price: 14, use: (p, w) => { if (p.hp >= p.maxHp) return false; p.heal(50 * Meta.bonus(), w); } },
  energy: { name: 'ЭНЕРГЕТИК', desc: 'СКОРОСТЬ И ТЕМП СТРЕЛЬБЫ, 10 С', price: 12, use: p => { p.buffs.energy = 10 * Meta.bonus(); } },
  pelmeni: { name: 'ПЕЛЬМЕНИ', desc: 'УРОН x2 НА 12 С', price: 16, use: p => { p.buffs.pelmeni = 12 * Meta.bonus(); } },
  plaid: { name: 'ПЛЕД', desc: 'ЩИТ НА 40 УРОНА', price: 14, use: p => { p.shield = 40 * Meta.bonus(); } },
  petard: { name: 'ПЕТАРДА', desc: 'ВЗРЫВ И ШУМ: ОТВЛЕКАЕТ СОСЕДА', price: 8, use: (p, w) => { w.throwItem(p, 'petard'); } },
  ice: { name: 'МОРОЗ-ГРАНАТА', desc: 'ЗАМОРАЖИВАЕТ ВСЕХ РЯДОМ', price: 12, use: (p, w) => { w.throwItem(p, 'ice'); } },
};
