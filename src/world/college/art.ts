import * as THREE from 'three';
import { sfx, tone } from '../../audio/sfx';
import { buildProp } from '../../view/build';
import { L, T } from '../rides/kit';

import type { Choice, Teach } from './class';

const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
const rgb = (h: string): THREE.Color => new THREE.Color(h);

// ---------- pottery ----------
const GLAZE = ['#fff4e2', '#e0567a', '#f0b43c', '#5f9f7a', '#3f78b8', '#7dbfa8', '#5b3aa8'];
/** A lump of clay on a turning wheel. A finger at its side pushes the wall in or lets it come out; at the rim it pulls it up. Then it is painted while it turns. */
export const clay: Teach = (c) => {
  const N = 30; const r = Array.from({ length: N }, (_, i) => 0.17 - 0.05 * (i / N) ** 3); let H = 0.2; const at = [2.7, 0.645, -2.55] as const; const raw = rgb('#c98468'); const hue = Array.from({ length: N * 2 }, () => raw.clone());
  const wheel = c.add(new THREE.Group()); wheel.position.set(...at); const { g } = c; let pot: THREE.Group | null = null; let dirty = true; let phase: 'form' | 'glaze' = 'form'; let col = 1; let ears = 0; let hum = 0; let touch: { x: number; y: number; rim: boolean } | null = null; let spin = 5; let kick = 0; let any = false;
  const make = (): void => {
    if (pot) { pot.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); pot.removeFromParent(); }
    const out: number[][] = [[0.001, 0]]; for (let i = 0; i < N; i++) out.push([r[i]!, i / (N - 1) * H]); const wall = 0.022; const inner: number[][] = []; for (let i = N - 1; i > N * 0.35; i--) inner.push([Math.max(0.012, r[i]! - wall), i / (N - 1) * H - (i === N - 1 ? 0.004 : 0)]); inner.push([0.001, H * 0.36]);
    pot = buildProp({ parts: [L([...out, ...inner], '#ffffff', 40, { f: phase === 'glaze' ? 'gloss' : 'plain' } as object)] }); wheel.add(pot);
    pot.traverse((o) => { if (!(o instanceof THREE.Mesh)) return; const p = (o.geometry as THREE.BufferGeometry).attributes; const q = p.position!; const k = p.color!; for (let i = 0; i < q.count; i++) { const x = q.getX(i); const z = q.getZ(i); const y = q.getY(i); const a = Math.atan2(x, z); const drip = phase === 'glaze' ? 0.007 * Math.sin(a * 5 + 1) + 0.006 * Math.sin(a * 9) : 0; const f = clamp((y + drip) / H, 0, 0.999) * (N * 2 - 1); const j = Math.floor(f); const u = hue[j]!; const v = hue[Math.min(N * 2 - 1, j + 1)]!; const e = f - j; k.setXYZ(i, u.r + (v.r - u.r) * e, u.g + (v.g - u.g) * e, u.b + (v.b - u.b) * e); } });
    if (ears) { const y = H * 0.6; const i = Math.round(0.6 * (N - 1)); const R = r[i]!; const h = '#' + hue[Math.round(0.6 * (N * 2 - 1))]!.getHexString(); const e = buildProp({ parts: Array.from({ length: ears }, (_, k) => { const s = k ? -1 : 1; const t = r[Math.min(N - 1, i + 6)]!; const b = r[Math.max(0, i - 8)]!; return T(0.017, [[s * (t - 0.008), y + H * 0.2, 0], [s * (Math.max(t, R) + 0.075), y + H * 0.2, 0], [s * (R + 0.085), y - H * 0.08, 0], [s * (b - 0.006), y - H * 0.27, 0]], h, 9, phase === 'glaze' ? { f: 'gloss' } : {}); }) }); pot.add(e); }
  };
  const spot = (q: Parameters<typeof c.spot>[0]): [number, number] | null => { const ray = c.w.aim(q).ray; const pl = new THREE.Plane(new THREE.Vector3(0, 0, 1), -at[2]); const v = ray.intersectPlane(pl, new THREE.Vector3()); return v ? [v.x - at[0], v.y - at[1]] : null; };
  const shape = (x: number, y: number, dy: number, dt = 0.016): void => {
    if (touch?.rim) { H = clamp(H + dy, 0.12, 0.62); dirty = true; return; }
    const k = clamp(y / H, 0, 1) * (N - 1); const want = clamp(Math.abs(x) - 0.004, 0.035, 0.31); const now = r[Math.round(k)]!; const go = clamp(want - now, -0.6 * dt, 0.6 * dt);
    for (let i = 0; i < N; i++) { const e = Math.exp(-(((i - k) / 4.2) ** 2)); r[i] = clamp(r[i]! + go * e * (i < 2 ? 0.55 : 1), i < 2 ? 0.07 : 0.035, 0.31); } H = clamp(H - go * 0.12, 0.12, 0.62); dirty = true;
  };
  const glaze = (y: number): void => { const k = clamp(y / H, 0, 1) * (N * 2 - 1); const t = rgb(GLAZE[col]!); hue.forEach((h, i) => { const e = clamp(1.6 - Math.abs(i - k) / 2.6, 0, 1); if (e > 0) h.lerp(t, e * 0.55); }); dirty = true; };
  const paints: Choice[] = GLAZE.map((h, i) => ({ label: ['Cream', 'Rose', 'Honey', 'Moss', 'Blue', 'Mint', 'Violet'][i]!, col: h }));
  const toGlaze = (): void => { if (phase === 'glaze') return; phase = 'glaze'; sfx.steam(); g.fx.burst([at[0], at[1] + H, at[2]], { n: 22, cols: ['#ffd2a0', '#fff1d0'], up: 0.6, out: 0.3, soft: true, size: 0.09 }); raw.set('#e9d3bd'); for (const h of hue) h.copy(raw); dirty = true; spin = 2.6; c.hint('co-clay', 'Paint it'); c.open([{ pic: 'co-ears', label: 'Handles', tap: () => { ears = (ears + 1) % 3; sfx.pop(); dirty = true; } }, { pic: 'co-fire', label: 'Fire it', big: true, tap: () => { sfx.star(); spin = 1.2; c.finish(['co-clay', 'heart']); } }], { l: paints, at: () => col, pick: (i) => { col = i; sfx.tap(); } }); };
  return {
    me: [[1.75, -3.45], 20], prof: [[3.75, -3.45], -20],
    start: () => { c.hint('co-clay', 'Shape the clay'); c.open([{ pic: 'co-studio', label: 'Paint it', big: true, tap: toGlaze }]); },
    view: () => ({ at: [at[0], at[1] + (c.tall ? 0.18 : 0.3), at[2]], tall: c.tall ? 1.62 : c.flat ? 1.15 : 1.3, wide: 0.9, pitch: 17 }), photo: () => ({ at: [at[0], at[1] + H / 2 + 0.03, at[2]], tall: Math.max(0.62, H * 1.7), pitch: 14 }),
    down: (q) => { const s = spot(q); if (!s) return; touch = { x: s[0], y: s[1], rim: s[1] > H - 0.05 && Math.abs(s[0]) < r[N - 1]! + 0.06 }; any = true; },
    move: (q) => { const s = spot(q); if (!s || !touch) return; const dy = s[1] - touch.y; if (phase === 'form' && touch.rim) shape(0, 0, dy); touch.x = s[0]; touch.y = s[1]; },
    up: () => { touch = null; },
    step: (dt, t) => {
      if (touch) { if (phase === 'form' && !touch.rim && touch.y > -0.08) shape(touch.x, touch.y, 0, Math.min(dt, 0.04)); if (phase === 'glaze' && touch.y > -0.05 && touch.y < H + 0.06) glaze(touch.y); if ((hum -= dt) < 0) { hum = 0.16; tone(phase === 'form' ? 120 + r[N - 1]! * 260 : 420 + touch.y * 500, 130, 0.17, 0.035, 'sine'); } }
      kick = kick * Math.exp(-dt * 3) + (touch && phase === 'form' ? dt * 0.05 : 0); wheel.rotation.y += dt * spin; wheel.position.x = at[0] + Math.sin(t * spin) * (0.0025 + kick * 0.4) * (phase === 'form' ? 1 : 0); if (dirty) { dirty = false; make(); }
      if (t > 14 && any && phase === 'form') c.hint('co-clay', 'Pull up the rim');
    },
    end: () => { if (pot) pot.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); },
  };
};

