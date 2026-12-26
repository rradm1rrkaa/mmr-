// Прогресс игрока в localStorage
const Save = {
  key: 'winter-run-save',
  data: { bank: 0, hero: 'danila', hat: null, heroes: ['danila', 'zaya'], hats: [], ny: {}, boards: [], board: null, shoesOwn: [], shoes: null, pets: [], pet: null, xp: 0, mmr: 0, claimed: [], premium: false, boxes: 3, heroBoxes: 1, pity: 0, tokens: 3, gym: { str: 0, run: 0 }, chapter: 0, boss: false, best: 0, won: false, muted: false, intro: false },
  load() {
    try { Object.assign(this.data, JSON.parse(localStorage.getItem(this.key) || '{}')); } catch { /* приватный режим: играем без сохранения */ }
    const d = this.data;
    const migrate = id => id === 'teacher' ? 'danila' : id === 'rgb' ? 'chroma' : id;
    d.heroes = [...new Set(Array.isArray(d.heroes) ? d.heroes.map(migrate) : [])];
    d.hero = migrate(d.hero);
    for (const h of ['danila', 'zaya']) if (!d.heroes.includes(h)) d.heroes.push(h);
    if (!HEROES[d.hero] || !d.heroes.includes(d.hero)) d.hero = 'danila';
    if (d.hat && !HATS[d.hat]) d.hat = null;
  },
  store() { try { localStorage.setItem(this.key, JSON.stringify(this.data)); } catch { /* нет доступа к хранилищу */ } },
};
