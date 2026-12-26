// Состояние истории, диалоги с ветками, задания
const fresh = () => ({ v: 2, map: 'home', spawn: 'bed', flags: {}, seen: {}, items: {}, mem: [], hour: 6.6, loops: 0, caught: 0, traps: [], taken: {}, ends: [], st: { hp: 0, slots: [null, null], cur: 0, bag: { tangerine: 1 }, item: 'tangerine', snow: 15, java: 24 } });
const Story = {
  key: 'winter-run-story', s: fresh(), has: false,
  load() { try { const d = JSON.parse(localStorage.getItem(this.key)); if (d && d.v === 2) { this.s = Object.assign(fresh(), d); this.has = true; } } catch { /* хранилище недоступно */ } },
  save(w) { if (w && w.story) { this.s.map = w.mapId; this.s.spawn = w.spawnName; this.s.hour = w.hour; } if (w && !w.story) return; this.has = true; try { localStorage.setItem(this.key, JSON.stringify(this.s)); } catch { /* играем без сохранения */ } },
  reset() { const ends = this.s.ends; this.s = fresh(); this.s.ends = ends; this.save(); },
  f(k) { return !!this.s.flags[k]; }, set(k, v = 1) { this.s.flags[k] = v; },
  get gears() { return ['g1', 'g2', 'g3'].filter(k => this.s.flags[k]).length; },
  // день сбросился: люди всё забыли, вещи вернулись на места
  newDay() { this.s.loops++; this.s.hour = 6.6; this.s.taken = {}; for (const k of Object.keys(this.s.flags)) if (k.startsWith('day_')) delete this.s.flags[k]; },
  goal() {
    const f = k => this.f(k);
    if (!f('met_tik')) return 'Поговорить с часовщиком у башни';
    if (!f('g1')) return 'Шестерня 1: архив за лесом, на западе';
    if (!f('g2')) return this.s.items.crowbar || f('mine_open') ? 'Шестерня 2: шахта на востоке' : 'Найти лом, чтобы открыть шахту';
    if (!f('g3')) return f('in_house') ? 'Открыть подвал соседа: доски, замок, код' : 'Шестерня 3: пробраться в дом соседа';
    if (!f('end')) return 'Вставить шестерни и подняться на башню';
    return 'Гулять по городу';
  },
  journal() {
    const f = k => this.f(k), i = this.s.items, o = []; const q = (t, done) => o.push([t, done]);
    q('Собрать три шестерни башенных часов (' + this.gears + '/3)', this.gears === 3);
    if (f('quest_cat')) q('Найти кота Шлёпу в пещере под лесом' + (f('cat_found') && !f('cat_back') ? ': вернуться к бабе Нюре' : ''), f('cat_back'));
    if (f('met_tolik')) q('Вернуть Толику термосумку, она на деревьях в лесу' + (i.bag ? ': отнести' : ''), f('bag_back'));
    if (f('g1')) q('Открыть заколоченную шахту', f('mine_open'));
    if (f('in_house') || f('met_tik')) { q('Попасть в дом соседа: ключ или чердачное окно', f('in_house')); if (f('hatch_seen')) { q('Подвал: оторвать доски ломом', f('lock_boards')); q('Подвал: найти ключ от навесного замка', f('lock_key')); q('Подвал: узнать код из четырёх цифр', f('lock_code')); } }
    if (this.s.mem.length) q('Воспоминания: ' + this.s.mem.length + '/5', this.s.mem.length === 5);
    return o;
  },
};
const MEMORIES = {
  m1: ['Фото за ковром', 'Ты, сосед и девочка в голубом лепите снеговика. На обороте: «31 декабря». Ты совсем этого не помнишь.'],
  m2: ['Рисунок в пещере', 'Дед держит за руку снежную девочку. Подпись: «Дедуля и я. Пока не пришёл январь».'],
  m3: ['Газета на крыше', '«Дед Мороз ушёл на пенсию. Кто придёт к нам в полночь?» Дата на газете: тоже 31 декабря.'],
  m4: ['Письмо на чердаке', '«Каждый год с двенадцатым ударом она тает. Дети забывают её до следующей зимы. В этот раз я не отдам».'],
  m5: ['Лог с сервера', '«Попытка запустить 1 января: ошибка. Нет подключения к январю. Повторов: 412».'],
};
class StoryWorld extends World {
  constructor() { super(Story.s.st); this.story = true; this.hour = Story.s.hour; this.load(Story.s.map, Story.s.spawn); }
  load(id, sp) { super.load(id, sp); for (const k of Object.keys(Story.s.flags)) if (k.startsWith(`br_${id}_`)) { const [x, y] = k.slice(4 + id.length).split('_').map(Number); this.map.setTile(x, y, T.AIR); } if (Story.has || id !== 'home') Story.save(this); return this; }
  tick(dt) {
    if (this.finished) return Game.go(new Ending(this.finished));
    if (this.map.noTime || this.boss) return;
    this.hour += dt / 22; if (this.hour >= 24) { this.hour = 6.6; Story.newDay(); this.ents = this.ents.filter(e => !e.enemy); Game.push(new Midnight(this)); }
  }
  hudTop(ctx) {
    UI.frame(ctx, 196, 5, 88, 15, 'N', 'K'); Font.draw(ctx, DayCycle.clock(this.hour), 202, 9, { color: 'P' }); for (let i = 0; i < 3; i++) { ctx.globalAlpha = Story.gears > i ? 1 : 0.25; Sprites.draw(ctx, 'item_gear', 246 + i * 14, 21); } ctx.globalAlpha = 1;
    if (!this.boss) Font.draw(ctx, Story.goal(), 240, 25, { align: 'center', color: 'L', shadow: 'K' });
  }
  memory(id) { if (Story.s.mem.includes(id)) return; Story.s.mem.push(id); Meta.xp(60); this.sfx('secret'); Game.push(new Dialogue((function* () { yield [null, `Воспоминание ${Story.s.mem.length} из 5. ${MEMORIES[id][0]}.`]; yield [null, MEMORIES[id][1]]; if (Story.s.mem.length === 5) yield ['hero', 'Я всё вспомнил. Её нельзя забывать. Вот в чём дело!']; })(), this)); Story.save(this); }
  item(id, name) { Story.s.items[id] = 1; Meta.xp(50); this.sfx('secret'); this.toast('Получено: ' + name, 'Подробнее в журнале (Tab)', 'item_' + id); Story.save(this); }
}

