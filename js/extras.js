// Java-снаряды Данилы, ИИ-помощник, питомцы, сугробы, сноуборд, спортзал, приёмы новых героев
WEAPONS.java = { name: 'СТРОКИ JAVA', ammo: Infinity, rate: 0.42, dmg: 11, desc: 'КОМПИЛИРУЮТСЯ САМИ, У КАЖДОЙ СВОЙ ЭФФЕКТ', sfx: 'tick' };
Sprites.def('gun_java', 22, 14, g => g.rect(2, 1, 16, 10, 'N').rect(3, 2, 14, 7, 'D').rect(4, 3, 6, 1, 'M').rect(4, 5, 9, 1, 'P').rect(4, 7, 4, 1, 'M').rect(1, 11, 19, 2, 'G').outline());
// [строка, цвет, свойства снаряда]
const SNIPPETS = [
  ['System.out.println();', 'M', {}], ['i++;', 'P', { m: 1.5 }], ['public static void', 'C', { pierce: true }], ['NullPointerException', 'R', { boom: 38, m: 1.3 }], ['while (true) {}', 'O', { bounce: 4, life: 2 }],
  ['Thread.sleep(1000);', 'L', { slow: 2.5 }], ['new Thread().start();', 'M', { split: 1 }], ['return this;', 'C', { back: 0.45, pierce: true, life: 1.8 }], ['@Override', 'P', { push: 220 }], ['import java.util.*;', 'G', {}],
  ['catch (Exception e)', 'O', { m: 1.2, push: 90 }], ['String s = "42";', 'M', {}], ['if (x == null)', 'L', { m: 1.1 }], ['private final int hp;', 'C', { pierce: true, m: 0.9 }], ['throw new Error();', 'R', { m: 1.6 }], ['System.exit(0);', 'R', { m: 2.4 }],
];
const fireBase = fireWeapon;
fireWeapon = function (w, id, o) {
  if (id !== 'java') return fireBase(w, id, o);
  const [text, c, p] = SNIPPETS[Math.abs(o.seed | 0) % SNIPPETS.length], cs = Math.cos(o.ang), sn = Math.sin(o.ang), mx = o.x + cs * 14, my = o.y + sn * 14; if (Math.abs(o.x - w.player.x) < 320) Game.sfx(p.boom || p.m > 1.5 ? 'zap' : 'tick');
  w.flashes.push({ x: mx, y: my, r: 26, c: 'M', t: 0.07 });
  for (const a of p.split ? [-0.13, 0, 0.13] : [0]) w.shots.push(new Shot(mx, my, Math.cos(o.ang + a) * 340, Math.sin(o.ang + a) * 340, { team: 'p', owner: o.owner, ghost: o.ghost, word: text, wc: c, code: true, r: 5, life: p.life || 1, dmg: 11 * (o.k || 1) * (p.m || 1) * (p.split ? 0.6 : 1), grav: 0, pierce: p.pierce, bounce: p.bounce, back: p.back, slow: p.slow, push: p.push, boom: p.boom, pc: c }));
};
const shotDraw = Shot.prototype.draw; Shot.prototype.draw = function (c) { if (!this.code) return shotDraw.call(this, c); const a = this.bounce || this.back ? 0 : Math.atan2(this.vy, this.vx), flip = Math.cos(a) < 0; c.save(); c.translate(Math.round(this.x), Math.round(this.y)); c.rotate(flip ? a + Math.PI : a); Font.draw(c, this.word, 0, -4, { align: 'center', color: this.wc, shadow: 'K' }); c.restore(); };

