import * as THREE from 'three';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { surprise } from '../game/closet';
import { someGuy } from '../game/guys';
import { CLOTHES } from '../game/outfit';
import { BACK, colorOf, defOf, LOOKS_EACH, newWish, priceOf, ROOM_SETS, SHIFT } from '../game/showhome';
import type { Part, Spot2 } from '../game/types';
import { store } from '../store';
import type { SetCtl, SetView } from '../ui/sheets/showset';
import { buildPlace, ITEMS, type Built } from '../view/build';
import { paint, toyMaterial } from '../view/material';
import { patternTexture } from '../view/patterns';
import { cast } from '../world/cast';
import { Fx } from '../world/fx';
import { sendHome } from '../world/parcel';
import type { Person } from '../world/person';
import type { PlaceCode } from '../world/world';
import { Bits, Ctl } from '../world/xcity';

/** The colors each room is in stay as she left them until the game is closed. */
const looks = [0, 0, 0, 0];
const PAINT = ['paint0', 'paint1', 'paint2', 'paint3']; const LAMP = ['lamp0', 'lamp1', 'lamp2', 'lamp3']; const TAG = ['tag0', 'tag1', 'tag2', 'tag3'];
const LIT = ['#ffe6b4', '#ffb066', '#ffe0a0', '#ffd2c4'];

