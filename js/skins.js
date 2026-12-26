// Редкости и герои из архивов со спрайтами. Имя, редкость и характеристики меняются в PEOPLE одной строкой.
const RARITY = {
  common: { name: 'ДЕФОЛТНЫЙ', c: '#8ea3c4', bg: '#4a5284', price: 40, dup: 10, w: 40 },
  rare: { name: 'РЕДКИЙ', c: '#4fd6a8', bg: '#1f5f6b', price: 80, dup: 20, w: 28 },
  super: { name: 'СВЕРХРЕДКИЙ', c: '#5aa8ff', bg: '#24508c', price: 130, dup: 40, w: 16 },
  epic: { name: 'ЭПИЧЕСКИЙ', c: '#b06cf0', bg: '#4f2c86', price: 220, dup: 80, w: 9 },
  mythic: { name: 'МИФИЧЕСКИЙ', c: '#ff5a5f', bg: '#7d2a44', price: 380, dup: 150, w: 4.5 },
  legendary: { name: 'ЛЕГЕНДАРНЫЙ', c: '#f7ec6a', bg: '#8a6a14', price: 650, dup: 250, w: 2 },
  chroma: { name: 'ХРОМАТИЧЕСКИЙ', c: '#ffffff', bg: '#2b3357', price: 1400, dup: 500, w: 0.5 },
};
const RORDER = Object.keys(RARITY);
const HUES = ['#ff4a55', '#ff9a3a', '#f7ec6a', '#4fe67a', '#4fe0ff', '#5a82ff', '#b06cf0', '#ff6cc8'];
const rarityColor = (r, t = Date.now() / 1000) => r === 'chroma' ? HUES[Math.floor(t * 5) % 8] : RARITY[r].c;

// skin = папка из архива. Чтобы переименовать героя или сменить редкость, правьте здесь.
const PEOPLE = {
  danila: { skin: 'teacher', name: 'ДАНИЛА', rarity: 'common', speed: 20, power: 1, hearts: 3, base: 'java', ability: 'ВЫЗОВ ИИ', like: 'zaya',
    desc: 'Преподаватель. Стреляет строками на Java, строки компилируются сами', abilityDesc: 'ИИ-помощник 15 секунд стреляет, лечит и подсказывает' },
  vest: { skin: 'vest', name: 'ЖИЛЕТ', rarity: 'rare', speed: 21, power: 1, hearts: 4, ability: 'БРОНЯ', like: 'capy', desc: 'В тёплом жилете не страшен ни мороз, ни моб', abilityDesc: 'Щит на 7 секунд, затем перезарядка 20 секунд' },
  hoodie: { skin: 'hoodie', name: 'ХУДИ', rarity: 'super', speed: 23, power: 1, hearts: 3, ability: 'СОЛО', like: 'macan', desc: 'Очки на голове, музыка внутри', abilityDesc: 'Звуковые волны во все стороны' },
  blond: { skin: 'blond', name: 'СВИТЕР', rarity: 'epic', speed: 22, power: 2, hearts: 3, ability: 'ХИТ', like: 'madk1d', desc: 'Свитер вязала бабушка, поэтому он непробиваем', abilityDesc: 'Пополняет заряды и ускоряет стрельбу на 8 секунд' },
  fur: { skin: 'fur', name: 'МЕХА', rarity: 'mythic', speed: 22, power: 2, hearts: 4, ability: 'БЛЕСК', like: 'capy', desc: 'Входит в комнату, и все замирают. Буквально', abilityDesc: 'Замораживает всех на экране и стягивает подарки' },
  punk: { skin: 'punk', name: 'ПАНК', rarity: 'legendary', speed: 23, power: 3, hearts: 4, ability: 'РАЗНОС', like: 'shlepa', desc: 'Краснеет не от стыда, а от громкости', abilityDesc: 'Пять ракет по прицелу' },
  chroma: { skin: 'chroma', name: 'ХРОМА-ПАНК', rarity: 'chroma', speed: 25, power: 3, hearts: 5, ability: 'РАДУГА', like: 'madk1d', desc: 'Все цвета сразу. Меняет их на бегу', abilityDesc: '8 секунд: урон x2, скорость и лечение' },
};
for (const [id, r] of Object.entries({ zaya: 'common', madk1d: 'rare', capy: 'rare', macan: 'super', shlepa: 'epic' })) HEROES[id].rarity = r;
for (const h of Object.values(PEOPLE)) Object.assign(h, { jump: 1, hatY: 2, head: [], body: ['K', 'N'], legs: 'N' });
const oldHeroes = { ...HEROES }; for (const k of Object.keys(HEROES)) delete HEROES[k];
Object.assign(HEROES, { danila: PEOPLE.danila }, oldHeroes, PEOPLE);
const HERO_ORDER = Object.keys(HEROES).sort((a, b) => RORDER.indexOf(HEROES[a].rarity) - RORDER.indexOf(HEROES[b].rarity));

