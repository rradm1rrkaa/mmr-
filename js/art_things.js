// Оружие, предметы, персонажи городка, новые враги
Sprites.def('cursor', 12, 14, g => { g.art(['WW........', 'WMW.......', 'WMMW......', 'WMMMW.....', 'WMMMMW....', 'WMMMMMW...', 'WMMMMMMW..', 'WMMMWWWW..', 'WMWMW.....', 'WW.WMW....', '....WW....'], 1, 1); g.outline(); });
const W = (n, w, h, fn) => Sprites.def('gun_' + n, w, h, g => { fn(g); g.outline(); });
// все стволы смотрят вправо, рукоять слева
W('mandarin', 28, 14, g => g.rect(3, 5, 16, 5, 'O').rect(3, 8, 16, 2, 'V').rect(19, 3, 6, 8, 'S').rect(23, 2, 3, 10, 'G').rect(5, 9, 4, 4, 'V').disc(13, 4, 3, 'O').set(12, 3, 'P').set(13, 1, 'M').rect(1, 6, 3, 5, 'V'));
W('salut', 34, 14, g => g.rect(3, 4, 27, 6, 'R').rect(3, 8, 27, 2, 'V').rect(28, 3, 4, 8, 'Y').rect(1, 3, 4, 8, 'S').rect(8, 9, 4, 4, 'N').rect(17, 9, 3, 3, 'N').rect(10, 4, 2, 6, 'P').rect(16, 4, 2, 6, 'P').rect(22, 4, 2, 6, 'P').rect(12, 1, 6, 2, 'S'));
W('icicle', 34, 12, g => { g.rect(2, 4, 13, 5, 'S').rect(2, 7, 13, 2, 'N').rect(5, 8, 4, 3, 'V').rect(8, 1, 7, 2, 'N').rect(14, 1, 2, 2, 'M'); for (let x = 0; x < 17; x++) g.rect(15 + x, 4 + x * 0.12, 1, Math.max(1, 5 - x * 0.27), x % 4 ? 'C' : 'W'); });
W('sparkler', 28, 12, g => { g.rect(2, 5, 9, 4, 'V').rect(2, 5, 9, 1, 'O').rect(11, 6, 13, 2, 'G').rect(15, 5, 9, 4, 'S').disc(24, 6, 2, 'P').set(26, 3, 'P').set(26, 9, 'O').set(22, 2, 'O'); });
W('garland', 28, 14, g => { g.rect(2, 4, 8, 7, 'D').rect(2, 4, 8, 2, 'T').rect(4, 10, 4, 3, 'N').rect(10, 6, 14, 2, 'M'); for (const [x, c] of [[12, 'R'], [16, 'P'], [20, 'C'], [24, 'R']]) g.rect(x, 4, 2, 5, c); });
W('mic', 24, 12, g => g.rect(2, 4, 12, 4, 'N').rect(2, 4, 12, 1, 'S').rect(10, 3, 2, 6, 'Y').disc(17, 6, 4, 'G').disc(16, 5, 2, 'W').rect(15, 6, 5, 1, 'S').rect(17, 3, 1, 6, 'S'));
W('skate', 24, 16, g => g.rect(3, 2, 8, 7, 'I').rect(3, 6, 15, 4, 'I').rect(3, 9, 15, 1, 'L').rect(4, 1, 7, 2, 'R').rect(6, 4, 4, 1, 'S').rect(6, 6, 5, 1, 'S').rect(5, 10, 2, 2, 'S').rect(14, 10, 2, 2, 'S').rect(2, 12, 19, 2, 'C'));
W('blower', 36, 18, g => g.rect(3, 5, 17, 8, 'R').rect(3, 11, 17, 2, 'V').rect(5, 3, 8, 3, 'N').rect(20, 3, 6, 4, 'G').rect(20, 7, 11, 2, 'S').rect(20, 10, 11, 2, 'S').rect(20, 13, 6, 2, 'G').rect(29, 5, 4, 9, 'N').rect(7, 12, 4, 5, 'N').rect(14, 6, 4, 3, 'P').rect(1, 7, 2, 5, 'N'));
W('snow', 14, 12, g => g.disc(7, 6, 4, 'W').disc(8, 7, 2, 'L'));
// предметы
const I = (n, fn) => Sprites.def('item_' + n, 16, 16, g => { fn(g); g.outline(); });
I('tangerine', g => g.disc(8, 9, 5, 'O').disc(6, 7, 1.5, 'P').rect(8, 2, 1, 3, 'V').rect(9, 2, 4, 2, 'M'));
I('cocoa', g => g.rect(2, 5, 9, 9, 'R').rect(2, 12, 9, 2, 'V').rect(11, 7, 3, 1, 'R').rect(13, 7, 1, 4, 'R').rect(11, 10, 3, 1, 'R').rect(3, 4, 7, 2, 'V').rect(4, 3, 2, 2, 'W').rect(7, 3, 2, 2, 'W'));
I('energy', g => g.rect(4, 3, 7, 11, 'M').rect(4, 2, 7, 1, 'G').rect(4, 14, 7, 1, 'G').rect(9, 3, 2, 11, 'T').art(['..P.', '.PP.', 'PPPP', '.PP.', '.P..'], 5, 6));
I('pelmeni', g => { g.disc(8, 11, 6, 'S', 3).rect(2, 9, 12, 2, 'B'); for (const [x, y] of [[5, 7], [10, 7], [8, 5]]) g.disc(x, y, 2.5, 'I', 2).set(x, y, 'O'); });
I('plaid', g => { g.rect(2, 4, 12, 10, 'T'); for (let i = 2; i < 14; i += 4) g.rect(i, 4, 1, 10, 'P').rect(2, i + 2, 12, 1, 'R'); g.rect(2, 13, 12, 1, 'D'); });
I('petard', g => g.rect(4, 6, 8, 4, 'R').rect(4, 6, 2, 4, 'P').rect(10, 6, 2, 4, 'P').line(12, 6, 14, 3, 'G').set(14, 2, 'P'));
I('ice', g => g.disc(8, 9, 5, 'C').disc(6, 7, 2, 'W').disc(10, 11, 2, 'M').rect(6, 2, 4, 2, 'S').rect(10, 1, 3, 2, 'G'));
I('memory', g => g.rect(2, 3, 12, 11, 'W').rect(3, 4, 10, 7, 'S').disc(6, 7, 2, 'C').disc(10, 8, 2, 'R', 3).set(4, 5, 'P'));
I('gear', g => { g.disc(8, 8, 5, 'Y'); for (let k = 0; k < 8; k++) g.rect(7 + Math.cos(k * 0.785) * 6, 7 + Math.sin(k * 0.785) * 6, 2, 2, 'Y'); g.disc(8, 8, 3.5, 'O').disc(8, 8, 1.6, 'K'); });
I('key', g => g.disc(5, 5, 3, 'Y').disc(5, 5, 1, 'K').line(7, 7, 13, 13, 'Y', 2).rect(12, 9, 2, 2, 'Y').rect(10, 13, 2, 1, 'Y'));
I('crowbar', g => g.line(3, 13, 12, 4, 'R', 2).rect(11, 2, 4, 2, 'R').rect(2, 12, 3, 2, 'G'));
I('bag', g => g.rect(2, 5, 12, 9, 'M').rect(2, 5, 12, 2, 'C').rect(11, 7, 3, 7, 'T').rect(5, 2, 6, 1, 'N').rect(5, 3, 1, 2, 'N').rect(10, 3, 1, 2, 'N').rect(5, 9, 5, 1, 'K'));
I('note', g => g.rect(3, 2, 10, 12, 'W').rect(5, 4, 6, 1, 'S').rect(5, 6, 5, 1, 'S').rect(5, 8, 6, 1, 'S').rect(5, 10, 3, 1, 'R'));
I('gift', g => g.rect(2, 6, 12, 8, 'R').rect(2, 12, 12, 2, 'V').rect(1, 5, 14, 3, 'R').rect(6, 5, 3, 9, 'P').rect(4, 2, 3, 3, 'P').rect(9, 2, 3, 3, 'P'));
I('chip', g => g.rect(3, 3, 10, 10, 'D').rect(5, 5, 6, 6, 'M').rect(1, 5, 2, 1, 'G').rect(1, 9, 2, 1, 'G').rect(13, 5, 2, 1, 'G').rect(13, 9, 2, 1, 'G'));
// снаряды
const S = (n, w, h, fn, o = 1) => Sprites.def('b_' + n, w, h, g => { fn(g); if (o) g.outline(); });
S('snow', 8, 8, g => g.disc(4, 4, 2.4, 'W').set(5, 5, 'L')); S('slice', 9, 7, g => g.disc(4, 3, 3, 'O', 2).rect(2, 3, 5, 1, 'P'));
S('rocket', 16, 8, g => g.rect(3, 2, 8, 4, 'R').rect(11, 3, 3, 2, 'P').rect(1, 1, 3, 6, 'S')); S('shard', 20, 6, g => { for (let x = 0; x < 17; x++) g.rect(1 + x, 1 + x * 0.1, 1, Math.max(1, 4 - x * 0.2), 'C'); g.rect(1, 1, 10, 1, 'W'); });
S('skate', 16, 12, g => g.rect(2, 1, 5, 5, 'I').rect(2, 4, 10, 3, 'I').rect(2, 1, 5, 1, 'R').rect(1, 8, 13, 2, 'C')); S('flake', 7, 7, g => g.rect(3, 0, 1, 7, 'C').rect(0, 3, 7, 1, 'C').rect(1, 1, 5, 5, 'W'), 0);
S('carrot', 14, 8, g => g.rect(1, 3, 3, 1, 'M').rect(1, 5, 2, 1, 'M').rect(3, 2, 5, 4, 'O').rect(8, 3, 4, 2, 'O').rect(3, 5, 5, 1, 'V')); S('ball', 12, 12, g => g.disc(6, 6, 4, 'R').disc(5, 5, 1.5, 'W').rect(5, 0, 2, 2, 'Y'));
S('book', 14, 16, g => g.rect(2, 2, 10, 12, 'T').rect(2, 2, 2, 12, 'D').rect(5, 4, 5, 2, 'P').rect(5, 8, 5, 1, 'C')); S('stalactite', 14, 34, g => { for (let y = 0; y < 31; y++) { const w = Math.ceil((1 - y / 31) * 11); g.rect(7 - w / 2, 1 + y, w, 1, 'G').set(7 - w / 2 + 1, 1 + y, 'W').rect(7 + w * 0.15, 1 + y, w * 0.35, 1, 'B'); } });
S('hand', 16, 60, g => { g.rect(6, 12, 4, 47, 'N').rect(6, 12, 1, 47, 'B'); for (let i = 0; i < 12; i++) g.rect(8 - i * 0.55, 1 + i, i * 1.1 + 1, 1, 'S'); });

