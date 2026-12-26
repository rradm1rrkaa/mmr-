// В комнате только хозяин рассылает состав и старт. Позиции не участвуют в коллизиях.
class RunLink extends Link {
  constructor(on) {
    super(on);
    this.maxGuests = NET.max - 1;
  }
  recv(peer, msg) {
    if (!msg || typeof msg !== 'object' || peer.id === null) return;
    if (this.host) {
      if (!['skin', 'ready', 'done', 'pos'].includes(msg.t)) return;
      msg.f = peer.id;
      if (msg.t === 'pos') this.cast(msg, true, peer.id);
    }
    this.on.msg(msg);
  }
}

const RUN_COLORS = ['P', 'M', 'C', 'R'];
class RunRoom {
  constructor(code) {
    this.host = !code;
    this.code = code || '0' + String(Math.floor(Math.random() * 10000)).padStart(4, '0');
    this.id = this.host ? 0 : null;
    this.t = 0;
    this.players = [];
    this.ghosts = new Map();
    this.status = this.host ? 'ОТКРЫВАЕМ КОМНАТУ' : 'ПОДКЛЮЧЕНИЕ...';
    this.menu = new Menu(stack(192, 70, 144, [
      { label: 'БЕЖАТЬ', act: () => this.toggle() },
      { label: location.protocol === 'file:' ? 'КОПИРОВАТЬ КОД' : 'КОПИРОВАТЬ ССЫЛКУ', kind: 'alt', act: () => this.copy() },
      { label: 'ВЫЙТИ', kind: 'alt', act: () => this.exit() },
    ], 18));
    const { hero, hat } = Save.data;
    const skin = { hero, hat, ny: nyOn(hero) };
    if (this.host) this.add(0, skin);
    this.link = new RunLink({
      open: () => {
        if (this.host) this.status = '';
        else this.link.cast({ t: 'skin', ...skin });
      },
      join: id => this.link.to(id, { t: 'id', id }),
      leave: id => {
        if (!this.host) return this.fail('ХОЗЯИН ВЫШЕЛ');
        this.players = this.players.filter(p => p.id !== id);
        this.ghosts.delete(id);
        this.sync();
      },
      error: msg => {
        if (this.host) this.status = 'НЕТ СЕТИ. МОЖНО БЕЖАТЬ ОДНОМУ';
        else this.fail(msg);
      },
      msg: m => this.receive(m),
    });
    if (this.host) this.link.create(this.code);
    else this.link.join(this.code);
    addEventListener('pagehide', () => this.link.close(), { once: true });
  }
  add(id, info) {
    if (this.players.some(p => p.id === id)) return;
    const hero = Object.hasOwn(HEROES, info.hero) ? info.hero : 'danila';
    const hat = Object.hasOwn(HATS, info.hat) ? info.hat : null;
    const slot = RUN_COLORS.findIndex((_, i) => !this.players.some(p => p.slot === i));
    if (slot >= 0) this.players.push({ id, slot, hero, hat, ny: !!info.ny, ready: false });
  }
  get me() { return this.players.find(p => p.id === this.id); }
  exit() { this.link.close(); location.href = '../index.html'; }
  fail(msg) {
    if (this.failed) return;
    this.failed = true;
    this.link.close();
    this.status = msg;
    this.running = false;
    this.players = [];
    this.menu.i = 2;
    Game.go(this);
  }
  async copy() {
    const url = location.href.split(/[?#]/)[0] + '?room=' + this.code;
    try {
      if (location.protocol === 'file:') {
        await navigator.clipboard.writeText(this.code);
        this.note = 'КОД СКОПИРОВАН';
        this.noteUntil = this.t + 3;
        return;
      }
      await navigator.clipboard.writeText(url);
      this.note = 'ССЫЛКА СКОПИРОВАНА';
    } catch {
      this.note = 'КОД ДЛЯ ДРУЗЕЙ ' + this.code;
      if (location.protocol !== 'file:') prompt('Ссылка на комнату', url);
    }
    this.noteUntil = this.t + 3;
  }
  toggle() {
    if (!this.me || this.running) return;
    if (this.host) { this.me.ready = !this.me.ready; this.sync(); }
    else this.link.cast({ t: 'ready', value: !this.me.ready });
  }
  sync() {
    if (this.running && !this.players.some(p => p.active)) this.running = false;
    const start = !this.running && this.players.every(p => p.ready);
    if (start) {
      this.running = true;
      for (const p of this.players) { p.active = true; p.ready = false; }
      this.seed = Math.floor(Math.random() * 2147483647);
      this.speed = new Player(Save.data.hero, Save.data.hat).speedStat;
    }
    this.link.cast({ t: 'list', players: this.players, running: !!this.running });
    if (start) {
      this.link.cast({ t: 'start', seed: this.seed, speed: this.speed });
      this.begin();
    }
  }
  begin() {
    this.ghosts.clear();
    this.result = '';
    this.menu.i = 0;
    Game.go(new Race(this));
  }
  receive(m) {
    if (this.failed) return;
    if (m.t === 'pos') {
      const p = this.players.find(p => p.id === m.f);
      if (!p?.active || m.seed !== this.seed || !HERO_FRAMES.includes(m.frame) ||
          ![m.x, m.y, m.tick].every(Number.isFinite)) return;
      const last = this.ghosts.get(p.id);
      if (last && last.tick >= m.tick) return;
      this.ghosts.set(p.id, { x: last?.x ?? m.x, y: last?.y ?? m.y, tx: m.x, ty: m.y, tick: m.tick, frame: m.frame });
      return;
    }
    if (this.host) {
      const p = this.players.find(p => p.id === m.f);
      if (m.t === 'skin') this.add(m.f, m);
      else if (m.t === 'ready' && p && !this.running) p.ready = !!m.value;
      else if (m.t === 'done' && p && m.seed === this.seed) p.active = false;
      else return;
      this.sync();
    } else if (m.t === 'full') this.fail('В КОМНАТЕ УЖЕ ЧЕТВЕРО');
    else if (m.t === 'id') this.id = m.id;
    else if (m.t === 'list' && Array.isArray(m.players)) {
      if (m.players.length > 4 || m.players.some(p => !p || !Object.hasOwn(HEROES, p.hero) ||
          (p.hat !== null && !Object.hasOwn(HATS, p.hat)) || !Number.isInteger(p.slot) || p.slot < 0 || p.slot > 3)) return;
      this.players = m.players;
      this.running = m.running;
      this.status = '';
    } else if (m.t === 'start' && this.me?.active && Game.top === this) {
      if (!Number.isInteger(m.seed) || !Number.isFinite(m.speed) || m.speed < 1 || m.speed > 100) return;
      this.seed = m.seed;
      this.speed = m.speed;
      this.begin();
    }
  }
  finish(game) {
    this.result = game.meters + ' М   +' + game.gifts + ' ПОДАРКОВ' + (game.gained == null ? '' : '   +' + game.gained + ' MMR');
    Game.go(this);
    if (this.host) { this.me.active = false; this.sync(); }
    else this.link.cast({ t: 'done', seed: this.seed });
  }
  drawPeers(ctx, game) {
    for (const p of this.players) {
      if (!p.active || p.id === this.id) continue;
      const other = this.ghosts.get(p.id);
      if (!other) continue;
      const x = Math.round(game.cam + other.x), y = Math.round(other.y);
      const d = Math.hypot(x - game.player.x, y - game.player.y);
      ctx.save();
      ctx.globalAlpha = Math.min(1, 0.26 + Math.max(0, d - 10) / 48);
      Sprites.draw(ctx, heroSprite(p.hero, other.frame, p.hat, p.ny), x, y + 2);
      Font.draw(ctx, String(p.slot + 1), x, y - 43, { align: 'center', color: RUN_COLORS[p.slot], shadow: 'K' });
      ctx.restore();
    }
  }
  update(dt) {
    this.t += dt;
    if (Input.pressed('pause')) return this.exit();
    const button = this.menu.items[0];
    button.off = !this.me || this.running;
    button.label = this.running ? 'ИДЁТ ЗАБЕГ' : this.me?.ready ? 'ОТМЕНИТЬ ГОТОВНОСТЬ' : 'БЕЖАТЬ';
    this.menu.update();
  }
  draw(ctx) {
    const cam = Math.round(this.t * 28), hour = 21 + this.t * 0.35;
    Background.draw(ctx, cam, hour, this.t);
    Background.ground(ctx, 0, [{ type: 'ground', x: 0, w: VIEW_W }]);
    Background.shade(ctx, cam, hour); Background.lights(ctx, cam, hour);
    Background.snow(ctx, 1 / 60, 30);
    const center = (s, y, color = 'W', scale = 1) => Font.draw(ctx, s, 192, y, { align: 'center', shadow: 'K', color, scale });
    UI.panel(ctx, 96, 8, 192, 119);
    center('КЛАССИК РАННЕР', 17, 'M', 2);
    center('КОД ' + this.code, 37, 'P', 2);
    const ready = this.players.filter(p => p.ready).length;
    center(this.noteUntil > this.t ? this.note : this.status || (this.running ? 'ЖДЁМ ФИНИША' : 'ГОТОВЫ ' + ready + '/' + this.players.length), 56, 'L');
    this.menu.draw(ctx);
    for (let i = 0; i < 4; i++) {
      const x = 78 + 76 * i, p = this.players.find(a => a.slot === i);
      if (p) {
        Sprites.draw(ctx, heroSprite(p.hero, 'idle_' + (1 + Math.floor(this.t * 3) % 2), p.hat, p.ny), x, GROUND + 2);
        Font.draw(ctx, (p.id === this.id ? 'ВЫ ' : '') + (i + 1), x, 131, { align: 'center', shadow: 'K', color: RUN_COLORS[i] });
      } else Font.draw(ctx, '+', x, 154, { align: 'center', color: 'L', scale: 2, shadow: 'K' });
      UI.frame(ctx, x - 34, 181, 68, 14, 'N', p?.ready ? 'M' : 'K');
      Font.draw(ctx, !p ? 'СВОБОДНО' : p.active ? 'БЕЖИТ' : p.ready ? 'ГОТОВ' : HEROES[p.hero].name, x, 184, { align: 'center', color: p?.ready ? 'M' : 'W' });
    }
    center(this.result || 'ДО 4 ИГРОКОВ', 201, 'P');
  }
}

class Race extends Play {
  constructor(room) {
    super(room);
    // Одинаковые стартовые позиции и уже готовая трасса на время отсчёта.
    this.advance(0);
    for (const p of room.players) {
      if (!p.active) continue;
      const x = 78 + p.slot * 14;
      if (p.id === room.id) this.player.x = x;
      else room.ghosts.set(p.id, { x, tx: x, y: GROUND, ty: GROUND, tick: -1, frame: 'idle_1' });
    }
    this.tick = -180;
    this.banner = 0;
  }
  update(dt) {
    if (++this.tick < 0) {
      if (Input.pressed('pause') || (Input.click && Input.click.x > 362 && Input.click.y < 22)) this.room.finish(this);
      return;
    }
    super.update(dt);
    if (Game.top !== this || this.over) return;
    for (const o of this.room.ghosts.values()) {
      o.x += (o.tx - o.x) * 0.42;
      o.y += (o.ty - o.y) * 0.42;
    }
    const p = this.player;
    if (this.tick % 3 === 0) this.room.link.cast({ t: 'pos', seed: this.room.seed, f: this.room.id, tick: this.tick,
      x: p.x - this.cam, y: p.y - (p.board ? 4 : 0), frame: p.frame() }, true);
  }
  draw(ctx) {
    super.draw(ctx);
    if (this.tick < 0) Font.draw(ctx, String(Math.ceil(-this.tick / 60)), 192, 85, { scale: 4, color: 'P', align: 'center', shadow: 'K' });
  }
}
