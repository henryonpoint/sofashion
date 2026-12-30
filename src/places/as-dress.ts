// The dress house: the silk hall, where she is helped into clothes from around the bay, and the studio with a turntable for street looks.
import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import type { Look } from '../game/look';
import { garment, type Outfit } from '../game/outfit';
import type { Spot2 } from '../game/types';
import { store } from '../store';
import { bayFolk } from '../world/asia/folk';
import { dressed, GARBS, kitFor, MIX, type Garb, type Part1, type Scene } from '../world/asia/dress/looks';
import { LIGHT, SETS } from '../world/asia/dress/sets';
import type { Neighbour } from '../world/neighbours';
import type { Person } from '../world/person';
import { Play } from '../world/play';
import { Hud, snap, type Knob, type View } from '../world/rides/kit';
import type { PlaceCode } from '../world/world';
import '../world/asia/dress/hud.css';

class Bar extends Hud { constructor(host: HTMLElement) { super(host); this.el.classList.add('ay'); } }
const hz = (n: number): number => 440 * 2 ** ((n - 69) / 12); const RUG: Spot2 = [2.4, -0.3]; const HIDE: Spot2 = [2.4, -2.15]; const TABLE: Spot2 = [-3.5, -1.15]; const TOP = 0.145;
const POSES = ['model', 'cheer', 'wave', 'laugh', 'dance'] as const; const LIGHTS = ['#ff8fc8', '#8fc8ff', '#ffd08a', '#a8f0c0', '#c8a0ff'];

