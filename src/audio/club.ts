import { BAR, BEAT, bite, type Bite, SHOUTS, shout, spread, SR, stem, STEMS, STEP, type Shout, type Stem, type Track, type Wet } from './club-synth';

/** The sound desk of the club. Loops are drawn once in a helper thread and then only played, so it costs next to nothing. Everything she does lands on the beat. */
export type Side = 0 | 1;
type Done = Pick<Wet, 'L'> & { R: Float32Array | null };
const S16 = STEP / SR; const clamp = (x: number, a = 0, b = 1): number => Math.max(a, Math.min(b, x));

// ---------- the helper thread ----------
let helper: Worker | null | undefined; let asks = 0; const waiting = new Map<number, (d: Done) => void>();
function draw(q: { track: Track; stem: Stem } | { shout: Shout }): Promise<Done> {
  const here = (): Done => ('shout' in q ? shout(q.shout) : stem(q.track, q.stem));
  if (helper === undefined) try { helper = new Worker(new URL('./club.worker.ts', import.meta.url), { type: 'module' }); helper.onmessage = (e: MessageEvent<Done & { n: number }>) => { const f = waiting.get(e.data.n); waiting.delete(e.data.n); f?.(e.data); }; helper.onerror = () => { helper = null; for (const f of waiting.values()) f({ L: new Float32Array(0), R: null }); waiting.clear(); }; } catch { helper = null; }
  if (!helper) return Promise.resolve().then(here); return new Promise((r) => { const n = ++asks; waiting.set(n, (d) => r(d.L.length ? d : here())); helper!.postMessage({ n, ...q }); });
}
/** How many clubs sound right now: one may start before the one before it has stopped, and they share the helper. */
let users = 0;
/** Nothing of the club stays in memory when the last one has stopped. */
function rest(): void { if (users > 0) return; helper?.terminate(); helper = undefined; waiting.clear(); }

/** Where the song goes when a record is on both decks: the kick and the bass change hands quickly in the middle, everything else overlaps, so no place of the slider sounds bad. */
export function share(x: number, side: Side, s: Stem): number { const a = clamp((side ? x : -x) / 2 + 0.5); if (s === 'drums' || s === 'bass') { const t = clamp((a - 0.4) / 0.2); return t * t * (3 - 2 * t); } return clamp(a * 2) * (1 - 0.22 * clamp(1 - Math.abs(x) * 2)); }
/** The knob from -1 (as if through a wall) over 0 (open) to 1 (thin and high): where the two filters stand. */
export const knob = (x: number): { low: number; high: number } => ({ low: x < -0.04 ? 15500 * (260 / 15500) ** clamp((-x - 0.04) / 0.96) : 15500, high: x > 0.04 ? 20 * (2300 / 20) ** clamp((x - 0.04) / 0.96) : 20 });

interface Deck { track: Track | null; bufs: Partial<Record<Stem, AudioBuffer>>; live: Partial<Record<Stem, { s: AudioBufferSourceNode; g: GainNode }>>; on: Record<Stem, boolean>; want: string }
/** How it reaches her ears: open, as from under headphones that lie on a table, or from outside the hall. */
export type Air = 'open' | 'leak' | 'far';

