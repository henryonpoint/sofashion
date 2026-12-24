import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import { START, type Look } from '../game/look';
import type { Outfit } from '../game/outfit';
import { clientLook, today, wears, type Client } from '../game/salon';
import type { Spot2, Vec3 } from '../game/types';
import { store } from '../store';
import { Person } from '../world/person';
import type { Place, PlaceCode } from '../world/world';

const wait = (s: number): Promise<void> => new Promise((r) => setTimeout(r, s * 1000));
const STYLIST: Look = { ...START, skin: 8, hair: 14, tex: 2, hairCol: 15, eye: 3, lipFin: 2, lipCol: 5, liner: 2 };
const NAILS: Look = { ...START, skin: 1, hair: 2, hairCol: 18, eye: 2, fringe: 1, lipFin: 1, lipCol: 3 };
const GUEST: Look = { ...START, skin: 5, hair: 18, hairCol: 11, eye: 8, blush: 1 };
const SEAT = { hair: { p: [-2.15, 0.52, -1.24] as Vec3, ry: 24, back: [-2.15, -0.62] as Spot2 }, makeup: { p: [1.25, 0.5, -1.42] as Vec3, ry: -18, back: [1.25, -0.95] as Spot2 }, nails: { p: [1.55, 0.51, 0.34] as Vec3, ry: 0, back: [0.45, 0.45] as Spot2 } };
type Part = keyof typeof SEAT;
const DOOR: Spot2 = [3.5, -1.75];

