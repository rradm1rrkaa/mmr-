// Кнопки для телефона: появляются только на сенсорном экране и только во время игры
const Touch = {
  init() {
    if (!matchMedia('(pointer: coarse)').matches) return;
    document.body.classList.add('touch');
    const el = document.createElement('div'); el.id = 'pad';
    const btns = [['left', '◀', 'l1'], ['right', '▶', 'l2'], ['down', '▼', 'l3'], ['jump', '▲', 'r1'], ['fire', '●', 'r2'], ['ability', 'E', 'r3'], ['up', 'ВХОД', 'r4']];
    for (const [act, label, cls] of btns) {
      const b = document.createElement('button'); b.className = cls; b.textContent = label;
      b.setAttribute('aria-label', { left: 'Влево', right: 'Вправо', down: 'Присесть', jump: 'Прыжок', fire: 'Снежок', ability: 'Коронный приём', up: 'Войти' }[act]);
      const off = () => { Input.release(act, 'pad'); b.classList.remove('on'); };
      b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); Sound.unlock(); Input.press(act, 'pad'); b.classList.add('on'); });
      for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, off);
      b.addEventListener('contextmenu', e => e.preventDefault());
      el.append(b);
    }
    document.body.append(el); this.el = el; this.enter = el.querySelector('.r4');
  },
  sync(scene) { if (!this.el) return; const on = scene instanceof Play && !scene.over; this.el.classList.toggle('show', on); if (on) this.enter.classList.toggle('show', !!scene.nearDoor); },
};