// ---- ИИ-помощник
Sprites.def('helper', 22, 24, g => g.rect(3, 5, 16, 12, 'I').rect(16, 5, 3, 12, 'L').rect(5, 7, 11, 8, 'K').rect(7, 9, 2, 3, 'M').rect(12, 9, 2, 3, 'M').rect(9, 13, 3, 1, 'M').rect(10, 1, 1, 4, 'G').rect(9, 0, 3, 2, 'M').rect(7, 18, 8, 2, 'S').rect(9, 20, 4, 1, 'C').rect(10, 21, 2, 1, 'P').outline());
class Helper extends Ent {
  constructor(p) { super(p.x, p.y - 40, 12, 12); this.always = true; this.life = 15; this.cd = 0.4; this.say = 0.3; this.bub = null; this.n = 0; }
  update(dt, w) {
    this.t += dt; this.life -= dt; const p = w.player; if (this.life <= 0 || p.gone) { this.dead = true; w.puff(this.x, this.y, 12, 'M'); return; }
    this.x += (p.x - p.dir * 24 - this.x) * dt * 5; this.y += (p.y - 44 + Math.sin(this.t * 3) * 5 - this.y) * dt * 5; if (this.bub && (this.bub.t -= dt) <= 0) this.bub = null;
    if ((this.say -= dt) <= 0) { this.say = 3.6; const L = ['Компилирую победу...', 'Баг найден. Устраняю', 'Это не баг, это фича', 'Тесты зелёные', 'Рекомендую не умирать']; this.bub = { s: this.n++ === 1 && w.story ? 'Подсказка: ' + Story.goal() : pick(L), t: 2.3 }; }
    if (p.hp < p.maxHp && Math.floor(this.t * 2) !== Math.floor((this.t - dt) * 2)) p.hp = Math.min(p.maxHp, p.hp + 1.5);
    if ((this.cd -= dt) > 0) return; let b = null, bd = 250; for (const e of w.targetsFor({ owner: w.me })) { const d = Math.hypot(e.x - this.x, e.y - this.y); if (d < bd && w.map.clear(this.x, this.y, e.x, e.y - e.h / 2)) { bd = d; b = e; } }
    if (!b) return; this.cd = 0.42; const a = Math.atan2(b.y - b.h / 2 - this.y, b.x - this.x), o = { team: 'p', owner: w.me, word: pick(['0', '1', '01', '200 OK', 'true', 'git push']), wc: 'M', code: true, r: 5, life: 1.2, dmg: 7 * p.power }; w.shots.push(new Shot(this.x, this.y, Math.cos(a) * 340, Math.sin(a) * 340, o)); w.sfx('tick');
  }
  draw(c) { Sprites.draw(c, 'helper', this.x, this.y + 12, { flip: false }); } light() { return { x: this.x, y: this.y, r: 44, c: 'M', k: 0.8 }; } overlay(c) { if (this.bub) UI.bubble(c, this.bub.s, this.x, this.y - 18, 'C'); }
}
function freezeScreen(w, x, y, pull) {
  for (const e of w.ents) {
    if (e.dead || e.x < x || e.x > x + VIEW_W || e.y < y || e.y > y + VIEW_H + e.h) continue;
    if (e.enemy) e.ice = Math.max(e.ice || 0, 4);
    if (e.freeze) e.freeze(4, w);
    if (pull && e instanceof GiftPick) e.pull = true;
  }
}

Object.assign(ABILITIES, {
  danila(p, w) { for (const e of w.ents) if (e instanceof Helper) e.dead = true; w.add(new Helper(p)); w.sfx('magic'); w.ring(p.x, p.y - 20, 60, 'M'); p.bubble = { s: 'Помощник, ко мне!', t: 1.2 }; },
  vest(p, w) { p.buffs.armor = 7; w.sfx('guard'); w.ring(p.x, p.y - 12, 80, 'C'); },
  hoodie(p, w) { p.bubble = { s: 'СОЛО!', t: 1.2 }; for (let i = 0; i < 6; i++) { const o = { x: p.x, y: p.y - 12, ang: i / 6 * 6.283 + p.ang, k: p.power, owner: w.me, seed: 1 }; fireWeapon(w, 'mic', o); if (w.net) w.net.fired('mic', o); } },
  blond(p, w) { p.buffs.rapid = 8; p.reload = p.empty = 0; for (const s of p.st.slots) if (s) s.ammo = Math.max(s.ammo, WEAPONS[s.id].ammo); p.st.snow = SNOW_MAX; w.sfx('chest'); w.text('ЗАРЯДЫ ПОПОЛНЕНЫ', p.x, p.y - 50, 'P'); w.ring(p.x, p.y - 12, 60, 'P'); },
  fur(p, w) { w.sfx('ice'); w.ring(p.x, p.y - 12, 230, 'C'); freezeScreen(w, w.cam.x, w.cam.y, true); },
  punk(p, w) { p.bubble = { s: 'РАЗНОС!', t: 1.2 }; w.shake = 0.3; for (let i = 0; i < 5; i++) { const o = { x: p.x, y: p.y - 14, ang: p.ang + (i - 2) * 0.16, k: p.power * 0.6, owner: w.me, seed: i }; fireWeapon(w, 'salut', o); if (w.net) w.net.fired('salut', o); } },
  chroma(p, w) { p.buffs.pelmeni = Math.max(p.buffs.pelmeni || 0, 8); p.buffs.energy = Math.max(p.buffs.energy || 0, 8); p.buffs.rainbow = 8; w.sfx('flow'); p.bubble = { s: 'РАДУГА!', t: 1.4 }; },
});

