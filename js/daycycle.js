// Дневной цикл: цвет неба, яркость мира, звёзды. Время в часах 0..24.
const DAY_KEYS = [
  // час, [верх, выше середины, ниже середины, горизонт], тон мира, видимость звёзд
  [0, ['K', 'N', 'S', 'B'], '#7c8bc4', 1],
  [5, ['K', 'N', 'S', 'V'], '#8791c4', 0.9],
  [6.4, ['N', 'S', 'R', 'O'], '#e0b0a4', 0.3],
  [7.6, ['B', 'G', 'H', 'P'], '#ffe6cc', 0],
  [10, ['B', 'G', 'L', 'I'], '#ffffff', 0],
  [14, ['B', 'G', 'L', 'I'], '#ffffff', 0],
  [16.5, ['B', 'G', 'H', 'P'], '#fff0d6', 0],
  [18, ['S', 'V', 'R', 'O'], '#eeb09c', 0.15],
  [19.5, ['K', 'N', 'V', 'R'], '#a298c4', 0.7],
  [21, ['K', 'N', 'S', 'B'], '#7c8bc4', 1],
  [24, ['K', 'N', 'S', 'B'], '#7c8bc4', 1],
];
const mixHex = (a, b, k) => {
  const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16);
  const f = s => Math.round(((p >> s) & 255) + (((q >> s) & 255) - ((p >> s) & 255)) * k);
  return '#' + ((1 << 24) | (f(16) << 16) | (f(8) << 8) | f(0)).toString(16).slice(1);
};
const divHex = (a, b) => {
  const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16);
  const f = s => Math.min(255, Math.round(((p >> s) & 255) * 255 / Math.max(1, (q >> s) & 255)));
  return '#' + ((1 << 24) | (f(16) << 16) | (f(8) << 8) | f(0)).toString(16).slice(1);
};
const DayCycle = {
  last: null,
  at(hour) {
    hour = ((hour % 24) + 24) % 24;
    if (this.last && Math.abs(this.last.hour - hour) < 0.004) return this.last;
    let i = 0;
    while (i < DAY_KEYS.length - 2 && DAY_KEYS[i + 1][0] <= hour) i++;
    const a = DAY_KEYS[i], b = DAY_KEYS[i + 1], k = (hour - a[0]) / (b[0] - a[0]);
    const stops = a[1].map((c, j) => mixHex(PAL[c], PAL[b[1][j]], k));
    const bands = Array.from({ length: 9 }, (_, n) => { const p = n / 8 * 3, j = Math.min(2, Math.floor(p)); return mixHex(stops[j], stops[j + 1], p - j); });
    // на экране небо ещё раз умножится на тон мира, поэтому заранее делим
    const tint = mixHex(a[2], b[2], k);
    return (this.last = { hour, bands: bands.map(c => divHex(c, tint)), tint, stars: a[3] + (b[3] - a[3]) * k });
  },
  clock(hour) {
    const m = Math.floor((((hour % 24) + 24) % 24) * 60 + 0.001);
    return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.floor(m % 60 / 10) * 10).padStart(2, '0');
  },
  phase(h) { h = ((h % 24) + 24) % 24; return h < 5 ? 'НОЧЬ' : h < 8 ? 'РАССВЕТ' : h < 11 ? 'УТРО' : h < 14 ? 'ПОЛДЕНЬ' : h < 17 ? 'ДЕНЬ' : h < 20 ? 'ЗАКАТ' : 'НОЧЬ'; },
};