const code: PlaceCode = (w, p) => {
  let here = true; p.leave(() => { here = false; w.focus = null; w.grab = null; w.hidePins(false); });
  /** True while this place is running a little scene: nothing else can be tapped, except to hurry it along. */
  let scene = false; const start = (): void => { scene = true; w.busy = true; w.hidePins(true); }; const stop = (): void => { scene = false; if (!here) return; w.busy = false; w.hidePins(false); w.focus = null; w.grab = null; };
  const bits = bubbles(p); const chair = p.built.props.get('chair1')!; const rest = chair.rotation.y; let turn = 0; let sat: Person | null = null;
  const ready = (): void => { void import('../ui/Creator').then((m) => m.openStudio(w.stage)).catch(() => { /* tries again when needed */ }); };
  p.each((dt) => {
    if (scene) { w.busy = true; w.hidePins(true); } bits.step(dt);
    if (turn > 0) { turn = Math.max(0, turn - dt / 0.7); const e = turn * turn * (3 - 2 * turn); chair.rotation.y = rest + e * Math.PI * 2; if (sat?.sitting) sat.ry = chair.rotation.y; }
  });
  const spin = (who: Person): void => { sat = who; turn = 1; sfx.pick(); };
  const look = (at: Vec3, tall: number, yaw = 0): void => { w.focus = { at: new THREE.Vector3(at[0], 1.32, at[2]), tall, yaw, pitch: 9, wide: 1.5 }; };

  // ---- a treatment for her ----
  const visit = async (part: Part, section?: string): Promise<void> => {
    const s = SEAT[part]; start(); ready(); w.me.sit(s.p, s.ry); look(s.p, 2.1, s.ry * 0.5); if (part === 'hair') spin(w.me); else sfx.pop();
    await wait(0.75); if (!here) return;
    w.sheet('salon', { part, section, done: (changed: boolean) => {
      if (!here) return; stop(); w.me.put(s.back, part === 'nails' ? 60 : 0);
      if (changed) { w.me.act('cheer', 1.6); bits.burst([s.back[0], 1.3, s.back[1]], '#ffd95e'); w.say(w.me, ['heart']); for (const q of crew) if (!q.sitting) q.act('cheer', 1.4); }
    } });
  };
  p.on('chair', () => void visit('hair')); p.on('vanity', () => void visit('makeup')); p.on('nailbar', () => void visit('nails'));
  p.on('colors', () => void visit('hair', 'Color'));
  p.on('wash', () => {
    start(); ready(); w.me.sit([-3.6, 0.52, 0.42], 90); w.focus = { at: new THREE.Vector3(-3.5, 1.15, 0.42), tall: 2.4, yaw: 38, pitch: 14, wide: 1.8 }; sfx.splash(); let n = 0;
    const end = (): void => { clearInterval(id); if (!here || !scene) return; stop(); w.me.put([-3.0, 0.1], 60); w.me.act('cheer', 1.2); sfx.sparkle(); w.say(w.me, ['salonWash', 'heart']); };
    const id = setInterval(() => { if (!here) { clearInterval(id); return; } if (++n > 6) { end(); return; } if (n % 2) sfx.splash(); bits.burst([-3.75, 1.35, 0.42], n % 2 ? '#d5f1ff' : '#ffffff', 5, true); }, 380); p.leave(() => clearInterval(id));
    w.grab = { down: () => true, drag: () => {}, up: () => {}, tap: () => { end(); return true; } };
  });
  p.on('dryer', () => { w.me.sit([-3.95, 0.52, 1.45], 90); sfx.dryer(); w.say(w.me, ['salonDryer', 'laugh']); bits.burst([-3.8, 1.5, 1.45], '#ffd9ea', 6, true); });

  // ---- the people who work here ----
  const crew: Person[] = []; const guests: Person[] = [];
  const join = async (l: Look, o: Outfit, at: Spot2, face: number, to = crew): Promise<Person | null> => { const q = await Person.make(l, o); if (!here || w.place !== p) { q.doll.dispose(); return null; } q.put(at, face); w.add(q); to.push(q); return q; };
  void (async () => {
    const a = await join(STYLIST, wears('stripe-tee:1 wide-trousers:1 sneakers:2 hoop-earrings'), [-1.0, -0.72], -35); await join(NAILS, wears('bow-blouse:2 pleated-skirt:4 ballet-flats:0'), [2.75, 0.95], -80); const g = await join(GUEST, wears('tee-dress:3 sneakers:0'), [-0.45, -0.6], 0, guests); g?.sit([-0.45, 0.52, -1.24], -14);
    a?.act('work', 5);
  })().catch(() => { /* the salon works without them */ });
  let idle = 4;
  p.each((dt) => {
    if (scene || (idle -= dt) > 0) return; idle = 6 + Math.random() * 6; const [a, b] = crew; const g = guests[0]; const k = Math.floor(Math.random() * 4);
    if (k === 0 && a) { a.act('work', 3); w.say(a, ['salonHair']); } else if (k === 1 && g) { g.doll.pose = 'laugh'; w.say(g, ['laugh']); setTimeout(() => { if (here && g.sitting) g.doll.pose = 'sit'; }, 1800); } else if (k === 2 && b) { b.act('wave', 1.6); w.say(b, ['salonNails']); } else if (a) a.act('work', 4);
  });

  // ---- helping out: three clients, any result is a good one ----
  const serve = (c: Client, n: number, of: number): Promise<boolean> => new Promise((over) => {
    void (async () => {
      const q = await Person.make(clientLook(c), c.outfit); if (!here || w.place !== p) { q.doll.dispose(); over(false); return; }
      q.pace = 2.7; q.put(DOOR, -20); w.add(q); sfx.door(); w.focus = { at: new THREE.Vector3(0.4, 1.2, -0.9), tall: 3.3, wide: 3.6, pitch: 15 };
      let stage = 0;
      const seated = (): void => {
        if (stage || !here) return; stage = 1; q.sit(SEAT.hair.p, SEAT.hair.ry); spin(q); look(SEAT.hair.p, 2.3, 8); w.say(q, ['salonHair', 'heart']);
        setTimeout(() => {
          if (!here) return; w.grab = null;
          w.sheet('salon-shift', { client: c, n, of, seed: Math.floor(Math.random() * 60), done: (l: Look, coins: number | null, line: string, hits: number) => {
            if (!here) { over(false); return; } void q.doll.dress(l, c.outfit); w.hidePins(true); look(SEAT.hair.p, 2.6, 8);
            if (coins !== null) { store.earn(coins); sfx.coin(); }
            const bye = (): void => { if (stage > 1 || !here) return; stage = 2; w.grab = null; over(coins !== null); q.go(p.grid, DOOR, () => { sfx.door(); w.remove(q); }); };
            q.put(SEAT.hair.back, 0); q.act(hits > 1 ? 'cheer' : hits ? 'laugh' : 'dance', 1.7); bits.burst([SEAT.hair.back[0], 1.3, SEAT.hair.back[1]], '#ff8fb8'); w.say(q, coins !== null ? [line] : ['heart'], 1.9);
            w.grab = { down: () => true, drag: () => {}, up: () => {}, tap: () => { bye(); return true; } }; setTimeout(bye, 1900);
          } });
        }, 900);
      };
      // A tap hurries her into the chair.
      w.grab = { down: () => true, drag: () => {}, up: () => {}, tap: () => { seated(); return true; } }; q.go(p.grid, SEAT.hair.back, seated);
    })().catch(() => over(false));
  });
  p.on('shift', () => void (async () => {
    for (const g of guests.splice(0)) g.go(p.grid, DOOR, () => { sfx.door(); w.remove(g); }); // her hair is done, so the chairs are free
    start(); ready(); const list = today(3); w.say(w.me, ['salonApron', 'star'], 1.6); w.me.go(p.grid, [-2.95, -0.75], () => w.me.faceAngle(60)); let done = 0;
    for (const [i, c] of list.entries()) { if (!(await serve(c, i + 1, list.length))) break; done++; }
    if (!here) return; stop(); if (done === list.length) { store.earn(0, 1); sfx.star(); w.me.act('dance', 2.2); bits.burst([w.me.x, 1.4, w.me.z], '#ffd95e', 16); w.say(w.me, ['star', '+1'], 2.4); }
  })());
};
export default code;