// ---- питомец
class Pet extends Ent {
  constructor(p) { super(p.x - 20, p.y, 12, 12); this.always = true; this.cd = 1; this.g = 4; this.heal = 0; this.dir = 1; }
  update(dt, w) {
    this.t += dt; const p = w.player, id = Save.data.pet, d = PETS[id]; if (!d || p.gone) return; const fly = ['spirit', 'dragon', 'robo'].includes(id), tx = p.x - p.dir * 22, ty = p.y - (fly ? 30 + Math.sin(this.t * 3) * 4 : 0);
    if (Math.hypot(tx - this.x, ty - this.y) > 260) { this.x = tx; this.y = ty; } const ox = this.x; this.x += (tx - this.x) * Math.min(1, dt * 5); this.y += (ty - this.y) * Math.min(1, dt * (fly ? 5 : 9)); this.move = Math.abs(this.x - ox) > 0.4; if (this.move) this.dir = Math.sign(this.x - ox); else this.dir = p.dir; if (w.pvp) return;
    if (d.regen && p.hp < p.maxHp) p.hp = Math.min(p.maxHp, p.hp + d.regen * dt); if (d.guard && (this.g -= dt) <= 0) { this.g = d.guard; p.shield = Math.max(p.shield, 25); w.ring(p.x, p.y - 12, 34, 'C'); w.sfx('guard'); }
    if (!d.shoot || (this.cd -= dt) > 0) return; let b = null, bd = 190; for (const e of w.targetsFor({ owner: w.me })) { const q = Math.hypot(e.x - this.x, e.y - this.y); if (q < bd && w.map.clear(this.x, this.y - 8, e.x, e.y - e.h / 2)) { bd = q; b = e; } }
    if (!b) return; this.cd = d.shoot[0]; const a = Math.atan2(b.y - b.h / 2 - this.y + 8, b.x - this.x); w.shots.push(new Shot(this.x, this.y - 8, Math.cos(a) * 300, Math.sin(a) * 300, { team: 'p', owner: w.me, dmg: d.shoot[1], spr: d.shoot[2], burn: d.burn, life: 1, r: 4, glow: d.burn ? 'O' : null }));
  }
  draw(c, w) { if (Save.data.pet && !w.player.gone) Sprites.draw(c, petSprite(Save.data.pet, this.move ? this.t * 1.6 : this.t * 0.5), this.x, this.y + 2, { flip: this.dir < 0 }); }
  light() { return ['spirit', 'dino', 'robo'].includes(Save.data.pet) ? { x: this.x, y: this.y - 8, r: 34, c: 'M', k: 0.7 } : null; }
}
// ---- сугроб: горсть снежков
const SNOW_MAX = 30, SNOW_START = 15;
class SnowPile extends Ent {
  constructor(x, y, name = 'drift', flip) { super(x * TILE, y * TILE, name === 'drift_small' ? 26 : 40, 20); this.name = name; this.flip = flip; this.cd = 0; this.h = 20; }
  update(dt, w) {
    this.t += dt; this.cd -= dt; const p = w.player, st = w.st, java = p.hero.base === 'java'; if (this.cd > 0 || p.gone || p.hidden || !overlap(this.box(), p.box()) || (java ? st.java >= 12 : st.snow >= SNOW_MAX)) return;
    w.offer(this, java ? 'ОСТУДИТЬ НОУТБУК: +12 СТРОК' : 'СЛЕПИТЬ СНЕЖКИ: +' + 8 * Meta.bonus(), () => { this.cd = 16; if (java) st.java = Math.min(JAVA_MAX, st.java + 12); else st.snow = Math.min(SNOW_MAX, st.snow + 8 * Meta.bonus()); w.sfx('pickup'); w.puff(this.x, this.y - 6, 16); w.text(java ? '+12 СТРОК' : '+' + 8 * Meta.bonus() + ' СНЕЖКОВ', this.x, this.y - 24, 'C'); }, 45);
  }
  draw(c) { if (this.cd <= 0) Sprites.draw(c, this.name, this.x, this.y + 1, { flip: this.flip }); else { c.globalAlpha = 0.9; Sprites.draw(c, 'drift_small', this.x, this.y + 3); c.globalAlpha = 1; } }
}
const JAVA_MAX = 24;
// ---- сноуборд
function rideBoard(p, w) { const b = BOARDS[Save.data.board]; if (!b) return w.sfx('no'); if (p.board || p.boardCd > 0) return w.sfx('no'); if (w.pvp) { w.text('В БИТВЕ ВСЕ РАВНЫ', p.x, p.y - 50, 'L'); return w.sfx('no'); } p.board = { t: b.time * Meta.bonus(), id: Save.data.board, b }; w.sfx('slide'); w.ring(p.x, p.y, 40, 'C'); p.climb = false; }
function boardTick(p, dt, w) {
  p.boardCd -= dt; const q = p.board; if (!q) return; q.t -= dt; const c = q.id === 'rainbow' ? HUES[Math.floor(w.time * 12) % 8] : { ply: 'W', ice: 'C', rocket: 'O' }[q.id]; if (Math.abs(p.vx) > 30) w.parts.push({ x: p.x - p.dir * 14, y: p.y - 1, vx: -p.vx * 0.2, vy: -20 - Math.random() * 30, g: 120, t: 0.4, c });
  for (const e of w.targetsFor({ owner: w.me })) if (!e.peer && !(q.seen || (q.seen = new Map())).has(e) && overlap(p.box(), e.box())) { q.seen.set(e, 1); if (q.b.freeze && e.ice !== undefined) e.ice = 3; if (q.b.ram) e.hit(q.b.ram, w, { x: p.x, push: 260, owner: w.me }); }
  if (q.t <= 0) breakBoard(p, w, true);
}
function breakBoard(p, w, quiet) { const q = p.board; p.board = null; p.boardCd = 14; if (quiet) return w.puff(p.x, p.y, 8); w.text('ДОСКА СПАСЛА!', p.x, p.y - 50, 'C'); w.sfx('guard'); w.puff(p.x, p.y, 20, 'O'); p.inv = 1.2; if (q.b.ram) w.boom(p.x, p.y - 6, 60, 60, { team: 'p', owner: w.me, safe: true }); }

