// Боссы. Поведение каждого записано сценарием-генератором: yield N значит «подождать N секунд».
const BOSSES = [
  { id: 'dushnila', name: 'СНЕГОВИК-ДУШНИЛА', w: 30, h: 48, hp: 28, script: 'dushnila', banner: 'V' },
  { id: 'troll', name: 'ТРОЛЛЬ ИЗ КОММЕНТОВ', w: 36, h: 46, hp: 54, script: 'troll', banner: 'T' },
  { id: 'ded', name: 'ДЕД ОТМОРОЗ', w: 30, h: 58, hp: 64, script: 'ded', banner: 'S' },
];
// Снаряд босса
class Foe extends Ent {
  constructor(x, y, o) { super(x, y, o.w || 10, o.h || 10); Object.assign(this, { vx: 0, vy: 0, grav: 0, life: 5, foe: true }, o); if (o.hp) this.hit = d => { this.hp -= d; this.flash = 0.1; if (this.hp <= 0) this.pop = true; }; }
  update(dt, g) {
    this.t += dt; this.flash -= dt; this.life -= dt;
    if (this.homing) { const p = g.player, a = Math.atan2(p.y - 10 - this.y + this.h / 2, p.x - this.x); this.vx += Math.cos(a) * this.homing * dt; this.vy += Math.sin(a) * this.homing * dt; const v = Math.hypot(this.vx, this.vy); if (v > 78) { this.vx *= 78 / v; this.vy *= 78 / v; } }
    this.vy += this.grav * dt; this.x += this.vx * dt; this.y += this.vy * dt;
    if (this.grav && this.y >= GROUND) { if (this.bounce-- > 0) { this.y = GROUND; this.vy = -200; } else this.pop = true; }
    if (this.x < 4 || this.x > VIEW_W - 4 || this.life <= 0) this.dead = true;
    if (overlap(this.box(), g.player.box())) { g.hurt(this, 'boss'); if (!this.wave) this.pop = true; }
    if (this.pop) { this.dead = true; g.dust(this.x, this.y - 4, 8, this.color || 'W'); }
  }
  draw(ctx) {
    if (this.word) Font.draw(ctx, this.word, this.x, this.y - 8, { align: 'center', color: 'P', shadow: 'R' });
    else Sprites.draw(ctx, this.sprite, this.x, this.y + (this.wave ? 1 : 0), { flip: this.vx > 0, flash: this.flash > 0 });
  }
}
// Предупреждение на полу, потом срабатывает
class Warn extends Ent {
  constructor(x, w, time, fn) { super(x, GROUND, w, 4); this.time = time; this.fn = fn; }
  update(dt, g) { this.t += dt; this.time -= dt; if (this.time <= 0) { this.dead = true; this.fn(g); } }
  draw(ctx) { if (Math.floor(this.t * 10) % 2) return; UI.box(ctx, this.x - this.w / 2, GROUND - 1, this.w, 3, 'R'); if (this.w < 40) Font.draw(ctx, '!', this.x, GROUND - 12, { align: 'center', color: 'R', shadow: 'K' }); }
}
class Spikes extends Ent {
  constructor(x, w) { super(x, GROUND, w, 13); this.time = 0.75; }
  update(dt, g) { this.time -= dt; if (this.time <= 0) this.dead = true; if (this.time < 0.68 && overlap(this.box(), g.player.box())) g.hurt(this, 'boss'); }
  draw(ctx) {
    const k = Math.min(1, (0.75 - this.time) * 12, this.time * 8);
    for (let x = this.x - this.w / 2; x < this.x + this.w / 2; x += 8) for (let i = 0; i < 4; i++) { const h = (16 - i * 4) * k; UI.box(ctx, x + i, GROUND + 1 - h, 8 - i * 2, h, ['T', 'M', 'C', 'W'][i]); }
  }
}
class Boss extends Ent {
  constructor(n) {
    const b = BOSSES[n]; super(300, GROUND, b.w, b.h);
    Object.assign(this, { n, data: b, name: b.name, hp: b.hp, max: b.hp, dir: -1, pose: 'idle', wait: 0.6, bub: null, ground: true, fly: false, stompCd: 0, alpha: 1 });
  }
  say(s, t = 1.4) { this.bub = { s, t }; }
  get rage() { return this.hp < this.max / 2; }
  aim(g) { this.dir = g.player.x < this.x ? -1 : 1; }
  update(dt, g) {
    this.t += dt; this.flash -= dt; this.stompCd -= dt;
    if (this.bub && (this.bub.t -= dt) <= 0) this.bub = null;
    if (this.dying !== undefined) {
      this.dying -= dt; this.pose = 'tired';
      if (Math.random() < 0.3) { g.dust(this.x + (Math.random() - 0.5) * 40, this.y - Math.random() * 50, 6, ['W', 'P', 'M', 'R'][Math.floor(Math.random() * 4)]); g.sfx('hit'); }
      if (this.dying <= 0) { this.dead = true; g.dust(this.x, this.y - 24, 40); g.bossDown(); }
      return;
    }
    this.gen = this.gen || this[this.data.script](g);
    this.wait -= dt;
    while (this.wait <= 0) { const v = this.gen.next().value || 0; this.wait = Math.max(this.wait, -0.02) + v; if (!v) break; }
    if (!this.fly) { this.vy += GRAVITY * dt; const air = !this.ground; moveBody(this, dt, { solids: g.level.solids.filter(s => !s.oneway) }); if (air && this.ground) { this.vx = 0; g.shake = 0.15; g.sfx('land'); g.dust(this.x, this.y, 10); this.landed = true; } }
    this.x = Math.max(34, Math.min(VIEW_W - 34, this.x));
    const p = g.player;
    if (this.alpha < 1 || !overlap(this.box(), p.box())) return;
    if (p.flow > 0) { if (this.stompCd <= 0) { this.stompCd = 0.45; this.hit(2, g); } return; }
    if (p.vy > 30 && p.y < this.y - this.h + 16) {
      p.vy = -270; p.bounced = true; p.jumps = 0; p.vx = (p.x < this.x ? -1 : 1) * 130;
      if (this.stompCd <= 0) { this.stompCd = 0.7; g.sfx('stomp'); this.hit(3, g); }
    } else g.hurt(this, 'boss');
  }
  hit(dmg, g) {
    if (this.dying !== undefined || this.alpha < 1) return;
    if (this.pose === 'tired') dmg = Math.round(dmg * 1.5 * 2) / 2;   // уставший босс уязвимее
    this.hp -= dmg; this.flash = 0.08; g.sfx('hit');
    g.text(String(dmg), this.x + (Math.random() - 0.5) * 20, this.y - this.h - 4, this.pose === 'tired' ? 'P' : 'W');
    if (this.rage && !this.gaveHeart) { this.gaveHeart = true; g.ents.push(new Heart(192, 30)); }
    if (this.hp <= 0) { this.hp = 0; this.dying = 1.8; this.fly = true; this.bub = null; this.alpha = 1; g.sfx('bossdown'); g.shake = 0.6; g.ents.forEach(e => { if (e.foe || e instanceof Warn || e instanceof Spikes || e.isMob) e.dead = true; }); }
  }
  *tired(s, t) { this.pose = 'tired'; if (t) this.say(t); yield s * (this.rage ? 0.75 : 1); this.pose = 'idle'; }

