import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import type { Part } from '../game/types';
import { buildProp } from '../view/build';
import { hire } from '../world/crew';
import { Fx } from '../world/fx';
import { office } from '../world/office';
import type { PlaceCode } from '../world/world';

const SNACKS: { pic: string; parts: Part[] }[] = [
  { pic: 't-donut', parts: [{ s: 'torus', d: [0.065, 0.034], p: [0, 0.08, 0], c: '#e0a060', n: 14 }, { s: 'torus', d: [0.065, 0.032], p: [0, 0.08, 0.012], c: '#ff9dc0', n: 14 }] },
  { pic: 'k-banana', parts: [{ s: 'tube', d: [0.026], pts: [[-0.02, -0.02, 0], [0.012, 0.05, 0], [0.012, 0.13, 0], [-0.02, 0.19, 0]], c: '#ffd45e', n: 4 }] },
  { pic: 't-duck', parts: [{ s: 'ball', d: [0.07, 0.055, 0.08], c: '#ffd95e', n: 14 }, { s: 'ball', d: [0.05], p: [0, 0.09, 0.03], c: '#ffd95e', n: 14 }, { s: 'cone', d: [0.02, 0.045], p: [0, 0.12, 0.085], e: [90, 0, 0], c: 'orange', n: 6 }, { s: 'ball', d: [0.008], p: [0.022, 0.15, 0.07], c: '#2b1d33', n: 6, mir: 'x' }] },
  { pic: 'k-sock', parts: [{ s: 'cyl', d: [0.035, 0.13], p: [0, 0.03, 0], c: '#7fd6c8', n: 12 }, { s: 'ball', d: [0.035, 0.035, 0.065], p: [0, 0, 0.03], c: '#7fd6c8', n: 12 }, { s: 'cyl', d: [0.037, 0.03], p: [0, 0.12, 0], c: '#ff5a92', n: 12 }] },
  { pic: 'k-crown', parts: [{ s: 'cyl', d: [0.075, 0.05], c: 'gold', n: 14 }, ...[0, 1, 2, 3, 4].map((i): Part => ({ s: 'cone', d: [0.025, 0.07], p: [Math.sin(i * 1.257) * 0.06, 0.045, Math.cos(i * 1.257) * 0.06], c: 'gold', n: 4 })), { s: 'ball', d: [0.016], p: [0, 0.01, 0.075], c: '#ff5a92', n: 8 }] },
];
let snack = Math.floor(Math.random() * SNACKS.length);

