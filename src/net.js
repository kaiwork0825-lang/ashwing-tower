// A room has one authoritative host. Both transports carry the same ordered
// protocol. Only the host sees input packets and assigns their seat number.
(() => {
  'use strict';
  const PREFIX = 'ashwing-tower-v3-';
  const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const random = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (v) => ABC[v % ABC.length]).join('');
  const nickname = (s) =>
    [
      ...String(s ?? '')
        .replace(/[^\p{L}\p{M}\p{N}_. -]/gu, '')
        .trim(),
    ]
      .slice(0, 8)
      .join('') || '모험가';
  const job = (s) => (['warrior', 'mage', 'rogue', 'cleric'].includes(s) ? s : 'warrior');
  const copy = (o) => JSON.parse(JSON.stringify(o));
  const record = (o) => o && typeof o === 'object' && !Array.isArray(o);
  const noop = () => {};
  const messages = {
    connecting: '방에 연결하는 중…',
    local: '같은 브라우저의 다른 탭에서 참여할 수 있습니다.',
    online: '온라인 연결 완료',
    reconnecting: '연결이 끊겨 다시 접속하는 중…',
  };

  class Room {
    constructor(callbacks = {}) {
      this.cb = { onState: noop, onStatus: noop, onRoster: noop, onAction: noop, onPose: noop, ...callbacks };
      this.players = [];
      this.seat = -1;
      this.isHost = this.connected = false;
      this.code = '';
      this._hide = (e) => {
        if (!e.persisted) this.leave();
      };
    }
    host(nick, hero) {
      return this._start(true, random(6), nick, hero);
    }
    join(code, nick, hero) {
      return this._start(false, String(code).trim().toUpperCase(), nick, hero);
    }

    _start(host, code, nick, hero) {
      this.leave();
      this.isHost = host;
      this.code = code;
      this.seat = host ? 0 : -1;
      this.connected = host;
      this._live = true;
      if (code.length !== 6 || [...code].some((c) => !ABC.includes(c))) {
        this._fail('방 코드 여섯 자리를 확인하세요.');
        return this;
      }
      this._nick = nickname(nick);
      this._hero = job(hero);
      this._locked = false;
      this._rev = this._seq = 0;
      this._state = null;
      this._status('connecting');
      this._localLinks = new Map();
      this._channel = null;
      this._id = host ? 'host' : random(20);
      try {
        this._channel = new BroadcastChannel(PREFIX + code);
        this._channel.onmessage = (e) => this._local(e.data);
      } catch (_) {
        /* Some private contexts only allow WebRTC. */
      }
      this._nextTry = Date.now();
      this._began = Date.now();
      this._tick = setInterval(() => this._pulse(), 2500);
      window.addEventListener('pagehide', this._hide);
      if (host) {
        this._members = [{ nick: this._nick, hero: this._hero }];
        this._roster();
        if (this._channel) this._status('local');
        this._openPeer();
      } else {
        // A fresh tab gets a distinct identity. A reload can reclaim its
        // original hero even while the lobby is locked for play.
        this._key = PREFIX + code + ':' + this._nick;
        try {
          this._token = sessionStorage.getItem(this._key);
        } catch (_) {}
        this._token ||= random(26);
        this._seek();
      }
      return this;
    }
    _status(status, message = messages[status]) {
      if (this.status === status && this.message === message) return;
      this.status = status;
      this.message = message;
      this.cb.onStatus(status, message);
    }
    _fail(message) {
      this.leave();
      this._status('error', message);
    }
    leave() {
      if (!this._live) return;
      this._live = false;
      window.removeEventListener('pagehide', this._hide);
      clearInterval(this._tick);
      clearTimeout(this._delay);
      if (this.isHost) this._each((l) => this._send(l, { k: 'end' }));
      else if (this._server) this._send(this._server, { k: 'bye' });
      this._channel?.close();
      this._channel = this._server = null;
      this._closePeer();
      this._members = this.players = [];
      this._state = this._token = null;
      this._localLinks?.clear();
      this.seat = -1;
      this.isHost = this.connected = false;
      this.status = this.code = '';
    }
    lock(locked = true) {
      if (!this.isHost) return;
      this._locked = !!locked;
      if (!locked) {
        this._members = this._members.filter((m, i) => !i || m.link);
        this._roster();
      }
    }
    _each(fn) {
      this._members?.forEach((m, i) => {
        if (m.link) fn(m.link, i);
      });
    }
    _roster(joiningLink) {
      this.players = this._members.map((m, seat) => ({
        seat,
        nick: m.nick,
        hero: m.hero,
        connected: !seat || !!m.link,
      }));
      this._each((l, seat) => this._send(l, { k: 'roster', seat, players: this.players }));
      if (joiningLink && this._state) this._send(joiningLink, this._full());
      this.cb.onRoster(this.players);
    }

    // Diff top-level fields. Snapshotting on both sides keeps changes in
    // local rendering and mutable game objects out of the diff baseline.
    publish(state) {
      if (!this.isHost || !record(state)) return;
      const next = copy(state),
        prev = this._state;
      const changed = Object.create(null),
        removed = [];
      if (prev) {
        for (const [key, value] of Object.entries(next)) {
          if (JSON.stringify(value) !== JSON.stringify(prev[key])) changed[key] = value;
        }
        for (const key of Object.keys(prev)) if (!Object.hasOwn(next, key)) removed.push(key);
        if (!Object.keys(changed).length && !removed.length) return;
      }
      this._state = next;
      this._rev++;
      const msg = prev ? { k: 'diff', rev: this._rev, changed, removed } : this._full();
      this._each((l) => this._send(l, msg));
    }
    _full() {
      return { k: 'state', rev: this._rev, state: this._state };
    }
    resync() {
      return this._send(this._server, { k: 'sync' });
    }
    act(action) {
      return this._send(this._server, { k: 'act', n: ++this._seq, action });
    }
    pose(pose) {
      if (!this.connected) return;
      if (this.isHost) this._each((l) => this._send(l, { k: 'pose', seat: 0, pose }));
      else this._send(this._server, { k: 'pose', pose });
    }
    _send(link, msg) {
      if (!link) return false;
      try {
        if (link.conn) {
          if (!link.conn.open) return false;
          // Never queue cosmetic effects behind a congested channel.
          if (msg.k === 'pose' && link.conn.dataChannel?.bufferedAmount > 65536) return false;
          link.conn.send(JSON.stringify(msg));
        } else this._channel.postMessage({ from: this._id, to: link.id, msg });
        return true;
      } catch (_) {
        return false;
      }
    }
    _hello(link) {
      this._send(link, { k: 'hello', token: this._token, nick: this._nick, hero: this._hero });
    }
    _accept(link, msg) {
      if (typeof msg.token !== 'string' || !/^[A-Z2-9]{26}$/.test(msg.token)) return;
      let member = this._members.find((m) => m.token === msg.token);
      if (!member) {
        if (this._locked || this._members.length >= 4) {
          this._send(link, { k: 'reject', reason: this._locked ? 'locked' : 'full' });
          this._discard(link);
          return;
        }
        member = { nick: nickname(msg.nick), hero: job(msg.hero), token: msg.token, seq: 0 };
        this._members.push(member);
      }
      const old = member.link;
      member.link = link;
      if (old && old !== link) {
        this._send(old, { k: 'reject', reason: 'replaced' });
        this._discard(old);
      }
      this._send(link, { k: 'welcome', seat: this._members.indexOf(member), seq: member.seq });
      this._roster(link);
    }
    _receive(link, msg) {
      if (!this._live || !record(msg) || link.dead) return;
      link.last = Date.now();
      if (!this.isHost) return this._fromHost(link, msg);
      const seat = this._members.findIndex((m) => m.link === link);
      if (seat < 1) {
        if (msg.k === 'hello') this._accept(link, msg);
        return;
      }
      const member = this._members[seat];
      switch (msg.k) {
        case 'hello':
          this._accept(link, { ...msg, token: member.token });
          break;
        case 'bye':
          this._lost(link);
          break;
        case 'sync':
          if (this._state) this._send(link, this._full());
          break;
        case 'act':
          if (Number.isSafeInteger(msg.n) && msg.n > member.seq && msg.action != null) {
            member.seq = msg.n;
            this.cb.onAction(seat, msg.action);
          }
          break;
        case 'pose':
          if (msg.pose == null || this.cb.onPose(seat, msg.pose) === false) break;
          this._each((l) => {
            if (l !== link) this._send(l, { k: 'pose', seat, pose: msg.pose });
          });
          break;
      }
    }
    _fromHost(link, msg) {
      if (this._server && this._server !== link) return;
      if (msg.k === 'reject') {
        const text =
          msg.reason === 'full'
            ? '이미 네 명이 모였습니다.'
            : msg.reason === 'replaced'
              ? '다른 탭에서 다시 입장했습니다.'
              : '이미 모험을 시작한 방입니다.';
        return this._fail(text);
      }
      if (msg.k === 'welcome') {
        clearTimeout(this._delay);
        this._server = link;
        this.connected = true;
        this.seat = msg.seat;
        this._seq = msg.seq;
        try {
          sessionStorage.setItem(this._key, this._token);
        } catch (_) {}
        if (!link.conn) this._closePeer();
        this._status(
          link.conn ? 'online' : 'local',
          link.conn ? messages.online : '같은 브라우저의 방에 연결했습니다.',
        );
      }
      if (!this._server) return;
      switch (msg.k) {
        case 'end':
          this._fail('방장이 방을 닫았습니다.');
          break;
        case 'roster':
          this.seat = msg.seat;
          this.players = msg.players;
          this.cb.onRoster(this.players);
          break;
        case 'ping':
          this._send(link, { k: 'pong' });
          if (this._rev !== msg.rev) this.resync();
          break;
        case 'pose':
          this.cb.onPose(msg.seat, msg.pose);
          break;
        case 'state':
          if (!record(msg.state)) return;
          this._state = msg.state;
          this._rev = msg.rev;
          this.cb.onState(copy(this._state));
          break;
        case 'diff':
          if (!this._state || msg.rev !== this._rev + 1) return this.resync();
          this._state = { ...this._state, ...msg.changed };
          for (const key of msg.removed) delete this._state[key];
          this._rev = msg.rev;
          this.cb.onState(copy(this._state));
          break;
      }
    }

    // Try another tab first, then WebRTC. Repeat the handshake with the
    // same token after transport loss, without creating a second player.
    _seek() {
      if (this._channel && !this._peer) this._hello({ id: 'host' });
      clearTimeout(this._delay);
      this._delay = setTimeout(
        () => {
          if (this._live && !this.connected && !this._peer) this._openPeer();
        },
        this._channel ? 450 : 0,
      );
    }
    _local(data) {
      if (!this._live || data?.to !== this._id || !data.msg || !data.from) return;
      if (!this.isHost && data.from !== 'host') return;
      if (!this._localLinks.has(data.from)) {
        if (this.isHost && data.msg.k !== 'hello') return;
        this._localLinks.set(data.from, { id: data.from });
      }
      this._receive(this._localLinks.get(data.from), data.msg);
    }
    _discard(link) {
      link.dead = true;
      if (link.conn) setTimeout(() => link.conn.close(), 150);
      else this._localLinks.delete(link.id);
    }
    _lost(link) {
      if (!this._live || link.dead) return;
      this._discard(link);
      if (this.isHost) {
        const i = this._members.findIndex((m) => m.link === link);
        if (i < 1) return;
        if (this._locked) this._members[i].link = null;
        else this._members.splice(i, 1);
        this._roster();
      } else if (this._server === link) {
        this._server = null;
        this.connected = false;
        this._began = Date.now();
        this._closePeer();
        this._status('reconnecting');
        this._seek();
      }
    }
    _closePeer() {
      const old = this._peer;
      this._peer = null;
      old?.destroy();
    }
    _openPeer() {
      this._nextTry = Date.now() + 7500;
      const hostID = PREFIX + this.code;
      if (navigator.onLine === false && this._channel) return;
      if (!window.Peer || !window.RTCPeerConnection) {
        if (!this._channel) this._fail('이 브라우저는 협동 모드를 지원하지 않습니다.');
        return;
      }
      let peer;
      try {
        peer = new window.Peer(this.isHost ? hostID : PREFIX + random(20), { secure: true, debug: 0 });
      } catch (_) {
        return;
      }
      this._peer = peer;
      peer.on('open', () => {
        if (this._peer !== peer) return;
        if (this.isHost) this._status('online');
        else if (!this.connected) this._wire(peer, peer.connect(hostID, { reliable: true }));
      });
      peer.on('connection', (conn) => {
        if (this.isHost && peer === this._peer) this._wire(peer, conn);
        else conn.close();
      });
      peer.on('disconnected', () => {
        if (peer === this._peer && this.isHost) this._status(this._channel ? 'local' : 'reconnecting');
      });
      peer.on('error', (err) => {
        if (peer !== this._peer) return;
        if (err.type === 'peer-unavailable' && !this.isHost && this.seat < 0 && Date.now() - this._began > 3000)
          this._fail('방을 찾지 못했습니다. 방 코드와 방장의 연결을 확인하세요.');
        else if (err.type === 'peer-unavailable' && !this.isHost && !this.connected) this._closePeer();
        if (err.type === 'unavailable-id' && this.isHost && this._rev === 0 && this._members.length === 1)
          this._fail('방 코드가 중복되었습니다. 방을 다시 만들어 주세요.');
      });
    }
    _wire(peer, conn) {
      if (!conn) return;
      const link = { conn };
      conn.on('open', () => {
        if (this._peer !== peer || link.dead) return conn.close();
        if (!this.isHost) this._hello(link);
      });
      conn.on('data', (raw) => {
        if (this._peer !== peer || typeof raw !== 'string' || raw.length > (this.isHost ? 16384 : 2097152)) return;
        let msg;
        try {
          msg = JSON.parse(raw);
        } catch (_) {
          return;
        }
        this._receive(link, msg);
      });
      const lost = () => {
        if (peer === this._peer) this._lost(link);
      };
      conn.on('close', lost);
      conn.on('error', lost);
      setTimeout(() => {
        if (
          peer === this._peer &&
          !link.dead &&
          this._server !== link &&
          !this._members?.some((m) => m.link === link)
        ) {
          this._discard(link);
          if (!this.isHost && !this.connected) this._closePeer();
        }
      }, 14000);
    }
    _pulse() {
      const now = Date.now(),
        peer = this._peer;
      if (this.isHost) {
        this._each((l) => {
          if (now - l.last > 30000) this._lost(l);
          else this._send(l, { k: 'ping', rev: this._rev });
        });
        if (now < this._nextTry) return;
        if (!peer || peer.destroyed) this._openPeer();
        else if (peer.disconnected) {
          this._nextTry = now + 7500;
          try {
            peer.reconnect();
          } catch (_) {}
        }
      } else if (this.connected) {
        if (now - this._server.last > 30000) this._lost(this._server);
      } else if (now - this._began > (this.seat < 0 ? 20000 : 60000)) {
        this._fail('방에 연결할 수 없습니다. 방 코드와 네트워크를 확인하세요.');
      } else {
        if (peer?.destroyed || peer?.disconnected || (peer?.open && now >= this._nextTry)) this._closePeer();
        this._seek();
      }
    }
  }
  window.Room = Room;
})();