// ---- диалоги: генератор выдаёт [кто, текст] или { ask: [...] } и получает номер ответа
class Dialogue {
  constructor(gen, w, done, who) { this.gen = gen; this.w = w; this.done = done; this.t = 0; this.last = who ? [who, ''] : null; this.next(); }
  next(v) { const r = this.gen.next(v); if (r.done) { this.over = true; return; } this.cur = r.value; this.n = 0; this.menu = null; if (Array.isArray(this.cur) && this.cur[0] && this.cur[0] !== 'hero') this.last = this.cur; if (!Array.isArray(this.cur)) { const a = this.cur.ask; this.n = 1e9; this.menu = new Menu(a.map((label, i) => ({ label, x: this.last ? 158 : 90, y: 226 - a.length * 19 + i * 19, w: 300, h: 15, kind: i ? 'alt' : '', act: () => { this.pickd = i; } }))); } }
  update(dt) {
    this.t += dt; if (this.over) { Game.pop(); if (this.done) this.done(); return; }
    if (this.menu) { this.menu.update(); if (this.pickd !== undefined) { const i = this.pickd; this.pickd = undefined; this.next(i); } return; }
    const full = this.cur[1].length; if (this.n < full) { const a = Math.floor(this.n); this.n = Math.min(full, this.n + dt * 48); if (Math.floor(this.n) > a && Math.floor(this.n) % 3 === 0) Game.sfx('talk'); }
    if (Input.pressed('ok') || Input.pressed('use') || Input.click) { if (this.n < full) this.n = full; else this.next(); }
  }
  nameOf(who) { return who === 'hero' ? HEROES[Save.data.hero].name : who === 'gena' ? 'ПИНГВИН ГЕННАДИЙ' : who === 'cat' ? 'ШЛЁПА' : BOSS_NAMES[who] || (who ? NPCS[who].name : ''); }
  face(ctx, who, x, y, s, bob = 0) {
    if (who === 'hero') return heroFace(ctx, Save.data.hero, Save.data.hat, undefined, x, y + bob, s); const b = BOSS_NAMES[who], g = Sprites.get(who === 'gena' ? 'mob_penguin_1' : who === 'cat' ? heroSprite('shlepa', 'idle_1') : b ? `boss_${who}_idle_1` : npcSprite(who, 'idle_1')), k = (b ? 1 : 2) * s / 48; ctx.save(); ctx.beginPath(); ctx.rect(x, y, s, s); ctx.clip(); ctx.drawImage(g, x + s / 2 - g.width * k / 2, y + (b ? 1 : who === 'gena' ? 5 : -17) * s / 48 + bob, g.width * k, g.height * k); ctx.restore();
  }
  // выбор ответа: слева собеседник крупно и его последние слова
  choice(ctx) {
    UI.dim(ctx, 0.3); const L = this.last, n = this.menu.items.length, h = Math.max(L ? 104 : 0, n * 19 + (L && L[1] ? 34 : 14)), y = 236 - h; if (!L) { UI.panel(ctx, 80, y, 320, h + 4); this.menu.draw(ctx); return; }
    UI.panel(ctx, 14, y, 452, h + 4); UI.frame(ctx, 24, y + 10, 82, 82, 'S', 'K'); this.face(ctx, L[0], 25, y + 11, 80, Math.sin(this.t * 2.4) > 0 ? 1 : 0); Font.wrap(this.nameOf(L[0]), 124).forEach((s, i, a) => Font.draw(ctx, s, 65, y + h - 8 - (a.length - 1 - i) * 9, { align: 'center', color: 'P' })); if (L[1]) Font.wrap(L[1], 324).slice(0, 2).forEach((s, i) => Font.draw(ctx, s, 128, y + 9 + i * 10, { color: 'L' })); this.menu.draw(ctx);
  }
  draw(ctx) {
    if (this.over) return; if (this.menu) { this.choice(ctx); return; }
    const [who, text] = this.cur, y = VIEW_H - 74, hero = who === 'hero', b = BOSS_NAMES[who]; UI.panel(ctx, 14, y, 452, 66);
    let x = 28; const name = this.nameOf(who);
    if (who) {
      const px = hero ? 22 : 406; UI.frame(ctx, px, y + 8, 50, 50, hero ? 'D' : 'S', 'K'); this.face(ctx, who, px + 1, y + 9, 48, this.n < text.length ? Math.floor(this.t * 9) % 2 : 0); if (hero) x = 82;
    }
    if (name) Font.draw(ctx, name, x, y + 11, { color: hero ? 'M' : b ? 'R' : 'P' });
    Font.wrap(text, who ? 318 : 420).reduce((l, s, i) => { if (l > 0) Font.draw(ctx, s.slice(0, Math.ceil(l)), x, y + (name ? 25 : 18) + i * 10, { color: who ? 'W' : 'L' }); return l - s.length - 1; }, this.n);
    if (this.n >= text.length && Math.floor(this.t * 3) % 2) Font.draw(ctx, '>', who && !hero ? 396 : 454, y + 54, { color: 'P' });
  }
}
const BOSS_NAMES = { dushnila: 'СНЕГОВИК-ДУШНИЛА', troll: 'ТРОЛЛЬ ИЗ КОММЕНТОВ', ded: 'ДЕД ОТМОРОЗ', dino: 'T-REX ИЗ БРАУЗЕРА' };
const talk = (w, g) => Game.push(new Dialogue(g, w));

