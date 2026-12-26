// Титульный экран, пауза и Game Over
class Title {
  constructor() {
    this.t = 0;
    this.menu = new Menu(stack(192, 108, 128, this.items(), 19));
  }
  items() {
    const d = Save.data;
    return [
      ...(d.chapter || d.boss ? [{ label: `ДАЛЬШЕ: ГЛАВА ${d.chapter + 1}`, act: () => Game.go(new Play({ mode: 'story', chapter: d.chapter, room: d.boss })) }] : []),
      { label: d.chapter || d.boss || d.won ? 'НОВАЯ ИСТОРИЯ' : 'СЮЖЕТ', act: () => { d.chapter = 0; d.boss = false; Save.store(); Game.go(new Play({ mode: 'story', chapter: 0, intro: true })); } },
      { label: 'БЕСКОНЕЧНЫЙ ЗАБЕГ', kind: 'alt', act: () => Game.go(new Play({ mode: 'endless' })) },
      { label: 'ЛАРЁК', kind: 'alt', act: () => Game.push(new Shop(null)) },
    ];
  }
  update(dt) { this.t += dt; this.menu.update(); }
  draw(ctx) {
    const cam = Math.round(this.t * 28), hour = 21 + this.t * 0.35;
    Background.draw(ctx, cam, hour, this.t);
    Background.ground(ctx, 0, [{ type: 'ground', x: 0, w: VIEW_W }]);
    Background.shade(ctx, cam, hour); Background.lights(ctx, cam, hour);
    Sprites.draw(ctx, heroSprite(Save.data.hero, 'run_' + (1 + Math.floor(this.t * 9) % 4), Save.data.hat), 60, GROUND + 2);
    Background.snow(ctx, 1 / 60, 30);
    UI.panel(ctx, 112, 18, 160, 78);
    Font.draw(ctx, 'WINTER', 192, 32, { scale: 2, align: 'center', shadow: 'K' });
    Font.draw(ctx, 'RUN', 192, 50, { scale: 3, align: 'center', color: 'M', shadow: 'D' });
    Font.draw(ctx, 'УСПЕТЬ ДО ПОЛУНОЧИ', 192, 80, { align: 'center', color: 'L' });
    this.menu.draw(ctx);
    UI.counter(ctx, 6, 6, Save.data.bank);
    Font.draw(ctx, 'M: ЗВУК ' + (Save.data.muted ? 'ВЫКЛ' : 'ВКЛ'), 378, 204, { align: 'right', color: 'G', shadow: 'K' });
    if (Save.data.best) Font.draw(ctx, 'РЕКОРД ' + Save.data.best + ' М', 378, 10, { align: 'right', shadow: 'K' });
  }
}
class Pause {
  constructor(play) {
    this.play = play;
    this.menu = new Menu(stack(192, 88, 96, [
      { label: 'ПРОДОЛЖИТЬ', act: () => Game.pop() },
      { label: 'ЗАНОВО', kind: 'alt', act: () => play.restart() },
      { label: 'ЗВУК', sound: true, kind: 'alt', act: () => Sound.mute() },
      { label: 'МЕНЮ', kind: 'alt', act: () => Game.go(new Title()) },
    ], 19));
  }
  update() {
    this.menu.items.find(b => b.sound).label = 'ЗВУК: ' + (Save.data.muted ? 'НЕТ' : 'ЕСТЬ');
    if (Input.pressed('pause')) return Game.pop(); this.menu.update();
  }
  draw(ctx) {
    UI.dim(ctx, 0.5); UI.panel(ctx, 122, 52, 140, 118);
    Font.draw(ctx, 'ПАУЗА', 192, 66, { scale: 2, align: 'center', shadow: 'K' }); this.menu.draw(ctx);
  }
}
class GameOver {
  constructor(play) {
    this.play = play; this.t = 0;
    this.menu = new Menu(stack(192, 134, 96, [
      { label: 'ЗАНОВО', act: () => play.restart() },
      { label: 'МЕНЮ', kind: 'alt', act: () => Game.go(new Title()) },
    ], 19));
  }
  update(dt) { this.t += dt; if (this.t < 0.35) return; if (Input.pressed('restart')) return this.play.restart(); this.menu.update(); }
  draw(ctx) {
    const p = this.play;
    UI.dim(ctx, Math.min(0.6, this.t * 2)); UI.panel(ctx, 102, 38, 180, 138);
    Font.draw(ctx, 'GAME OVER', 192, 54, { scale: 2, align: 'center', color: 'R', shadow: 'K' });
    Font.draw(ctx, p.deathText, 192, 76, { align: 'center', color: 'L' });
    Sprites.draw(ctx, 'icon_gift', 160, 103); Font.draw(ctx, 'ПОДАРКИ: ' + p.gifts, 170, 94);
    Font.draw(ctx, p.endless ? `${p.meters} М  /  ${p.score} ОЧК.` : p.boss ? `У БОССА ОСТАЛОСЬ ${Math.ceil(p.boss.hp / p.boss.max * 100)}%` : 'ВРЕМЯ: ' + DayCycle.clock(p.hour), 192, 108, { align: 'center' });
    if (p.record) Font.draw(ctx, 'НОВЫЙ РЕКОРД!', 192, 120, { align: 'center', color: 'P' });
    this.menu.draw(ctx);
  }
}
