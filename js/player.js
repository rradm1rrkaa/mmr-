// Герой: WASD, прыжок, рывок, лестницы, прицел мышью
const GRAV = 900;
class Player {
  constructor(st) {
    st.snow ??= SNOW_START; st.java ??= JAVA_MAX; this.board = null; this.boardCd = 0;
    this.st = st;                       // то, что переживает смену карты: здоровье, оружие, сумка
    this.wear(Save.data.hero, Save.data.hat, true);
    Object.assign(this, { x: 0, y: 0, vx: 0, vy: 0, w: 10, h: 21, dir: 1, ang: 0, ground: false, coyote: 0, buffer: 0, jumps: 0, anim: 0, inv: 0, hurtT: 0, reload: 0, recoil: 0, empty: 0, dash: 0, dashCd: 0, cd: 0, shield: 0, drop: 0, climb: false, buffs: {}, bubble: null, guardT: 0, frozen: 0, gone: false, hidden: null, step: 0 });
    if (!st.hp) st.hp = this.maxHp;
  }
  get hp() { return this.st.hp; } set hp(v) { this.st.hp = v; }
  // НГ-версия уже в шапке Деда Мороза, поэтому работает её бонус
  get extra() { return nyOn(this.heroId) ? HATS.santa : (this.hat && HATS[this.hat]) || {}; }
  refresh() { this.bo = Meta.stats(this.fair); if (this.st.hp > this.maxHp) this.st.hp = this.maxHp; }
  get maxHp() { return (this.hero.hearts + (this.extra.hearts || 0)) * 25 + 25 + this.bo.hp; }
  get speed() { return (56 + (this.hero.speed + (this.extra.speed || 0)) * 2.9) * (this.buffs.energy > 0 ? 1.3 : 1) * (this.buffs.flow > 0 ? 1.5 : 1) * (1 + this.bo.speed) * (this.board ? 1.5 : 1); }
  get power() { return (1 + (this.hero.power - 1) * 0.35 + (this.extra.power || 0) * 0.3) * (1 + this.bo.power) * (this.buffs.pelmeni > 0 ? 2 : 1) * (this.buffs.brat > 0 ? 3 : 1); }
  wear(id, hat, first) { this.bo = this.bo || Meta.stats(this.fair); const k = first ? 0 : this.st.hp / this.maxHp; this.heroId = id; this.hero = HEROES[id]; this.hat = hat; if (!first) this.st.hp = Math.max(1, Math.round(k * this.maxHp)); this.refresh(); }
  box() { return { x: this.x - this.w / 2, y: this.y - this.h, w: this.w, h: this.h }; }
  weapon() { const s = this.st.cur ? this.st.slots[this.st.cur - 1] : null; return s || this.basic(); }
  basic() { const id = this.hero.base || 'snow'; return { id, ammo: this.st[id], base: true }; }
  shoulder() { return [this.x + this.dir * 1, this.y - (this.crouch ? 6 : this.hero.skin ? 13 : 10) - (this.board ? 7 : 0)]; }

