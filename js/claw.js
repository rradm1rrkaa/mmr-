// Хватайка: автомат с клешнёй. Вытянул подарок, внутри вещь по шансам редкости.
// Удержит клешня или нет, решает только точность: никакой скрытой подкрутки.
const CLAW_PRICE = 30, CLAW = { x0: 160, x1: 320, y0: 22, y1: 178, hole: 290, wall: 126, rail: 32, start: 180, r: 9.5, hold: 5, reach: 12, count: 13 };
[['R', 'V', 'P'], ['M', 'T', 'W'], ['Y', 'O', 'R'], ['#b06cf0', '#4f2c86', 'P'], ['B', 'S', 'W']].forEach(([c, s, b], i) => Sprites.def('claw_gift_' + i, 20, 20, g => g.rect(2, 7, 16, 11, c).rect(2, 7, 2, 11, s).rect(2, 16, 16, 2, s).rect(1, 6, 18, 4, c).rect(1, 9, 18, 1, s).rect(8, 6, 4, 12, b).rect(4, 2, 4, 4, b).rect(12, 2, 4, 4, b).rect(5, 3, 2, 2, s).rect(13, 3, 2, 2, s).rect(8, 4, 4, 2, b).outline()));
Sprites.def('claw_machine', 46, 68, g => {
  g.rect(2, 8, 42, 58, 'R').rect(2, 8, 4, 58, 'V').rect(40, 8, 4, 58, 'V').rect(4, 1, 38, 9, 'P').rect(4, 8, 38, 2, 'Y').rect(6, 12, 34, 30, 'N'); for (let i = 0; i < 6; i++) g.rect(7 + i * 6, 3, 3, 3, i % 2 ? 'R' : 'W');
  g.rect(6, 14, 34, 1, 'G').rect(12, 14, 1, 9, 'L').line(12, 23, 9, 28, 'L').line(12, 23, 15, 28, 'L').rect(6, 39, 34, 3, 'W'); for (const [x, y, c] of [[8, 35, 'M'], [13, 35, 'Y'], [18, 36, 'R'], [23, 35, 'M'], [15, 31, 'B']]) g.rect(x, y, 5, 5, c).rect(x + 2, y, 1, 5, 'W');
  g.rect(31, 28, 1, 14, 'G').rect(6, 44, 34, 20, 'V').disc(14, 53, 4, 'P').rect(23, 50, 2, 7, 'I').rect(21, 52, 6, 3, 'I').rect(31, 47, 7, 14, 'K').rect(4, 64, 6, 2, 'K').rect(36, 64, 6, 2, 'K').outline();
});
class Claw {
  constructor(w) {
    Object.assign(this, { w, t: 0, st: 'idle', tx: CLAW.start, vx: 0, ang: 0, av: 0, L: 26, open: 1, held: null, slip: 0, gifts: [], wake: 3, msg: null, wins: [], paid: null, chute: null, dir: 0, push: 0, tick: 0 });
    while (this.gifts.length < CLAW.count) this.addGift(170 + Math.random() * 110, 60 + Math.random() * 90); for (let i = 0; i < 180; i++) this.physics(1 / 60);
  }
  addGift(x, y) { this.gifts.push({ x, y, px: x, py: y, c: Math.floor(Math.random() * 5) }); this.wake = 3; }
  get head() { return [this.tx + Math.sin(this.ang) * this.L, CLAW.rail + Math.cos(this.ang) * this.L]; }
  say(s, c = 'P') { this.msg = { s, c, t: 2.6 }; }
  // куча подарков: круги, которые расталкивают друг друга
  physics(dt) {
    const C = CLAW, r = C.r, G = this.gifts;
    for (const g of G) { if (g === this.held) { g.px = g.x; g.py = g.y; continue; } const vx = (g.x - g.px) * 0.97, vy = (g.y - g.py) * 0.99; g.px = g.x; g.py = g.y; g.x += vx; g.y += vy + 620 * dt * dt; }
    for (let k = 0; k < 6; k++) {
      for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) { const a = G[i], b = G[j]; let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= r * 2) continue; if (!d) { dx = 0.1; d = 0.1; } const o = (r * 2 - d) / d, wa = a === this.held ? 0 : b === this.held ? 1 : 0.5; a.x -= dx * o * wa; a.y -= dy * o * wa; b.x += dx * o * (1 - wa); b.y += dy * o * (1 - wa); }
      for (const g of G) {
        if (g === this.held) continue; const deep = g.y + r > C.wall; if (g.free && deep && g.x <= C.hole) g.free = false; if (!g.free) g.x = Math.min(g.x, C.hole - r);   // к лотку пускаем только то, что держала клешня
        if (g.x > C.hole) { g.x = Math.min(g.x, C.x1 - r); if (deep) g.x = Math.max(g.x, C.hole + r); } else { g.x = Math.max(g.x, C.x0 + r); if (deep) g.x = Math.min(g.x, C.hole - r); if (g.y > C.y1 - 5 - r) { g.y = C.y1 - 5 - r; g.px += (g.x - g.px) * 0.35; } }
      }
    }
  }
  pay() { const d = Save.data; if (d.tokens > 0) { d.tokens--; this.paid = 'token'; } else if (d.bank >= CLAW_PRICE) { d.bank -= CLAW_PRICE; this.paid = 'gifts'; } else { this.say('НУЖНО ' + CLAW_PRICE + ' ПОДАРКОВ', 'R'); Game.sfx('no'); return false; } Save.store(); return true; }
  press() {
    this.push = 0.15; if (this.st === 'idle') { if (!this.pay()) return; this.st = 'play'; this.msg = null; Game.sfx('buy'); while (this.gifts.length < CLAW.count) this.addGift(180 + Math.random() * 95, 40 - this.gifts.length); return; }
    if (this.st === 'play') { this.st = 'down'; this.paid = null; this.vx = 0; Game.sfx('click'); }
  }
  leave() {
    if (this.st !== 'idle' && this.st !== 'play') return; if (this.st === 'play') { if (this.paid === 'token') Save.data.tokens++; else Save.data.bank += CLAW_PRICE; Save.store(); }   // клешню не опускал: плата возвращается
    Game.pop(); if (this.w) { this.w.player.refresh(); Story.save(this.w); }
  }
  slide(to, dt, v) { const d = to - this.tx; this.vx = Math.sign(d) * v; if (Math.abs(d) <= v * dt) { this.tx = to; this.vx = 0; return true; } this.tx += this.vx * dt; return false; }
  update(dt) {
    this.t += dt; this.push -= dt; if (this.msg && (this.msg.t -= dt) <= 0) this.msg = null; const C = CLAW, m = Input.mouse, was = this.vx;
    if (Input.pressed('pause') || (Input.click && inRect(Input.click, C.back))) { this.leave(); if (Game.top !== this) return; }
    const pad = Input.ptr && Math.abs(m.y - 218) < 22 && Math.abs(m.x - 252) < 24; this.dir = (Input.down('right') || (pad && m.x > 256) ? 1 : 0) - (Input.down('left') || (pad && m.x < 248) ? 1 : 0);
    if (Input.pressed('ok') || Input.pressed('use') || Input.pressed('down') || (Input.click && Math.hypot(Input.click.x - 192, Input.click.y - 218) < 21)) this.press();
    if (this.st === 'play') { this.vx += clamp(this.dir * 62 - this.vx, -320 * dt, 320 * dt); this.tx += this.vx * dt; if (this.tx < C.x0 + 11 || this.tx > C.hole - 8) { this.tx = clamp(this.tx, C.x0 + 11, C.hole - 8); this.vx = 0; } }
    if (Math.abs(this.vx) > 5 || ['down', 'up'].includes(this.st)) if ((this.tick -= dt) <= 0) { this.tick = 0.13; Game.sfx('step'); }
    // качка троса
    const damp = this.st === 'play' ? 1.6 : 5; this.av += (-11 * Math.sin(this.ang) - (this.vx - was) / dt / this.L * 0.32 - this.av * damp) * dt; this.ang = clamp(this.ang + this.av * dt, -0.5, 0.5);
    const [hx, hy] = this.head;
    if (this.st === 'down') {
      this.L += 78 * dt; const hit = this.gifts.some(g => g.x < C.hole && Math.abs(g.x - hx) < C.reach + 2 && g.y - hy <= 16); if (hit || hy + 21 >= C.y1 - 5) { this.st = 'close'; this.ct = 0; }
    } else if (this.st === 'close') {
      this.ct += dt; this.open = Math.max(0, 1 - this.ct / 0.3); if (this.ct > 0.42) { const g = this.gifts.filter(q => q.x < C.hole && Math.abs(q.x - hx) <= C.reach && Math.abs(q.y - hy - 15) < 9).sort((a, b) => Math.abs(a.x - hx) - Math.abs(b.x - hx))[0]; this.st = 'up'; if (g) { this.held = g; g.free = true; this.off = Math.abs(g.x - hx); this.slip = this.off <= C.hold ? Infinity : 0.25 + (C.reach - this.off) / (C.reach - C.hold) * 0.75; Game.sfx('pickup'); } else { this.say('МИМО. ЦЕЛЬСЯ В СЕРЕДИНУ ПОДАРКА', 'L'); Game.sfx('empty'); } this.wake = 3; }
    } else if (this.st === 'up') { this.L = Math.max(26, this.L - 78 * dt); if (this.L <= 26) this.st = this.held ? 'carry' : 'back'; }
    else if (this.st === 'carry') { if (!this.held) this.st = 'back'; else if (this.slide(305, dt, 70)) { this.held = null; this.open = 1; this.wake = 3; this.st = 'drop'; this.ct = 0; Game.sfx('click'); } }
    else if (this.st === 'drop') { this.ct += dt; if (this.ct > 3) this.st = 'back'; }
    else if (this.st === 'chute') { this.ct += dt; if (this.ct > 0.75) { this.st = 'back'; const c = this.chute.c; this.chute = null; Game.push(new BoxOpen(false, { art: 'claw_gift_' + c, name: 'ПОДАРОК ИЗ ХВАТАЙКИ', roll: () => { const g = Meta.roll(false); this.wins.unshift(g); this.wins.length = Math.min(3, this.wins.length); return g; } })); return; } }
    else if (this.st === 'back') { this.open = Math.min(1, this.open + dt * 3); if (this.slide(C.start, dt, 95)) this.st = 'idle'; }
    if (this.held) { const [x, y] = this.head; this.held.x += (x - this.held.x) * 0.35; this.held.y += (y + 15 - this.held.y) * 0.35; this.wake = 3; if ((this.slip -= dt) <= 0) { this.held = null; this.open = 0.6; Game.sfx('no'); this.say('СОСКОЛЬЗНУЛ! ВЗЯЛ НЕ ПО ЦЕНТРУ', 'R'); } }
    if (this.wake > 0) { this.wake -= dt; this.physics(dt); }
    const out = this.gifts.find(g => g.free && g.x > C.hole && g.y > C.y1 + 14); if (out) { this.gifts.splice(this.gifts.indexOf(out), 1); this.chute = out; this.held = null; this.st = 'chute'; this.ct = 0; Game.sfx('stomp'); }
  }
  draw(ctx) {
    const C = CLAW, d = Save.data, B = (x, y, w, h, c) => UI.box(ctx, x, y, w, h, c), blink = Math.floor(this.t * 4); UI.dim(ctx, 0.82);
    // корпус
    B(147, 0, 186, 268, 'K'); B(149, 2, 182, 264, 'R'); B(149, 2, 5, 264, 'V'); B(326, 2, 5, 264, 'V'); B(149, 262, 182, 4, 'V'); B(154, 3, 172, 14, 'K'); B(155, 4, 170, 12, 'N'); for (let i = 0; i < 9; i++) for (const s of [0, 1]) B(s ? 319 - i * 5 : 158 + i * 5, 8, 3, 3, (i + blink) % 2 ? 'P' : 'O'); Font.draw(ctx, 'ХВАТАЙКА', 240, 7, { align: 'center', color: 'P', shadow: 'R' });
    B(C.x0 - 3, C.y0 - 3, 166, 162, 'K'); B(C.x0 - 2, C.y0 - 2, 164, 160, 'G');
    // витрина
    ctx.save(); ctx.beginPath(); ctx.rect(C.x0, C.y0, 160, 156); ctx.clip(); ctx.fillStyle = PAL.N; ctx.fillRect(C.x0, C.y0, 160, 156); for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#313a62' : '#2b3357'; ctx.fillRect(C.x0 + i * 20, C.y0, 20, 156); } for (let i = 0; i < 22; i++) B(C.x0 + (i * 47) % 160, C.y0 + ((i * 31 + this.t * 9) % 150), 1, 1, 'L');
    B(C.x0, C.y1 - 7, C.hole - C.x0, 7, 'W'); B(C.x0, C.y1 - 3, C.hole - C.x0, 3, 'I'); B(C.hole + 2, C.y1 - 36, 28, 36, 'X'); B(C.x0, C.rail - 3, 160, 3, 'G'); B(C.x0, C.rail, 160, 1, 'K');
    const gift = g => Sprites.draw(ctx, 'claw_gift_' + g.c, g.x, g.y + 10); for (const g of this.gifts) if (g !== this.held) gift(g);
    // клешня: каретка, трос, две лапы, как на схеме
    const [hx, hy] = this.head, n = Math.ceil(this.L), o = this.open; for (let i = 0; i <= n; i++) B(this.tx + (hx - this.tx) * i / n - 1, C.rail + (hy - C.rail) * i / n, 2, 1, i % 4 < 2 ? 'I' : 'G'); B(this.tx - 10, C.rail - 5, 20, 8, 'K'); B(this.tx - 9, C.rail - 4, 18, 6, 'Y'); B(this.tx - 9, C.rail - 4, 18, 1, 'P'); if (this.held) gift(this.held);
    for (const [pad, c] of [[1, 'K'], [0, 'L']]) for (const s of [-1, 1]) { const seg = (x0, y0, x1, y1) => { const q = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i <= q; i++) B(hx + s * (x0 + (x1 - x0) * i / q) - 1 - pad, hy + y0 + (y1 - y0) * i / q - 1 - pad, 3 + pad * 2, 3 + pad * 2, c); }; const e = 11 + o * 5; seg(1, 2, e, 9); seg(e, 9, 8 + o * 7, 21); } B(hx - 7, hy - 4, 14, 8, 'K'); B(hx - 6, hy - 3, 12, 6, 'S'); B(hx - 6, hy - 3, 12, 1, 'B'); B(hx - 1, hy - 1, 2, 2, blink % 2 ? 'R' : 'P');
    B(C.hole, C.wall, 2, 60, 'L'); B(C.hole, C.wall, 1, 60, 'W'); ctx.globalAlpha = 0.1; ctx.fillStyle = '#fff'; for (const [a, b] of [[176, 16], [200, 7]]) { ctx.beginPath(); ctx.moveTo(a, C.y0); ctx.lineTo(a + b, C.y0); ctx.lineTo(a + b - 60, C.y1); ctx.lineTo(a - 60, C.y1); ctx.fill(); } ctx.globalAlpha = 1; ctx.restore();
    // пульт: кнопка, крестовина, лоток
    B(154, 184, 172, 76, 'V'); B(156, 186, 168, 72, 'N'); const can = this.st === 'idle' || this.st === 'play', dn = this.push > 0 ? 2 : 0, disc = (x, y, r, c) => { ctx.fillStyle = PAL[c]; for (let j = -r; j <= r; j++) { const q = Math.round(Math.sqrt(r * r - j * j)); ctx.fillRect(x - q, y + j, q * 2 + 1, 1); } }; disc(192, 220, 20, 'K'); disc(192, 220, 18, 'V'); disc(192, 217 + dn, 17, can ? 'R' : 'S'); disc(192, 215 + dn, 14, can ? (blink % 2 ? 'O' : 'R') : 'B'); Font.draw(ctx, this.st === 'idle' ? 'СТАРТ' : 'ХВАТЬ', 192, 212 + dn, { align: 'center', color: 'W', shadow: 'K' });
    for (const [p, c] of [[1, 'K'], [0, 'L']]) { B(246 - p, 200 - p, 12 + p * 2, 36 + p * 2, c); B(234 - p, 212 - p, 36 + p * 2, 12 + p * 2, c); } B(246, 234, 12, 2, 'G'); B(234, 222, 36, 2, 'G'); if (this.dir < 0) B(234, 212, 12, 12, 'P'); if (this.dir > 0) B(258, 212, 12, 12, 'P'); Font.draw(ctx, '<', 238, 215, { color: 'K' }); Font.draw(ctx, '>', 262, 215, { color: 'K' });
    B(286, 192, 34, 62, 'K'); B(288, 194, 30, 58, 'X'); for (let i = 0; i < 30; i++) { const q = Math.round(Math.sin(i / 29 * Math.PI) * 7); B(288 + i, 252 - q, 1, q + 2, 'V'); } if (this.chute) Sprites.draw(ctx, 'claw_gift_' + this.chute.c, 303, 194 + Math.min(1, this.ct / 0.4) * 48);  B(288, 194, 30, 7, 'S'); B(288, 200, 30, 1, 'K');
    // слева шансы
    UI.panel(ctx, 6, 22, 134, 168, false); Font.draw(ctx, 'ШАНСЫ', 73, 31, { align: 'center', color: 'P' }); Meta.odds(false).forEach(([r, p], i) => { const y = 46 + i * 15, c = rarityColor(r, this.t); ctx.fillStyle = c; ctx.fillRect(13, y, 3, 8); Font.draw(ctx, RARITY[r].name, 20, y, { color: c }); Font.draw(ctx, Number((p * 100).toFixed(1)) + '%', 134, y, { align: 'right' }); }); Font.draw(ctx, 'ЭПИК ИЛИ ВЫШЕ', 73, 156, { align: 'center', color: 'L' }); Font.draw(ctx, 'МАКСИМУМ ЧЕРЕЗ ' + Math.max(1, PITY - d.pity), 73, 167, { align: 'center', color: 'L' });
    UI.panel(ctx, 6, 198, 134, 62, false); Font.draw(ctx, 'ТВОИ ПРИЗЫ', 73, 206, { align: 'center', color: 'P' }); if (!this.wins.length) Font.draw(ctx, 'ПОКА ПУСТО', 73, 226, { align: 'center', color: 'G' }); this.wins.forEach((g, i) => Font.draw(ctx, g.name.slice(0, 20), 73, 219 + i * 12, { align: 'center', color: rarityColor(g.rarity, this.t) }));
    // справа баланс и управление
    UI.panel(ctx, 340, 22, 134, 84, false); UI.counter(ctx, 348, 32, d.bank); Font.draw(ctx, 'ЖЕТОНЫ: ' + d.tokens, 348, 56, { color: d.tokens ? 'P' : 'G' }); Font.draw(ctx, 'ПОПЫТКА:', 348, 72, { color: 'L' }); Font.draw(ctx, d.tokens ? '1 ЖЕТОН' : CLAW_PRICE + ' ПОДАРКОВ', 348, 84, { color: d.tokens || d.bank >= CLAW_PRICE ? 'M' : 'R' });
    UI.panel(ctx, 340, 114, 134, 104, false); [['A D', 'двигать'], ['ПРОБЕЛ', 'хватать'], ['ESC', 'уйти']].forEach(([k, v], i) => { Font.draw(ctx, k, 348, 124 + i * 13, { color: 'P' }); Font.draw(ctx, v, 390, 124 + i * 13); }); Font.wrap('Дождись, пока клешня перестанет качаться, и бери подарок по центру', 118).forEach((s, i) => Font.draw(ctx, s, 348, 167 + i * 10, { color: 'L' }));
    UI.button(ctx, { ...C.back, label: 'НАЗАД', kind: 'alt', off: !can }, false); if (this.msg) { const w = Font.width(this.msg.s) + 14; UI.frame(ctx, 240 - w / 2, 44, w, 15, 'K', this.msg.c); Font.draw(ctx, this.msg.s, 240, 48, { align: 'center', color: this.msg.c }); }
  }
}
CLAW.back = { x: 347, y: 236, w: 120, h: 16 };
const inRect = (p, b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
