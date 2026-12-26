// Ввод по физическим клавишам (e.code), поэтому русская раскладка не мешает
const KEYMAP = {
  KeyA: ['left'], ArrowLeft: ['left'], KeyD: ['right'], ArrowRight: ['right'],
  Space: ['jump', 'ok'], KeyW: ['up'], ArrowUp: ['up'], KeyS: ['down'], ArrowDown: ['down'],
  KeyF: ['fire'], KeyJ: ['fire'], KeyE: ['ability'], KeyK: ['ability'], KeyQ: ['ability'],
  Enter: ['ok'], NumpadEnter: ['ok'], Escape: ['pause'], KeyP: ['pause'], KeyM: ['mute'], KeyG: ['board'], KeyR: ['restart'],
};
const Input = {
  held: {}, edge: new Set(), click: null, mouse: { x: -1, y: -1, moved: false },
  down(a) { return !!this.held[a]; },
  pressed(a) { return this.edge.has(a); },
  press(a, src) {
    const set = this.held[a] || (this.held[a] = new Set());
    if (!set.size) this.edge.add(a);
    set.add(src);
  },
  release(a, src) {
    const set = this.held[a];
    if (!set) return;
    set.delete(src);
    if (!set.size) delete this.held[a];
  },
  endStep() { this.edge.clear(); this.click = null; this.mouse.moved = false; },
  clear() { this.held = {}; this.edge.clear(); this.click = null; },
  init(canvas) {
    addEventListener('keydown', e => {
      const acts = KEYMAP[e.code];
      if (!acts || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      if (!e.repeat) acts.forEach(a => this.press(a, e.code));
    });
    addEventListener('keyup', e => (KEYMAP[e.code] || []).forEach(a => this.release(a, e.code)));
    const pos = e => {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * VIEW_W / r.width, y: (e.clientY - r.top) * VIEW_H / r.height };
    };
    canvas.addEventListener('pointermove', e => { Object.assign(this.mouse, pos(e), { moved: true }); });
    canvas.addEventListener('pointerdown', e => {
      canvas.focus();
      this.click = pos(e); Object.assign(this.mouse, this.click);
      if (e.pointerType === 'mouse' && e.button === 0) this.press('fire', 'mouse');
    });
    addEventListener('pointerup', () => this.release('fire', 'mouse'));
    canvas.addEventListener('contextmenu', e => e.preventDefault());
  },
};
