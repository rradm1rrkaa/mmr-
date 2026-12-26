// Коронные приёмы героев
const ABILITY_CD = 12;
const ABILITIES = {
  zaya(p, g) { g.text('ХРУСТЬ!', p.x, p.y - 40, 'O'); for (let i = -3; i <= 3; i++) g.ents.push(new Snowball(p.x + p.dir * 8, p.y - 9, p.dir, p.power, { sprite: 'shot_carrot', vy: i * 32 - 10, grav: 0, pierce: true })); g.sfx('throw'); },
  macan(p, g) { p.brat = 6; p.bubble = { s: 'БРАТ.', t: 1.6 }; g.sfx('brat'); g.dust(p.x, p.y - 14, 16, 'Y'); },
  madk1d(p, g) { p.flow = 4; p.bubble = { s: 'ФЛОУ!', t: 1 }; g.sfx('flow'); },
  shlepa(p, g) {
    g.sfx('slap'); g.shake = 0.4; g.text('ШЛЁП!', p.x, p.y - 42, 'P');
    for (let i = 0; i < 40; i++) { const a = i / 40 * 6.28; g.parts.push({ x: p.x, y: p.y - 10, vx: Math.cos(a) * 240, vy: Math.sin(a) * 240, t: 0.4, c: i % 2 ? 'P' : 'W', s: 3 }); }
    for (const e of [...g.ents]) if (!e.dead && Math.abs(e.x - p.x) < 105 && Math.abs(e.y - p.y) < 90) { if (e.foe) e.dead = true; else if (e.hit && e.breakable !== false) e.hit(6, g); }
  },
  capy(p, g) { g.slowT = 5; p.bubble = { s: 'ЧИЛЛ.', t: 1.4 }; if (!g.endless) g.heal(1); g.sfx('chill'); },
};