// Кадры берутся из исходных PNG (папка skins/) и рисуются в полном разрешении экрана. Наборы грузятся по мере надобности.
const Skins = {
  DIV: 13, imgs: {}, cache: new Map(), res: 0, base: document.currentScript.src.replace(/js\/skins\.js.*$/, 'skins/'),
  fr: { idle_1: 0, idle_2: 1, run_1: 2, run_2: 3, run_3: 4, run_4: 5, jump: 6, crouch: 7, hurt: 6 }, files: ['idle', 'idle_2', 'run_1', 'run_2', 'run_3', 'run_4', 'jump', 'crouch'],
  key(skin, ny, t) { return (skin === 'chroma' ? 'chroma' + Math.floor((t ?? Date.now() / 1000) * 5) % 8 : skin) + (ny ? '_ny' : ''); },
  img(key, f) { const m = SKIN_META[key]; if (f === 1 && !m.i2) f = 0; const n = m.d + '/' + this.files[f]; let im = this.imgs[n]; if (!im) { im = this.imgs[n] = new Image(); im.src = this.base + n + '.png'; } return im.complete && im.naturalWidth ? im : null; },
  preload(id, ny) { const h = HEROES[id]; if (!h || !h.skin) return; for (const k of h.skin === 'chroma' ? [0, 1, 2, 3, 4, 5, 6, 7].map(i => 'chroma' + i) : [h.skin]) for (let f = 0; f < 8; f++) this.img(k + (ny ? '_ny' : ''), f); },
  // копия кадра ровно под размер на экране: уменьшает браузер один раз с высоким качеством
  fit(im, w, h, white) {
    const W = Math.max(1, Math.round(w * RES)), H = Math.max(1, Math.round(h * RES)), k = im.src + '|' + W + (white ? 'w' : ''); let c = this.cache.get(k); if (c) return c; if (this.cache.size > 400) this.cache.clear();
    c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, W, H); if (white) { x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); } this.cache.set(k, c); return c;
  },
  hat(id, w) { const n = Math.max(14, Math.round(w) + 1), k = id + n; if (!this.imgs[k]) { const a = HATS[id].art, g = new Grid(n + 2, a.length + 2); a.forEach((r, j) => { for (let i = 0; i < n; i++) { const c = r[Math.floor(i * r.length / n)]; if (c && c !== '.') g.set(i + 1, j + 1, c); } }); this.imgs[k] = g.outline().canvas(); } return this.imgs[k]; },
  draw(ctx, name, x, y, { flip = false, flash = false, scale = 1 } = {}) {
    const [, key, frame, hat] = name.split('|'), f = this.fr[frame], im = this.img(key, f) || this.img(key, 0); if (!im) return; const w = im.naturalWidth / this.DIV * scale, h = im.naturalHeight / this.DIV * scale;
    ctx.save(); ctx.translate(Math.round(x), Math.round(y) + (f === 1 && !SKIN_META[key].i2 ? scale : 0)); if (flip) ctx.scale(-1, 1); ctx.drawImage(this.fit(im, w, h, flash), -w / 2, -h, w, h);
    if (hat && HATS[hat]) { const [dx, top, hw] = SKIN_META[key].h[f], g = this.hat(hat, hw); ctx.drawImage(g, (dx - g.width / 2) * scale, (-top + 6 - HATS[hat].art.length) * scale, g.width * scale, g.height * scale); } ctx.restore();
  },
  // вписать целиком или показать только голову
  portrait(ctx, id, ny, hat, x, y, w, h, headOnly) {
    const key = this.key(HEROES[id].skin, ny), im = this.img(key, 0); if (!im) return; const [dx, top, hw] = SKIN_META[key].h[0], W = im.naturalWidth / 13, H = im.naturalHeight / 13, k = headOnly ? w / (hw + (ny ? 11 : 7)) : Math.min(w / 38, h / (H - 2)), cx = headOnly ? x + w / 2 - dx * k : x + w / 2, foot = headOnly ? y + top * k + (hat && !ny ? 4 * k : 1) : y + h;
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(cx, foot); this.draw(ctx, `sk|${key}|idle_1|${ny ? '' : hat || ''}`, 0, 0, { scale: k }); ctx.restore();
  },
};
const clamp2 = (v, a, b) => Math.max(a, Math.min(b, v));
const spriteDraw = Sprites.draw; Sprites.draw = function (ctx, n, x, y, o) { return n.startsWith('sk|') ? Skins.draw(ctx, n, x, y, o) : spriteDraw.call(this, ctx, n, x, y, o); };
const nyOn = id => !!(HEROES[id] && HEROES[id].skin && Save.data.ny[id]);
const gridSprite = heroSprite;
// Единая точка: любой герой, любой кадр. НГ-версия всегда без дополнительной шапки.
heroSprite = function (hero, frame, hat, ny) { const h = HEROES[hero]; if (!h.skin) return gridSprite(hero, frame, hat); const n = ny ?? nyOn(hero); return `sk|${Skins.key(h.skin, n)}|${frame}|${n ? '' : hat || ''}`; };
// Лицо героя в рамке любого размера
function heroFace(ctx, id, hat, ny, x, y, s) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, s, s); ctx.clip(); const h = HEROES[id], n = ny ?? nyOn(id);
  if (h.skin) { Skins.portrait(ctx, id, n, hat, x, y, s, s, true); } else { const g = Sprites.get(heroSprite(id, 'idle_1', hat)), k = Math.max(1, Math.round(s / 24)); ctx.drawImage(g, Math.round(x + s / 2 - 16 * k), Math.round(y + s / 2 - (h.head.length > 12 ? 13 : 15) * k), 32 * k, 36 * k); }
  ctx.restore();
}