// The record under her hand: it is read at the place where her finger is, forwards and backwards, and swells with the speed like a real one.
const WAX = `registerProcessor('wax',class extends AudioWorkletProcessor{constructor(){super();this.b=null;this.p=0;this.v=0;this.w=0;this.g=0;this.on=0;this.q=0;this.t=0;this.end=0;this.port.onmessage=(e)=>{const d=e.data;if(d==='stop'){this.end=1;return}if(d.b)this.b=d.b;if(d.at!==undefined){const n=Math.max(.008,Math.min(.05,d.dt));this.w=(d.at-this.q)/n;this.q=d.at;this.w+=(d.at-this.p)*4;this.t=n*1.6*sampleRate}if(d.on!==undefined){this.on=d.on;if(d.on){this.p=this.q=d.from||0;this.v=this.w=0}else{this.w=1;this.t=sampleRate*.12}}}}
process(i,o){if(this.end)return false;const l=o[0][0],b=this.b;if(!b||(!this.on&&this.g<.0005))return true;const n=b.length;for(let k=0;k<l.length;k++){if(this.t>0)this.t--;else if(this.on)this.w*=.997;this.v+=(this.w-this.v)*.012;this.p+=this.v/sampleRate;const x=this.p*${SR};let y=x-Math.floor(x/n)*n;const f=y|0,h=y-f;const s=b[f%n]*(1-h)+b[(f+1)%n]*h;const a=this.on?Math.min(1.1,Math.abs(this.v)*1.5):this.t>0?.8:0;this.g+=(a-this.g)*.004;l[k]=s*this.g}for(let c=1;c<o[0].length;c++)o[0][c].set(l);return true}})`;

