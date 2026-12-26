// Игровая сцена: сюжетная глава или бесконечный забег
const HEART_INTERVAL = 1000;
const HEART_OFFSET = VIEW_W - 28;
class Play {
  constructor(opt) {
    this.opt = opt; this.endless = opt.mode === 'endless'; this.chapter = opt.chapter || 0;
    this.player = new Player(Save.data.hero, Save.data.hat, this.endless);
    this.parts = []; this.texts = []; this.time = 0; this.nearDoor = null; this.gifts = 0; this.cam = 0; this.shake = 0; this.auto = 0; this.kills = 0; this.slowT = 0; this.nextMob = 9;
    this.deathText = ''; this.banner = 3;
    this.streakStart = 0;
    this.nextHeart = this.nextClearing = HEART_INTERVAL;
    this.trail = new RunnerTrail();
    this.build();
    this.safe = { x: this.player.x, y: this.player.y };
  }
  build() {
    if (this.endless) {
      this.route = new WinterRoute();
      this.builder = new Builder(Math.random, 1, 120); this.level = this.builder.level;
      this.hour = 6.6; this.player.x = 90;
      this.auto = this.runSpeed;
    } else if (this.opt.room) {
      this.level = buildRoom(this.chapter); this.hour = CHAPTERS[this.chapter].to; this.boss = this.level.ents[0]; this.player.x = 50; this.banner = 0;
      // второе дыхание: после поражений у босса добавляем до двух сердец
      this.player.bonus = Math.min(2, this.opt.tries || 0); this.player.hearts = this.player.maxHearts;
      Save.data.chapter = this.chapter; Save.data.boss = true; Save.store();
    } else { this.level = buildChapter(this.chapter); this.hour = CHAPTERS[this.chapter].from; }
    this.ents = this.level.ents.splice(0);
  }
  restart() { Game.go(new Play({ ...this.opt, intro: false, retry: true, tries: (this.opt.tries || 0) + (this.over ? 1 : 0) })); }
  // диалог показываем поверх уже нарисованного мира
  begin() {
    if (this.opt.intro) Game.push(new Dialogue(STORY.intro));
    if (this.opt.room && !this.opt.retry) Game.push(new Dialogue(STORY.before[this.chapter]));
  }
  enterRoom() { this.sfx('door'); Game.go(new Play({ mode: 'story', chapter: this.chapter, room: true })); }
  bossDown() {
    this.dropGifts(20 + this.chapter * 10, this.boss.x, this.boss.y - 20); this.bossTimer = 4;
  }
  finishRoom() {
    Game.push(new Dialogue(STORY.after[this.chapter], () => {
      const d = Save.data, last = this.chapter === CHAPTERS.length - 1;
      d.boss = false; d.chapter = last ? 0 : this.chapter + 1; if (last) d.won = true; Save.store();
      Game.go(last ? new Ending() : new Play({ mode: 'story', chapter: this.chapter + 1 }));
    }));
  }
  // Пройденная трасса не уменьшается от отбрасывания или шага назад.
  get meters() { return Math.floor((this.endless ? this.cam : this.player.x) / 10); }
  get score() { return this.endless ? this.meters : this.gifts; }
  get combo() {
    return this.endless ? Math.min(5, 1 + Math.floor((this.meters - this.streakStart) / 30)) : 1;
  }
  get speedLevel() { return Math.floor(this.score / 100); }
  get runSpeed() {
    const base = 85 + this.player.speedStat * 1.5;
    // Каждая сотня ускоряет бег, но скорость остаётся ниже 235 пикселей/с.
    const level = this.speedLevel;
    return base + (235 - base) * level / (level + 11);
  }
  recoverFromPit() {
    const p = this.player;
    if (!this.endless) {
      Object.assign(p, this.safe, { vx: 0, vy: 0 });
      return;
    }
    // Прежнее место уже может быть за экраном. Оставляем запас для разбега.
    const target = this.cam + 90;
    const ground = this.level.solids.find(s => s.type === 'ground' &&
      s.x + s.w >= Math.max(target, s.x + 12) + 60);
    Object.assign(p, { x: Math.max(target, ground.x + 12), y: ground.y,
      on: ground, ground: true, vx: this.auto, vy: 0, bounced: false,
      jumps: 0, buffer: 0, hurtT: 0, inv: 1.5 });
  }
  sfx(name) { Game.sfx(name); }
  dust(x, y, n, c = 'W') { for (let i = 0; i < n; i++) this.parts.push({ x, y, vx: (Math.random() - 0.5) * (50 + n * 5), vy: -Math.random() * (40 + n * 4), t: 0.3 + Math.random() * 0.3, c, g: 220 }); }
  text(s, x, y, color = 'P') { this.texts.push({ s, x, y, color, t: 0.9 }); }
  addGift(n, x, y) {
    n *= (this.player.extra.gifts || 1) * this.combo;
    this.gifts += n; Save.data.bank += n; Save.store();
    this.sfx('gift'); this.text('+' + n, x, y - 6);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; this.parts.push({ x, y, vx: Math.cos(a) * 60, vy: Math.sin(a) * 60, t: 0.3, c: i % 2 ? 'P' : 'W' }); }
  }
  dropGifts(n, x, y) { for (let i = 0; i < n; i++) { const e = new Gift(x, y, i + Math.floor(this.time)); Object.assign(e, { phys: true, wait: 0.25, vx: (Math.random() - 0.5) * 90 + this.auto, vy: -140 - Math.random() * 60 }); this.ents.push(e); } }
  // случайные мобы прилетают и приезжают справа
  spawnMobs(dt) {
    if (this.opt.room) return;
    this.nextMob -= dt;
    if (this.nextMob > 0 || (!this.endless && this.player.x > this.level.len - 500)) return;
    this.nextMob = (this.endless ? 4.5 : 7.5 - this.chapter) + Math.random() * 4;
    const x = this.cam + VIEW_W + 40, solid = this.level.solids.some(s => s.type === 'ground' && s.x < x - 20 && s.x + s.w > x + 20);
    this.ents.push(Math.random() < 0.5 || !solid ? new Mob('crow', x, GROUND - 15) : new Mob('courier', x));
  }
  hurt(src, type) {
    const p = this.player;
    if (p.inv > 0 || this.over) return;
    if (type === 'mob' && p.extra.guard && p.guardT <= 0) {   // шапка Деда Мороза ловит удар моба
      p.guardT = 8; p.inv = 1; this.sfx('guard'); this.text('ШАПКА СПАСЛА!', p.x, p.y - 34, 'C'); this.dust(p.x, p.y - 20, 14, 'R');
      return;
    }
    this.shake = 0.25; this.sfx('hurt'); this.lastHurt = type + ' ' + ((src && src.kind) || '');
    this.streakStart = this.meters;
    p.hearts--; p.inv = 1.5; p.hurtT = 0.3;
    if (src) { p.vx = (p.x < src.x ? -1 : 1) * 150; p.vy = -170; p.bounced = true; }
    this.dust(p.x, p.y - 10, 10, 'R');
    if (p.hearts <= 0) this.lose(type);
  }
  heal(n) { const p = this.player; p.hearts = Math.min(p.maxHearts, p.hearts + n); this.sfx('heal'); this.text('+♥', p.x, p.y - 30, 'R'); }
  lose(type) {
    this.over = 0.7;
    this.sfx('lose');
    this.deathText = { obstacle: 'НЕ ВПИСАЛСЯ В ПОВОРОТ', pit: 'ВОДИЧКА БОДРИТ', mob: 'МОБЫ СЕГОДНЯ ЗЛЫЕ', boss: 'БОСС ОКАЗАЛСЯ ДУШНЕЕ' }[type] || 'БЫВАЕТ';
    if (this.endless && this.meters > Save.data.best) { Save.data.best = this.meters; this.record = true; }
    Save.store();
  }
  update(dt) {
    const p = this.player;
    if (this.over) { this.over -= dt; this.updateParts(dt); this.shake -= dt; if (this.over <= 0) { this.over = 1e-9; this.sfx('over'); Game.push(new GameOver(this)); } return; }
    if (Input.pressed('pause') || (Input.click && Input.click.x > 362 && Input.click.y < 22)) return Game.push(new Pause(this));
    if (!this.started) { this.started = true; this.begin(); if (Game.top !== this) return; }
    if (this.bossTimer && (this.bossTimer -= dt) <= 0) { this.bossTimer = 0; return this.finishRoom(); }
    this.nearDoor = null;
    this.time += dt; this.banner -= dt; this.shake -= dt;
    this.advance(dt);
    this.spawnMobs(dt);
    // дверь обновляется раньше героя, чтобы «вверх» у входа не превращалось в прыжок
    for (const e of this.ents) if (e instanceof Door) e.update(dt, this);
    if (Game.top !== this) return;
    p.update(dt, this);
    if (this.endless) p.x = Math.max(this.cam + 30, Math.min(this.cam + 230, p.x));
    else p.x = Math.max(8, Math.min(this.level.len - 8, p.x));
    for (const e of this.ents) if (!(e instanceof Door) && e.x > this.cam - 120 && e.x < this.cam + VIEW_W + 120) e.update(this.slowT > 0 && (e.isMob || e.foe || e.data || e instanceof Warn) ? dt * 0.35 : dt, this);
    this.slowT -= dt;
    this.ents = this.ents.filter(e => !e.dead && (!this.endless || e.x > this.cam - 100));
    // провал в воду
    if (p.ground && p.on && p.on.type === 'ground' && p.x > p.on.x + 14 && p.x < p.on.x + p.on.w - 14) this.safe = { x: p.x, y: p.y };
    if (p.y > GROUND + 46) {
      this.dust(p.x, GROUND + 14, 16, 'G'); if (!this.endless) p.inv = 0; this.hurt(null, 'pit');
      if (!this.over) this.recoverFromPit();
    }
    this.trail.update(p, dt);
    this.updateParts(dt);
    if (this.endless) return;
    const want = p.x - VIEW_W * 0.4 + p.dir * 18;
    this.cam += (want - this.cam) * Math.min(1, dt * 6);
    this.cam = Math.max(0, Math.min(this.level.len - VIEW_W, this.cam));
  }
  // время суток и генерация мира
  advance(dt) {
    if (this.endless) {
      const previousLevel = this.speedLevel;
      this.cam += this.auto * dt; this.hour += dt * 0.24;
      this.route.update(this.cam / 10, dt);
      this.auto = this.runSpeed;
      if (previousLevel !== this.speedLevel) {
        this.speedNotice = 1.2;
        this.sfx('gift');
      } else if (this.speedNotice > 0) this.speedNotice -= dt;
      this.builder.speed = this.auto;
      while (this.builder.x < this.cam + 900) {
        const b = this.builder;
        // Резервируем ровный участок до генерации следующего препятствия.
        const heartX = this.nextClearing * 10 + HEART_OFFSET;
        if (b.x >= heartX - 450) {
          b.go(heartX - b.x + 80);
          this.nextClearing += HEART_INTERVAL;
        }
        b.chunk();
        b.go(this.auto * (0.35 + Math.random() * 0.4));
      }
      if (this.score >= this.nextHeart) {
        this.ents.push(new GoldenHeart(this.nextHeart * 10 + HEART_OFFSET));
        this.nextHeart += HEART_INTERVAL;
      }
      this.ents.push(...this.level.ents.splice(0));
      this.level.solids = this.level.solids.filter(s => s.x + s.w > this.cam - 200);
    } else if (!this.opt.room) {
      const c = CHAPTERS[this.chapter], k = Math.min(1, Math.max(this.time / 120, this.player.x / this.level.len));
      this.hour = Math.max(this.hour, c.from + (c.to - c.from) * k);
    }
  }
  updateParts(dt) {
    for (const p of this.parts) { p.t -= dt; p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    this.parts = this.parts.filter(p => p.t > 0);
    for (const t of this.texts) { t.t -= dt; t.y -= 24 * dt; }
    this.texts = this.texts.filter(t => t.t > 0);
  }
  draw(ctx) {
    const sh = this.shake > 0 ? Math.round(Math.sin(this.shake * 90) * 3) : 0, cam = Math.round(this.cam);
    ctx.save(); ctx.translate(0, sh);
    this.drawBack(ctx, cam);
    if (this.opt.room) this.drawWorld(ctx, cam); else Background.tinted(ctx, this.hour, c => this.drawWorld(c, cam));
    // Выводим героя поверх низкоразрешённого слоя окружения.
    ctx.save(); ctx.translate(-cam, 0);
    this.player.draw(ctx);
    this.drawParts(ctx);
    ctx.restore();
    this.drawFront(ctx, cam);
    ctx.save(); ctx.translate(-cam, 0);
    for (const e of this.ents) if (e.overlay && e.x > cam - 60 && e.x < cam + VIEW_W + 60) e.overlay(ctx, this);
    if (this.player.bubble) UI.bubble(ctx, this.player.bubble.s, this.player.x, this.player.y - 42, 'P');
    for (const t of this.texts) Font.draw(ctx, t.s, t.x, t.y, { color: t.color, align: 'center', shadow: 'K' });
    ctx.restore(); ctx.restore();
    this.hud(ctx);
  }
  drawWorld(ctx, cam) {
    ctx.save(); ctx.translate(-cam, 0);
    for (const s of this.level.solids) {
      if (s.x > cam + VIEW_W || s.x + s.w < cam) continue;
      if (s.type === 'platform') Sprites.draw(ctx, 'platform', s.x + 24, s.y + 10);
      if (s.type === 'ice') Sprites.draw(ctx, 'obstacle_ice', s.x + 10, s.y + 20);
    }
    for (const e of this.ents) if (e.x > cam - 60 && e.x < cam + VIEW_W + 60) e.draw(ctx, this);
    this.trail.draw(ctx, this.player.heroId);
    ctx.restore();
  }
  drawBack(ctx, cam) {
    if (this.opt.room) {
      ctx.drawImage(Sprites.get('dungeon_bg'), 0, 0);
      const c = BOSSES[this.chapter].banner;
      for (const x of [46, 192, 338]) { UI.box(ctx, x - 9, 24, 18, 44, c); UI.box(ctx, x - 9, 24, 18, 2, 'Y'); UI.box(ctx, x - 9, 68, 6, 5, c); UI.box(ctx, x + 3, 68, 6, 5, c); Sprites.draw(ctx, 'shot_star', x, 50); }
      return;
    }
    Background.draw(ctx, cam, this.hour, this.time, this.route); Background.water(ctx, this.time);
    ctx.save(); ctx.translate(-cam, 0); Background.ground(ctx, cam, this.level.solids); ctx.restore();
    Background.shade(ctx, cam, this.hour); Background.lights(ctx, cam, this.hour, this.route);
    if (this.route) this.route.weather(ctx, this.time);
  }
  drawFront(ctx, cam) {
    if (this.opt.room) { for (const x of [74, 164, 220, 310]) torch(ctx, x, 98, this.time + x); return; }
    Background.snow(ctx, 1 / 60, this.player.vx * 0.4 + (this.route ? this.route.storm * 130 : 0));
  }
  drawParts(ctx) { for (const p of this.parts) { ctx.fillStyle = PAL[p.c] || p.c; const s = p.s || 2; ctx.fillRect(Math.round(p.x), Math.round(p.y), s, s); } }
  hud(ctx) {
    const p = this.player;
    UI.counter(ctx, 5, 5, this.gifts);
    for (let i = 0; i < p.maxHearts; i++) Sprites.draw(ctx, i < p.hearts ? 'icon_heart' : 'icon_heart_empty', 11 + i * 12, 33);
    const empty = p.snowballs === 0;
    const ammo = empty ? Math.ceil(p.reload) + ' С' : p.snowballs + '/' + SNOWBALL_LIMIT;
    UI.frame(ctx, 5, 53, 62, 14, 'N', 'K');
    Font.draw(ctx, 'F', 9, 56, { color: 'P' });
    Sprites.draw(ctx, 'shot_snowball', 23, 63);
    Font.draw(ctx, ammo, 31, 56, { color: empty ? 'P' : 'W' });
    const fill = empty ? 1 - p.reload / SNOWBALL_COOLDOWN : p.snowballs / SNOWBALL_LIMIT;
    UI.box(ctx, 6, 64, 60 * fill, 2, empty ? 'P' : 'M');
    // коронный приём и шапка-оберег
    const ay = 37, w = Font.width(p.hero.ability) + 20, k = Math.max(0, Math.min(1, 1 - p.cd / ABILITY_CD)), on = Math.max(p.brat, p.flow, p.hero === HEROES.fur ? this.slowT : 0) > 0;
    UI.frame(ctx, 5, ay, w, 13, k === 1 || on ? 'D' : 'N', 'K'); UI.box(ctx, 6, ay + 10, (w - 2) * k, 2, k === 1 ? 'P' : 'M');
    Font.draw(ctx, 'E', 9, ay + 2, { color: 'P' }); Font.draw(ctx, p.hero.ability, 18, ay + 2, { color: k === 1 || on ? 'W' : 'G' });
    if (p.extra.guard) { ctx.globalAlpha = p.guardT > 0 ? 0.35 : 1; Sprites.draw(ctx, 'hat_santa', 5 + w + 12, ay + 12); ctx.globalAlpha = 1; }
    if (this.slowT > 0) { ctx.globalAlpha = 0.12; UI.box(ctx, 0, 0, VIEW_W, VIEW_H, 'M'); ctx.globalAlpha = 1; }
    // часы и путь до двери
    UI.frame(ctx, 151, 5, 82, 15, 'N', 'K');
    Font.draw(ctx, DayCycle.clock(this.hour), 156, 9, { color: 'P' });
    if (this.endless) {
      this.route.hud(ctx);
      UI.frame(ctx, 74, 5, 68, 15, 'N', 'K');
      Font.draw(ctx, 'КОМБО X' + this.combo, 108, 8, {align:'center', color:this.combo > 1 ? 'P' : 'L'});
      const progress = this.combo === 5 ? 1 : (this.meters - this.streakStart) % 30 / 30;
      UI.box(ctx, 76, 17, progress * 64, 2, 'P');
      Font.draw(ctx, this.meters + 'М', 229, 9, { align: 'right' });
      UI.frame(ctx, 248, 5, 104, 15, 'N', 'K');
      Font.draw(ctx, 'ОЧКИ ' + this.score, 254, 8, { color: 'W' });
      UI.box(ctx, 250, 17, this.score % 100, 2, 'M');
      if (this.speedNotice > 0) Font.draw(ctx, 'СКОРОСТЬ +', 300, 25, { align: 'center', color: 'P', shadow: 'K' });
    }
    else if (this.boss) Font.draw(ctx, 'БОСС', 229, 9, { align: 'right', color: 'R' });
    else { UI.box(ctx, 190, 11, 38, 3, 'K'); UI.box(ctx, 190, 11, 38 * Math.min(1, p.x / this.level.len), 3, 'M'); UI.box(ctx, 189 + 38 * Math.min(1, p.x / this.level.len), 9, 2, 7, 'W'); }
    if (this.boss) {
      const b = this.boss;
      Font.draw(ctx, b.name, 192, 24, { align: 'center', shadow: 'K' });
      UI.frame(ctx, 111, 33, 162, 8, 'K', 'W'); UI.box(ctx, 112, 34, 160 * b.hp / b.max, 6, 'R'); UI.box(ctx, 112, 34, 160 * b.hp / b.max, 2, b.rage ? 'P' : 'O');
    }
    UI.frame(ctx, 363, 5, 16, 15, 'N', 'K'); UI.box(ctx, 368, 9, 2, 7, 'W'); UI.box(ctx, 372, 9, 2, 7, 'W');
    if (this.banner > 0) {
      const y = 60 - Math.max(0, this.banner - 2.6) * 160, c = CHAPTERS[this.chapter];
      Font.draw(ctx, this.endless ? 'БЕСКОНЕЧНЫЙ ЗАБЕГ' : c.title, 192, y, { align: 'center', color: 'P', shadow: 'K' });
      Font.draw(ctx, this.endless ? 'БЕГИ!' : c.name, 192, y + 12, { scale: 2, align: 'center', shadow: 'K' });
    }
  }
}