const code: PlaceCode = (w, p) => {
  const fx = new Fx(w, p); const bits = new Bits(p); const join = cast(w, p); const season = store.get().season; let gone = false;

  /* ---------- The four rooms ---------- */
  interface Set3 { root: THREE.Group; built: Built; own: { dispose(): void }[]; hop: number; boxes: THREE.Box3[] }
  const sets: (Set3 | null)[] = [null, null, null, null];
  const clear = (i: number): void => { const s = sets[i]; if (!s) return; s.built.dispose(); for (const o of s.own) o.dispose(); s.root.removeFromParent(); sets[i] = null; };
  const make = (i: number): void => {
    clear(i); const d = ROOM_SETS[i]!; const k = looks[i]!; const root = new THREE.Group(); root.position.set(d.x, 0, BACK); const own: Set3['own'] = [];
    const plane = (W: number, H: number, [name, cols]: [string, string[][]]): THREE.Mesh => { const [a, b] = cols[k]!; const { map, size } = patternTexture(name, a!, b!); const m = toyMaterial({ map, rep: [W / size, H / size] }); const g = paint(new THREE.PlaneGeometry(W, H), '#ffffff'); own.push(m, g); return new THREE.Mesh(g, m); };
    const back = plane(4.26, 3.3, d.wall); back.position.set(0, 1.65, 0.02); const floor = plane(4.26, 3.3, d.floor); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.008, 1.66); root.add(back, floor);
    const built = buildPlace(defOf(d, k), season); built.root.position.x = -SHIFT; root.add(built.root); p.built.root.add(root);
    sets[i] = { root, built, own, hop: 1, boxes: d.l.map((q) => { const size = SIZES.get(q[0]) ?? measure(q[0]); const a = q[4] * Math.PI / 180; return size.clone().applyMatrix4(new THREE.Matrix4().makeRotationY(a)).translate(new THREE.Vector3(d.x + q[1], q[2], BACK + q[3])); }) };
  };
  p.leave(() => { gone = true; for (let i = 0; i < 4; i++) clear(i); music.tune(null); w.hidePins(false); });
  p.each((dt) => { for (const s of sets) if (s && s.hop < 1) { s.hop = Math.min(1, s.hop + dt * 2.4); const e = 1 + Math.sin(s.hop * 9) * (1 - s.hop) * 0.09; s.built.root.scale.set(1, e, 1); } });
  for (let i = 0; i < 4; i++) make(i);
  /** A splash of paint, and the whole room is another color. */
  const recolor = (i: number, to: number): void => { looks[i] = to % LOOKS_EACH; const d = ROOM_SETS[i]!; const k = looks[i]!; sfx.splash(); setTimeout(() => { if (!gone) sfx.sparkle(); }, 160); make(i); sets[i]!.hop = 0; const cols = [...d.wall[1][k]!, ...d.floor[1][k]!]; for (let n = 0; n < 5; n++) fx.burst([d.x - 1.7 + n * 0.85, 0.7 + (n % 2) * 0.9, BACK + 1.9], { n: 11, cols, up: 1.6, out: 1.3, size: 0.09 }); if (view && ctl.get().set === d) view.set({ look: k }); judge(i); };

  /* ---------- Lamps, a record, lemons and other small things ---------- */
  const lamps: ({ at: THREE.Vector3; col: string; r: number } | null)[] = [null, null, null, null]; const halo: (THREE.Group | null)[] = [null, null, null, null];
  const off = (i: number): void => { const l = lamps[i]; if (l) { const n = w.extraLamps.indexOf(l); if (n >= 0) w.extraLamps.splice(n, 1); } lamps[i] = null; halo[i] = bits.drop(halo[i]); };
  ROOM_SETS.forEach((d, i) => {
    p.on(PAINT[i]!, () => { fx.jump(p.built.props.get(PAINT[i]!), 0.16); recolor(i, looks[i]! + 1); });
    p.on(LAMP[i]!, () => { sfx.tap(); if (lamps[i]) { off(i); return; } const at = new THREE.Vector3(d.x + d.lamp[0]!, d.lamp[1]!, BACK + d.lamp[2]!); lamps[i] = { at: at.clone().add(new THREE.Vector3(0, 0.1, 0.35)), col: LIT[i]!, r: 3 }; w.extraLamps.push(lamps[i]!); halo[i] = bits.make([{ s: 'halo', d: [0.75, 0.75], p: [0, 0, 0.2], c: LIT[i]!, n: 20, g: 'halo' }] as Part[], p.built.root, [at.x, at.y, at.z]); bits.pop(halo[i]!); sfx.ding(); });
    p.on(TAG[i]!, () => open(i));
  });
  p.leave(() => { for (let i = 0; i < 4; i++) off(i); });
  let song = -1; let notes = 0; p.on('record', () => { song = [1, 2, 5, -1][([1, 2, 5, -1].indexOf(song) + 1) % 4]!; sfx.drop(); music.tune(song < 0 ? null : song); if (song >= 0) { w.say(new THREE.Vector3(ROOM_SETS[1]!.x + 1.27, 1.35, BACK + 0.4), ['music'], 2); w.me.act('dance', 2.6); } });
  p.each((dt) => { if (song < 0 || (notes -= dt) > 0) return; notes = 1.1; fx.burst([ROOM_SETS[1]!.x + 1.27, 1.15, BACK + 0.45], { n: 2, up: 1.1, out: 0.3, fall: 0.2, cols: ['#e6a24a', '#c8662c'], secs: 1.4 }); });
  p.on('lemons', () => { sfx.shuffle(); fx.burst([ROOM_SETS[2]!.x - 1.68, 1.5, BACK + 0.75], { n: 9, up: 0.9, out: 0.7, fall: 5, size: 0.13, cols: ['#f2cb52', '#ffe05e'], secs: 1.3 }); bits.later(0.5, sfx.pop); });
  let spin = 0; p.each((dt) => { if (spin > 0) { const o = p.built.props.get('cloths'); spin = Math.max(0, spin - dt * 0.55); if (o) o.rotation.y += dt * 14 * spin; } }); p.on('cloths', () => { spin = 1; sfx.whoosh(); });
  let glow: THREE.Group | null = null; p.on('house', () => { const h = p.built.props.get('house'); fx.jump(h, 0.08); if (glow || !h) { glow = bits.drop(glow); sfx.tap(); return; } sfx.ding(); glow = bits.make([-0.15, 0.15].flatMap((x) => [0.06, 0.31].map((y) => ({ s: 'box', d: [0.26, 0.17, 0.01], p: [x, y, -0.13], c: '#ffe08a', r: 0, g: 'glow' }))) as Part[], h); fx.secret('showhome-house', [8.2, 1.5, 0.6]); });

  /* ---------- A piece to take home ---------- */
  let gift = true; let now = 0; let view: Ctl<SetView> | null = null; let mark: THREE.Group | null = null; let bob = 0;
  view = new Ctl<SetView>({ set: ROOM_SETS[0]!, look: 0, at: 0, gift, sent: [] });
  const point = (): void => { mark = bits.drop(mark); const b = sets[now]?.boxes[view!.get().at]; if (!b) return; const c = b.getCenter(new THREE.Vector3()); mark = bits.make([{ s: 'flat', d: [0.26, 0.24, 0.07], shape: 'heart', p: [0, 0, 0], c: '#ff5a92', n: 4, g: 'glow' }] as Part[], p.built.root, [c.x, Math.min(3, b.max.y + 0.26), Math.min(c.z + 0.1, b.max.z + 0.1)]); bits.pop(mark); };
  p.each((dt) => { bob += dt; if (mark) { mark.position.y += Math.cos(bob * 5) * dt * 0.28; mark.rotation.y = Math.sin(bob * 2.2) * 0.5; } });
  const frame = (): void => { const d = ROOM_SETS[now]!; w.focus = { at: new THREE.Vector3(d.x, 1.45, BACK + 1.3), tall: 3.7, wide: 4.3, pitch: 13, clear: 5 }; };
  const ctl: SetCtl = {
    get: view.get, sub: view.sub, pick: (at) => { sfx.pop(); view!.set({ at }); point(); }, look: (i) => { recolor(now, i); point(); },
    send: () => {
      const s = view!.get(); const q = s.set.l[s.at]!; const d = ITEMS[q[0]]!; const price = gift ? 0 : priceOf(d.cat, d.place); if (store.get().coins < price) { sfx.nope(); return false; } if (price) store.earn(-price); gift = false; sfx.coin(); setTimeout(() => { if (!gone) sfx.zip(); }, 200); view!.set({ gift, sent: [...s.sent, s.at] });
      const b = sets[now]!.boxes[s.at]!; const c = b.getCenter(new THREE.Vector3()); fx.burst([c.x, c.y + 0.2, b.max.z + 0.1], { n: 26, up: 2.4, out: 1.2 }); const box = bits.item('moving-box'); box.position.set(c.x, 0.02, BACK + 3); bits.pop(box); bits.later(2.2, () => { bits.drop(box); sfx.whoosh(); });
      void sendHome([{ item: q[0], col: colorOf(q, s.look) }]).then((h) => { if (!gone) w.say(new THREE.Vector3(c.x, 1.0, BACK + 3), [h.icon, 'heart'], 2); }); return true;
    },
    stop: () => { mark = bits.drop(mark); w.grab = null; w.focus = null; w.hidePins(false); },
  };
  function open(i: number): void {
    now = i; const main = ROOM_SETS[i]!.l.findIndex((q) => /sofa|bed$|checker-table/.test(q[0])); view!.set({ set: ROOM_SETS[i]!, look: looks[i]!, at: Math.max(0, main), gift, sent: [] }); sfx.pop(); w.me.put([ROOM_SETS[i]!.x + 1.5, BACK + 4.1], 200); frame(); point(); w.sheet('showset', ctl);
    // A piece can also be picked in the room itself: the smallest thing under the finger wins.
    w.grab = { down: () => true, drag: () => {}, up: () => {}, tap: (t) => { const ray = w.aim(t).ray; const hit = new THREE.Vector3(); const l = sets[now]!.boxes.map((b, k) => ({ k, b, d: ray.intersectBox(b, hit) ? hit.distanceTo(ray.origin) : Infinity })).filter((q) => q.d < Infinity).sort((a, b) => vol(a.b) - vol(b.b)); if (l[0]) ctl.pick(l[0].k); return true; } };
  }

  /* ---------- Guests who wish for a color ---------- */
  let buyer: Person | null = null; let pal: Person | null = null; let host: Person | null = null; let wish: { set: number; look: number } | null = null; let last = -1; let rest = 4; let nag = 0;
  const SPOT: Spot2 = [0.95, 3.55]; const SEATS: [number, number, number, number, 'sit' | 'lie'][] = [[-0.47, 0.45, 0.86, 0, 'sit'], [0.24, 0.42, 0.72, 0, 'sit'], [0.8, 0.51, 1.8, -90, 'sit'], [-0.4, 0.52, 1.27, 0, 'lie']];
  const ask = (): void => { if (buyer && wish) { nag = 7; w.say(buyer, ['t-paint', '?'], 3.2); } };
  const next = (): void => { if (!buyer) return; wish = newWish(looks, last); last = wish.set; const d = ROOM_SETS[wish.set]!; buyer.go(p.grid, [d.x + SPOT[0], BACK + SPOT[1]], () => { buyer!.faceAngle(200); ask(); }); };
  function judge(i: number): void {
    const q = buyer; if (!q || !wish || wish.set !== i || q.walking) return; const d = ROOM_SETS[i]!;
    if (looks[i] !== wish.look) { q.act('model', 1.6); w.say(q, ['t-paint', 'heart', '?'], 2.4); nag = 6; return; }
    wish = null; rest = 11; q.act('cheer', 1.5); w.say(q, ['heart', 'heart', 'heart'], 2.4); fx.burst([q.x, 1.7, q.z + 0.2], { n: 30, up: 2.6, out: 1.2 }); sfx.star(); store.earn(8, store.once('showhome:match') ? 1 : 0); bits.later(0.5, () => w.say(w.me, ['coin'], 1.8)); const [x, y, z, ry, pose] = SEATS[i]!;
    bits.later(1.6, () => { if (Math.hypot(w.me.x - d.x - x, w.me.z - BACK - z) > 0.6) { q.sit([d.x + x, y, BACK + z], ry, pose); sfx.giggle(); } });
  }
  p.each((dt) => { if (w.busy) return; if (wish) { if (buyer && !buyer.walking && (nag -= dt) <= 0) ask(); } else if (buyer && (rest -= dt) <= 0) { if (buyer.sitting) { const i = last; buyer.stand(); buyer.put([ROOM_SETS[i]!.x + SPOT[0], BACK + SPOT[1]], 0); } next(); } });
  void join({ skin: 7, hair: 8, hairCol: 1, fringe: 0, eyeCol: 2, mouth: 1 }, surprise(CLOTHES.filter((g) => !g.beach), { season, style: 'minimal' }), [7.62, -0.25], 0, (q) => { host = q; bits.later(1, () => { if (!w.busy) { q.act('wave', 1.6); w.say(q, ['s-sofa', 'heart'], 2); } }); });
  const g = someGuy(season); void join(g.look, g.outfit, [6.6, 0.9], -90, (q) => { buyer = q; });
  void join({ skin: 3, hair: 6, hairCol: 6, fringe: 1, eyeCol: 5 }, surprise(CLOTHES.filter((x) => !x.beach), { season }), [-1.9, 2.75], 0, (q) => { pal = q; q.sit([-1.75, 0.46, 2.45], -35); });
  let chat = 9; p.each((dt) => { if (w.busy || (chat -= dt) > 0) return; chat = 13 + Math.random() * 8; if (pal && Math.random() < 0.5) w.say(pal, [['s-bed', 's-wow'], ['s-sofa', 'heart']][Math.floor(Math.random() * 2)]!, 2); else if (host) w.say(host, ['t-paint', 's-tag'], 2); });
};
const vol = (b: THREE.Box3): number => { const s = b.getSize(new THREE.Vector3()); return s.x * Math.max(0.03, s.y) * Math.max(0.03, s.z) + (s.y < 0.06 ? 50 : 0); };
/** How big each item is, measured once. */
const SIZES = new Map<string, THREE.Box3>();
function measure(id: string): THREE.Box3 { const b = new THREE.Box3(); const t = buildPlace({ id: 'one', name: '', icon: '', kind: 'room', area: [0, 0, 1, 1], arrive: {}, props: [{ use: id, at: [0, 0], shadow: false, block: false }], taps: [] } as never, 'summer'); t.root.traverse((o) => { if (o instanceof THREE.Mesh && !o.userData.g) { o.geometry.computeBoundingBox(); if (o.geometry.boundingBox) b.union(o.geometry.boundingBox); } }); t.dispose(); SIZES.set(id, b); return b; }
export default code;
