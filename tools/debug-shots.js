// Лист скриншотов поверх страницы, для быстрой проверки вида
window.shots = (fns, cols = 3) => {
  document.getElementById('dbg')?.remove();
  const c = document.createElement('canvas'); c.id = 'dbg';
  c.width = 384 * cols; c.height = 216 * Math.ceil(fns.length / cols);
  c.style.cssText = 'position:fixed;left:0;top:0;z-index:9;width:100vw;image-rendering:pixelated';
  const x = c.getContext('2d');
  fns.forEach((f, i) => { f(); Game.draw(); x.drawImage(Game.canvas, (i % cols) * 384, Math.floor(i / cols) * 216); });
  document.body.append(c);
};
