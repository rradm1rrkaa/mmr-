// Спрайты мобов и снарядов
for (const f of [1, 2]) {
  Sprites.def('mob_slime_' + f, 22, 18, g => {
    const s = f === 2 ? 2 : 0;
    g.disc(10, 11 - s / 2, 8 - s / 2, 'W', 5 + s).rect(4, 14, 13, 2, 'L').rect(14, 8, 3, 5, 'L');
    g.rect(5, 8 - s, 3, 1, 'K').rect(12, 8 - s, 3, 1, 'K').rect(7, 9 - s, 2, 2, 'R').rect(12, 9 - s, 2, 2, 'R').rect(8, 13 - s, 5, 1, 'K').set(9, 14 - s, 'K').set(11, 14 - s, 'K');
    g.outline();
  });
  Sprites.def('mob_penguin_' + f, 20, 24, g => {
    g.disc(10, 13, 6, 'N', 9).disc(9, 15, 4, 'W', 6).disc(10, 6, 5, 'N', 4).rect(5, 6, 5, 3, 'W').set(7, 6, 'K').rect(2, 7, 4, 2, 'O');
    g.rect(5, 1, 10, 3, 'R').rect(5, 3, 10, 1, 'W').rect(14, 2, 3, 3, 'W');
    g.rect(15, 11 + f, 2, 6, 'N').rect(f === 1 ? 4 : 6, 21, 4, 2, 'O').rect(f === 1 ? 11 : 9, 21, 4, 2, 'O').outline();
  });
  Sprites.def('mob_crow_' + f, 26, 20, g => {
    g.disc(14, 11, 7, 'N', 4).disc(7, 9, 4, 'N', 4).rect(0, 9, 4, 2, 'Y').rect(5, 7, 2, 2, 'R').rect(20, 9, 5, 3, 'K').rect(10, 13, 7, 2, 'S');
    for (let i = 0; i < 7; i++) g.rect(11 + i * 0.5, f === 1 ? 8 - i : 12 + i, 8 - i, 1, i > 3 ? 'S' : 'N');
    g.outline();
  });
  Sprites.def('mob_courier_' + f, 34, 34, g => {
    g.line(5, 29, 26, 29, 'G', 2).line(6, 29, 9, 14, 'G', 2).rect(4, 14, 7, 2, 'K');
    g.disc(6, 30, 2.5, f === 1 ? 'S' : 'B').disc(26, 30, 2.5, f === 1 ? 'B' : 'S').set(6, 30, 'W').set(26, 30, 'W');
    g.rect(14, 23, 3, 6, 'N').rect(18, 23, 3, 6, 'K').rect(13, 14, 8, 10, 'O').rect(18, 14, 3, 10, 'V').rect(8, 16, 6, 2, 'O');
    g.rect(21, 11, 11, 12, 'M').rect(21, 11, 11, 2, 'C').rect(29, 13, 3, 10, 'T').rect(23, 16, 5, 1, 'K').rect(23, 18, 4, 1, 'K');
    g.rect(12, 6, 9, 8, 'H').rect(11, 3, 11, 5, 'O').rect(10, 7, 6, 1, 'V').rect(13, 9, 1, 2, 'K').rect(12, 12, 5, 1, 'K').outline();
  });
}
Sprites.def('mob_penguin_slide', 26, 14, g => {
  g.disc(14, 7, 10, 'N', 4).rect(6, 9, 15, 2, 'W').disc(5, 6, 4, 'N', 4).rect(0, 7, 3, 2, 'O').set(4, 5, 'W').rect(4, 1, 6, 2, 'R').rect(22, 5, 3, 1, 'O').rect(22, 8, 3, 1, 'O').outline();
});
Sprites.def('shot_snowball', 8, 8, g => g.disc(4, 4, 2.4, 'W').set(5, 5, 'L').outline());