// ---- спортзал
NPCS.coach = { name: 'ТРЕНЕР ПУРГА', body: ['R', 'V'], legs: 'K', shoe: 'W', torso: (g, x, y, h) => g.rect(x - 1, y, 3, h - 1, 'W'), head: ['...KKKKKK...', '..KRRRRRRK..', '..RRRRRRRR..', '.HHHHHHHHHH.', '.HKKHHHKKHH.', '.HHKHHHHKHH.', '.HHHHHHHHHH.', '.HHKKKKKKHH.', '.HHHHHHHHHH.', '..HHHHHHHH..', '...HHHHHH...'] };
D('barbell', 60, 34, g => g.rect(8, 26, 44, 4, 'R').rect(8, 29, 44, 1, 'V').rect(12, 10, 3, 22, 'S').rect(45, 10, 3, 22, 'S').rect(2, 9, 56, 2, 'L').rect(4, 2, 4, 16, 'K').rect(8, 4, 3, 12, 'N').rect(52, 2, 4, 16, 'K').rect(49, 4, 3, 12, 'N'));
D('treadmill', 50, 40, g => g.rect(4, 32, 40, 5, 'K').rect(4, 31, 40, 1, 'G').rect(38, 8, 3, 25, 'S').rect(28, 14, 12, 2, 'G').rect(33, 4, 13, 9, 'N').rect(35, 6, 9, 5, 'M').rect(6, 37, 4, 2, 'S').rect(38, 37, 4, 2, 'S'));
D('punchbag', 20, 60, g => g.rect(9, 0, 2, 12, 'G').rect(4, 12, 12, 40, 'R').rect(13, 12, 3, 40, 'V').rect(4, 20, 12, 3, 'W').rect(4, 42, 12, 2, 'K'));
D('dumbbells', 46, 24, g => { g.rect(3, 6, 40, 2, 'S').rect(3, 15, 40, 2, 'S').rect(4, 6, 2, 17, 'N').rect(40, 6, 2, 17, 'N'); for (const y of [3, 12]) for (let x = 7; x < 38; x += 11) g.rect(x, y, 3, 4, 'K').rect(x + 3, y + 1, 3, 2, 'L').rect(x + 6, y, 3, 4, 'K'); });
D('mirror', 50, 40, g => { g.rect(1, 1, 48, 38, 'G').rect(3, 3, 44, 34, 'L'); for (let i = 0; i < 20; i++) g.rect(12 + i, 34 - i * 1.4, 4, 1, 'I').rect(26 + i, 34 - i * 1.4, 2, 1, 'W'); });
D('poster_gym', 24, 30, g => g.rect(1, 1, 22, 28, 'P').rect(3, 3, 18, 24, 'R').disc(12, 11, 3.5, 'H').rect(7, 15, 10, 8, 'H').rect(4, 13, 4, 6, 'H').rect(16, 13, 4, 6, 'H').rect(3, 25, 18, 2, 'W'));
Sprites.def('gym_sign', 74, 16, g => g.rect(0, 1, 74, 14, 'K').rect(1, 2, 72, 12, 'V').rect(4, 7, 9, 2, 'P').rect(4, 4, 2, 8, 'P').rect(11, 4, 2, 8, 'P').outline());
class Dummy extends Ent { constructor(x, y) { super(x * TILE, y * TILE, 14, 44); this.enemy = true; this.always = true; this.sw = 0; this.sum = 0; } hit(d, w) { this.flash = 0.08; this.sw = 1; this.sum += d; this.sT = 1.5; w.sfx('hit'); w.text(d.toFixed(0), this.x + (Math.random() - 0.5) * 14, this.y - 54, d > 25 ? 'P' : 'W'); } update(dt) { this.t += dt; this.flash -= dt; this.sw *= 1 - dt * 3; if ((this.sT = (this.sT || 0) - dt) <= 0) this.sum = 0; } draw(c) { Sprites.draw(c, 'punchbag', this.x + Math.sin(this.t * 14) * this.sw * 4, this.y - 4, { flash: this.flash > 0 }); } overlay(c) { if (this.sum > 0) Font.draw(c, 'УРОН: ' + Math.round(this.sum), this.x, this.y - 74, { align: 'center', color: 'P', shadow: 'K' }); } }
const GYM_CAP = 20, GYM_COST = 5, GYM_DAY = 4;
MAPS.gym = function () {
  const m = new GameMap('gym', 36, 18, { skin: 'house', sky: 'none', ambient: '#9a96b8', name: 'ЖЕЛЕЗНЫЙ ПИНГВИН', sub: 'СПОРТЗАЛ', song: 'tower' }); m.id0 = 'gym'; m.fill(0, 0, 36, 18); room(m, 2, 6, 32, 8, 'brick'); m.put('mirror', 9, 12.4).put('mirror', 13, 12.4).put('poster_gym', 17.4, 11.4).put('poster_gym', 28.6, 11.4).put('clock_wall', 20.6, 9.4).put('dumbbells', 17.2, 14).put('chandelier', 10, 7.6).put('chandelier', 24, 7.6).put('sconce', 32.8, 11).put('rug', 10, 14).put('bench', 31.4, 14);
  m.spawn('in', 4, 14); m.add(new Gate(3.4, 14, 'town', 'gym', { label: 'НА УЛИЦУ' })); const f = () => GYM_DAY - (Story.s.flags.day_gym || 0);
  m.add(new Spot(10.4, 14, { label: () => `ШТАНГА: СИЛА ${Save.data.gym.str}/${GYM_CAP}`, sprite: 'barbell', w: 50, fn: w => Game.push(new Gym(w, 'str')) })); m.add(new Spot(23, 14, { label: () => `ДОРОЖКА: ВЫНОСЛИВОСТЬ ${Save.data.gym.run}/${GYM_CAP}`, sprite: 'treadmill', w: 40, fn: w => Game.push(new Gym(w, 'run')) })); m.add(new Dummy(27.4, 14));
  m.add(new Npc('coach', 19.6, 14, w => (function* () { yield ['coach', 'Добро пожаловать в «Железный Пингвин»! Тут даже снеговики сушатся.']; const c = yield { ask: ['Что тут можно качать?', 'Сколько подходов осталось?', 'Какой у меня урон?', 'Пойду качаться'] }; if (c === 0) { yield ['coach', 'Штанга: +4% урона и +2 здоровья за уровень. Дорожка: +1% скорости. Жми, когда бегунок в зелёной зоне.']; yield ['coach', `Подход стоит ${GYM_COST} подарков. Четыре подхода в день, иначе мышцы не вырастут.`]; } if (c === 1) yield ['coach', `На сегодня осталось: ${f()}. Завтра приходи. Если оно наступит.`]; if (c === 2) yield ['coach', 'Стукни по груше справа, она всё посчитает.']; })())); return m;
};
class Gym {
  constructor(w, k) { Object.assign(this, { w, k, t: 0, rep: 0, ok: 0, x: 0, d: 1, res: null, start: false, flash: 0 }); const lv = Save.data.gym[k]; this.zone = Math.max(0.1, 0.26 - lv * 0.008); this.sp = 0.85 + lv * 0.035; this.c = 0.5; const left = GYM_DAY - (Story.s.flags.day_gym || 0); this.err = lv >= GYM_CAP ? 'ЭТО МАКСИМУМ. ТЫ ГОРА' : left <= 0 ? 'НА СЕГОДНЯ ХВАТИТ. ПРИХОДИ ЗАВТРА' : Save.data.bank < GYM_COST ? `НУЖНО ${GYM_COST} ПОДАРКОВ` : null; }
  update(dt) {
    this.t += dt; this.flash -= dt; if (Input.pressed('pause')) return Game.pop(); const press = Input.pressed('ok') || Input.pressed('use') || Input.click; if (this.err || this.res) { if (press && this.t > 0.3) Game.pop(); return; }
    if (!this.start) { if (press && this.t > 0.2) { this.start = true; Save.data.bank -= GYM_COST; Story.s.flags.day_gym = (Story.s.flags.day_gym || 0) + 1; Save.store(); } return; }
    this.x += this.d * this.sp * dt * (1 + this.rep * 0.12); if (this.x > 1) { this.x = 1; this.d = -1; } if (this.x < 0) { this.x = 0; this.d = 1; } if (!press) return;
    const good = Math.abs(this.x - this.c) < this.zone / 2; this.rep++; this.good = good; this.flash = 0.3; if (good) { this.ok++; Game.sfx('stomp'); } else Game.sfx('no'); this.c = 0.2 + Math.random() * 0.6;
    if (this.rep >= 5) { this.t = 0; const g = Save.data.gym, up = this.ok >= 4 ? Meta.bonus() : 0; if (up) { g[this.k] = Math.min(GYM_CAP, g[this.k] + up); Save.store(); this.w.player.refresh(); Meta.xp(20); Game.sfx('chest'); } this.res = up ? `+${up} К ${this.k === 'str' ? 'СИЛЕ' : 'ВЫНОСЛИВОСТИ'}!` : 'НУЖНО 4 ТОЧНЫХ ПОВТОРА ИЗ 5'; }
  }
  draw(ctx) {
    UI.dim(ctx, 0.55); UI.panel(ctx, 100, 46, 280, 176); Font.draw(ctx, this.k === 'str' ? 'ШТАНГА' : 'ДОРОЖКА', 240, 58, { scale: 2, align: 'center', color: 'P', shadow: 'K' }); const up = this.flash > 0 && this.good, y = 150; UI.frame(ctx, 200, 80, 80, 76, 'S', 'K'); const h = Save.data.hero, hat = Save.data.hat;
    if (this.k === 'str') { const by = up ? 96 : 122; Sprites.draw(ctx, heroSprite(h, up ? 'jump' : 'crouch', hat), 240, y + 2); UI.box(ctx, 206, by, 68, 2, 'L'); for (const x of [208, 266]) { UI.box(ctx, x, by - 8, 5, 18, 'K'); UI.box(ctx, x + 5, by - 5, 3, 12, 'N'); } } else { Sprites.draw(ctx, 'treadmill', 244, y + 4); Sprites.draw(ctx, heroSprite(h, 'run_' + (1 + Math.floor(this.t * (this.start ? 10 : 4)) % 4), hat), 234, y - 3); }
    if (this.err || this.res) { Font.draw(ctx, this.err || this.res, 240, 172, { align: 'center', color: this.res && this.res[0] === '+' ? 'M' : 'R' }); Font.draw(ctx, 'E: ДАЛЬШЕ', 240, 204, { align: 'center', color: 'G' }); return; }
    const X = 140, W = 200; UI.frame(ctx, X - 2, 166, W + 4, 14, 'K', this.flash > 0 ? (this.good ? 'M' : 'R') : 'S'); UI.box(ctx, X + (this.c - this.zone / 2) * W, 168, this.zone * W, 10, 'M'); UI.box(ctx, X + this.x * W - 1, 165, 3, 16, 'P'); for (let i = 0; i < 5; i++) UI.box(ctx, 208 + i * 14, 188, 9, 5, i < this.ok ? 'M' : i < this.rep ? 'R' : 'S'); Font.draw(ctx, this.start ? 'E ИЛИ ПРОБЕЛ: ПОВТОР' : `E: НАЧАТЬ ЗА ${GYM_COST} ПОДАРКОВ`, 240, 204, { align: 'center', color: 'L' });
  }
}
