// Цикл с фиксированным шагом и стек сцен: обновляется верхняя, рисуются все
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
    const w = this.scenes[0]; Sound.setSong(w instanceof Play ? (w.boss ? 'boss' : 'run') : w instanceof Ending ? 'run' : 'menu');
    Touch.sync(this.top);
    Input.endStep();
  },
  draw() { for (const s of this.scenes) s.draw(this.ctx); },
  fit() {
    // целый множитель держит пиксели ровными, но если он съедает много экрана, растягиваем до края
    const dpr = devicePixelRatio || 1;
    const k = Math.min(innerWidth * dpr / VIEW_W, innerHeight * dpr / VIEW_H);
    const s = (Math.floor(k) / k > 0.86 ? Math.floor(k) : k) / dpr;
    // Мир остаётся в логических пикселях, а портреты получают разрешение экрана.
    const density = Math.max(1, Math.min(6, Math.ceil(s * dpr)));
    this.canvas.width = VIEW_W * density;
    this.canvas.height = VIEW_H * density;
    this.ctx.setTransform(density, 0, 0, density, 0, 0);
    this.ctx.imageSmoothingEnabled = false;
    this.canvas.style.width = VIEW_W * s + 'px';
    this.canvas.style.height = VIEW_H * s + 'px';
  },
  start() {
    this.canvas = document.getElementById('game');
    this.ctx = this.canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    Input.init(this.canvas); Touch.init();
    for (const e of ['keydown', 'pointerdown']) addEventListener(e, () => Sound.unlock());
    this.fit();
    addEventListener('resize', () => this.fit());
    Save.load();
    this.go(new Title());
    // свернули вкладку: ставим на паузу
    const away = () => { Input.clear(); if (this.top instanceof Play && !this.top.over) this.push(new Pause(this.top)); };
    addEventListener('blur', away);
    document.addEventListener('visibilitychange', () => { if (document.hidden) away(); });
    let last = performance.now(), acc = 0;
    const loop = now => {
      acc += Math.min(0.1, (now - last) / 1000); last = now;
      while (acc >= 1 / 60) { this.step(); acc -= 1 / 60; }
      this.draw();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  },
};
addEventListener('load', () => Game.start());
