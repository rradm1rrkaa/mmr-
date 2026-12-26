// Боссы, их снаряды, темница и дверь
for (const pose of ['idle_1', 'idle_2', 'attack', 'tired']) {
  const b = pose === 'idle_2' ? 1 : 0, atk = pose === 'attack', tired = pose === 'tired';
  Sprites.def('boss_dushnila_' + pose, 64, 66, g => {
    const y = b + (tired ? 3 : 0);
    g.disc(32, 48, 17, 'W', 15).rect(20, 60, 24, 2, 'L').disc(40, 50, 8, 'I', 10).disc(37, 47, 10, 'W', 11);
    g.disc(31, 23 + y, 13, 'W', 12).disc(39, 26 + y, 4, 'I', 7);
    // очки, брови, рот
    for (const x of [18, 30]) { g.rect(x, 18 + y, 10, 8, 'K').rect(x + 1, 19 + y, 8, 6, tired ? 'L' : 'C').rect(x + (tired ? 3 : 2), 21 + y, 3, 3, 'K').set(x + 6, 20 + y, 'W'); }
    g.rect(28, 20 + y, 2, 2, 'K').rect(40, 20 + y, 5, 1, 'K');
    g.line(18, 15 + y + (tired ? 0 : -1), 26, 16 + y, 'K', 2).line(31, 16 + y, 39, 14 + y, 'K', 2);
    g.rect(12, 26 + y, 14, 2, 'O').rect(14, 28 + y, 10, 1, 'V');
    if (atk) g.rect(22, 30 + y, 9, 4, 'V').rect(23, 32 + y, 7, 2, 'R'); else g.rect(22, 31 + y, 8, 1, 'K').set(tired ? 21 : 30, 30 + y, 'K');
    // цилиндр и галстук
    g.rect(22, 1 + y, 20, 10, 'N').rect(17, 10 + y, 30, 3, 'N').rect(22, 7 + y, 20, 3, 'V').rect(24, 2 + y, 3, 5, 'S');
    g.rect(27, 35 + y, 9, 4, 'R').rect(30, 39 + y, 4, 12, 'R').rect(29, 48 + y, 6, 3, 'V');
    // руки-ветки и книга «Факты»
    const a = atk ? -16 : tired ? 8 : 0;
    g.line(16, 44, 5, 38 + a, 'V', 2).line(6, 38 + a, 2, 35 + a, 'V').line(6, 38 + a, 3, 41 + a, 'V');
    g.line(47, 44, 56, 42 + (atk ? -8 : 0), 'V', 2);
    g.rect(51, 32 + (atk ? -8 : 0), 11, 13, 'T').rect(51, 32 + (atk ? -8 : 0), 2, 13, 'D').rect(55, 35 + (atk ? -8 : 0), 5, 2, 'P').rect(55, 39 + (atk ? -8 : 0), 5, 1, 'C');
    g.outline();
  });
  Sprites.def('boss_troll_' + pose, 72, 66, g => {
    const y = b + (tired ? 4 : 0), a = atk ? -14 : 0;
    g.rect(22, 52, 10, 12, 'D').rect(42, 52, 10, 12, 'D').rect(19, 61, 14, 4, 'T').rect(40, 61, 14, 4, 'T');
    g.disc(37, 40 + y / 2, 21, 'T', 17).disc(31, 42 + y / 2, 13, 'M', 12).disc(48, 44 + y / 2, 9, 'D', 11);
    g.rect(18, 50 + y / 2, 38, 5, 'V').rect(32, 49 + y / 2, 8, 7, 'Y').rect(34, 51 + y / 2, 4, 3, 'V');
    g.disc(35, 19 + y, 17, 'T', 13).disc(30, 19 + y, 12, 'M', 11);
    g.line(20, 9 + y, 14, 1 + y, 'I', 4).line(48, 9 + y, 55, 1 + y, 'I', 4).set(15, 0 + y, 'W');
    g.rect(20, 14 + y, 8, tired ? 2 : 6, 'P').rect(35, 14 + y, 8, tired ? 2 : 6, 'P').rect(22, 15 + y, 3, tired ? 1 : 5, 'R').rect(37, 15 + y, 3, tired ? 1 : 5, 'R');
    g.line(18, 10 + y, 28, 14 + y, 'D', 3).line(35, 14 + y, 45, 10 + y, 'D', 3);
    g.disc(27, 22 + y, 5, 'C', 3);
    g.rect(16, 26 + y, 30, atk ? 8 : 4, 'X').rect(18, 24 + y, 3, 5, 'W').rect(41, 24 + y, 3, 5, 'W');
    for (let i = 22; i < 41; i += 5) g.rect(i, 26 + y, 3, 2, 'W');
    // кулаки
    g.line(18, 36 + y / 2, 8, 48 + a * 1.8, 'T', 6).disc(9, 51 + a * 1.8, 7, 'M', 6).rect(4, 53 + a * 1.8, 9, 2, 'T');
    g.line(54, 36 + y / 2, 62, 47 + a, 'D', 6).disc(63, 50 + a, 7, 'T', 6);
    for (const [x, q] of [[25, 36], [31, 40], [44, 35], [50, 41]]) g.rect(x, q, 4, 2, 'C');
    g.outline();
  });
  Sprites.def('boss_ded_' + pose, 72, 76, g => {
    const y = b + (tired ? 4 : 0);
    // посох
    const sx = atk ? 6 : 10, sy = atk ? 0 : 8;
    g.line(sx + 2, sy + 8, atk ? 14 : 12, 72, 'O', 2).disc(sx + 3, sy + 5, 5, 'C').disc(sx + 3, sy + 5, 2, 'W').rect(sx + 2, sy - 2, 2, 14, 'C').rect(sx - 4, sy + 4, 14, 2, 'C');
    // шуба
    for (let i = 0; i < 38; i++) { const w = 11 + i * 0.32; g.rect(38 - w, 35 + i, w * 2, 1, 'S').rect(38 + w * 0.35, 35 + i, w * 0.65, 1, 'N').rect(38 - w, 35 + i, 2, 1, 'B'); }
    g.rect(15, 70, 47, 5, 'W').rect(15, 73, 47, 2, 'L').rect(35, 40, 6, 32, 'W').rect(39, 40, 2, 32, 'L').rect(21, 53, 34, 4, 'V').rect(35, 52, 7, 6, 'Y');
    for (const [a, q] of [[24, 62], [28, 48], [49, 63], [47, 47]]) g.rect(a, q, 3, 3, 'C').set(a + 1, q + 1, 'W');
    // лицо и борода
    g.rect(27, 17 + y, 22, 14, 'G').rect(27, 17 + y, 14, 12, 'L');
    g.rect(29, 21 + y, 5, tired ? 1 : 3, 'P').rect(39, 21 + y, 5, tired ? 1 : 3, 'P').rect(30, 21 + y, 2, tired ? 1 : 3, 'R').rect(40, 21 + y, 2, tired ? 1 : 3, 'R');
    g.line(27, 17 + y, 34, 20 + y, 'W', 2).line(39, 20 + y, 46, 17 + y, 'W', 2).disc(36, 25 + y, 2.5, 'B', 2);
    g.disc(37, 34 + y, 13, 'W', 9);
    for (let i = 0; i < 6; i++) { const x = 26 + i * 4; g.rect(x, 40 + y, 3, 4 + (i % 3) * 3, i > 3 ? 'L' : 'W').rect(x + 1, 44 + y + (i % 3) * 3, 1, 3, 'C'); }
    if (atk) g.rect(33, 30 + y, 8, 5, 'V'); else g.rect(33, 31 + y, 7, 1, 'S');
    // шапка с сосульками
    g.disc(38, 12 + y, 13, 'S', 10).disc(45, 12 + y, 6, 'N', 8).rect(24, 13 + y, 28, 5, 'W').rect(24, 16 + y, 28, 2, 'L').disc(39, 2 + y, 4, 'W', 3);
    for (let i = 25; i < 52; i += 5) g.rect(i, 18 + y, 1, 2 + i % 3, 'C');
    // рукава и варежки
    g.line(27, 40, atk ? 16 : 18, atk ? 26 : 44, 'S', 6).rect(atk ? 9 : 10, atk ? 22 : 42, 9, 8, 'R').rect(atk ? 16 : 18, atk ? 23 : 43, 3, 8, 'W');
    g.line(50, 40, 57, atk ? 34 : 50, 'N', 6).rect(57, atk ? 30 : 50, 8, 7, 'V').rect(55, atk ? 31 : 48, 8, 3, 'W');
    g.outline();
  });
}
Sprites.def('shot_bigsnow', 16, 16, g => g.disc(8, 8, 6, 'W').disc(10, 10, 3, 'L').outline());
Sprites.def('shot_icicle', 12, 26, g => { for (let y = 0; y < 23; y++) { const w = Math.ceil((1 - y / 23) * 9); g.rect(6 - w / 2, 1 + y, w, 1, 'C').rect(6 + w * 0.1, 1 + y, w * 0.4, 1, 'M').set(6 - w / 2 + 1, 1 + y, 'W'); } g.outline(); });
Sprites.def('shot_wave', 18, 18, g => { g.art(['.....WW.......', '...WWCCW......', '..WCCCCCW.....', '..WCCMMCCW....', '.WCCMMMMCCW...', '.WCMMTTMMCCW..', 'WCCMTTTTMMCCW.', 'WCMMTTTTTMMCCW'], 2, 9); g.outline(); });
Sprites.def('shot_dislike', 18, 18, g => g.rect(2, 3, 4, 8, 'S').rect(6, 2, 9, 9, 'R').rect(6, 9, 9, 2, 'V').rect(8, 10, 4, 6, 'R').rect(11, 10, 1, 6, 'V').rect(12, 5, 3, 1, 'V').rect(12, 8, 3, 1, 'V').outline());
Sprites.def('shot_star', 12, 12, g => g.rect(5, 1, 2, 10, 'C').rect(1, 5, 10, 2, 'C').rect(3, 3, 6, 6, 'M').rect(5, 5, 2, 2, 'W').outline());
Sprites.def('dungeon_door', 58, 70, g => {
  g.disc(29, 30, 27, 'S', 28).rect(2, 30, 55, 40, 'S').disc(29, 33, 19, 'K', 20).rect(10, 33, 39, 37, 'K');
  for (let y = 4; y < 70; y += 9) for (let x = (y % 2) * 6; x < 58; x += 12) if (g.get(x, y) === PAL.S) g.rect(x, y, 1, 7, 'N');
  for (let y = 11; y < 70; y += 9) for (let x = 0; x < 58; x++) if (g.get(x, y) === PAL.S) g.set(x, y, 'N');
  g.disc(29, 34, 17, 'V', 18).rect(12, 34, 35, 36, 'V');
  for (let x = 16; x < 46; x += 6) for (let y = 16; y < 70; y++) if (g.get(x, y) === PAL.V) g.set(x, y, 'K');
  g.rect(12, 38, 35, 3, 'G').rect(12, 58, 35, 3, 'G').disc(40, 50, 2.5, 'Y').rect(22, 26, 15, 9, 'K').rect(24, 26, 1, 9, 'G').rect(28, 26, 1, 9, 'G').rect(32, 26, 1, 9, 'G');
  g.rect(12, 1, 34, 4, 'W').rect(4, 8, 8, 4, 'W').rect(46, 8, 8, 4, 'W').rect(18, 0, 22, 3, 'W');
  // череп в шапке над входом
  g.rect(25, 6, 9, 7, 'W').rect(26, 8, 2, 2, 'K').rect(31, 8, 2, 2, 'K').rect(27, 13, 5, 1, 'W').rect(24, 4, 11, 3, 'R').rect(24, 6, 11, 1, 'I');
  g.outline();
});
Sprites.def('dungeon_bg', VIEW_W, VIEW_H, g => {
  const r = rng(9);
  g.rect(0, 0, VIEW_W, VIEW_H, 'N');
  for (let y = 0; y < GROUND; y += 12) {
    g.rect(0, y, VIEW_W, 1, 'K');
    for (let x = (y / 12 % 2) * 13; x < VIEW_W; x += 26) { g.rect(x, y, 1, 12, 'K'); if (r() < 0.2) g.rect(x + 1, y + 1, 25, 11, r() < 0.5 ? '#333c66' : '#242b4a'); if (r() < 0.3) g.rect(x + 4, y + 3, 6, 1, 'S'); }
  }
  for (const x of [118, 266]) { g.disc(x, 62, 17, 'K', 18).rect(x - 17, 62, 35, 30, 'K').disc(x, 63, 14, 'B', 15).rect(x - 14, 63, 29, 26, 'B').rect(x - 14, 78, 29, 11, 'W').disc(x + 3, 58, 4, 'P'); for (const i of [-9, 0, 9]) g.rect(x + i, 46, 2, 45, 'K'); g.rect(x - 14, 68, 29, 2, 'K').rect(x - 18, 90, 37, 3, 'W'); }
  for (const x of [0, 370]) g.rect(x, 0, 14, GROUND, 'S').rect(x + (x ? 0 : 12), 0, 2, GROUND, 'K');
  for (let y = 8; y < GROUND; y += 16) for (const x of [0, 370]) g.rect(x, y, 14, 1, 'N');
  for (let x = 14; x < 370; x += 9) { const h = 4 + r() * 12; for (let y = 0; y < h; y++) g.rect(x + y * 0.3, y, 7 - 7 * y / h, 1, y < 3 ? 'W' : 'G'); }
  g.rect(0, GROUND - 1, VIEW_W, 40, 'S').rect(0, GROUND - 1, VIEW_W, 2, 'I');
  for (let y = GROUND + 9; y < VIEW_H; y += 10) g.rect(0, y, VIEW_W, 1, 'K');
  for (let x = 0; x < VIEW_W; x += 24) g.rect(x, GROUND + 1, 1, 9, 'K').rect(x + 12, GROUND + 10, 1, 9, 'K').rect(x, GROUND + 20, 1, 9, 'K').rect(x + 3, GROUND + 2, 8, 1, 'B');
});
if (typeof module !== 'undefined') globalThis.BOSS_ART = true;
