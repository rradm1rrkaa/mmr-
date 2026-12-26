// Ларёк: герои, шапки и какао
class Kiosk extends Ent {
  constructor(x) { super(x, GROUND, 50, 46); }
  update(dt, g) { this.t += dt; this.near = overlap(this.box(), g.player.box()) && g.player.ground; if (this.near) { g.nearDoor = this; if (Input.pressed('up') || (Input.click && Math.abs(Input.click.x + g.cam - this.x) < 34 && Input.click.y > 110)) { g.sfx('door'); Game.push(new Shop(g)); } } }
  draw(ctx) { Sprites.draw(ctx, 'kiosk', this.x, this.y + 1); }
  overlay(ctx) { if (this.near) UI.bubble(ctx, Touch.el ? 'ЖМИ «ВХОД»' : 'W ИЛИ ВВЕРХ: ЛАРЁК', this.x, this.y - 66); else Font.draw(ctx, 'ЛАРЁК', this.x, this.y - 74, { align: 'center', color: 'P', shadow: 'K' }); }
}
class Shop {
  constructor(play) {
    this.play = play; this.t = 0; this.msg = null;
    const card = (type, id, i, y) => {
      const cols = type === 'hero' && i >= 5 ? 6 : 5;
      const step = cols === 6 ? 43 : 52;
      return { type, id, ghost: true, x: 118 + (cols === 6 ? i - 5 : i) * step,
        y, w: step - 5, h: type === 'hero' ? 39 : 25, act: () => this.take(type, id) };
    };
    this.menu = new Menu([
      ...Object.keys(HEROES).map((id, i) => card('hero', id, i, i < 5 ? 26 : 69)),
      ...[null, ...Object.keys(HATS)].map((id, i) => card('hat', id, i, 112)),
      ...(play && !play.endless ? [{ label: 'КАКАО +1♥: 15', type: 'cocoa', x: 118, y: 193, w: 122, h: 14, act: () => this.cocoa() }] : []),
      { label: 'НАЗАД', kind: 'alt', type: 'back', x: 292, y: 193, w: 80, h: 14, act: () => this.close() },
    ]);
    this.menu.i = Object.keys(HEROES).indexOf(Save.data.hero);
  }
  close() { Game.pop(); if (this.play) this.play.player.wear(Save.data.hero, Save.data.hat); }
  say(s, c = 'P') { this.msg = { s, c, t: 1.6 }; }
  pay(n) { if (Save.data.bank < n) { this.say('НЕ ХВАТАЕТ ПОДАРКОВ: ' + (n - Save.data.bank), 'R'); Game.sfx('no'); return false; } Save.data.bank -= n; Game.sfx('buy'); return true; }
  take(type, id) {
    const d = Save.data, own = type === 'hero' ? d.heroes : d.hats, item = type === 'hero' ? HEROES[id] : HATS[id];
    if (id && !own.includes(id)) { if (!this.pay(item.price)) return; own.push(id); this.say('КУПЛЕНО: ' + item.name, 'M'); }
    d[type] = id; Save.store();
  }
  cocoa() {
    const p = this.play.player;
    if (p.hearts >= p.maxHearts) { Game.sfx('no'); return this.say('СЕРДЦА И ТАК ПОЛНЫЕ'); }
    if (this.pay(15)) { p.hearts++; this.say('СОГРЕЛО. +1♥', 'M'); Save.store(); }
  }
  update(dt) { this.t += dt; if (this.msg && (this.msg.t -= dt) <= 0) this.msg = null; if (Input.pressed('pause')) return this.close(); this.menu.update(); }
  draw(ctx) {
    const d = Save.data, cur = this.menu.items[this.menu.i];
    UI.box(ctx, 0, 0, VIEW_W, VIEW_H, 'X'); UI.panel(ctx, 5, 5, 374, 206);
    Font.draw(ctx, 'ЛАРЁК', 60, 14, { scale: 2, align: 'center', color: 'P', shadow: 'K' }); UI.counter(ctx, 118, 9, d.bank);
    if (this.msg) Font.draw(ctx, this.msg.s, 372, 13, { align: 'right', color: this.msg.c }); else Font.draw(ctx, 'ГЕРОИ И ШАПКИ', 372, 13, { align: 'right', color: 'G' });
    // примерка
    const hero = cur.type === 'hero' ? cur.id : d.hero, hat = cur.type === 'hat' ? cur.id : d.hat, h = HEROES[hero], q = hat ? HATS[hat] : {};
    UI.frame(ctx, 14, 34, 94, 100, 'S', 'K'); UI.box(ctx, 15, 112, 92, 21, 'W'); UI.box(ctx, 15, 118, 92, 2, 'I');
    const pose = 'run_' + (1 + Math.floor(this.t * 8) % 4);
    if (h.row !== undefined) Sprites.draw(ctx, kioskSprite(hero, pose, hat, 2), 60, 124);
    else Sprites.draw(ctx, heroSprite(hero, pose, hat), 60, 124, { scale: 2 });
    Font.draw(ctx, h.name, 61, 40, { align: 'center', shadow: 'K' });
    // карточки
    this.menu.items.forEach((b, i) => {
      if (!b.ghost) return;
      const hot = i === this.menu.i, isHero = b.type === 'hero', worn = d[b.type] === b.id, item = isHero ? HEROES[b.id] : HATS[b.id], own = !b.id || (isHero ? d.heroes : d.hats).includes(b.id);
      UI.frame(ctx, b.x - 1, b.y - 1, b.w + 2, b.h + 2, worn ? 'D' : 'S', hot ? 'P' : worn ? 'M' : 'K');
      const center = b.x + Math.round(b.w / 2);
      if (isHero) Sprites.draw(ctx, heroSprite(b.id, hot ? pose : 'idle_1'), center, b.y + 29, { scale: .8 });
      else Sprites.draw(ctx, 'hat_' + (b.id || 'none'), center, b.y + 13);
      if (worn || own) Font.draw(ctx, worn ? 'НАДЕТО' : 'ЕСТЬ', center, b.y + b.h - 10, { align: 'center', color: worn ? 'C' : 'L' });
      else { Sprites.draw(ctx, 'icon_gift', center - 10, b.y + b.h - 1); Font.draw(ctx, item.price, center - 2, b.y + b.h - 10, { color: d.bank >= item.price ? 'P' : 'G' }); }
    });
    // характеристики
    UI.frame(ctx, 117, 140, 256, 49, 'K', 'K');
    const it = cur.type === 'hat' ? (cur.id ? HATS[cur.id] : { name: 'БЕЗ ШАПКИ', desc: 'МАМА БЫ НЕ ОДОБРИЛА' }) : cur.type === 'cocoa' ? { name: 'КАКАО', desc: 'ЛЕЧИТ ОДНО СЕРДЦЕ ПРЯМО СЕЙЧАС' } : cur.type === 'back' ? HEROES[d.hero] : h;
    Font.draw(ctx, it.name, 122, 142, { color: 'M' });
    Font.wrap(it.desc, 246).slice(0, 2).forEach((l, i) => Font.draw(ctx, l, 122, 152 + i * 9));
    if (it.ability) { Font.draw(ctx, 'E: ' + it.ability, 122, 162, { color: 'P' }); Font.wrap(it.abilityDesc, 246).forEach((l, i) => Font.draw(ctx, l, 122, 172 + i * 9, { color: 'L' })); }
    [['СКОР', h.speed, q.speed, 30], ['УРОН', h.power, q.power, 4], ['ЖИЗН', h.hearts, q.hearts, 6]].forEach(([n, a, plus = 0, max], i) => {
      const y = 142 + i * 13; Font.draw(ctx, n, 14, y, { color: 'L' });
      UI.box(ctx, 42, y, 40, 7, 'K'); UI.box(ctx, 43, y + 1, 38 * a / max, 5, 'M'); UI.box(ctx, 43 + 38 * a / max, y + 1, 38 * plus / max, 5, 'P');
      Font.draw(ctx, a + plus, 86, y, { color: plus ? 'P' : 'W' });
    });
    if (q.speed || q.power || q.hearts) Font.draw(ctx, '+' + (q.speed || q.power || q.hearts) + ' ОТ ШАПКИ', 14, 182, { color: 'P' });
    this.menu.items.forEach((b, i) => { if (!b.ghost) UI.button(ctx, b, i === this.menu.i); });
  }
}
