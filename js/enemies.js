// Враги. Решения принимает хозяин мира, касание каждый игрок проверяет у себя.
class Ent {
  constructor(x, y, w, h) { Object.assign(this, { x, y, w, h, vx: 0, vy: 0, t: Math.random() * 6, flash: 0, dead: false }); }
  box() { return { x: this.x - this.w / 2, y: this.y - this.h, w: this.w, h: this.h }; }
  update(dt) { this.t += dt; }
}
const MOBS = {
  slime: { w: 14, h: 12, hp: 20, dmg: 12, drop: 1 }, penguin: { w: 12, h: 19, hp: 28, dmg: 15, drop: 1 }, crow: { w: 16, h: 9, hp: 12, dmg: 10, drop: 1, fly: 1 },
  courier: { w: 20, h: 26, hp: 40, dmg: 18, drop: 3 }, bat: { w: 14, h: 9, hp: 14, dmg: 10, drop: 1, fly: 1 }, beetle: { w: 18, h: 11, hp: 46, dmg: 16, drop: 2 },
  gunman: { w: 14, h: 26, hp: 32, dmg: 12, drop: 2 }, mine: { w: 13, h: 14, hp: 8, dmg: 30, drop: 0, fly: 1 },
};
class Mob extends Ent {
  constructor(kind, x, y) { const m = MOBS[kind]; super(x, y, m.w, m.h); Object.assign(this, { kind, m, hp: m.hp, max: m.hp, dir: -1, wait: 0.5 + Math.random(), mode: 0, slow: 0, burn: 0, enemy: true, hx: x, hy: y, ice: 0, aggro: 0 }); }
  hit(dmg, w, s = {}) {
    if (this.dead) return; if (w.net && !w.net.host) { this.flash = 0.1; w.net.hitMob(this.id, dmg, s); return; }
    if (this.kind === 'beetle' && s.vx && Math.sign(s.vx) === -this.dir && !s.boom && s.dmg < 30) { dmg *= 0.35; if (Math.random() < 0.4) w.text('БРОНЯ', this.x, this.y - 20, 'G'); }
    this.hp -= dmg; this.flash = 0.09; this.aggro = 5; if (s.slow) this.slow = s.slow; if (s.burn) this.burn = s.burn;
    if (!this.m.fly || this.kind !== 'mine') { const d = s.vx ? Math.sign(s.vx) : Math.sign(this.x - (s.x ?? this.x)); this.vx += d * (s.push || 40); if (s.push) this.vy = -90; }
    if (dmg >= 1) { w.sfx('hit'); w.text(String(Math.round(dmg)), this.x + (Math.random() - 0.5) * 12, this.y - this.h - 4, dmg > 25 ? 'P' : 'W'); }
    if (this.hp <= 0) this.kill(w);
  }
  kill(w) {
    this.dead = true; w.puff(this.x, this.y - this.h / 2, 14, this.kind === 'crow' || this.kind === 'bat' ? 'S' : 'W'); w.kills = (w.kills || 0) + 1; Meta.xp(this.big ? 30 : 6);
    if (this.kind === 'mine') return w.boom(this.x, this.y - 7, 42, 26, { team: 'x' });
    w.dropGifts(this.m.drop, this.x, this.y - 8); const r = Math.random();
    if (r < 0.13) w.add(new ItemPick(r < 0.08 ? 'tangerine' : pick(Object.keys(ITEMS)), this.x, this.y - 6, true)); else if (r < 0.17) w.add(new GunPick(pick(RARE), this.x, this.y - 6, null, true));
    if (w.onKill) w.onKill(this);
  }
  update(dt, w) {
    this.t += dt; this.flash -= dt; this.wait -= dt; this.aggro -= dt;
    if (this.burn > 0) { this.burn -= dt; if (Math.random() < dt * 9) { this.hp -= 1.5; w.parts.push({ x: this.x + (Math.random() - 0.5) * this.w, y: this.y - this.h / 2, vx: 0, vy: -40, t: 0.4, c: pick(['O', 'P', 'R']) }); if (this.hp <= 0) return this.kill(w); } }
    if (this.ice > 0) { this.ice -= dt; return; }
    if (this.slow > 0) { this.slow -= dt; dt *= 0.45; }
    const p = w.nearest(this), dx = p ? p.x - this.x : 999, dy = p ? p.y - 10 - (this.y - this.h / 2) : 999, dist = Math.hypot(dx, dy), sees = p && dist < 230 && (dist < 60 || w.map.clear(this.x, this.y - this.h / 2, p.x, p.y - 10));
    if (sees) this.aggro = Math.max(this.aggro, 2); const on = this.aggro > 0 && p;
    this[this.kind](dt, w, p, dx, dy, dist, on, sees);
    if (!this.m.fly) { this.vy = Math.min(this.vy + GRAV * dt, 420); moveTiles(this, dt, w.map); }
    if (this.fell) this.dead = true; this.touch(w);
  }
  // обрыв: ниже двух тайлов пусто. Ступеньку не боимся
  edge(w) { for (const d of [6, 22, 38]) { const t = w.map.atPx(this.x + this.dir * 12, this.y + d); if (t === T.SPIKE) return true; if (w.map.solidPx(this.x + this.dir * 12, this.y + d) || t === T.ONEWAY) return false; } return true; }
  // упёрлись в ступеньку: в погоне перепрыгиваем, на прогулке разворачиваемся
  walls(w, on, dx) { if (this.wall && this.ground) { if (on && Math.sign(dx) === this.wall) { this.vy = -290; this.vx = this.wall * 60; this.ground = false; } else this.dir = -this.wall; } else if (this.ground && this.edge(w)) this.dir *= -1; }
  slime(dt, w, p, dx, dy, dist, on) { if (!this.ground) return; this.vx *= 0.7; if (this.wait <= 0) { this.wait = on ? 0.75 : 1.8; this.dir = on ? Math.sign(dx) || 1 : pick([-1, 1]); this.vx = this.dir * (on ? 85 : 40); this.vy = on ? -230 : -140; this.ground = false; } }
  penguin(dt, w, p, dx, dy, dist, on) {
    if (this.mode) { this.mode -= dt; this.vx = this.dir * 165; this.h = 10; if (this.mode <= 0 || this.wall) { this.mode = 0; this.wait = 1.2; this.h = 19; } return; }
    this.vx += (this.dir * (on ? 34 : 20) - this.vx) * (this.ground ? 0.2 : 0.03); if (on && this.wait <= 0 && dist >= 140) { this.dir = Math.sign(dx) || 1; this.wait = 1; } this.walls(w, on, dx);
    if (on && this.wait <= 0 && dist < 140 && Math.abs(dy) < 34) { this.dir = Math.sign(dx) || 1; this.mode = 0.85; w.sfx('slide'); }
  }
  courier(dt, w, p, dx, dy, dist, on) { if (on && this.wait <= 0) { this.dir = Math.sign(dx) || 1; this.wait = 1.6; if (dist < 200) { this.say = 1; w.sfx('honk'); } } this.vx += (this.dir * (on ? 150 : 50) - this.vx) * 0.06; if (this.wall && this.ground) { this.vy = -290; } if (!on && this.ground && this.edge(w)) this.dir *= -1; if (on && this.ground && this.edge(w)) this.vy = -280; this.say -= dt; }
  beetle(dt, w, p, dx, dy, dist, on) { if (on && this.wait <= 0) { this.dir = Math.sign(dx) || 1; this.wait = 0.8; } this.vx += (this.dir * (on ? 46 : 18) - this.vx) * (this.ground ? 0.15 : 0.03); this.walls(w, on, dx); }
  bat(dt, w, p, dx, dy, dist, on) { if (on) { this.vx += Math.sign(dx) * 260 * dt; this.vy += (Math.sign(dy) * 240 + Math.sin(this.t * 7) * 190) * dt; } else { this.vx += (this.hx - this.x) * dt * 2; this.vy += (this.hy - this.y) * dt * 2; } this.fly(dt, w, 115); }
  crow(dt, w, p, dx, dy, dist, on) { if (on && this.wait <= 0 && !this.mode) { this.mode = 1.3; this.wait = 3; this.ta = Math.atan2(dy, dx); w.sfx('crow'); } if (this.mode > 0) { this.mode -= dt; this.vx += Math.cos(this.ta) * 420 * dt; this.vy += Math.sin(this.ta) * 420 * dt; if (this.mode < 0.4) this.vy -= 700 * dt; if (this.mode <= 0) this.mode = 0; } else { this.vx += ((on ? p.x - Math.sign(dx) * 90 : this.hx) - this.x) * dt * 2.4; this.vy += ((on ? p.y - 90 : this.hy) - this.y) * dt * 3; } this.fly(dt, w, 190); }
  fly(dt, w, max) { const v = Math.hypot(this.vx, this.vy); if (v > max) { this.vx *= max / v; this.vy *= max / v; } this.vx *= 1 - dt * 0.8; this.vy *= 1 - dt * 0.8; if (Math.abs(this.vx) > 6) this.dir = Math.sign(this.vx); const x = this.x + this.vx * dt, y = this.y + this.vy * dt; if (w.map.solidPx(x, this.y - 4)) this.vx *= -0.7; else this.x = x; if (w.map.solidPx(this.x, y) || w.map.solidPx(this.x, y - this.h)) this.vy *= -0.7; else this.y = y; }
  gunman(dt, w, p, dx, dy, dist, on, sees) { this.vx *= 0.8; if (w.net && !w.pvp && dist > 190) { this.dir = Math.sign(dx) || 1; if (this.ground && this.wall) this.vy = -290; this.vx = this.dir * 42; return; } if (!sees && !(p && p.sprite)) return; this.dir = Math.sign(dx) || 1; if (this.wait > 0) return; this.wait = 1.7; for (const a of [0]) { const T = clamp(dist / 230, 0.35, 1.2), vx = dx / T, vy = dy / T - 0.5 * 300 * T; w.enemyShot(this.x + this.dir * 10, this.y - 12, vx, vy + a, { spr: 'b_snow', grav: 300, dmg: 12, life: 3 }); } w.sfx('throw'); }
  mine(dt, w, p, dx, dy, dist) { if (this.mode) { this.vy += 500 * dt; this.y += this.vy * dt; if (w.map.solidPx(this.x, this.y)) this.kill(w); return; } if (p && Math.abs(dx) < 26 && p.y > this.y && dist < 170) { this.mode = 1; w.sfx('tick'); } }
  touch(w) { const p = w.player; if (this.ice > 0 || this.dead || p.gone || p.hidden || !overlap(this.box(), p.box())) return; if (p.buffs.flow > 0) return this.hit(30, w, { x: p.x, push: 200 }); if (this.kind === 'mine') return this.kill(w); if (p.vy > 60 && p.y < this.y - this.h + 10) { p.vy = -260; p.launched = true; p.jumps = 0; w.sfx('stomp'); return this.hit(16, w, { x: p.x }); } p.hit(this.m.dmg, w, { x: this.x, mob: true }); }
  sprite() { const f = 1 + Math.floor(this.t * (this.kind === 'courier' ? 12 : this.m.fly ? 9 : 6)) % 2; return this.kind === 'penguin' && this.mode ? 'mob_penguin_slide' : this.kind === 'slime' ? 'mob_slime_' + (this.ground ? 1 : 2) : `mob_${this.kind}_${f}`; }
  draw(c, w) {
    if (this.kind === 'mine' && !this.mode) UI.box(c, this.x, this.y - 60, 1, 40, 'K');
    Sprites.draw(c, this.sprite(), this.x, this.y + 2, { flip: this.dir > 0, flash: this.flash > 0 });
    if (this.ice > 0) { c.globalAlpha = 0.6; UI.box(c, this.x - this.w / 2 - 3, this.y - this.h - 3, this.w + 6, this.h + 5, 'C'); UI.box(c, this.x - this.w / 2 - 1, this.y - this.h - 1, 2, this.h - 2, 'W'); c.globalAlpha = 1; }
    if (this.hp < this.max && !this.dead) { UI.box(c, this.x - 10, this.y - this.h - 8, 20, 3, 'K'); UI.box(c, this.x - 9, this.y - this.h - 7, 18 * clamp(this.hp / this.max, 0, 1), 1, 'R'); }
  }
  overlay(c) { if (this.say > 0) UI.bubble(c, 'ДОРОГУ!', this.x, this.y - 36); }
}
// Подбираемое
class Pick extends Ent {
  constructor(x, y, loose) { super(x, y, 16, 18); this.loose = loose; if (loose) { this.vx = (Math.random() - 0.5) * 80; this.vy = -150; this.wait = 0.3; } }
  phys(dt, w) { this.t += dt; if (this.wait > 0) this.wait -= dt; if (this.loose) { this.vy = Math.min(this.vy + 700 * dt, 400); moveTiles(this, dt, w.map); if (this.ground) this.vx *= 0.85; if (this.fell) this.dead = true; } }
  touching(w) { return !(this.wait > 0) && !w.player.gone && overlap(this.box(), w.player.box()); }
}
class GiftPick extends Pick {
  constructor(x, y) { super(x, y, true); this.n = 1 + Math.floor(Math.random() * 4); }
  update(dt, w) { this.phys(dt, w); const p = w.player, d = Math.hypot(p.x - this.x, p.y - 10 - this.y); if (!(this.wait > 0) && d < (this.pull ? Infinity : 46 + p.bo.magnet)) { this.x += (p.x - this.x) * dt * 9; this.y += (p.y - 8 - this.y) * dt * 9; } if (this.touching(w)) { this.dead = true; w.gift(1, this.x, this.y); } }
  draw(c) { Sprites.draw(c, 'icon_gift2', this.x, this.y + 1); }
}
class ItemPick extends Pick {
  constructor(id, x, y, loose) { super(x, y, loose); this.id = id; }
  update(dt, w) { this.phys(dt, w); if (this.touching(w)) { this.dead = true; const b = w.st.bag; b[this.id] = (b[this.id] || 0) + 1; w.sfx('pickup'); w.text('+ ' + ITEMS[this.id].name, this.x, this.y - 18, 'C'); w.taken(this); } }
  draw(c) { Sprites.draw(c, 'item_' + this.id, this.x, this.y - (this.loose ? 0 : 3) + Math.sin(this.t * 3) * 1.5); }
}
class GunPick extends Pick {
  constructor(id, x, y, ammo, loose) { super(x, y, loose); this.id = id; this.ammo = ammo || WEAPONS[id].ammo; this.w = 26; this.gun = true; }
  update(dt, w) {
    this.phys(dt, w); if (!this.touching(w)) return; const st = w.st, same = st.slots.findIndex(s => s && s.id === this.id), free = st.slots.findIndex(s => !s);
    if (same >= 0) { st.slots[same].ammo += this.ammo; this.got(w, `+${this.ammo} ЗАРЯДОВ`); } else if (free >= 0) { st.slots[free] = { id: this.id, ammo: this.ammo }; st.cur = free + 1; this.got(w, WEAPONS[this.id].name); }
    else w.offer(this, 'ВЗЯТЬ: ' + WEAPONS[this.id].name, () => { const i = (st.cur || 1) - 1, old = st.slots[i]; st.slots[i] = { id: this.id, ammo: this.ammo }; st.cur = i + 1; this.got(w, WEAPONS[this.id].name); w.add(new GunPick(old.id, this.x, this.y - 8, old.ammo, true)); });
  }
  got(w, s) { this.dead = true; w.sfx('pickup'); w.text(s, this.x, this.y - 20, 'P'); if (!Story.s.seen['gun_' + this.id]) { Story.s.seen['gun_' + this.id] = 1; w.toast(WEAPONS[this.id].name, WEAPONS[this.id].desc, 'gun_' + this.id); } w.taken(this); }
  draw(c) { const y = this.y - 5 + (this.loose ? 0 : Math.sin(this.t * 3) * 2); Sprites.draw(c, 'gun_' + this.id, this.x, y); }
  light() { return { x: this.x, y: this.y - 8, r: 30, c: 'O', k: 0.7 + Math.sin(this.t * 4) * 0.2 }; }
}
// Брошенная петарда или мороз-граната
class Thrown extends Ent {
  constructor(id, x, y, vx, vy) { super(x, y, 8, 8); this.id = id; this.vx = vx; this.vy = vy; this.fuse = 1.1; }
  update(dt, w) {
    this.t += dt; this.fuse -= dt; const v = this.vx, u = this.vy; this.vy += 600 * dt; moveTiles(this, dt, w.map); if (this.wall) this.vx = -v * 0.5; if (this.ground) { this.vy = u > 90 ? -u * 0.4 : 0; this.vx *= 0.7; this.ground = false; }
    if (this.fuse > 0) return; this.dead = true;
    if (this.id === 'petard') { w.boom(this.x, this.y - 4, 40, 34, { team: 'p', owner: w.me }); w.noise(this.x, this.y, 420, true); }
    else { w.sfx('ice'); w.ring(this.x, this.y - 4, 80, 'C'); for (const e of w.ents) if (Math.hypot(e.x - this.x, e.y - this.y) < 84) { if (e.enemy) e.ice = 4; if (e.freeze) e.freeze(5, w); } }
  }
  draw(c) { Sprites.draw(c, 'item_' + this.id, this.x, this.y + 3); if (Math.floor(this.t * 12) % 2) UI.box(c, this.x + 5, this.y - 11, 2, 2, 'P'); }
}
Sprites.def('icon_gift2', 12, 12, g => g.rect(1, 5, 10, 6, 'R').rect(1, 9, 10, 2, 'V').rect(5, 4, 2, 7, 'P').rect(2, 2, 3, 2, 'P').rect(7, 2, 3, 2, 'P').outline());
