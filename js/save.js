// Прогресс игрока в localStorage
const Save = {
  key: 'winter-run-save',
  data: { bank: 0, hero: 'teacher', hat: null, heroes: ['teacher'], hats: [], chapter: 0, boss: false, best: 0, won: false, muted: false, intro: false },
  load() {
    try { Object.assign(this.data, JSON.parse(localStorage.getItem(this.key) || '{}')); } catch { /* приватный режим: играем без сохранения */ }
    const d = this.data;
    // Владельцы красного варианта сохраняют доступ к герою через RGB.
    const migrate = id => id === 'punk' ? 'rgb' : id;
    const owned = Array.isArray(d.heroes) ? d.heroes.map(migrate) : [];
    d.heroes = [...new Set(['teacher', ...owned.filter(id => Object.hasOwn(HEROES, id))])];
    d.hero = d.heroes.includes(migrate(d.hero)) ? migrate(d.hero) : 'teacher';
    if (d.hat && !HATS[d.hat]) d.hat = null;
  },
  store() { try { localStorage.setItem(this.key, JSON.stringify(this.data)); } catch { /* нет доступа к хранилищу */ } },
};
