// Мультиплеер без своего сервера. Браузеры соединяются напрямую по WebRTC.
// Чтобы найти друг друга по коду комнаты, они на пару секунд обмениваются «рукопожатием» через публичные MQTT-брокеры.
// Брокеров два и работают они параллельно: если один недоступен, хватит другого.
// Схема «звезда»: гости держат связь с хозяином, он пересылает сообщения остальным.
const NET = { brokers: ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'], prefix: 'winterrun2/', ice: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }], max: 4 };
// Крошечный MQTT-клиент: подключиться, подписаться на одну тему, публиковать
class Signal {
  constructor(topic, on) { this.topic = topic; this.on = on; this.socks = []; this.seen = new Set(); this.n = 0; NET.brokers.forEach((u, i) => this.dial(u, i)); this.ping = setInterval(() => this.socks.forEach(w => w && w.ok && w.readyState === 1 && w.send(new Uint8Array([0xc0, 0]))), 20000); }
  static str(s) { const b = new TextEncoder().encode(s); return [b.length >> 8, b.length & 255, ...b]; }
  static pack(type, body) { const len = []; let n = body.length; do { let d = n % 128; n = Math.floor(n / 128); if (n) d |= 128; len.push(d); } while (n); return new Uint8Array([type, ...len, ...body]); }
  dial(url, i) {
    if (this.closed) return; let w; try { w = new WebSocket(url, 'mqtt'); } catch { return; } w.binaryType = 'arraybuffer'; this.socks[i] = w; let buf = [];
    w.onopen = () => w.send(Signal.pack(0x10, [...Signal.str('MQTT'), 4, 2, 0, 60, ...Signal.str('wr' + Math.random().toString(36).slice(2, 12))]));
    w.onmessage = e => {
      buf.push(...new Uint8Array(e.data));
      for (;;) { let n = 0, k = 1, m = 1; if (buf.length < 2) return; for (;; k++) { if (k >= buf.length) return; n += (buf[k] & 127) * m; m *= 128; if (!(buf[k] & 128)) break; } k++; if (buf.length < k + n) return; const type = buf[0] >> 4, body = buf.slice(k, k + n); buf = buf.slice(k + n);
        if (type === 2 && !body[1]) w.send(Signal.pack(0x82, [0, 1, ...Signal.str(this.topic), 0])); if (type === 9) { w.ok = true; if (!this.up) { this.up = true; this.on.open(); } }
        if (type === 3) { const tl = body[0] * 256 + body[1]; try { const d = JSON.parse(new TextDecoder().decode(new Uint8Array(body.slice(2 + tl)))); if (!this.seen.has(d.id)) { this.seen.add(d.id); this.on.msg(d); } } catch { /* чужое сообщение */ } } }
    };
    w.onclose = () => { w.ok = false; if (!this.closed) setTimeout(() => this.dial(url, i), 4000); };
  }
  send(topic, m) { const s = new TextEncoder().encode(JSON.stringify({ ...m, id: Math.random().toString(36).slice(2) + this.n++ })), p = Signal.pack(0x30, [...Signal.str(topic), ...s]); for (const w of this.socks) if (w && w.ok && w.readyState === 1) w.send(p); }
  close() { this.closed = true; clearInterval(this.ping); this.socks.forEach(w => w && w.close()); }
}
class Link {
  constructor(on) { this.on = on; this.peers = new Map(); this.nextId = 1; this.closed = false; }
  topic(x) { return NET.prefix + this.code + '/' + x; }
  start(code, me, open) { this.code = code; this.mine = me; this.fuse = setTimeout(() => { if (!this.sig.up) this.on.error('Нет связи с сервисом комнат'); }, 9000); this.sig = new Signal(this.topic(me), { open, msg: m => this.signal(m) }); }
  send0(type, payload, dst) { this.sig.send(this.topic(dst), { type, payload, src: this.mine }); }
  create(code) { this.host = true; this.id = 0; this.start(code, 'host', () => { this.ready = true; this.on.open(); }); }
  join(code) {
    this.host = false; this.timer = setTimeout(() => { if (!this.ready) this.on.error(this.heard ? 'Комната есть, но сеть не пускает напрямую' : 'Комната не найдена'); }, 16000);
    this.start(code, 'g' + Math.random().toString(36).slice(2, 12), async () => { const p = this.peer('host'); p.r = p.pc.createDataChannel('r'); p.u = p.pc.createDataChannel('u', { ordered: false, maxRetransmits: 0 }); this.channel(p, p.r); this.channel(p, p.u); await p.pc.setLocalDescription(await p.pc.createOffer()); this.send0('OFFER', { sdp: p.pc.localDescription }, 'host'); });
  }
  peer(sig) {
    const pc = new RTCPeerConnection({ iceServers: NET.ice }), p = { sig, pc, q: [], id: this.host ? null : 0 }; this.peers.set(sig, p);
    pc.onicecandidate = e => { if (e.candidate) this.send0('CANDIDATE', { c: e.candidate }, sig); };
    pc.onconnectionstatechange = () => { if (['failed', 'closed', 'disconnected'].includes(pc.connectionState)) this.drop(p); };
    pc.ondatachannel = e => { if (e.channel.label === 'r') p.r = e.channel; else p.u = e.channel; this.channel(p, e.channel); }; return p;
  }
  channel(p, ch) { ch.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } this.recv(p, m); }; ch.onclose = () => this.drop(p); ch.onopen = () => { if (ch.label !== 'r') return; if (this.host) { if (this.live().length >= NET.max) { ch.send(JSON.stringify({ t: 'full' })); return; } p.id = this.nextId++; this.on.join(p.id); } else { this.ready = true; clearTimeout(this.timer); this.on.open(); setTimeout(() => this.sig.close(), 4000); } }; }
  live() { return [...this.peers.values()].filter(p => p.id !== null && p.r && p.r.readyState === 'open'); }
  async signal(m) {
    try {
      this.heard = true; if (m.type === 'OFFER' && this.host) { if (this.peers.has(m.src)) return; const p = this.peer(m.src); await p.pc.setRemoteDescription(m.payload.sdp); for (const c of p.q) await p.pc.addIceCandidate(c); p.q = []; await p.pc.setLocalDescription(await p.pc.createAnswer()); this.send0('ANSWER', { sdp: p.pc.localDescription }, m.src); return; }
      const p = this.peers.get(m.src); if (!p) return; if (m.type === 'ANSWER') { await p.pc.setRemoteDescription(m.payload.sdp); for (const c of p.q) await p.pc.addIceCandidate(c); p.q = []; } if (m.type === 'CANDIDATE') { if (p.pc.remoteDescription) await p.pc.addIceCandidate(m.payload.c); else p.q.push(m.payload.c); }
    } catch (e) { console.warn('Сигнал не принят', e); }
  }
  recv(p, m) { if (this.host) { m.f = p.id; if (m.t === 'full' || p.id === null) return; if (!m.h) this.cast(m, m.t === 'p', p.id); } this.on.msg(m); }
  put(p, s, fast) { const ch = fast && p.u && p.u.readyState === 'open' ? p.u : p.r; if (ch && ch.readyState === 'open' && (!fast || ch.bufferedAmount < 20000)) ch.send(s); }
  cast(m, fast, except) { const s = JSON.stringify(m); for (const p of this.live()) if (p.id !== except) this.put(p, s, fast); }       // хозяин: всем, гость: хозяину
  to(id, m) { const p = this.live().find(q => q.id === id); if (p) this.put(p, JSON.stringify(m)); }
  drop(p) { if (this.closed || !this.peers.has(p.sig)) return; this.peers.delete(p.sig); try { p.pc.close(); } catch { /* уже закрыто */ } if (p.id !== null) this.on.leave(p.id); }
  close() { this.closed = true; clearTimeout(this.fuse); clearTimeout(this.timer); for (const p of this.peers.values()) p.pc.close(); if (this.sig) this.sig.close(); }
}
// Другой игрок на экране
class Peer {
  constructor(id, info) { Object.assign(this, { id, x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0, w: 10, h: 21, dir: 1, f: 'idle_1', ang: 0, gun: 'snow', hp: 100, max: 100, gone: true, hero: 'zaya', hat: null, peer: true, dead: false, crouch: false }, info); }
  box() { return { x: this.x - 5, y: this.y - this.h, w: 10, h: this.h }; }
  hit() { this.flash = 0.1; }                                     // урон считает сам пострадавший
  update(dt) { this.tx += this.vx * dt; this.ty += this.vy * dt; const k = Math.min(1, dt * 16); if (Math.abs(this.tx - this.x) > 90) { this.x = this.tx; this.y = this.ty; } this.x += (this.tx - this.x) * k; this.y += (this.ty - this.y) * k; if (this.bubble && (this.bubble.t -= dt) <= 0) this.bubble = null; }
}
const FR = HERO_FRAMES, KINDS = Object.keys(MOBS), PC = ['M', 'R', 'P', 'C'], TREE_HP = 500, WAVES = 8, GOAL = 10;
class NetWorld extends World {
  constructor(link, mode, code, me) {
    super({ hp: 0, slots: [null, null], cur: 0, bag: { tangerine: 1 }, item: 'tangerine' });
    Object.assign(this, { net: this, link, mode, code, me, host: me === 0, live: true, pvp: mode === 'pvp', peers: new Map(), score: {}, nid: 0, sendT: 0, mobT: 0, state: 'play', wave: 0, waveT: 6, crateT: 4, treeHp: TREE_HP, respawn: 0, feed: [], stateT: 0 });
    this.load(mode === 'pvp' ? 'arena' : 'defense', 's' + (me % 4)); this.hour = mode === 'pvp' ? 20.4 : 21; this.info = { hero: Save.data.hero, hat: Save.data.hat, ny: nyOn(Save.data.hero), pet: Save.data.pet }; this.player.fair = this.pvp; this.player.refresh(); this.player.hp = this.player.maxHp;
    if (this.host) this.score[0] = 0;
  }
  name(id) { const p = id === this.me ? this.info : this.peers.get(id); return (p ? HEROES[p.hero].name : 'ИГРОК') + ' ' + (id + 1); }
  // ---- отправка
  tell(m, fast) { this.link.cast(m, fast); }
  fired(id, o) { this.tell({ t: 'f', w: id, x: Math.round(o.x), y: Math.round(o.y), a: +o.ang.toFixed(3), k: +o.k.toFixed(2), s: o.seed }); }
  ability(h) { this.tell({ t: 'q', h, x: Math.round(this.player.x), y: Math.round(this.player.y), a: +this.player.ang.toFixed(3), k: +this.player.power.toFixed(2) }); }
  hitMob(id, d, s) { this.tell({ t: 'h', h: 1, i: id, d: +d.toFixed(1), v: s.vx ? Math.sign(s.vx) : 0, p: s.push || 0, s: s.slow || 0, b: s.burn || 0, x: s.x ? Math.round(s.x) : undefined }); }
  foeShot(x, y, vx, vy, o) { this.tell({ t: 'e', x: Math.round(x), y: Math.round(y), vx: Math.round(vx), vy: Math.round(vy), o: { spr: o.spr, grav: o.grav, dmg: o.dmg, life: o.life } }); }
  add(e) { if (e instanceof Pick && !(e instanceof GiftPick) && !(e instanceof Heart) && !e.nid) { e.nid = this.me + '_' + this.nid++; this.tell({ t: 'k', n: e.nid, g: e.gun ? 1 : 0, i: e.id, a: e.ammo, x: Math.round(e.x), y: Math.round(e.y) }); } if (e.enemy && this.host && !e.id) e.id = ++this.nid; e.always = true; return super.add(e); }
  taken(e) { if (e.nid) this.tell({ t: 'g', n: e.nid }); }
  dropGifts(n, x, y) { if (this.host) this.tell({ t: 'd', n, x: Math.round(x), y: Math.round(y) }); super.dropGifts(n, x, y); }
  throwItem(p, id) { super.throwItem(p, id); if (id === 'petard') { const a = this.ents[this.ents.length - 1]; this.tell({ t: 'th', x: Math.round(a.x), y: Math.round(a.y), vx: Math.round(a.vx), vy: Math.round(a.vy) }); } }
  // ---- приём
  joined(id) { this.score[id] = this.score[id] || 0; this.link.to(id, { t: 'w', id, mode: this.mode, score: this.score, wave: this.wave, tree: this.treeHp, st: this.state, me: this.info, others: [...this.peers.values()].map(p => ({ id: p.id, hero: p.hero, hat: p.hat, ny: p.ny, pet: p.pet })), picks: this.ents.filter(e => e.nid && !e.dead).map(e => ({ t: 'k', n: e.nid, g: e.gun ? 1 : 0, i: e.id, a: e.ammo, x: Math.round(e.x), y: Math.round(e.y) })) }); }
  left(id) { if (this.peers.has(id)) this.say(this.name(id) + ' ВЫШЕЛ'); this.peers.delete(id); delete this.score[id]; if (this.host) { this.tell({ t: 'l', id }); this.sync(); } else if (id === 0) { this.link.close(); Game.go(new Title()); Game.push(new NetMenu('Хозяин закрыл комнату')); } }
  sync() { this.tell({ t: 's', score: this.score, wave: this.wave, waveT: this.waveT, tree: Math.round(this.treeHp), st: this.state, win: this.win }); }
  msg(m) {
    const from = m.f ?? 0, P = this.peers.get(from);
    switch (m.t) {
      case 'hi': this.peers.set(from, new Peer(from, { hero: HEROES[m.hero] ? m.hero : 'zaya', hat: HATS[m.hat] ? m.hat : null, ny: !!m.ny, pet: PETS[m.pet] ? m.pet : null })); this.say(this.name(from) + ' В ИГРЕ'); this.sfx('pickup'); if (this.host) this.sync(); break;
      case 'l': this.peers.delete(m.id); break;
      case 'p': if (P) { const [x, y, vx, vy, a, f, d, g, hp, mx, c, dead, sh] = m.d; Object.assign(P, { tx: x, ty: y, vx, vy, ang: a / 100, f: FR[f] || 'idle_1', dir: d, gun: WEAPONS[g] ? g : 'snow', hp, max: mx, crouch: !!c, h: c ? 12 : 21, shield: sh }); if (P.gone && !dead) { P.x = x; P.y = y; } P.gone = !!dead; } break;
      case 'f': if (WEAPONS[m.w]) { if (P) P.recoil = 0.08; fireWeapon(this, m.w, { x: m.x, y: m.y, ang: m.a, k: clamp(m.k, 0, 8), owner: from, seed: m.s, ghost: true }); } break;
      case 'q': this.peerAbility(from, m); break;
      case 'th': super.add(Object.assign(new Thrown('petard', m.x, m.y, m.vx, m.vy), { update(dt, w) { this.owner = from; const b = w.boom; w.boom = (x, y, r, d) => b.call(w, x, y, r, d, { team: 'p', owner: from, ghost: true }); Thrown.prototype.update.call(this, dt, w); delete w.boom; } })); break;
      case 'k': if (!this.ents.some(e => e.nid === m.n)) { const ok = m.g ? WEAPONS[m.i] : ITEMS[m.i]; if (!ok) break; const e = m.g ? new GunPick(m.i, m.x, m.y, m.a, true) : new ItemPick(m.i, m.x, m.y, true); e.nid = m.n; super.add(e); } break;
      case 'g': for (const e of this.ents) if (e.nid === m.n) e.dead = true; break;
      case 'd': Meta.xp(6); super.dropGifts(clamp(m.n, 0, 12), m.x, m.y); break;
      case 'e': super.enemyShot(m.x, m.y, m.vx, m.vy, m.o); break;
      case 'h': if (this.host) { const e = this.ents.find(q => q.id === m.i && q.enemy); if (e) e.hit(clamp(m.d, 0, 400), this, { vx: m.v, push: m.p, slow: m.s, burn: m.b, x: m.x }); } break;
      case 'm': this.mobs(m.d); break;
      case 'x': this.killed(from, m.by); break;
      case 's': { const was = this.state, wv = this.wave; Object.assign(this, { score: m.score, wave: m.wave, waveT: m.waveT, treeHp: m.tree, state: m.st, win: m.win }); if (was !== m.st) { this.stateT = 0; if (m.st === 'play') this.restartMe(); } if (wv !== m.wave && m.wave) this.toast('ВОЛНА ' + m.wave, 'Берегите ёлку', 'item_gift'); break; }
      case 'c': if (P) P.bubble = { s: String(m.s).slice(0, 24), t: 2.4 }; break;
    }
  }
  peerAbility(id, m) { const P = this.peers.get(id); if (!P || !HEROES[m.h]) return; const near = this.pvp && !this.player.gone && Math.hypot(m.x - this.player.x, m.y - this.player.y) < 110; if (m.h === 'zaya') for (let i = -3; i <= 3; i++) this.shots.push(new Shot(m.x, m.y - 10, Math.cos(m.a + i * 0.12) * 380, Math.sin(m.a + i * 0.12) * 380, { team: 'p', owner: id, ghost: true, dmg: 16 * clamp(m.k, 0, 8), spr: 'b_carrot', pierce: true, life: 0.8, r: 4 })); if (m.h === 'shlepa') { this.ring(m.x, m.y - 10, 110, 'P'); this.sfx('slap'); if (near) this.player.hit(40, this, { x: m.x, push: 240, owner: id, team: 'p' }); } if (m.h === 'macan') { P.bubble = { s: 'БРАТ.', t: 1.6 }; this.sfx('brat'); } if (m.h === 'madk1d') P.bubble = { s: 'ФЛОУ!', t: 1 }; if (m.h === 'capy') P.bubble = { s: 'ЧИЛЛ.', t: 1.4 }; if (HEROES[m.h].skin) { P.bubble = { s: HEROES[m.h].ability + '!', t: 1.4 }; this.ring(m.x, m.y - 12, 60, 'C'); } }
  mobs(list) { const seen = new Set(); for (const [id, k, x, y, hp, dir, mode, ice, big] of list) { seen.add(id); let e = this.ents.find(q => q.id === id && q.enemy); if (!e) { if (!KINDS[k]) continue; e = new Mob(KINDS[k], x, y); e.id = id; e.always = true; if (big) e.elite(); super.add(e); } Object.assign(e, { tx: x, ty: y, hp, dir, mode, ice: ice ? 1 : 0 }); } for (const e of this.ents) if (e.enemy && !seen.has(e.id)) { e.dead = true; this.puff(e.x, e.y - e.h / 2, 14); this.sfx('hit'); } }
  say(s) { this.feed.push({ s, t: 4.5 }); if (this.feed.length > 5) this.feed.shift(); }
  killed(id, by) { if (this.host) { if (this.pvp && this.state === 'play') { if (by !== undefined && by !== null && by !== id && this.score[by] !== undefined) this.score[by]++; if (this.score[by] >= GOAL) { this.state = 'end'; this.win = by; this.stateT = 0; } } this.sync(); } if (this.pvp && by === this.me && id !== this.me) this.say('+' + Meta.xp(25) + ' MMR'); this.say(by !== undefined && by !== null && by !== id ? `${this.name(by)} > ${this.name(id)}` : this.name(id) + ' УПАЛ'); }
  // ---- правила
  targetsFor(o = {}) { const t = this.ents.filter(e => e.enemy && !e.dead); if (this.pvp) { for (const p of this.peers.values()) if (!p.gone && p.id !== o.owner) t.push(p); if (o.owner !== undefined && o.owner !== this.me && !this.player.gone) t.push(this.player); } return t; }
  nearest(e) { let b = null, bd = 1e9; const all = [this.player, ...this.peers.values()]; for (const p of all) if (!p.gone) { const d = Math.hypot(p.x - e.x, p.y - e.y); if (d < bd) { bd = d; b = p; } } if (!this.pvp) { const d = Math.abs(this.tree.x - e.x); if (!b || (d < bd * 0.8 && bd > 90)) b = this.tree; } return b; }
  peerPos(id) { return id === this.me ? this.player : this.peers.get(id); }
  die(src) { const p = this.player; if (p.gone) return; p.gone = true; this.puff(p.x, p.y - 10, 30, 'R'); this.sfx('lose'); this.respawn = this.pvp ? 3 : 7; const s = this.st.slots[this.st.cur - 1]; if (s) this.add(new GunPick(s.id, p.x, p.y - 10, s.ammo, true)); this.st.slots = [null, null]; this.st.cur = 0; this.tell({ t: 'x', by: src.owner }); this.killed(this.me, src.owner); if (this.pvp) this.say('-' + Meta.lose(15) + ' MMR'); }
  restartMe() { const s = pick(['s0', 's1', 's2', 's3']), [x, y] = this.map.spawns[s]; Object.assign(this.player, { x, y, vx: 0, vy: 0, gone: false, buffs: {}, inv: 2, hurtT: 0, frozen: 0, shield: 0, cd: 0 }); this.player.hp = this.player.maxHp; this.respawn = 0; this.focus(true); }
  spawnMob(k, x, y, big) { const e = new Mob(k, x, y); e.aggro = 99; if (big) e.elite(); e.max = e.hp *= 1 + this.wave * 0.08 + this.peers.size * 0.25; this.add(e); }
  tick(dt) {
    this.stateT += dt; for (const p of this.peers.values()) { p.update(dt); p.recoil = (p.recoil || 0) - dt; p.flash = (p.flash || 0) - dt; } for (const f of this.feed) f.t -= dt; this.feed = this.feed.filter(f => f.t > 0);
    if (this.player.gone && this.state === 'play' && (this.respawn -= dt) <= 0) this.restartMe();
    if (Input.pressed('chat')) Game.push(new Emotes(this));
    const p = this.player; if ((this.sendT -= dt) <= 0) { this.sendT = 0.05; this.tell({ t: 'p', d: [Math.round(p.x * 10) / 10, Math.round(p.y * 10) / 10, Math.round(p.vx), p.ground ? 0 : Math.round(p.vy), Math.round(p.ang * 100), FR.indexOf(p.frame()), p.dir, p.weapon().id, Math.ceil(p.hp), p.maxHp, p.crouch ? 1 : 0, p.gone ? 1 : 0, p.shield > 0 ? 1 : 0] }, true); }
    if (!this.host) return;
    if (this.state === 'end') { if (this.stateT > 8) { this.state = 'play'; this.stateT = 0; this.wave = 0; this.waveT = 6; this.treeHp = TREE_HP; for (const k in this.score) this.score[k] = 0; for (const e of this.ents) if (e.enemy) e.dead = true; this.restartMe(); this.sync(); } return; }
    if ((this.crateT -= dt) <= 0) { this.crateT = this.pvp ? 5 : 9; if (this.ents.filter(e => e.nid).length < 9) { const [x, y] = pick(this.map.drops), a = [x * 16, y * 16]; this.add(Math.random() < 0.62 ? new GunPick(pick(RARE), a[0], a[1], null, true) : new ItemPick(pick(['tangerine', 'cocoa', 'plaid', 'pelmeni', 'energy', 'petard']), a[0], a[1], true)); } }
    if ((this.mobT -= dt) <= 0) { this.mobT = 0.08; if (!this.pvp) this.tell({ t: 'm', d: this.ents.filter(e => e.enemy && !e.dead).map(e => [e.id, KINDS.indexOf(e.kind), Math.round(e.x), Math.round(e.y), Math.ceil(e.hp), e.dir, e.mode ? 1 : 0, e.ice > 0 ? 1 : 0, e.big ? 1 : 0]) }, true); }
    if (this.pvp) return;
    const foes = this.ents.filter(e => e.enemy && !e.dead); for (const e of foes) e.aggro = 5; this.biteT = (this.biteT || 0) - dt; if (this.biteT <= 0) { this.biteT = 0.5; const n = foes.filter(e => Math.abs(e.x - this.tree.x) < 30 && Math.abs(e.y - this.tree.y) < 70).length; if (n) { this.treeHp -= n * 5; this.shake = 0.1; this.sfx('hit'); this.sync(); } }
    if (this.queue && this.queue.length) { if ((this.qT = (this.qT || 0) - dt) <= 0) { this.qT = 0.75; const [k, big] = this.queue.shift(), l = Math.random() < 0.5, fly = MOBS[k].fly; this.spawnMob(k, l ? 24 : this.map.pw - 24, (fly ? 12 : this.map.h - 9) * 16, big); } }
    else if (!foes.length) { this.waveT -= dt; if (this.wave && !this.cleared) { this.cleared = true; this.waveT = 7; this.treeHp = Math.min(TREE_HP, this.treeHp + 60); if (this.wave >= WAVES) { this.state = 'end'; Meta.xp(200); this.win = 'tree'; this.stateT = 0; } this.sync(); } if (this.waveT <= 0 && this.state === 'play') { this.wave++; this.cleared = false; const pool = ['slime', 'penguin', 'crow', 'slime', 'gunman', 'courier', 'bat', 'beetle'].slice(0, 2 + this.wave), n = 4 + this.wave * 2 + this.peers.size * 2; this.queue = Array.from({ length: n }, () => [pick(pool), false]); if (this.wave % 4 === 0) this.queue.push(['courier', true]); else if (this.wave % 2 === 0) this.queue.push(['beetle', true]); this.toast('ВОЛНА ' + this.wave, 'Берегите ёлку', 'item_gift'); this.sync(); } }
    if (this.treeHp <= 0 && this.state === 'play') { this.state = 'end'; this.win = 'mobs'; this.stateT = 0; this.sync(); }
  }
  drawPeers(c) { for (const p of this.peers.values()) if (!p.gone) { if (p.pet) Sprites.draw(c, petSprite(p.pet, this.time), p.x - p.dir * 22, p.y - (['spirit', 'dragon', 'robo'].includes(p.pet) ? 28 : -2), { flip: p.dir < 0 }); drawHero(c, { ...p, frozen: 0, climb: false }, this); } }
  peerNames(c) { for (const p of this.peers.values()) if (!p.gone) { Font.draw(c, this.name(p.id), p.x, p.y - 42, { align: 'center', color: PC[p.id % 4], shadow: 'K' }); UI.box(c, p.x - 12, p.y - 33, 24, 4, 'K'); UI.box(c, p.x - 11, p.y - 32, 22 * clamp(p.hp / p.max, 0, 1), 2, PC[p.id % 4]); if (p.bubble) UI.bubble(c, p.bubble.s, p.x, p.y - 46, 'P'); } }
  hudTop(ctx) {
    UI.frame(ctx, 190, 5, 100, 15, 'N', 'K'); Font.draw(ctx, 'КОМНАТА ' + this.code, 240, 9, { align: 'center', color: 'P' });
    if (this.pvp) Object.entries(this.score).sort((a, b) => b[1] - a[1]).forEach(([id, n], i) => { UI.frame(ctx, 352, 24 + i * 13, 122, 12, +id === this.me ? 'D' : 'N', 'K'); Font.draw(ctx, this.name(+id), 356, 27 + i * 13, { color: PC[id % 4] }); Font.draw(ctx, n + '/' + GOAL, 470, 27 + i * 13, { align: 'right' }); });
    else { Font.draw(ctx, this.wave ? `ВОЛНА ${this.wave}/${WAVES}` : 'ГОТОВЬТЕСЬ', 240, 25, { align: 'center', shadow: 'K' }); UI.frame(ctx, 169, 35, 142, 8, 'K', 'W'); UI.box(ctx, 170, 36, 140 * clamp(this.treeHp / TREE_HP, 0, 1), 6, 'M'); Font.draw(ctx, 'ЁЛКА', 166, 35, { align: 'right', color: 'M', shadow: 'K' }); if (this.cleared || !this.wave) Font.draw(ctx, 'СЛЕДУЮЩАЯ ВОЛНА СКОРО', 240, 48, { align: 'center', color: 'P', shadow: 'K' }); }
    this.feed.forEach((f, i) => Font.draw(ctx, f.s, 8, 42 + i * 10, { color: 'L', shadow: 'K' })); if (!this.peers.size) Font.draw(ctx, this.host ? 'ЖДЁМ ДРУЗЕЙ: СКАЖИ ИМ КОД ИЛИ ВОЗЬМИ ССЫЛКУ В ПАУЗЕ' : 'СОЕДИНЯЕМСЯ...', 240, 62, { align: 'center', color: 'L', shadow: 'K' });
    if (this.player.gone && this.state === 'play') Font.draw(ctx, 'ВОЗРОЖДЕНИЕ ЧЕРЕЗ ' + Math.ceil(this.respawn), 240, 110, { align: 'center', color: 'P', shadow: 'K' });
    if (this.state === 'end') { UI.dim(ctx, 0.45); UI.panel(ctx, 120, 84, 240, 66); const win = this.pvp ? this.name(this.win) + ' ПОБЕДИЛ!' : this.win === 'tree' ? 'ЁЛКА СПАСЕНА!' : 'ЁЛКУ НЕ УБЕРЕГЛИ'; Font.draw(ctx, win, 240, 100, { scale: Font.width(win) > 105 ? 1 : 2, align: 'center', color: this.win === 'mobs' ? 'R' : 'P', shadow: 'K' }); Font.draw(ctx, 'НОВАЯ ИГРА ЧЕРЕЗ НЕСКОЛЬКО СЕКУНД', 240, 128, { align: 'center', color: 'L' }); }
  }
  leave() { this.link.close(); }
}
Mob.prototype.elite = function () { this.big = true; this.hp *= 6; this.max = this.hp; this.w *= 1.8; this.h *= 1.8; this.m = { ...this.m, drop: 8, dmg: this.m.dmg * 1.4 }; };
Mob.prototype.guest = function (dt, w) { this.t += dt; this.flash -= dt; this.ground = Math.abs(this.ty - this.y) < 3; const k = Math.min(1, dt * 13); this.x += (this.tx - this.x) * k; this.y += (this.ty - this.y) * k; if (this.hp > this.max) this.max = this.hp; this.touch(w); };
const mobDraw = Mob.prototype.draw; Mob.prototype.draw = function (c, w) { if (!this.big) return mobDraw.call(this, c, w); Sprites.draw(c, this.sprite(), this.x, this.y + 4, { flip: this.dir > 0, flash: this.flash > 0, scale: 2 }); UI.box(c, this.x - 20, this.y - this.h - 14, 40, 4, 'K'); UI.box(c, this.x - 19, this.y - this.h - 13, 38 * clamp(this.hp / this.max, 0, 1), 2, 'R'); };
class Emotes {
  constructor(w) { const list = ['БРАТ', 'ГО!', 'ПОМОГИТЕ', 'GG', 'С НОВЫМ ГОДОМ', 'МЯУ']; this.menu = new Menu(list.map((s, i) => ({ label: s, x: 120 + (i % 3) * 82, y: 190 + Math.floor(i / 3) * 20, w: 78, h: 15, kind: 'alt', act: () => { Game.pop(); w.player.bubble = { s, t: 2.4 }; w.tell({ t: 'c', s }); } }))); }
  update() { if (Input.pressed('pause') || Input.pressed('chat')) return Game.pop(); this.menu.update(); } draw(ctx) { this.menu.draw(ctx); }
}
class NetMenu {
  constructor(msg = '', auto) {
    this.msg = msg; this.code = ''; this.t = 0; this.menu = new Menu(stack(240, 96, 220, [{ label: 'СОЗДАТЬ: СНЕЖНАЯ БИТВА', act: () => this.create('pvp') }, { label: 'СОЗДАТЬ: ОБОРОНА ЁЛКИ', act: () => this.create('coop') }, { label: 'ВОЙТИ ПО КОДУ', kind: 'alt', act: () => { this.typing = true; this.code = ''; } }, { label: 'НАЗАД', kind: 'alt', act: () => this.back() }], 21));
    this.pad = new Menu(['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '<'].map((k, i) => ({ label: k, x: 142 + (i % 6) * 34, y: 150 + Math.floor(i / 6) * 22, w: 28, h: 16, kind: 'alt', act: () => this.key(k) }))); if (auto) { this.typing = true; this.code = auto; this.join(); }
  }
  back() { if (this.link) this.link.close(); this.link = null; Game.pop(); }
  fail(s) { this.msg = s; this.busy = ''; if (this.link) this.link.close(); this.link = null; Game.sfx('no'); }
  create(mode) {
    if (this.busy) return; this.busy = 'Открываем комнату...'; this.msg = ''; const code = String(10000 + Math.floor(Math.random() * 90000)); let w = null;
    const link = this.link = new Link({ open: () => { w = new NetWorld(link, mode, code, 0); Game.go(w); }, join: id => w && w.joined(id), leave: id => w && w.left(id), msg: m => w && w.msg(m), error: e => { if (!w) this.fail(e); } }); link.create(code);
  }
  join() {
    if (this.busy) return; this.busy = 'Соединяемся с комнатой ' + this.code + '...'; this.msg = ''; const code = this.code; let w = null;
    const link = this.link = new Link({ open: () => { link.cast({ t: 'hi', hero: Save.data.hero, hat: Save.data.hat, ny: nyOn(Save.data.hero), pet: Save.data.pet }); }, join() {}, leave: () => { if (w) w.left(0); else this.fail('Соединение оборвалось'); }, error: e => { if (!w) this.fail(e); }, msg: m => { if (m.t === 'full') return this.fail('В комнате уже четверо'); if (m.t === 'w') { w = new NetWorld(link, m.mode === 'pvp' ? 'pvp' : 'coop', code, m.id); w.peers.set(0, new Peer(0, m.me)); for (const o of m.others) if (o.id !== m.id) w.peers.set(o.id, new Peer(o.id, o)); Object.assign(w, { score: m.score, wave: m.wave, treeHp: m.tree, state: m.st }); for (const k of m.picks) w.msg(k); Game.go(w); } else if (w) w.msg(m); } }); link.join(code);
  }
  key(k) { Game.sfx('tick'); if (k === '<') this.code = this.code.slice(0, -1); else if (this.code.length < 5) this.code += k; if (this.code.length === 5) this.join(); }
  update(dt) {
    this.t += dt; if (Input.pressed('pause')) { if (this.busy) return this.fail('Отменено'); if (this.typing) { this.typing = false; return; } return this.back(); } if (this.busy) return;
    if (this.typing) { for (let i = 0; i <= 9; i++) if (Input.pressed('d' + i)) return this.key(String(i)); if (Input.pressed('back')) return this.key('<'); this.pad.update(); } else this.menu.update();
  }
  draw(ctx) {
    UI.dim(ctx, 0.6); UI.panel(ctx, 100, 44, 280, 172); Font.draw(ctx, 'МУЛЬТИПЛЕЕР', 240, 56, { scale: 2, align: 'center', color: 'P', shadow: 'K' });
    if (this.busy) { Font.draw(ctx, this.busy + '.'.repeat(Math.floor(this.t * 3) % 3), 240, 120, { align: 'center' }); Font.draw(ctx, 'ESC: ОТМЕНА', 240, 200, { align: 'center', color: 'G' }); return; }
    if (this.typing) { Font.draw(ctx, 'КОД КОМНАТЫ', 240, 84, { align: 'center' }); UI.frame(ctx, 180, 98, 120, 28, 'K', 'M'); Font.draw(ctx, (this.code + '-----').slice(0, 5), 240, 105, { scale: 2, align: 'center', color: 'M' }); this.pad.draw(ctx); } else { Font.draw(ctx, 'ДО ЧЕТЫРЁХ ИГРОКОВ, ПО КОДУ ИЛИ ССЫЛКЕ', 240, 78, { align: 'center', color: 'L' }); this.menu.draw(ctx); }
    if (this.msg) Font.draw(ctx, this.msg, 240, 200, { align: 'center', color: 'R' });
  }
}
Object.assign(MAPS, {
  arena() {
    const m = new GameMap('arena', 64, 34, { skin: 'snow', sky: 'forest', horizon: 27, name: 'СНЕЖНАЯ БИТВА', sub: 'ДО ДЕСЯТИ ПОПАДАНИЙ НАСМЕРТЬ', song: 'boss' }); m.ground([[0, 24], [8, 27], [26, 25], [38, 27], [56, 24]]); m.fill(0, 0, 1, 34).fill(63, 0, 1, 34); m.fill(18, 27, 4, 2, T.AIR).fill(18, 28, 4, 1, T.SPIKE).fill(42, 27, 4, 2, T.AIR).fill(42, 28, 4, 1, T.SPIKE);
    for (const [x, y, w] of [[10, 23, 5], [49, 23, 5], [17, 20, 6], [41, 20, 6], [27, 21, 10], [5, 18, 5], [54, 18, 5], [12, 15, 5], [47, 15, 5], [22, 16, 5], [37, 16, 5], [28, 12, 8]]) m.plat(x, y, w); m.fill(31, 18, 2, 3).fill(24, 11, 2, 2, T.BREAK).fill(38, 11, 2, 2, T.BREAK); m.ladder(32, 12, 6);
    m.put('fir_l', 5, 24).put('fir_m', 60, 24).put('fir_l', 27, 25).put('fir_m', 36.5, 25).put('birch', 14, 27).put('fir_s', 52, 27).put('lamp', 11, 27).put('lamp', 53, 27).put('campfire', 32, 25).put('snowman', 24, 27).put('crates', 40.4, 27).put('drift', 29, 25).put('bench', 48.6, 27).put('rock', 16, 27).put('lantern', 28.6, 21).put('lantern', 35.4, 21).put('lantern', 14.4, 15).put('lantern', 49.4, 15).put('tree_ny', 33.6, 12); m.garland(10, 14, 28, 11, 16).garland(36, 11, 54, 14, 16).emit.push({ k: 'spark', x: 32, y: 24, rate: 14 });
    m.spawn('s0', 4, 24).spawn('s1', 60, 24).spawn('s2', 14, 15).spawn('s3', 49, 15); m.drops = [[32, 9], [20, 18], [44, 18], [24, 14], [39, 14], [7, 16], [56, 16], [12, 21], [51, 21], [30, 19], [34, 19]]; return m;
  },
  defense(w) {
    const m = new GameMap('defense', 72, 32, { skin: 'snow', sky: 'town', horizon: 25, name: 'ОБОРОНА ЁЛКИ', sub: 'ВОСЕМЬ ВОЛН. НЕ ПУСКАЙТЕ ИХ К ЁЛКЕ', song: 'chase' }); m.ground([[0, 25], [20, 24], [30, 23], [42, 24], [52, 25]]); for (const [x, y, W] of [[12, 21, 6], [54, 21, 6], [22, 19, 5], [45, 19, 5], [31, 16, 10], [14, 16, 4], [54, 16, 4]]) m.plat(x, y, W);
    m.put('ext_home', 8, 25).put('ext_granny', 63, 25).put('lamp', 16, 25).put('lamp', 55, 25).put('lamp', 27, 24).put('lamp', 45, 24).put('bench', 24, 24).put('snowman', 48.6, 24).put('car', 20, 25, {}).put('campfire', 41, 23).put('fire_barrel', 31.4, 23).put('board', 51, 24).put('fir_m', 1.6, 25).put('fir_l', 70.4, 25).put('crates', 58, 25).put('drift', 29, 24).put('drift', 44, 24).put('lantern', 31.6, 16).put('lantern', 40.4, 16); m.garland(16, 21, 36, 15, 14).garland(36, 15, 55, 21, 14); m.emit.push({ k: 'spark', x: 41, y: 22, rate: 14 }, { k: 'spark', x: 31.4, y: 21.6, rate: 14 });
    const tree = new Spot(36, 23, { label: '', when: () => false, sprite: 'tree_ny', h: 70, w: 30, glow: 100, glowY: 40 }); tree.gone = false; w.tree = tree; m.add(tree); m.spawn('s0', 32, 23).spawn('s1', 40, 23).spawn('s2', 34, 23).spawn('s3', 38, 23); m.drops = [[15, 18], [57, 18], [24, 16], [47, 16], [36, 13], [16, 13], [56, 13], [26, 21], [46, 21]]; return m;
  },
});
