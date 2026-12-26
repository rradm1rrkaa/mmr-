// Медийная тусовка. Пиксельные шаржи: внешность, характеристики и коронный приём.
Object.assign(HEROES.zaya, { ability: 'МОРКОВЬ-ЗАЛП', abilityDesc: 'ВЕЕР ИЗ СЕМИ МОРКОВОК НАСКВОЗЬ' });
Object.assign(HEROES, {
  macan: {
    name: 'MACAN', price: 60, speed: 20, power: 1, hearts: 3, jump: 1, ability: 'БРАТ',
    desc: 'ГОВОРИТ МАЛО, НО ПО ДЕЛУ', abilityDesc: 'ГОВОРИТ «БРАТ», И УРОН x3 НА 6 СЕКУНД',
    lines: { intro: 'БРАТ... НОВЫЙ ГОД ЭТО СВЯТОЕ. ПОГНАЛИ.', boss: 'БРАТ, НУ ТЫ ЧЕГО. ДАВАЙ ПО-ХОРОШЕМУ.', win: 'БЕЗ ОБИД, БРАТ.' },
    body: ['N', 'K'], legs: 'S', shoe: 'I', hatY: 2,
    torso: (g, x, y, h) => { g.rect(x + 1, y, 2, h - 1, 'I'); if (h > 5) g.set(x - 1, y + 1, 'Y').set(x, y + 2, 'Y').set(x + 1, y + 3, 'Y').set(x + 2, y + 3, 'Y').set(x + 3, y + 2, 'Y'); },
    head: ['...NNNNNNN..', '..NNNNNNNNN.', '.NNNNSNNNNN.', '.NNNHHHHHHH.', '.NNHHHHHHHHH', '.NHHNNNHNNNH', '.HHHHKHHHKHH', '.OHHHHHHOHHH', '.NNHHHHHHHHN', '.NNNNNNNNNNN', '..NNNOOONNN.', '...NNNNNNN..'],
  },
  madk1d: {
    name: 'MADK1D', price: 80, speed: 24, power: 1, hearts: 3, jump: 1, ability: 'ТУРБО-ФЛОУ',
    desc: 'САМЫЙ БЫСТРЫЙ НА РАЙОНЕ', abilityDesc: '4 СЕКУНДЫ СНОСИТ ВСЁ НА ПУТИ БЕЗ УРОНА',
    lines: { intro: 'ТАК, ВКЛЮЧАЮ ТУРБО. КТО НЕ УСПЕЛ, ТОТ ОПОЗДАЛ.', boss: 'БИТ ГРОМЧЕ! СЕЙЧАС БУДЕТ РАЗНОС.', win: 'ФЛОУ ПОЙМАН. ДАЛЬШЕ!' },
    body: ['R', 'V'], legs: 'N', shoe: 'W', hatY: 2,
    torso: (g, x, y, h) => { g.rect(x - 3, y, 7, 2, 'V'); if (h > 5) g.rect(x, y + 2, 1, 2, 'W').rect(x + 2, y + 2, 1, 2, 'W').rect(x - 1, y + 5, 4, 1, 'V'); },
    head: ['....VOVOV...', '..VOVOOVOVO.', '.VOOVOVOOVOV', '.OVOOVOVOOV.', '.VOHOHHHOHHH', '.MMHHVVHHVVH', 'MTTMHHKHHHKH', 'MTTMHHHHHHHH', '.MMHHHHHHOHH', '..HHHHHVVVH.', '..OHHHHHHHH.', '...OHHHHHH..'],
  },
  shlepa: {
    name: 'ШЛЁПА', price: 140, speed: 19, power: 2, hearts: 3, jump: 1, ability: 'ШЛЁП',
    desc: 'БОЛЬШОЙ КОТ. ОЧЕНЬ БОЛЬШОЙ КОТ', abilityDesc: 'БЬЁТ ЛАПОЙ ВСЕХ ВОКРУГ И СБИВАЕТ СНАРЯДЫ',
    lines: { intro: 'МЯУ. (ПЕРЕВОД: ГДЕ МОЙ ПОДАРОК?)', boss: 'МЯУ. (ПЕРЕВОД: ТЕБЕ СЕЙЧАС ПРИЛЕТИТ)', win: 'МЯУ. (ПЕРЕВОД: ШЛЁПНУТ)' },
    body: ['O', 'V'], legs: 'O', shoe: 'H', hand: 'H', hatY: 4,
    torso: (g, x, y, h) => g.rect(x, y, 4, h - 1, 'H'),
    head: ['.K........K.', '.KO......OK.', '.OOO....OOO.', '.OHOO..OOHO.', '.OOOOOOOOOO.', 'OOOVOOOOVOOO', 'OOPPKOOPPKOO', 'OOOPKOOOPKOO', 'OHOOWWWWWOHO', 'OOHWWWKKWWHO', '.OHWWKWWKWO.', '..OOWWWWWO..'],
  },
  capy: {
    name: 'КАПИБАРА', price: 120, speed: 17, power: 1, hearts: 5, jump: 1, ability: 'ЧИЛЛ',
    desc: 'НИКУДА НЕ СПЕШИТ И ПОЭТОМУ УСПЕВАЕТ', abilityDesc: 'ВСЕ ВРАГИ НА 5 СЕКУНД ЗАМЕДЛЯЮТСЯ, +1 СЕРДЦЕ',
    lines: { intro: 'НОВЫЙ ГОД УКРАЛИ? НУ, СХОДИМ, ВЕРНЁМ.', boss: 'ДАВАЙ БЕЗ НЕРВОВ. МАНДАРИН БУДЕШЬ?', win: 'ХОРОШО ПОСИДЕЛИ. ИДЁМ ДАЛЬШЕ.' },
    body: ['O', 'V'], legs: 'V', shoe: 'V', hand: 'O', hatY: 4, scarf: 'T',
    head: ['....M.......', '...YYY......', '..VYYYV.....', '.OOOOOOOOO..', '.OOOOOOOOOO.', '.OOOOOOOOOOO', '.OOKKKOOOKKO', '.OOOOOOOOOOO', '.OOOOOOVVVVV', '.VOOOOOVKVKV', '.VVOOOOVVVVV', '..VVOOOOOOO.'],
  },
});
Object.assign(HATS, {
  santa: { name: 'ШАПКА ДЕДА МОРОЗА', price: 40, speed: 5, guard: true, desc: '+5 К СКОРОСТИ. РАЗ В 8 СЕКУНД СПАСАЕТ ОТ МОБА',
    art: ['....RRRR......', '..RRRRRRRR....', 'WWRRRRRRRRRR..', 'WWVVRRRRRRRRR.', '.WWWWWWWWWWWW.', '.IIIIIIIIIIII.'] },
  ushanka: { name: 'УШАНКА', price: 60, hearts: 1, desc: '+1 СЕРДЦЕ. ТЕПЛО И НАДЁЖНО',
    art: ['...VVVVVVVV...', '..VOOOOOOOOV..', '.VOOOOPPOOOOV.', '.VOOOOOOOOOOV.', '.OVVVVVVVVVVO.', '.OO........OO.'] },
  cap: { name: 'КЕПКА', price: 90, power: 1, desc: '+1 К УРОНУ СНЕЖКОВ. СЕРЬЁЗНЫЙ ВИД',
    art: ['...BBBBBBB....', '..BGBBGBBBBB..', '.BBBBBBBBBBBB.', '.SSSSSSSSSSSSS', '..........SSSS'] },
  crown: { name: 'КОРОНА', price: 150, gifts: 2, desc: 'КАЖДЫЙ ПОДАРОК СЧИТАЕТСЯ ЗА ДВА',
    art: ['..Y...PP...Y..', '..YY.YYYY.YY..', '..YPYYPPYYPY..', '..YRYYMMYYRY..', '..OOOOOOOOOO..'] },
});
for (const [id, h] of Object.entries(HATS)) Sprites.def('hat_' + id, 18, 10, g => g.art(h.art, 2, 9 - h.art.length).outline());
Sprites.def('hat_none', 18, 10, g => g.line(5, 1, 12, 8, 'R', 1).line(12, 1, 5, 8, 'R', 1));
Sprites.def('shot_carrot', 14, 8, g => g.rect(1, 3, 3, 1, 'M').rect(1, 5, 2, 1, 'M').rect(3, 2, 5, 4, 'O').rect(8, 3, 3, 2, 'O').rect(11, 3, 1, 1, 'O').rect(3, 5, 5, 1, 'V').outline());
Sprites.def('icon_cocoa', 15, 15, g => g.rect(2, 5, 9, 8, 'R').rect(2, 11, 9, 2, 'V').rect(11, 6, 2, 1, 'R').rect(12, 7, 1, 3, 'R').rect(11, 10, 2, 1, 'R').rect(3, 4, 7, 2, 'V').rect(4, 4, 2, 1, 'W').rect(7, 4, 2, 1, 'W').set(5, 1, 'I').set(6, 2, 'I').set(8, 1, 'I').outline());
Sprites.def('kiosk', 70, 62, g => {
  g.rect(5, 18, 60, 43, 'D').rect(5, 18, 3, 43, 'T').rect(11, 25, 48, 20, 'P').rect(11, 25, 48, 3, 'O').rect(8, 45, 54, 4, 'O').rect(8, 48, 54, 2, 'V');
  for (let i = 0; i < 9; i++) g.rect(3 + i * 7, 12, 7, 9, i % 2 ? 'W' : 'R').rect(4 + i * 7, 21, 5, 2, i % 2 ? 'I' : 'V');
  g.rect(1, 9, 68, 4, 'W').rect(8, 6, 54, 4, 'W').rect(20, 4, 30, 3, 'W');
  g.blit(Sprites.grid('mob_penguin_1'), 24, 24).rect(8, 45, 54, 4, 'O').rect(8, 48, 54, 13, 'D').rect(8, 48, 54, 2, 'V');
  g.blit(Sprites.grid('gift_01'), 46, 31).blit(Sprites.grid('gift_04'), 11, 31).rect(14, 53, 42, 1, 'T').rect(14, 57, 42, 1, 'T');
  g.outline();
});
if (typeof module !== 'undefined') globalThis.MEDIA = true;
