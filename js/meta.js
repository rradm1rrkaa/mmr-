// Прогресс вне истории: снаряжение, питомцы, MMR, батл-пасс, ящики, спортзал, день снега
const BOARDS = {
  ply: { name: 'ФАНЕРА', rarity: 'rare', time: 8, desc: 'Сноуборд: 8 секунд скорости, ловит один удар' },
  ice: { name: 'ЛЕДЯНОЙ КАНТ', rarity: 'super', time: 11, freeze: 1, desc: '11 секунд. Замораживает врагов, которых задел' },
  rocket: { name: 'РАКЕТА-БОРД', rarity: 'mythic', time: 13, ram: 40, desc: '13 секунд. Таранит врагов на 40 урона, взрывается вместо удара' },
  rainbow: { name: 'СЕВЕРНОЕ СИЯНИЕ', rarity: 'legendary', time: 18, ram: 25, freeze: 1, desc: '18 секунд. Морозит, таранит и сияет' },
};
const SHOES = {
  valenki: { name: 'ВАЛЕНКИ', rarity: 'rare', quiet: 0.35, desc: 'Тихий шаг: сосед слышит втрое хуже' },
  kross: { name: 'КРОССЫ', rarity: 'rare', speed: 0.12, desc: '+12% к скорости' },
  spring: { name: 'ПРУЖИНЫ', rarity: 'super', jump: 0.13, desc: '+13% к силе прыжка' },
  magnet: { name: 'МАГНИТЫ', rarity: 'epic', magnet: 90, desc: 'Подарки сами летят к ногам' },
  skates: { name: 'ЗОЛОТЫЕ КОНЬКИ', rarity: 'legendary', speed: 0.1, dash: 0.4, desc: '+10% к скорости, рывок чаще на 40%' },
};
const PETS = {
  chick: { name: 'ПИНГВИНЁНОК', rarity: 'common', shoot: [1.7, 7, 'b_snow'], desc: 'Кидает снежки во врагов' },
  kitten: { name: 'КОТЁНОК', rarity: 'rare', magnet: 45, desc: 'Приносит подарки издалека' },
  fox: { name: 'ЛИСЁНОК', rarity: 'rare', speed: 0.08, desc: '+8% к скорости' },
  spirit: { name: 'СНЕЖНЫЙ ДУХ', rarity: 'super', regen: 0.8, desc: 'Понемногу лечит' },
  dragon: { name: 'ДРАКОША', rarity: 'epic', shoot: [0.9, 11, 'b_ball'], burn: 1.5, desc: 'Плюётся огнём и поджигает' },
  deer: { name: 'ОЛЕНЁНОК', rarity: 'mythic', hp: 30, dash: 0.25, desc: '+30 здоровья, рывок чаще на 25%' },
  robo: { name: 'РОБО-КУБ', rarity: 'legendary', shoot: [0.7, 14, 'b_flake'], guard: 18, desc: 'Стреляет и раз в 18 секунд ставит щит' },
  dino: { name: 'ХРОМА-ДИНО', rarity: 'chroma', power: 0.2, xp: 0.25, speed: 0.06, desc: '+20% к урону, +25% к MMR, +6% к скорости' },
};
Object.assign(HATS.santa, { rarity: 'common' }); Object.assign(HATS.ushanka, { rarity: 'rare' }); Object.assign(HATS.cap, { rarity: 'super' }); Object.assign(HATS.crown, { rarity: 'epic' });
const KIND = { hero: { all: HEROES, own: 'heroes', on: 'hero' }, hat: { all: HATS, own: 'hats', on: 'hat' }, board: { all: BOARDS, own: 'boards', on: 'board' }, shoes: { all: SHOES, own: 'shoesOwn', on: 'shoes' }, pet: { all: PETS, own: 'pets', on: 'pet' } };
// рисунки питомцев, досок и обуви
const petArt = (n, w, h, fn) => { for (const f of [1, 2]) Sprites.def(`pet_${n}_${f}`, w, h, g => { fn(g, f - 1); g.outline(); }); };
petArt('chick', 16, 17, (g, f) => g.disc(8, 10, 5, 'N', 5).disc(8, 11, 3, 'W', 4).disc(8, 5, 4, 'N', 3).rect(5, 4, 2, 2, 'W').set(6, 5, 'K').rect(9, 4, 2, 2, 'W').set(10, 5, 'K').rect(7, 6, 3, 1, 'O').rect(4 + f, 15, 3, 1, 'O').rect(10 - f, 15, 3, 1, 'O').rect(4, 8, 8, 1, 'R'));
petArt('kitten', 20, 16, (g, f) => g.rect(4, 7, 10, 6, 'G').rect(4, 11, 10, 2, 'B').rect(10, 3, 7, 7, 'G').rect(10, 1, 2, 3, 'G').rect(15, 1, 2, 3, 'G').set(12, 6, 'K').set(15, 6, 'K').rect(13, 8, 2, 1, 'R').line(3, 8, 1, 3 + f * 2, 'G').rect(5 + f, 13, 2, 2, 'B').rect(11 - f, 13, 2, 2, 'B').rect(10, 9, 6, 1, 'M'));
petArt('fox', 22, 16, (g, f) => g.rect(6, 7, 9, 5, 'O').rect(6, 11, 9, 1, 'W').rect(12, 3, 7, 6, 'O').rect(12, 1, 2, 3, 'O').rect(17, 1, 2, 3, 'O').rect(16, 7, 5, 2, 'W').set(20, 7, 'K').set(15, 5, 'K').disc(4, 8 - f, 3, 'O', 2).disc(2, 7 - f, 1.4, 'W').rect(7 + f, 12, 2, 3, 'V').rect(13 - f, 12, 2, 3, 'V'));
petArt('spirit', 18, 18, (g, f) => { g.disc(9, 9, 5, 'C').disc(8, 8, 3, 'W'); for (let i = 0; i < 6; i++) { const a = i * 1.047 + f * 0.5; g.rect(8 + Math.cos(a) * 7, 8 + Math.sin(a) * 7, 2, 2, 'M'); } g.rect(6, 8, 1, 2, 'K').rect(10, 8, 1, 2, 'K').rect(8, 11, 2, 1, 'K'); });
petArt('dragon', 24, 18, (g, f) => { g.disc(10, 11, 5, 'R', 4).disc(10, 13, 3, 'O', 2).rect(14, 4, 7, 6, 'R').rect(19, 7, 4, 3, 'R').set(17, 6, 'P').rect(14, 2, 2, 2, 'Y').rect(17, 2, 2, 2, 'Y').line(5, 12, 1, 9, 'R', 2); for (let i = 0; i < 6; i++) g.rect(6 - i * 0.4, f ? 8 + i : 8 - i, 5 - i * 0.6, 1, 'V'); g.rect(8, 15, 2, 2, 'V').rect(12, 15, 2, 2, 'V'); });
petArt('deer', 24, 24, (g, f) => g.rect(5, 12, 11, 6, 'O').rect(5, 16, 11, 2, 'H').rect(13, 6, 7, 7, 'O').rect(18, 9, 4, 3, 'H').rect(21, 9, 1, 1, 'R').set(17, 8, 'K').line(14, 5, 12, 1, 'V').line(12, 2, 10, 2, 'V').line(18, 5, 20, 1, 'V').line(20, 2, 22, 2, 'V').rect(6 + f, 18, 2, 5, 'V').rect(9, 18, 2, 5 - f, 'V').rect(14 - f, 18, 2, 5, 'V').rect(12, 13, 7, 2, 'R').rect(6, 13, 2, 1, 'W').rect(9, 14, 2, 1, 'W').rect(3, 11, 3, 2, 'W'));
petArt('robo', 20, 20, (g, f) => g.rect(4, 5, 12, 11, 'L').rect(13, 5, 3, 11, 'G').rect(5, 7, 9, 5, 'K').rect(6, 8 + f, 2, 2, 'C').rect(11, 8 + f, 2, 2, 'C').rect(9, 1, 1, 4, 'S').rect(8, 0, 3, 2, f ? 'R' : 'P').rect(1, 8, 3, 4, 'S').rect(16, 8, 3, 4, 'S').rect(6, 16, 3, 2, 'O').rect(11, 16, 3, 2, 'O').rect(7, 18, 1, 1 + f, 'P').rect(12, 18, 1, 1 + f, 'P'));
for (let k = 0; k < 8; k++) for (const f of [1, 2]) Sprites.def(`pet_dino${k}_${f}`, 20, 20, g => { const c = HUES[k]; g.rect(9, 2, 8, 6, c).rect(9, 8, 5, 2, c).rect(6, 9, 8, 6, c).rect(3, 9, 3, 3, c).rect(1, 7, 3, 3, c).rect(12, 4, 2, 2, 'W').set(13, 4, 'K').rect(14, 11, 2, 1, c).rect(7, 15, 2, f === 1 ? 4 : 3, c).rect(11, 15, 2, f === 1 ? 3 : 4, c).rect(9, 2, 8, 1, 'W').outline(); });
const petSprite = (id, t) => id === 'dino' ? `pet_dino${Math.floor(t * 5) % 8}_${1 + Math.floor(t * 5) % 2}` : `pet_${id}_${1 + Math.floor(t * 5) % 2}`;
for (const [k, a, b, c] of [['ply', 'O', 'V', 'P'], ['ice', 'C', 'T', 'W'], ['rocket', 'R', 'V', 'P'], ['rainbow', '#b06cf0', '#4fe0ff', '#f7ec6a']]) Sprites.def('board_' + k, 34, 10, g => { g.rect(4, 4, 26, 3, a).rect(4, 6, 26, 1, b).rect(2, 3, 3, 2, a).rect(29, 3, 3, 2, a).rect(1, 2, 2, 2, a).rect(31, 2, 2, 2, a).rect(10, 4, 3, 1, c).rect(21, 4, 3, 1, c); if (k === 'rocket') g.rect(0, 5, 3, 3, 'S').set(0, 6, 'P'); if (k === 'rainbow') HUES.forEach((h, i) => g.rect(5 + i * 3, 4, 3, 1, h)); g.outline(); });
for (const [k, a, b, c] of [['valenki', 'G', 'S', 'I'], ['kross', 'W', 'R', 'M'], ['spring', 'M', 'S', 'P'], ['magnet', 'R', 'V', 'L'], ['skates', 'Y', 'O', 'C']]) Sprites.def('shoes_' + k, 24, 18, g => { for (const x of [1, 12]) { g.rect(x, k === 'valenki' ? 2 : 5, 6, 8, a).rect(x, 9, 10, 4, a).rect(x, 12, 10, 1, b).rect(x + 1, k === 'valenki' ? 3 : 6, 4, 1, c); if (k === 'spring') g.rect(x + 1, 13, 7, 1, b).rect(x + 2, 14, 5, 1, c).rect(x + 1, 15, 7, 1, b); if (k === 'skates') g.rect(x, 14, 10, 1, c); if (k === 'magnet') g.rect(x + 7, 9, 3, 2, c); } g.outline(); });
Sprites.def('box', 44, 40, g => { g.rect(4, 14, 36, 24, 'O').rect(4, 14, 36, 3, 'V').rect(4, 34, 36, 4, 'V').rect(4, 14, 4, 24, 'V').rect(36, 14, 4, 24, 'V').rect(2, 8, 40, 8, 'O').rect(2, 14, 40, 2, 'V').rect(2, 6, 40, 3, 'W').rect(19, 6, 7, 32, 'R').rect(17, 18, 11, 9, 'Y').rect(21, 20, 3, 4, 'K').rect(12, 1, 8, 5, 'R').rect(25, 1, 8, 5, 'R').rect(15, 3, 3, 2, 'V').rect(28, 3, 3, 2, 'V').outline(); });
Sprites.def('herobox', 44, 40, g => { g.rect(4, 14, 36, 24, '#4f2c86').rect(4, 14, 36, 3, 'K').rect(4, 34, 36, 4, 'K').rect(2, 8, 40, 8, '#b06cf0').rect(2, 14, 40, 2, '#4f2c86').rect(2, 6, 40, 3, 'W').rect(19, 6, 7, 32, 'P').rect(15, 18, 15, 12, 'P').disc(22, 22, 3, 'K').rect(18, 26, 9, 3, 'K').rect(12, 1, 8, 5, 'P').rect(25, 1, 8, 5, 'P').outline(); });
Sprites.def('icon_snowday', 13, 13, g => { for (let i = 0; i < 4; i++) { const a = i * 0.785; g.line(6 - Math.cos(a) * 5, 6 - Math.sin(a) * 5, 6 + Math.cos(a) * 5, 6 + Math.sin(a) * 5, 'W'); } g.rect(5, 5, 3, 3, 'C'); });
// герои открываются только ящиком, пассом или покупкой; хроматические в ларьке не продаются
const itemPrice = (kind, id) => { const it = KIND[kind].all[id]; return it.rarity === 'chroma' ? 0 : Math.round(RARITY[it.rarity].price * (kind === 'hero' ? 1 : kind === 'hat' ? 0.6 : 0.75) / 5) * 5; };