// ---------- marbling ----------
const INK = ['#23407f', '#c9403a', '#e8a92f', '#2f8f6c', '#8a55b8', '#ee86aa', '#fff6e6'];
const comb = (n: number): string => `<svg viewBox="0 0 32 32"><path d="M4 9h24" stroke="#a87f58" stroke-width="5" stroke-linecap="round"/>${Array.from({ length: n }, (_, i) => `<path d="M${n === 1 ? 16 : 7 + i * 18 / (n - 1)} 11v15" stroke="#6d4a34" stroke-width="2.600" stroke-linecap="round"/>`).join('')}</svg>`;
/** Ink floats on water. Every new drop pushes the others aside, combs pull them into waves, and a sheet of paper takes the picture off. */
export const marble: Teach = (c) => {
  const W = 640; const H = 424; const at = [0.1, 0.846, -2.6] as const; const pad = c.canvas(1.06, 0.7, W, H); pad.mesh.rotation.x = -Math.PI / 2; pad.mesh.position.set(...at); const { x } = pad;
  interface Drop { c: string; p: Float64Array; n: number } const drops: Drop[] = []; let ink = 0; let tines = 1; let dirty = true; let hold: { x: number; y: number; t: number; mode: '' | 'drop' | 'comb'; r: number } | null = null; let paper: THREE.Mesh | null = null; let k = -1; let noise = 0;
  const push = (cx: number, cy: number, r2: number, skip?: Drop): void => { for (const d of drops) if (d !== skip) for (let i = 0; i < d.n; i++) { const a = d.p[i * 2]! - cx; const b = d.p[i * 2 + 1]! - cy; const l = a * a + b * b || 1; const m = Math.sqrt(1 + r2 / l); d.p[i * 2] = cx + a * m; d.p[i * 2 + 1] = cy + b * m; } };
  const ring = (cx: number, cy: number, r: number, col: string): Drop => { const n = 72; const p = new Float64Array(1600); for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI; p[i * 2] = cx + Math.cos(a) * r; p[i * 2 + 1] = cy + Math.sin(a) * r; } const d = { c: col, p, n }; drops.push(d); if (drops.length > 60) drops.shift(); return d; };
  const drip = (cx: number, cy: number, r: number, col: string): void => { push(cx, cy, r * r); ring(cx, cy, r, col); dirty = true; };
  /** Two points that were pulled far apart get another one between them. */
  const finer = (d: Drop): void => { if (d.n > 560) return; const q: number[] = []; for (let i = 0; i < d.n; i++) { const j = (i + 1) % d.n; const [a, b, e, f] = [d.p[i * 2]!, d.p[i * 2 + 1]!, d.p[j * 2]!, d.p[j * 2 + 1]!]; q.push(a, b); if (Math.abs(a - e) + Math.abs(b - f) > 13 && q.length < 1500) q.push((a + e) / 2, (b + f) / 2); } if (q.length / 2 !== d.n && q.length <= 1600) { d.p.set(q); d.n = q.length / 2; } };
  const drag = (ax: number, ay: number, bx: number, by: number): void => {
    const l = Math.hypot(bx - ax, by - ay); if (l < 1) return; const steps = Math.min(8, Math.ceil(l / 9)); const nx = -(by - ay) / l; const ny = (bx - ax) / l; const s2 = tines === 1 ? 900 : 260;
    for (let s = 0; s < steps; s++) { const px = ax + (bx - ax) * s / steps; const py = ay + (by - ay) * s / steps; const dx = (bx - ax) / steps * 0.9; const dy = (by - ay) / steps * 0.9; for (let q = 0; q < tines; q++) { const o = (q - (tines - 1) / 2) * 62; const cx = px + nx * o; const cy = py + ny * o; for (const d of drops) for (let i = 0; i < d.n; i++) { const a = d.p[i * 2]! - cx; const b = d.p[i * 2 + 1]! - cy; const e = a * a + b * b; if (e < s2 * 6) { const f = Math.exp(-e / s2); d.p[i * 2]! += dx * f; d.p[i * 2 + 1]! += dy * f; } } } }
    for (const d of drops) finer(d); dirty = true;
  };
  const draw = (): void => { const w = x.createLinearGradient(0, 0, W, H); w.addColorStop(0, '#dcebe6'); w.addColorStop(1, '#c5dfe2'); x.fillStyle = w; x.fillRect(0, 0, W, H); for (const d of drops) { x.fillStyle = d.c; x.beginPath(); x.moveTo((d.p[0]! + d.p[2]!) / 2, (d.p[1]! + d.p[3]!) / 2); for (let i = 1; i <= d.n; i++) { const a = i % d.n; const b = (i + 1) % d.n; x.quadraticCurveTo(d.p[a * 2]!, d.p[a * 2 + 1]!, (d.p[a * 2]! + d.p[b * 2]!) / 2, (d.p[a * 2 + 1]! + d.p[b * 2 + 1]!) / 2); } x.fill(); } pad.show(); };
  const pos = (q: Parameters<typeof c.spot>[0]): [number, number] | null => { const s = c.spot(q, pad.mesh); return s && Math.abs(s[0]) < 0.6 && Math.abs(s[1]) < 0.42 ? [clamp((s[0] / 1.06 + 0.5) * W, 0, W), clamp((0.5 - s[1] / 0.7) * H, 0, H)] : null; };
  const print = (): void => { if (k >= 0) return; k = 0; c.hud.hide(); hold = null; const back = c.keep(new THREE.MeshBasicMaterial({ color: '#fffaf0' })); paper = c.add(new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.7), back)); paper.rotation.x = -Math.PI / 2; paper.position.set(at[0], at[1] + 0.7, at[2]); sfx.whoosh(); };
  return {
    me: [[-0.6, -3.45], 10], prof: [[0.85, -3.45], -12],
    start: () => { draw(); drip(W * 0.38, H * 0.5, 62, INK[0]!); drip(W * 0.38, H * 0.5, 38, INK[6]!); c.hint('co-marble', 'Tap to drip ink'); c.open([{ pic: 'co-water', label: 'New water', tap: () => { sfx.splash(); drops.length = 0; dirty = true; } }, { pic: 'co-print', label: 'Print it', big: true, tap: print }], { l: INK.map((h, i) => ({ label: ['Navy', 'Red', 'Gold', 'Green', 'Plum', 'Pink', 'Milk'][i]!, col: h })), at: () => ink, pick: (i) => { ink = i; sfx.tap(); } }, { l: [1, 3, 6].map((n) => ({ label: n === 1 ? 'Stick' : n === 3 ? 'Wide comb' : 'Fine comb', svg: comb(n) })), at: () => [1, 3, 6].indexOf(tines), pick: (i) => { tines = [1, 3, 6][i]!; sfx.tap(); c.hint('co-marble', 'Pull it through'); } }); },
    view: () => (k > 0.9 ? { at: [at[0], 1.32, at[2] + 0.1], tall: c.tall ? 2.3 : 1.5, wide: 1.3, pitch: 12 } : { at: [at[0], at[1], at[2] + (c.tall ? 0.2 : 0.06)], tall: c.tall ? 1.9 : c.flat ? 0.98 : 1.12, wide: 1.18, pitch: 62 }), photo: () => ({ at: [at[0], 1.36, at[2] + 0.1], tall: 1.4, pitch: 8 }),
    down: (q) => { const s = k < 0 && pos(q); if (s) hold = { x: s[0], y: s[1], t: 0, mode: '', r: 0 }; },
    move: (q) => { const s = pos(q); if (!s || !hold || hold.mode === 'drop') return; if (!hold.mode && Math.hypot(s[0] - hold.x, s[1] - hold.y) < 8) return; hold.mode = 'comb'; drag(hold.x, hold.y, s[0], s[1]); hold.x = s[0]; hold.y = s[1]; if (performance.now() - noise > 170) { noise = performance.now(); tone(520, 380, 0.16, 0.018, 'sine'); } },
    up: () => { if (hold && !hold.mode) { drip(hold.x, hold.y, 40, INK[ink]!); sfx.drop(); } hold = null; },
    step: (dt) => {
      if (hold && hold.mode !== 'comb') { hold.t += dt; if (hold.t > 0.22) { if (hold.mode === '') { hold.mode = 'drop'; hold.r = 24; drip(hold.x, hold.y, hold.r, INK[ink]!); sfx.drop(); } else if (hold.r < 130) { const n = hold.r + dt * 70; const d = drops[drops.length - 1]!; push(hold.x, hold.y, n * n - hold.r * hold.r, d); for (let i = 0; i < d.n; i++) { d.p[i * 2] = hold.x + (d.p[i * 2]! - hold.x) * n / hold.r; d.p[i * 2 + 1] = hold.y + (d.p[i * 2 + 1]! - hold.y) * n / hold.r; } hold.r = n; dirty = true; } } }
      if (dirty) { dirty = false; draw(); }
      if (k >= 0 && paper) {
        const was = k; k += dt; if (k < 0.7) paper.position.y = at[1] + 0.004 + 0.7 * (1 - k / 0.7) ** 2; else if (was < 0.7) { sfx.splash(); } else if (k > 1.1 && was <= 1.1) { const m = pad.mesh.material.map!; const t = m.clone(); t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; t.needsUpdate = true; c.keep(t); paper.material = c.keep(new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, toneMapped: false })); sfx.whoosh(); }
        if (k > 1.1) { const e = clamp((k - 1.1) / 1, 0, 1); const s = e * e * (3 - 2 * e); paper.position.set(at[0], at[1] + 0.004 + s * 0.52, at[2] + s * 0.12); paper.rotation.x = -Math.PI / 2 + s * 1.5; }
        if (was < 2.7 && k >= 2.7) c.finish(['co-marble', 'heart']);
      }
    },
  };
};
