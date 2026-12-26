// Меню и экраны
const stackC = (y, w, list, gap = 19) => stack(240, y, w, list, gap);
class Title {
  constructor() { this.t = 0; this.w = { map: { sky: 'town', ph: 400 }, cam: { x: 0, y: 130 }, hour: 20.5, time: 0 }; this.song = 'menu'; this.build(); }
  build() {
    this.menu = new Menu(stack(262, 128, 180, [
      ...(Story.has && Story.s.seen.intro ? [{ label: 'ПРОДОЛЖИТЬ', act: () => Game.go(new StoryWorld()) }] : []),
      { label: 'НОВАЯ ИСТОРИЯ', act: () => { if (Story.has && Story.s.seen.intro) Game.push(new Confirm('Начать заново?', 'Прогресс истории сотрётся. Подарки и герои останутся.', () => { Story.reset(); Game.go(new StoryWorld()); })); else { Story.reset(); Game.go(new StoryWorld()); } } },
      { label: 'МУЛЬТИПЛЕЕР', act: () => Game.push(new NetMenu()) }, { label: 'КЛАССИЧЕСКИЙ РАННЕР', kind: 'alt', act: () => { location.href = 'runner/index.html'; } },
    ]));
    // слева магазин и прогресс
    this.menu.items.push(...stack(68, 128, 116, [{ label: 'БАТЛ-ПАСС', pass: 1, act: () => Game.push(new PassScene()) }, { label: 'ШКАФЧИК', act: () => Game.push(new Store(null, true)) }, { label: 'ЛАРЁК', act: () => Game.push(new Store(null)) }, { label: 'ЯЩИКИ', box: 1, act: () => { const s = new Store(null); s.setTab('box'); Game.push(s); } }, { label: 'ХВАТАЙКА', claw: 1, act: () => Game.push(new Claw(null)) }], 19));
  }
  update(dt) { this.t += dt; const wait = Meta.waiting(), nb = Save.data.boxes + Save.data.heroBoxes; this.menu.items.find(b => b.pass).label = 'БАТЛ-ПАСС' + (wait ? ` (${wait})` : ''); this.menu.items.find(b => b.box).label = 'ЯЩИКИ' + (nb ? ` (${nb})` : ''); this.menu.items.find(b => b.claw).label = 'ХВАТАЙКА' + (Save.data.tokens ? ` (${Save.data.tokens})` : ''); this.w.time += dt; this.w.cam.x += dt * 14; this.w.hour = 20.5 + Math.sin(this.t * 0.05) * 1.5; this.menu.update(); if (Input.last.endsWith('UUDDLRLR')) { Input.last = ''; Save.data.bank += 100; Save.store(); Game.sfx('secret'); } }
  draw(ctx) {
    Backdrop.draw(ctx, this.w); const G = 236;
    Light.render(ctx, '#565c96', [{ x: 74, y: G - 54, r: 84, c: 'O' }, { x: 404, y: G - 54, r: 84, c: 'O' }, { x: 356, y: G - 14, r: 90, c: 'O', k: 0.85 + Math.sin(this.t * 13) * 0.12 }, { x: 149, y: G - 20, r: 50, c: 'S' }], c => {
      Sprites.draw(c, 'fir_l', 24, G); Sprites.draw(c, 'fir_m', 452, G); Sprites.draw(c, 'ext_neighbor', 556, G); Sprites.draw(c, 'lamp', 74, G); Sprites.draw(c, 'lamp', 404, G); Sprites.draw(c, 'bench', 149, G); Sprites.draw(c, 'campfire', 356, G); Sprites.draw(c, 'snowman', 428, G); Sprites.draw(c, 'drift', 170, G); Sprites.draw(c, 'drift', 300, G);
      Sprites.draw(c, heroSprite(Save.data.hero, 'idle_' + (1 + Math.floor(this.t * 2) % 2), Save.data.hat), 149, G - 2); Sprites.draw(c, 'mob_penguin_1', 336, G + 1); Sprites.draw(c, heroSprite('shlepa', 'idle_1'), 376, G + 2, { flip: true });
      for (let x = 0; x < 480; x += 16) for (let y = 0; y < 3; y++) { c.drawImage(Sprites.get('tile_snow_' + (x / 16 * 7 + y) % 4), x, G + y * 16); if (!y) c.drawImage(Sprites.get('tile_top_snow_' + (x / 16) % 3), x, G - 5); }
    });
    Backdrop.snow(ctx, this.w, 1 / 60); UI.panel(ctx, 148, 16, 184, 98); UI.box(ctx, 152, 24, 176, 12, 'S'); Font.draw(ctx, 'mmr.exe', 158, 27, { color: 'L' }); for (const [x, c] of [[318, 'R'], [308, 'P'], [298, 'M']]) UI.box(ctx, x, 27, 6, 6, c); Font.draw(ctx, 'MMR', 198, 46, { scale: 5, align: 'center', color: 'M', shadow: 'D' }); Font.draw(ctx, '.EXE', 286, 60, { scale: 3, align: 'center', shadow: 'K' }); Font.draw(ctx, 'ВЕЧНОЕ 31 ДЕКАБРЯ', 240, 94, { align: 'center', color: 'P' });
    this.menu.draw(ctx); UI.counter(ctx, 6, 6, Save.data.bank); { const r = Meta.rank(); Font.draw(ctx, `MMR ${Save.data.mmr}`, 8, 26, { color: r.c, shadow: 'K' }); Font.draw(ctx, r.name, 8, 37, { color: 'L', shadow: 'K' }); } const n = Story.s.ends.length; if (n) Font.draw(ctx, `КОНЦОВКИ: ${n}/3`, 474, 10, { align: 'right', color: 'P', shadow: 'K' }); if (Meta.isSnow()) { UI.frame(ctx, 340, 26, 134, 26, 'D', 'C'); ctx.drawImage(Sprites.get('icon_snowday'), 345, 32); Font.draw(ctx, 'ДЕНЬ СНЕГА!', 362, 30, { color: 'W' }); Font.draw(ctx, 'x2 ПЛЮШКИ, x5 MMR', 362, 41, { color: 'C' }); } Font.draw(ctx, 'M: ЗВУК ' + (Save.data.muted ? 'ВЫКЛ' : 'ВКЛ'), 474, 258, { align: 'right', color: 'G', shadow: 'K' });
  }
}
class Confirm {
  constructor(a, b, yes) { this.a = a; this.b = b; this.menu = new Menu(stackC(140, 120, [{ label: 'ОТМЕНА', act: () => Game.pop() }, { label: 'ДА, НАЧАТЬ', kind: 'alt', act: () => { Game.pop(); yes(); } }])); }
  update() { if (Input.pressed('pause')) return Game.pop(); this.menu.update(); }
  draw(ctx) { UI.dim(ctx, 0.6); UI.panel(ctx, 110, 86, 260, 96); Font.draw(ctx, this.a, 240, 98, { align: 'center', color: 'P' }); Font.wrap(this.b, 236).forEach((l, i) => Font.draw(ctx, l, 240, 112 + i * 10, { align: 'center', color: 'L' })); this.menu.draw(ctx); }
}
class Pause {
  constructor(w) { this.w = w; this.menu = new Menu(stackC(100, 130, [{ label: 'ПРОДОЛЖИТЬ', act: () => Game.pop() }, ...(w.story ? [{ label: 'ЖУРНАЛ', kind: 'alt', act: () => { Game.pop(); Game.push(new Journal(w)); } }] : []), ...(w.net ? [{ label: 'СКОПИРОВАТЬ ССЫЛКУ', kind: 'alt', act: () => { const u = location.href.split(/[?#]/)[0] + '?room=' + w.code; const it = this.menu.items.find(b => b.label.startsWith('СКОПИР')); navigator.clipboard ? navigator.clipboard.writeText(u).then(() => { it.label = 'ССЫЛКА СКОПИРОВАНА'; }, () => { it.label = 'КОД: ' + w.code; }) : (it.label = 'КОД: ' + w.code); } }] : []), { label: 'УПРАВЛЕНИЕ', kind: 'alt', act: () => Game.push(new Help()) }, { label: 'ЗВУК', snd: 1, kind: 'alt', act: () => Sound.mute() }, { label: 'В МЕНЮ', kind: 'alt', act: () => { Story.save(w); Game.go(new Title()); } }])); }
  update() { this.menu.items.find(b => b.snd).label = 'ЗВУК: ' + (Save.data.muted ? 'НЕТ' : 'ЕСТЬ'); if (Input.pressed('pause')) return Game.pop(); this.menu.update(); }
  draw(ctx) { UI.dim(ctx, 0.5); UI.panel(ctx, 156, 62, 168, 140); Font.draw(ctx, 'ПАУЗА', 240, 76, { scale: 2, align: 'center', shadow: 'K' }); this.menu.draw(ctx); }
}
class Help {
  update() { if (Input.edge.size || Input.click) Game.pop(); }
  draw(ctx) { UI.dim(ctx, 0.75); UI.panel(ctx, 60, 24, 360, 222); Font.draw(ctx, 'УПРАВЛЕНИЕ', 240, 36, { scale: 2, align: 'center', shadow: 'K' }); [['A D', 'бежать'], ['W S', 'лестница, присесть и красться'], ['SPACE', 'прыжок, ещё раз: двойной'], ['S + SPACE', 'спрыгнуть с площадки'], ['SHIFT', 'рывок с неуязвимостью'], ['МЫШЬ', 'прицел и огонь'], ['1 2 3', 'оружие, также колесо и R'], ['E', 'говорить, открывать, брать, прятаться'], ['Q', 'коронный приём героя'], ['F, G', 'предмет (C: другой), сноуборд'], ['TAB', 'журнал и воспоминания'], ['ESC, M, T', 'пауза, звук, фразы в сети']].forEach(([k, v], i) => { Font.draw(ctx, k, 148, 62 + i * 14, { align: 'right', color: 'P' }); Font.draw(ctx, v, 160, 62 + i * 14); }); Font.draw(ctx, 'ЛЮБАЯ КЛАВИША: НАЗАД', 240, 234, { align: 'center', color: 'G' }); }
}
class Death {
  constructor(w) { this.w = w; this.t = 0; this.lost = Meta.lose(25); const again = home => { if (w.boss && !home) { const m = w.mapId; w.revive(); w.load(m, null); } else { w.revive(); if (home) w.load('home', 'bed'); else w.load(w.mapId, w.spawnName); } Game.pop(); }; this.menu = new Menu(stackC(156, 160, [{ label: w.boss ? 'ЕЩЁ РАЗ К БОССУ' : 'ВСТАТЬ И ИДТИ', act: () => again(false) }, { label: 'ПРОСНУТЬСЯ ДОМА', kind: 'alt', act: () => again(true) }, { label: 'В МЕНЮ', kind: 'alt', act: () => { w.revive(); Story.save(w); Game.go(new Title()); } }])); this.tip = pick(['Оружие потерялось. Поищи новое в сундуках и на дороге.', 'Рывок на Shift даёт миг неуязвимости.', 'Геннадий продаёт какао и советы.', 'Петарда и взрывы ломают треснувшие стены.', 'Красться можно, удерживая S.']); }
  update(dt) { this.t += dt; if (this.t > 0.5) this.menu.update(); }
  draw(ctx) { UI.dim(ctx, Math.min(0.75, this.t * 2)); UI.panel(ctx, 100, 62, 280, 152); Font.draw(ctx, 'СНОВА 31 ДЕКАБРЯ', 240, 78, { scale: 2, align: 'center', color: 'R', shadow: 'K' }); Font.draw(ctx, 'День начался заново. Повтор номер ' + (Story.s.loops + 412), 240, 98, { align: 'center' }); Font.draw(ctx, `-${this.lost} MMR   ТЕПЕРЬ ${Save.data.mmr}`, 240, 109, { align: 'center', color: 'R' }); Font.wrap(this.tip, 250).forEach((l, i) => Font.draw(ctx, l, 240, 122 + i * 10, { align: 'center', color: 'L' })); this.menu.draw(ctx); }
}
StoryWorld.prototype.revive = function () { Story.newDay(); this.hour = 6.6; this.st.slots = [null, null]; this.st.cur = 0; this.st.snow = Math.max(this.st.snow, SNOW_START); this.player.board = null; this.player.hp = this.player.maxHp; Object.assign(this.player, { gone: false, buffs: {}, shield: 0, hurtT: 0, frozen: 0, vx: 0, vy: 0 }); this.over = 0; this.dead = false; this.hurtFlash = 0; this.busted = false; };
class Midnight {
  constructor(w) { this.w = w; this.t = 0; this.n = 0; }
  update(dt) { this.t += dt; const n = Math.floor(this.t / 0.34); if (n > this.n && this.n < 11) { this.n++; Game.sfx('bell'); } if (this.t > 5.6 || (this.t > 1 && Input.pressed('ok'))) Game.pop(); }
  draw(ctx) { UI.dim(ctx, clamp(Math.min(this.t * 2, (5.6 - this.t) * 2), 0, 0.9)); Font.draw(ctx, 'БОМ '.repeat(this.n).trim(), 240, 104, { align: 'center', color: 'P' }); if (this.t > 3.9) { Font.draw(ctx, 'ДВЕНАДЦАТОГО УДАРА НЕ БЫЛО', 240, 124, { align: 'center', scale: 1 }); Font.draw(ctx, 'СНОВА УТРО 31 ДЕКАБРЯ', 240, 140, { align: 'center', color: 'R' }); } }
}
class Journal {
  constructor(w) { this.w = w; }
  update() { if (Input.pressed('journal') || Input.pressed('pause') || Input.pressed('ok') || Input.pressed('use') || Input.click) Game.pop(); }
  draw(ctx) {
    UI.dim(ctx, 0.7); UI.panel(ctx, 20, 14, 440, 242); Font.draw(ctx, 'ЖУРНАЛ', 34, 26, { scale: 2, color: 'P', shadow: 'K' }); Font.draw(ctx, `ПОВТОР ${Story.s.loops + 412}   ПОЙМАН: ${Story.s.caught}`, 446, 30, { align: 'right', color: 'G' }); let y = 50;
    for (const [t, done] of Story.journal()) { UI.frame(ctx, 34, y - 1, 9, 9, done ? 'M' : 'K', 'B'); for (const l of Font.wrap(t, 388)) { Font.draw(ctx, l, 50, y, { color: done ? 'G' : 'W' }); y += 10; } y += 3; }
    Font.draw(ctx, 'ВЕЩИ:', 34, 148, { color: 'P' }); Object.keys(Story.s.items).forEach((k, i) => { const n = { crowbar: 'crowbar', bag: 'bag', key: 'key', padkey: 'key', gear: 'gear' }[k]; UI.frame(ctx, 70 + i * 24, 142, 21, 21, 'S', 'K'); Sprites.draw(ctx, 'item_' + n, 80 + i * 24, 161); });
    Font.draw(ctx, 'ВОСПОМИНАНИЯ:', 34, 170, { color: 'P' }); Object.entries(MEMORIES).forEach(([k, [a, b]], i) => { const has = Story.s.mem.includes(k), x = 34 + i * 83; UI.frame(ctx, x, 180, 79, 66, has ? 'S' : 'K', has ? 'M' : 'S'); if (has) { Font.wrap(a, 72).slice(0, 3).forEach((l, j) => Font.draw(ctx, l, x + 40, 184 + j * 9, { align: 'center', color: 'P' })); Sprites.draw(ctx, 'item_memory', x + 40, 240, { scale: 1 }); } else Font.draw(ctx, '?', x + 40, 206, { scale: 2, align: 'center', color: 'S' }); });
  }
}
class Keypad {
  constructor(w, code, ok) { Object.assign(this, { w, code, ok, v: '', t: 0, bad: 0 }); const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '<', '0']; this.menu = new Menu(keys.map((k, i) => ({ label: k, x: 201 + (i % 3) * 28, y: 116 + Math.floor(i / 3) * 24, w: 22, h: 17, kind: 'alt', act: () => this.key(k) }))); }
  key(k) { if (k === '<') this.v = this.v.slice(0, -1); else if (this.v.length < 4) this.v += k; Game.sfx('tick'); if (this.v.length === 4) { if (this.v === this.code) { Game.sfx('secret'); Game.pop(); this.ok(); } else { this.bad = 0.9; this.v = ''; Game.sfx('no'); this.w.noise(this.w.player.x, this.w.player.y, 300); } } }
  update(dt) { this.t += dt; this.bad -= dt; if (Input.pressed('pause')) return Game.pop(); for (let i = 0; i <= 9; i++) if (Input.pressed('d' + i)) return this.key(String(i)); if (Input.pressed('back')) return this.key('<'); this.menu.update(); }
  draw(ctx) { UI.dim(ctx, 0.6); UI.panel(ctx, 170, 50, 140, 172); Font.draw(ctx, 'КОДОВЫЙ ЗАМОК', 240, 62, { align: 'center', color: 'P' }); UI.frame(ctx, 198, 76, 84, 24, 'K', this.bad > 0 ? 'R' : 'T'); Font.draw(ctx, this.bad > 0 ? 'НЕТ' : (this.v + '----').slice(0, 4), 240, 81, { scale: 2, align: 'center', color: this.bad > 0 ? 'R' : 'M' }); this.menu.draw(ctx); Font.draw(ctx, 'ESC: УЙТИ', 240, 212, { align: 'center', color: 'G' }); }
}
// Три концовки
const ENDINGS = {
  jan: { title: 'ПЕРВОЕ ЯНВАРЯ', c: 'W', lines: ['Двенадцатый удар прозвучал. Город выдохнул и вышел на улицу.', 'Она успела увидеть салют. Одним глазком, как и хотела.', 'Дед ещё долго стоял на башне. Утром на его крыльце кто-то оставил снеговика в голубом шарфе.', 'Говорят, есть способ, чтобы она осталась. Пять воспоминаний.'] },
  loop: { title: 'СНОВА 31 ДЕКАБРЯ', c: 'R', lines: ['Ты спускаешься с башни. Звенит будильник.', '06:30. На холодильнике записка твоим почерком.', 'Баба Нюра режет оливье. Пингвин Геннадий машет: «Привет. Опять».', 'В подвале горит голубой свет. Все живы. Никто никуда не идёт.'] },
  true: { title: 'С НОВЫМ ГОДОМ!', c: 'P', lines: ['В полночь весь город смотрел на неё. Баба Нюра плакала: «Внученька, да как же мы забыли».', 'Двенадцатый удар прозвучал. Она закрыла глаза. И открыла их первого января.', 'Снегурочки не тают, пока их помнят.', 'Дед Мороз вернулся на работу. Носки с оленями ему подошли. Спасибо, что играл!'] },
};
class Ending {
  constructor(k) { this.k = k; this.e = ENDINGS[k]; this.t = 0; this.parts = []; this.next = 1; this.bells = 0; this.song = k === 'loop' ? 'house' : 'snow'; this.w = { map: { sky: 'town', ph: 400 }, cam: { x: 300, y: 130 }, hour: k === 'loop' ? 6.7 : 23.9, time: 0 }; this.menu = new Menu([{ label: 'В МЕНЮ', x: 180, y: 246, w: 120, h: 14, act: () => { if (k === 'loop') { Story.s.flags = { ...Story.s.flags }; } delete Story.s.flags.ded_beaten; Object.assign(Story.s, { map: 'town', spawn: 'tower' }); Story.save(); Game.go(new Title()); } }]); }
  update(dt) {
    this.t += dt; this.w.time += dt; if (this.k !== 'loop') { if (this.bells < 12 && this.t > 0.6 + this.bells * 0.45) { this.bells++; Game.sfx('bell'); } this.next -= dt; if (this.bells >= 12 && this.next <= 0) { this.next = 0.3 + Math.random() * 0.45; Game.sfx('boom'); const x = 40 + Math.random() * 400, y = 24 + Math.random() * 80, c = pick(['R', 'P', 'M', 'C', 'O', 'W']); for (let i = 0; i < 40; i++) { const a = i / 40 * 6.28, v = i % 2 ? 78 : 46; this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 1.3, c }); } } }
    for (const p of this.parts) { p.t -= dt; p.vx *= 0.98; p.vy = p.vy * 0.98 + 26 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } this.parts = this.parts.filter(p => p.t > 0); if (this.t > 3) this.menu.update();
  }
  draw(ctx) {
    Backdrop.draw(ctx, this.w); const G = 214, hop = i => this.k === 'loop' ? 0 : Math.abs(Math.sin(this.t * 4 + i)) * 7, L = [{ x: 240, y: G - 40, r: 120, c: 'O' }, { x: 90, y: G - 50, r: 80, c: 'O' }, { x: 400, y: G - 50, r: 80, c: 'O' }]; for (const p of this.parts.slice(0, 4)) L.push({ x: p.x, y: p.y + 60, r: 150, c: p.c, k: p.t * 0.5 });
    Light.render(ctx, this.k === 'loop' ? '#c0a0a8' : '#5a609a', L, c => {
      Sprites.draw(c, 'tree_ny', 240, G); Sprites.draw(c, 'lamp', 90, G); Sprites.draw(c, 'lamp', 400, G); Sprites.draw(c, 'ext_granny', 20, G); Sprites.draw(c, 'ext_tower', 455, G);
      if (this.k !== 'loop') { Sprites.draw(c, npcSprite('nura', 'idle_1'), 128, G + 2 - hop(1)); Sprites.draw(c, npcSprite('tik', 'idle_1'), 152, G + 2 - hop(2)); Sprites.draw(c, npcSprite('tolik', 'idle_1'), 320, G + 2 - hop(3), { flip: true }); Sprites.draw(c, 'mob_penguin_1', 344, G + 1 - hop(4)); Sprites.draw(c, 'boss_ded_idle_1', 372, G + 2); if (this.k === 'true') { Sprites.draw(c, npcSprite('snega', 'idle_1'), 286, G + 2 - hop(5), { flip: true }); Sprites.draw(c, 'boss_dushnila_idle_1', 60, G + 2); Sprites.draw(c, 'boss_troll_idle_1', 428, G + 2); } else Sprites.draw(c, 'snowman', 286, G); Sprites.draw(c, heroSprite('shlepa', 'idle_1'), 176, G + 2, { flip: false }); }
      Sprites.draw(c, heroSprite(Save.data.hero, 'idle_1', Save.data.hat), 206, G + 2 - hop(0)); for (let x = 0; x < 480; x += 16) for (let y = 0; y < 4; y++) { c.drawImage(Sprites.get('tile_snow_' + (x / 16 * 7 + y) % 4), x, G + y * 16); if (!y) c.drawImage(Sprites.get('tile_top_snow_' + (x / 16) % 3), x, G - 5); }
    });
    for (const p of this.parts) { ctx.globalAlpha = Math.min(1, p.t * 1.4); UI.box(ctx, p.x, p.y, 2, 2, p.c); } ctx.globalAlpha = 1; Backdrop.snow(ctx, this.w, 1 / 60);
    ctx.globalAlpha = 0.55; UI.box(ctx, 34, 10, 412, 118, 'X'); ctx.globalAlpha = 1;
    Font.draw(ctx, this.e.title, 240, 18, { scale: 3, align: 'center', color: this.e.c, shadow: 'K' }); let y = 46; const n = Math.min(4, 1 + Math.floor(this.t / 2.6)); for (const s of this.e.lines.slice(0, n)) { const ls = Font.wrap(s, 380); ls.forEach(l => { Font.draw(ctx, l, 240, y, { align: 'center', shadow: 'K' }); y += 10; }); y += 5; }
    if (this.t > 3) this.menu.draw(ctx); Font.draw(ctx, `КОНЦОВКИ: ${Story.s.ends.length}/3`, 474, 258, { align: 'right', color: 'P', shadow: 'K' });
  }
}
