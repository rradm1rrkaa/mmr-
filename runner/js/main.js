// Цикл с фиксированным шагом и стек сцен: обновляется верхняя, рисуются все
let RES = 2;   // персонажи из архивов рисуются в полном разрешении
const Game = {
  scenes: [], t: 0,
  get top() { return this.scenes[this.scenes.length - 1]; },
  go(scene) { this.scenes = [scene]; Input.clear(); },
  push(scene) { this.scenes.push(scene); Input.clear(); },
  pop() { this.scenes.pop(); Input.clear(); },
  sfx(name) { Sound.play(name); },
  step(dt = 1 / 60) {
    this.t += dt;
    const s = this.top;
    if (Input.pressed('mute')) Sound.mute();
    if (s) s.update(dt);
    Sound.setSong(this.scenes[0] instanceof Play ? 'run' : 'menu');
    Touch.sync(this.top);
    Input.endStep();
  },
  draw() { this.ctx.setTransform(RES, 0, 0, RES, 0, 0); for (const s of this.scenes) s.draw(this.ctx); CursorSnow.draw(this.ctx); },
  fit() {
    // целый множитель держит пиксели ровными, но если он съедает много экрана, растягиваем до края
    const dpr = devicePixelRatio || 1;
    const k = Math.min(innerWidth * dpr / VIEW_W, innerHeight * dpr / VIEW_H);
    const s = (Math.floor(k) / k > 0.86 ? Math.floor(k) : k) / dpr;
    const r = Math.max(2, Math.min(4, Math.ceil(s * dpr - 0.02))); if (r !== RES || this.canvas.width !== VIEW_W * r) { RES = r; this.canvas.width = VIEW_W * r; this.canvas.height = VIEW_H * r; this.ctx.imageSmoothingEnabled = false; Background.layers = null; Skins.cache.clear(); }
    this.canvas.style.width = VIEW_W * s + 'px';
    this.canvas.style.height = VIEW_H * s + 'px';
  },
  start() {
    this.canvas = document.getElementById('game');
    this.ctx = this.canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    Input.init(this.canvas); CursorSnow.init(this.canvas); Touch.init();
    for (const e of ['keydown', 'pointerdown']) addEventListener(e, () => Sound.unlock());
    this.fit();
    addEventListener('resize', () => this.fit());
    Save.load();
    const query = new URLSearchParams(location.search);
    const room = query.get('room');
    if (query.has('host')) this.go(new RunRoom());
    else if (/^0\d{4}$/.test(room)) this.go(new RunRoom(room));
    else this.go(new Title());
    // свернули вкладку: ставим на паузу
    const away = () => { Input.clear(); if (this.top instanceof Play && !this.top.room && !this.top.over) this.push(new Pause(this.top)); };
    addEventListener('blur', away);
    document.addEventListener('visibilitychange', () => { if (document.hidden) away(); });
    let last = performance.now(), acc = 0;
    const tick = now => {
      acc += Math.min(this.top instanceof Race ? 1.5 : 0.1, Math.max(0, now - last) / 1000);
      last = Math.max(last, now);
      while (acc >= 1 / 60) { this.step(); acc -= 1 / 60; }
    };
    // Сетевая гонка продолжается при переключении вкладок.
    setInterval(() => { if (document.hidden && this.top instanceof Race) tick(performance.now()); }, 200);
    const loop = now => {
      tick(now);
      this.draw();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  },
};
addEventListener('load', () => Game.start());
