// Коронные приёмы героев
const ABILITY_CD = 12;
const ABILITIES = {
  teacher(p, g) {
    g.sfx('slap'); g.shake = 0.4; g.text('ЗВОНОК!', p.x, p.y - 42, 'P');
    for (let i = 0; i < 40; i++) { const a = i / 40 * 6.28; g.parts.push({ x: p.x, y: p.y - 10, vx: Math.cos(a) * 240, vy: Math.sin(a) * 240, t: 0.4, c: i % 2 ? 'P' : 'W', s: 3 }); }
    for (const e of [...g.ents]) if (!e.dead && Math.abs(e.x - p.x) < 105 && Math.abs(e.y - p.y) < 90) { if (e.foe) e.dead = true; else if (e.hit && e.breakable !== false) e.hit(6, g); }
  },
};