  // 1. Прыгает, кидается снегом и давит фактами
  *dushnila(g) {
    // нижние слова короткие, чтобы их можно было перепрыгнуть; под верхними приседают
    const facts = { low: ['ФАКТ', 'ГОСТ', 'ЛОЛ'], high: ['ВООБЩЕ-ТО', 'КСТАТИ', 'ПРУФЫ?', 'НЕ ТОРТ'] };
    for (;;) {
      for (let i = 0; i < (this.rage ? 4 : 3); i++) { this.aim(g); this.landed = false; this.vy = -290; this.ground = false; this.vx = Math.max(-120, Math.min(120, (g.player.x - this.x) / 0.64)); while (!this.landed) yield 0; yield 0.3; }
      yield* this.tired(1.2, 'УФ, ДУШНО...');
      this.aim(g); this.say('НУ ВООБЩЕ-ТО...'); yield 0.6;
      for (let i = 0; i < (this.rage ? 5 : 3); i++) {
        this.aim(g); this.pose = 'attack'; g.sfx('throw'); const low = i % 2 === 0, list = low ? facts.low : facts.high, w = list[Math.floor(Math.random() * list.length)];
        g.ents.push(new Foe(this.x + this.dir * 24, low ? GROUND - 1 : GROUND - 15, { word: w, w: Font.width(w), h: 8, vx: this.dir * 125 })); yield 0.35; this.pose = 'idle'; yield 0.55;
      }
      yield 0.4; this.say('ЛОВИ АРГУМЕНТ!');
      for (let i = 0; i < 3; i++) { this.aim(g); this.pose = 'attack'; g.sfx('throw'); g.ents.push(new Foe(this.x + this.dir * 20, this.y - 40, { sprite: 'shot_bigsnow', grav: 420, vx: (g.player.x - this.x) / 1.05, vy: -190, w: 12, h: 12 })); yield 0.45; this.pose = 'idle'; yield 0.25; }
      yield* this.tired(1.1);
    }
  }
  // 2. Топает волнами, трясёт сосульки, таранит, шлёт дизлайки
  *troll(g) {
    for (;;) {
      this.aim(g); this.say('ПЕРВЫЙ!'); this.pose = 'attack'; yield 0.5;
      for (let i = 0; i < (this.rage ? 3 : 2); i++) { this.landed = false; this.vy = -230; this.ground = false; while (!this.landed) yield 0; for (const d of [-1, 1]) g.ents.push(new Foe(this.x + d * 20, GROUND, { sprite: 'shot_wave', wave: true, vx: d * 150, w: 12, h: 9 })); yield 0.65; }
      this.pose = 'idle'; yield 0.4;
      this.say('ЛОВИТЕ ДИЗЫ!');
      for (let i = 0; i < 3; i++) { this.aim(g); this.pose = 'attack'; g.sfx('throw'); g.ents.push(new Foe(this.x, this.y - 48, { sprite: 'shot_dislike', homing: 150, vy: -70, vx: this.dir * 40, w: 13, h: 13, hp: 1, life: 5.5, color: 'R' })); yield 0.5; }
      this.pose = 'idle'; yield 1.1;
      this.say('РАЗБАНЬТЕ!'); g.shake = 0.5; g.sfx('land');
      for (let i = 0; i < (this.rage ? 7 : 5); i++) { const x = i % 2 ? g.player.x : 40 + Math.random() * 300; g.ents.push(new Warn(x, 16, 0.75, q => q.ents.push(new Foe(x, 24, { sprite: 'shot_icicle', grav: 620, w: 8, h: 20, color: 'C' })))); yield 0.32; }
      yield 0.5; this.aim(g); this.say('БУЛЛИНГ!!!'); this.pose = 'attack'; yield 0.7;
      const d = this.dir; for (let t = 0; t < 1.9 && this.x > 36 && this.x < VIEW_W - 36 || t === 0; t += 1 / 60) { this.vx = d * 210; if (Math.random() < 0.3) g.dust(this.x - d * 18, this.y, 2); yield 0; }
      this.vx = 0; g.shake = 0.35; g.sfx('land'); yield* this.tired(1.9, 'ОЙ. СТЕНА.');
    }
  }
  // 3. Телепорт, звёзды, ледяной пол, снегопад подарков и подмога
  *ded(g) {
    this.fly = true; let n = 0;
    const blink = function* (b, x, y) { g.sfx('magic'); g.dust(b.x, b.y - 30, 14, 'C'); b.alpha = 0.25; yield 0.35; b.x = x; b.y = y; b.aim(g); g.dust(x, y - 30, 14, 'C'); yield 0.25; b.alpha = 1; };
    for (;;) {
      yield* blink(this, g.player.x < 192 ? 318 : 66, GROUND - 4);
      if (n % 2 === 0) this.say('ХО-ХО-ХОЛОДНО?');
      for (let i = 0; i < (this.rage ? 4 : 3); i++) {
        this.aim(g); this.pose = 'attack'; yield 0.35; g.sfx('magic');
        const a = Math.atan2(g.player.y - 10 - (this.y - 40), g.player.x - this.x);
        for (const s of this.rage ? [-0.25, 0, 0.25] : [-0.14, 0.14]) g.ents.push(new Foe(this.x + this.dir * 24, this.y - 40, { sprite: 'shot_star', vx: Math.cos(a + s) * 150, vy: Math.sin(a + s) * 150, w: 7, h: 7, color: 'C' }));
        yield 0.3; this.pose = 'idle'; yield 0.35;
      }
      yield 0.3; this.say('ПОЛ ЭТО ЛЁД!'); this.pose = 'attack';
      for (const [x, w] of this.rage ? [[96, 192], [288, 192], [192, 384]] : [[96, 192], [288, 192]]) { g.ents.push(new Warn(x, w, 0.95, q => { q.sfx('ice'); q.ents.push(new Spikes(x, w)); })); yield 1.35; }
      this.pose = 'idle';
      yield* blink(this, 192, GROUND - 2); yield* this.tired(1.9, 'ФУХ... ВОЗРАСТ');
      yield* blink(this, g.player.x < 192 ? 300 : 84, GROUND - 4);
      if (n % 2 === 0) { this.say('ПОДАРОЧКИ!'); this.pose = 'attack'; for (let i = 0; i < 6; i++) { g.ents.push(new Foe(40 + Math.random() * 304, 20, { sprite: 'gift_02', grav: 330, vx: (Math.random() - 0.5) * 70, w: 12, h: 12, bounce: 2, hp: 1, color: 'B' })); yield 0.38; } }
      else { this.say('ПОДМОГА!'); this.pose = 'attack'; yield 0.4; for (const x of [90, 294]) { const m = new Mob('slime', x, GROUND - 60); m.ground = false; m.drop = 0; g.ents.push(m); g.dust(x, GROUND - 60, 8); } }
      this.pose = 'idle'; yield 1; n++;
    }
  }
  draw(ctx) {
    const p = this.pose === 'idle' ? 'idle_' + (1 + Math.floor(this.t * 2.5) % 2) : this.pose;
    ctx.globalAlpha = this.alpha;
    const shake = this.dying !== undefined ? Math.sin(this.t * 60) * 2 : 0;
    Sprites.draw(ctx, `boss_${this.data.id}_${p}`, this.x + shake, this.y + 2 + (this.fly && this.dying === undefined ? Math.sin(this.t * 3) * 2 - 2 : 0), { flip: this.dir > 0, flash: this.flash > 0 });
    ctx.globalAlpha = 1;
  }
  overlay(ctx) { if (this.bub) UI.bubble(ctx, this.bub.s, Math.max(60, Math.min(324, this.x)), this.y - this.h - 18); }
}
// На половине боя с потолка падает сердечко
class Heart extends Ent {
  constructor(x, y) { super(x, y, 12, 14); }
  update(dt, g) {
    this.t += dt; this.vy = Math.min(60, this.vy + 200 * dt); moveBody(this, dt, g.level);
    if (overlap(this.box(), g.player.box())) { this.dead = true; g.heal(1); }
  }
  draw(ctx) { Sprites.draw(ctx, 'icon_heart', this.x, this.y - 1 + Math.sin(this.t * 5)); }
}
// Дверь в темницу
class Door extends Ent {
  constructor(x) { super(x, GROUND, 34, 50); }
  update(dt, g) { this.t += dt; this.near = overlap(this.box(), g.player.box()) && g.player.ground; if (this.near) { g.nearDoor = this; if (Input.pressed('up') || Input.pressed('ability') || (Input.click && Math.abs(Input.click.x + g.cam - this.x) < 28 && Input.click.y > 110)) g.enterRoom(); } }
  draw(ctx) { Sprites.draw(ctx, 'dungeon_door', this.x, this.y + 1); }
  overlay(ctx) {
    for (const s of [-34, 34]) torch(ctx, this.x + s, this.y - 34, this.t + s);
    if (this.near) UI.bubble(ctx, Touch.el ? 'ЖМИ «ВХОД»' : 'W ИЛИ ВВЕРХ: ВОЙТИ', this.x, this.y - 74); else Font.draw(ctx, 'ТЕМНИЦА', this.x, this.y - 82, { align: 'center', color: 'P', shadow: 'K' });
  }
}
function torch(ctx, x, y, t) {
  ctx.globalAlpha = 0.1 + 0.03 * Math.sin(t * 9); ctx.fillStyle = PAL.P;
  for (const r of [30, 20, 11]) { ctx.beginPath(); ctx.arc(Math.round(x), Math.round(y), r, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  UI.box(ctx, x - 1, y + 2, 3, 12, 'V'); UI.box(ctx, x - 2, y + 1, 5, 2, 'O');
  const f = Math.floor(t * 9) % 3;
  UI.box(ctx, x - 2, y - 4, 5, 5, 'R'); UI.box(ctx, x - 1, y - 6 - f, 3, 6 + f, 'Y'); UI.box(ctx, x, y - 3, 1, 3, 'P');
}
