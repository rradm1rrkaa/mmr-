// Весь звук синтезируется на лету: чиптюн-музыка и эффекты без единого файла
const NOTE = n => 440 * 2 ** ((n - 69) / 12);
const SONGS = {
  // припев Jingle Bells (народная классика 1857 года)
  run: { bpm: 176, lead: [76, 76, 76, 0, 76, 76, 76, 0, 76, 79, 72, 74, 76, 0, 0, 0, 77, 77, 77, 77, 77, 76, 76, 76, 76, 74, 74, 76, 74, 0, 79, 0, 76, 76, 76, 0, 76, 76, 76, 0, 76, 79, 72, 74, 76, 0, 0, 0, 77, 77, 77, 77, 77, 76, 76, 76, 79, 79, 77, 74, 72, 0, 0, 0],
    bass: [48, 48, 48, 48, 53, 48, 50, 43, 48, 48, 48, 48, 53, 48, 43, 48], wave: 'square', vol: 0.035 },
  boss: { bpm: 210, lead: [57, 0, 57, 60, 0, 57, 63, 62, 57, 0, 57, 60, 65, 64, 60, 56, 57, 0, 57, 60, 0, 57, 63, 62, 69, 68, 65, 64, 60, 59, 56, 0], bass: [33, 33, 36, 32, 33, 33, 38, 32], wave: 'sawtooth', vol: 0.03 },
  menu: { bpm: 104, lead: [72, 0, 76, 0, 79, 0, 76, 0, 74, 0, 77, 0, 81, 0, 77, 0, 71, 0, 74, 0, 79, 0, 74, 0, 72, 0, 76, 0, 84, 0, 0, 0], bass: [48, 50, 43, 48], wave: 'triangle', vol: 0.06 },
};
const Sound = {
  ctx: null, song: null, step: 0, next: 0,
  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    this.ctx = new AC(); this.out = this.ctx.createGain(); this.out.gain.value = Save.data.muted ? 0 : 1; this.out.connect(this.ctx.destination);
    const len = this.ctx.sampleRate * 0.5, b = this.ctx.createBuffer(1, len, this.ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.noiseBuf = b; setInterval(() => this.tick(), 60);
  },
  mute() { Save.data.muted = !Save.data.muted; Save.store(); if (this.out) this.out.gain.value = Save.data.muted ? 0 : 1; if (Save.data.muted && window.speechSynthesis) speechSynthesis.cancel(); },
  tone(f0, f1, t, wave = 'square', vol = 0.07, at = 0) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), s = Math.max(at, c.currentTime);
    o.type = wave; o.frequency.setValueAtTime(f0, s); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), s + t);
    g.gain.setValueAtTime(vol, s); g.gain.exponentialRampToValueAtTime(0.0008, s + t);
    o.connect(g).connect(this.out); o.start(s); o.stop(s + t + 0.02);
  },
  noise(t, vol = 0.1, freq = 1200, at = 0) {
    const c = this.ctx, n = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(), s = Math.max(at, c.currentTime);
    n.buffer = this.noiseBuf; f.type = 'lowpass'; f.frequency.value = freq; g.gain.setValueAtTime(vol, s); g.gain.exponentialRampToValueAtTime(0.0008, s + t);
    n.connect(f).connect(g).connect(this.out); n.start(s); n.stop(s + t);
  },
  arp(notes, d, wave, vol) { notes.forEach((n, i) => this.tone(NOTE(n), NOTE(n), d * 1.6, wave, vol, this.ctx.currentTime + i * d)); },
  play(name) {
    if (!this.ctx || Save.data.muted) return;
    const T = (...a) => this.tone(...a), N = (...a) => this.noise(...a);
    ({
      jump: () => T(260, 560, 0.13), throw: () => N(0.09, 0.07, 2400), hit: () => T(320, 140, 0.07, 'square', 0.05), stomp: () => { T(180, 60, 0.14); N(0.08, 0.1, 700); },
      gift: () => this.arp([84, 91], 0.05, 'square', 0.045), hurt: () => { T(420, 90, 0.28, 'sawtooth', 0.08); N(0.15, 0.1); }, lose: () => this.arp([67, 63, 60, 55], 0.13, 'square', 0.06), over: () => T(110, 50, 0.5, 'sawtooth', 0.05),
      land: () => { N(0.25, 0.22, 380); T(90, 35, 0.25, 'triangle', 0.18); }, magic: () => this.arp([88, 92, 95, 100], 0.035, 'triangle', 0.06), ice: () => { N(0.3, 0.13, 5200); T(1400, 500, 0.2, 'triangle', 0.05); },
      door: () => { N(0.4, 0.14, 420); T(80, 55, 0.4, 'triangle', 0.14); }, honk: () => { T(520, 520, 0.09, 'square', 0.05); T(520, 520, 0.12, 'square', 0.05, this.ctx.currentTime + 0.13); }, slide: () => N(0.3, 0.05, 3000),
      buy: () => this.arp([76, 80, 83, 88], 0.06, 'square', 0.05), no: () => T(150, 110, 0.16, 'square', 0.06), ok: () => T(660, 880, 0.07, 'square', 0.04), talk: () => T(230 + Math.random() * 80, 200, 0.035, 'square', 0.025),
      heal: () => this.arp([72, 76, 79, 84], 0.06, 'triangle', 0.09), guard: () => this.arp([79, 74, 79], 0.05, 'square', 0.05), bossdown: () => { N(0.5, 0.25, 600); this.arp([72, 71, 70, 69, 68, 67], 0.1, 'sawtooth', 0.05); },
      brat: () => { this.speak('Брат.'); T(110, 70, 0.4, 'sawtooth', 0.1); }, flow: () => this.arp([60, 67, 72, 67, 79], 0.06, 'sawtooth', 0.05), slap: () => { N(0.3, 0.3, 1500); T(140, 40, 0.3, 'triangle', 0.2); }, chill: () => this.arp([72, 79, 76, 84], 0.14, 'triangle', 0.08),
      boom: () => { N(0.4, 0.12, 900); T(700, 1200, 0.1, 'triangle', 0.03); },
    }[name] || (() => {}))();
  },
  // слово произносит обычный синтезатор речи браузера
  speak(s) { try { const u = new SpeechSynthesisUtterance(s); u.lang = 'ru-RU'; u.pitch = 0.4; u.rate = 0.85; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { /* речи нет, хватит баса */ } },
  setSong(n) { if (this.song === n) return; this.song = n; this.step = 0; if (this.ctx) this.next = this.ctx.currentTime + 0.1; },
  tick() {
    const s = SONGS[this.song], c = this.ctx;
    if (!s || c.state !== 'running' || Save.data.muted || document.hidden || Game.top instanceof Pause) { this.next = c.currentTime + 0.1; return; }
    const d = 60 / s.bpm / (s === SONGS.menu ? 2 : 1);
    if (this.next < c.currentTime - 0.3) this.next = c.currentTime;
    while (this.next < c.currentTime + 0.16) {
      const i = this.step++ % s.lead.length, n = s.lead[i], b = s.bass[Math.floor(i / s.lead.length * s.bass.length)], at = this.next;
      if (n) this.tone(NOTE(n), NOTE(n), d * 0.95, s.wave, s.vol, at);
      if (i % 2 === 0) this.tone(NOTE(b), NOTE(b), d * 1.2, 'triangle', 0.09, at); else if (s !== SONGS.menu) this.tone(NOTE(b + 12), NOTE(b + 12), d * 0.6, 'triangle', 0.06, at);
      if (s !== SONGS.menu) this.noise(0.03, i % 2 ? 0.03 : 0.012, 9000, at);
      this.next += d;
    }
  },
};
