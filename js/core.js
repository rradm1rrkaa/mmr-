// Ядро: экран, ввод, цикл игры
const VIEW_W = 480, VIEW_H = 270, TILE = 16;
let RES = 2;   // физических пикселей холста на один игровой: мир остаётся пиксельным, а персонажи рисуются в полном качестве

const KEYMAP = {
  KeyA: ['left'], ArrowLeft: ['left'], KeyD: ['right'], ArrowRight: ['right'],
  KeyW: ['up'], ArrowUp: ['up'], KeyS: ['down'], ArrowDown: ['down'],
  Space: ['jump', 'ok'], Enter: ['ok'], NumpadEnter: ['ok'], KeyE: ['use'],
  KeyQ: ['ability'], KeyF: ['item'], KeyC: ['nextitem'], KeyR: ['swap'], ShiftLeft: ['dash'], ShiftRight: ['dash'],
  Digit1: ['slot1', 'd1'], Digit2: ['slot2', 'd2'], Digit3: ['slot3', 'd3'], Digit4: ['d4'], Digit5: ['d5'], Digit6: ['d6'], Digit7: ['d7'], Digit8: ['d8'], Digit9: ['d9'], Digit0: ['d0'],
  Tab: ['journal'], KeyJ: ['journal'], Escape: ['pause'], KeyP: ['pause'], KeyM: ['mute'], Backspace: ['back'], KeyT: ['chat'], KeyG: ['board'],
};
const Input = {
  held: {}, edge: new Set(), click: null, ptr: false, wheel: 0, mouse: { x: 240, y: 135, moved: false }, usedMouse: false, last: '',
  down(a) { return !!this.held[a]; },
  pressed(a) { return this.edge.has(a); },
  press(a, src) { const s = this.held[a] || (this.held[a] = new Set()); if (!s.size) this.edge.add(a); s.add(src); },
  release(a, src) { const s = this.held[a]; if (!s) return; s.delete(src); if (!s.size) delete this.held[a]; },
  endStep() { this.edge.clear(); this.click = null; this.wheel = 0; this.mouse.moved = false; },
  clear() { this.held = {}; this.ptr = false; this.endStep(); },
  init(cv) {
    addEventListener('keydown', e => {
      this.last = (this.last + e.code.replace(/Key|Arrow/, '')[0]).slice(-12);
      const acts = KEYMAP[e.code];
      if (!acts || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault(); if (!e.repeat) acts.forEach(a => this.press(a, e.code));
    });
    addEventListener('keyup', e => (KEYMAP[e.code] || []).forEach(a => this.release(a, e.code)));
    const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * VIEW_W / r.width, y: (e.clientY - r.top) * VIEW_H / r.height }; };
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') this.usedMouse = true; Object.assign(this.mouse, pos(e), { moved: true }); });
    cv.addEventListener('pointerdown', e => {
      cv.focus(); this.ptr = true; this.click = pos(e); Object.assign(this.mouse, this.click);
      if (e.pointerType !== 'mouse') return;
      this.usedMouse = true; this.press(e.button === 2 ? 'ability' : 'fire', 'mouse' + e.button);
    });
    for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => { this.ptr = false; });   // палец или кнопка мыши ещё прижаты
    addEventListener('pointerup', e => { this.release('fire', 'mouse' + e.button); this.release('ability', 'mouse' + e.button); });
    addEventListener('wheel', e => { this.wheel = Math.sign(e.deltaY); }, { passive: true });
    cv.addEventListener('contextmenu', e => e.preventDefault());
  },
};

