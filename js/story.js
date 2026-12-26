// Сюжет: диалоги и финал
const STORY = {
  intro: [
    [null, '31 ДЕКАБРЯ. РАННЕЕ УТРО.'],
    [null, 'ДЕД ОТМОРОЗ УКРАЛ ВСЕ ПОДАРКИ И ЗАПЕР НОВЫЙ ГОД В СВОЕЙ ТЕМНИЦЕ.'],
    [null, 'ЕСЛИ НЕ УСПЕТЬ ДО ПОЛУНОЧИ, 31 ДЕКАБРЯ БУДЕТ ПОВТОРЯТЬСЯ ВЕЧНО. ОЛИВЬЕ ЕСТЬ, ПОДАРКОВ НЕТ.'],
    ['hero', 'intro'],
  ],
  before: [
    [['dushnila', 'НУ ВООБЩЕ-ТО В ТЕМНИЦУ ПО ЗАПИСИ.'], ['hero', 'boss'], ['dushnila', 'ТЕХНИЧЕСКИ ЭТО НЕ ТЕМНИЦА, А ПОДСОБКА. СЕЙЧАС Я ВСЁ ОБЪЯСНЮ. ПОДРОБНО.']],
    [['troll', 'ПЕРВЫЙ! ТВОЙ ЗАБЕГ КРИНЖ, ОТПИСКА.'], ['hero', 'boss'], ['troll', 'АХАХ, ОН ОТВЕТИЛ. ЗНАЧИТ, ЗАДЕЛО.']],
    [['ded', 'ХО-ХО-ХОЛОДНО? СЕЙЧАС БУДЕТ ЕЩЁ ХОЛОДНЕЕ.'], ['hero', 'boss'], ['ded', 'ТРИСТА ЛЕТ Я РАЗДАВАЛ ПОДАРКИ. ХОТЬ БЫ КТО СПРОСИЛ: ДЕД, А ТЫ САМ ЧЕГО ХОЧЕШЬ?']],
  ],
  after: [
    [['dushnila', 'НУ ВООБЩЕ-ТО Я НЕ ПРОИГРАЛ, А РАСТАЯЛ. ДЕД УШЁЛ НА ВОСТОК. ЭТО ФАКТ.'], ['hero', 'win']],
    [['troll', 'ЛАДНО. ЛАЙК, ПОДПИСКА. ДЕД ЗАПЕРСЯ В ЗАМКЕ, И ОН СЕГОДНЯ НЕ В РЕСУРСЕ.'], ['hero', 'win']],
    [['ded', 'ВСЁ. ЗАБИРАЙ СВОИ ПОДАРКИ. И НОВЫЙ ГОД ЗАБИРАЙ.'], ['hero', 'ДЕРЖИ, ДЕД. ЭТОТ ПОДАРОК ТЕБЕ.'], ['ded', '...НОСКИ? МНЕ? С ОЛЕНЯМИ?'], ['ded', 'ЛАДНО. ОТКРЫВАЙТЕ НОВЫЙ ГОД. УСПЕЛИ ДО ПОЛУНОЧИ!']],
  ],
};
class Dialogue {
  constructor(lines, done) { this.lines = lines; this.i = 0; this.n = 0; this.done = done; this.t = 0; }
  update(dt) {
    this.t += dt; const full = this.current().text.length;
    if (this.n < full) { const a = Math.floor(this.n); this.n = Math.min(full, this.n + dt * 42); if (Math.floor(this.n) > a && Math.floor(this.n) % 3 === 0) Game.sfx('talk'); }
    if (Input.pressed('pause')) return this.end();
    if (!(Input.pressed('ok') || Input.click || Input.pressed('fire'))) return;
    if (this.n < full) this.n = full;
    else if (++this.i >= this.lines.length) this.end();
    else this.n = 0;
  }
  end() { Game.pop(); this.i = Math.min(this.i, this.lines.length - 1); if (this.done) this.done(); }
  current() {
    const [who, text] = this.lines[Math.min(this.i, this.lines.length - 1)], h = HEROES[Save.data.hero];
    if (who === 'hero') return { who, name: h.name, text: (h.lines && h.lines[text]) || text, sprite: heroSprite(Save.data.hero, 'idle_1', Save.data.hat) };
    if (!who) return { who, name: '', text };
    return { who, name: BOSSES.find(b => b.id === who).name, text, sprite: `boss_${who}_${this.n % 6 < 3 ? 'idle_1' : 'attack'}` };
  }
  draw(ctx) {
    const c = this.current(), y = 146;
    UI.panel(ctx, 12, y, 360, 62);
    let x = 24;
    if (c.sprite) {
      const s = Sprites.get(c.sprite), boss = c.who !== 'hero', px = boss ? 318 : 18, k = boss ? 1 : 2 / (s.density || 1);
      UI.frame(ctx, px, y + 7, 48, 48, 'S', 'K');
      ctx.save(); ctx.beginPath(); ctx.rect(px + 1, y + 8, 46, 46); ctx.clip();
      if (!boss) ctx.imageSmoothingEnabled = true;
      ctx.drawImage(s, px + 24 - s.width * k / 2, y + (boss ? 8 : -2), s.width * k, s.height * k); ctx.restore();
      x = boss ? 24 : 76;
    }
    const w = c.sprite ? 284 : 334;
    if (c.name) Font.draw(ctx, c.name, x, y + 11, { color: c.who === 'hero' ? 'M' : 'R' });
    Font.wrap(c.text, w).reduce((left, l, i) => { if (left > 0) Font.draw(ctx, l.slice(0, Math.ceil(left)), x, y + (c.name ? 24 : 18) + i * 10); return left - l.length - 1; }, this.n);
    if (this.n >= c.text.length && Math.floor(this.t * 3) % 2) Font.draw(ctx, '>', c.sprite && c.who !== 'hero' ? 306 : 360, y + 48, { color: 'P' });
  }
}
class Ending {
  constructor() {
    this.t = 0; this.parts = []; this.next = 0.4;
    this.menu = new Menu(stack(192, 194, 110, [{ label: 'В МЕНЮ', act: () => Game.go(new Title()) }]));
  }
  update(dt) {
    this.t += dt; this.next -= dt;
    if (this.next <= 0) {
      this.next = 0.35 + Math.random() * 0.5; Game.sfx('boom');
      const x = 30 + Math.random() * 324, y = 24 + Math.random() * 60, c = ['R', 'P', 'M', 'C', 'O', 'W'][Math.floor(Math.random() * 6)];
      for (let i = 0; i < 30; i++) { const a = i / 30 * 6.28, v = (i % 2 ? 60 : 36); this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 1.1, c }); }
    }
    for (const p of this.parts) { p.t -= dt; p.vx *= 0.98; p.vy = p.vy * 0.98 + 26 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    this.parts = this.parts.filter(p => p.t > 0);
    if (this.t > 1.5) this.menu.update();
  }
  draw(ctx) {
    Background.draw(ctx, 40, 3, this.t); Background.ground(ctx, 0, [{ type: 'ground', x: 0, w: VIEW_W }]);
    Background.shade(ctx, 40, 3); Background.lights(ctx, 40, 3);
    Sprites.draw(ctx, 'big_tree', 192, GROUND + 3);
    const hop = i => Math.abs(Math.sin(this.t * 4 + i)) * 7;
    ['dushnila', 'troll', 'ded'].forEach((b, i) => Sprites.draw(ctx, `boss_${b}_idle_${1 + Math.floor(this.t * 2 + i) % 2}`, [290, 346, 96][i], GROUND + 3 - (i < 2 ? hop(i) / 2 : 0), { flip: i === 2 }));
    Sprites.draw(ctx, heroSprite(Save.data.hero, hop(3) > 2 ? 'jump' : 'idle_1', Save.data.hat), 144, GROUND + 3 - hop(3));
    for (let i = 0; i < 26; i++) if (Math.floor(this.t * 3 + i) % 3) UI.box(ctx, 192 + Math.sin(i * 2.4) * (4 + i * 1.05), 84 + i * 3.2, 2, 2, ['R', 'P', 'C', 'O'][i % 4]);
    for (const p of this.parts) { ctx.globalAlpha = Math.min(1, p.t * 1.6); UI.box(ctx, p.x, p.y, 2, 2, p.c); } ctx.globalAlpha = 1;
    Background.snow(ctx, 1 / 60, 0);
    Font.draw(ctx, '00:00', 192, 14, { align: 'center', color: 'P', shadow: 'K' });
    Font.draw(ctx, 'С НОВЫМ ГОДОМ!', 192, 28, { scale: 3, align: 'center', color: 'W', shadow: 'R' });
    Font.draw(ctx, 'ТЫ УСПЕЛ, ' + HEROES[Save.data.hero].name + '!', 192, 56, { align: 'center', color: 'C', shadow: 'K' });
    this.menu.draw(ctx);
  }
}
Sprites.def('big_tree', 80, 110, g => { paintTree(g, 40, 109, 98); g.art(['...P...', '..PPP..', 'PPPPPPP', '.PPPPP.', '.PP.PP.'], 37, 6); g.outline(); });
