import * as THREE from 'three';
import { sfx } from '../../../audio/sfx';
import type { Part } from '../../../game/types';
import type { Kit } from '../../campus/kit';
import { B, C, S } from '../../rides/kit';
import { basket, lid } from './foods';
import { both, fly, reward, TOP, treat, upright, v3, type Steam } from './kit';
import { CZ, front, post } from './pull';

const FILL = [['i-shrimp', 'Shrimp', '#ff9a7a'], ['i-cabbage', 'Cabbage', '#a6d47a'], ['i-mushroom', 'Mushroom', '#b98a68']] as const; const N = 4; const PLEATS = 6; const DOUGH = '#fff0d6'; const R = 0.15;
/** The round sheet folded in half over its filling. It lies with the open edge towards her. */
const shell = (): THREE.BufferGeometry => {
  const U = 22; const V = 7; const pos: number[] = []; const ix: number[] = []; for (const s of [1, -1]) { const o = pos.length / 3; for (let i = 0; i <= U; i++) for (let j = 0; j <= V; j++) { const a = i / U * Math.PI; const r = j / V; const fat = Math.sin(a) ** 0.7 * (1 - r ** 2.2) * 0.075; pos.push(Math.cos(a) * r * R, 0.012 + (s > 0 ? fat + 0.02 * Math.sin(a) : 0) + r * 0.012, -Math.sin(a) * r * R * 0.86 + 0.05); if (i < U && j < V) { const q = o + i * (V + 1) + j; const l = [q, q + V + 1, q + 1, q + 1, q + V + 1, q + V + 2]; ix.push(...(s > 0 ? l : l.reverse())); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); const N3 = g.getAttribute('normal'); const c = new THREE.Color(); const col: number[] = []; for (let i = 0; i < N3.count; i++) { c.set('#dcb27e').lerp(new THREE.Color('#fff4de'), Math.min(1, Math.max(0, 0.15 + Math.abs(N3.getY(i)) * 0.75 + N3.getZ(i) * 0.12))); col.push(c.r, c.g, c.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
};
const at = (i: number): THREE.Vector3 => { const a = (i + 0.5) / PLEATS * Math.PI; return v3(-Math.cos(a) * R * 0.97, 0.034, -Math.sin(a) * R * 0.84 + 0.05); };
/** Dumplings: a spoon of filling, then along the edge with a finger, fold by fold. Four go in the basket, under the lid, into the steam. */
export function fold(k: Kit, x: number, steam: Steam): () => void {
  const { g, w } = k; const Z = CZ + 0.04;
  const run = (): void => {
    if (k.act) return; let made = 0; let pleat = 0; let go = 0; let phase: 'fill' | 'fold' | 'move' | 'lid' | 'steam' | 'open' | 'done' = 'fill'; let wait = 0; let hold = false; const bin: THREE.Object3D[] = []; const own = <T extends THREE.Object3D>(o: T): T => { bin.push(o); return o; }; const geo = shell(); const dough = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }); g.keep(geo); g.keep(dough);
    own(g.make([B(0.52, 0.018, 0.42, 0, 0, 0, '#c98d5a'), B(0.5, 0.004, 0.4, 0, 0.018, 0, '#e0ab74')])).position.set(x - 0.14, TOP, Z); const box = own(g.make(basket(false))); box.scale.setScalar(1.15); box.position.set(x + 0.36, TOP, Z - 0.02); const cover = own(g.make(lid())); cover.scale.setScalar(1.15); cover.position.set(x + 0.7, TOP, Z - 0.08); const X = x - 0.14; const Y = TOP + 0.023;
    let cur: { root: THREE.Group; flat: THREE.Group; fill: THREE.Group | null; shut: THREE.Mesh; pins: THREE.Group[]; dots: THREE.Group[] } | null = null;
    const fresh = (): void => {
      if (!k.act) return; const root = own(new THREE.Group()); g.add(root); root.position.set(X, Y, Z); const flat = g.make([{ s: 'cyl', d: [R, 0.012], c: DOUGH, n: 24 }, S(0.03, 0.002, 0.02, -0.06, 0.0125, 0.05, '#ffffff', 7)], root); const shut = g.add(new THREE.Mesh(geo, dough), root); shut.visible = false; cur = { root, flat, fill: null, shut, pins: [], dots: [] }; pleat = 0; go = 0; phase = 'fill'; sfx.drop(); g.fx.jump(flat, 0.07);
      k.knobs(FILL.map((f) => ({ pic: f[0], label: f[1], tap: () => { if (phase !== 'fill' || !cur) return; phase = 'fold'; w.me.act('work', 0.7); const c = f[2]; const o = g.make([S(0.055, 0.036, 0.05, 0, 0, 0, c, 11), ...[0, 1, 2, 3, 4].map((i): Part => S(0.013, 0.012, 0.013, Math.sin(i * 1.3) * 0.036, 0.034 + (i % 2) * 0.014, Math.cos(i * 1.3) * 0.032, i % 2 ? '#7fbf5a' : '#fff3dc', 6))], cur.root); cur.fill = o; o.position.set(0.12, 0.42, 0.1); fly(k, o, v3(0, 0.012, 0.005), 0.4, 0.1, () => { sfx.pop(); g.later(0.3, half); }); } })));
    };
    const half = (): void => { if (!cur || phase !== 'fold') return; cur.flat.visible = false; if (cur.fill) cur.fill.visible = false; cur.shut.visible = true; g.fx.jump(cur.shut, 0.05); sfx.whoosh(); cur.dots = Array.from({ length: PLEATS }, (_, i) => { const o = g.make([S(0.014, 0.014, 0.014, 0, 0, 0, '#ff6fae', 9)], cur!.root); o.position.copy(at(i)); return o; }); k.knobs([{ pic: 'ab-dumpling', label: 'Pinch', big: true, hold: (on) => { hold = on; if (on) go += 0.6; } }]); };
    const pinch = (): void => { if (!cur) return; const i = pleat++; const q = at(i); const a = (i + 0.5) / PLEATS * Math.PI; if (cur.dots[i]) cur.dots[i]!.visible = false; const o = g.make([S(0.02, 0.017, 0.034, 0, -0.014, 0, '#fbe3bf', 8), S(0.007, 0.02, 0.03, 0.016, -0.012, 0, '#e8c592', 6)], cur.root); o.position.copy(q); o.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)); cur.pins.push(o); g.fx.jump(o, 0.05); sfx.pop(); if (pleat >= PLEATS) { phase = 'move'; hold = false; g.later(0.35, away); } };
    const away = (): void => { if (!cur || !k.act) return; const o = cur.root; const i = made++; const s = 0.62; k.knobs([]); sfx.pick(); const y0 = TOP + 0.082; const a = i / N * Math.PI * 2 + 0.78; const goal = v3(x + 0.36 + Math.sin(a) * 0.085, y0, Z - 0.02 + Math.cos(a) * 0.075); const t0 = o.scale.x; let u = 0; g.later(0, () => { const grow = (): void => { u += 0.06; o.scale.setScalar(Math.max(s, t0 - u * 0.5)); if (o.scale.x > s && k.act) requestAnimationFrame(grow); }; grow(); }); fly(k, o, goal, 0.5, 0.25, () => { sfx.snap(); g.fx.jump(box, 0.05); k.hud.count(Array.from({ length: N }, (_, j) => (j < made ? 1 : 0)), 'ab-dumpling'); if (made < N) g.later(0.15, fresh); else ready(); }); };
    const ready = (): void => { if (!k.act) return; phase = 'lid'; w.me.act('cheer', 1); k.look({ at: v3(x + 0.25, 1.12, CZ), tall: 1.7, wide: 1.25, pitch: 14 }); k.knobs([{ pic: 'ab-lid', label: 'Steam', big: true, tap: () => { if (phase !== 'lid') return; phase = 'steam'; wait = 0; k.knobs([]); fly(k, cover, v3(x + 0.36, TOP + 0.085, Z - 0.02), 0.45, 0.25, () => { sfx.snap(); sfx.bubbles(); }); steam.from.push(puff); } }]); };
    const puff = { at: [x + 0.36, TOP + 0.2, Z - 0.08] as [number, number, number], k: 0.9 };
    const open = (): void => { if (phase !== 'open') return; phase = 'done'; fly(k, cover, v3(x + 0.72, TOP, Z - 0.08), 0.5, 0.35, () => sfx.snap()); sfx.ding(); g.fx.burst([x + 0.36, 1.25, Z], { n: 30, up: 1.5, cols: ['#ffffff', '#ffe3b0', '#ff8fb8', '#ffd95e'] }); w.me.act('cheer', 1.4); reward(k, 'as:fold', 15, 1, 'ab-steamer'); k.knobs([{ pic: 'again', label: 'Again', tap: () => { k.close(); g.later(0.05, run); } }, { pic: 'ab-chop', label: 'Eat', big: true, tap: () => { k.close(); treat(k, () => basket(), 9, 0.95); w.say(w.me, ['ab-steamer', 'heart'], 2); } }]); };
    const clean = (): void => { bin.forEach((o) => g.drop(o)); const i = steam.from.indexOf(puff); if (i >= 0) steam.from.splice(i, 1); }; const f = upright();
    if (!k.open({ view: { at: v3(x + 0.0, f ? 0.98 : 1.05, CZ + 0.05), tall: 1.3, wide: 0.86, pitch: 31, ease: 5, clear: 3 }, knobs: [], pals: [[x - 1.05, CZ + 0.95, 40], [x + 1.05, CZ + 0.95, -40]],
      drag: (_, dx, dy) => { if (phase === 'fold' && cur?.dots.length) go += (Math.abs(dx) + Math.abs(dy)) * 0.022; },
      step: (dt, t) => {
        if (phase === 'fold' && cur?.dots.length) { if (hold) go += dt * 3; if (go >= 1 && pleat < PLEATS) { go = Math.min(1.2, go - 1); pinch(); } cur.dots.forEach((o, i) => o.scale.setScalar(i === pleat ? 1.15 + Math.sin(t * 7) * 0.3 : 0.6)); }
        if (phase === 'steam') { wait += dt / 3.2; k.hud.meter(wait); cover.position.y += Math.sin(t * 26) * 0.0006; if (wait >= 1) { phase = 'open'; k.hud.meter(null); sfx.ding(); k.knobs([{ pic: 'ab-steamer', label: 'Open', big: true, tap: open }]); } }
        if (w.me.doll.pose === 'idle' || w.me.doll.pose === 'work') { w.me.doll.pose = 'work'; w.me.doll.tune = (q) => both(q, 0.09 + Math.sin(t * 5) * 0.008, 0.1, -0.02); } else w.me.doll.tune = null;
      },
      end: () => { w.me.doll.tune = null; w.me.doll.pose = 'idle'; clean(); front(k, x); },
    })) { clean(); return; }
    post(k, x - 0.05); k.hud.count(Array.from({ length: N }, () => 0), 'ab-dumpling'); fresh(); void C;
  };
  return run;
}