  update(dt, w) {
    for (const k in this.buffs) if (k !== 'armor') this.buffs[k] -= dt;
    this.inv -= dt; this.hurtT -= dt; this.reload -= dt; this.recoil -= dt; this.empty -= dt; this.dashCd -= dt; tickAbility(this, dt); this.guardT -= dt; this.drop -= dt; this.frozen -= dt;
    if (this.bubble && (this.bubble.t -= dt) <= 0) this.bubble = null;
    this.st.java = Math.min(JAVA_MAX, this.st.java + dt * 1.5); boardTick(this, dt, w); if (Input.pressed('board')) rideBoard(this, w);
    if (this.buffs.rainbow > 0) { this.hp = Math.min(this.maxHp, this.hp + dt * 5); w.parts.push({ x: this.x + (Math.random() - 0.5) * 18, y: this.y - Math.random() * 34, vx: 0, vy: -30, t: 0.5, c: HUES[Math.floor(Math.random() * 8)] }); }
    if (this.hidden) { this.x = this.hidden.x; this.vx = this.vy = 0; return; }
    const L = Input.down('left'), R = Input.down('right'), U = Input.down('up'), Dn = Input.down('down'), stun = this.hurtT > 0 || this.frozen > 0, ax = stun ? 0 : (R ? 1 : 0) - (L ? 1 : 0);
    this.aim(w, ax);
    // лестница
    const tx = Math.floor(this.x / TILE), onL = w.map.at(tx, Math.floor((this.y - 8) / TILE)) === T.LADDER, belowL = w.map.at(tx, Math.floor((this.y + 2) / TILE)) === T.LADDER;
    if (!this.climb && !stun && ((U && onL) || (Dn && belowL && this.ground && this.onOneway)) && Math.abs(this.x - tx * TILE - 8) < 9) { this.climb = true; if (Dn && !onL) this.y += 5; }
    if (this.climb) {
      this.x += (tx * TILE + 8 - this.x) * 0.3; this.vx = 0; this.vy = (Dn ? 85 : 0) - (U ? 78 : 0); this.crouch = false; this.h = 21; this.jumps = 0;
      if (Input.pressed('jump')) { this.climb = false; this.vx = ax * this.speed; this.vy = Dn ? 0 : -230; if (Dn) this.drop = 0.2; w.sfx('jump'); }
      else { moveTiles(this, dt, w.map); this.anim += Math.abs(this.vy) * dt / 9; const t2 = w.map.at(tx, Math.floor((this.y - 3) / TILE)); if (t2 !== T.LADDER || (this.ground && Dn)) { this.climb = false; if (U && t2 !== T.LADDER) { this.y = Math.ceil((this.y - 6) / TILE) * TILE; this.vy = 0; } } }
      this.shoot(w); this.common(w); return;
    }
    const low = this.crouch && (w.map.solidPx(this.x - 4, this.y - 20) || w.map.solidPx(this.x + 4, this.y - 20));
    this.crouch = this.ground && !stun && (Dn || low); this.h = this.crouch ? 12 : 21;
    // рывок
    if (Input.pressed('dash') && this.dashCd <= 0 && !stun) { this.dash = 0.17; this.dashCd = 0.75 * Math.max(0.35, 1 - this.bo.dash); this.dashDir = ax || this.dir; this.inv = Math.max(this.inv, 0.2); w.sfx('dash'); w.puff(this.x, this.y, 6); }
    if (this.dash > 0) { this.dash -= dt; this.vx = this.dashDir * 330; this.vy = Math.min(this.vy, 0) * 0.5; if (Math.random() < 0.7) w.ghosts.push({ x: this.x, y: this.y, f: 'run_1', d: this.dir, t: 0.22 }); }
    else if (!stun || this.frozen > 0) { const target = ax * this.speed * (this.buffs.chilled > 0 ? 0.4 : 1) * (this.crouch ? 0.45 : 1), acc = this.ground ? 1100 : 760; this.vx += clamp(target - this.vx, -acc * dt, acc * dt); }
    // прыжок
    if (Input.pressed('jump')) { if (Dn && this.ground && this.onOneway) { this.drop = 0.18; this.y += 1; this.ground = false; } else this.buffer = 0.12; } else this.buffer -= dt;
    this.coyote = this.ground ? 0.09 : this.coyote - dt; if (this.ground) this.jumps = 0;
    if (this.buffer > 0 && !stun && !low) { if (this.coyote > 0) this.jump(w, 312); else if (this.jumps < 1) { this.jumps++; this.jump(w, 280); } }
    if (this.vy < -110 && !Input.down('jump') && !this.launched) this.vy += 1500 * dt; if (this.vy >= 0) this.launched = false;
    this.vy = Math.min(this.vy + GRAV * dt, 430);
    const fall = this.vy; moveTiles(this, dt, w.map);
    if (this.landed && fall > 120) { w.puff(this.x, this.y, 4); if (fall > 330) w.noise(this.x, this.y, 130); w.sfx('step'); }
    if (this.ground && Math.abs(this.vx) > 20) { this.step += Math.abs(this.vx) * dt; if (this.step > 26) { this.step = 0; if (!this.crouch) { w.sfx('step'); if (!this.board) w.noise(this.x, this.y, 62 * this.bo.quiet); if (w.map.skin === 'snow') w.puff(this.x - this.dir * 3, this.y, 1); } } }
    this.anim += Math.abs(this.vx) > 12 ? dt * this.vx * this.dir / 9 : dt * 2.2;
    this.shoot(w); this.common(w);
  }
  jump(w, v) { this.vy = -v * (1 + this.bo.jump); this.ground = false; this.coyote = 0; this.buffer = 0; w.puff(this.x, this.y, 4); w.sfx('jump'); }
  aim(w, ax) {
    const [sx, sy] = this.shoulder();
    if (Input.usedMouse && !Touch.el) { const mx = Input.mouse.x + w.cam.x, my = Input.mouse.y + w.cam.y; this.ang = Math.atan2(my - sy, mx - sx); this.dir = mx < this.x ? -1 : 1; return; }
    // без мыши: ближайшая видимая цель, иначе вперёд
    if (ax) this.dir = ax; let best = null, bd = 210;
    for (const e of w.targetsFor({ owner: w.me })) { const d = Math.hypot(e.x - sx, e.y - e.h / 2 - sy); if (d < bd && w.map.clear(sx, sy, e.x, e.y - e.h / 2)) { bd = d; best = e; } }
    if (best) { this.ang = Math.atan2(best.y - best.h / 2 - sy, best.x - sx); if (Input.down('fire')) this.dir = best.x < this.x ? -1 : 1; else if (Math.sign(best.x - this.x) !== this.dir) this.ang = this.dir > 0 ? 0 : Math.PI; } else this.ang = (this.dir > 0 ? 0 : Math.PI) + (Input.down('up') ? -this.dir * 0.8 : 0);
  }
  shoot(w) {
    if (!Input.down('fire') || this.reload > 0 || this.hurtT > 0 || this.frozen > 0 || w.peace) return;
    const s = this.weapon(), W = WEAPONS[s.id]; if (s.base) { if (this.st[s.id] < 1) { this.reload = 0.45; this.empty = 0.4; w.sfx('empty'); w.text(s.id === 'snow' ? 'НЕТ СНЕЖКОВ: СЛЕПИ ИЗ СУГРОБА (E)' : 'КОМПИЛЯЦИЯ...', this.x, this.y - 48, 'R'); return; } this.st[s.id]--; }
    const [x, y] = this.shoulder(); this.reload = W.rate * (this.buffs.rapid > 0 ? 0.5 : this.buffs.energy > 0 ? 0.65 : 1); this.recoil = 0.08;
    const o = { x, y, ang: this.ang, k: this.power, owner: w.me, seed: Math.floor(Math.random() * 1000) }; fireWeapon(w, s.id, o); if (w.net) w.net.fired(s.id, o);
    if (this.buffs.brat > 0 && Math.random() < 0.4) w.text('БРАТ', x + Math.cos(this.ang) * 24, y + Math.sin(this.ang) * 24, 'P');
    w.noise(this.x, this.y, s.base ? 90 : 220);
    if (s.id === 'mandarin' || s.id === 'salut') { this.vx -= Math.cos(this.ang) * 90; this.vy -= Math.sin(this.ang) * 60; w.shake = Math.max(w.shake, 0.12); }
    if (!s.base && --s.ammo <= 0) { this.st.slots[this.st.cur - 1] = null; this.st.cur = this.st.slots.findIndex(q => q) + 1; this.empty = 0.6; w.sfx('empty'); w.text(W.name + ': ПУСТО', this.x, this.y - 34, 'R'); w.puff(x, y, 10, 'G'); }
  }
  common(w) {
    const st = this.st;
    for (let i = 0; i < 3; i++) if (Input.pressed('slot' + (i + 1))) { if (!i || st.slots[i - 1]) { st.cur = i; w.sfx('click'); } }
    if (Input.wheel || Input.pressed('swap')) { let c = st.cur; for (let i = 0; i < 3; i++) { c = (c + (Input.wheel < 0 ? 2 : 1)) % 3; if (!c || st.slots[c - 1]) break; } st.cur = c; w.sfx('click'); }
    if (this.frozen > 0) return;
    if (Input.pressed('ability')) { if (this.cd <= 0) { this.cd = this.heroId === 'vest' ? VEST_RECHARGE : 14; ABILITIES[this.heroId](this, w); w.noise(this.x, this.y, 200); if (w.net) w.net.ability(this.heroId); } else w.sfx('no'); }
    const own = Object.keys(ITEMS).filter(k => st.bag[k] > 0);
    if (!own.includes(st.item)) st.item = own[0] || null;
    if (Input.pressed('nextitem') && own.length) { st.item = own[(own.indexOf(st.item) + 1) % own.length]; w.sfx('click'); }
    if (Input.pressed('item') && st.item) { if (ITEMS[st.item].use(this, w) === false) { w.sfx('no'); w.text('ЗДОРОВЬЕ ПОЛНОЕ', this.x, this.y - 34, 'L'); } else { st.bag[st.item]--; w.sfx('heal'); } }
  }
  heal(n, w) { this.hp = Math.min(this.maxHp, this.hp + n); w.text('+' + n, this.x, this.y - 30, 'M'); for (let i = 0; i < 8; i++) w.parts.push({ x: this.x + (Math.random() - 0.5) * 16, y: this.y - Math.random() * 20, vx: 0, vy: -36, t: 0.6, c: 'M' }); }
  hit(dmg, w, src = {}) {
    if (this.buffs.armor > 0 || this.inv > 0 || this.buffs.flow > 0 || this.gone || this.hidden || w.over || w.peace) return;
    dmg = Math.round(dmg);
    if (this.board && !(src.team === 'p')) return breakBoard(this, w);
    if (src.mob && this.extra.guard && this.guardT <= 0) { this.guardT = 8; this.inv = 0.8; w.text('ШАПКА СПАСЛА!', this.x, this.y - 34, 'C'); return w.sfx('guard'); }
    if (this.shield > 0) { const a = Math.min(this.shield, dmg); this.shield -= a; dmg -= a; w.sfx('guard'); }
    this.inv = src.team === 'p' ? 0 : 0.8; if (!dmg) return;
    this.hp -= dmg; this.climb = false; w.shake = 0.2; w.sfx('hurt'); w.puff(this.x, this.y - 10, 8, 'R'); w.text('-' + dmg, this.x, this.y - 28, 'R'); w.hurtFlash = 0.25;
    if (src.x !== undefined) { this.vx = (this.x < src.x ? -1 : 1) * (src.push || 110); if (src.team !== 'p') { this.vy = -120; this.hurtT = 0.16; } }
    if (this.hp <= 0) { this.hp = 0; w.die(src); }
  }
  frame() {
    if (this.hurtT > 0) return 'hurt'; if (this.climb) return Math.floor(this.anim) % 2 ? 'run_2' : 'run_4'; if (!this.ground) return 'jump'; if (this.crouch) return 'crouch';
    return Math.abs(this.vx) > 12 ? 'run_' + (1 + ((Math.floor(this.anim) % 4) + 4) % 4) : 'idle_' + (1 + ((Math.floor(this.anim) % 2) + 2) % 2);
  }
  draw(c, w) { if (this.gone || this.hidden || (this.inv > 0 && this.hurtT <= 0 && this.dash <= 0 && Math.floor(this.inv * 14) % 2)) return; drawHero(c, { hero: this.heroId, hat: this.hat, ny: nyOn(this.heroId), board: this.board && this.board.id, x: this.x, y: this.y, dir: this.dir, f: this.frame(), ang: this.ang, gun: this.weapon().id, crouch: this.crouch, recoil: this.recoil, climb: this.climb, shield: this.buffs.armor > 0 || this.shield, frozen: this.frozen }, w); }
}
function drawHero(c, p, w) {
  const sk = HEROES[p.hero].skin, up = p.board ? 7 : 0;
  if (p.board) Sprites.draw(c, 'board_' + p.board, p.x, p.y - 2, { flip: p.dir < 0 });
  Sprites.draw(c, heroSprite(p.hero, p.board && p.f !== 'hurt' ? (p.f === 'crouch' ? 'crouch' : 'idle_1') : p.f, p.hat, !!p.ny), p.x, p.y + 2 - up, { flip: p.dir < 0 });
  if (!p.climb && !w.peace) { const g = Sprites.get('gun_' + p.gun), sx = p.x + p.dir, sy = p.y - (p.crouch ? 6 : sk ? 13 : 10) - up; c.save(); c.translate(Math.round(sx), Math.round(sy)); c.rotate(p.ang); if (Math.cos(p.ang) < 0) c.scale(1, -1); c.drawImage(g, (p.gun === 'snow' || p.gun === 'java' ? 5 : 1) - (p.recoil > 0 ? 3 : 0), -Math.round(g.height / 2)); c.fillStyle = PAL.K; c.fillRect(3, -1, 4, 4); c.fillStyle = PAL[HEROES[p.hero].hand || 'H']; c.fillRect(4, 0, 2, 2); c.restore(); }
  if (p.shield > 0) { c.globalAlpha = 0.35 + Math.sin(Game.t * 6) * 0.1; c.strokeStyle = PAL.C; c.lineWidth = 2; c.strokeRect(Math.round(p.x - 12), Math.round(p.y - 30), 24, 33); c.globalAlpha = 1; }
  if (p.frozen > 0) { c.globalAlpha = 0.55; UI.box(c, p.x - 10, p.y - 28, 20, 30, 'C'); UI.box(c, p.x - 8, p.y - 26, 3, 14, 'W'); c.globalAlpha = 1; }
}
// Коронные приёмы
const ABILITIES = {
  zaya(p, w) { for (let i = -3; i <= 3; i++) w.shots.push(new Shot(p.x, p.y - 10, Math.cos(p.ang + i * 0.12) * 380, Math.sin(p.ang + i * 0.12) * 380, { team: 'p', owner: w.me, dmg: 16 * p.power, spr: 'b_carrot', pierce: true, life: 0.8, r: 4 })); w.sfx('throw'); w.text('ХРУСТЬ!', p.x, p.y - 36, 'O'); },
  macan(p, w) { p.buffs.brat = 6; p.bubble = { s: 'БРАТ.', t: 1.6 }; w.sfx('brat'); w.puff(p.x, p.y - 14, 16, 'Y'); },
  madk1d(p, w) { p.buffs.flow = 4; p.bubble = { s: 'ФЛОУ!', t: 1 }; w.sfx('flow'); },
  shlepa(p, w) { pawStrike(w, p.x, p.y); w.sfx('slap'); w.shake = 0.35; w.text('ШЛЁП!', p.x, p.y - 40, 'P'); w.ring(p.x, p.y - 10, 110, 'P'); for (const e of w.targetsFor({ owner: w.me })) if (Math.hypot(e.x - p.x, e.y - p.y) < 110) e.hit(48 * p.power, w, { x: p.x, y: p.y, push: 240, owner: w.me }); for (const s of w.shots) if ((s.team === 'e' || (w.pvp && s.owner !== w.me)) && Math.hypot(s.x - p.x, s.y - p.y) < 120) s.dead = true; },
  capy(p, w) { w.slowT = 5; p.bubble = { s: 'ЧИЛЛ.', t: 1.4 }; p.heal(25, w); w.sfx('chill'); },
};
