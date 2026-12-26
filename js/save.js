// Прогресс игрока в localStorage
const Save = {
  key: 'winter-run-save',
  data: { bank: 0, hero: 'zaya', hat: null, heroes: ['zaya'], hats: [], chapter: 0, boss: false, best: 0, won: false, muted: false, intro: false },
  load() {
    try { Object.assign(this.data, JSON.parse(localStorage.getItem(this.key) || '{}')); } catch { /* приватный режим: играем без сохранения */ }
    const d = this.data;
    if (!HEROES[d.hero] || !d.heroes.includes(d.hero)) d.hero = 'zaya';
    if (d.hat && !HATS[d.hat]) d.hat = null;
  },
  store() { try { localStorage.setItem(this.key, JSON.stringify(this.data)); } catch { /* нет доступа к хранилищу */ } },
};
