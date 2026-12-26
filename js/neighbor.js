// Сосед: ходит по дому по делам, слышит шум, видит, гонится, запоминает, где тебя поймал
class Neighbor extends Ent {
  constructor(x, f, map) { super(x * TILE, 0, 14, 28); this.m = map; this.f = f; this.y = map.floors[f] * TILE; Object.assign(this, { always: true, enemy: true, state: 'work', dir: 1, i: 0, wait: 1, sus: 0, lost: 0, ice: 0, stun: 0, climbing: null, anim: 0, hp: 1, max: 1, slowable: true }); }
  hit(d, w, s) { this.stun = 0.35; this.flash = 0.1; w.text('ЭЙ!', this.x, this.y - 40, 'R'); this.hear(s && s.x0 !== undefined ? s.x0 : w.player.x, w.player.y, false, w); }
  freeze(t) { this.ice = t; } go(x, f) { this.to = { x, f }; }
  floorAt(y) { let b = 0; this.m.floors.forEach((v, i) => { if (Math.abs(v * TILE - y) < Math.abs(this.m.floors[b] * TILE - y)) b = i; }); return b; }
  hear(x, y, lure, w) { if (this.state === 'chase' && !lure) return; if (Math.hypot(x - this.x, y - this.y) < 14) return; if (this.state !== 'alert') w.sfx('spot'); this.state = 'alert'; this.say = { s: lure ? 'Что за шум?!' : 'Кто здесь?', t: 1.6 }; this.go(x, this.floorAt(y)); this.wait = 0.45; this.search = 2.6; }
  sees(w) { const p = w.player; if (p.hidden || p.gone) return false; const dx = p.x - this.x; if (Math.abs(p.y - this.y) > 26 || Math.abs(dx) > (p.crouch ? 120 : 210)) return false; if (Math.sign(dx) !== this.dir && Math.abs(dx) > 26) return false; return w.map.clear(this.x, this.y - 20, p.x, p.y - (p.crouch ? 6 : 14)); }
  move(dt, v) {
    if (!this.to) return true; const st = this.to;
    if (st.f !== this.f || this.climbing != null) {
      if (this.climbing == null) { const next = st.f > this.f ? this.f + 1 : this.f - 1, up = Math.min(this.f, next); let best = null; for (const s of this.m.stairs) if (s.f === up && (!best || Math.abs(s.x * TILE + 8 - this.x) < Math.abs(best.x * TILE + 8 - this.x))) best = s; if (!best) return true; const sx = best.x * TILE + 8; if (Math.abs(sx - this.x) > 3) { this.dir = Math.sign(sx - this.x); this.x += this.dir * v * dt; this.anim += v * dt / 9; return false; } this.climbing = next; this.x = sx; }
      const ty = this.m.floors[this.climbing] * TILE, d = Math.sign(ty - this.y); this.y += d * v * 0.9 * dt; this.anim += v * dt / 9; if ((ty - this.y) * d <= 0) { this.y = ty; this.f = this.climbing; this.climbing = null; } return false;
    }
    const d = st.x - this.x; if (Math.abs(d) < 4) return true; this.dir = Math.sign(d); this.x += this.dir * Math.min(v * dt, Math.abs(d)); this.anim += v * dt / 9; this.stepT = (this.stepT || 0) + v * dt; if (this.stepT > 30) { this.stepT = 0; this.stepped = true; } return false;
  }
  update(dt, w) {
    this.t += dt; this.flash -= dt; if (this.say && (this.say.t -= dt) <= 0) this.say = null; if (this.ice > 0) { this.ice -= dt; return; } if (this.stun > 0) { this.stun -= dt; return; }
    const p = w.player, see = this.sees(w); if (this.stepped) { this.stepped = false; if (Math.hypot(p.x - this.x, p.y - this.y) < 260) w.sfx('heavy'); }
    if (see) { this.sus += dt * (Math.abs(p.x - this.x) < 80 ? 5 : p.crouch ? 1.1 : 2); if (this.sus >= 1 && this.state !== 'chase') { this.state = 'chase'; w.sfx('alarm'); this.say = { s: pick(['А ну стой!', 'Вон из моего дома!', 'Опять ты?!']), t: 1.4 }; } } else this.sus = Math.max(0, this.sus - dt * 0.6);
    if (this.state === 'chase') {
      w.song = 'chase'; if (see || (!p.hidden && Math.hypot(p.x - this.x, p.y - this.y) < 40)) { this.lost = 0; this.go(p.x, this.floorAt(p.y)); } else { this.lost += dt; if (this.lost < 1.4 && !p.hidden) this.go(p.x, this.floorAt(p.y)); }
      this.sus = 1; this.move(dt, 119); if (p.hidden && this.lost < 0.7 && Math.abs(p.x - this.x) < 26 && Math.abs(p.y - this.y) < 20) return w.caught(this, true);
      if (this.lost > 4.5) { this.state = 'alert'; this.search = 3; this.sus = 0; this.say = { s: 'Показалось...', t: 1.5 }; }
      if (!p.hidden && p.inv <= 0.1 && Math.abs(p.x - this.x) < 13 && Math.abs(p.y - this.y) < 26) w.caught(this);
      return;
    }
    w.song = 'house';
    if (this.state === 'alert') { if (this.wait > 0) { this.wait -= dt; return; } if (this.move(dt, 78)) { this.search -= dt; if (Math.random() < dt * 1.4) this.dir *= -1; if (this.search <= 0) { this.state = 'work'; this.wait = 0.5; } } return; }
    if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) { this.i = (this.i + 1) % this.m.route.length; const r = this.m.route[this.i]; this.go(r.x * TILE, r.f); } return; }
    if (!this.to) { const r = this.m.route[this.i]; this.go(r.x * TILE, r.f); } if (this.move(dt, 44)) { const r = this.m.route[this.i]; this.wait = r.t; if (r.d) this.dir = r.d; if (r.s && Math.abs(p.x - this.x) < 260) this.say = { s: r.s, t: 2.2 }; }
  }
  draw(c) { Sprites.draw(c, npcSprite('sosed', this.climbing != null || (this.anim % 1000 && this.moving()) ? 'run_' + (1 + Math.floor(this.anim) % 4) : 'idle_' + (1 + Math.floor(this.t * 2) % 2)), this.x, this.y + 2, { flip: this.dir < 0, flash: this.flash > 0 }); if (this.ice > 0) { c.globalAlpha = 0.6; UI.box(c, this.x - 12, this.y - 34, 24, 35, 'C'); c.globalAlpha = 1; } }
  moving() { const m = this.anim !== this.pa; this.pa = this.anim; return m; }
  light() { return this.state === 'chase' ? { x: this.x + this.dir * 40, y: this.y - 18, r: 70, c: 'R', k: 0.8 } : { x: this.x + this.dir * 34, y: this.y - 18, r: 56, c: 'O', k: 0.65 }; }
  overlay(c, w) {
    if (this.say) UI.bubble(c, this.say.s, this.x, this.y - 44, this.state === 'chase' ? 'O' : 'W');
    if (this.sus > 0.05 && this.state !== 'chase') { UI.box(c, this.x - 10, this.y - 42, 20, 4, 'K'); UI.box(c, this.x - 9, this.y - 41, 18 * Math.min(1, this.sus), 2, 'P'); Font.draw(c, '?', this.x, this.y - 53, { align: 'center', color: 'P', shadow: 'K' }); }
  }
}
Object.assign(StoryWorld.prototype, {
  caught(n, hid) {
    if (this.busted || this.player.buffs.armor > 0) return; this.busted = true; this.sfx('lose'); this.shake = 0.4; const s = Story.s, p = this.player; s.caught++; if (!hid && s.traps.length < 7) s.traps.push([Math.round(p.x), Math.round(p.y)]);
    const k = s.caught; p.hidden = null;
    talk(this, (function* (w) { yield ['sosed', k === 1 ? 'Не лезь в мой подвал. Ради твоего же блага.' : k === 2 ? 'Опять. Каждый день одно и то же. Буквально.' : k === 3 ? 'Я тоже умею учиться. Смотри под ноги.' : pick(['Я поставил капканы там, где ты ходишь. Люблю порядок.', 'Уходи. Она спит.', 'Ты помнишь прошлый раз? Странно. Никто не помнит.'])]; yield [null, 'Тебя выставили на улицу.' + (hid ? '' : ' Там, где тебя поймали, появился капкан.')]; w.busted = false; w.travel('town', 'yard'); })(this));
  },
});
class Trap extends Ent {
  constructor(x, y) { super(x, y, 18, 6); this.always = true; }
  update(dt, w) { const p = w.player; if (this.done || p.hidden) return; if (overlap(this.box(), p.box())) { if (p.crouch) { w.offer(this, 'ОБЕЗВРЕДИТЬ', () => { this.dead = true; Story.s.traps = Story.s.traps.filter(t => Math.abs(t[0] - this.x) > 2 || Math.abs(t[1] - this.y) > 2); w.sfx('click'); }); return; } if (p.buffs.armor > 0) return; this.done = true; p.hit(8, w, {}); p.frozen = 1.3; w.sfx('trap'); w.noise(this.x, this.y, 500); } }
  draw(c) { Sprites.draw(c, 'trap', this.x, this.y + 1); }
}
class Hide extends Spot {
  constructor(x, y) { super(x, y, { label: 'СПРЯТАТЬСЯ', sprite: 'wardrobe', h: 50, w: 30 }); this.top = false; this.fn = w => { w.player.hidden = this; w.sfx('creak'); }; }
  update(dt, w) { if (w.player.hidden === this) { if (Input.pressed('use') || Input.pressed('jump') || Input.pressed('left') || Input.pressed('right')) { w.player.hidden = null; w.sfx('creak'); } return; } super.update(dt, w); }
  overlay(c, w) { if (w.player.hidden === this) { UI.prompt(c, 'ВЫЙТИ', this.x, this.y - 62); UI.box(c, this.x - 4, this.y - 38, 2, 1, 'W'); UI.box(c, this.x + 3, this.y - 38, 2, 1, 'W'); } }
}