const RANKS = [['СНЕЖОК', 0], ['САНОЧНИК', 500], ['ЛЫЖНИК', 1200], ['МЕТЕЛЬ', 2200], ['ВЬЮГА', 3500], ['ЛЕДНИК', 5000], ['АБСОЛЮТНЫЙ НОЛЬ', 7000]], MMR_BOX = 400;
const PASS_LEVELS = 30, PREMIUM = 250, BOX_PRICE = 45, HERO_BOX = 120, PITY = 20;
// [бесплатная дорожка, премиум]
const PASS = [
  [['box', 1], ['hero', 'vest']], [['gifts', 20], ['gifts', 40]], [['pet', 'chick'], ['box', 1]], [['gifts', 25], ['shoes', 'valenki']], [['board', 'ply'], ['hero', 'hoodie']],
  [['box', 1], ['gifts', 50]], [['gifts', 30], ['pet', 'fox']], [['shoes', 'kross'], ['box', 2]], [['gifts', 35], ['hat', 'cap']], [['herobox', 1], ['hero', 'blond']],
  [['gifts', 40], ['board', 'ice']], [['box', 1], ['gifts', 60]], [['pet', 'kitten'], ['box', 2]], [['gifts', 45], ['shoes', 'spring']], [['box', 2], ['pet', 'dragon']],
  [['gifts', 50], ['gifts', 80]], [['hat', 'ushanka'], ['box', 2]], [['box', 1], ['shoes', 'magnet']], [['gifts', 60], ['gifts', 100]], [['herobox', 1], ['hero', 'fur']],
  [['gifts', 60], ['board', 'rocket']], [['box', 2], ['box', 2]], [['gifts', 70], ['pet', 'deer']], [['box', 2], ['gifts', 140]], [['pet', 'spirit'], ['shoes', 'skates']],
  [['gifts', 90], ['herobox', 1]], [['box', 3], ['pet', 'robo']], [['gifts', 120], ['board', 'rainbow']], [['herobox', 1], ['herobox', 2]], [['hero', 'punk'], ['hero', 'chroma']],
];
const Meta = {
  notes: [], force: null, rnd: Math.random,
  // ---- день снега: три дня в неделю по календарю, одинаково для всех
  week(d) { const t = new Date(d.getFullYear(), d.getMonth(), d.getDate()); return Math.floor((t.getTime() / 864e5 - t.getTimezoneOffset() / 1440 + 3) / 7); },
  snowDays(d = new Date()) { const r = rng(this.week(d) * 7919 + 13), a = [0, 1, 2, 3, 4, 5, 6], o = []; while (o.length < 3) o.push(a.splice(Math.floor(r() * a.length), 1)[0]); return o.sort(); },   // 0 = понедельник
  isSnow(d = new Date()) { return this.force ?? this.snowDays(d).includes((d.getDay() + 6) % 7); },
  bonus() { return this.isSnow() ? 2 : 1; },
  gifts(n) { Save.data.bank += n; Save.store(); },
  // ---- MMR и пасс (в сохранении xp: всё заработанное за сезон, mmr: текущий рейтинг)
  need: l => 120 + l * 8,
  level() { let x = Save.data.xp, l = 0; while (l < PASS_LEVELS && x >= this.need(l)) { x -= this.need(l); l++; } return { l, x: l >= PASS_LEVELS ? 0 : x, need: this.need(Math.min(l, PASS_LEVELS - 1)) }; },
  xp(n) { const d = Save.data, a = this.level().l, pet = PETS[d.pet]; n = Math.round(n * (this.isSnow() ? 5 : 1) * (1 + ((pet && pet.xp) || 0))); d.xp += n; d.mmr += n; const k0 = this.rank(d.mmr - n), k1 = this.rank(); if (k1.i > k0.i) { this.notes.push(['НОВЫЙ РАНГ: ' + k1.name, 'MMR ' + d.mmr, 'box']); Game.sfx('secret'); } const b = this.level().l; if (b > a) { this.notes.push(['УРОВЕНЬ ПАССА ' + b, 'Забери награду в батл-пассе', 'box']); Game.sfx('chest'); } this.dirty = true; return n; },
  // MMR это и рейтинг, и валюта: растёт за победы, падает за поражения, тратится на ранговый ящик
  rank(v = Save.data.mmr) { let i = 0; while (i < RANKS.length - 1 && v >= RANKS[i + 1][1]) i++; return { i, name: RANKS[i][0], from: RANKS[i][1], next: (RANKS[i + 1] || [])[1], c: rarityColor(RORDER[Math.min(i, 6)]) }; },
  lose(n = 25) { const d = Save.data; n = Math.min(d.mmr, n); d.mmr -= n; Save.store(); return n; },
  waiting() { const { l } = this.level(), c = Save.data.claimed; let n = 0; for (let i = 0; i < l; i++) { if (!c.includes('f' + i)) n++; if (Save.data.premium && !c.includes('p' + i)) n++; } return n; },
  claim(track, i) { const key = track + i, d = Save.data; if (i >= this.level().l || d.claimed.includes(key) || (track === 'p' && !d.premium)) return null; d.claimed.push(key); const r = this.give(...PASS[i][track === 'f' ? 0 : 1]); Save.store(); return r; },
  owns(kind, id) { return Save.data[KIND[kind].own].includes(id); },
  // выдать награду; повтор превращается в подарки
  give(kind, v) {
    const d = Save.data; if (kind === 'gifts') { this.gifts(v); return { kind, v, name: v + ' ПОДАРКОВ', rarity: 'common' }; } if (kind === 'box' || kind === 'herobox') { d[kind === 'box' ? 'boxes' : 'heroBoxes'] += v; Save.store(); return { kind, v, name: (kind === 'box' ? 'ЯЩИК' : 'ЯЩИК ГЕРОЕВ') + ' x' + v, rarity: kind === 'box' ? 'rare' : 'epic' }; }
    if (kind === 'supply') { const b = typeof Story !== 'undefined' ? Story.s.st.bag : null; if (b) { b[v] = (b[v] || 0) + 2; Story.save(); } return { kind, v, name: ITEMS[v].name + ' x2', rarity: 'common', desc: ITEMS[v].desc }; }
    const it = KIND[kind].all[v], dup = this.owns(kind, v); if (dup) { const g = RARITY[it.rarity].dup; this.gifts(g); return { kind, v, name: it.name, rarity: it.rarity, dup: g, desc: it.desc, it }; } d[KIND[kind].own].push(v); if (kind !== 'hero' && kind !== 'hat' && !d[KIND[kind].on]) d[KIND[kind].on] = v; Save.store(); return { kind, v, name: it.name, rarity: it.rarity, desc: it.desc, it, fresh: true };
  },
  pool(r, heroOnly) { const o = []; for (const k of heroOnly ? ['hero'] : Object.keys(KIND)) for (const id of Object.keys(KIND[k].all)) if (KIND[k].all[id].rarity === r && id !== 'danila' && id !== 'zaya') o.push([k, id]); return o; },
  odds(heroOnly) { const rs = RORDER.filter(r => heroOnly ? this.pool(r, true).length : true), s = rs.reduce((a, r) => a + RARITY[r].w, 0); return rs.map(r => [r, RARITY[r].w / s]); },
  open(heroOnly) {
    const d = Save.data, k = heroOnly ? 'heroBoxes' : 'boxes'; if (d[k] < 1) return null; d[k]--; return this.roll(heroOnly);
  },
  // розыгрыш одной вещи по редкостям: общий для ящиков и хватайки
  roll(heroOnly) {
    const d = Save.data; if (!heroOnly) d.pity++;
    let odds = this.odds(heroOnly); if (!heroOnly && d.pity >= PITY) { odds = odds.filter(([r]) => RORDER.indexOf(r) >= 3); const s = odds.reduce((a, o) => a + o[1], 0); odds = odds.map(([r, p]) => [r, p / s]); }
    let x = this.rnd(), r = odds[odds.length - 1][0]; for (const [q, p] of odds) { if (x < p) { r = q; break; } x -= p; } if (RORDER.indexOf(r) >= 3) d.pity = 0;
    const list = this.pool(r, heroOnly), got = r === 'common' && (this.rnd() < 0.8 || !list.length) ? (this.rnd() < 0.5 ? ['gifts', 15 + Math.floor(this.rnd() * 21)] : ['supply', ['tangerine', 'cocoa', 'energy', 'pelmeni', 'plaid', 'petard', 'ice'][Math.floor(this.rnd() * 7)]]) : list[Math.floor(this.rnd() * list.length)]; return this.give(...got);
  },
  // ---- товар дня: скидка 40% на две вещи
  deals(d = new Date()) { const r = rng(d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate()), all = []; for (const k of Object.keys(KIND)) for (const id of Object.keys(KIND[k].all)) if (itemPrice(k, id) && id !== 'danila' && id !== 'zaya') all.push(k + ':' + id); const h = all.filter(x => x.startsWith('hero')), o = all.filter(x => !x.startsWith('hero')); return [h[Math.floor(r() * h.length)], o[Math.floor(r() * o.length)]]; },
  price(kind, id) { const p = itemPrice(kind, id); return this.deals().includes(kind + ':' + id) ? Math.round(p * 0.6 / 5) * 5 : p; },
  // ---- суммарные бонусы снаряжения, питомца и зала
  stats(fair) { const d = Save.data, o = { speed: 0, jump: 0, magnet: 0, dash: 0, hp: 0, power: 0, quiet: 1, regen: 0 }; if (fair) return o; for (const s of [SHOES[d.shoes], PETS[d.pet]]) if (s) for (const k in o) if (s[k]) k === 'quiet' ? o.quiet *= s.quiet : o[k] += s[k]; o.power += d.gym.str * 0.04; o.hp += d.gym.str * 2; o.speed += d.gym.run * 0.01; return o; },
};