const TALK = {
  *nura(w) {
    const f = k => Story.f(k), s = Story.s;
    if (f('cat_found') && !f('cat_back')) {
      yield ['nura', 'Шлёпушка! Живой! Ох, касатик, спасибо тебе.']; yield ['cat', 'Мяу. (Перевод: я и не терялся, я искал выход.)'];
      yield ['nura', 'Держи лом, от деда остался. Шахту им открывали. И у соседа подвал заколочен, только ты туда не лезь!']; const c = yield { ask: ['Что не так с соседом?', 'Спасибо, баба Нюра'] };
      if (c === 0) { yield ['nura', 'Он раньше весь город поздравлял. С внучкой ходил, в голубом она вся. А потом... Погоди. Какая внучка? Не помню.']; yield ['nura', 'По ночам у него в подвале свет голубой. И холодом тянет, как из морозилки.']; }
      Story.set('cat_back'); w.item('crowbar', 'лом'); return;
    }
    if (f('ded_done')) { yield ['nura', 'Чую, сегодня всё-таки наступит завтра.']; return; }
    if (!f('day_nura')) { Story.set('day_nura'); yield ['nura', 'С наступающим, касатик! Оливье режу. Который раз режу, а оно всё не кончается.']; if (s.loops) yield ['hero', 'Баба Нюра, мы с вами сегодня уже говорили.'], yield ['nura', 'Да что ты! Я тебя с лета не видела.']; }
    if (!f('quest_cat')) { yield ['nura', 'Кот мой пропал, Шлёпа. Рыжий, наглый, уши с кисточками. В лес ушёл, под землю, где светится.']; const c = yield { ask: ['Найду вашего кота', 'Мне бы часы починить', 'Он сам вернётся'] }; if (c === 1) yield ['nura', 'Часы! Без лома в ту шахту не попасть. А лом у меня. А кота у меня нет. Понимаешь намёк?']; if (c === 2) yield ['nura', 'Вот и вчера ты так сказал. Или не вчера?']; Story.set('quest_cat'); yield ['nura', 'Пещера под большим холмом, спуск по лестнице. Вот, мандаринку возьми.']; s.st.bag.tangerine = (s.st.bag.tangerine || 0) + 1; w.toast('Новое задание', 'Найти кота Шлёпу', 'item_note'); }
    else yield ['nura', 'Шлёпа в пещере под лесным холмом. Там светится всё.'];
  },
  *tik(w) {
    const f = k => Story.f(k), s = Story.s;
    if (!f('met_tik')) {
      yield ['tik', 'Стой. Скажи, какое вчера было число?']; const c = yield { ask: ['Тридцатое', 'Тридцать первое. Как и сегодня'] };
      yield ['tik', c ? 'Ага! Ты тоже замечаешь! Все думают, что я чокнутый.' : 'Вот и нет. Вчера тоже было тридцать первое. И позавчера.'];
      yield ['tik', 'Часы на башне встали в 23:48. С тех пор полночь не наступает. День доходит до края и падает обратно в утро.'];
      yield ['tik', 'Кто-то вынул из механизма три шестерни. Без них двенадцатого удара не будет, и январь не придёт.'];
      yield ['hero', 'И где их искать?']; yield ['tik', 'Одну уволок в архив Душнила, это за лесом. Вторую прячет в шахте Тролль. А третья... Глянь на дом с заколоченными окнами.'];
      Story.set('met_tik'); w.toast('Главная цель', 'Собрать три шестерни', 'item_gear'); yield ['tik', 'Возьми мандариномёт, сам собрал. Кончатся дольки, ищи другое. Оружие тут само на дороге валяется, время-то сломано.']; w.add(new GunPick('mandarin', w.player.x + 20, w.player.y - 20, null, true)); return;
    }
    if (Story.gears === 3 && !f('ded_done')) { yield ['tik', 'Все три! Дверь башни открыта. Механизм внизу, а наверху...']; yield ['tik', 'Наверху он. Я видел свет. Возьми что-нибудь помощнее мандаринов.']; return; }
    const c = yield { ask: ['Где шестерни?', 'Почему все часы показывают одно время?', 'Кто живёт в том доме?', 'Пойду'] };
    if (c === 0) yield ['tik', (f('g1') ? 'Архив: есть. ' : 'Архив: на запад через лес. ') + (f('g2') ? 'Шахта: есть. ' : 'Шахта: на восток, вход заколочен, нужен лом. ') + (f('g3') ? 'Подвал: есть.' : 'Подвал соседа: три запора, и сам он не спит.')];
    if (c === 1) { yield ['tik', '23:48. Все часы в городе замерли в тот же миг. Запомни это время. Тот, кто остановил часы, думал только о нём.']; }
    if (c === 2) { yield ['tik', 'Мы звали его Мороз. Добрый был. Потом перестал здороваться, скупил весь лёд и доски.']; yield ['tik', 'Он реагирует на шум. Крадись присев, прячься в шкафы. Петарда уведёт его в другую комнату.']; }
  },
  *tolik(w) {
    const f = k => Story.f(k), i = Story.s.items;
    if (i.bag && !f('bag_back')) { yield ['tolik', 'Моя термосумка! Ты спас мой рейтинг, братан!']; const c = yield { ask: ['Что ты возил соседу?', 'С тебя чаевые'] }; if (c === 0) yield ['tolik', 'Лёд. Каждый день по двадцать кило. Говорит: «Оставь у двери, она не любит тепло». Кто «она», не сказал.']; else yield ['tolik', 'Чаевые будут натурой.']; yield ['tolik', 'Он мне ключ дал, чтоб я лёд в прихожую ставил. Забирай. Я туда больше ни ногой.']; Story.set('bag_back'); delete i.bag; w.item('key', 'ключ от дома соседа'); return; }
    if (f('bag_back')) { yield ['tolik', 'Не, я в тот дом не поеду. Даже за пять звёзд.']; return; }
    yield ['tolik', f('met_tolik') ? 'Ну что, нашёл сумку?' : 'Самокат встал, сумку вороны утащили, заказ горит. Лучший день в году.'];
    const c = yield { ask: ['Где искать сумку?', 'Куда везёшь заказ?', 'Держись'] }; if (c === 1) yield ['tolik', 'Да вон, в дом с досками. Каждый день один и тот же заказ. Странно, да? Я сам только сейчас заметил.']; Story.set('met_tolik'); if (c !== 2) yield ['tolik', 'Вороны в лесу гнездятся, высоко на деревьях. Прыгай по площадкам наверх.']; Story.save(w);
  },
  *gena(w) {
    const s = Story.s, f = k => Story.f(k); if (!s.seen.gena) { s.seen.gena = 1; yield ['gena', `Привет. Опять. Это наш разговор номер ${s.loops + 413}.`]; yield ['hero', 'Ты помнишь прошлые дни?']; yield ['gena', 'Я пингвин. У нас полгода ночь, полгода день. Нас таким не собьёшь.']; }
    for (;;) {
      const c = yield { ask: ['Показывай товар', 'Нужна подсказка (10 подарков)', 'Как дела?', 'Пока'] };
      if (c === 0) { w.openShop = true; return; }
      if (c === 3) return;
      if (c === 2) yield ['gena', pick(['Продал шапку в сорок первый раз. Одну и ту же. Бизнес мечты.', 'Видел, как дед с башни смотрит вниз. Не злой он. Уставший.', 'Однажды сервер в шахте спросил меня, есть ли интернет. Я сказал: нет. Он обиделся и вырастил динозавра.', 'Говорят, если за ковром есть стена, то за стеной может быть и память.'])];
      if (c === 1) { if (Save.data.bank < 10) { yield ['gena', 'Подсказки за спасибо закончились. Надо десять подарков.']; continue; } Save.data.bank -= 10; Save.store(); yield ['gena', !f('met_tik') ? 'Иди к башне. Дед в очках ждёт того, кто помнит вчера.' : !f('lock_code') && f('hatch_seen') ? 'Код на подвале? Посмотри на любые часы. Они все показывают одно и то же.' : !f('cat_found') && !s.items.crowbar ? 'Лом у Нюры. Нюра без кота. Кот под холмом. Логистика.' : !f('g1') ? 'Душнилу не пробить, пока вокруг него книги. Сбей книги.' : !f('g2') ? 'Тролль стоит под сосульками. Сосульки можно сбить. Дальше сам.' : !f('in_house') ? 'К соседу можно и через чердак. Ящики у забора, крыша, окно.' : !f('lock_key') ? 'Ключ от подвала он хранит в спальне, в комоде.' : s.mem.length < 5 ? 'Воспоминаний пять: ковёр, пещера, крыша панельки, чердак и динозавр. Соберёшь все, будет третий конец.' : 'Ты знаешь больше меня. Иди наверх.']; }
    }
  },
  *snega(w) {
    const f = k => Story.f(k), s = Story.s;
    if (f('g3')) { yield ['snega', s.mem.length === 5 ? 'Ты помнишь меня. Я чувствую, как теплеет, и это не больно!' : 'Он на башне. Скажи ему, что я не сержусь.']; if (s.mem.length < 5) yield ['snega', 'Снегурочки тают не от тепла. Они тают, когда их забывают. Собери воспоминания, их пять.']; return; }
    yield ['snega', 'Ты настоящий? Обычно сюда спускается только дедушка.']; yield ['hero', 'Кто тебя запер?'];
    yield ['snega', 'Никто. Он меня спасает. Каждый год с двенадцатым ударом я таю. В этот раз дедушка вынул шестерни, и двенадцатого удара не стало.'];
    const c = yield { ask: ['Так часы нельзя чинить?', 'И сколько ты уже здесь?', 'Он держит весь город в плену'] };
    if (c === 0) yield ['snega', 'Нужно. Я прожила этот день четыреста раз и ни разу не видела первое января. Мне хочется хотя бы одним глазком.'];
    if (c === 1) yield ['snega', 'Четыреста двенадцать дней. И все они тридцать первое декабря.']; if (c === 2) yield ['snega', 'Да. И себя тоже. Ему хуже всех, он-то всё помнит.'];
    yield ['snega', 'Вот третья шестерня. Он прятал её у меня, думал, я не догадаюсь. Отнеси наверх.']; Story.set('g3'); w.item('gear', 'третья шестерня');
    yield ['snega', 'И ещё. Снегурочки тают не от тепла, а когда их забывают. В городе остались пять воспоминаний обо мне. Вдруг это поможет?']; yield [null, 'Наверху хлопнула дверь. Сосед увидел открытый подвал и ушёл на башню.'];
  },
};
