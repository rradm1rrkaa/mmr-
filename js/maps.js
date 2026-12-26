// Карты истории
const room = (m, x, y, w, h, style) => { m.fill(x, y, w, h, T.AIR); m.back(x, y, w, h, style); return m; };
const pid = (m, e, id) => { e.pid = m.id0 + '_' + id; m.add(e); return e; };
const mobs = (m, list) => { for (const [k, x, y] of list) m.add(new Mob(k, x * TILE, y * TILE)); };
const note = (m, x, y, title, text, sprite = 'item_note', o = {}) => m.add(new Spot(x, y, { label: 'ПРОЧИТАТЬ', sprite, lift: 10, glow: 20, fn: w => talk(w, (function* () { yield [null, title + ': ' + text]; })()), ...o }));
const look = (m, x, y, label, lines, o = {}) => m.add(new Spot(x, y, { label, fn: w => talk(w, (function* () { for (const l of lines) yield Array.isArray(l) ? l : [null, l]; })()), ...o }));
const memorySpot = (m, x, y, id, label, o = {}) => m.add(new Spot(x, y, { label, sprite: () => Story.s.mem.includes(id) ? null : 'item_memory', lift: 6, glow: 34, glowC: 'M', when: () => !Story.s.mem.includes(id), fn: w => w.memory(id), ...o }));

