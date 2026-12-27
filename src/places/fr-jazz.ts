import * as THREE from 'three';
import { music, type Moment } from '../audio/music';
import { sfx, tone } from '../audio/sfx';
import { kit } from '../game/guys';
import type { Look } from '../game/look';
import type { Part } from '../game/types';
import { store } from '../store';
import { world as light } from '../view/material';
import type { Pose } from '../view/poses';
import { Jam, LEAVES, ladder, type Tool } from '../world/france/jam';
import { detail } from '../world/lod';
import type { Person } from '../world/person';
import { Ctl, Play } from '../world/play';
import type { PlaceCode } from '../world/world';

export interface JamState { tool: Tool; tried: Tool[] }
/** What the panel can do. `hits` are the last notes: which key, and when it sounds, in milliseconds of `performance.now()`. */
export interface JamGame { s: Ctl<JamState>; hits: { k: number; at: number }[]; pick(t: Tool): void; touch(k: number): void; blow(h: number | null): void; high(): number | null; now(): { m: Moment; t: number } | null; stop(): void }
const SY = 0.2; const COLS = ['#ff7f9f', '#ffb84d', '#ffe27a', '#8fe0b8', '#7fc8ff', '#c9a0ff'];
/** Where each of the band plays, and which way they look. */
const SPOT: Record<Tool, { at: [number, number]; ry: number; sit?: boolean; look: [number, number]; note: [number, number, number] }> = { piano: { at: [-2.26, -1.16], ry: 248, sit: true, look: [-2.05, -1.2], note: [-2.7, 1.5, -1.2] }, brushes: { at: [-1.37, -2.0], ry: 0, sit: true, look: [-1.3, -1.5], note: [-0.95, 1.05, -1.1] }, bass: { at: [-0.27, -1.42], ry: 14, look: [-0.3, -1.3], note: [-0.1, 1.5, -1] }, sax: { at: [0.55, -1.12], ry: -8, look: [0.1, -1.2], note: [0.95, 0.85, -0.6] } };
const HORN: Part[] = [{ s: 'tube', d: [0.017], pts: [[0, 1.12, 0.19], [0, 1.135, 0.27], [0.005, 1.09, 0.32], [0.015, 0.98, 0.335]], c: '#f4c45a', n: 7, f: 'metal' }, { s: 'tube', d: [0.03], pts: [[0.015, 1.0, 0.335], [0.03, 0.78, 0.32], [0.045, 0.56, 0.31]], c: '#f4c45a', n: 5, f: 'metal' }, { s: 'tube', d: [0.043], pts: [[0.045, 0.6, 0.31], [0.055, 0.47, 0.32], [0.1, 0.42, 0.35], [0.145, 0.47, 0.385], [0.155, 0.58, 0.4]], c: '#eab445', n: 10, f: 'metal' }, { s: 'lathe', d: [18], p: [0.155, 0.56, 0.4], e: [14, 0, -4], pts: [[0.043, 0], [0.052, 0.09], [0.075, 0.16], [0.115, 0.215], [0.122, 0.21]], c: '#f4c45a', f: 'metal' }, { s: 'cyl', d: [0.085, 0.004], p: [0.163, 0.735, 0.445], e: [14, 0, -4], c: '#8a5a1c', n: 16 }, { s: 'box', d: [0.02, 0.02, 0.05], p: [0, 1.11, 0.185], c: '#231a2c', r: 0.005 }, ...[0, 1, 2, 3, 4, 5].map((i): Part => ({ s: 'cyl', d: [0.019, 0.012], p: [0.02 + i * 0.005, 0.92 - i * 0.062, 0.352], e: [90, 0, 0], c: '#fff4dc', n: 9 }))];

