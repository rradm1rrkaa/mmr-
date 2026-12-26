// node tools/export-assets.js
// Сохраняет графику игры в assets/ отдельными PNG с прозрачным фоном, по папкам из ТЗ.
const fs = require('fs'), path = require('path'), vm = require('vm'), png = require('./png.js'), root = path.join(__dirname, '..');
Object.assign(globalThis, { VIEW_W: 480, VIEW_H: 270, TILE: 16, clamp: (v, a, b) => Math.max(a, Math.min(b, v)), pick: (a, r = Math.random) => a[Math.floor(r() * a.length)], module: undefined });
for (const f of ['grid', 'font', 'daycycle', 'heroes', 'mobart', 'bossart', 'heroes_media', 'art_tiles', 'art_decor', 'art_things']) vm.runInThisContext(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8'), f);
const { Sprites, HEROES, HERO_FRAMES, heroSprite } = vm.runInThisContext('({ Sprites, HEROES, HERO_FRAMES, heroSprite })');
fs.rmSync(path.join(root, 'assets'), { recursive: true, force: true }); let n = 0;
const save = (dir, name, sprite) => { const d = path.join(root, 'assets', dir); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, name + '.png'), png(Sprites.grid(sprite))); n++; };
for (const h of Object.keys(HEROES)) for (const f of HERO_FRAMES) save('Character', `character_${h}_${f}`, heroSprite(h, f));
const rules = [[/^(bg_|fg_|cloud|sun|moon)/, 'Background'], [/^tile_/, 'Tiles'], [/^ext_/, 'Buildings'], [/^npc_/, 'Npc'], [/^mob_/, 'Mobs'], [/^(boss|shot)/, 'Bosses'], [/^gun_/, 'Weapons'], [/^(gift|item)/, 'Collectibles'], [/^(icon|hat|cursor)/, 'UI'], [/^(b_|trap|cactus)/, 'Obstacles']];
for (const k of Object.keys(Sprites.defs)) if (!k.startsWith('hero_')) save((rules.find(([r]) => r.test(k)) || [0, 'Decor'])[1], k, k);
console.log(`Сохранено файлов: ${n}`);
