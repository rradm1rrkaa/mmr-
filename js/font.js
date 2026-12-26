// Собственный пиксельный шрифт 5x7 с кириллицей. Каждая строка глифа: число 0..31 в системе с основанием 32.
const GLYPHS = {
  ' ': '0000000', 'А': 'EHHVHHH', 'Б': 'VGGUHHU', 'В': 'UHHUHHU', 'Г': 'VGGGGGG', 'Д': 'EAAAAVH',
  'Е': 'VGGUGGV', 'Ё': 'A0VGUGV', 'Ж': 'LLE4ELL', 'З': 'EH161HE', 'И': 'HHJLPHH', 'Й': 'A4HJLPH',
  'К': 'HIKOKIH', 'Л': 'F99999H', 'М': 'HRLLHHH', 'Н': 'HHHVHHH', 'О': 'EHHHHHE', 'П': 'VHHHHHH',
  'Р': 'UHHUGGG', 'С': 'EHGGGHE', 'Т': 'V444444', 'У': 'HHHF1HE', 'Ф': '4ELLE44', 'Х': 'HHA4AHH',
  'Ц': 'IIIIIV1', 'Ч': 'HHHF111', 'Ш': 'LLLLLLV', 'Щ': 'LLLLLV1', 'Ъ': 'O88E99E', 'Ы': 'HHHPLLP',
  'Ь': 'GGGUHHU', 'Э': 'EH171HE', 'Ю': 'ILLTLLI', 'Я': 'FHHF59H',
  'D': 'UHHHHHU', 'F': 'VGGUGGG', 'G': 'EHGNHHF', 'I': 'E44444E', 'J': '72222IC', 'L': 'GGGGGGV',
  'N': 'HPLJHHH', 'Q': 'EHHHLID', 'R': 'UHHUKIH', 'S': 'FGGE11U', 'U': 'HHHHHHE', 'V': 'HHHHHA4',
  'W': 'HHHLLRH', 'Y': 'HHA4444', 'Z': 'V1248GV',
  '0': 'EHJLPHE', '1': '4C4444E', '2': 'EH1248V', '3': 'V2421HE', '4': '26AIV22', '5': 'VGU11HE',
  '6': '68GUHHE', '7': 'V124888', '8': 'EHHEHHE', '9': 'EHHF12C',
  '.': '00000CC', ',': '0000448', '!': '4444404', '?': 'EH12404', ':': '0CC0CC0', '-': '000V000',
  '+': '044V440', '/': '11248GG', '%': 'OP248J3', '(': '2488842', ')': '8422248', '"': 'AA00000',
  "'": '4400000', '*': '0A4V4A0', '<': '248G842', '>': '8421248', '=': '00V0V00', '_': '000000V',
  ';': '0CC0CC8', '{': '6448446', '}': 'C44244C', '[': 'E88888E', ']': 'E22222E', '@': 'EHNLNGE', '#': 'AAVAVAA', '&': 'CIK8LID', '|': '4444444', '$': '4FKE5U4',
  '«': '05AKA50', '»': '0KA5AK0', '№': 'IIQM5IU', '♥': '0AVVE40', '•': '00EEE00',
};
for (const [lat, cyr] of Object.entries({ A: 'А', B: 'В', C: 'С', E: 'Е', H: 'Н', K: 'К', M: 'М', O: 'О', P: 'Р', T: 'Т', X: 'Х' })) GLYPHS[lat] = GLYPHS[cyr];
GLYPHS['—'] = GLYPHS['–'] = GLYPHS['-'];

const Font = {
  cache: new Map(),
  width(s, scale = 1) { return Math.max(0, s.length * 6 - 1) * scale; },
  render(s, color) {
    const key = color + s;
    let cv = this.cache.get(key);
    if (cv) return cv;
    if (this.cache.size > 500) this.cache.clear();
    cv = document.createElement('canvas');
    cv.width = Math.max(1, s.length * 6); cv.height = 7;
    const c = cv.getContext('2d');
    c.fillStyle = color;
    [...s].forEach((ch, i) => {
      const g = GLYPHS[ch] || GLYPHS['?'];
      for (let y = 0; y < 7; y++) {
        const bits = parseInt(g[y], 32);
        for (let x = 0; x < 5; x++) if (bits & (16 >> x)) c.fillRect(i * 6 + x, y, 1, 1);
      }
    });
    this.cache.set(key, cv);
    return cv;
  },
  draw(ctx, text, x, y, { color = 'W', scale = 1, align = 'left', shadow = null } = {}) {
    const s = String(text).toUpperCase();
    const w = this.width(s, scale);
    if (align === 'center') x -= w / 2;
    if (align === 'right') x -= w;
    x = Math.round(x); y = Math.round(y);
    if (shadow) ctx.drawImage(this.render(s, PAL[shadow]), x + scale, y + scale, s.length * 6 * scale, 7 * scale);
    ctx.drawImage(this.render(s, PAL[color] || color), x, y, s.length * 6 * scale, 7 * scale);
  },
  wrap(text, width) {
    const out = []; let line = '';
    for (const w of text.split(' ')) {
      const t = line ? line + ' ' + w : w;
      if (this.width(t) > width && line) { out.push(line); line = w; } else line = t;
    }
    if (line) out.push(line);
    return out;
  },
};