export class Club {
  readonly decks: [Deck, Deck]; fade = -1; filter = 0; /** 0 to 1 while she holds the big button. */ build = 0; /** 0 to 1. */ energy = 0.5; private boost = 0; private bus: GainNode; private low: BiquadFilterNode; private high: BiquadFilterNode; private climb: BiquadFilterNode; private gate: GainNode; private air: BiquadFilterNode; private air2: BiquadFilterNode; private vol: GainNode; private fx: GainNode; private shots: Partial<Record<Shout, AudioBuffer>> = {}; private live = new Set<AudioBufferSourceNode>();
  /** The moment the loops began, on the audio clock, and which beat that was. */ private t0: number; private b0: number; private rising: { s: AudioBufferSourceNode; f: BiquadFilterNode; g: GainNode; b: number; roll: number } | null = null; private dropAt = 0; private dropped = new Set<() => void>(); private wax: AudioWorkletNode | null = null; private waxGain: GainNode; private held: [boolean, boolean] = [false, false]; private over = false; private cache = new Map<string, Promise<Partial<Record<Stem, AudioBuffer>>>>(); loud = true; private how: Air = 'open'; private from = 0;
  constructor(readonly c: BaseAudioContext, out: AudioNode, fxOut: AudioNode = out, beat = 0, private now0 = false, /** No sound on this device: everything goes on to a clock of its own. */ readonly silent = false) {
    const g = (v = 1): GainNode => { const q = c.createGain(); q.gain.value = v; return q; }; const f = (type: BiquadFilterType, hz: number, q = 0.6): BiquadFilterNode => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = hz; b.Q.value = q; return b; };
    this.bus = g(); this.low = f('lowpass', 15500, 0.9); this.high = f('highpass', 20, 0.9); this.climb = f('highpass', 20, 0.8); this.gate = g(); this.air = f('lowpass', 15500); this.air2 = f('highpass', 20); this.vol = g(LEVEL); this.fx = g(0.24); this.waxGain = g(0.62);
    this.bus.connect(this.low).connect(this.high).connect(this.climb).connect(this.gate).connect(this.air).connect(this.air2).connect(this.vol).connect(out); this.fx.connect(fxOut); this.waxGain.connect(this.fx);
    this.t0 = this.now() + 0.06; this.b0 = Math.ceil(beat); this.t0 += (this.b0 - beat) * BEAT; const deck = (): Deck => ({ track: null, bufs: {}, live: {}, on: { drums: true, bass: true, chords: true, lead: true, voice: true }, want: '' }); this.decks = [deck(), deck()];
    if (!silent) { users++; void this.warm(); }
  }
  private buf(d: Done): AudioBuffer { const b = this.c.createBuffer(d.R ? 2 : 1, d.L.length, SR); b.copyToChannel(d.L as Float32Array<ArrayBuffer>, 0); if (d.R) b.copyToChannel(d.R as Float32Array<ArrayBuffer>, 1); return b; }
  private ask(q: { track: Track; stem: Stem } | { shout: Shout }): Promise<Done> { return this.now0 ? Promise.resolve('shout' in q ? shout(q.shout) : stem(q.track, q.stem)) : draw(q); }
  private warm(): Promise<void> { return (this.warming ??= (async () => { await Promise.resolve(); await this.cache.values().next().value; for (const s of SHOUTS) { if (this.over) return; const d = await this.ask({ shout: s }); if (this.over) return; if (s === 'fresh') await this.waxed(d.L); else this.shots[s] = this.buf(d); } })()); } private warming: Promise<void> | null = null; ready = (): Promise<void> => this.warm();
  private async waxed(d: Float32Array): Promise<void> { const c = this.c; if (!c.audioWorklet) return; const url = URL.createObjectURL(new Blob([WAX], { type: 'text/javascript' })); try { await c.audioWorklet.addModule(url).catch((e: unknown) => { if (!/registered/.test(String(e))) throw e; }); if (this.over) return; this.wax = new AudioWorkletNode(c, 'wax', { numberOfInputs: 0, outputChannelCount: [2] }); this.wax.port.postMessage({ b: d }); this.wax.connect(this.waxGain); } catch { /* an older phone: the record turns without its own sound */ } finally { URL.revokeObjectURL(url); } }

  // ---------- time ----------
  private now(): number { return this.silent ? performance.now() / 1000 : this.c.currentTime; }
  /** Seconds on the audio clock, smoothed: some phones move it in jumps. */
  time(): number { const a = this.now(); if (this.silent || !(this.c instanceof AudioContext)) return a; if (this.c.state !== 'running') { this.from = 0; return a; } const p = performance.now() / 1000; if (!this.from) this.from = a - p; const want = a - p; const d = want - this.from; this.from += Math.abs(d) > 0.08 ? d : d * 0.03; return p + this.from - Math.min(0.2, this.c.outputLatency || this.c.baseLatency || 0); }
  beat(t = this.time()): number { return this.b0 + (t - this.t0) / BEAT; }
  /** Count on from here: whole bars only, so nothing gets out of step. */ skip(bars: number): void { this.b0 += bars * 4; }
  /** The beat that began the bar we are in. */ bar(): number { return Math.floor((this.beat() - this.b0) / 4); }
  /** The next moment on a grid of so many sixteenths; what has only just gone by still counts as now. */
  private grid(steps: number, slack = 0.03): number { const t = this.now(); const q = steps * S16; const k = (t - slack - this.t0) / q; return Math.max(t, this.t0 + Math.ceil(k) * q); }

  // ---------- records ----------
  /** Have a record ready before it is wanted. Three are kept; older ones are forgotten. */
  fetch(track: Track): Promise<Partial<Record<Stem, AudioBuffer>>> {
    const old = this.cache.get(track.id); if (old) { this.cache.delete(track.id); this.cache.set(track.id, old); return old; }
    const all: Partial<Record<Stem, AudioBuffer>> = {}; if (this.silent) return Promise.resolve(all); const p = (async () => { for (const s of STEMS) { const d = await this.ask({ track, stem: s }); if (this.over) return all; all[s] = this.buf(d); this.decks.forEach((q, i) => { if (q.want === track.id) { q.bufs = all; this.spin(i as Side, s); } }); } this.whole.set(track.id, all); return all; })(); this.cache.set(track.id, p);
    for (const id of this.cache.keys()) { if (this.cache.size <= 3) break; if (!this.decks.some((d) => d.want === id)) { this.cache.delete(id); this.whole.delete(id); } } return p;
  }
  /** Her own record was changed: draw it again next time. */ forget(id: string): void { this.cache.delete(id); this.whole.delete(id); }
  private whole = new Map<string, Partial<Record<Stem, AudioBuffer>>>();
  /** While she paints on her own track: only what changed is drawn again and slips in on the beat. */
  async redraw(side: Side, track: Track, stems: readonly Stem[]): Promise<void> { const d = this.decks[side]; const again = d.want === track.id; d.want = track.id; d.track = track; this.forget(track.id); if (!again) d.bufs = {}; if (this.silent) return; for (const s of again ? stems : STEMS) { const n = await this.ask({ track, stem: s }); if (this.over || d.track !== track) return; d.bufs = { ...d.bufs, [s]: this.buf(n) }; this.spin(side, s); } }
  /** Where in the loops we are, in beats. */ get loop(): number { const t = this.silent ? this.now() : this.time(); return (t - this.t0) / BEAT; }
  private bites = new Map<string, AudioBuffer>();
  taste(q: Bite): void { if (this.silent || !this.loud) return; const k = JSON.stringify(q); let b = this.bites.get(k); if (!b) { if (this.bites.size > 60) this.bites.clear(); this.bites.set(k, b = this.buf(bite(q))); } const s = this.c.createBufferSource(); s.buffer = b; const g = this.c.createGain(); g.gain.value = 0.7; s.connect(g).connect(this.fx); s.onended = () => { s.disconnect(); g.disconnect(); }; s.start(); }
  /** Put a record on a deck. It comes in on the beat, already in step with the other one. */
  async load(side: Side, track: Track): Promise<void> {
    const d = this.decks[side]; const same = d.want === track.id; d.want = track.id; d.track = track; if (same && this.cache.has(track.id)) return; const b = await this.fetch(track); if (this.over || d.want !== track.id) return; d.bufs = b; for (const s of STEMS) this.spin(side, s);
  }
  private spin(side: Side, s: Stem, at = this.grid(1), from?: number): void {
    const d = this.decks[side]; const b = d.bufs[s]; if (!b || this.over) return; const old = d.live[s]; if (old && old.s.buffer === b && from === undefined) return; const c = this.c; const n = c.createBufferSource(); n.buffer = b; n.loop = true; const g = c.createGain(); g.gain.setValueAtTime(0, at); g.gain.setTargetAtTime(this.level(side, s), at, from === undefined ? 0.02 : 0.001); n.connect(g).connect(this.bus);
    n.start(at, from ?? (((at - this.t0) % b.duration) + b.duration) % b.duration); if (old) { old.g.gain.cancelScheduledValues(at); old.g.gain.setTargetAtTime(0, at - 0.001, 0.006); this.end(old, at + 0.08); } d.live[s] = { s: n, g };
  }
  private end(o: { s: AudioBufferSourceNode; g: GainNode }, at: number): void { o.s.onended = () => { o.s.disconnect(); o.g.disconnect(); }; try { o.s.stop(at); } catch { o.g.disconnect(); } }
  private level(side: Side, s: Stem): number { const d = this.decks[side]; if (!d.on[s]) return 0; const hand = this.held[side] && s !== 'drums' && s !== 'bass' ? 0.12 : 1; return share(this.fade, side, s) * hand * (s === 'lead' || s === 'voice' ? 1 + this.boost * 0.3 : 1); }
  /** Bring every slider to where it belongs, on this grid. */
  private set(steps: number, soft = 0.018): void { const t = this.grid(steps); for (const side of [0, 1] as const) for (const s of STEMS) { const l = this.decks[side].live[s]; if (l) { l.g.gain.cancelScheduledValues(t); l.g.gain.setTargetAtTime(this.level(side, s), t, soft); } } }
  part(side: Side, s: Stem, on: boolean): void { this.decks[side].on[s] = on; this.set(2); }
  cross(x: number): void { this.fade = clamp(x, -1, 1); this.set(0.25, 0.03); }
  turn(x: number): void { this.filter = clamp(x, -1, 1); const k = knob(this.filter); const t = this.now(); this.low.frequency.setTargetAtTime(k.low, t, 0.03); this.high.frequency.setTargetAtTime(k.high, t, 0.03); }
  /** Which deck is heard more. */ get front(): Side { return this.fade > 0 ? 1 : 0; }

  // ---------- the pads ----------
  private shot(k: Shout, at: number, v = 1, rate = 1): void { const b = this.shots[k]; if (!b || !this.loud) return; const c = this.c; const s = c.createBufferSource(); s.buffer = b; s.playbackRate.value = rate; const g = c.createGain(); g.gain.value = v; s.connect(g).connect(this.fx); this.live.add(s); s.onended = () => { this.live.delete(s); s.disconnect(); g.disconnect(); }; s.start(at); if (this.live.size > 24) { const o = this.live.values().next().value!; try { o.stop(at); } catch { /* over */ } } }
  hit(k: Shout): void {
    const at = this.grid(1, 0.04); if (k !== 'choir') { this.shot(k, at, k === 'meow' ? 0.9 : 0.8); return; }
    // The choir sings the chord of this bar.
    const t = this.decks[this.front].track; const bar = Math.max(0, Math.floor((at - this.t0) / (BAR / SR) + 0.001)); const [root, kind] = t?.chords[bar % t.chords.length] ?? [33, 'm']; for (const n of spread(root, kind, 64).slice(0, 4)) this.shot('choir', at, 0.5, 2 ** ((n - 69) / 12));
  }

  /** The hall cheers: not on the beat, just joy. */ cheer(v = 0.5): void { this.shot('roar', this.now(), v, 0.94 + Math.random() * 0.12); }

  // ---------- the drop ----------
  hold(on: boolean, /** Comes in with the drop, if it is ready. */ into?: Track): void {
    const c = this.c; const t = this.now(); if (on) { if (this.rising || this.dropAt) return; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.6; f.frequency.setValueAtTime(380, t); f.frequency.exponentialRampToValueAtTime(5200, t + BEAT * 8); const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(this.loud ? 0.3 : 0, t + BEAT * 8); const s = c.createBufferSource(); s.buffer = this.shots.rise ?? null; s.loop = true; s.connect(f).connect(g).connect(this.fx); s.start(t); this.rising = { s, f, g, b: this.beat(t), roll: Math.ceil((t - this.t0) / S16) }; this.climb.frequency.cancelScheduledValues(t); this.climb.frequency.setValueAtTime(20, t); this.climb.frequency.exponentialRampToValueAtTime(420, t + BEAT * 8); return; }
    const r = this.rising; if (!r) return; this.rising = null;
    // One beat of held breath, then everything starts from the top at once.
    const at = this.grid(4, -0.16); const cut = Math.max(t, at - BEAT * 0.5); this.dropAt = at; this.wall = performance.now() + (at - t) * 1000 + 500; r.g.gain.cancelScheduledValues(t); r.g.gain.setValueAtTime(r.g.gain.value, t); r.g.gain.setTargetAtTime(0, Math.max(t, at - 0.06), 0.012); r.s.onended = () => { r.s.disconnect(); r.f.disconnect(); r.g.disconnect(); }; r.s.stop(at + 0.1);
    this.gate.gain.cancelScheduledValues(t); this.gate.gain.setTargetAtTime(0, cut, 0.012); this.gate.gain.setValueAtTime(0, at - 0.002); this.gate.gain.setValueAtTime(1, at); this.climb.frequency.cancelScheduledValues(t); this.climb.frequency.setValueAtTime(this.climb.frequency.value, t); this.climb.frequency.setValueAtTime(20, at - 0.001);
    this.turn(0); const mine = into && this.whole.get(into.id); if (mine && this.decks[this.front].want !== into.id) { const o = this.front ? 0 : 1; Object.assign(this.decks[o], { track: into, bufs: mine, want: into.id }); this.fade = o ? 1 : -1; } const b = Math.round(this.b0 + (at - this.t0) / BEAT); this.boost = 1; for (const side of [0, 1] as const) { const d = this.decks[side]; if (side === this.front) for (const s of STEMS) d.on[s] = true; for (const s of STEMS) this.spin(side, s, at, 0); } this.b0 = b; this.t0 = at; this.shot('boom', at, 0.8); this.shot('crash', at, 0.5);
  }
  private wall = 0; get holding(): boolean { return !!this.rising; }
  offDrop(f: () => void): void { this.dropped.delete(f); }
  onDrop(f: () => void): () => void { this.dropped.add(f); return () => { this.dropped.delete(f); }; }

  // ---------- by hand ----------
  /** Her finger is on a record. `at` counts turns. */
  grab(side: Side, on: boolean): void { this.held[side] = on; this.set(0.25, 0.012); this.wax?.port.postMessage(on && this.loud ? { on: 1, from: 0 } : { on: 0 }); }
  drag(turns: number, dt: number): void { this.wax?.port.postMessage({ at: turns * 1.8, dt }); }

  // ---------- the hall around it ----------
  through(a: Air, secs = 0.25): void { this.how = a; const t = this.now(); const q = secs / 3; this.air.frequency.setTargetAtTime({ open: 15500, leak: 5200, far: 340 }[a], t, q); this.air2.frequency.setTargetAtTime({ open: 20, leak: 1300, far: 20 }[a], t, q); this.volume(q); }
  private volume(q = 0.08): void { this.vol.gain.setTargetAtTime(this.music ? LEVEL * { open: 1, leak: 0.3, far: 0.7 }[this.how] : 0, this.now(), q); }
  private music = true; /** The two switches of the game: music and sounds. */ switches(music: boolean, sound: boolean): void { if (sound !== this.loud) this.loud = sound; if (music !== this.music) { this.music = music; this.volume(); } }
  /** Call often, every frame is fine: rolls the drum of a build-up and tells of drops. */
  step(dt: number): void {
    const t = this.now(); const r = this.rising;
    if (r) { this.build = clamp((this.beat(t) - r.b) / 8); while (this.t0 + r.roll * S16 < t + 0.12) { const k = this.build; const s = r.roll++; const every = k < 0.3 ? 4 : k < 0.62 ? 2 : 1; const at = this.t0 + s * S16; if (s % every === 0 && at >= t) { this.shot('snare', at, 0.12 + k * 0.3, 1 + k * 0.5); if (k > 0.9) this.shot('snare', at + S16 / 2, 0.24, 1.5); } } }
    else this.build *= Math.exp(-dt * 6);
    if (this.dropAt && (this.time() >= this.dropAt || (this.c instanceof AudioContext && performance.now() > this.wall))) { this.dropAt = 0; this.build = 0; for (const f of [...this.dropped]) f(); }
    if (this.boost > 0) this.boost = Math.max(0, this.boost - dt / 15); let e = 0; for (const side of [0, 1] as const) { const d = this.decks[side]; if (d.track) for (const s of STEMS) if (d.on[s]) e = Math.max(e, 0) + share(this.fade, side, s) * { drums: 0.34, bass: 0.2, chords: 0.1, lead: 0.14, voice: 0.08 }[s]; } const want = clamp(e * (1 - Math.abs(this.filter) * 0.4) + this.boost * 0.25); this.energy += (want - this.energy) * (1 - Math.exp(-dt * 2.5));
  }
  stop(secs = 0.4): void {
    if (this.over) return; this.over = true; if (!this.silent) users--; const t = this.now(); for (const g of [this.vol, this.fx]) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, secs / 4); } rest(); this.cache.clear(); this.whole.clear(); this.bites.clear(); this.dropped.clear(); this.wax?.port.postMessage('stop'); this.rising?.s.stop(t + secs);
    setTimeout(() => { for (const d of this.decks) { for (const l of Object.values(d.live)) this.end(l, 0); d.live = {}; d.bufs = {}; d.track = null; } for (const s of this.live) try { s.stop(); } catch { /* over */ } this.rising?.f.disconnect(); this.rising?.g.disconnect(); this.wax?.disconnect(); for (const n of [this.bus, this.low, this.high, this.climb, this.gate, this.air, this.air2, this.vol, this.fx, this.waxGain]) n.disconnect(); this.shots = {}; }, secs * 1000 + 50);
  }
}
/** Measured against the game's other music. */
const LEVEL = 0.125;
