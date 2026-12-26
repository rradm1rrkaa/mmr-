// Боссы: поведение записано генераторами, yield N значит «подождать N секунд»
const BOSSES = { dushnila: { hp: 620, w: 30, h: 48 }, troll: { hp: 900, w: 38, h: 48 }, ded: { hp: 1450, w: 30, h: 60 }, dino: { hp: 700, w: 40, h: 62 } };
const BOSS_TALK = {
  dushnila: { *before() { yield ['dushnila', 'Ну вообще-то в архив по записи.']; yield ['hero', 'Мне нужна шестерня.']; const c = yield { ask: ['Отдай по-хорошему', 'А что в этих книгах?'] }; if (c) yield ['dushnila', 'Ответы. На все вопросы. Кроме одного: какое завтра число.']; else yield ['dushnila', 'По-хорошему это по форме 31-Д, в трёх экземплярах.']; yield ['dushnila', 'Мои знания меня защищают. Буквально!']; }, *after() { yield ['dushnila', 'Ладно. Технически ты победил. Шестерня твоя.']; yield ['dushnila', 'И ещё факт. Он велел мне её хранить, потому что не доверяет себе. Это не цитата, это наблюдение.']; } },
  troll: { *before() { yield ['troll', 'ПЕРВЫЙ!']; yield ['hero', 'Тут больше никого нет.']; yield ['troll', 'Поэтому и первый. Четыреста дней подряд. Знаешь, как скучно? Давай драться, хоть какой-то контент.']; }, *after() { yield ['troll', 'Ладно, лайк. Забирай шестерню.']; yield ['troll', 'А дед в комментах один раз написал. Знаешь что? «Простите меня». Я тогда даже не нашёл, что ответить.']; } },
  dino: { *before() { yield [null, 'На экране надпись: «Нет подключения к январю». Экран трескается, и из него кто-то выходит.']; yield ['dino', 'Р-Р-Р. (Перевод: я прыгал через кактусы четыреста дней. Теперь прыгай ты.)']; }, *after() { yield ['dino', 'р-р. (Перевод: спасибо. Наконец-то конец игры.)']; } },
  ded: { *before() { const m = Story.s.mem.length; yield ['ded', 'Дошёл. Каждый раз ты доходишь чуть дальше.']; yield ['hero', 'Город живёт в одном дне. Верни полночь.']; yield ['ded', 'С двенадцатым ударом она растает. Ты просишь меня собственными руками...']; const c = yield { ask: ['Она сама этого хочет', 'Мне жаль, но так нельзя', m === 5 ? 'Я её помню. Все её вспомнят' : 'Должен быть другой выход'] }; yield ['ded', c === 0 ? 'Ей двенадцать! Она не знает, чего хочет!' : c === 1 ? 'Жаль ему. Триста лет я раздавал чудеса. Хоть одно мне причитается?' : 'Все так говорят. А потом наступает февраль.']; yield ['ded', 'Уходи. Или я заморожу и тебя.']; }, *after() { yield ['ded', 'Хватит. Я устал. Триста лет зимы, а замёрз только сейчас.']; } },
};
class Boss extends Ent {
  constructor(id, x, y, flag) { const b = BOSSES[id]; super(x, y, b.w, b.h); Object.assign(this, { id, flag, hp: b.hp, max: b.hp, name: BOSS_NAMES[id], enemy: true, always: true, slowable: true, dir: -1, pose: 'idle', wait: 0.7, alpha: 1, stompCd: 0, F: y, ground: true, books: [], ice: 0 }); if (id === 'dushnila') this.newBooks(4); if (id === 'troll') this.stals = [7, 14, 22, 29].map(q => ({ x: q * TILE, hp: 14, y: 34, cd: 0 })); }
  newBooks(n) { this.books = Array.from({ length: n }, (_, i) => ({ a: i / n * 6.283, hp: 34, f: 0 })); }
  guarded() { return this.id === 'dushnila' && this.books.length > 0; }
  say(s, t = 1.5) { this.bub = { s, t }; }
  get rage() { return this.hp < this.max * 0.5; } get L() { return 3 * TILE; }
  aim(w) { this.dir = w.player.x < this.x ? -1 : 1; } freeze() { this.pause = 1.2; }
  hit(d, w, s = {}) {
    if (this.dead || this.dying !== undefined || this.alpha < 1 || this.quiet) return; let c = 'W';
    if (this.guarded()) { d *= 0.3; if (Math.random() < 0.25) w.text('СБЕЙ КНИГИ!', this.x, this.y - 74, 'C'); } else if (this.pose === 'tired') { d *= 1.6; c = 'P'; }
    this.hp -= d; this.flash = 0.07; w.sfx('hit'); if (d >= 1) w.text(Math.round(d), this.x + (Math.random() - 0.5) * 24, this.y - this.h - 4, c);
    if (this.hp <= 0) { this.hp = 0; this.dying = 1.7; this.bub = null; this.alpha = 1; w.shots.forEach(q => { if (q.team === 'e') q.dead = true; }); w.ents.forEach(e => { if (e.hazard || (e.enemy && e !== this)) e.dead = true; }); w.sfx('bossdown'); w.shake = 0.7; }
  }
  update(dt, w) {
    if (this.ice > 0 && !this.dying) { this.ice -= dt; return; }
    this.t += dt; this.flash -= dt; this.stompCd -= dt; if (this.bub && (this.bub.t -= dt) <= 0) this.bub = null; if (this.quiet) { this.quiet = false; return; }
    if (this.dying !== undefined) { this.dying -= dt; this.pose = 'tired'; if (Math.random() < 0.35) { w.puff(this.x + (Math.random() - 0.5) * 50, this.y - Math.random() * 56, 7, pick(['W', 'P', 'M', 'R'])); w.sfx('hit'); } if (this.dying <= 0) this.end(w); return; }
    if (this.pause > 0) { this.pause -= dt; return; }
    if (this.id === 'dushnila') this.orbit(dt, w); if (this.id === 'troll') this.ceiling(dt, w);
    this.gen = this.gen || this[this.id](w); this.wait -= dt; while (this.wait <= 0) { const v = this.gen.next().value || 0; this.wait = Math.max(this.wait, -0.02) + v; if (!v) break; }
    if (!this.fly) { this.vy += GRAV * dt; this.y += this.vy * dt; const air = !this.ground; if (this.y >= this.F) { this.y = this.F; this.vy = 0; this.ground = true; if (air) { this.vx = 0; this.landed = true; w.shake = 0.2; w.sfx('land'); w.puff(this.x, this.y, 12); } } else this.ground = false; this.x += this.vx * dt; }
    this.x = clamp(this.x, this.L, w.map.pw - this.L); const p = w.player; if (this.alpha < 1 || !overlap(this.box(), p.box())) return;
    if (p.vy > 30 && p.y < this.y - this.h + 18) { p.vy = -300; p.launched = true; p.jumps = 0; p.vx = (p.x < this.x ? -1 : 1) * 150; if (this.stompCd <= 0) { this.stompCd = 0.7; w.sfx('stomp'); this.hit(18, w, {}); } } else p.hit(18, w, { x: this.x, push: 170 });
  }
  end(w) {
    if (this.id === 'ded') { this.dying = undefined; this.quiet = false; this.dead = false; if (this.kneel) return; this.kneel = true; Meta.xp(300); this.update = function (dt) { this.t += dt; }; this.enemy = false; Story.set('ded_beaten'); w.song = 'snow'; talk(w, finale(w)); return; }
    this.dead = true; Meta.xp(150); w.puff(this.x, this.y - 24, 40); w.dropGifts(14, this.x, this.y - 24); w.dropGifts(1, this.x, this.y); w.add(new Heart(this.x, this.y - 20)); w.song = 'town'; const id = this.id, flag = this.flag;
    setTimeout2(w, 1.6, () => talk(w, (function* () { yield* BOSS_TALK[id].after(); Story.set(flag); if (id === 'dino') { w.memory('m5'); } else w.item('gear', 'шестерня часов'); Story.save(w); })()));
  }
  *tired(s, t) { this.pose = 'tired'; if (t) this.say(t); yield s; this.pose = 'idle'; }
  orbit(dt, w) { for (const b of this.books) { b.a += dt * 1.9; b.f -= dt; b.x = this.x + Math.cos(b.a) * 44; b.y = this.y - 26 + Math.sin(b.a) * 30; for (const s of w.shots) if (s.team === 'p' && !s.dead && Math.hypot(s.x - b.x, s.y - b.y) < 13) { b.hp -= s.dmg; b.f = 0.1; w.sfx('hit'); if (!s.pierce) s.end(w); } } const n = this.books.length; this.books = this.books.filter(b => { if (b.hp > 0) return true; w.puff(b.x, b.y, 10, 'T'); return false; }); if (n && !this.books.length) { this.broken = true; this.say('МОИ ИСТОЧНИКИ!', 2); w.sfx('stomp'); } }
  *dushnila(w) {
    const low = ['ФАКТ', 'ГОСТ', 'ЛОЛ'], high = ['ВООБЩЕ-ТО', 'КСТАТИ', 'ПРУФЫ?', 'НЕ ТОРТ'];
    for (;;) {
      if (this.broken) { this.broken = false; yield* this.tired(4.2, 'КНИГИ... ДУШНО...'); this.newBooks(this.rage ? 5 : 4); this.say('ПЕРЕИЗДАНИЕ!'); yield 0.5; }
      for (let i = 0; i < (this.rage ? 4 : 3) && !this.broken; i++) { this.aim(w); this.landed = false; this.vy = -330; this.ground = false; this.vx = clamp((w.player.x - this.x) / 0.72, -140, 140); yield 0.05; while (!this.landed) yield 0; if (this.rage) for (const d of [-1, 1]) wave(w, this.x + d * 20, this.F, d * 150); yield 0.35; }
      if (this.broken) continue; this.aim(w); this.say('НУ ВООБЩЕ-ТО...'); yield 0.5;
      for (let i = 0; i < (this.rage ? 6 : 4) && !this.broken; i++) { this.aim(w); this.pose = 'attack'; w.sfx('throw'); const lo = i % 2 === 0, t = pick(lo ? low : high); w.enemyShot(this.x + this.dir * 24, lo ? this.F - 5 : this.F - 19, this.dir * 140, 0, { word: t, r: 5, pierce: true, life: 4, wide: Font.width(t) }); yield 0.3; this.pose = 'idle'; yield 0.45; }
      if (this.broken) continue; this.say('ЛОВИ АРГУМЕНТ!'); for (let i = 0; i < 4; i++) { this.aim(w); this.pose = 'attack'; w.sfx('throw'); const T = 0.95; w.enemyShot(this.x, this.y - 44, (w.player.x - this.x) / T, (w.player.y - this.y + 34) / T - 210 * T, { spr: 'shot_bigsnow', grav: 420, r: 6, dmg: 14, life: 3 }); yield 0.38; this.pose = 'idle'; yield 0.16; } yield* this.tired(0.8);
    }
  }
  ceiling(dt, w) { for (const s of this.stals) { if (s.cd > 0) { s.cd -= dt; continue; } if (s.fall) { s.vy += 900 * dt; s.y += s.vy * dt; if (Math.abs(s.x - this.x) < 30 && s.y > this.y - this.h) { s.fall = 0; s.cd = 9; s.y = 34; s.hp = 14; this.hit(55, w, {}); this.stunned = true; this.say('БАН?!', 1.4); w.shake = 0.4; w.sfx('land'); w.puff(this.x, this.y - 40, 20, 'G'); } else if (s.y > this.F) { s.fall = 0; s.cd = 9; s.y = 34; s.hp = 14; w.puff(s.x, this.F, 14, 'G'); w.sfx('land'); } else if (Math.abs(s.x - w.player.x) < 10 && s.y > w.player.y - 24) w.player.hit(16, w, { x: s.x }); continue; } for (const q of w.shots) if (q.team === 'p' && !q.dead && Math.abs(q.x - s.x) < 9 && q.y < 70) { s.hp -= q.dmg; if (!q.pierce) q.end(w); if (s.hp <= 0) { s.fall = 1; s.vy = 0; w.sfx('ice'); } } } }
  *troll(w) {
    for (;;) {
      if (this.stunned) { this.stunned = false; yield* this.tired(2.4); }
      this.aim(w); this.say('ПЕРВЫЙ!'); this.pose = 'attack'; yield 0.4; for (let i = 0; i < (this.rage ? 3 : 2); i++) { this.landed = false; this.vy = -260; this.ground = false; yield 0.05; while (!this.landed) yield 0; for (const d of [-1, 1]) wave(w, this.x + d * 22, this.F, d * 165); yield 0.55; } this.pose = 'idle';
      if (this.stunned) continue; this.say('ЛОВИТЕ ДИЗЫ!'); for (let i = 0; i < (this.rage ? 5 : 3); i++) { this.aim(w); this.pose = 'attack'; w.sfx('throw'); w.enemyShot(this.x, this.y - 48, this.dir * 60, -90, { spr: 'shot_dislike', homing: 210, hp: 8, r: 7, life: 5, dmg: 12, upright: true, pc: 'R' }); yield 0.38; } this.pose = 'idle'; yield 0.7;
      if (this.stunned) continue; this.aim(w); this.say('БУЛЛИНГ!!!'); this.pose = 'attack'; yield 0.6; const d = this.dir; for (let t = 0; t < 2.2 && !this.stunned; t += 1 / 60) { this.vx = d * 250; if (Math.random() < 0.3) w.puff(this.x - d * 18, this.y, 2); yield 0; if ((d < 0 && this.x <= this.L + 2) || (d > 0 && this.x >= w.map.pw - this.L - 2)) break; } this.vx = 0; w.shake = 0.35; w.sfx('land'); yield* this.tired(this.rage ? 1.5 : 2, 'ОЙ. СТЕНА.');
      if (this.rage) { this.say('СПАМ!'); this.pose = 'attack'; for (let i = 0; i < 14; i++) { const a = -2.8 + i * 0.19; w.enemyShot(this.x, this.y - 40, Math.cos(a) * 190, Math.sin(a) * 190, { spr: 'b_snow', grav: 260, r: 4, life: 3, dmg: 10 }); yield 0.07; } this.pose = 'idle'; yield 0.6; }
    }
  }
  *ded(w) {
    this.fly = true; const b = this, P = () => w.player, mid = w.map.pw / 2; const blink = function* (x, y) { w.sfx('magic'); w.puff(b.x, b.y - 30, 14, 'C'); b.alpha = 0.25; yield 0.32; b.x = x; b.y = y; b.aim(w); w.puff(x, y - 30, 14, 'C'); yield 0.22; b.alpha = 1; }; let n = 0;
    for (;;) {
      const ph = this.hp > this.max * 0.66 ? 1 : this.hp > this.max * 0.33 ? 2 : 3; if (ph > (this.ph || 1)) { this.ph = ph; this.say(ph === 2 ? 'ВРЕМЯ НА МОЕЙ СТОРОНЕ!' : 'НЕ ОТДАМ ЕЁ!', 2.2); w.shake = 0.5; w.ring(this.x, this.y - 30, 160, 'C'); yield 0.8; }
      yield* blink(P().x < mid ? w.map.pw - 80 : 80, this.F - 3); for (let i = 0; i < 2 + ph; i++) { this.aim(w); this.pose = 'attack'; yield 0.28; w.sfx('magic'); const a = Math.atan2(P().y - 10 - (this.y - 40), P().x - this.x); for (const s of ph > 1 ? [-0.28, 0, 0.28] : [-0.15, 0.15]) w.enemyShot(this.x + this.dir * 24, this.y - 40, Math.cos(a + s) * 185, Math.sin(a + s) * 185, { spr: 'shot_star', r: 5, life: 4, dmg: 13, spin: 6, glow: 'T', pc: 'C' }); yield 0.25; this.pose = 'idle'; yield 0.28; }
      this.say('ПОЛ ЭТО ЛЁД!'); this.pose = 'attack'; for (const [x, W] of ph > 1 ? [[mid / 2, mid], [mid * 1.5, mid], [mid, w.map.pw]] : [[mid / 2, mid], [mid * 1.5, mid]]) { w.add(new Warn(x, W, this.F, 0.85)); yield 1.15; } this.pose = 'idle';
      if (ph >= 2) { yield* blink(mid, this.F - 118); this.say('ТИК-ТАК!'); this.pose = 'attack'; const h = new Hands(mid, this.F - 118, ph === 3 ? 3 : 2); w.add(h); yield 5.2; h.dead = true; }
      if (ph === 3) { this.say('ЗАМРИ!'); w.sfx('chill'); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; w.enemyShot(P().x + Math.cos(a) * 110, P().y - 10 + Math.sin(a) * 80, -Math.cos(a) * 1, -Math.sin(a) * 1, { spr: 'shot_star', r: 5, life: 3.4, dmg: 12, glow: 'T', delay: 1.1, dl: [-Math.cos(a) * 210, -Math.sin(a) * 160], spin: 5, ghostly: true }); yield 0.05; } yield 1.6; }
      yield* blink(mid + (P().x < mid ? 70 : -70), this.F - 2); yield* this.tired(ph === 3 ? 2 : 2.4, pick(['ФУХ... ВОЗРАСТ', 'Я УСТАЛ, ВНУЧЕНЬКА', 'КОЛЕНИ...'])); if (n++ % 2 && ph < 3) { this.say('ПОДМОГА!'); for (const x of [90, w.map.pw - 90]) { const e = new Mob('bat', x, this.F - 90); e.m = { ...e.m, drop: 0 }; w.add(e); w.puff(x, this.F - 90, 8); } yield 0.6; } if (n % 2 === 0) w.add(new Heart(mid, 40));
    }
  }
  *dino(w) {
    for (let n = 0; ; n++) {
      this.aim(w); this.pose = 'idle'; this.say('Р-Р-Р!'); w.sfx('heavy'); yield 0.5; const d = this.dir; for (let i = 0; i < (this.rage ? 6 : 4); i++) { const hi = i % 3 === 2; if (hi) w.enemyShot(this.x, this.F - 24, d * 190, 0, { spr: 'mob_crow_1', r: 7, life: 4, dmg: 14, hp: 10, upright: true }); else { const c = new Cactus(this.x + d * 20, this.F, d * (this.rage ? 205 : 170), 1 + i % 2); w.add(c); } w.sfx('tick'); yield this.rage ? 0.62 : 0.8; }
      yield 0.5; this.say('ПРОБЕЛ!'); for (let i = 0; i < 3; i++) { this.aim(w); this.landed = false; this.vy = -430; this.ground = false; this.vx = clamp((w.player.x - this.x) / 0.95, -190, 190); yield 0.05; while (!this.landed) yield 0; for (const q of [-1, 1]) wave(w, this.x + q * 20, this.F, q * 170); yield 0.4; } yield* this.tired(2.2, 'НЕТ СЕТИ...');
    }
  }
  draw(c, w) {
    if (w.map.clockFace && 0) return; const p = this.id === 'dino' ? 'idle_' + (this.ground && Math.floor(this.t * 6) % 2 ? 2 : 1) : this.pose === 'idle' ? 'idle_' + (1 + Math.floor(this.t * 2.5) % 2) : this.kneel ? 'tired' : this.pose; c.globalAlpha = this.alpha;
    Sprites.draw(c, `boss_${this.id}_${p}`, this.x + (this.dying !== undefined ? Math.sin(this.t * 60) * 2 : 0), this.y + 2 + (this.kneel ? 4 : this.fly ? Math.sin(this.t * 3) * 2 : 0), { flip: this.dir > 0, flash: this.flash > 0 }); c.globalAlpha = 1;
    if (this.ice > 0 && !this.dying) {
      c.save(); c.globalAlpha = 0.48;
      UI.box(c, this.x - this.w / 2, this.y - this.h, this.w, this.h, 'C');
      UI.box(c, this.x - this.w / 2 + 3, this.y - this.h + 3, 3, this.h / 2, 'W');
      c.restore();
    }
    for (const b of this.books) if (b.x) Sprites.draw(c, 'b_book', b.x, b.y + 8, { flash: b.f > 0 }); if (this.stals) for (const s of this.stals) if (s.cd <= 0.6) Sprites.draw(c, 'b_stalactite', s.x + (s.hp < 14 && !s.fall ? Math.sin(this.t * 40) : 0), s.y + 32);
  }
  light() { return { x: this.x, y: this.y - 30, r: 70, c: { dushnila: 'O', troll: 'T', ded: 'C', dino: 'L' }[this.id], k: 0.55 }; }
  overlay(c) { if (this.bub) UI.bubble(c, this.bub.s, this.x, this.y - this.h - 18); }
}
function setTimeout2(w, s, fn) { w.add({ x: w.player.x, y: 0, always: true, update(dt) { if ((s -= dt) <= 0) { this.dead = true; fn(); } }, draw() {} }); }
const wave = (w, x, y, vx) => w.add(new Wave(x, y, vx));
class Wave extends Ent { constructor(x, y, vx) { super(x, y, 12, 9); this.vx = vx; this.hazard = true; this.slowable = true; } update(dt, w) { this.x += this.vx * dt; if (w.map.solidPx(this.x, this.y - 6)) this.dead = true; const p = w.player; if (!p.gone && overlap(this.box(), p.box())) p.hit(14, w, { x: this.x }); } draw(c) { Sprites.draw(c, 'shot_wave', this.x, this.y + 1, { flip: this.vx > 0 }); } }
class Cactus extends Wave { constructor(x, y, vx, n) { super(x, y, vx); this.w = 10 * n; this.h = 20; this.n = n; } draw(c) { for (let i = 0; i < this.n; i++) Sprites.draw(c, 'cactus', this.x + (i - (this.n - 1) / 2) * 12, this.y + 1); } }
Sprites.def('cactus', 16, 26, g => g.rect(6, 2, 4, 23, 'T').rect(6, 2, 1, 23, 'M').rect(2, 8, 2, 8, 'T').rect(2, 14, 5, 2, 'T').rect(12, 5, 2, 8, 'T').rect(9, 11, 5, 2, 'T').rect(5, 1, 6, 2, 'W').outline());
class Warn extends Ent { constructor(x, W, y, time) { super(x, y, W, 4); this.time = time; this.hazard = true; this.always = true; } update(dt, w) { this.t += dt; this.time -= dt; if (this.time <= 0) { this.dead = true; w.sfx('ice'); w.add(new Spikes(this.x, this.w, this.y)); } } draw(c) { if (Math.floor(this.t * 10) % 2) UI.box(c, this.x - this.w / 2, this.y - 1, this.w, 3, 'R'); } }
class Spikes extends Ent { constructor(x, W, y) { super(x, y, W, 14); this.time = 0.75; this.hazard = true; this.always = true; } update(dt, w) { this.time -= dt; if (this.time <= 0) this.dead = true; const p = w.player; if (this.time < 0.68 && !p.gone && overlap(this.box(), p.box())) p.hit(16, w, { x: p.x }); } draw(c) { const k = Math.min(1, (0.75 - this.time) * 12, this.time * 8); for (let x = this.x - this.w / 2; x < this.x + this.w / 2; x += 8) for (let i = 0; i < 4; i++) { const h = (18 - i * 4) * k; UI.box(c, x + i, this.y + 1 - h, 8 - i * 2, h, ['T', 'M', 'C', 'W'][i]); } } }
// Стрелки часов: вращающиеся лучи, между ними надо двигаться
class Hands extends Ent {
  constructor(x, y, n) { super(x, y, 10, 10); this.n = n; this.a = -1.57; this.hazard = true; this.always = true; this.slowable = true; this.k = 0; }
  update(dt, w) { this.t += dt; this.k = Math.min(1, this.k + dt * 1.2); this.a += dt * 0.62; if (this.k < 1) return; const p = w.player, d = Math.hypot(p.x - this.x, p.y - 10 - this.y), a = Math.atan2(p.y - 10 - this.y, p.x - this.x); if (d < 210 && d > 18) for (let i = 0; i < this.n; i++) if (Math.abs(angDiff(a, this.a + i * 6.283 / this.n)) * d < 9) p.hit(15, w, {}); }
  draw(c) { for (let i = 0; i < this.n; i++) { const a = this.a + i * 6.283 / this.n; for (let r = 16; r < 210; r += 4) { const s = this.k < 1 ? 1 : 6 - r / 60; if (this.k < 1 && Math.floor(this.t * 12 + r) % 2) continue; UI.box(c, this.x + Math.cos(a) * r - s / 2, this.y + Math.sin(a) * r - s / 2, s + 1, s + 1, this.k < 1 ? 'R' : r % 12 ? 'C' : 'W'); } } UI.box(c, this.x - 6, this.y - 6, 12, 12, 'Y'); }
  light() { return { x: this.x, y: this.y, r: 150, c: 'T', k: 0.8 * this.k }; }
}
class Heart extends Pick { constructor(x, y) { super(x, y, true); } update(dt, w) { this.phys(dt, w); this.vy = Math.min(this.vy, 90); if (this.touching(w)) { this.dead = true; w.player.heal(35, w); w.sfx('heal'); } } draw(c) { Sprites.draw(c, 'target_heart', this.x, this.y + Math.sin(this.t * 5)); } light() { return { x: this.x, y: this.y - 6, r: 30, c: 'R', k: 0.8 }; } }
// звёзды с задержкой и широкие слова
const shotUpdate = Shot.prototype.update; Shot.prototype.update = function (dt, w) { if (this.delay > 0) { this.delay -= dt; this.t += dt; if (this.delay <= 0) { this.vx = this.dl[0]; this.vy = this.dl[1]; this.pierce = true; } else return; } if (this.ghostly) { this.life -= dt; this.t += dt; this.x += this.vx * dt; this.y += this.vy * dt; this.collide(w); if (this.life <= 0) this.dead = true; return; } shotUpdate.call(this, dt, w); if (this.wide && !this.dead) { const p = w.player; if (!p.gone && overlap({ x: this.x - this.wide / 2, y: this.y - 4, w: this.wide, h: 8 }, p.box())) p.hit(this.dmg, w, this); } };
function* finale(w) {
  yield* BOSS_TALK.ded.after(); const all = Story.s.mem.length === 5;
  yield [null, 'Механизм ждёт. Три шестерни у тебя в руках. На часах 23:59.'];
  const c = yield { ask: ['Запустить часы. Пусть наступит январь', 'Оставить всё как есть. Вечное 31 декабря', ...(all ? ['Показать деду пять воспоминаний'] : [])] };
  if (c === 0) yield ['ded', 'Она просила об этом каждый вечер. А я делал вид, что не слышу. Крути.']; if (c === 1) { yield ['ded', 'Ты... оставишь?']; yield ['hero', 'Я не могу за вас решить.']; }
  if (c === 2) { yield ['hero', 'Смотри. Фото, рисунок, газета, письмо, даже лог сервера. Она везде.']; yield ['ded', 'Снегурочки тают, когда их забывают... А я запер её там, где её никто не видел. Старый дурак.']; yield ['ded', 'Зови весь город. Пусть посмотрят на неё в полночь.']; }
  Story.set('end'); Story.set('ded_done'); const e = ['jan', 'loop', 'true'][c]; if (!Story.s.ends.includes(e)) Story.s.ends.push(e); Story.save(w); w.finished = e;
}
