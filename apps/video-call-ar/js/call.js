/**
 * PeerJS (WebRTC) 1-to-1 call wrapper. Only signaling goes through the free public PeerJS broker;
 * audio/video/game data flow peer-to-peer.
 */
const PREFIX = 'pureanvil-vc-v1-';

export class Call extends EventTarget {
  constructor() {
    super();
    this.peer = null;
    this.media = null;
    this.data = null;
    this.code = null;
  }

  #emit(type, detail) { this.dispatchEvent(new CustomEvent(type, { detail })); }

  static randomCode() {
    return String(Math.floor(100000 + Math.random() * 900000));
  }

  host(stream, code = Call.randomCode()) {
    this.code = code;
    return new Promise((resolve, reject) => {
      this.peer = new window.Peer(PREFIX + code, { debug: 0 });
      this.peer.on('open', () => resolve(code));
      this.peer.on('error', (err) => {
        if (err.type === 'unavailable-id') { this.peer.destroy(); this.host(stream).then(resolve, reject); return; }
        this.#emit('error', err);
        reject(err);
      });
      this.peer.on('call', (mc) => {
        if (this.media) { mc.close(); return; }
        mc.answer(stream);
        this.#bindMedia(mc);
      });
      this.peer.on('connection', (dc) => this.#bindData(dc));
    });
  }

  join(stream, code) {
    this.code = code;
    return new Promise((resolve, reject) => {
      this.peer = new window.Peer({ debug: 0 });
      this.peer.on('open', () => {
        const mc = this.peer.call(PREFIX + code, stream);
        if (!mc) { reject(new Error('call-failed')); return; }
        this.#bindMedia(mc);
        this.#bindData(this.peer.connect(PREFIX + code, { reliable: true }));
        resolve(code);
      });
      this.peer.on('error', (err) => { this.#emit('error', err); reject(err); });
    });
  }

  #bindMedia(mc) {
    this.media = mc;
    mc.on('stream', (remote) => this.#emit('remote', remote));
    mc.on('close', () => this.#emit('closed'));
    mc.on('error', (e) => this.#emit('error', e));
  }

  #bindData(dc) {
    this.data = dc;
    dc.on('open', () => this.#emit('dataopen'));
    dc.on('data', (msg) => this.#emit('message', msg));
    dc.on('close', () => this.#emit('closed'));
  }

  send(msg) {
    if (this.data?.open) this.data.send(msg);
  }

  get connected() { return Boolean(this.data?.open); }

  hangup() {
    try { this.media?.close(); } catch {}
    try { this.data?.close(); } catch {}
    try { this.peer?.destroy(); } catch {}
    this.media = this.data = this.peer = null;
  }
}
