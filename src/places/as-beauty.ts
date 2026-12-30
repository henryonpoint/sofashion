import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { choose } from '../game/look';
import type { Part, Spot2, Vec3 } from '../game/types';
import { store } from '../store';
import { bayFolk } from '../world/asia/folk';
import { ANIMALS, Mask } from '../world/asia/neon/mask';
import { Kit, v3 } from '../world/campus/kit';
import type { Person } from '../world/person';
import { B, C, L, S, type Knob } from '../world/rides/kit';
import type { PlaceCode } from '../world/world';

/** The beauty lab: a sheet mask with the face of an animal, a serum of her own, lip tint and nail gems. What she chooses stays on her. */
const code: PlaceCode = (w, p) => {
  const k = new Kit(w, p); const { g } = k; const { season } = store.get(); let here = true; p.leave(() => { here = false; }); g.make([B(7.4, 0.02, 3.4, 0, -0.022, 4.5, '#f6e4dd')]);
  const ready = (): void => { void import('../ui/Creator').then((m) => m.openStudio(w.stage)).catch(() => { /* tries again when needed */ }); };
  const host = bayFolk(season, { spot: 'street', guy: false }); g.join(host.look, host.outfit, [0.45, -2.2], 0, (q) => { let t = 3; p.each((dt) => { if ((t -= dt) < 0) { t = 6 + Math.random() * 6; q.act(Math.random() < 0.5 ? 'work' : 'hold', 3); } }); });

  // ---------- the sheet mask ----------
  const CHAIR: Vec3 = [1.75, 0.45, -1.42];
  p.on('mask', () => {
    const on = new Map<Person, Mask>(); let kind = -1; let since = 0; let shown = false; let off = false; let glow = 0; let drip = 0;
    const put = (i: number): void => { if (off) return; kind = i; since = 0; sfx.pick(); tone(900, 420, 0.25, 0.05, 'sine'); [w.me, ...k.guests].forEach((q, j) => { const m = on.get(q); const a = (i + j) % ANIMALS.length; if (m) m.kind(a); else on.set(q, new Mask(q.doll, a)); }); w.say(w.me, [`an-m${i}`], 1.4); };
    const knobs = (): Knob[] => [...ANIMALS.map((a, i): Knob => ({ pic: `an-m${i}`, label: a[0]!.toUpperCase() + a.slice(1), tap: () => put(i), lit: () => kind === i })), ...(shown ? [{ pic: 'an-peel', label: 'Peel', tap: peel, lit: () => since % 1.4 < 0.7 } satisfies Knob] : [])];
    const peel = (): void => {
      if (off) return; off = true; k.knobs([]); sfx.whoosh(); for (const [q, m] of on) if (q !== w.me) m.peel(); on.get(w.me)?.peel(() => {
        for (const m of on.values()) m.free(); on.clear(); glow = 5; sfx.sparkle(); [784, 988, 1175, 1568].forEach((f, i) => tone(f, f, 0.6, 0.045, 'triangle', i * 0.12)); store.wear(choose(store.look, 'blush', 7)); void w.dress(); w.say(w.me, ['star', 'heart', 'star'], 2.6); g.fx.burst([CHAIR[0], 1.35, CHAIR[2] + 0.35], { n: 26, up: 1.1, out: 0.9, secs: 1.6, cols: ['#ffffff', '#fff0c8', '#ffd3e6'] }); if (store.once('beauty:mask')) store.earn(8, 1);
        g.later(3.2, () => { if (!k.act) return; off = false; shown = false; kind = -1; k.knobs(knobs()); });
      });
    };
    if (!k.open({
      view: { at: v3(CHAIR[0], 1.0, CHAIR[2] + 0.2), tall: 1.75, wide: w.life.meeting.mates.length ? 2.2 : 1.25, pitch: 4, ease: 3.2 }, knobs: knobs(), pals: [[CHAIR[0] - 0.95, CHAIR[2] + 0.15, 20], [CHAIR[0] + 0.95, CHAIR[2] + 0.35, -20]],
      step: (dt) => { for (const m of on.values()) m.step(dt); if (kind >= 0 && !off) { since += dt; if (!shown && since > 2.2) { shown = true; sfx.star(); k.knobs(knobs()); } } if (glow > 0) { glow -= dt; if ((drip -= dt) < 0) { drip = 0.32; g.fx.burst([CHAIR[0] + (Math.random() - 0.5) * 0.34, 1.12 + Math.random() * 0.28, CHAIR[2] + 0.36], { n: 2, up: 0.25, out: 0.15, fall: 0.1, size: 0.07, secs: 0.8, cols: ['#ffffff', '#fff3d6'] }); } } },
      end: () => { for (const m of on.values()) m.free(); on.clear(); w.me.put([1.75, -0.75], 0); },
    })) return;
    g.fx.drop(); w.me.sit(CHAIR, 0); sfx.pop();
  });

  // ---------- a serum of her own ----------
  const DROPS = [{ pic: 'an-d0', label: 'Rose', c: '#ff8fb4' }, { pic: 'an-d1', label: 'Green tea', c: '#9fd98a' }, { pic: 'an-d2', label: 'Honey', c: '#ffc95e' }, { pic: 'an-d3', label: 'Pearl', c: '#b9d4ff' }] as const; const AT: Vec3 = [-0.45, 0.86, -1.6];
  const glass = g.make([L([[0.0, 0], [0.13, 0], [0.145, 0.02], [0.14, 0.06]], '#fffaf4', 18), C(0.17, 0.02, 0, 0, 0, '#e8bf6a', 20), ...[0, 1, 2, 3].map((i) => C(0.006, 0.3, Math.sin(i * 1.571 + 0.785) * 0.142, 0.02, Math.cos(i * 1.571 + 0.785) * 0.142, '#e8bf6a', 5)), { s: 'torus', d: [0.143, 0.009], p: [0, 0.32, 0], e: [90, 0, 0], c: '#e8bf6a', n: 22 }]); glass.position.set(...AT);
  p.on('lab', () => {
    const mix: number[] = []; const made: THREE.Object3D[] = []; let busy = false; let fall: ((dt: number) => void) | null = null; let shake = 0; let done = false; let hue = '#fff';
    const clear = (): void => { for (const o of made.splice(0)) g.drop(o); };
    const add = (i: number): void => {
      if (busy || mix.length > 2 || done) return; busy = true; mix.push(i); sfx.drop(); w.me.act('work', 1); const d = DROPS[i]!; const o = g.make([S(0.035, 0.05, 0.035, 0, 0, 0, d.c, 9)]); let y = 1.62; let v = 0;
      fall = (dt) => { v += dt * 5; y -= v * dt; const top = AT[1] + 0.03 + (mix.length - 1) * 0.09; o.position.set(AT[0], y, AT[2]); if (y > top) return; fall = null; g.drop(o); sfx.splash(); tone(620 + mix.length * 120, 900 + mix.length * 120, 0.18, 0.05); const l = g.make([C(0.128, 0.09, 0, 0.018 + (mix.length - 1) * 0.09, 0, d.c, 20), { s: 'ball', d: [0.128, 0.012, 0.128], p: [0, 0.018 + mix.length * 0.09 - 0.012, 0], c: '#ffffff', n: 18, g: 'pane' }], glass); made.push(l); g.fx.burst([AT[0], top + 0.1, AT[2] + 0.1], { n: 9, up: 1, out: 0.5, size: 0.08, secs: 0.7, cols: [d.c, '#fff'] }); busy = false; k.hud.count([0, 1, 2].map((j) => (j < mix.length ? 1 : 0)), 'an-drop'); if (mix.length === 3) k.knobs([{ pic: 'an-shake', label: 'Shake', big: true, tap: stir }]); };
    };
    const stir = (): void => {
      if (shake > 0 || done) return; shake = 1.5; sfx.shuffle(); k.knobs([]); for (const q of [w.me, ...k.guests]) q.act('cheer', 1.4); const c = new THREE.Color(0, 0, 0); for (const i of mix) c.add(new THREE.Color(DROPS[i]!.c)); c.multiplyScalar(1 / 3); const h = { h: 0, s: 0, l: 0 }; c.getHSL(h, THREE.SRGBColorSpace); c.setHSL(h.h, Math.max(0.62, h.s), 0.76, THREE.SRGBColorSpace); hue = `#${c.getHexString()}`;
      g.later(0.75, () => { clear(); made.push(g.make([C(0.128, 0.27, 0, 0.018, 0, hue, 20), S(0.02, 0.02, 0.01, -0.05, 0.12, 0.124, '#fff', 6), S(0.014, 0.014, 0.01, 0.04, 0.2, 0.124, '#fff', 6)], glass)); sfx.bubbles(); });
      g.later(1.6, () => { done = true; clear(); glass.visible = false; const b: Part[] = [C(0.05, 0.1, 0, -0.05, 0, hue, 14), C(0.052, 0.022, 0, -0.012, 0, '#fffaf4', 14), C(0.024, 0.03, 0, 0.05, 0, '#e8bf6a', 9), S(0.026, 0.04, 0.026, 0, 0.078, 0, '#fffaf4', 8)]; g.fx.hold({ parts: b, sc: 1.6 }, 30); sfx.sparkle(); g.fx.burst([AT[0], 1.5, AT[2]], { n: 30, up: 1.8, out: 1.2, cols: [hue, '#fff', '#ffe7a8'] }); w.say(w.me, ['an-serum', 'heart'], 2.4); if (store.once('beauty:serum')) store.earn(5, 1); k.knobs([{ pic: 'an-turn', label: 'Again', tap: again }]); });
    };
    const again = (): void => { if (!done) return; done = false; glass.visible = true; mix.length = 0; g.fx.drop(); sfx.pop(); k.hud.count([0, 0, 0], 'an-drop'); k.knobs(row); };
    const row: Knob[] = DROPS.map((d, i) => ({ pic: d.pic, label: d.label, tap: () => add(i), gone: () => mix.length > 2 }));
    if (!k.open({ view: { at: v3(AT[0], 1.02, -1.75), tall: 2.15, wide: w.life.meeting.mates.length ? 2.6 : 1.6, pitch: 8, ease: 3.2 }, knobs: row, pals: [[-1.55, -1.35, 30], [0.6, -1.3, -30]], step: (dt) => { fall?.(dt); if (shake > 0) { shake -= dt; glass.rotation.z = Math.sin(shake * 26) * 0.16 * Math.min(1, shake * 2); glass.position.y = AT[1] + Math.abs(Math.sin(shake * 13)) * 0.05; if (shake <= 0) { glass.rotation.z = 0; glass.position.y = AT[1]; } } }, end: () => { clear(); glass.visible = true; glass.rotation.z = 0; glass.position.y = AT[1]; w.me.put([-0.45, -1.0], 0); } })) return;
    g.fx.drop(); w.me.put([AT[0], -2.2], 0); k.hud.count([0, 0, 0], 'an-drop');
  });

  // ---------- lips and nails: the makeup of the salon, so that it stays on her ----------
  let open = false; const visit = (part: 'makeup' | 'nails', section: string, back: Spot2, face: number, at: THREE.Vector3): void => {
    if (open || w.busy) return; open = true; w.busy = true; w.hidePins(true); ready(); w.focus = { at, tall: 1.9, wide: 1.5, pitch: 6, yaw: 0 }; sfx.pop(); w.me.act('hold', 2);
    setTimeout(() => { if (!here) return; w.sheet('salon', { part, section, done: (changed: boolean) => { open = false; if (!here) return; w.busy = false; w.hidePins(false); w.focus = null; w.me.put(back, face); if (changed) { w.me.act(part === 'makeup' ? 'pinch' : 'cheer', 1.8); g.fx.burst([back[0], 1.4, back[1] + 0.2], { n: 20, up: 1.3, out: 1 }); w.say(w.me, ['heart']); } } }); }, 450);
  };
  p.on('lips', () => visit('makeup', 'Lipstick', [2.75, -0.35], 0, v3(2.75, 1.15, -0.35))); p.on('nails', () => visit('nails', 'Design', [-1.55, 0.45], 0, v3(-1.55, 1.05, 0.45)));
};
export default code;
