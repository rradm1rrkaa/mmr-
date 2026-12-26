// Экранные кнопки для телефона
const Touch = {
  el: null,
  init() {
    if (!matchMedia('(pointer: coarse)').matches || matchMedia('(any-pointer: fine)').matches) return;
    const el = document.createElement('div'); el.id = 'pad';
    // [действие, подпись, сторона, x, y, класс, aria]
    for (const [act, label, side, x, y, cls, aria] of [['left', '◀', 'left', 10, 20, '', 'Влево'], ['right', '▶', 'left', 126, 20, '', 'Вправо'], ['down', '▼', 'left', 68, 14, 'alt', 'Присесть'], ['up', '▲', 'left', 68, 74, 'alt', 'Вверх'], ['jump', '⤒', 'right', 10, 20, '', 'Прыжок'], ['fire', '●', 'right', 70, 20, 'hot', 'Огонь'], ['use', 'E', 'right', 10, 80, 'hot', 'Действие'], ['dash', '»', 'right', 70, 80, 'alt', 'Рывок'], ['ability', 'Q', 'right', 130, 20, 'alt', 'Приём'], ['item', 'F', 'right', 130, 80, 'alt', 'Предмет'], ['swap', '⇄', 'right', 190, 20, 'alt', 'Сменить оружие'], ['board', 'G', 'right', 190, 80, 'alt', 'Сноуборд']]) {
      const b = document.createElement('button'); b.textContent = label; b.className = cls; b.setAttribute('aria-label', aria); b.style[side] = `calc(${x}px + env(safe-area-inset-${side}))`; b.style.bottom = y + 'px';
      const off = () => { Input.release(act, 'pad'); b.classList.remove('on'); };
      b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); Sound.unlock(); Input.press(act, 'pad'); b.classList.add('on'); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, off); b.addEventListener('contextmenu', e => e.preventDefault()); el.append(b);
    }
    document.body.append(el); this.el = el;
  },
  sync(s) { if (this.el) this.el.classList.toggle('show', s instanceof World && !s.over); },
};
