// node tools/export-assets.js
// Сохраняет всю графику игры в assets/ отдельными PNG с прозрачным фоном, по папкам из ТЗ.
const fs = require('fs'), path = require('path'), png = require('./png.js'), root = path.join(__dirname, '..');
Object.assign(globalThis, { GROUND: 178, VIEW_W: 384, VIEW_H: 216 });
for (const f of ['grid', 'heroes', 'background', 'objects', 'mobart', 'bossart', 'heroes_media']) require(path.join(root, 'js', f + '.js'));
const save = (dir, name, sprite) => { const d = path.join(root, 'assets', dir); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, name + '.png'), png(Sprites.grid(sprite))); n++; };
let n = 0;
for (const h of Object.keys(HEROES)) for (const f of HERO_FRAMES) save('Character', `character_${h}_${f}`, heroSprite(h, f));
for (const k of Object.keys(Sprites.defs)) {
  if (k.startsWith('hero_')) continue;
  const dir = /^(0\d_|cloud|sun|moon|dungeon_bg)/.test(k) ? 'Background' : /^(obstacle|platform)/.test(k) ? 'Obstacles' : /^gift/.test(k) ? 'Collectibles' : /^mob/.test(k) ? 'Mobs' : /^(boss|shot)/.test(k) ? 'Bosses' : /^(icon|hat)/.test(k) ? 'UI' : 'Objects';
  save(dir, k, k);
}
console.log(`Сохранено файлов: ${n}`);
