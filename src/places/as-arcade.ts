import * as THREE from 'three';
import { music } from '../audio/music';
import { sfx, tone } from '../audio/sfx';
import { store } from '../store';
import { cutout } from '../view/cutout';
import type { Pose } from '../view/doll';
import { bayFolk } from '../world/asia/folk';
import { toy, TOYS } from '../world/asia/neon/toys';
import { Kit, upright, v3 } from '../world/campus/kit';
import type { Person } from '../world/person';
import { B, C, O, S, T, type Knob } from '../world/rides/kit';
import type { PlaceCode } from '../world/world';

/** What the sticker sheet needs: pictures of her and the friends who are with her, cut out, always with new poses. */
export interface StickerGame { shots(): HTMLCanvasElement[]; done(): void }

/** The claw arcade. Nothing costs anything, and every game ends well. */
const code: PlaceCode = (w, p) => {
  const k = new Kit(w, p); const { g } = k; let booth = false; const { season } = store.get(); /** A little further back when friends came along. */ const two = <X,>(alone: X, along: X): X => (w.life.meeting.mates.length ? along : alone);
  const fan = bayFolk(season, { spot: 'night', guy: true }); g.join(fan.look, fan.outfit, [2.1, 0.7], -120, (q) => { let t = 4; p.each((dt) => { q.doll.group.visible = !k.act && !booth; if (k.act || (t -= dt) > 0) return; t = 6 + Math.random() * 7; q.act(Math.random() < 0.5 ? 'phone' : 'laugh', 3); }); });

  // The floor goes on in front, for a tall picture.
  g.make([B(7.4, 0.02, 3.4, 0, -0.022, 4.5, '#4a4190')]);

  // ---------- the claw machine ----------
  const pit = new THREE.Group(); pit.position.set(-0.55, 0.97, -2.3); g.add(pit); const W = 0.68; const D = 0.3; const HOLE: [number, number] = [-0.55, 0.22]; const HIGH = 0.98;
  g.make([B(0.42, 0.012, 0.36, HOLE[0], 0.002, HOLE[1], '#2e2a55'), B(0.46, 0.05, 0.025, HOLE[0], 0, HOLE[1] - 0.19, '#6fe6ff', { g: 'glow' }), B(0.025, 0.05, 0.38, HOLE[0] + 0.22, 0, HOLE[1], '#6fe6ff', { g: 'glow' })], pit);
  const claw = g.make([C(0.07, 0.07, 0, 0.1, 0, '#ffe07a', 14), S(0.066, 0.05, 0.066, 0, 0.14, 0, '#fff3fa', 11)], pit); const cord = g.make([C(0.01, 1, 0, 0, 0, '#d9d4ea', 6)], pit); const fingers = [0, 1, 2].map((i) => { const f = new THREE.Group(); f.rotation.y = i * 2.0944; claw.add(f); g.make([T(0.012, [[0, 0.12, 0.05], [0, 0.09, 0.14], [0, -0.01, 0.165], [0, -0.08, 0.1]], '#f3eefa', 5), S(0.017, 0.017, 0.017, 0, -0.1, 0.098, '#ff5fa8', 7)], f); return f; });
  const mark = g.make([O(0.11, 0.008, 0, 0.012, 0, '#ffffff', 22, { e: [90, 0, 0], g: 'glow' })], pit); mark.visible = false;
  interface Soft { o: THREE.Object3D; i: number; x: number; z: number; y: number; v: number; ry: number }
  const SPOTS: [number, number][] = [[-0.6, -0.24], [-0.32, -0.26], [-0.03, -0.24], [0.27, -0.26], [0.57, -0.22], [-0.14, 0.02], [0.16, 0.0], [0.45, 0.04], [0.02, 0.26], [0.32, 0.27], [0.62, 0.25]]; const softs: Soft[] = [];
  const stock = (): void => { SPOTS.forEach(([x, z], n) => { if (softs.some((s) => Math.hypot(s.x - x, s.z - z) < 0.16)) return; const i = (n * 5 + Math.floor(Math.random() * 6)) % 6; const o = g.make(toy(i), pit); o.scale.setScalar(0.92); softs.push({ o, i, x, z, y: 0, v: 0, ry: (Math.random() - 0.5) * 1.1 }); }); }; stock();
  type Phase = 'aim' | 'down' | 'shut' | 'up' | 'carry' | 'open' | 'won'; let ph: Phase = 'aim'; let cx = 0; let cz = 0.05; let cy = HIGH; let tx = 0; let tz = 0.05; let open = 1; let wait = 0; let got: Soft | null = null; let slips = 0; let slip: number | null = null; let hum = 0; let play = false; let dir = 0; let sway = 0;
  const box = g.make([C(0.05, 0.05, 0, 0, 0, '#ffe07a', 8)], pit); box.position.y = 1.28;
  const had = (): number[] => TOYS.map((_, i) => (store.did(`arcade:toy:${i}`) ? 1 : 0));
  p.each((dt, t) => {
    const near = (a: number, b: number, v: number): number => (Math.abs(b - a) < v * dt ? b : a + Math.sign(b - a) * v * dt); const ground = got ? 0.17 : 0.2;
    if (ph === 'aim') { if (play) { tx = Math.max(-W, Math.min(W, tx + dir * dt * 0.75)); if (Math.hypot(tx - cx, tz - cz) > 0.02 && (hum -= dt) < 0) { hum = 0.12; tone(200, 215, 0.08, 0.02, 'triangle'); } } else { tx = Math.sin(t * 0.45) * 0.5; tz = Math.cos(t * 0.33) * 0.2; } cx = near(cx, tx, 0.85); cz = near(cz, tz, 0.85); }
    else if (ph === 'down') { cx = near(cx, tx, 0.7); cz = near(cz, tz, 0.7); cy = near(cy, ground, 0.85); if (cy === ground && cx === tx && cz === tz) { ph = 'shut'; wait = 0.45; sfx.drop(); } } else if (ph === 'shut') { open = near(open, 0.15, 2.6); if ((wait -= dt) < 0) { ph = 'up'; sfx.pick(); if (got) { sway = 1; tone(520, 780, 0.25, 0.05, 'triangle'); } } }
    else if (ph === 'up') { cy = near(cy, HIGH, 0.6); if (cy === HIGH) { ph = 'carry'; } } else if (ph === 'carry') { cx = near(cx, HOLE[0], 0.62); cz = near(cz, HOLE[1], 0.45); if (slip !== null && got && cx < slip) { const s = got; got = null; slip = null; open = 0.6; s.x = cx; s.z = cz; s.y = cy - 0.2; s.v = 0; tone(620, 240, 0.4, 0.06, 'sine'); w.say(w.me, ['s-wow'], 1.3); w.me.act('laugh', 1.4); ph = 'open'; wait = 0.7; slips++; } else if (cx === HOLE[0] && cz === HOLE[1]) { ph = 'open'; wait = 0.75; if (got) { got.x = cx; got.z = cz; got.y = cy - 0.2; got.v = 0; } } }
    else if (ph === 'open') { open = near(open, 1, 3); if (got && open > 0.6) { const s = got; got = null; softs.splice(softs.indexOf(s), 1); let v = 0; let y = cy - 0.2; const o = s.o; falls.push((d) => { v += d * 5; y -= v * d; o.position.y = y; if (y > -0.35) return true; g.drop(o); win(s.i); return false; }); } if ((wait -= dt) < 0 && !falls.length) { ph = 'aim'; tx = cx; tz = 0.05; if (play) k.knobs(row()); } }
    for (const f of [...falls]) if (!f(dt)) falls.splice(falls.indexOf(f), 1);
    // A toy that was dropped lands, and finds the nearest free place.
    for (const s of softs) { if (s === got) { s.x = cx; s.z = cz; s.y = cy - 0.2; } else if (s.y > 0) { s.v += dt * 5; s.y -= s.v * dt; if (s.y <= 0) { s.y = 0; if (s.v > 0.9) { s.v = -s.v * 0.35; s.y = 0.001; sfx.pop(); } } } if (s.y <= 0 && s !== got) { for (const o of softs) if (o !== s) { const dx = s.x - o.x; const dz = s.z - o.z; const d = Math.hypot(dx, dz) || 0.01; if (d < 0.23) { s.x += dx / d * dt * 0.5; s.z += dz / d * dt * 0.5; } } s.x = Math.max(-0.7, Math.min(0.7, s.x)); s.z = Math.max(-0.33, Math.min(0.33, s.z)); if (s.x < HOLE[0] + 0.32 && s.z > HOLE[1] - 0.3) { s.x += dt * 0.5; s.z -= dt * 0.35; } } s.o.position.set(s.x, s.y, s.z); s.o.rotation.set(0, s.ry, s === got ? Math.sin(t * 6) * 0.12 * sway : 0); }
    sway = Math.max(0, sway - dt * 0.25); claw.position.set(cx, cy, cz); box.position.set(cx, 1.26, cz); cord.position.set(cx, cy + 0.2, cz); cord.scale.y = Math.max(0.02, 1.28 - cy - 0.2); claw.rotation.z = ph === 'carry' ? Math.sin(t * 6) * 0.04 : 0; for (const f of fingers) f.rotation.x = (open - 0.35) * -0.55; mark.visible = play && ph === 'aim'; mark.position.set(cx, 0, cz);
  });
  const falls: ((dt: number) => boolean)[] = [];
  const win = (i: number): void => {
    slips = 0; store.once(`arcade:toy:${i}`); if (!play) return; g.fx.hold({ parts: toy(i), sc: 1.25 }, 60); w.me.act('hold', 40); sfx.applause(); [523, 659, 784, 1047].forEach((f, j) => tone(f, f, 0.4, 0.05, 'triangle', j * 0.11)); w.say(w.me, ['heart', 'an-plush', 'heart'], 2.4); g.fx.burst([-0.55, 1.6, -1.6], { n: 36, up: 2.2, out: 1.6 }); for (const q of k.guests) q.act('cheer', 2.2); k.hud.count(had(), 'an-plush'); if (store.once('arcade:claw')) store.earn(10, 1); if (softs.length < 7) stock();
  };
  const grab = (): void => { if (ph !== 'aim') return; dir = 0; let best: Soft | null = null; let far = 9; for (const s of softs) { const d = Math.abs(s.x - cx) + Math.abs(s.z - cz) * 0.5; if (d < far) { far = d; best = s; } } if (!best) return; got = best; tx = best.x; tz = best.z; ph = 'down'; g.fx.drop(); sfx.whoosh(); slip = slips < 2 && Math.random() < 0.34 && best.x > HOLE[0] + 0.35 ? (best.x + HOLE[0]) / 2 : null; k.knobs([]); w.me.act('work', 1.2); };
  const row = (): Knob[] => [{ pic: 'an-left', label: 'Left', hold: (on) => { dir = on ? -1 : 0; } }, { pic: 'as-claw', label: 'Grab', big: true, tap: grab }, { pic: 'an-right', label: 'Right', hold: (on) => { dir = on ? 1 : 0; } }];
  p.on('claw', () => {
    const to = (q: Parameters<typeof w.floor>[0]): void => { if (ph !== 'aim') return; const f = w.floor(q, 1.1); if (f) { tx = Math.max(-W, Math.min(W, f.x + 0.55)); tz = Math.max(-D, Math.min(D, f.z + 2.3)); } };
    if (!k.open({ view: { at: v3(two(-0.3, -0.2), upright() ? 1.38 : 1.5, -1.8), tall: 3.0, wide: two(2.45, 3.2), pitch: 7, ease: 3.2 }, knobs: ph === 'aim' ? row() : [], pals: [[-1.5, -1.3, 25], [1.08, -1.0, -30]], down: to, drag: to, end: () => { play = false; dir = 0; if (w.me.doll.pose === 'hold') w.me.act('hold', 0.5); w.me.put([-0.55, -1.15], 0); } })) return;
    play = true; if (softs.length < 7) stock(); if (ph === 'aim') { tx = cx; tz = 0.05; } w.me.put([0.55, -1.28], -25); k.hud.count(had(), 'an-plush'); sfx.star();
  });

  // ---------- the big drum ----------
  const drum = g.make([{ s: 'lathe', d: [26], pts: [[0.3, -0.52], [0.37, -0.42], [0.41, -0.26], [0.37, -0.1], [0.32, 0]], c: '#d9404f' }, C(0.325, 0.02, 0, -0.008, 0, '#fff4df', 26), C(0.2, 0.004, 0, 0.012, 0, '#ffe7c2', 24), O(0.325, 0.016, 0, 0.0, 0, '#f0bc55', 26, { e: [90, 0, 0] }), ...Array.from({ length: 16 }, (_, i) => S(0.015, 0.015, 0.015, Math.sin(i * 0.3927) * 0.345, -0.06, Math.cos(i * 0.3927) * 0.345, '#f0bc55', 5))]); const DP = v3(1.35, 0.86, -1.72); drum.position.copy(DP); drum.rotation.x = 0.42;
  const stick = (): THREE.Group => g.make([C(0.013, 0.36, 0, -0.08, 0, '#e8c08a', 7), S(0.018, 0.018, 0.018, 0, 0.27, 0, '#fff1dc', 7)]); const sticks = [stick(), stick()]; for (const s of sticks) s.visible = false; const ripple = g.make([O(0.2, 0.012, 0, 0, 0, '#ffe07a', 26, { e: [90, 0, 0], g: 'glow' })]); ripple.visible = false;
  const lights = g.make([0, 1, 2, 3, 4, 5, 6, 7].map((i) => S(0.045, 0.045, 0.02, 1.35 + Math.sin(i * 0.7854) * 0.52, 1.72 + Math.cos(i * 0.7854) * 0.52 - 0.045, -2.56, '#fff6c8', 8, { g: 'glow' }))); lights.visible = false;
  p.on('drum', () => {
    const hit = [0, 0]; const l = v3(0, 0, 0); const r = v3(0, 0, 0); let beat = 0; let was = -1; let n = 0; let want = 0; let party = 0; let ring = 0; const BPS = 2.1; const HZ = [147, 165, 196, 220, 247, 294, 330, 392]; let calm = 0;
    // Any beat fits: the tune follows her hands, and the glow only shows what sounds good next.
    const strike = (what: 0 | 1 | 2): void => {
      if (calm > 0) return; calm = 0.09; n++; if (what !== 1) hit[0] = 1; if (what !== 0) hit[1] = 1; tone(what === 1 ? 210 : 130, what === 1 ? 90 : 52, 0.32, what === 2 ? 0.2 : 0.15, 'sine'); tone(what === 1 ? 900 : 320, 180, 0.05, 0.05, 'triangle'); const f = HZ[(n * 3 + what) % 8]! * 2; tone(f, f, 0.35, 0.045, 'triangle'); if (what === 2) tone(f * 1.5, f * 1.5, 0.35, 0.035, 'triangle');
      ring = 1; g.fx.burst([DP.x + (what === 0 ? -0.15 : what === 1 ? 0.15 : 0), DP.y + 0.12, DP.z + 0.1], { n: 5 + what * 2, up: 1.3, out: 1.2, size: 0.07, secs: 0.7, cols: what === 0 ? ['#ff5fa8', '#ffc2dc'] : what === 1 ? ['#6fe6ff', '#d9f7ff'] : ['#ffe07a', '#fff6d8'] }); want = (n * 7) % 5 < 2 ? 0 : (n * 7) % 5 < 4 ? 1 : 2; const s = Math.min(8, Math.floor((party > 0 ? 24 : n % 24 || 24) / 3)); k.hud.count(Array.from({ length: 8 }, (_, i) => (i < s ? 1 : 0)), 'star');
      if (n % 24 === 0) { party = 4.5; sfx.applause(); lights.visible = true; for (let i = 0; i < 4; i++) g.later(i * 0.5, () => g.fx.burst([0.7 + i * 0.45, 2.1, -1.7], { n: 26, up: 2.2, out: 1.5 })); for (const q of k.guests) q.act('cheer', 3); w.say(w.me, ['star', 'an-drum', 'star'], 2.4); if (store.once('arcade:drum')) store.earn(8, 1); }
    };
    if (!k.open({
      view: { at: v3(1.35, 1.12, -1.9), tall: two(2.35, 2.6), wide: two(1.75, 2.7), pitch: 14, ease: 3.2 }, pals: [[0.4, -1.35, 25], [2.3, -1.35, -25]], knobs: [{ pic: 'an-dl', label: 'Boom', tap: () => strike(0), lit: () => want === 0 }, { pic: 'an-both', label: 'Both', big: true, tap: () => strike(2), lit: () => want === 2 }, { pic: 'an-dr', label: 'Tock', tap: () => strike(1), lit: () => want === 1 }],
      flick: (x, y, _s, q) => { if (Math.hypot(x, y) < 0.05) strike(q.x < w.stage.canvas.clientWidth / 2 ? 0 : 1); },
      step: (dt) => {
        calm -= dt; beat += dt * BPS; const b = Math.floor(beat); if (b !== was) { was = b; music.duck(1.2); const root = [98, 87, 110, 98][Math.floor(b / 4) % 4]!; tone(root, root, 0.2, 0.04, 'triangle'); tone(5000, 4000, 0.03, 0.01, 'square', 0.24); if (b % 2) for (const q of k.guests) if (!q.walking) q.doll.pose = 'dance'; }
        for (const i of [0, 1]) hit[i] = Math.max(0, hit[i]! - dt * 4.5); drum.position.y = DP.y - Math.max(hit[0]!, hit[1]!) * 0.018; ring = Math.max(0, ring - dt * 2.4); ripple.visible = ring > 0; ripple.position.set(DP.x, DP.y + 0.03, DP.z + 0.01); ripple.rotation.x = 0.42; ripple.scale.setScalar(0.4 + (1 - ring) * 1.1);
        if (party > 0) { party -= dt; if (party <= 0) lights.visible = false; } w.me.doll.wrists(l, r); [l, r].forEach((q, i) => { const s = sticks[i]!; s.visible = true; s.position.copy(q); s.rotation.set(1.05 + hit[i]! * 0.75, 0, (i ? 0.35 : -0.35), 'YXZ'); });
      },
      end: () => { w.me.doll.tune = null; for (const s of sticks) s.visible = false; ripple.visible = lights.visible = false; for (const q of k.guests) q.doll.pose = 'idle'; w.me.put([1.35, -0.95], 0); },
    })) return;
    g.fx.drop(); w.me.put([DP.x, -2.24], 0); k.hud.count([0, 0, 0, 0, 0, 0, 0, 0], 'star');
    w.me.doll.tune = (f, t) => { f.r.spine = [0.1, 0, Math.sin(t * 3.3) * 0.04]; f.r.head = [0.12, Math.sin(t * 1.6) * 0.08, Math.sin(t * 3.3) * 0.05]; f.hip[1] = -0.012 - Math.abs(Math.sin(beat * Math.PI)) * 0.012; f.arm.forEach((a, i) => { const h = hit[i]!; const up = party > 0 ? 0.2 : 0; a.h = [0.17, 0.93 + up - h * 0.17, 0.17 + h * 0.06]; a.e = [1, -0.5, -0.3]; a.f = [-0.3, 0.3 - h, 1]; a.n = [-0.7, -0.7, 0]; a.lift = 0; }); };
  });

  // ---------- sticker photos ----------
  const POSES: [Pose, number, number][][] = [[['model', 12, 1.2], ['pinch', -14, 1], ['cheer', 8, 0.9]], [['pinch', 10, 1.1], ['cheer', -10, 0.8], ['wave', 12, 0.9]], [['cheer', -8, 0.9], ['wave', 14, 1], ['model', -12, 1.2]], [['wave', 12, 0.9], ['laugh', -12, 0.8], ['pinch', 10, 1]]];
  let round = 0; p.on('photo', () => {
    if (booth || w.busy) return; booth = true; w.busy = true; w.hidePins(true); w.focus = { at: v3(2.75, 1.15, -1.7), tall: 2.6, wide: 1.9, pitch: 6 }; w.me.put([2.78, -1.45], 0); w.me.act('pinch', 60); sfx.sparkle();
    const game: StickerGame = {
      shots: () => { const l: Person[] = [w.me, ...w.life.meeting.mates.map((m) => m.n.p)]; const P = POSES[round++ % POSES.length]!; sfx.camera(); return l.map((q, i) => { const [pose, turn, at] = P[i % 3]!; const o = q.doll.group; const seen = o.visible; o.visible = true; let c: HTMLCanvasElement; let mid = 1.22; /* Tall people: a little higher, until all of the hair is in the picture. */ do { c = cutout(w.stage, q.doll, { pose, turn, at, w: 420, h: 480, tall: 1.24, mid }); mid += 0.13; } while (mid < 1.7 && c.getContext('2d')!.getImageData(0, 0, 420, 3).data.some((v, j) => j % 4 === 3 && v > 60)); o.visible = seen; return c; }); },
      done: () => { if (!booth) return; booth = false; w.busy = false; w.hidePins(false); w.focus = null; w.me.act('cheer', 1.2); },
    };
    g.later(0.5, () => w.sheet('as-sticker', game));
  });
};
export default code;