// Жители
const NPCS = {
  nura: { name: 'БАБА НЮРА', body: ['T', 'D'], legs: 'V', shoe: 'I', torso: (g, x, y, h) => g.rect(x - 1, y + 2, 4, h - 2, 'W'), head: ['...RRRRRR...', '..RRPRRPRR..', '.RRRRRRRRRR.', '.RRPHHHHHRR.', '.RRHHHHHHHR.', '.RHWWHHHWWR.', '.RHHKHHHKHR.', '.RHHHHOHHHR.', '.RRHHVVVHRR.', '..RRHHHHRR..', '...RRRRRR...'] },
  tik: { name: 'ТИК-ТИХОНЫЧ', body: ['V', 'K'], legs: 'S', shoe: 'N', torso: (g, x, y, h) => { g.rect(x - 1, y, 4, h - 1, 'W').rect(x, y, 2, 4, 'R'); if (h > 5) g.set(x - 2, y + 4, 'Y').set(x - 1, y + 5, 'Y').set(x, y + 5, 'Y'); }, head: ['....GG.GG...', '..GGHHHHGG..', '.GGHHHHHHGG.', '.GHHHHHHHHG.', '.HHYYHHYYHH.', '.HYLKYYLKYH.', '.HHYYHHYYHH.', '.HHHHOOHHHH.', '.HGGGGGGGGH.', '..HGGVVGGH..', '...GGGGGG...'] },
  tolik: { name: 'КУРЬЕР ТОЛИК', body: ['O', 'V'], legs: 'N', shoe: 'I', torso: (g, x, y) => g.rect(x - 4, y + 3, 8, 1, 'P'), head: ['..OOOOOOOO..', '.OOOOOOOOOO.', '.OOOOPPOOOO.', '.VVVVVVVVVVV', '.VHHHHHHHHH.', '.HHNNHHNNHH.', '.HHKHHHHKHH.', '.HHHHHOHHHH.', '..HHHHHHHH..', '..HHHVVHHH..', '...HHHHHH...'] },
  snega: { name: 'СНЕГУРОЧКА', body: ['C', 'M'], legs: 'T', shoe: 'W', hand: 'W', torso: (g, x, y, h) => g.rect(x, y, 2, h, 'W').rect(x - 4, y + h - 2, 8, 2, 'W'), head: ['...CCCCCC...', '..CCMCCMCC..', '.WWWWWWWWWW.', '.LHHHHHHHHL.', '.LHHHHHHHHL.', '.LHSSHHSSHL.', '.LHSSHHSSHL.', '.LHRHHHHRHL.', '.LHHHRRHHHL.', '.LLHHHHHHLL.', '.LL......LL.'] },
  sosed: { name: 'СОСЕД', body: ['D', 'K'], legs: 'N', shoe: 'V', torso: (g, x, y, h) => { for (let i = 0; i < h; i += 3) g.rect(x - 4, y + i, 8, 1, 'R'); }, head: ['...GGGGGG...', '..GGHHHHGG..', '.GHHHHHHHHG.', '.HHHHHHHHHH.', '.HWWWHHWWWH.', '.HHKKHHKKHH.', '.HHHHOOHHHH.', '.WWWWWWWWWW.', '.WWWWVVWWWW.', '.WWWWWWWWWW.', '..WWWWWWWW..', '...WWWWWW...'] },
  dino: { name: 'T-REX' },
};
function npcSprite(id, frame) { const n = `npc_${id}_${frame}`; if (!Sprites.defs[n]) Sprites.def(n, 32, 36, g => paintHero(g, NPCS[id], frame, null)); return n; }
// Враги: летучая мышь, кристальный жук, снеговик-стрелок, ёлочная мина
for (const f of [1, 2]) {
  Sprites.def('mob_bat_' + f, 26, 18, g => { g.disc(13, 9, 4, 'V').rect(10, 3, 2, 3, 'V').rect(15, 3, 2, 3, 'V').set(11, 8, 'P').set(15, 8, 'P').rect(11, 11, 1, 2, 'W').rect(14, 11, 1, 2, 'W'); for (let i = 0; i < 8; i++) { const y = f === 1 ? 8 - i * 0.7 : 7 + i * 0.7; g.rect(9 - i, y, 1, 5 - i * 0.3, 'V').rect(17 + i, y, 1, 5 - i * 0.3, 'V'); } g.outline(); });
  Sprites.def('mob_beetle_' + f, 26, 18, g => { g.disc(13, 11, 9, 'N', 5).disc(11, 10, 6, 'S', 3); for (const [x, h, c] of [[7, 5, 'T'], [12, 8, 'M'], [17, 6, 'T']]) for (let y = 0; y < h; y++) g.rect(x - y / 3, 8 - h + y, y * 0.7 + 1, 1, c); g.rect(3, 11, 2, 2, 'R'); for (let i = 0; i < 3; i++) g.rect(7 + i * 5 + (f === 1 ? 0 : 1), 15, 2, 2, 'K'); g.outline(); });
  Sprites.def('mob_gunman_' + f, 26, 34, g => { g.disc(13, 25, 8, 'W', 7).disc(13, 13, 5.5, 'W').disc(16, 27, 4, 'L', 4).rect(7, 2, 12, 5, 'V').rect(4, 7, 18, 2, 'V').rect(7, 5, 12, 2, 'Y').rect(8, 11, 3, 1, 'K').rect(14, 11, 3, 1, 'K').rect(9, 12, 2, 2, 'R').rect(14, 12, 2, 2, 'R').rect(4, 14, 7, 2, 'O').rect(8, 18, 11, 2, 'R').rect(f === 1 ? 2 : 0, 22, 7, 2, 'S').outline(); });
  Sprites.def('mob_mine_' + f, 18, 24, g => g.rect(7, 1, 4, 5, 'Y').disc(9, 14, 7, 'R').disc(7, 12, 2, f === 1 ? 'W' : 'P').rect(3, 14, 13, 2, f === 1 ? 'P' : 'R').rect(3, 18, 12, 1, 'V').outline());
  Sprites.def('boss_dino_' + (f === 1 ? 'idle_1' : 'idle_2'), 84, 88, g => {
    const a = ['...........XXXXXXXX.', '..........XXXXXXXXXX', '..........XX.XXXXXXX', '..........XXXXXXXXXX', '..........XXXXXXXXXX', '..........XXXXX.....', '..........XXXXXXXX..', 'X........XXXXX......', 'X......XXXXXXX......', 'XX....XXXXXXXXXX....', 'XXX..XXXXXXXXX.X....', 'XXXXXXXXXXXXXX......', 'XXXXXXXXXXXXX.......', '.XXXXXXXXXXX........', '..XXXXXXXXXX........', '...XXXXXXXX.........', '....XXXXXX..........'].concat(f === 1 ? ['.....XX.XX..........', '.....X...X..........', '.....XX..XX.........'] : ['.....XX.XX..........', '.....XX..X..........', '.........XX.........']);
    a.forEach((row, y) => [...row].forEach((c, x) => { if (c === 'X') g.rect(82 - x * 4 - 3, 4 + y * 4, 4, 4, (x + y) % 5 === 0 ? 'B' : 'G').rect(82 - x * 4 - 3, 4 + y * 4, 4, 1, 'L'); })); g.outline();
  });
}
Sprites.def('trap', 24, 10, g => { g.rect(2, 6, 20, 3, 'S'); for (let x = 3; x < 21; x += 3) g.rect(x, 2, 1, 5, 'I'); g.rect(10, 5, 4, 2, 'R').outline(); });
Sprites.def('target_heart', 12, 12, g => g.art(['.RR...RR.', 'RWRR.RRRR', 'RRRRRRRRR', '.RRRRRRV.', '..RRRRV..', '...RRV...', '....V....'], 1, 2).outline());
Sprites.def('door_wood', 30, 44, g => g.rect(2, 2, 26, 42, 'V').rect(5, 5, 20, 39, 'O').rect(8, 8, 14, 13, 'V').rect(8, 25, 14, 14, 'V').rect(9, 9, 12, 11, 'O').rect(9, 26, 12, 12, 'O').disc(22, 24, 1.5, 'P').rect(1, 1, 28, 3, 'W').outline());
Sprites.def('door_metal', 30, 44, g => g.rect(2, 2, 26, 42, 'N').rect(5, 5, 20, 39, 'S').rect(8, 9, 14, 8, 'B').rect(8, 28, 14, 2, 'N').rect(20, 22, 3, 5, 'P').outline());
Sprites.def('door_tower', 40, 56, g => g.disc(20, 20, 18, 'B', 18).rect(2, 20, 37, 36, 'B').disc(20, 21, 14, 'V', 14).rect(6, 21, 29, 35, 'V').rect(20, 8, 1, 48, 'K').rect(6, 28, 29, 2, 'Y').rect(6, 44, 29, 2, 'Y').disc(16, 37, 1.5, 'P').disc(25, 37, 1.5, 'P').outline());
Sprites.def('hatch', 40, 14, g => g.rect(2, 4, 36, 9, 'V').rect(4, 5, 32, 6, 'O').rect(12, 5, 1, 6, 'V').rect(22, 5, 1, 6, 'V').rect(16, 7, 6, 2, 'G').outline());
Sprites.def('hatch_boards', 40, 16, g => g.line(3, 4, 34, 9, 'O', 4).line(3, 11, 34, 5, 'O', 4).set(5, 6, 'G').set(33, 7, 'G').outline());
Sprites.def('arrow_exit', 14, 16, g => g.rect(5, 1, 4, 8, 'P').art(['PPPPPPPPPP', '.PPPPPPPP.', '..PPPPPP..', '...PPPP...', '....PP....'], 2, 8).outline());
for (const id of ['nura', 'tik', 'tolik', 'snega', 'sosed']) for (const f of ['idle_1', 'run_1']) npcSprite(id, f);
Sprites.def('icon_gift', 11, 11, g => g.rect(1, 4, 9, 6, 'R').rect(1, 8, 9, 2, 'V').rect(4, 3, 3, 7, 'P').rect(2, 1, 2, 2, 'P').rect(7, 1, 2, 2, 'P').outline());
[['R', 'V', 'P'], ['S', 'N', 'I'], ['O', 'V', 'P'], ['M', 'T', 'R']].forEach(([c, s, b], i) => Sprites.def('gift_0' + (i + 1), 15, 16, g => g.rect(2, 6, 11, 9, c).rect(2, 6, 2, 9, s).rect(2, 13, 11, 2, s).rect(1, 5, 13, 3, c).rect(1, 7, 13, 1, s).rect(6, 5, 3, 10, b).rect(3, 2, 3, 2, b).rect(9, 2, 3, 2, b).rect(5, 3, 5, 2, b).outline()));