const Game = {
  scenes: [], t: 0,
  get top() { return this.scenes[this.scenes.length - 1]; },
  go(s) { for (const o of this.scenes) if (o.leave) o.leave(); this.scenes = [s]; Input.clear(); },
  push(s) { this.scenes.push(s); Input.clear(); },
  pop() { this.scenes.pop(); Input.clear(); },
  sfx(n) { Sound.play(n); },
  step(dt = 1 / 60) {
    this.t += dt;
    if (Input.pressed('mute')) Sound.mute();
    // в сетевой игре мир под меню не замирает
    for (const s of this.scenes.slice(0, -1)) if (s.live) s.update(dt, true);
    const s = this.top; if (s) s.update(dt);
    const w = this.scenes[0]; if (w) Sound.setSong(w.song || 'menu');
    Touch.sync(this.top);
    Input.endStep();
  },
  draw() {
    this.ctx.setTransform(RES, 0, 0, RES, 0, 0); this.ctx.globalAlpha = 1;
    for (const s of this.scenes) s.draw(this.ctx);
    CursorSnow.draw(this.ctx);
    this.cursor(this.ctx);
  },
  cursor(ctx) {
    if (!Input.usedMouse) return;
    const { x, y } = Input.mouse, X = Math.round(x), Y = Math.round(y), w = this.top instanceof World ? this.top : null;
    if (!w) { Sprites.drawAt(ctx, 'cursor', X, Y); return; }
    const p = w.player, k = p.recoil > 0 ? 3 : 0, c = p.empty > 0 ? 'R' : 'P';
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { UI.box(ctx, X + a * (5 + k) - (a ? 2 : 1), Y + b * (5 + k) - (b ? 2 : 1), a ? 5 : 3, b ? 5 : 3, 'K'); UI.box(ctx, X + a * (5 + k) - (a ? 1 : 0), Y + b * (5 + k) - (b ? 1 : 0), a ? 3 : 1, b ? 3 : 1, c); }
    UI.box(ctx, X, Y, 1, 1, 'W');
  },
  fit() {
    const dpr = devicePixelRatio || 1, k = Math.min(innerWidth * dpr / VIEW_W, innerHeight * dpr / VIEW_H);
    const s = (Math.floor(k) / k > 0.88 ? Math.floor(k) : k) / dpr;
    const real = s * dpr, r = Math.max(2, Math.min(4, Math.ceil(real - 0.02))); if (r !== RES || this.canvas.width !== VIEW_W * r) { RES = r; this.canvas.width = VIEW_W * r; this.canvas.height = VIEW_H * r; this.ctx.imageSmoothingEnabled = false; Light.buf = null; Skins.cache.clear(); }
    this.canvas.style.imageRendering = Math.abs(real - Math.round(real)) < 0.02 ? 'pixelated' : 'auto';
    this.canvas.style.width = VIEW_W * s + 'px'; this.canvas.style.height = VIEW_H * s + 'px';
  },
  start() {
    this.canvas = document.getElementById('game'); this.ctx = this.canvas.getContext('2d'); this.ctx.imageSmoothingEnabled = false;
    Input.init(this.canvas); CursorSnow.init(this.canvas); Touch.init(); Save.load(); this.fit(); addEventListener('resize', () => this.fit());
    for (const e of ['keydown', 'pointerdown']) addEventListener(e, () => Sound.unlock());
    Save.load(); Story.load(); this.go(new Title());
    const room = new URLSearchParams(location.search).get('room'); if (/^\d{5}$/.test(room || '')) this.push(new NetMenu('', room));
    const away = () => { Input.clear(); if (this.top instanceof World && !this.top.live && !this.top.over) this.push(new Pause(this.top)); };
    addEventListener('blur', away);
    document.addEventListener('visibilitychange', () => { if (document.hidden) away(); });
    let last = performance.now(), acc = 0;
    const tick = (now, cap) => { acc += Math.min(cap, (now - last) / 1000); last = now; while (acc >= 1 / 60) { this.step(); acc -= 1 / 60; } };
    const loop = now => { if (!this.manual) { tick(now, 0.1); this.draw(); } requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    // хозяин сетевой комнаты свернул вкладку: мир продолжает жить
    setInterval(() => { if (!this.manual && document.hidden && this.scenes[0] && this.scenes[0].live) tick(performance.now(), 1.2); }, 200);
  },
};
addEventListener('load', () => Game.start());

Sprites.drawAt = function (ctx, name, x, y) { ctx.drawImage(this.get(name), Math.round(x), Math.round(y)); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
