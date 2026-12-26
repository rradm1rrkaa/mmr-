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
  channel(p, ch) { ch.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } this.recv(p, m); }; ch.onclose = () => this.drop(p); ch.onopen = () => { if (ch.label !== 'r') return; if (this.host) { if (this.live().length >= (this.maxGuests ?? NET.max)) { ch.send(JSON.stringify({ t: 'full' })); return; } p.id = this.nextId++; this.on.join(p.id); } else { this.ready = true; clearTimeout(this.timer); this.on.open(); setTimeout(() => this.sig.close(), 4000); } }; }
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
