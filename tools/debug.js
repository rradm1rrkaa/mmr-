// Помощники для проверки из консоли: листы скриншотов и прогон без реального времени
window.shots = (fns, cols = 2) => {
  const Q = 2;
  document.getElementById('dbg')?.remove(); const c = document.createElement('canvas'); c.id = 'dbg'; c.width = 480 * cols * Q; c.height = 270 * Q * Math.ceil(fns.length / cols);
  c.style.cssText = 'position:fixed;left:0;top:0;z-index:9;width:100vw;image-rendering:pixelated'; const x = c.getContext('2d');
  fns.forEach((f, i) => { f(); Game.draw(); x.drawImage(Game.canvas, (i % cols) * 480 * Q, Math.floor(i / cols) * 270 * Q, 480 * Q, 270 * Q); }); document.body.append(c);
};
window.run = (n, fn) => { for (let i = 0; i < n; i++) { if (fn) fn(i); Game.step(); } };
window.tap = a => { Input.press(a, 'dbg'); Game.step(); Input.release(a, 'dbg'); };
window.skip = (max = 60) => { let n = 0; while (Game.top instanceof Dialogue && n++ < max) tap('ok'); return n; };
window.goMap = (id, sp, h) => { if (!(Game.scenes[0] instanceof StoryWorld)) Game.go(new StoryWorld()); while (Game.scenes.length > 1) Game.pop(); const w = Game.scenes[0]; w.load(id, sp); if (h) w.hour = h; skip(); run(30); w.banner = 0; w.fade = 0; w.toasts = []; return w; };
Game.manual = true;
// Достижимость: грубая модель двойного прыжка по тайлам. Возвращает точки, до которых не добраться.
window.reach = (id, sp) => {
  const w = goMap(id, sp), m = w.map, ok = (x, y) => m.solid(x, y) || m.at(x, y) === T.ONEWAY || m.at(x, y) === T.LADDER, free = (x, y) => !m.solid(x, y);
  const movers = w.movers.map(v => [v.ox, v.ox + v.dx, v.oy / 16]); const mv = (x, y) => movers.some(([a, b, q]) => Math.floor(q) === y && x * 16 >= Math.min(a, b) - 24 && x * 16 <= Math.max(a, b) + 8);
  const stand = (x, y) => (ok(x, y) || mv(x, y)) && free(x, y - 1) && free(x, y - 2) && m.at(x, y - 1) !== T.SPIKE, seen = new Set(), q = [];
  const push = (x, y) => { const k = x + ',' + y; if (!seen.has(k)) { seen.add(k); q.push([x, y]); } };
  const p = w.player; for (let y = Math.floor(p.y / 16); y < m.h; y++) if (stand(Math.floor(p.x / 16), y)) { push(Math.floor(p.x / 16), y); break; }
  const clear = (x0, y0, x1, y1) => { const top = Math.min(y0, y1) - (Math.abs(x1 - x0) > 1 ? 1 : 0); for (let y = y0 - 1; y >= top - 1; y--) if (!free(x0, y)) return false; const s = Math.sign(x1 - x0); for (let x = x0; x !== x1 + s; x += s || 1) { if (!free(x, top - 1)) return false; if (!s) break; } for (let y = top - 1; y < y1; y++) if (!free(x1, y)) return false; return true; };
  while (q.length) { const [x, y] = q.pop(); for (let dx = -8; dx <= 8; dx++) for (let dy = -5; dy <= 14; dy++) { const X = x + dx, Y = y + dy; if (X < 0 || X >= m.w || Y < 1 || Y >= m.h || !stand(X, Y) || Math.abs(dx) > 8 - Math.max(0, -dy)) continue; if (clear(x, y, X, Y)) push(X, Y); } for (const d of [-1, 1]) { let Y = y; while (m.at(x, Y + (d > 0 ? 0 : -1)) === T.LADDER && Y > 0 && Y < m.h) { Y += d; if (stand(x, Y)) push(x, Y); for (const s of [-1, 1]) if (stand(x + s, Y)) push(x + s, Y); } } }
  const bad = []; for (const e of w.ents) if (e instanceof Pick || e instanceof Spot || e instanceof Exit) { const X = Math.floor(e.x / 16), Y = Math.round(e.y / 16); let hit = false; for (let a = -2; a <= 2; a++) for (let b = -1; b <= 3; b++) if (seen.has((X + a) + ',' + (Y + b))) hit = true; if (!hit) bad.push(`${e.constructor.name}:${e.id || (typeof e.label === 'string' ? e.label : '') || ''}@${X},${Y}`); }
  return id + ': ' + seen.size + (bad.length ? ' НЕТ ПУТИ ' + bad.join(' | ') : ' ок');
};
// Боец-автопилот: целится, держит дистанцию, прыгает от угроз
window.fight = (sec, god) => {
  const w = Game.scenes[0], p = w.player; let hits = 0, hp = p.hp, i = 0, jt = 0; const hold = (a, on) => on ? Input.press(a, 'bot') : Input.release(a, 'bot'); Input.usedMouse = true;
  for (; i < sec * 60 && w.boss && !w.boss.dead && !w.boss.kneel && !w.over; i++) {
    if (Game.top instanceof Dialogue) { tap('ok'); continue; } const b = w.boss; let tx = b.x, ty = b.y - b.h / 2;
    const s = (b.stals || []).find(s => s.cd <= 0 && !s.fall && Math.abs(s.x - b.x) < 26); if (s) { tx = s.x; ty = s.y + 12; }
    Input.mouse.x = tx - w.cam.x; Input.mouse.y = ty - w.cam.y; const far = b.x - p.x, d = Math.abs(far);
    const threat = w.shots.some(q => q.team === 'e' && Math.hypot(q.x - p.x, q.y - p.y + 10) < 44) || w.ents.some(e => e.hazard && !(e instanceof Warn) && Math.abs(e.x - p.x) < e.w / 2 + 34 && Math.abs(e.y - p.y) < 30) || w.ents.some(e => e instanceof Warn && e.time < 0.12 && Math.abs(e.x - p.x) < e.w / 2) || (d < 60 && b.alpha === 1);
    let mv = d > 190 ? Math.sign(far) : d < 110 ? -Math.sign(far) : 0; if (p.x < 60 && mv < 0) mv = 1; if (p.x > w.map.pw - 60 && mv > 0) mv = -1; hold('left', mv < 0); hold('right', mv > 0); hold('fire', true);
    if (threat && jt <= 0) { hold('jump', false); hold('jump', true); jt = 0.35; if (Math.random() < 0.4) hold('dash', true); } jt -= 1 / 60; if (jt < 0.1) { hold('jump', false); hold('dash', false); } hold('ability', p.cd <= 0 && i % 2 === 0); if (p.hp < p.maxHp * 0.4 && w.st.bag.cocoa) hold('item', i % 20 === 0);
    Game.step(); if (p.hp < hp) hits += hp - p.hp; hp = p.hp; if (god && p.hp < 40) p.hp = hp = p.maxHp;
  }
  for (const a of ['left', 'right', 'fire', 'jump', 'dash', 'ability', 'item']) hold(a, false); return { t: +(i / 60).toFixed(1), dmg: Math.round(hits), boss: w.boss ? Math.round(w.boss.hp) : 0, over: !!w.over };
};
window.useSpot = (match) => { const w = Game.scenes[0], e = w.ents.find(match); if (!e) return 'НЕТ ТОЧКИ'; w.player.x = e.x; w.player.y = e.y; w.player.vx = w.player.vy = 0; w.player.inv = 9; run(3); if (Game.top !== w) return 'диалог'; tap('use'); return 'ok'; };
window.byLabel = s => e => e instanceof Spot && (typeof e.label === 'function' ? e.label(Game.scenes[0]) : e.label).includes(s);
window.sleep = ms => new Promise(r => setTimeout(r, ms));
// реальное время без requestAnimationFrame: вкладка может быть в фоне
window.live = async (sec, fn) => { const t0 = performance.now(); let n = 0; while (performance.now() - t0 < sec * 1000) { const want = (performance.now() - t0) / 1000 * 60; while (n < want) { if (fn) fn(n); Game.step(); n++; } await sleep(16); } };
window.spr = (names, cols, k = 3) => { document.getElementById('dbg')?.remove(); const c = document.createElement('canvas'), x = c.getContext('2d'); c.id = 'dbg'; c.width = cols * 48 * k; c.height = Math.ceil(names.length / cols) * 64 * k; c.style.cssText = 'position:fixed;left:0;top:0;z-index:9;max-width:100vw;max-height:100vh;background:#7a92b0'; x.scale(k, k); x.imageSmoothingEnabled = false; names.forEach((n, i) => Sprites.draw(x, n, i % cols * 48 + 24, Math.floor(i / cols) * 64 + 62)); document.body.append(c); };
