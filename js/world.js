// Мир: карта, существа, снаряды, свет, камера, HUD
class World {
  constructor(st) {
    Object.assign(this, { st, me: 0, net: null, ents: [], shots: [], parts: [], texts: [], flashes: [], bolts: [], waves: [], rings: [], ghosts: [], toasts: [], offers: [], movers: [], cam: { x: 0, y: 0 }, time: 0, shake: 0, hour: 6.6, slowT: 0, hurtFlash: 0, over: 0, fade: 1, kills: 0, song: 'town' });
    this.player = new Player(st); this.pet = new Pet(this.player);
  }
  load(id, spawn) {
    const m = MAPS[id](this); m.id = id;
    // декоративные сугробы становятся настоящими: из них лепят снежки
    const piles = m.decor.filter(d => /^(drift|snow_pile)/.test(d.name)); m.decor = m.decor.filter(d => !piles.includes(d)); for (const d of piles) m.ents.unshift(new SnowPile(d.x / TILE, d.y / TILE, d.name, d.flip));
    this.map = m.bake(); this.mapId = id; this.spawnName = spawn;
    this.ents = m.ents.filter(e => !(e.pid && Story.s.taken[e.pid])); this.shots = []; this.parts = []; this.waves = []; this.bolts = []; this.ents.push(this.pet); this.pet.dead = false; this.movers = this.ents.filter(e => e instanceof Mover); this.boss = null;
    const p = this.player, s = m.spawns[spawn] || Object.values(m.spawns)[0]; Object.assign(p, { x: s[0], y: s[1], vx: 0, vy: 0, climb: false, hidden: null, inv: 1, fell: false, dash: 0 }); this.safe = [...s];
    this.banner = m.name ? 2.6 : 0; this.fade = 1; this.song = m.song || 'town'; this.focus(true); if (m.enter) m.enter(this);
    return this;
  }
  sfx(n) { Game.sfx(n); }
  add(e) { this.ents.push(e); return e; }
  puff(x, y, n, c = 'W') { for (let i = 0; i < n; i++) this.parts.push({ x, y, vx: (Math.random() - 0.5) * (50 + n * 5), vy: -Math.random() * (40 + n * 4), t: 0.3 + Math.random() * 0.35, c, g: 220 }); }
  ring(x, y, r, c) { this.rings.push({ x, y, r, c, t: 0 }); }
  text(s, x, y, c = 'W') { this.texts.push({ s: String(s), x, y, c, t: 0.9 }); if (this.texts.length > 40) this.texts.shift(); }
  toast(a, b, icon) { this.toasts.push({ a, b, icon, t: 3.6 }); }
  gift(n, x, y) { n *= (this.player.extra.gifts || 1) * Meta.bonus(); Meta.xp(1); Save.data.bank += n; Save.store(); this.sfx('gift'); this.text('+' + n, x, y - 12, 'P'); }
  dropGifts(n, x, y) { for (let i = 0; i < n; i++) this.add(new GiftPick(x, y)); }
  taken(e) { if (e.pid) { Story.s.taken[e.pid] = 1; Story.save(this); } }
  offer(e, label, fn, far = 0) { this.offers.push({ e, label, fn, d: Math.abs(e.x - this.player.x) + Math.abs(e.y - this.player.y) * 0.5 + far }); }
  noise(x, y, r, lure) { for (const e of this.ents) if (e.hear && Math.hypot(e.x - x, e.y - y) < r) e.hear(x, y, lure, this); }
  targetsFor() { return this.ents.filter(e => e.enemy && !e.dead); }
  nearest(e) { const p = this.player; return p.gone || p.hidden || this.over ? null : p; }
  peerPos() { return this.player; }
  enemyShot(x, y, vx, vy, o) { const s = new Shot(x, y, vx, vy, { team: 'e', dmg: 12, r: 4, ...o }); s.x0 = x; this.shots.push(s); if (this.net && this.net.host) this.net.foeShot(x, y, vx, vy, o); return s; }
  throwItem(p, id) { const t = new Thrown(id, p.x, p.y - 12, Math.cos(p.ang) * 270 + p.vx * 0.4, Math.sin(p.ang) * 270 - 60); this.add(t); this.sfx('throw'); }
  boom(x, y, r, dmg, src = {}) {
    this.sfx('boom'); this.shake = 0.35; this.flashes.push({ x, y, r: r * 2.6, c: 'O', t: 0.22 }); this.ring(x, y, r, 'P');
    for (let i = 0; i < 34; i++) { const a = Math.random() * 6.28, v = 40 + Math.random() * 190; this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, t: 0.25 + Math.random() * 0.5, c: pick(['R', 'O', 'P', 'W', 'S', 'M']), g: 160, s: 2 + (i % 3) }); }
    if (src.safe) src = { ...src, me: 1 };
    if (!src.ghost) for (const e of this.targetsFor(src)) if (e !== this.player && !e.dead && Math.hypot(e.x - x, e.y - e.h / 2 - y) < r + e.w / 2) e.hit(dmg * (1 - Math.hypot(e.x - x, e.y - e.h / 2 - y) / r * 0.4), this, { x, y, push: 170, boom: 1, owner: src.owner });
    const p = this.player, d = Math.hypot(p.x - x, p.y - 10 - y); if (d < r + 4 && !src.safe && !(p.buffs.armor > 0)) { const mine = src.team === 'p' && (src.owner === undefined || src.owner === this.me); if (mine) { p.vx += Math.sign(p.x - x || 1) * 160; p.vy = -230; p.launched = true; p.hit(10, this, {}); } else if (src.team !== 'p' || this.pvp) p.hit(dmg * (1 - d / r * 0.4), this, { x, push: 200, owner: src.owner, team: src.team }); }
    const R = Math.ceil(r / TILE); let broke = false; const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE);
    for (let j = ty - R; j <= ty + R; j++) for (let i = tx - R; i <= tx + R; i++) if (this.map.at(i, j) === T.BREAK && i >= 0 && Math.hypot(i * TILE + 8 - x, j * TILE + 8 - y) < r + 12) { this.map.setTile(i, j, T.AIR); this.puff(i * TILE + 8, j * TILE + 8, 6, 'G'); broke = true; if (!this.net) Story.s.flags[`br_${this.mapId}_${i}_${j}`] = 1; }
    if (broke) this.sfx('land');
    this.noise(x, y, 320);
  }
  freeze() { return this.frozenTime; }

  update(dt, under) {
    const p = this.player; this.time += dt; this.fade = Math.max(0, this.fade - dt * 2.5); this.hurtFlash -= dt; this.shake -= dt; this.banner -= dt;
    this.fx(dt); if (this.over) { this.over += dt; if (this.over > 1.1 && !this.dead) { this.dead = true; this.onDead(); } return; }
    if (!under) {
      if (Input.pressed('pause') || (Input.click && Input.click.x > VIEW_W - 22 && Input.click.y < 22)) return Game.push(new Pause(this));
      if (Input.pressed('journal') && !this.net) return Game.push(new Journal(this));
    }
    this.tick(dt); this.offers = [];
    if (Meta.notes.length) this.toast(...Meta.notes.shift()); if (Meta.dirty && (this.metaT = (this.metaT || 0) - dt) <= 0) { this.metaT = 3; Meta.dirty = false; Save.store(); }
    p.update(dt, this);
    if (p.fell || p.y > this.map.ph + 30) { p.fell = false; p.inv = 0; p.x = this.safe[0]; p.y = this.safe[1]; p.vx = p.vy = 0; p.hit(20, this, {}); }
    if (p.ground && !p.onOneway && this.map.solidPx(p.x - 14, p.y + 4) && this.map.solidPx(p.x + 14, p.y + 4) && this.map.atPx(p.x, p.y - 4) !== T.SPIKE) this.safe = [p.x, p.y];
    if (this.map.atPx(p.x, p.y - 3) === T.SPIKE && !(p.buffs.armor > 0) && p.inv <= 0) { p.hit(18, this, {}); p.vy = -270; p.launched = true; }
    if (this.map.atPx(p.x, p.y - 8) === T.FAKE) this.reveal(Math.floor(p.x / TILE), Math.floor((p.y - 8) / TILE));
    p.x = clamp(p.x, 6, this.map.pw - 6);
    const slow = this.slowT > 0; this.slowT -= dt; const guest = this.net && !this.net.host;
    for (const e of [...this.ents]) if (!e.dead && (e.always || (Math.abs(e.x - this.cam.x - VIEW_W / 2) < 420 && Math.abs(e.y - this.cam.y - VIEW_H / 2) < 330))) { if (guest && e.enemy) e.guest(dt, this); else e.update(slow && (e.enemy || e.slowable) ? dt * 0.4 : dt, this); }
    this.ents = this.ents.filter(e => !e.dead);
    for (const s of this.shots) if (!s.dead) s.update(slow && s.team === 'e' ? dt * 0.4 : dt, this); this.shots = this.shots.filter(s => !s.dead);
    this.updateWaves(dt);
    this.offers.sort((a, b) => a.d - b.d); this.hint = this.offers[0] || null;
    if (this.hint && !under && (Input.pressed('use') || (Input.click && Touch.el && Math.hypot(Input.click.x + this.cam.x - this.hint.e.x, Input.click.y + this.cam.y - this.hint.e.y + 20) < 34))) this.hint.fn(this);
    this.focus(false, dt);
    if (this.next) { const [m, sp] = this.next; this.next = null; this.arrive(m, sp); }
  }
  tick() {}
  travel(m, sp) { this.next = [m, sp]; }
  arrive(m, sp) { this.load(m, sp); }
  updateWaves(dt) {
    for (const v of this.waves) {
      v.t += dt; const r = v.t * 330; const hitArc = (x, y) => { const d = Math.hypot(x - v.x, y - v.y); return d < r + 14 && d > r - 26 && Math.abs(angDiff(Math.atan2(y - v.y, x - v.x), v.ang)) < 0.62; };
      for (const e of this.targetsFor(v)) if (!v.seen.has(e) && hitArc(e.x, e.y - e.h / 2)) { v.seen.add(e); if (!v.ghost || e === this.player) e.hit(v.dmg, this, { x: v.x, y: v.y, push: 300, owner: v.owner, team: 'p' }); }
      for (const s of this.shots) if (s.team === 'e' && hitArc(s.x, s.y)) { s.dead = true; this.puff(s.x, s.y, 4, 'P'); }
    }
    this.waves = this.waves.filter(v => v.t < 0.5);
  }
  fx(dt) {
    for (const p of this.parts) { p.t -= dt; p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; } this.parts = this.parts.filter(p => p.t > 0); if (this.parts.length > 420) this.parts.splice(0, this.parts.length - 420);
    for (const k of ['texts', 'flashes', 'bolts', 'ghosts', 'toasts']) { if (k === 'toasts') { if (this.toasts[0]) this.toasts[0].t -= dt; } else for (const t of this[k]) { t.t -= dt; if (k === 'texts') t.y -= 22 * dt; } this[k] = this[k].filter(t => t.t > 0); }
    for (const r of this.rings) r.t += dt; this.rings = this.rings.filter(r => r.t < 0.35);
    for (const e of this.map.emit) if (Math.abs(e.x * TILE - this.cam.x - 240) < 300 && Math.random() < dt * (e.rate || 5)) {
      const x = e.x * TILE, y = e.y * TILE;
      if (e.k === 'smoke') this.parts.push({ x: x + (Math.random() - 0.5) * 5, y, vx: 5 + Math.random() * 9, vy: -13 - Math.random() * 8, t: 2.4, c: pick(['L', 'G', 'I']), s: 3 + Math.floor(Math.random() * 3), fade: 2.4 });
      if (e.k === 'spark') this.parts.push({ x: x + (Math.random() - 0.5) * 8, y, vx: (Math.random() - 0.5) * 18, vy: -26 - Math.random() * 26, t: 0.8, c: pick(['O', 'P', 'R']), s: 1 });
      if (e.k === 'drip') this.parts.push({ x, y, vx: 0, vy: 10, g: 300, t: 0.9, c: 'C', s: 1 });
      if (e.k === 'dust') this.parts.push({ x: x + (Math.random() - 0.5) * 160, y: y + (Math.random() - 0.5) * 60, vx: 4, vy: 3, t: 3, c: 'O', s: 1, fade: 3 });
      if (e.k === 'glow') this.parts.push({ x: x + (Math.random() - 0.5) * 120, y: y + (Math.random() - 0.5) * 60, vx: Math.sin(this.time) * 6, vy: -5, t: 2.5, c: pick(['C', 'M']), s: 1, fade: 2.5 });
    }
  }
  reveal(x, y) { const q = [[x, y]]; while (q.length) { const [a, b] = q.pop(); if (this.map.at(a, b) !== T.FAKE) continue; this.map.setTile(a, b, T.AIR); Story.s.flags[`br_${this.mapId}_${a}_${b}`] = 1; this.puff(a * 16 + 8, b * 16 + 8, 3, 'C'); q.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); } this.sfx('secret'); this.text('ТАЙНЫЙ ХОД!', this.player.x, this.player.y - 36, 'P'); }
  focus(now, dt = 0) {
    const p = this.player, lead = Input.usedMouse && !Touch.el ? [(Input.mouse.x - 240) * 0.22, (Input.mouse.y - 135) * 0.2] : [p.dir * 26, 0], m = this.map;
    let tx = p.x - VIEW_W / 2 + lead[0], ty = p.y - VIEW_H * 0.68 + lead[1]; if (this.look) { tx = this.look[0] - 240; ty = this.look[1] - 150; }
    tx = m.pw <= VIEW_W ? (m.pw - VIEW_W) / 2 : clamp(tx, 0, m.pw - VIEW_W); ty = m.ph <= VIEW_H ? m.ph - VIEW_H : clamp(ty, 0, m.ph - VIEW_H);
    const k = now ? 1 : Math.min(1, dt * 6); this.cam.x += (tx - this.cam.x) * k; this.cam.y += (ty - this.cam.y) * k;
  }
  die() { this.over = 0.001; this.sfx('lose'); this.puff(this.player.x, this.player.y - 10, 30, 'R'); this.player.gone = true; }
  onDead() { Game.push(new Death(this)); }

  // ---- рисование
  ambient() { const m = this.map; if (m.ambient) return m.ambient; const d = DayCycle.at(this.hour); return mixHex(d.tint, '#262c58', clamp(d.stars, 0, 1) * 0.62); }
  draw(ctx) {
    const sh = this.shake > 0 ? Math.round(Math.sin(this.shake * 95) * 3) : 0, cx = Math.round(this.cam.x), cy = Math.round(this.cam.y) + sh, m = this.map, out = m.sky === 'forest' || m.sky === 'town', night = m.ambient ? 1 : clamp(DayCycle.at(this.hour).stars * 1.3, 0, 1);
    Backdrop.draw(ctx, this);
    const lights = [];
    if (night > 0.05) for (const l of m.lights) lights.push({ x: l.x - cx, y: l.y - cy, r: l.r + (l.fl ? Math.sin(this.time * 9 + l.x) * 3 : 0), c: l.c, k: night * (l.fl ? 0.85 + Math.sin(this.time * 13 + l.x) * 0.12 : 0.95) });
    for (const e of this.ents) if (e.light) { const l = e.light(this); if (l) lights.push({ ...l, x: l.x - cx, y: l.y - cy }); }
    for (const s of this.shots) if (s.glow) lights.push({ x: s.x - cx, y: s.y - cy, r: 34, c: s.glow, k: 0.9 });
    for (const f of this.flashes) lights.push({ x: f.x - cx, y: f.y - cy, r: Math.round(f.r), c: f.c, k: 1 });
    if (!this.player.gone) lights.push({ x: this.player.x - cx, y: this.player.y - 12 - cy, r: 80, c: 'S', k: night * 0.9 });
    Light.render(ctx, this.ambient(), lights, c => {
      c.save(); c.translate(-cx, -cy);
      c.drawImage(m.backC, 0, 0); this.garlands(c, night);
      for (const g of this.ghosts) { c.globalAlpha = g.t * 2; Sprites.draw(c, heroSprite(this.player.heroId, g.f, this.player.hat), g.x, g.y + 2, { flip: g.d < 0 }); } c.globalAlpha = 1;
      const vis = e => e.x > cx - 140 && e.x < cx + VIEW_W + 140;
      for (const e of this.ents) if (!e.top && vis(e)) e.draw(c, this);
      this.drawPeers(c); this.player.draw(c, this);
      for (const e of this.ents) if (e.top && vis(e)) e.draw(c, this);
      for (const s of this.shots) if (!s.spark && !s.code) s.draw(c);
      c.drawImage(m.frontC, 0, 0); c.restore();
    });
    ctx.save(); ctx.translate(-cx, -cy);
    for (const s of this.shots) if (s.spark || s.code) s.draw(ctx);
    for (const p of this.parts) { if (p.fade) ctx.globalAlpha = clamp(p.t / p.fade, 0, 1) * 0.55; ctx.fillStyle = PAL[p.c] || p.c; const s = p.s || 2; ctx.fillRect(Math.round(p.x), Math.round(p.y), s, s); ctx.globalAlpha = 1; }
    for (const r of this.rings) { const k = r.t / 0.35, n = 40; ctx.fillStyle = PAL[r.c]; ctx.globalAlpha = 1 - k; for (let i = 0; i < n; i++) { const a = i / n * 6.283; ctx.fillRect(Math.round(r.x + Math.cos(a) * r.r * k), Math.round(r.y + Math.sin(a) * r.r * k), 3, 3); } } ctx.globalAlpha = 1;
    for (const v of this.waves) for (let q = 0; q < 3; q++) { const R = v.t * 330 - q * 12; if (R < 6) continue; ctx.fillStyle = PAL[['P', 'Y', 'O'][q]]; ctx.globalAlpha = 1 - v.t * 2; for (let a = -0.6; a <= 0.6; a += 6 / (R + 20)) ctx.fillRect(Math.round(v.x + Math.cos(v.ang + a) * R), Math.round(v.y + Math.sin(v.ang + a) * R), 2, 2); ctx.globalAlpha = 1; }
    for (const b of this.bolts) for (let i = 1; i < b.pts.length; i++) { const [x0, y0] = b.pts[i - 1], [x1, y1] = b.pts[i], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 9); let px = x0, py = y0; for (let k = 1; k <= n; k++) { const j = k < n ? (Math.random() - 0.5) * 11 : 0, x = x0 + (x1 - x0) * k / n + j, y = y0 + (y1 - y0) * k / n + j, L = Math.ceil(Math.hypot(x - px, y - py)); for (let q = 0; q < L; q += 1) { ctx.fillStyle = PAL[(k + i) % 2 ? 'C' : 'W']; ctx.fillRect(Math.round(px + (x - px) * q / L), Math.round(py + (y - py) * q / L), 2, 2); } px = x; py = y; } }
    ctx.restore();
    if (out) { Backdrop.snow(ctx, this, 1 / 60); Backdrop.front(ctx, this); }
    ctx.save(); ctx.translate(-cx, -cy);
    for (const e of this.ents) if (e.overlay) e.overlay(ctx, this); this.peerNames(ctx);
    if (this.player.bubble && !this.player.gone) UI.bubble(ctx, this.player.bubble.s, this.player.x, this.player.y - 42, 'P');
    for (const t of this.texts) Font.draw(ctx, t.s, t.x, t.y, { color: t.c, align: 'center', shadow: 'K' });
    if (this.hint && !Game.scenes[1]) { const { e, label } = this.hint; UI.prompt(ctx, label, clamp(e.x, cx + 60, cx + VIEW_W - 60), Math.max(cy + 40, e.y - (e.hintH || e.h) - 12)); }
    ctx.restore();
    if (this.slowT > 0) { ctx.globalAlpha = 0.12; UI.box(ctx, 0, 0, VIEW_W, VIEW_H, 'M'); ctx.globalAlpha = 1; }
    if (this.hurtFlash > 0 || this.player.hp < this.player.maxHp * 0.25) { ctx.globalAlpha = this.hurtFlash > 0 ? 0.35 : 0.14 + 0.08 * Math.sin(this.time * 6); for (let i = 0; i < 10; i += 2) { ctx.strokeStyle = PAL.R; ctx.lineWidth = 2; ctx.strokeRect(i, i, VIEW_W - i * 2, VIEW_H - i * 2); } ctx.globalAlpha = 1; }
    this.hud(ctx);
    if (this.fade > 0) { ctx.globalAlpha = this.fade; UI.box(ctx, 0, 0, VIEW_W, VIEW_H, 'X'); ctx.globalAlpha = 1; }
  }
  drawPeers() {} peerNames() {}
  garlands(c, night) { for (const [x0, y0, x1, y1, sag] of this.map.garlands) { const n = Math.ceil(Math.abs(x1 - x0) / 3); for (let i = 0; i <= n; i++) { const k = i / n, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * sag + Math.sin(this.time + k * 5) * 0.8; UI.box(c, x, y, 3, 1, 'K'); if (i % 4 === 2) { const on = (Math.floor(this.time * 2) + i / 4) % 3 > 0.9; UI.box(c, x, y + 1, 2, 3, on ? ['R', 'P', 'M', 'O'][(i >> 2) % 4] : 'V'); } } } }
  hud(ctx) {
    const p = this.player, st = this.st, H = VIEW_H;
    // здоровье
    UI.frame(ctx, 6, H - 34, 116, 28, 'N', 'K'); UI.frame(ctx, 8, H - 32, 24, 24, 'S', 'K'); heroFace(ctx, p.heroId, p.hat, undefined, 9, H - 31, 22);
    UI.box(ctx, 36, H - 30, 82, 9, 'K'); UI.box(ctx, 37, H - 29, 80 * p.hp / p.maxHp, 7, p.hp < p.maxHp * 0.3 ? 'R' : 'M'); UI.box(ctx, 37, H - 29, 80 * p.hp / p.maxHp, 2, p.hp < p.maxHp * 0.3 ? 'O' : 'C'); if (p.shield > 0) UI.box(ctx, 37, H - 23, 80 * p.shield / 40, 1, 'P'); Font.draw(ctx, Math.ceil(p.hp), 77, H - 29, { align: 'center', color: 'K' });
    const vest = p.heroId === 'vest';
    const k = vest && p.buffs.armor > 0 ? p.buffs.armor / VEST_ACTIVE : clamp(1 - p.cd / (vest ? VEST_RECHARGE : 14), 0, 1);
    Font.draw(ctx, 'Q', 36, H - 17, { color: 'P' }); UI.box(ctx, 44, H - 17, 74, 8, 'K'); UI.box(ctx, 45, H - 16, 72 * k, 6, k === 1 ? 'D' : 'S'); Font.draw(ctx, vest ? vestLabel(p.buffs.armor, p.cd) : p.hero.ability.slice(0, 12), 81, H - 16, { align: 'center', color: k === 1 ? 'W' : 'G' });
    // оружие
    [p.basic(), ...st.slots].forEach((s, i) => { const x = 128 + i * 46, on = st.cur === i; UI.frame(ctx, x, H - 28 - (on ? 3 : 0), 43, 22, on ? 'D' : 'N', on ? 'P' : 'K'); Font.draw(ctx, i + 1, x + 3, H - 26 - (on ? 3 : 0), { color: 'G' }); if (!s) return; Sprites.draw(ctx, 'gun_' + s.id, x + 23, H - 13 - (on ? 3 : 0)); Font.draw(ctx, Math.floor(s.ammo), x + 40, H - 14 - (on ? 3 : 0), { align: 'right', color: s.ammo < (s.base ? 4 : WEAPONS[s.id].ammo * 0.25) ? 'R' : 'P', shadow: 'K' }); });
    // сумка
    const own = Object.keys(ITEMS).filter(q => st.bag[q] > 0); UI.frame(ctx, 268, H - 28, 25, 22, 'N', own.length ? 'B' : 'K'); Font.draw(ctx, 'F', 270, H - 26, { color: 'P' }); if (st.item && st.bag[st.item] > 0) { Sprites.draw(ctx, 'item_' + st.item, 282, H - 8); Font.draw(ctx, st.bag[st.item], 291, H - 14, { align: 'right', shadow: 'K' }); if (own.length > 1) Font.draw(ctx, 'C ЕЩЁ ' + (own.length - 1), 297, H - 15, { color: 'G', shadow: 'K' }); }
    // доска
    if (Save.data.board && !this.pvp) { const bx = 372, r = p.board ? p.board.t / (p.board.b.time * Meta.bonus()) : p.boardCd > 0 ? 1 - p.boardCd / 14 : 1; UI.frame(ctx, bx, H - 28, 48, 22, p.board ? 'D' : 'N', r === 1 && !p.board ? 'P' : 'K'); Font.draw(ctx, 'G', bx + 3, H - 26, { color: 'P' }); Sprites.draw(ctx, 'board_' + Save.data.board, bx + 27, H - 13); UI.box(ctx, bx + 2, H - 10, 44 * r, 2, p.board ? 'C' : 'M'); }
    const lv = Meta.level(); UI.frame(ctx, 6, 24, 74, 11, 'N', 'K'); UI.box(ctx, 7, 32, 72 * lv.x / lv.need, 2, 'P'); Font.draw(ctx, 'MMR ' + Save.data.mmr, 9, 25, { color: Meta.rank().c }); if (Meta.isSnow()) { ctx.drawImage(Sprites.get('icon_snowday'), 84, 23); Font.draw(ctx, 'x5 MMR', 99, 26, { color: 'C', shadow: 'K' }); }
    let bx = 8; for (const [b, n, c] of [['armor', 'ЩИТ', 'C'], ['rapid', 'ХИТ', 'P'], ['energy', 'ЭНЕРГИЯ', 'M'], ['pelmeni', 'УРОН x2', 'O'], ['brat', 'БРАТ x3', 'P'], ['flow', 'ФЛОУ', 'R'], ['rainbow', 'РАДУГА', 'C']]) if (p.buffs[b] > 0) { const s = n + ' ' + Math.ceil(p.buffs[b]); Font.draw(ctx, s, bx, H - 45, { color: c, shadow: 'K' }); bx += Font.width(s) + 10; }
    UI.counter(ctx, 6, 6, Save.data.bank); UI.frame(ctx, VIEW_W - 22, 5, 16, 15, 'N', 'K'); UI.box(ctx, VIEW_W - 17, 9, 2, 7, 'W'); UI.box(ctx, VIEW_W - 13, 9, 2, 7, 'W');
    this.hudTop(ctx);
    if (this.boss && !this.boss.dead && !this.boss.quiet) { const b = this.boss; Font.draw(ctx, b.name, 240, 26, { align: 'center', shadow: 'K' }); UI.frame(ctx, 129, 35, 222, 9, 'K', 'W'); UI.box(ctx, 130, 36, 220 * clamp(b.hp / b.max, 0, 1), 7, 'R'); UI.box(ctx, 130, 36, 220 * clamp(b.hp / b.max, 0, 1), 2, 'O'); if (b.guarded && b.guarded()) UI.box(ctx, 130, 41, 220, 2, 'C'); }
    const t = this.toasts[0]; if (t) { const y = 50 - Math.max(0, t.t - 3.4) * 200 - Math.max(0, 0.2 - t.t) * 300, w = Math.max(Font.width(t.a), Font.width(t.b)) + (t.icon ? 54 : 20); UI.panel(ctx, 240 - w / 2, y, w, 32, false); if (t.icon) { const s = Sprites.get(t.icon); ctx.drawImage(s, Math.round(240 - w / 2 + 24 - s.width / 2), Math.round(y + 16 - s.height / 2)); } const x = 240 - w / 2 + (t.icon ? 46 : 10); Font.draw(ctx, t.a, x, y + 7, { color: 'P' }); Font.draw(ctx, t.b, x, y + 18, { color: 'L' }); }
    if (this.banner > 0 && this.map.name) { ctx.globalAlpha = clamp(this.banner, 0, 1); Font.draw(ctx, this.map.name, 240, 78, { scale: 2, align: 'center', shadow: 'K' }); if (this.map.sub) Font.draw(ctx, this.map.sub, 240, 98, { align: 'center', color: 'P', shadow: 'K' }); ctx.globalAlpha = 1; }
  }
  hudTop() {}
}
Object.assign(UI, {
  prompt(ctx, s, x, y) { const w = Font.width(s) + 24; x = Math.round(x - w / 2); y = Math.round(y - 12 + Math.sin(Game.t * 4)); this.frame(ctx, x, y, w, 14, 'N', 'K'); this.box(ctx, x + 3, y + 2, 11, 10, 'M'); Font.draw(ctx, 'E', x + 6, y + 4, { color: 'K' }); Font.draw(ctx, s, x + 18, y + 4); },
});
// Точка взаимодействия
class Spot extends Ent {
  constructor(x, y, o) { super(x * TILE, y * TILE, o.w || 26, o.h || 36); this.always = true; Object.assign(this, o); this.h = o.h || 36; this.w = o.w || 26; }
  update(dt, w) { this.t += dt; if (this.tickFn) this.tickFn(dt, w); if ((!this.when || this.when(w)) && !w.player.gone && !w.player.hidden && overlap(this.box(), w.player.box())) w.offer(this, typeof this.label === 'function' ? this.label(w) : this.label, () => this.fn(w, this)); }
  draw(c, w) { if (this.paint) this.paint(c, this, w); const s = typeof this.sprite === 'function' ? this.sprite(w) : this.sprite; if (s) Sprites.draw(c, s, this.x, this.y + 1 - (this.lift || 0), { flip: this.flip }); if (this.mark && this.mark(w)) { const y = this.y - (this.hintH || this.h) - 12 + Math.sin(this.t * 4) * 2; Font.draw(c, '!', this.x, y, { scale: 2, align: 'center', color: 'P', shadow: 'K' }); } }
  light(w) { return this.glow ? { x: this.x, y: this.y - (this.glowY || this.h / 2), r: this.glow, c: this.glowC || 'O', k: 0.85 } : null; }
}
class Npc extends Spot {
  constructor(id, x, y, talk, o = {}) { super(x, y, { label: 'ПОГОВОРИТЬ', h: 32, w: 34, fn: w => Game.push(new Dialogue(talk(w), w, null, id)), glow: 34, ...o }); this.id = id; this.name = NPCS[id].name; }
  draw(c, w) { const d = w.player.x < this.x; Sprites.draw(c, npcSprite(this.id, 'idle_' + (1 + Math.floor(this.t * 2) % 2)), this.x, this.y + 2, { flip: d }); if (this.mark && this.mark(w)) Font.draw(c, '!', this.x, this.y - 50 + Math.sin(this.t * 4) * 2, { scale: 2, align: 'center', color: 'P', shadow: 'K' }); }
  overlay(c, w) { if (Math.abs(this.x - w.player.x) < 110) Font.draw(c, this.name, this.x, this.y - (this.mark && this.mark(w) ? 60 : 44), { align: 'center', color: 'L', shadow: 'K' }); }
}
class Gate extends Spot {
  constructor(x, y, to, spawn, o = {}) { super(x, y, { label: 'ВОЙТИ', sprite: 'door_wood', h: 44, w: 26, ...o }); this.fn = w => { const no = o.lock && o.lock(w); if (no) { w.sfx('locked'); w.text(no, this.x, this.y - 58, 'R'); return; } w.sfx('door'); w.travel(to, spawn); }; }
}
class Exit extends Ent { constructor(x, y, w, h, to, spawn) { super((x + w / 2) * TILE, (y + h) * TILE, w * TILE, h * TILE); this.to = to; this.sp = spawn; this.always = true; } update(dt, w) { if (!w.player.gone && overlap(this.box(), w.player.box())) w.travel(this.to, this.sp); } draw() {} }
class Mover extends Ent {
  constructor(x, y, dx, dy, period, phase = 0) { super(x * TILE, y * TILE, 44, 9); this.ox = this.x; this.oy = this.y; Object.assign(this, { dx: dx * TILE, dy: dy * TILE, per: period, ph: phase, always: true, t: 0 }); }
  update(dt, w) { this.t += dt; const k = (1 - Math.cos((this.t / this.per + this.ph) * 6.283)) / 2, nx = this.ox + this.dx * k, ny = this.oy + this.dy * k, mx = nx - this.x, my = ny - this.y, p = w.player, top = this.y; this.x = nx; this.y = ny; if (p.vy >= 0 && !(p.drop > 0) && !p.climb && Math.abs(p.x - nx) < 25 && p.y > top - 3 && p.y < top + 9 + Math.abs(my)) { p.y = ny; p.vy = 0; p.ground = true; p.onOneway = true; if (!w.map.solidPx(p.x + mx + Math.sign(mx) * 6, p.y - 8)) p.x += mx; } }
  draw(c) { Sprites.draw(c, 'lift', this.x, this.y + 10); }
}
Sprites.def('lift', 46, 12, g => g.rect(1, 1, 44, 5, 'Y').rect(1, 1, 44, 1, 'P').rect(1, 5, 44, 2, 'O').rect(4, 7, 5, 3, 'S').rect(37, 7, 5, 3, 'S').rect(21, 2, 4, 3, 'V').outline());
class Chest extends Spot {
  constructor(x, y, pid, loot) { super(x, y, { label: 'ОТКРЫТЬ СУНДУК', h: 22, w: 30, glow: 30 }); this.pid2 = pid; this.sprite = () => Story.s.taken[pid] ? 'chest_open' : 'chest'; this.when = () => !Story.s.taken[pid]; this.fn = w => { Story.s.taken[pid] = 1; w.sfx('chest'); w.puff(this.x, this.y - 10, 14, 'P'); for (const l of loot || [pick(RARE), pick(Object.keys(ITEMS)), 'tangerine']) if (WEAPONS[l]) w.add(new GunPick(l, this.x, this.y - 14, null, true)); else if (ITEMS[l]) w.add(new ItemPick(l, this.x, this.y - 14, true)); w.dropGifts(3, this.x, this.y - 14); Story.save(w); }; }
}