const code: PlaceCode = (w, p) => {
  const g = new Play(w, p); const hud = new Bar(w.pins.root.closest('#game') ?? document.body); const { fx } = g; const built = (id: string): THREE.Object3D | undefined => p.built.props.get(id); const tall = (): boolean => w.stage.canvas.clientHeight > w.stage.canvas.clientWidth;
  type Mode = '' | 'pick' | 'silk' | 'mix' | 'photo'; let mode: Mode = ''; let garb: Garb | null = null; let parts: Part1[] = []; let pick: (number | undefined)[] = []; let tried = false; let run = 0; let back: 'silk' | 'mix' = 'silk'; let set: THREE.Group | null = null; let posing = 0; let turn = 0; let spin = 0; let front = 0; let moving = false; let here = true; let kept = '';
  const me = w.me; const at = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);

  // ---------- who helps ----------
  let aide: Person | null = null; let friend: Neighbour | null = null; let spare: Person | null = null; const away: THREE.Object3D[] = [];
  const season = store.get().season; const f = bayFolk(season, { spot: 'garden', guy: false, old: true }); g.join(f.look, f.outfit, [3.55, 0.35], -30, (q) => { spare = q; g.later(0.8, () => { if (!mode) { q.act('wave', 1.6); w.say(q, ['as-robe', 'heart']); } }); });
  const c = bayFolk(season, { spot: 'night' }); g.join(c.look, c.outfit, [-4.55, -0.35], 40);
  /** Somebody she knows if they are in, else the lady of the house. */
  const helper = (street: boolean): void => { free(); const l = w.life.here; const mine = w.life.meeting.mates.map((m) => m.n); const n = (street ? ['hana', 'lin'] : ['lin', 'hana', 'nok']).map((id) => l.find((q) => q.id === id && !mine.includes(q))).find(Boolean); if (n) { n.held = true; friend = n; aide = n.p; } else if (!street) aide = spare; };
  const free = (): void => { if (friend) friend.held = false; else if (aide && aide === spare) aide.go(p.grid, [3.55, 0.35], () => spare?.faceAngle(-30)); friend = null; aide = null; };
  const fuss = (pics: string[] = []): void => { const q = aide; if (!q) return; q.face(me.x, me.z); q.act('work', 1.1); if (pics.length) w.say(q, pics, 1.8); };
  /** Nobody stands between her and the camera. */
  const clearFront = (): void => { for (const o of away.splice(0)) o.visible = true; if (!mode) return; const mates = w.life.meeting.mates.map((m) => m.n.p); for (const q of p.people) { if (q === me || q === aide && mode !== 'photo' || mates.includes(q) && mode === 'photo') continue; const o = q.doll.group; const x = mode === 'photo' && back === 'silk' ? 2.1 : 1.5; if (o.visible && Math.abs(q.x - me.x) < x && (mode === 'photo' || q.z > me.z - 0.1)) { o.visible = false; away.push(o); } } };

  // ---------- clothes on and off ----------
  const base = (): Outfit => { const o = store.me.outfit; return o.glasses ? { glasses: o.glasses } : {}; };
  const now = (): { look: Look; outfit: Outfit } => dressed(parts, pick, store.me.look, base()); const put = async (): Promise<void> => { const mine = run; tried = true; const q = now(); try { await me.doll.dress(q.look, q.outfit); } catch { /* not on this device: she keeps what she wears */ } if (!here || mine !== run) return; };
  const mine = (): void => { if (!tried) return; tried = false; void w.dress().catch(() => { /* the same */ }); };
  const unpaid = (): { id: string; price: number }[] => Object.values(now().outfit).flatMap((q) => { const d = q && garment.get(q.id); return d && !store.has(d.id, d.price) ? [{ id: d.id, price: d.price ?? 0 }] : []; });
  const cost = (): number => unpaid().reduce((n, q) => n + q.price, 0); const key = (): string => JSON.stringify(now());
  const keep = (): void => { if (kept === key()) { sfx.tap(); return; } const need = cost(); if (need > store.get().coins && !store.get().free) { sfx.nope(); w.say(me, ['coin', '?'], 1.8); return; } for (const q of unpaid()) store.buy(q.id, q.price); const n = now(); kept = key(); tried = false; store.wear(n.look, '', n.outfit); if (need) sfx.coin(); sfx.sparkle(); fx.burst([me.x, 1.5, me.z + 0.2], { n: 26 }); me.act('cheer', 1.4); if (aide) { aide.act('cheer', 1.4); w.say(aide, ['heart', 'star'], 1.8); } show(); };

  // ---------- buttons ----------
  const all = (): boolean => pick.every((q) => q !== undefined);
  const show = (): void => {
    if (mode === 'pick') { hud.show(GARBS.map((q): Knob => ({ pic: q.pic, label: q.label, tap: () => choose(q) })), { pic: 'i-off', label: 'Not now', tap: () => { sfx.pop(); stop(); } }); return; }
    if (mode === 'photo') { hud.show([{ pic: 'k-spin', label: 'Pose', tap: () => { posing++; pose(); sfx.pop(); } }, { pic: 'camera', label: 'Photo', big: true, tap: shoot }], { pic: 'i-off', label: 'Back', tap: () => { sfx.pop(); leaveSet(); } }); return; }
    const l = parts.map((q, i): Knob => ({ pic: q.pic, label: q.label, lit: () => mode === 'silk' && pick.findIndex((x) => x === undefined) === i, tap: () => change(i) })); const c = cost();
    if (mode === 'mix') l.push({ pic: 'ay-mix', label: 'Surprise', tap: surprise });
    if (all()) l.push({ pic: 'camera', label: 'Photo', big: true, tap: toSet }, { pic: kept === key() ? 'heart' : 'hanger', label: kept === key() ? 'Kept' : c ? `${c} coins` : 'Keep it', big: true, tap: keep });
    hud.show(l, { pic: 'i-off', label: 'Done', tap: () => { sfx.pop(); stop(); } });
  };
  const near = (): void => { const up = tall(); const low = !up && w.stage.canvas.clientHeight < 460; const [x, z] = back === 'mix' ? TABLE : RUG; g.begin({ at: at(x + (up ? 0 : 0.1), up ? 0.62 : low ? 0.6 : 0.72, z), tall: up ? 3.35 : low ? 2.95 : 2.7, wide: 1.75, pitch: 7, ease: 4 }); };
  const chime = (n: number): void => [0, 4, 7].forEach((d, i) => tone(hz(72 + n * 2 + d), hz(72 + n * 2 + d), 0.4, 0.035, 'triangle', i * 0.07));

  // ---------- the silk hall ----------
  p.on('silk', () => { if (mode) return; mode = 'pick'; back = 'silk'; w.busy = true; kept = ''; sfx.pop(); me.doll.give(null); me.put(RUG, 0); helper(false); aide?.put([RUG[0] + 0.68, RUG[1] - 0.42], -40); near(); show(); g.later(0.5, () => { if (mode === 'pick' && aide) { aide.act('wave', 1.4); w.say(aide, ['as-robe', '?'], 2); } }); });
  /** Behind the screen and out again, dressed. */
  const choose = (q: Garb): void => {
    if (mode !== 'pick' || moving) return; moving = true; const my = ++run; garb = q; parts = q.parts; pick = parts.map((_, i) => (i ? undefined : 0)); hud.show([], { pic: 'i-off', label: 'Not now', tap: () => { sfx.pop(); stop(); } }); sfx.brush(); aide?.go(p.grid, [3.62, -2.0]);
    me.go(p.grid, HIDE, () => { if (run !== my) return; me.faceAngle(0); const ready = put(); for (let i = 0; i < 3; i++) g.later(0.25 + i * 0.4, () => { if (run !== my) return; sfx.shuffle(); fx.burst([RUG[0] - 0.4 + i * 0.4, 2.0, -1.5], { n: 9, up: 0.7, out: 0.7, fall: 0.5, size: 0.06, cols: ['#f0b8b4', '#e9b03c', '#fff3e0', '#7fb0c8'] }); });
      g.later(1.5, () => void ready.then(() => { if (run !== my || !here) return; aide?.go(p.grid, [RUG[0] + 0.68, RUG[1] - 0.42], () => aide?.face(...RUG)); me.go(p.grid, RUG, () => { if (run !== my) return; moving = false; mode = 'silk'; me.faceAngle(0); me.act('dance', 1.6); chime(0); fx.burst([RUG[0], 1.4, 0], { n: 24, up: 1.2, out: 1.1 }); if (aide) w.say(aide, [q.pic, 's-wow'], 2); show(); }); })); });
  };
  const change = (i: number): void => { if ((mode !== 'silk' && mode !== 'mix') || moving) return; const n = pick[i]; pick[i] = n === undefined ? 0 : (n + 1) % parts[i]!.opts.length; const q = parts[i]!; const y = q.slot === 'shoes' ? 0.15 : q.slot === 'hair' || q.slot === 'clip' || q.slot === 'hat' ? 1.55 : q.slot === 'bottom' ? 0.55 : 1; sfx.brush(); chime(i); void put(); front = 1.6; fx.burst([me.x, y + 0.1, me.z + 0.25], { n: 10, up: 0.6, out: 0.7, fall: 0.5, size: 0.05, secs: 0.8 }); if (n === undefined) { fuss([q.pic, 'heart']); if (all()) g.later(1.2, () => { if (mode === 'silk') { me.act('model', 2.4); if (aide) w.say(aide, ['s-wow', 'heart'], 2); } }); } show(); };

  // ---------- the turntable ----------
  p.on('mix', () => { if (mode) return; mode = 'mix'; back = 'mix'; w.busy = true; kept = ''; sfx.pop(); me.doll.give(null); parts = MIX; pick = [0, 0, 0, 0, 0, MIX[5]!.opts.length - 1]; turn = 0; spin = 160; me.put(TABLE, 0); me.sit([TABLE[0], TOP, TABLE[1]], 0, 'model'); me.doll.seated = false; helper(true); aide?.put([TABLE[0] + 1.35, -0.55], -50); near(); void put(); show(); chime(0); w.grab = { down: () => true, up: () => {}, drag: (_q, dx) => { if (mode === 'mix') { front = 0; turn += dx * 0.7; spin = dx * 20; } }, tap: () => { spin += 200; sfx.pop(); return true; } }; });
  const surprise = (): void => { if (mode !== 'mix') return; pick = parts.map((q) => Math.floor(Math.random() * q.opts.length)); spin = 420; front = 0; sfx.shuffle(); chime(3); void put(); fx.burst([me.x, 1.2, me.z + 0.3], { n: 22, cols: ['#ff8fc8', '#8fe6ff', '#ffe08a'], up: 1.3, out: 1.2 }); show(); };

  // ---------- the photo ----------
  const friends: { q: Person; was: [Look, Outfit]; at: Spot2 }[] = [];
  const gather = (): void => { for (const [i, m] of w.life.meeting.mates.slice(0, 2).entries()) { const q = m.n.p; const was = q.doll.worn; if (!was) continue; m.n.held = m.n.ahead = true; friends.push({ q, was: [was[0], { ...was[1] }], at: [q.x, q.z] }); const o = back === 'silk' && garb ? kitFor(was[0].guy ? garb.him : garb.her, i + 1, (id) => garment.get(id)?.cols.length ?? 1) : null; if (o) void q.doll.dress(was[0], o).catch(() => { /* they keep their own */ }); const s = i ? -1 : 1; q.put([me.x + s * (back === 'mix' ? 0.78 : 0.62), back === 'mix' ? TABLE[1] + 0.62 : RUG[1] - 0.2], s * -10); } };
  const part = (): void => { for (const { q, was, at: a } of friends.splice(0)) { q.put(a); if (JSON.stringify(q.doll.worn) !== JSON.stringify(was)) void q.doll.dress(...was).catch(() => { /* the same */ }); } for (const m of w.life.meeting.mates) m.n.held = m.n.ahead = false; };
  const scene = (): Scene => (back === 'mix' ? 'street' : garb!.scene);
  const frame = (): View => { const [x, z] = back === 'mix' ? TABLE : RUG; const pals = friends.length; return { at: [x, back === 'mix' ? 1.05 : 1.0, z], tall: pals ? 3.0 : 2.45, pitch: 4, yaw: 0 }; };
  const pose = (): void => { const n = POSES[posing % POSES.length]!; if (back === 'mix') me.doll.pose = n; else { me.faceAngle(0); me.act(n, 60); } friends.forEach(({ q }, i) => q.act(POSES[(posing + i + 1) % 4]!, 60)); };
  const props = (on: boolean): void => { for (const id of ['screen', 'silks', 'falls', 'mirror', 'rug']) { const o = built(id); if (o) o.visible = on; } };
  const lamps = (on: boolean): void => { w.extraLamps.length = 0; if (on) { const [x, z] = back === 'mix' ? TABLE : RUG; w.extraLamps.push({ at: at(x, 1.9, z + 1.4), col: LIGHT[scene()], r: 2.8 }); } };
  const toSet = (): void => { if ((mode !== 'silk' && mode !== 'mix') || moving) return; moving = true; hud.hide(); sfx.whoosh(); void w.blink(() => { moving = false; if (!mode) return; mode = 'photo'; const s = scene(); if (s !== 'street') { props(false); set = g.make(SETS[s]()); set.position.set(RUG[0], -0.012, RUG[1] - 0.5); set.scale.setScalar(0.68); me.put(RUG, 0); } else { turn = 0; spin = 0; } gather(); lamps(true); posing = 0; pose(); const v = frame(); const up = tall(); g.begin({ at: at(v.at[0], up ? v.at[1] - 0.3 : v.at[1] - 0.24, v.at[2]), tall: up ? v.tall * 1.36 : v.tall * 1.24, wide: friends.length ? 2.35 : 1.7, pitch: 4, ease: 1e6 }); show(); }); };
  const leaveSet = (): void => { if (mode !== 'photo' || moving) return; moving = true; hud.hide(); void w.blink(() => { moving = false; if (!mode) return; strike(); mode = back; if (back === 'silk') { me.put(RUG, 0); aide?.put([RUG[0] + 0.68, RUG[1] - 0.42], -40); } else me.doll.pose = 'model'; near(); show(); }); };
  const strike = (): void => { g.drop(set); set = null; props(true); part(); lamps(false); };
  const shoot = (): void => { if (mode !== 'photo') return; clearFront(); const url = snap(w, frame()); sfx.camera(); fx.burst([me.x, 1.9, me.z + 0.4], { n: 16, up: 0.8, out: 1.2, fall: 0.9 }); if (store.once('ay:photo')) { store.earn(10, 1); sfx.star(); } w.sheet('as-look', { url }); };

  const stop = (): void => { if (!mode) return; run++; moving = false; if (mode === 'photo') strike(); const from = back; mode = ''; hud.hide(); w.busy = false; g.end(); mine(); if (from === 'mix') me.put([TABLE[0] + 0.2, 0.35], 0); else me.put(RUG, 0); free(); clearFront(); garb = null; };
  p.leave(() => { here = false; run++; if (friend) friend.held = false; mode = ''; hud.gone(); part(); mine(); });

  // ---------- every moment ----------
  p.each((dt, t) => {
    if (mode) { w.busy = true; hud.tick(); } clearFront(); const o = built('table');
    if (mode === 'mix' || (mode === 'photo' && back === 'mix')) { if (mode === 'mix') { if ((front -= dt) > 0) { turn = ((turn + 540) % 360 + 360) % 360 - 180; turn += (18 - turn) * (1 - Math.exp(-dt * 6)); spin = 10; } else spin += (Math.sign(spin || 1) * 16 - spin) * (1 - Math.exp(-dt * 1.6)); turn += spin * dt; } me.ry = turn * Math.PI / 180; if (o) o.rotation.y = me.ry; } else if (o) o.rotation.y += dt * 0.12;
    for (let i = 0; i < 4; i++) { const l = built(`lan${i}`); if (l) l.rotation.z = Math.sin(t * 0.8 + i * 1.7) * 0.03 + swing[i]! * Math.sin(t * 7); swing[i]! *= Math.exp(-dt * 1.4); }
  });

  // ---------- small things ----------
  const swing = [0, 0, 0, 0]; const shop = (slot: string) => (): void => { if (mode) return; sfx.brush(); g.later(0.25, () => w.sheet('shop', { slot, style: 'lantern' })); };
  p.on('rail', shop('coat')); p.on('robes', shop('dress')); p.on('case', shop('clip'));
  p.on('mirror', () => { me.faceAngle(10); me.act('model', 2.4); sfx.sparkle(); fx.burst([1.05, 1.8, -1.7], { n: 14, up: 0.8, out: 0.8, fall: 0.8, size: 0.06 }); w.say(me, ['s-wow', 'heart'], 2); });
  let rolls = 0; p.on('silks', () => { fx.jump(built('silks'), 0.02); fx.jump(built('falls'), 0.05); sfx.shuffle(); chime(rolls); fx.burst([4.4, 1.7, -2.2], { n: 24, up: 1.5, out: 1, size: 0.09, cols: ['#c2303c', '#e9b03c', '#2f6f66', '#d98a9c', '#6a4a86'] }); w.say(me, [['ay-silk', 'heart'], ['ay-silk', 's-wow'], ['ay-silk', 'as-robe', '?']][rolls % 3]!, 2); if (++rolls === 3) fx.secret('as-dress-silk', [4.4, 1.6, -2.1]); });
  p.on('lantern', (q) => { const i = +q.id.slice(3) ? 1 : 0; swing[i] = 0.16; sfx.sparkle(); chime(4 + i); fx.burst([q.at[0], 2.6, q.at[2] + 0.2], { n: 12, up: 0.4, out: 0.7, fall: 0.5, size: 0.05, cols: ['#ffd08a', '#ff9a78'] }); });
  let hue = 0; const tint = p.def.lamps?.find((l) => l.at[0] === -3.5); const was = tint?.col; p.on('light', () => { hue = (hue + 1) % LIGHTS.length; if (tint) tint.col = LIGHTS[hue]!; sfx.pop(); chime(hue); fx.burst([TABLE[0], 1.7, -2.4], { n: 18, up: 0.7, out: 1.3, fall: 0.4, size: 0.06, cols: [LIGHTS[hue]!, '#ffffff'] }); }); p.leave(() => { if (tint) tint.col = was; });
  // A light tune on five notes, with a soft beat below; everybody near the studio moves to it.
  let song = 0; p.each((dt) => { song = Math.max(0, song - dt); }); p.on('music', () => { if (song > 0) return; song = 7.8; const B = 0.24; [72, 0, 76, 79, 0, 81, 79, 76, 74, 0, 76, 72, 0, 69, 72, 0, 76, 0, 79, 81, 0, 84, 81, 79, 76, 0, 74, 76, 72, 0, 0, 0].forEach((n, i) => { if (n) tone(hz(n), hz(n), B * 1.3, 0.04, 'triangle', i * B); if (i % 4 === 0) tone(110, 48, 0.16, 0.12, 'sine', i * B); if (i % 4 === 2) tone(2600, 2200, 0.03, 0.012, 'square', i * B); if (i % 8 === 0) tone(hz([48, 45, 41, 43][i / 8]!), hz([48, 45, 41, 43][i / 8]!), B * 6, 0.06, 'sine', i * B); }); me.act('dance', 7.6); for (const q of p.people) if (q !== me && q.x < -0.5 && !q.walking) q.act('dance', 7.4); for (let i = 0; i < 8; i++) g.later(i * 0.96, () => { fx.jump(built('speaker'), 0.05); }); });
};
export default code;