/** Little soap bubbles and confetti, all in one draw. */
function bubbles(p: Place): { burst(at: Vec3, c: string, n?: number, float?: boolean): void; step(dt: number): void } {
  const N = 40; const g = new THREE.SphereGeometry(1, 10, 8); const m = new THREE.MeshBasicMaterial(); const mesh = new THREE.InstancedMesh(g, m, N); mesh.frustumCulled = false; mesh.visible = false; p.built.root.add(mesh);
  const l = Array.from({ length: N }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), life: 0, r: 0, float: false })); const o = new THREE.Object3D(); const col = new THREE.Color(); let at = 0;
  for (let i = 0; i < N; i++) mesh.setColorAt(i, col.set('#ffffff'));
  p.leave(() => { mesh.dispose(); g.dispose(); m.dispose(); });
  return {
    burst(a, c, n = 12, float = false) { for (let i = 0; i < n; i++) { const q = l[at]!; mesh.setColorAt(at, col.set(i % 3 === 2 ? '#ffffff' : c)); at = (at + 1) % N; const t = Math.random() * 6.28; q.p.set(...a); q.v.set(Math.cos(t) * 0.5, float ? 0.35 + Math.random() * 0.3 : 1.2 + Math.random(), Math.sin(t) * 0.5).multiplyScalar(float ? 0.7 : 1); q.life = 1; q.r = 0.018 + Math.random() * (float ? 0.045 : 0.02); q.float = float; } mesh.instanceColor!.needsUpdate = true; mesh.visible = true; },
    step(dt) { if (!mesh.visible) return; let any = false; l.forEach((q, i) => { if (q.life > 0) { any = true; q.life -= dt * 0.9; if (!q.float) q.v.y -= dt * 3.2; q.p.addScaledVector(q.v, dt); } o.position.copy(q.p); o.scale.setScalar(q.life > 0 ? q.r * Math.min(1, q.life * 4) : 0.0001); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); }); mesh.instanceMatrix.needsUpdate = true; mesh.visible = any; },
  };
}
