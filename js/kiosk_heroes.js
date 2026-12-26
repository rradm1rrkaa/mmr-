// Атлас из архивов New Year и RGB. В каждом ряду два кадра ожидания,
// четыре кадра бега, прыжок и приседание. У всех кадров общая линия стоп.
const kioskAtlas = new Image();
kioskAtlas.src = 'assets/kiosk-heroes.png?v=3';
const kioskRoster = [
  ['vest', 'ЖИЛЕТ', 50, 21, 1, 4, 'ПРОБЬЁМСЯ СКВОЗЬ МЕТЕЛЬ!', 'ЛЕДЯНОЙ ЗАЛП', 'ПЯТЬ СНЕЖКОВ ПРОБИВАЮТ ВРАГОВ НАСКВОЗЬ'],
  ['hoodie', 'ХУДИ', 70, 24, 1, 3, 'ПОЙМАЙ МЕНЯ, ЕСЛИ СМОЖЕШЬ!', 'ИСКРА', 'РЫВОК С ЗАЩИТОЙ НА 4 СЕКУНДЫ'],
  ['fur', 'МЕХА', 90, 19, 1, 5, 'В ТАКОЙ ШУБЕ МОРОЗ НЕ СТРАШЕН!', 'ТЕПЛО', 'ВОССТАНАВЛИВАЕТ 2 СЕРДЦА В СЮЖЕТЕ И ЗАМЕДЛЯЕТ ВРАГОВ НА 3 СЕКУНДЫ'],
  ['teacher', 'УЧИТЕЛЬ', 0, 20, 1, 3, 'ЗВОНОК ДЛЯ ВСЕХ!', 'ПЕРЕМЕНА', 'УДАР ВОКРУГ ГЕРОЯ СБИВАЕТ СНАРЯДЫ'],
  ['blond', 'БЛОНД', 130, 22, 1, 4, 'ПОДАРКИ САМИ СЕБЯ НЕ ДОСТАВЯТ!', 'СНЕГОПАД', 'ТРИ МОЩНЫХ СНЕЖКА ЛЕТЯТ СКВОЗЬ ВРАГОВ'],
  ['rgb', 'RGB', 160, 23, 2, 3, 'ВОСЕМЬ ЦВЕТОВ. ОДИН ГЕРОЙ.', 'СПЕКТР', 'ЗАЛП ИЗ ВОСЬМИ ЛУЧЕЙ И ЗАЩИТА НА 2 СЕКУНДЫ'],
];
// Набор игры берём из атласа. Старые спрайты доступны только экспортёру.
for (const id of Object.keys(HEROES)) delete HEROES[id];
kioskRoster.forEach(([id, name, price, speed, power, hearts, desc, ability, abilityDesc], row) => {
  HEROES[id] = { name, price, speed, power, hearts, jump: 1, desc, ability, abilityDesc, row,
    lines: { intro: desc, boss: 'ПОРА ПРИМЕНИТЬ ПРИЁМ «' + ability + '»!', win: 'ЕЩЁ ОДИН ШАГ К НОВОМУ ГОДУ!' } };
});

// Координаты макушки в ячейке 128×192. Головной убор привязан к позе.
// В беге голова наклоняется вправо, в прыжке поднимается, при приседании опускается.
const headAnchors = {
  vest:   [66, 54],
  hoodie: [66, 52],
  fur:    [64, 56],
  teacher:[65, 52],
  blond:  [63, 49],
  rgb:    [60, 64],
};
const poseOffsets = [[0,0], [0,0], [6,-2], [6,-4], [6,-2], [6,-4], [1,-12], [0,20]];

function kioskSprite(id, frame, hat) {
  const festive = hat === 'santa';
  const row = id === 'rgb' ? (festive ? 13 : 5) + Math.floor(Game.t * 2) % 8 : HEROES[id].row;
  const key = ['kiosk', row, frame, hat].join('_');
  if (Sprites.cache[key]) return key;
  if (!kioskAtlas.naturalWidth) return 'icon_gift';
  const cv = document.createElement('canvas');
  // Один кадр атласа имеет 128×192 пикселя. Не сводим лицо к сетке 32×36.
  const zoom = 5;
  cv.density = zoom;
  cv.width = 32 * zoom; cv.height = 36 * zoom;
  const ctx = cv.getContext('2d');
  ctx.scale(zoom, zoom);
  ctx.imageSmoothingQuality = 'high';
  const col = frame === 'hurt' ? 1 : HERO_FRAMES.indexOf(frame);
  const crouch = frame === 'crouch';
  const height = crouch ? 22 : 35;
  if (frame === 'hurt') ctx.filter = 'brightness(1.6)';
  ctx.drawImage(kioskAtlas, col * 128, row * 192, 128, 192, 4, 35 - height, 24, height);
  if (hat) {
    ctx.filter = 'none';
    ctx.imageSmoothingEnabled = false;
    const [x, y] = headAnchors[id];
    const [dx, dy] = poseOffsets[col];
    const center = 4 + (x + dx) * 24 / 128;
    const roundHead = id === 'rgb';
    const depth = (hat === 'crown' ? (roundHead ? 3 : 2) : hat === 'ushanka' ? 4 : 3)
      - (crouch ? (hat === 'ushanka' ? 2 : 1) : 0);
    const bottom = 35 - height + (y + dy) * height / 192 + depth;
    Sprites.draw(ctx, 'hat_' + hat, center - (hat === 'cap' ? 1 : 0), bottom);
  }
  Sprites.cache[key] = cv;
  return key;
}

['#fe3946','#ff9032','#ffda29','#44ed78','#26ebfb','#4581ff','#954dff','#fc61c7'].forEach((color,i) =>
  Sprites.def('spectrum_' + i, 9, 9, grid => grid.disc(4,4,3,color).disc(4,4,1,'W').outline()));

function kioskVolley(p, g, count, damage) {
  for (let i = 0; i < count; i++) {
    g.ents.push(new Snowball(p.x + p.dir * 8, p.y - 9, p.dir, damage,
      { sprite: p.heroId === 'rgb' ? 'spectrum_' + i : undefined, vy: (i - (count - 1) / 2) * 28, grav: 0, pierce: true }));
  }
  g.sfx('throw');
}
Object.assign(ABILITIES, {
  vest(p, g) { kioskVolley(p, g, 5, p.power); },
  hoodie(p, g) { p.flow = 4; g.sfx('flow'); },
  fur(p, g) { if (!g.endless) g.heal(2); g.slowT = 3; g.sfx('chill'); },
  blond(p, g) { kioskVolley(p, g, 3, p.power * 2); },
  rgb(p, g) { p.inv = 2; kioskVolley(p, g, 8, p.power); g.dust(p.x, p.y - 10, 16, 'M'); },
});