const code: PlaceCode = (w, p) => {
  const g = new Play(w, p); const { fx } = g; const props = p.built.props; p.ground((x, z) => (x < 0.95 && z < -0.55 ? SY : 0));
  // ---------- the band: four friends, and any of them gives up a place for her ----------
  const band: Partial<Record<Tool, Person>> = {}; const cast: [Tool, Partial<Look>, string[]][] = [['piano', { guy: 1, skin: 9, hair: 0, hairCol: 1, beard: 1, fringe: 3, lash: 0 } as Partial<Look>, ['turtleneck:0', 'waistcoat:1', 'wide-trousers:1', 'chunky-loafers:0']], ['brushes', { guy: 1, skin: 2, hair: 0, hairCol: 5, fringe: 3, lash: 0 } as Partial<Look>, ['breton-tee:0', 'wide-trousers:1', 'fedora:1', 'high-tops:0']], ['bass', { skin: 6, hair: 8, hairCol: 1, eyeCol: 1 }, ['velvet-midi:0', 'ankle-boots:0']], ['sax', { skin: 1, hair: 3, hairCol: 5, fringe: 1, eyeCol: 3 }, ['sequin-beret:0', 'slip-dress:2', 'slingbacks:0']]];
  const horn = g.make(HORN); horn.visible = false; let blower: Person | null = null; const home = (t: Tool, q: Person): void => { const s = SPOT[t]; if (s.sit) q.sit([s.at[0], SY + 0.47, s.at[1]], s.ry); else q.put(s.at, s.ry); q.doll.pose = 'work'; if (t === 'sax') blower = q; };
  for (const [t, look, wear] of cast) g.join(look, kit(wear), SPOT[t].at, SPOT[t].ry, (q) => { band[t] = q; g.later(0.05, () => detail(q.doll.group, false, on ? 1.25 : 1.6)); if (on === t) aside(t); else home(t, q); });
  p.each(() => { for (const q of Object.values(band)) if (q) detail(q.doll.group, false, on ? 1.25 : 1.6); });
  const aside = (t: Tool): void => { const q = band[t]; if (!q) return; q.stand(); q.put([1.35, -0.35], 0); q.go(p.grid, [1.55, 0.35], () => { q.face(w.me.x, w.me.z); q.act('cheer', 1.6); }); };

  // ---------- playing along ----------
  let on: Tool | null = null; let high: number | null = null; let clapped = 0; let played = 0; let visit = 0; let lit = 0; const s = new Ctl<JamState>({ tool: 'piano', tried: [] }); const hits: JamGame['hits'] = [];
  const jam = new Jam(() => music.band(), (n, wait) => { const t = on; if (!t) return; g.later(Math.max(0, wait), () => { lit = 1; const [x, y, z] = SPOT[t].note; fx.burst([x + (Math.random() - 0.5) * 0.3, y, z], { n: 2, up: 0.9 + n * 0.8, out: 0.35, fall: -0.3, secs: 1.5, size: 0.1, cols: [COLS[Math.min(5, Math.floor(n * 6))]!] }); if (t === 'bass') fx.jump(props.get('bass'), 0.02); }); });
  const quiet = (t: Tool | null): void => { const b = music.band(); if (!b) return; const l = t ? LEAVES[t] : []; if (b.hush.size !== l.length || l.some((q) => !b.hush.has(q))) { b.hush.clear(); for (const q of l) b.hush.add(q); } };
  const look = (t: Tool): NonNullable<typeof w.focus> => ({ at: new THREE.Vector3(SPOT[t].look[0], 1.02, SPOT[t].look[1]), tall: 2.35, wide: 2.35, pitch: 9, ease: 4 });
  const take = (t: Tool): void => { if (on && on !== t) { const q = band[on]; if (q) home(on, q); } on = t; aside(t); jam.stop(); high = null; const d = SPOT[t]; if (d.sit) w.me.sit([d.at[0], SY + 0.47, d.at[1]], d.ry); else w.me.put(d.at, d.ry); w.me.doll.pose = 'work'; if (t === 'sax') blower = w.me; w.focus = look(t); const tried = [...new Set([...s.get().tried, t])]; s.set({ tool: t, tried }); };
  const ctl: JamGame = {
    s, hits, pick: (t) => { if (t === on) return; sfx.tap(); take(t); }, high: () => high, now: () => { const b = music.band(); const t = b?.c.currentTime; const m = t !== undefined ? b!.where(t) : null; return m ? { m, t: t! } : null; },
    touch: (k) => { if (!on) return; const n = jam.count; const b = music.band(); const at = performance.now(); if (on === 'piano') jam.key(k); else if (on === 'bass') jam.string(k); else if (on === 'brushes') jam.drum(k); if (!b || jam.count > n) hits.push({ k, at: at + wait }); if (hits.length > 40) hits.shift(); played = jam.count; },
    blow: (h) => { high = h; },
    stop: () => {
      if (!on) return; const t = on; on = null; high = null; jam.stop(); quiet(null); music.near(false); music.on(store.get().music); const q = band[t]; if (q) home(t, q); g.end(); w.me.put([0.5, -0.05], 0); const n = jam.count; jam.count = 0; hits.length = 0; played = 0; clapped = 0;
      if (n < 12) return; clap(3); w.me.act('cheer', 2.4); const first = store.once(`fr:jazz:${t}`); store.earn(first ? 12 : 6, first ? 1 : 0); sfx.star(); if (s.get().tried.length === 4) g.later(1.4, () => fx.secret('jazz-four', [0.5, 1.9, 0.2]));
    },
  };
  let wait = 0; const tell = jam.tell; Object.assign(jam, { tell: (n: number, q: number) => { wait = Math.max(0, q) * 1000; tell(n, q); } });
  const clap = (secs: number): void => { sfx.applause(); for (const [t, q] of Object.entries(band) as [Tool, Person][]) { if (t === on || q.sitting) { q.doll.pose = 'cheer' as Pose; g.later(secs, () => { if (q.doll.pose === 'cheer') q.doll.pose = q.sitting || t !== on ? 'work' : 'idle'; }); } } fx.burst([-0.6, 2.2, -0.6], { n: 34, up: 1.6, out: 2.2, secs: 1.8 }); };
  const begin = (t: Tool): void => { g.begin(look(t)); w.grab = { down: () => false, drag: () => {}, up: () => {}, tap: () => true }; music.on(true); music.near(true); take(t); w.sheet('fr-jazz', ctl); };
  p.on('piano', () => begin('piano')); p.on('brushes', () => begin('brushes')); p.on('bass', () => begin('bass')); p.on('sax', () => begin('sax')); p.leave(() => { jam.stop(); quiet(null); music.near(false); lamps.forEach((l, i) => { l.col = was[i]!; }); });
  // A cellar has no daylight: the lamps do the work at any hour, and over the walls it is dark.
  const dusk = new THREE.Color(); const CELLAR = new THREE.Color('#cdb3a6');
  p.each((dt, t) => {
    const a = light.uAmbient.value; if (!a.equals(dusk)) { a.copy(CELLAR); dusk.copy(a); light.uNight.value = 1; w.stage.canvas.style.background = 'linear-gradient(#2a1726,#4a2838 62%)'; }
    if (on) { quiet(on); if (on === 'sax') { const n = jam.count; wait = 0; jam.blow(high); if (jam.count > n) played = jam.count; } if (w.me.doll.pose !== 'cheer') w.me.doll.pose = 'work'; const q = ctl.now(); if (q && Math.floor(q.m.bar / 4) !== visit) { visit = Math.floor(q.m.bar / 4); if (played - clapped > 14) { clapped = played; clap(1.6); const a = Object.values(band)[visit % 4]; if (a) w.say(a, ['music', 'heart'], 2); } } }
    // everyone sways with the bar, and the horn goes where its player goes
    const q = ctl.now(); const beat = q ? Math.sin(q.m.s / 2 * Math.PI) : Math.sin(t * 3); for (const [k, h] of Object.entries(band) as [Tool, Person][]) if (k !== on && h.doll.pose === 'work') h.doll.group.rotation.z = beat * 0.02; const b = props.get('bass'); if (b) b.rotation.z = beat * 0.012 - 0.03;
    horn.visible = !!blower; if (blower) { const o = blower.doll.group; horn.position.copy(o.position); horn.rotation.set(blower === w.me && high !== null ? -0.12 - (high ?? 0) * 0.16 : beat * 0.02, o.rotation.y, 0); }
    lit = Math.max(0, lit - dt * 3); const moon = props.get('moon'); if (moon) moon.scale.setScalar(1 + lit * 0.05 + Math.max(0, beat) * 0.012);
  });

  // ---------- small things ----------
  const lamps = p.def.lamps!; const was = lamps.map((l) => l.col ?? '#ffd9a0'); const MIX = [null, ['#7f9fff', '#b07fff', '#7fc8ff'], ['#ff6f9f', '#ff8f6f', '#ff6fc8'], ['#6fe0b8', '#8fd0ff', '#b8e87f']] as const; let mix = 0; p.on('moon', () => { mix = (mix + 1) % 4; const m = MIX[mix]; lamps.forEach((l, i) => { l.col = i < 3 && m ? m[i]! : was[i]!; }); sfx.sparkle(); fx.burst([0, 2.1, -2.2], { n: 16, up: 0.8, out: 1.2, cols: m ? [...m] : ['#ffd98a'] }); });
  /** A little line in tune with the band. */
  const line = (i: 'vibe' | 'pizz' | 'soft' | 'sax', lo: number, steps: readonly number[], gap: number, v: number): void => { const b = music.band(); const t0 = b?.c.currentTime ?? 0; const a = b?.where(t0); steps.forEach((n, k) => { if (!b || !a) { const f = 330 * 2 ** ([0, 3, 5, 7, 10, 12, 15][n % 7]! / 12); tone(f, f, 0.25, 0.05, 'triangle', k * gap); return; } const at = t0 + 0.05 + k * gap; g.later(k * gap, () => { const m = b.where(b.c.currentTime) ?? a; b.strike(i, ladder(m, lo, 8, k === 0)[n]!, Math.max(at, b.c.currentTime + 0.02), v, gap * 1.6); }); }); };
  const SCAT = [[0, 2, 3, 2, 4], [4, 3, 1, 2, 0], [2, 4, 5, 7, 5], [5, 3, 4, 2, 1]]; let scat = 0; p.on('mic', () => { line('sax', 67, SCAT[scat++ % 4]!, 0.22, 0.2); w.me.act('laugh', 1.8); fx.jump(props.get('mic'), 0.05); w.say(w.me, ['music']); });
  p.on('horn', () => { fx.jump(props.get('horn'), 0.16); line('pizz', 62, [0, 1, 2, 3, 4, 5, 4, 2], 0.13, 0.4); fx.burst([3.2, 1.7, 0.3], { n: 9, up: 1.3, out: 0.7, fall: -0.2, secs: 1.6, cols: COLS }); });
  p.on('pic', () => { sfx.sparkle(); w.say(w.me, [['f-sax', 'fq-piano', 'fq-bass'][scat++ % 3]!, 'heart']); }); let dim = true; p.on('lamp', () => { dim = !dim; sfx.tap(); fx.jump(props.get('lamp1'), 0.06); fx.burst([2.75, 1.1, 1.8], { n: 8, up: 0.6, out: 0.4, size: 0.06, cols: ['#ffd98a', '#ffb35e'] }); });
  const GLASS: Part[] = [{ s: 'cyl', d: [0.034, 0.12, 0.042], p: [0, -0.02, 0], c: '#ffe066', n: 12 }, { s: 'cyl', d: [0.043, 0.02], p: [0, 0.1, 0], c: '#fff8dc', n: 12 }, { s: 'cyl', d: [0.005, 0.17], p: [0.012, 0.03, 0], e: [0, 0, -12], c: '#ff6f8f', n: 5 }, { s: 'ball', d: [0.026, 0.026, 0.008], p: [-0.035, 0.08, 0.01], c: '#ffd23f', n: 10 }];
  p.on('sip', () => { sfx.water(); fx.hold({ parts: GLASS }, 9); g.later(0.4, () => w.say(w.me, ['fq-lemonade', 'heart'])); });
  p.on('dance', () => { w.me.put([0.35, 1.2], 20); w.me.act('dance', 7); const q = band.sax; if (q && on !== 'sax') { blower = null; q.put([1.05, 1.15], -20); q.act('dance', 6.6); g.later(6.8, () => { if (on !== 'sax') home('sax', q); }); } g.later(6.9, () => { sfx.giggle(); w.say(w.me, ['heart', 'music']); }); });
};
export default code;
