// Меню и экраны
const stackC = (y, w, list, gap = 19) => stack(240, y, w, list, gap);
class Title {
  constructor() { this.t = 0; this.w = { map: { sky: 'town', ph: 400 }, cam: { x: 0, y: 130 }, hour: 20.5, time: 0 }; this.song = 'menu'; this.build(); }
  build() {
    this.menu = new Menu(stackC(128, 168, [
      ...(Story.has && Story.s.seen.intro ? [{ label: 'ПРОДОЛЖИТЬ', act: () => Game.go(new StoryWorld()) }] : []),
      { label: 'НОВАЯ ИСТОРИЯ', act: () => { if (Story.has && Story.s.seen.intro) Game.push(new Confirm('Начать заново?', 'Прогресс истории сотрётся. Подарки и герои останутся.', () => { Story.reset(); Game.go(new StoryWorld()); })); else { Story.reset(); Game.go(new StoryWorld()); } } },
      { label: 'МУЛЬТИПЛЕЕР', act: () => Game.push(new NetMenu()) }, { label: 'ГЕРОИ И ЛАРЁК', kind: 'alt', act: () => Game.push(new Shop(null)) }, { label: 'КЛАССИЧЕСКИЙ РАННЕР', kind: 'alt', act: () => { location.href = 'runner/index.html'; } },
    ]));
  }
  update(dt) { this.t += dt; this.w.time += dt; this.w.cam.x += dt * 14; this.w.hour = 20.5 + Math.sin(this.t * 0.05) * 1.5; this.menu.update(); if (Input.last.endsWith('UUDDLRLR')) { Input.last = ''; Save.data.bank += 100; Save.store(); Game.sfx('secret'); } }
  draw(ctx) {
    Backdrop.draw(ctx, this.w); const G = 236;
    Light.render(ctx, '#565c96', [{ x: 74, y: G - 54, r: 84, c: 'O' }, { x: 404, y: G - 54, r: 84, c: 'O' }, { x: 356, y: G - 14, r: 90, c: 'O', k: 0.85 + Math.sin(this.t * 13) * 0.12 }, { x: 120, y: G - 20, r: 50, c: 'S' }], c => {
      Sprites.draw(c, 'fir_l', 24, G); Sprites.draw(c, 'fir_m', 452, G); Sprites.draw(c, 'ext_neighbor', 556, G); Sprites.draw(c, 'lamp', 74, G); Sprites.draw(c, 'lamp', 404, G); Sprites.draw(c, 'bench', 116, G); Sprites.draw(c, 'campfire', 356, G); Sprites.draw(c, 'snowman', 428, G); Sprites.draw(c, 'drift', 170, G); Sprites.draw(c, 'drift', 300, G);
      Sprites.draw(c, heroSprite(Save.data.hero, 'idle_' + (1 + Math.floor(this.t * 2) % 2), Save.data.hat), 116, G - 2); Sprites.draw(c, 'mob_penguin_1', 336, G + 1); Sprites.draw(c, heroSprite('shlepa', 'idle_1'), 376, G + 2, { flip: true });
      for (let x = 0; x < 480; x += 16) for (let y = 0; y < 3; y++) { c.drawImage(Sprites.get('tile_snow_' + (x / 16 * 7 + y) % 4), x, G + y * 16); if (!y) c.drawImage(Sprites.get('tile_top_snow_' + (x / 16) % 3), x, G - 5); }
    });
    Backdrop.snow(ctx, this.w, 1 / 60); UI.panel(ctx, 148, 16, 184, 98); Font.draw(ctx, 'WINTER', 240, 30, { scale: 3, align: 'center', shadow: 'K' }); Font.draw(ctx, 'RUN', 240, 56, { scale: 4, align: 'center', color: 'M', shadow: 'D' }); Font.draw(ctx, 'ВЕЧНОЕ 31 ДЕКАБРЯ', 240, 94, { align: 'center', color: 'P' });
    this.menu.draw(ctx); UI.counter(ctx, 6, 6, Save.data.bank); const n = Story.s.ends.length; if (n) Font.draw(ctx, `КОНЦОВКИ: ${n}/3`, 474, 10, { align: 'right', color: 'P', shadow: 'K' }); Font.draw(ctx, 'M: ЗВУК ' + (Save.data.muted ? 'ВЫКЛ' : 'ВКЛ'), 474, 258, { align: 'right', color: 'G', shadow: 'K' });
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
  draw(ctx) { UI.dim(ctx, 0.75); UI.panel(ctx, 60, 24, 360, 222); Font.draw(ctx, 'УПРАВЛЕНИЕ', 240, 36, { scale: 2, align: 'center', shadow: 'K' }); [['A D', 'бежать'], ['W S', 'лестница, присесть и красться'], ['SPACE', 'прыжок, ещё раз: двойной'], ['S + SPACE', 'спрыгнуть с площадки'], ['SHIFT', 'рывок с неуязвимостью'], ['МЫШЬ', 'прицел и огонь'], ['1 2 3', 'оружие, также колесо и R'], ['E', 'говорить, открывать, брать, прятаться'], ['Q', 'коронный приём героя'], ['F', 'съесть или бросить предмет, C: другой'], ['TAB', 'журнал и воспоминания'], ['ESC, M, T', 'пауза, звук, фразы в сети']].forEach(([k, v], i) => { Font.draw(ctx, k, 148, 62 + i * 14, { align: 'right', color: 'P' }); Font.draw(ctx, v, 160, 62 + i * 14); }); Font.draw(ctx, 'ЛЮБАЯ КЛАВИША: НАЗАД', 240, 234, { align: 'center', color: 'G' }); }
}
class Death {
  constructor(w) { this.w = w; this.t = 0; const again = home => { if (w.boss && !home) { const m = w.mapId; w.revive(); w.load(m, null); } else { w.revive(); if (home) w.load('home', 'bed'); else w.load(w.mapId, w.spawnName); } Game.pop(); }; this.menu = new Menu(stackC(156, 160, [{ label: w.boss ? 'ЕЩЁ РАЗ К БОССУ' : 'ВСТАТЬ И ИДТИ', act: () => again(false) }, { label: 'ПРОСНУТЬСЯ ДОМА', kind: 'alt', act: () => again(true) }, { label: 'В МЕНЮ', kind: 'alt', act: () => { w.revive(); Story.save(w); Game.go(new Title()); } }])); this.tip = pick(['Оружие потерялось. Поищи новое в сундуках и на дороге.', 'Рывок на Shift даёт миг неуязвимости.', 'Геннадий продаёт какао и советы.', 'Петарда и взрывы ломают треснувшие стены.', 'Красться можно, удерживая S.']); }
  update(dt) { this.t += dt; if (this.t > 0.5) this.menu.update(); }
  draw(ctx) { UI.dim(ctx, Math.min(0.75, this.t * 2)); UI.panel(ctx, 100, 62, 280, 152); Font.draw(ctx, 'СНОВА 31 ДЕКАБРЯ', 240, 78, { scale: 2, align: 'center', color: 'R', shadow: 'K' }); Font.draw(ctx, 'День начался заново. Повтор номер ' + (Story.s.loops + 412), 240, 102, { align: 'center' }); Font.wrap(this.tip, 250).forEach((l, i) => Font.draw(ctx, l, 240, 118 + i * 10, { align: 'center', color: 'L' })); this.menu.draw(ctx); }
}
StoryWorld.prototype.revive = function () { Story.newDay(); this.hour = 6.6; this.st.slots = [null, null]; this.st.cur = 0; this.player.hp = this.player.maxHp; Object.assign(this.player, { gone: false, buffs: {}, shield: 0, hurtT: 0, frozen: 0, vx: 0, vy: 0 }); this.over = 0; this.dead = false; this.hurtFlash = 0; this.busted = false; };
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
class Shop {
  constructor(w) {
    this.w = w; this.t = 0; this.msg = null; const card = (type, id, i, y, h) => ({ type, id, ghost: true, x: 128 + i * (type === 'item' ? 48 : 66), y, w: type === 'item' ? 43 : 60, h, act: () => this.take(type, id) });
    this.menu = new Menu([...Object.keys(HEROES).map((id, i) => card('hero', id, i, 34, 54)), ...[null, ...Object.keys(HATS)].map((id, i) => card('hat', id, i, 94, 36)), ...(w ? Object.keys(ITEMS).map((id, i) => card('item', id, i, 136, 34)) : []), ...(w ? [{ label: 'СЛУЧАЙНЫЙ СТВОЛ: 25', type: 'gun', x: 128, y: 240, w: 150, h: 15, act: () => this.gun() }] : []), { label: 'НАЗАД', kind: 'alt', type: 'back', x: 376, y: 240, w: 80, h: 15, act: () => this.close() }]); this.menu.i = Object.keys(HEROES).indexOf(Save.data.hero);
  }
  close() { Game.pop(); if (this.w) { this.w.player.wear(Save.data.hero, Save.data.hat); Story.save(this.w); } }
  say(s, c = 'P') { this.msg = { s, c, t: 1.8 }; }
  pay(n) { if (Save.data.bank < n) { this.say('НЕ ХВАТАЕТ ПОДАРКОВ: ' + (n - Save.data.bank), 'R'); Game.sfx('no'); return false; } Save.data.bank -= n; Save.store(); Game.sfx('buy'); return true; }
  gun() { if (!this.pay(25)) return; const id = pick(RARE), p = this.w.player; this.w.add(new GunPick(id, p.x + p.dir * 18, p.y - 14, null, true)); this.say('НА ПРИЛАВКЕ: ' + WEAPONS[id].name, 'M'); }
  take(type, id) {
    const d = Save.data; if (type === 'item') { if (this.pay(ITEMS[id].price)) { const b = this.w.st.bag; b[id] = (b[id] || 0) + 1; this.w.st.item = this.w.st.item || id; this.say('В СУМКЕ: ' + ITEMS[id].name, 'M'); } return; }
    const own = type === 'hero' ? d.heroes : d.hats, it = type === 'hero' ? HEROES[id] : HATS[id]; if (id && !own.includes(id)) { if (!this.pay(it.price)) return; own.push(id); this.say('КУПЛЕНО: ' + it.name, 'M'); } d[type] = id; Save.store();
  }
  update(dt) { this.t += dt; if (this.msg && (this.msg.t -= dt) <= 0) this.msg = null; if (Input.pressed('pause')) return this.close(); this.menu.update(); }
  draw(ctx) {
    const d = Save.data, cur = this.menu.items[this.menu.i]; UI.box(ctx, 0, 0, VIEW_W, VIEW_H, 'X'); UI.panel(ctx, 6, 6, 468, 258); Font.draw(ctx, 'ЛАРЁК', 66, 16, { scale: 2, align: 'center', color: 'P', shadow: 'K' }); UI.counter(ctx, 128, 12, d.bank); if (this.msg) Font.draw(ctx, this.msg.s, 460, 17, { align: 'right', color: this.msg.c }); else Font.draw(ctx, 'ГЕРОИ, ШАПКИ' + (this.w ? ', ПРИПАСЫ' : ''), 460, 17, { align: 'right', color: 'G' });
    const hero = cur.type === 'hero' ? cur.id : d.hero, hat = cur.type === 'hat' ? cur.id : d.hat, h = HEROES[hero], q = hat ? HATS[hat] : {};
    UI.frame(ctx, 16, 38, 100, 104, 'S', 'K'); ctx.save(); ctx.beginPath(); ctx.rect(17, 39, 98, 102); ctx.clip(); Sprites.draw(ctx, 'fir_m', 34, 126); Sprites.draw(ctx, 'fir_s', 104, 126); UI.box(ctx, 17, 122, 98, 20, 'W'); UI.box(ctx, 17, 128, 98, 2, 'I'); ctx.restore(); Sprites.draw(ctx, heroSprite(hero, 'run_' + (1 + Math.floor(this.t * 8) % 4), hat), 66, 134, { scale: 2 }); Font.draw(ctx, h.name, 66, 44, { align: 'center', shadow: 'K' });
    this.menu.items.forEach((b, i) => {
      if (!b.ghost) return; const hot = i === this.menu.i, H = b.type === 'hero', I = b.type === 'item', worn = !I && d[b.type] === b.id, it = H ? HEROES[b.id] : I ? ITEMS[b.id] : HATS[b.id], own = !I && (!b.id || (H ? d.heroes : d.hats).includes(b.id)), mx = b.x + b.w / 2; UI.frame(ctx, b.x - 1, b.y - 1, b.w + 2, b.h + 2, worn ? 'D' : 'S', hot ? 'P' : worn ? 'M' : 'K');
      if (H) Sprites.draw(ctx, heroSprite(b.id, hot ? 'run_' + (1 + Math.floor(this.t * 8) % 4) : 'idle_1'), mx, b.y + 40); else if (I) { Sprites.draw(ctx, 'item_' + b.id, mx, b.y + 19); if (this.w.st.bag[b.id]) Font.draw(ctx, this.w.st.bag[b.id], b.x + b.w - 2, b.y + 2, { align: 'right', color: 'C' }); } else Sprites.draw(ctx, 'hat_' + (b.id || 'none'), mx, b.y + 19);
      if (worn || own) Font.draw(ctx, worn ? 'НАДЕТО' : 'ЕСТЬ', mx, b.y + b.h - 10, { align: 'center', color: worn ? 'C' : 'L' }); else { Sprites.draw(ctx, 'icon_gift2', mx - 10, b.y + b.h); Font.draw(ctx, it.price, mx, b.y + b.h - 10, { color: d.bank >= it.price ? 'P' : 'G' }); }
    });
    UI.frame(ctx, 127, 176, 332, 58, 'K', 'K'); const it = { hat: () => cur.id ? HATS[cur.id] : { name: 'БЕЗ ШАПКИ', desc: 'Мама бы не одобрила' }, item: () => ITEMS[cur.id], gun: () => ({ name: 'СЛУЧАЙНЫЙ СТВОЛ', desc: 'Геннадий достанет из-под прилавка что-нибудь из восьми. Заряды конечны.' }), back: () => HEROES[d.hero], hero: () => h }[cur.type]();
    Font.draw(ctx, it.name, 133, 181, { color: 'M' }); Font.wrap(it.desc, 318).slice(0, 2).forEach((l, i) => Font.draw(ctx, l, 133, 192 + i * 9)); if (it.ability) { Font.draw(ctx, 'Q: ' + it.ability, 133, 208, { color: 'P' }); Font.wrap(it.abilityDesc, 318).forEach((l, i) => Font.draw(ctx, l, 133, 219 + i * 9, { color: 'L' })); }
    [['СКОР', h.speed, q.speed, 30], ['УРОН', h.power, q.power, 4], ['ЖИЗН', h.hearts, q.hearts, 6]].forEach(([n, a, plus = 0, max], i) => { const y = 150 + i * 14; Font.draw(ctx, n, 16, y, { color: 'L' }); UI.box(ctx, 44, y, 50, 7, 'K'); UI.box(ctx, 45, y + 1, 48 * a / max, 5, 'M'); UI.box(ctx, 45 + 48 * a / max, y + 1, 48 * plus / max, 5, 'P'); Font.draw(ctx, a + plus, 98, y, { color: plus ? 'P' : 'W' }); });
    this.menu.items.forEach((b, i) => { if (!b.ghost) UI.button(ctx, b, i === this.menu.i); });
  }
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