const MAPS = {
  home() {
    const m = new GameMap('home', 34, 18, { skin: 'house', sky: 'none', ambient: '#8683ac', noTime: false, name: 'ДОМ', song: 'house' }); m.id0 = 'home'; m.fill(0, 0, 34, 18); room(m, 2, 7, 30, 7, 'green');
    m.put('window_day', 9, 11.4).put('carpet_wall', 14.6, 11).put('clock_wall', 20.4, 9.6).put('portrait', 23.2, 10.4).put('bed', 6, 14).put('floor_lamp', 11.2, 14).put('rug', 15, 14).put('sofa', 16.6, 14).put('tv_run', 21.4, 14).put('plant', 24, 14).put('fridge', 29.6, 14).put('chandelier', 13, 8.6).put('tree_ny', 24.9, 14, { flip: true });
    m.garland(2, 7.2, 12, 7.2, 8).garland(12, 7.2, 22, 7.2, 8).garland(22, 7.2, 32, 7.2, 8).spawn('bed', 6.4, 14).spawn('door', 3.4, 14);
    m.add(new Gate(3, 14, 'town', 'home', { label: 'НА УЛИЦУ' }));
    note(m, 29.6, 14, 'Записка на холодильнике, твоим почерком', '«Ты уже просыпался. Не верь часам. Поговори с тем, кто их чинит».', null, { lift: 0 });
    look(m, 21.4, 14, 'ТЕЛЕВИЗОР', ['По телевизору идёт забег: кто-то бежит вправо и прыгает через сугробы. Уже четыреста дней.', ['hero', 'Затягивает.']], { h: 30 });
    m.add(new Spot(26.8, 14, { label: 'ШКАФЧИК', sprite: 'wardrobe', h: 50, w: 30, glow: 30, fn: w => Game.push(new Store(w, true)) }));
    memorySpot(m, 14.6, 14, 'm1', 'ОТОГНУТЬ КОВЁР', { sprite: null, glow: 0 });
    look(m, 20.4, 14, 'ЧАСЫ НА СТЕНЕ', ['Стоят. На них 23:48. Странно: вчера, кажется, было так же.']);
    m.enter = w => { if (!Story.s.seen.intro) { Story.s.seen.intro = 1; talk(w, (function* () { yield [null, '31 декабря. 06:30. Звенит будильник.']; yield ['hero', 'Приснилось, что этот день уже был.']; yield [null, 'WASD: ходить, Space: прыжок, Shift: рывок. Мышь: прицел и огонь. E: действие, Tab: журнал.']; })()); } };
    return m;
  },
  town() {
    const m = new GameMap('town', 214, 32, { skin: 'snow', sky: 'town', horizon: 24, name: 'ТИХИЕ ЁЛКИ', sub: 'ГОРОД, ГДЕ ВСЕГДА 31 ДЕКАБРЯ', song: 'town' }); m.id0 = 'town'; const G = 24, f = k => Story.f(k);
    m.ground([[0, G - 2], [6, G - 1], [10, G], [146, G], [154, G - 1], [160, G - 2], [168, G - 1], [174, G]]);
    m.scatter(['fir_m', 'fir_l', 'fir_s', 'birch'], 1, 10, 3.2).put('ext_home', 17, G).put('ext_granny', 33, G).put('ext_panel', 78, G).put('ext_tower', 101, G).put('ext_neighbor', 137, G).put('ext_mine', 198, G);
    m.scatter(['fir_s', 'bush', 'birch'], 23, 28, 3, 0.9).scatter(['fir_m', 'fir_l', 'birch', 'fir_s'], 150, 192, 4.4, 0.95);
    m.put('mailbox', 22.4, G).put('fence', 11, G).put('sled', 12.6, G).put('lamp', 25, G).put('bench', 40.4, G).put('well', 27.6, G).put('snowman', 44, G).put('lamp', 46.5, G).put('tree_ny', 50, G).put('board', 55, G).put('bench', 58.6, G).put('lamp', 65.5, G).put('trash', 68, G).put('car', 90.3, G).put('hydrant', 94.2, G).put('lamp', 95.6, G).put('fire_barrel', 107.8, G).put('lamp_arm', 114, G).put('snow_pile', 118, G).put('crate', 124.4, G).put('crates', 126.6, G).put('trash', 145, G).put('deadtree', 121, G).put('deadtree', 148, G).put('lamp_arm', 152, G - 0).put('logs', 163, G - 2).put('sign_post', 171, G - 1).put('campfire', 178, G).put('tent', 182, G).put('lantern', 190.4, G).put('minecart', 191.6, G).put('rock', 206, G).put('birdhouse', 30, G).put('pumpkin_box', 61.6, G).put('barrel', 72.6, G);
    for (let x = 129; x < 146; x += 3) if (x < 135 || x > 139) m.put('fence_iron', x, G); for (const x of [38, 62, 86, 111]) m.put('pole', x, G);
    m.scatter(['drift', 'drift_small', 'drift', 'bush', 'rock_small'], 9, 206, 4.5, 0.8);
    m.garland(38, 17, 62, 17, 22).garland(62, 17, 86, 17, 14).garland(86, 17, 111, 17, 24); for (let x = 42; x < 64; x += 5) m.light(x, 18, 30, 'O');
    m.emit.push({ k: 'smoke', x: 19.4, y: 16, rate: 6 }, { k: 'smoke', x: 31, y: 16.6, rate: 6 }, { k: 'smoke', x: 140.4, y: 10.5, rate: 8 }, { k: 'spark', x: 107.8, y: G - 1.4, rate: 16 }, { k: 'spark', x: 178, y: G - 1, rate: 16 });
    // балконы панельки и крыша
    for (const [x, y, w] of [[71, 21, 3], [76, 18, 3], [71, 16, 3], [77, 13, 3]]) m.plat(x, y, w); m.plat(70, 11, 16); m.put('monitor', 82, 11).put('snow_pile', 74, 11);
    // путь на крышу соседа: ящики, навес, крыша, окно
    m.plat(123, 21, 3).plat(126, 19, 3).plat(129, 16.75 | 0, 15).plat(133, 13, 9);
    m.spawn('home', 17, G).spawn('forest', 3, G - 2).spawn('nura', 33, G).spawn('tower', 101, G).spawn('yard', 124, G).spawn('door_n', 137, G).spawn('attic', 136, 13).spawn('mine', 195, G).spawn('kiosk', 62, G);
    m.spawn('gym', 75.6, G); m.add(new Gate(75.6, G, 'gym', 'in', { label: 'СПОРТЗАЛ', sprite: 'door_metal', glow: 40, glowC: 'R', glowY: 50 })); m.add(new Spot(75.6, G - 3, { label: '', when: () => false, sprite: 'gym_sign', overlay(c) { Font.draw(c, 'СПОРТЗАЛ', this.x + 9, this.y - 11, { align: 'center', color: 'P' }); } })); m.add(new Spot(81.4, G, { label: 'ХВАТАЙКА', sprite: 'claw_machine', w: 40, h: 60, glow: 56, glowC: 'O', glowY: 40, fn: w => Game.push(new Claw(w)) })); m.add(new Exit(-1, G - 8, 2, 8, 'forest', 'town')); m.add(new Gate(17, G, 'home', 'door', { label: 'ДОМОЙ' }));
    const kiosk = w => Game.push(new Dialogue(TALK.gena(w), w, () => { if (w.openShop) { w.openShop = false; Game.push(new Store(w)); } }, 'gena'));
    m.add(new Spot(63, G, { label: 'ЛАРЁК ГЕННАДИЯ', sprite: 'kiosk', w: 64, h: 46, hintH: 64, glow: 80, glowY: 30, fn: kiosk }));
    m.add(new Npc('nura', 36, G, w => TALK.nura(w), { mark: () => !f('quest_cat') || (f('cat_found') && !f('cat_back')) }));
    m.add(new Npc('tik', 104.6, G, w => TALK.tik(w), { mark: () => !f('met_tik') || (Story.gears === 3 && !f('ded_done')) }));
    m.add(new Npc('tolik', 114.6, G, w => TALK.tolik(w), { mark: () => !f('met_tolik') || !!Story.s.items.bag }));
    if (f('cat_back')) m.add(new Spot(34.6, G, { label: 'ПОГЛАДИТЬ', sprite: heroSprite('shlepa', 'idle_1'), lift: -2, fn: w => { w.text('МУР', w.player.x, w.player.y - 40, 'P'); w.sfx('heal'); w.player.heal(5, w); } }));
    m.add(new Gate(101, G, 'tower', 'base', { sprite: 'door_tower', label: 'БАШНЯ', h: 56, lock: () => Story.gears < 3 ? `НУЖНЫ ШЕСТЕРНИ: ${Story.gears}/3` : null }));
    m.add(new Gate(137, G, 'house', 'front', { label: 'ДОМ СОСЕДА', lock: () => Story.s.items.key || f('in_house_key') ? null : 'ЗАПЕРТО. НУЖЕН КЛЮЧ' }));
    m.add(new Gate(136, 13, 'house', 'attic', { label: 'ВЛЕЗТЬ В ОКНО', sprite: null, h: 30 }));
    m.add(new Gate(198, G, 'mine', 'entry', { label: 'ШАХТА', sprite: null, w: 44, lock: w => { if (f('mine_open')) return null; if (!Story.s.items.crowbar) return 'ЗАКОЛОЧЕНО. НУЖЕН ЛОМ'; Story.set('mine_open'); w.sfx('land'); w.puff(198 * 16, G * 16 - 20, 20, 'O'); return 'ДОСКИ СОРВАНЫ!'; } }));
    m.add(new Spot(198, G, { label: '', when: () => false, paint: c => { if (!f('mine_open')) { const x = 198 * 16, y = G * 16; for (const [a, b, d] of [[-22, -40, 10], [-24, -26, -8], [-22, -10, 6]]) for (let i = 0; i < 46; i++) UI.box(c, x + a + i, y + b + d * i / 46, 1, 5, i % 23 === 2 ? 'G' : 'O'); } } }));
    look(m, 55, G, 'ДОСКА ОБЪЯВЛЕНИЙ', ['«Пропал кот. Рыжий. Отзывается на Шлёпа и на колбасу».', '«Скупаю лёд. Много. Дом с досками на окнах».', '«Встреча Нового года переносится на завтра». И так много-много раз, листы наклеены друг на друга.']);
    look(m, 27.6, G, 'КОЛОДЕЦ', ['Ты кричишь: «Эй!» Через секунду из колодца отвечают: «Эй». Через две: «Не лезь к соседу».']);
    look(m, 50, G, 'ЁЛКА', ['Под ёлкой пусто. Кто-то собрал все подарки и аккуратно подмёл.']); look(m, 90.3, G, 'МАШИНА', ['Старенькая «копейка». В магнитоле застрял Macan. Играет одно слово: «Брат».']);
    memorySpot(m, 80.5, 11, 'm3', 'ПОДНЯТЬ ГАЗЕТУ'); m.add(new Chest(84, 11, 'town_roof')); m.add(new Chest(186, G, 'town_camp'));
    pid(m, new GunPick('skate', 46 * 16, (G - 0.2) * 16), 'g1'); pid(m, new ItemPick('tangerine', 70 * 16, G * 16), 'i1'); pid(m, new ItemPick('petard', 121.6 * 16, G * 16), 'i2'); pid(m, new ItemPick('petard', 127 * 16, 19 * 16), 'i3'); pid(m, new ItemPick('cocoa', 164 * 16, (G - 2) * 16), 'i4');
    mobs(m, [['crow', 84, 9], ['slime', 160, G - 3], ['penguin', 166, G - 3], ['gunman', 175, G - 1]]);
    m.enter = w => { const n = clamp(DayCycle.at(w.hour).stars, 0, 1); if (n > 0.5) mobs({ add: e => w.add(e) }, [['slime', 60, G - 2], ['courier', 88, G - 2], ['penguin', 118, G - 2]]); };
    return m;
  },
  forest() {
    const m = new GameMap('forest', 236, 48, { skin: 'snow', sky: 'forest', horizon: 31, name: 'ЕЛОВЫЙ ЛЕС', sub: 'ПОД ХОЛМОМ ЧТО-ТО СВЕТИТСЯ', song: 'forest' }); m.id0 = 'forest'; const f = k => Story.f(k);
    // лес лежит к западу от города: вход справа, архив в левом конце
    m.ground([[0, 27], [14, 30], [24, 32], [38, 31], [44, 28], [54, 26], [64, 28], [70, 31], [80, 33], [96, 33], [104, 30], [112, 27], [120, 24], [134, 24], [140, 28], [146, 31], [158, 32], [170, 30], [178, 27], [188, 27], [196, 30], [206, 32], [222, 31]]);
    m.fill(84, 33, 7, 3, T.AIR).fill(84, 35, 7, 1, T.SPIKE); m.fill(200, 32, 5, 2, T.AIR).fill(200, 33, 5, 1, T.SPIKE); m.plat(86, 31, 3);
    // пещера под холмом
    room(m, 108, 35, 40, 8, 'cave'); m.fill(108, 41, 9, 2).fill(130, 40, 7, 3).fill(140, 41, 8, 2); m.fill(149, 29, 3, 14, T.AIR).back(149, 32, 3, 11, 'cave'); m.ladder(150, 31, 12).plat(149, 31, 1).plat(151, 31, 1); m.fill(148, 38, 1, 5, T.AIR).back(148, 38, 1, 5, 'cave');
    m.fill(107, 37, 1, 4, T.FAKE); room(m, 97, 37, 10, 4, 'cave');
    m.plat(120, 38, 4).plat(126, 36, 3);
    m.scatter(['fir_l', 'fir_m', 'birch', 'fir_m', 'fir_l'], 1, 235, 3.6, 0.92).scatter(['fir_s', 'bush', 'stump', 'rock', 'deadtree', 'drift'], 3, 232, 4.2, 0.85).scatter(['drift_small', 'rock_small', 'drift'], 2, 232, 3.4, 0.7);
    for (const [x, y] of [[110, 41], [118, 43], [123, 43], [128, 43], [133, 40], [138, 43], [144, 41], [99, 41]]) m.put(['crystal', 'crystal_big', 'mushroom'][(x * 7) % 3], x, y); m.put('campfire', 114, 41).put('skeleton', 126, 43).put('lantern', 146, 41).put('tent', 230, 31).put('campfire', 226, 31).put('sign_post', 233, 31).put('stump_axe', 172, 30).put('logs', 182, 27).put('lamp_arm', 10, 27).put('lamp_arm', 4, 27).put('grave', 60, 26).put('grave', 57.6, 26).put('grave', 62.6, 26).put('birdhouse', 128, 24).put('bench', 124, 24).put('lamp', 131, 24);
    m.emit.push({ k: 'glow', x: 128, y: 39, rate: 9 }, { k: 'glow', x: 112, y: 38, rate: 6 }, { k: 'spark', x: 226, y: 30, rate: 14 }, { k: 'spark', x: 114, y: 40, rate: 14 });
    // верхний путь по деревьям
    for (const [x, y, w] of [[174, 24, 3], [169, 21, 4], [162, 18, 4], [155, 16, 4], [147, 17, 4], [140, 19, 4], [164, 25, 3], [66, 25, 3], [72, 23, 4], [79, 25, 3], [30, 28, 3], [34, 25, 4]]) m.plat(x, y, w); m.garland(157, 15, 163, 17, 8).garland(149, 16, 156, 15, 8);
    m.spawn('town', 232, 31).spawn('archive', 9, 27).spawn('cave', 150, 31);
    m.add(new Exit(235, 22, 2, 10, 'town', 'forest')); m.add(new Gate(7, 27, 'archive', 'in', { sprite: 'dungeon_door', label: 'АРХИВ', h: 60, glow: 40 }));
    m.add(new Chest(13, 30, 'archive_chest')); m.add(new Chest(128, 24, 'hill_chest')); m.add(new Chest(142, 41, 'cave_chest', ['garland', 'cocoa', 'energy']));
    m.add(new Spot(156.6, 16, { label: 'ВЗЯТЬ ТЕРМОСУМКУ', sprite: 'item_bag', glow: 30, lift: 3, when: () => !Story.s.items.bag && !f('bag_back'), paint: null, fn: w => { Story.set('met_tolik'); w.item('bag', 'термосумка Толика'); } }));
    m.ents[m.ents.length - 1].sprite = () => Story.s.items.bag || f('bag_back') ? null : 'item_bag';
    m.add(new Spot(112, 41, { label: 'КОТ!', sprite: () => f('cat_found') ? null : heroSprite('shlepa', 'idle_1'), lift: -2, when: () => !f('cat_found'), fn: w => talk(w, (function* () { yield ['cat', 'Мяу. (Перевод: долго ты.)']; const c = yield { ask: ['Пойдём домой, тебя Нюра ищет', 'Что ты тут делаешь?'] }; if (c) yield ['cat', 'Мяу. (Перевод: копаю. За стеной слева пахнет памятью. Стена ненастоящая.)']; yield ['cat', 'Мяу. (Перевод: ладно, иду. Но сам, без рук.)']; Story.set('quest_cat'); Story.set('cat_found'); w.toast('Кот найден', 'Вернись к бабе Нюре', 'item_note'); Story.save(w); })()) }));
    memorySpot(m, 101, 41, 'm2', 'ПОСМОТРЕТЬ РИСУНОК'); look(m, 60, 26, 'МОГИЛКИ', ['«Здесь покоится Windows XP. 2001–2014».', '«Здесь покоится мой сон. 31 декабря».', 'Третья пустая. На ней свежая надпись: «ЛЕТО».']);
    look(m, 172, 30, 'ТОПОР В ПНЕ', ['Ты тянешь топор. Он не поддаётся. Наверное, нужен настоящий король дровосеков.']);
    pid(m, new GunPick('mandarin', 212 * 16, 32 * 16), 'g1'); pid(m, new GunPick('blower', 184 * 16, 27 * 16), 'g2'); pid(m, new GunPick('icicle', 74 * 16, 23 * 16), 'g3'); pid(m, new GunPick('sparkler', 128 * 16, 43 * 16), 'g4');
    [['tangerine', 170.6, 21], ['plaid', 142, 19], ['tangerine', 123, 24], ['cocoa', 80, 25], ['pelmeni', 36, 25], ['ice', 99, 41], ['petard', 104, 41], ['energy', 50, 28], ['tangerine', 26, 32]].forEach(([k, x, y], i) => pid(m, new ItemPick(k, x * 16, y * 16), 'i' + i));
    mobs(m, [['slime', 218, 31], ['slime', 209, 31], ['penguin', 192, 27], ['crow', 176, 18], ['gunman', 180, 27], ['courier', 163, 31], ['crow', 150, 13], ['slime', 144, 28], ['gunman', 122, 24], ['penguin', 131, 24], ['bat', 122, 37], ['bat', 134, 37], ['beetle', 126, 43], ['beetle', 119, 43], ['slime', 108, 27], ['courier', 98, 31], ['crow', 88, 22], ['gunman', 73, 23], ['mine', 67, 23], ['slime', 58, 26], ['penguin', 48, 28], ['gunman', 40, 30], ['mine', 31.5, 25], ['courier', 28, 31], ['slime', 20, 30], ['crow', 34, 18]]);
    return m;
  },
  archive(w) {
    const m = new GameMap('archive', 34, 17, { skin: 'tower', sky: 'none', ambient: '#8c86b0', name: 'АРХИВ', sub: 'ТИХО! ИДЁТ ЛЕКЦИЯ', song: 'boss', noTime: true }); m.id0 = 'arch'; m.fill(0, 0, 34, 17); room(m, 2, 2, 30, 13, 'planks');
    for (let x = 4; x < 31; x += 3) { m.put('shelf', x, 15); if (x % 2 === 0) m.put('shelf', x, 7.4); } m.put('clock_floor', 17, 15).put('chandelier', 10, 3.6).put('chandelier', 24, 3.6).put('candle', 13.4, 15).put('candle', 27.4, 15).put('sconce', 2.8, 11).put('sconce', 31.2, 11); m.emit.push({ k: 'dust', x: 17, y: 8, rate: 8 });
    m.plat(6, 12, 4).plat(24, 12, 4).plat(14, 9, 6); m.spawn('in', 4, 15); bossRoom(m, 'dushnila', 'g1', 'forest', 'archive'); return m;
  },
  mine() {
    const m = new GameMap('mine', 118, 70, { skin: 'cave', sky: 'cave', ambient: '#6a70a6', name: 'ШАХТА «КОММЕНТАРИИ»', sub: 'НЕ КОРМИТЕ ТРОЛЛЯ', song: 'mine', noTime: false }); m.id0 = 'mine'; m.fill(0, 0, 118, 70);
    const cave = (x, y, w, h) => m.fill(x, y, w, h, T.AIR);
    cave(3, 6, 28, 7); cave(27, 13, 4, 10); cave(24, 22, 58, 7); cave(78, 27, 6, 20); cave(28, 38, 54, 10); cave(6, 41, 17, 7); m.fill(23, 43, 5, 5, T.BREAK); cave(60, 48, 3, 9); cave(54, 54, 50, 7);
    m.ladder(29, 13, 16); m.fill(28, 13, 1, 1, T.ONEWAY).fill(27, 13, 1, 1, T.ONEWAY).fill(30, 13, 1, 1, T.ONEWAY); cave(50, 29, 6, 3); m.fill(50, 31, 6, 1, T.SPIKE); m.plat(40, 26, 5).plat(51, 26, 4).plat(62, 25, 6);
    for (let i = 0; i < 6; i++) m.plat(i % 2 ? 78 : 81, 30 + i * 3, 3); m.fill(78, 47, 6, 1); m.plat(66, 44, 5).plat(56, 42, 5).plat(45, 41, 6).plat(35, 43, 4).plat(70, 41, 4); m.fill(40, 46, 6, 2).fill(30, 47, 3, 1); m.ladder(61, 48, 13); m.plat(60, 48, 1).plat(62, 48, 1); m.fill(74, 59, 5, 2).plat(82, 57, 4);
    for (const [x, y] of [[7, 13], [15, 13], [23, 13], [34, 29], [44, 29], [60, 29], [72, 29], [34, 48], [52, 48], [70, 48], [66, 61], [80, 61], [92, 61]]) m.put('support', x, y); for (const [x, y] of [[10, 13], [20, 13], [38, 29], [58, 29], [68, 29], [50, 48], [64, 48], [88, 61], [100, 61]]) m.put('lantern', x, y);
    for (const x of [6, 9, 12, 15, 18, 21, 24]) m.put('rails', x, 13); for (let x = 57; x < 78; x += 3) m.put('rails', x, 29); m.put('minecart', 13, 13).put('minecart', 66, 29).put('skeleton', 48, 29).put('barrel', 25.6, 13).put('crates', 46.5, 29).put('campfire', 71, 61).put('logs', 36, 29);
    for (const [n, x, y] of [['crystal_big', 32, 29], ['crystal', 42, 29], ['mushroom', 59.4, 29], ['crystal_big', 76, 29], ['mushroom', 30, 47], ['crystal_big', 37.4, 48], ['crystal', 48.6, 48], ['crystal_big', 56.6, 48], ['mushroom', 68, 48], ['crystal_big', 74.4, 48], ['crystal', 58, 61], ['crystal_big', 84, 61], ['mushroom', 90, 61]]) m.put(n, x, y); for (const x of [8, 11, 14]) m.put('server', x, 48); m.put('monitor', 17, 48);
    for (const [x, y] of [[36, 23], [64, 23], [46, 39], [74, 39], [66, 55]]) m.emit.push({ k: 'drip', x, y, rate: 1.5 }); m.emit.push({ k: 'glow', x: 55, y: 44, rate: 9 }, { k: 'spark', x: 71, y: 60, rate: 14 });
    m.spawn('entry', 6, 13).spawn('boss', 98, 61).spawn('dino', 9, 48); m.add(new Gate(4.4, 13, 'town', 'mine', { label: 'НАРУЖУ' })); m.add(new Gate(101, 61, 'comments', 'in', { sprite: 'dungeon_door', label: 'К ТРОЛЛЮ', h: 60, glow: 40, glowC: 'T' })); m.add(new Gate(20.4, 48, 'offline', 'in', { sprite: 'door_metal', label: 'НЕТ ИНТЕРНЕТА?', glow: 34, glowC: 'M' }));
    note(m, 24.4, 13, 'Табличка', '«Первый!» Ниже: «Второй». Ниже: «Кто читает в 2413-й раз, ставь плюс».', 'sign_post', { lift: 0 }); note(m, 30.4, 29, 'Каска с запиской', '«Стену слева внизу взорвали бы, да нечем. За ней гудит сервер. Говорит сам с собой».', 'item_note');
    m.add(new Chest(92, 61, 'mine_boss')); m.add(new Chest(64.6, 25, 'mine_ledge')); pid(m, new GunPick('salut', 47.6 * 16, 41 * 16), 'g1'); pid(m, new GunPick('garland', 16 * 16, 13 * 16), 'g2'); pid(m, new GunPick('icicle', 72 * 16, 41 * 16), 'g3'); pid(m, new GunPick('sparkler', 76.4 * 16, 59 * 16), 'g4');
    for (const [x, y] of [[8, 13], [26, 13], [37, 29], [62, 29], [33, 48], [66, 48], [60, 61], [94, 61]]) m.add(new SnowPile(x, y, 'drift_small'));
    [['tangerine', 42, 26], ['cocoa', 53, 26], ['petard', 36.6, 43], ['petard', 32, 47], ['tangerine', 58, 42], ['plaid', 83, 57], ['energy', 68, 44], ['tangerine', 87, 61], ['pelmeni', 95, 61]].forEach(([k, x, y], i) => pid(m, new ItemPick(k, x * 16, y * 16), 'i' + i));
    mobs(m, [['bat', 18, 9], ['beetle', 21, 13], ['bat', 40, 24], ['beetle', 38, 29], ['gunman', 63, 25], ['beetle', 70, 29], ['bat', 58, 24], ['bat', 80, 36], ['mine', 66, 24], ['slime', 72, 47], ['beetle', 54, 47], ['bat', 48, 40], ['gunman', 58, 42], ['bat', 36, 40], ['beetle', 35, 47], ['gunman', 78, 59], ['courier', 88, 60], ['bat', 82, 56], ['mine', 90, 56], ['beetle', 70, 60]]); return m;
  },
  comments() {
    const m = new GameMap('comments', 36, 17, { skin: 'cave', sky: 'cave', ambient: '#747ab0', name: 'ЛОГОВО', sub: 'ПЕРВЫЙ!', song: 'boss', noTime: true }); m.id0 = 'com'; m.fill(0, 0, 36, 17); room(m, 2, 2, 32, 13, 'cave');
    for (const x of [4, 6, 30, 32]) m.put('server', x, 15); m.put('monitor', 9, 15).put('monitor', 27, 15).put('crystal_big', 13, 15).put('crystal_big', 23, 15).put('crystal', 18, 15).put('mushroom', 16, 15).put('support', 11, 15).put('support', 25, 15); m.plat(6, 12, 4).plat(26, 12, 4).plat(15, 10, 6); m.light(18, 5, 90, 'T'); m.spawn('in', 4.5, 15); bossRoom(m, 'troll', 'g2', 'mine', 'boss'); return m;
  },
  offline() {
    const m = new GameMap('offline', 36, 17, { skin: 'tower', sky: 'none', ambient: '#8f93b4', name: 'НЕТ ПОДКЛЮЧЕНИЯ', sub: 'НАЖМИТЕ ПРОБЕЛ', song: 'boss', noTime: true }); m.id0 = 'off'; m.fill(0, 0, 36, 17); room(m, 1, 2, 34, 13, 'lab');
    for (const x of [3, 5, 31, 33]) m.put('server', x, 15); m.plat(5, 11, 4).plat(27, 11, 4).plat(15, 9, 6); m.spawn('in', 4, 15); bossRoom(m, 'dino', 'dino', 'mine', 'dino'); return m;
  },
  house() {
    const m = new GameMap('house', 54, 36, { skin: 'house', sky: 'none', ambient: '#716ea2', name: 'ДОМ СОСЕДА', sub: 'ТИХО. ОН ДОМА', song: 'house' }); m.id0 = 'house'; const f = k => Story.f(k); m.fill(0, 0, 54, 36);
    m.floors = [9, 18, 27]; m.stairs = [{ f: 0, x: 33 }, { f: 1, x: 11 }, { f: 1, x: 45 }]; room(m, 14, 3, 26, 6, 'planks'); room(m, 4, 12, 46, 6, 'red'); room(m, 4, 21, 46, 6, 'green'); m.backs.push({ x: 20, y: 21, w: 14, h: 6, style: 'tile' }, { x: 20, y: 12, w: 14, h: 6, style: 'blue' });
    for (const [x, y] of [[19, 21], [34, 21], [19, 12], [34, 12]]) m.fill(x, y, 1, 3);
    m.ladder(33, 9, 9).ladder(11, 18, 9).ladder(45, 18, 9);
    // первый этаж
    m.put('clock_floor', 8.6, 27).put('sconce', 14, 25).put('painting', 16.6, 24.6).put('rug', 14, 27).put('stove', 21.6, 27).put('table', 25.6, 27).put('fridge', 29.4, 27).put('chandelier', 26, 22.6).put('calendar', 31.8, 24.6).put('window_board', 23.4, 24.8).put('sofa', 38.6, 27).put('tv', 42.8, 27).put('fireplace', 48, 27).put('floor_lamp', 35.8, 27).put('portrait', 40.4, 24.4).put('window_board', 13, 24.8);
    // второй
    m.put('bed', 7, 18).put('floor_lamp', 9.8, 18).put('clock_wall', 13.4, 14.8).put('window_board', 7.4, 15.8).put('bed', 23, 18, { flip: true }).put('drawing', 26, 15.6).put('drawing', 27.4, 15.9).put('drawing', 30.4, 15.4).put('snowman', 30.4, 18).put('window_lit', 28.6, 16).put('tree_ny', 32.2, 18).put('shelf', 36.6, 18).put('shelf', 39.2, 18).put('table', 42.6, 18).put('candle', 42, 16.6).put('portrait', 41.8, 15.4).put('clock_floor', 48.4, 18).put('sconce', 16, 16).put('sconce', 47, 16);
    // чердак
    m.put('crates', 20.4, 9).put('barrel', 23, 9).put('piano', 27.6, 9).put('lantern', 24.4, 9).put('sled', 36.4, 9).put('window_lit', 16, 7.4).put('carpet_wall', 30.8, 6.8).put('crate', 38.4, 9); m.emit.push({ k: 'dust', x: 26, y: 6, rate: 7 }, { k: 'spark', x: 48, y: 26, rate: 10 }); m.garland(14, 3.2, 40, 3.2, 14);
    m.spawn('front', 6, 27).spawn('attic', 16, 9).spawn('hatch', 40.6, 27);
    m.route = [{ x: 42, f: 2, t: 5, d: 1, s: 'Опять одно и то же показывают...' }, { x: 26, f: 2, t: 4, s: 'Двадцать кило льда. На сегодня хватит.' }, { x: 8, f: 1, t: 5, s: 'Ещё немного, внученька. Ещё один день.' }, { x: 42, f: 1, t: 4, s: '23:48. Всё под контролем.' }, { x: 40, f: 2, t: 4, s: 'Замки целы. Хорошо.' }, { x: 14, f: 2, t: 3 }];
    const home = !f('g3'); if (home) m.add(new Neighbor(42, 2, m));
    m.add(new Gate(6, 27, 'town', 'door_n', { label: 'ВЫЙТИ' })); m.add(new Gate(16, 9, 'town', 'attic', { label: 'ВЫЛЕЗТИ НА КРЫШУ', sprite: null, h: 30 })); for (const [x, y] of [[17, 27], [32, 27], [16.6, 18], [38, 9]]) m.add(new Hide(x, y));
    m.add(new Spot(13.4, 18, { label: 'ОБЫСКАТЬ КОМОД', sprite: 'drawer', when: () => !Story.s.items.padkey && !f('lock_key'), fn: w => w.item('padkey', 'ключ от подвала') })); m.ents[m.ents.length - 1].id = 'padkey';
    look(m, 29.4, 27, 'ЗАПИСКА НА ХОЛОДИЛЬНИКЕ', ['«Код НЕ записывать! Если забуду, посмотрю на время, когда всё остановилось».']); look(m, 26.6, 18, 'РИСУНКИ', ['«Мне 12 лет». «Мне 12 лет». «Мне 12 лет». Сотни одинаковых рисунков, на всех дедушка и снежная девочка.']); look(m, 42.6, 18, 'ЖУРНАЛ СОСЕДА', ['«День 411. Кто-то снова ходит по дому. Каждый раз я выставляю его за дверь, и каждый раз он возвращается».', '«Он не помнит. Но идёт всё дальше. Будто что-то в нём помнит».']); look(m, 27.6, 9, 'ПИАНИНО', ['Ты нажимаешь клавишу. Звучит «Джингл белс» на одну ноту.', 'Внизу скрипнул стул.'], { h: 34 });
    look(m, 31.8, 27, 'КАЛЕНДАРЬ', ['31 декабря обведено красным. Январь вырван.']); memorySpot(m, 37, 9, 'm4', 'ПРОЧИТАТЬ ПИСЬМО'); pid(m, new GunPick('mic', 22 * 16, 9 * 16), 'g1'); pid(m, new ItemPick('petard', 25.6 * 16, 9 * 16), 'i1'); pid(m, new ItemPick('petard', 31 * 16, 18 * 16), 'i2'); pid(m, new ItemPick('ice', 47 * 16, 18 * 16), 'i3'); pid(m, new ItemPick('tangerine', 25 * 16, 27 * 16), 'i4');
    m.add(new Spot(40.4, 27, { label: () => f('lock_code') ? 'СПУСТИТЬСЯ В ПОДВАЛ' : !f('lock_boards') ? 'ПОДВАЛ: ДОСКИ' : !f('lock_key') ? 'ПОДВАЛ: НАВЕСНОЙ ЗАМОК' : 'ПОДВАЛ: КОДОВЫЙ ЗАМОК', w: 36, h: 20, glow: 30, glowC: 'T', glowY: 2,
      paint: (c, e) => { Sprites.draw(c, 'hatch', e.x, e.y + 6); if (!f('lock_boards')) Sprites.draw(c, 'hatch_boards', e.x, e.y + 5); if (!f('lock_key')) { UI.box(c, e.x - 4, e.y - 2, 8, 6, 'Y'); UI.box(c, e.x - 1, e.y, 2, 2, 'K'); } if (!f('lock_code')) UI.box(c, e.x + 9, e.y - 3, 7, 5, Math.floor(e.t * 2) % 2 ? 'R' : 'V'); },
      fn: w => { Story.set('hatch_seen'); if (f('lock_code')) { w.sfx('creak'); return w.travel('basement', 'in'); }
        if (!f('lock_boards')) { if (!Story.s.items.crowbar) { w.sfx('locked'); return w.text('НУЖЕН ЛОМ', w.player.x, w.player.y - 38, 'R'); } Story.set('lock_boards'); w.sfx('land'); w.puff(40.4 * 16, 27 * 16 - 6, 20, 'O'); w.noise(40.4 * 16, 27 * 16, 260); w.text('ДОСКИ СОРВАНЫ. ГРОМКО!', w.player.x, w.player.y - 38, 'P'); return Story.save(w); }
        if (!f('lock_key')) { if (!Story.s.items.padkey) { w.sfx('locked'); return w.text('НУЖЕН КЛЮЧ ОТ ЗАМКА', w.player.x, w.player.y - 38, 'R'); } Story.set('lock_key'); w.sfx('click'); w.text('ЗАМОК ОТКРЫТ', w.player.x, w.player.y - 38, 'P'); return Story.save(w); }
        Game.push(new Keypad(w, '2348', () => { Story.set('lock_code'); w.toast('Подвал открыт', 'Снизу тянет холодом', 'item_key'); Story.save(w); })); } }));
    for (const [x, y] of home ? Story.s.traps : []) m.add(new Trap(x, y));
    m.enter = w => { if (!f('in_house')) { Story.set('in_house'); talk(w, (function* () { yield ['hero', 'Тихо. Он реагирует на шум и на свет.']; yield [null, 'Крадись, удерживая S. В шкафу (E) тебя не найдут, если он не видел, как ты прятался. Петарда отвлекает.']; })()); } if (Story.s.items.key) Story.set('in_house_key'); };
    return m;
  },
  basement() {
    const m = new GameMap('basement', 48, 18, { skin: 'tower', sky: 'none', ambient: '#6c84b0', name: 'ПОДВАЛ', sub: 'ЗДЕСЬ ВСЕГДА ЗИМА', song: 'snow', noTime: true }); m.id0 = 'bas'; m.fill(0, 0, 48, 18); room(m, 2, 6, 44, 9, 'lab');
    for (const x of [6, 13, 20, 27, 34, 41]) m.put('pipes', x, 7.4); m.put('boiler', 10, 15).put('server', 13.4, 15).put('server', 15, 15).put('monitor', 17.6, 15).put('crates', 21, 15).put('drawing', 23.4, 12).put('drawing', 25, 12.4).put('drawing', 26.4, 11.8).put('tree_ny', 30, 15).put('freezer', 35.4, 15).put('freezer', 39, 15).put('crystal_big', 43, 15).put('crystal', 32.6, 15).put('table_feast', 25.6, 15); m.light(35, 11, 120, 'T').light(24, 9, 80, 'S'); m.emit.push({ k: 'glow', x: 36, y: 11, rate: 14 }, { k: 'smoke', x: 10, y: 11, rate: 3 }); m.garland(22, 6.4, 46, 6.4, 12);
    m.spawn('in', 5, 15); m.add(new Gate(4.4, 15, 'house', 'hatch', { label: 'НАВЕРХ' })); m.add(new Npc('snega', 32, 15, w => TALK.snega(w), { mark: () => !Story.f('g3'), glow: 60, glowC: 'C' })); look(m, 17.6, 15, 'МОНИТОР', ['«Температура: −18. Время: 23:48. Состояние: стабильное. Состояние дедушки: нестабильное».']); look(m, 25.6, 15, 'НАКРЫТЫЙ СТОЛ', ['Стол на двоих. Оливье свежее. Его готовят каждый день.']); return m;
  },
  tower() {
    const H = 92, m = new GameMap('tower', 34, H, { skin: 'tower', sky: 'gears', ambient: '#7c7aac', name: 'ЧАСОВАЯ БАШНЯ', sub: 'НАВЕРХ', song: 'tower', noTime: true }); m.id0 = 'tow'; m.fill(0, 0, 34, H); m.fill(3, 4, 28, H - 8, T.AIR);
    const F = H - 4; let y = F - 3, i = 0; const xs = [5, 11, 17, 23, 19, 12]; m.put('gear_big', 17, F).put('gear_big', 9, F - 14).put('gear_big', 25, F - 30).put('gear_big', 10, F - 48).put('gear_big', 23, F - 64);
    while (y > 13) { const x = xs[i % xs.length]; if (i % 6 === 4) m.add(new Mover(x + 2, y, -4, 0, 4, i)); else if (i % 9 === 7) { m.fill(x, y, 5, 1); m.fill(x + 1, y - 1, 2, 1, T.SPIKE); } else m.plat(x, y, 4 + (i % 3)); if (i % 4 === 1) m.put('lantern', x + 1.5, y); if (i % 7 === 3) { m.fill(i % 2 ? 3 : 26, y + 1, 5, 1); m.put('barrel', i % 2 ? 4.5 : 28, y + 1); m.put('sconce', i % 2 ? 3.6 : 30.4, y - 1); } y -= 3; i++; }
    m.fill(3, 11, 12, 1).fill(19, 11, 12, 1).plat(15, 11, 4); m.add(new SnowPile(9, F)); m.add(new SnowPile(24, 11)); m.put('clock_floor', 7, 11).put('lantern', 21, 11).put('lantern', 27, 11).put('crate', 10, 11);
    m.spawn('base', 6, F).spawn('top', 22, 11); m.add(new Gate(5, F, 'town', 'tower', { label: 'НА УЛИЦУ' })); m.add(new Gate(28.6, 11, 'clock', 'in', { sprite: 'door_tower', label: 'К ЧАСАМ', h: 56, glow: 44 })); m.add(new Chest(8.6, 11, 'tower_top', ['salut', 'cocoa', 'cocoa', 'pelmeni'])); m.add(new Chest(25, F, 'tower_base'));
    note(m, 12, F, 'Табличка мастера', '«Механизм работает, пока о нём помнят».', 'sign_post', { lift: 0 }); [['tangerine', 14, 0], ['cocoa', 22, 0], ['plaid', 7, 0]].forEach(([k, x], n) => { const yy = 11; pid(m, new ItemPick(k, (n === 0 ? 4 : n === 1 ? 23 : 12) * 16, yy * 16), 'i' + n); });
    const ys = []; for (let q = F - 9; q > 18; q -= 9) ys.push(q); ys.forEach((q, n) => m.add(new Mob(['bat', 'mine', 'bat', 'crow'][n % 4], (8 + (n * 7) % 18) * 16, q * 16))); mobs(m, [['gunman', 28, F - 24], ['gunman', 5, F - 45]]); return m;
  },
  clock() {
    const m = new GameMap('clock', 36, 17, { skin: 'tower', sky: 'town', ambient: null, name: 'ЗА ДВЕНАДЦАТЬ МИНУТ', sub: 'ДО ПОЛУНОЧИ', song: 'boss', noTime: true }); m.id0 = 'clk'; m.fill(0, 15, 36, 2).fill(0, 0, 2, 17).fill(34, 0, 2, 17); m.put('gear_big', 6, 15).put('gear_big', 30, 15).put('lamp', 3.4, 15).put('lamp', 32.6, 15); m.clockFace = true; m.plat(5, 11, 5).plat(26, 11, 5).plat(15, 8, 6).light(18, 7, 130, 'O'); m.spawn('in', 4, 15); bossRoom(m, 'ded', 'ded_done', 'tower', 'top'); m.enterHour = 23.8; return m;
  },
};
// общая заготовка арены: босс, если ещё жив, дверь назад после победы
function bossRoom(m, id, flag, back, spawn) {
  m.add(new Gate(m.w - 5, 15, back, spawn, { label: 'ВЫЙТИ', sprite: 'door_metal', when: w => !w.boss || w.boss.dead }));
  if (!Story.f(flag)) m.add(new Chest(6.4, 15, m.id0 + '_chest')); m.add(new SnowPile(9.4, 15)); m.add(new SnowPile(m.w - 10, 15));   // после поражения день новый, сундук снова полон
  const old = m.enter; m.enter = w => { if (old) old(w); if (Story.f(flag)) return; const b = new Boss(id, (m.w - 9) * TILE, 15 * TILE, flag); w.boss = b; w.add(b); b.quiet = true; if (id === 'ded') w.hour = 23.8; talk(w, BOSS_TALK[id].before(w)); };
}