const code: PlaceCode = (w, p) => {
  const fx = new Fx(w, p); const o = office(w, p, fx); p.on('lift', o.lift); p.on('cover', o.cover); p.on('chair', o.chair); p.on('plant', o.plant); const root = p.built.root; const own: THREE.Group[] = [];
  const later = (ms: number, f: () => void): void => { setTimeout(() => { if (w.place === p) f(); }, ms); }; const kill = (g: THREE.Group): void => { g.removeFromParent(); g.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }); }; p.leave(() => own.forEach(kill));

  // The snack machine thinks hard, then drops something nobody ordered.
  let busy = false; p.on('snack', () => {
    if (busy) return; busy = true; const box = p.built.props.get('snack')!; sfx.coin(); let k = 0; const shake = setInterval(() => { if (w.place !== p || k++ > 5) { clearInterval(shake); return; } fx.jump(box, 0.05); sfx.tap(); }, 170); p.leave(() => clearInterval(shake));
    later(1250, () => { snack = (snack + 1) % SNACKS.length; const s = SNACKS[snack]!; sfx.drop(); fx.burst([3.55, 0.35, -1.6], { n: 14, up: 1.8 }); fx.hold({ parts: s.parts }, 7, s.pic === 't-donut' || s.pic === 'k-banana'); const joke = s.pic === 't-duck' || s.pic === 'k-sock' || s.pic === 'k-crown'; w.say(w.me, [s.pic, joke ? 'laugh' : 'heart']); if (joke) { sfx.giggle(); fx.secret('work-snack', [3.55, 1.0, -1.5]); } busy = false; });
  });

  // Somebody always copies their sandwich. The copies fly.
  const sheet: Part[] = [{ s: 'box', d: [0.26, 0.34, 0.008], c: 'white', r: 0 }, { s: 'ball', d: [0.08, 0.04, 0.004], p: [0, 0.19, 0.006], c: '#8f8ca3', n: 9 }, { s: 'box', d: [0.17, 0.02, 0.004], p: [0, 0.14, 0.006], c: '#b7b4c6', r: 0 }, { s: 'box', d: [0.16, 0.03, 0.004], p: [0, 0.095, 0.006], c: '#8f8ca3', r: 0 }];
  const flying: { g: THREE.Group; v: THREE.Vector3; t: number }[] = []; const copy = (n: number): void => { for (let i = 0; i < n; i++) later(i * 210, () => { if (flying.length > 16) { const old = flying.shift()!; own.splice(own.indexOf(old.g), 1); kill(old.g); } const g = buildProp({ parts: sheet }); g.position.set(1.5, 0.8, -1.8); root.add(g); own.push(g); flying.push({ g, v: new THREE.Vector3(-0.9 - Math.random() * 0.5 + Math.random() * 2, 2.6 + Math.random() * 1.1, 0.8 + Math.random() * 1.1), t: Math.random() * 6 }); sfx.shuffle(); fx.burst([2.1, 1.05, -1.9], { n: 4, cols: ['#d8ffe9', '#ffffff'], up: 1 }); }); };
  p.each((dt) => { for (const f of flying) { if (f.g.position.y <= 0.02 && f.v.y <= 0) { f.g.position.y = 0.015; f.g.rotation.x = -Math.PI / 2; continue; } f.t += dt; f.v.y = Math.max(-0.75, f.v.y - dt * 4); f.v.x *= 1 - dt; f.v.z *= 1 - dt; f.g.position.addScaledVector(f.v, dt); f.g.position.x += Math.sin(f.t * 3) * dt * 0.5; f.g.rotation.set(-1.2 + Math.sin(f.t * 4) * 0.5, f.t, Math.sin(f.t * 3) * 0.4); } });
  void hire(w, p, 'copy', [1.45, -1.05], 150).then((q) => { if (!q) return; const work = (): void => { q.faceAngle(150); q.doll.pose = 'work'; }; work(); p.each(() => { if (q.doll.pose === 'idle' && !q.walking) work(); });
    p.on('copier', () => { copy(6); q.face(w.me.x, w.me.z); q.act('cheer', 2.4); w.say(q, ['k-sandwich', 'k-paper', 'k-paper']); w.me.act('laugh', 2); later(1500, () => { sfx.giggle(); fx.secret('work-copier', [2.1, 1.4, -1.6]); }); }); });

  // The boss practises grand entrances behind the curtain, and is never quite happy with them.
  const cur = p.built.props.get('curtain')!; let open = 0; let want = 0; p.each((dt) => { open += (want - open) * (1 - Math.exp(-dt * 7)); for (const c of cur.children) if (c.userData.g === 'l' || c.userData.g === 'r') { c.scale.x = 1 - open * 0.62; c.position.x = (c.userData.g === 'l' ? -1 : 1) * open * 0.46; } });
  void hire(w, p, 'boss', [4.15, 0.55], -90).then((boss) => { if (!boss) return; boss.doll.group.visible = false; let act = false; let take = 0;
    const show = (): void => {
      if (act) return; act = true; take++; want = 1; sfx.door(); boss.doll.group.visible = true; boss.pace = 1.3; w.me.face(3.6, 0.55);
      later(350, () => boss.go(p.grid, [2.7, 0.55], () => {
        const k = take % 3; if (k === 1) { boss.act('cheer', 1.8); sfx.star(); fx.burst([2.9, 1.7, 0.6], { n: 50, up: 3, out: 2, fall: 3.5, secs: 2 }); w.say(boss, ['k-boss', 'star']); } else if (k === 2) { boss.act('dance', 2.4); sfx.shuffle(); w.say(boss, ['k-boss', 'k-sparkle']); } else { boss.act('laugh', 1.8); sfx.drop(); w.say(boss, ['k-banana', 'k-heel']); fx.burst([2.7, 0.3, 0.7], { n: 16 }); }
        boss.faceAngle(-20); later(700, () => w.me.act('cheer', 1.6)); later(2500, () => { w.say(boss, ['k-spin', 'Again!'], 1.8); if (take === 3) fx.secret('work-boss', [2.7, 1.6, 0.6]); }); later(3900, () => { boss.go(p.grid, [4.15, 0.55], () => { boss.doll.group.visible = false; want = 0; act = false; }); });
      }));
    };
    p.on('boss', show); later(5000, () => { if (!w.busy) show(); });
  });
  p.on('copier', () => copy(6)); p.on('boss', () => { want = want ? 0 : 1; sfx.door(); });
};
export default code;
