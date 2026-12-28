// Development only: draws cars from any side, with her inside, into one picture. See tools/cars-shot.cjs.
import * as THREE from 'three';
import { lookOf, type CarLook } from '../src/game/cars';
import { START, type Look } from '../src/game/look';
import { CLOTHES, START_OUTFIT, type Outfit, type Slot } from '../src/game/outfit';
import { Person } from '../src/world/person';
import { buildCar, buildTraffic } from '../src/view/cars';
import { paint, setLight, toy, world } from '../src/view/material';
import { seatIn } from '../src/world/rides/kit';
const base = document.createElement('base'); base.href = '/'; document.head.append(base); THREE.ColorManagement.enabled = false;
const canvas = document.getElementById('c') as HTMLCanvasElement; const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; r.debug.checkShaderErrors = true;
export interface Shot { m: string; look?: Partial<CarLook>; /** Degrees: 0 is the front, 90 her side. */ turn?: number; up?: number; dist?: number; at?: [number, number, number]; fov?: number; who?: number; hair?: Partial<Look>; wear?: string[]; time?: 'day' | 'sunset' | 'night'; v?: number; steer?: number; brake?: boolean; blink?: 1 | -1; far?: string; fold?: number; secs?: number; hatch?: boolean }
const cache = new Map<string, Person>(); const outfit = (l?: string[]): Outfit => { if (!l) return START_OUTFIT; const o: Outfit = {}; for (const q of l) { const [id, k] = q.split(':') as [string, string?]; const g = CLOTHES.find((x) => x.id === id)!; o[g.slot as Slot] = { id, col: k ? +k : 0 }; } if (!o.dress) return { top: START_OUTFIT.top, bottom: START_OUTFIT.bottom, ...o }; return o; };
const FRIEND: Partial<Look> = { hair: 12, hairCol: 5, skin: 4 };
async function draw(shots: Shot[], WW = 420, H = 300, cols = 3): Promise<object> {
  const rows = Math.ceil(shots.length / cols); r.setPixelRatio(1); r.setSize(WW * Math.min(cols, shots.length), H * rows); r.setClearColor('#dcebf5', 1); r.setScissorTest(false); r.clear(); r.setScissorTest(true); const out: unknown[] = [];
  for (const [i, s] of shots.entries()) {
    const night = s.time === 'night'; setLight(s.time ?? 'day', false); world.uHaze.value.set(0, 1, 0); world.uTime.value = 1; const scene = new THREE.Scene(); const g = new THREE.Mesh(paint(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2).toNonIndexed(), '#cfc6d6'), toy); g.position.y = -0.002; scene.add(g);
    let car: ReturnType<typeof buildCar> | null = null; if (s.far) { const o = buildTraffic(s.m, s.far); scene.add(o); } else { car = buildCar(s.m, { ...lookOf(s.m), plate: 'HELLO', ...s.look }); scene.add(car.group); }
    const people: Person[] = []; for (let k = 0; car && k < Math.min(s.who ?? 1, car.seats.length); k++) { const look = k % 2 ? FRIEND : k ? { hair: 2 + k, hairCol: 2 } : s.hair ?? {}; const key = `${k} ${JSON.stringify([look, k ? 0 : s.wear])}`; let p = cache.get(key); if (!p) { p = await Person.make({ ...START, ...look }, outfit(k ? undefined : s.wear), k ? 'x' : 'me'); (p.doll as unknown as { seed: number }).seed = 0; cache.set(key, p); } seatIn(p, car.seats[k]!); people.push(p); }
    if (s.hatch && car?.hatch) { const p = people[0]!; car.seats[0]!.who = null; p.stand(); car.group.add(p.doll.group); p.doll.pose = 'wave'; } const n = Math.round((s.secs ?? 0.6) * 60); if (s.fold !== undefined) { car?.roof(false, true); car?.roof(true); } for (let t = 0; t < n; t++) { const k = s.fold !== undefined ? s.fold * 1.1 / n : 1 / 60; car?.step(k, { v: s.v ?? 0, steer: s.steer ?? 0, brake: s.brake, night, blink: s.blink }); if (car?.group && s.fold === undefined) void 0; for (const p of people) p.update(1 / 60, 1 + t / 60); } if (people.length) await new Promise((f) => setTimeout(f, 60)); for (const p of people) p.update(0, 2);
    if (s.hatch && car?.hatch) { people[0]!.doll.group.position.set(...car.hatch); people[0]!.doll.group.rotation.y = 0.5; }
    const a = (s.turn ?? 35) * Math.PI / 180; const e = (s.up ?? 12) * Math.PI / 180; const at = new THREE.Vector3(...(s.at ?? [0, 0.75, 0])); const fov = s.fov ?? 26; const D = s.dist ?? 9.4; const cam = new THREE.PerspectiveCamera(fov, WW / H, 0.1, 80); cam.position.set(at.x + Math.sin(a) * Math.cos(e) * D, at.y + Math.sin(e) * D, at.z + Math.cos(a) * Math.cos(e) * D); cam.lookAt(at); scene.updateMatrixWorld(true);
    const x = (i % cols) * WW; const y = (rows - 1 - Math.floor(i / cols)) * H; r.setViewport(x, y, WW, H); r.setScissor(x, y, WW, H); if (night) { r.setClearColor('#2a2757', 1); r.clear(); } else r.setClearColor('#dcebf5', 1); r.info.autoReset = false; r.info.reset(); for (const p of people) p.doll.group.visible = false; g.visible = false; r.render(scene, cam); const c = [r.info.render.calls, r.info.render.triangles]; for (const p of people) p.doll.group.visible = true; g.visible = true; r.clear(); r.render(scene, cam); out.push([s.m, ...c]);
    for (const p of people) { p.stand(); p.doll.group.removeFromParent(); p.update(0, 2); } car?.dispose();
  }
  return { out, geos: r.info.memory.geometries, tex: r.info.memory.textures, programs: r.info.programs?.length };
}
/** Styles one car many times and says how much memory is held: it must not grow. */
function leak(): object { const at: number[][] = []; const scene = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 50); cam.position.set(5, 3, 7); cam.lookAt(0, 0.7, 0); for (let k = 0; k < 6; k++) { for (const m of ['mini', 'bubble', 'scooter']) { const c = buildCar(m, lookOf(m)); scene.add(c.group); for (let i = 0; i < 8; i++) { c.restyle({ ...lookOf(m), wheel: (['star', 'heart', 'disc'] as const)[i % 3]!, extra: (['tent', 'tree', 'none'] as const)[i % 3]!, charm: (['dice', 'moon'] as const)[i % 2]!, face: (['cat', 'star'] as const)[i % 2]! }); c.step(0.016, { v: 1, steer: 0 }); r.render(scene, cam); } c.dispose(); } at.push([r.info.memory.geometries, r.info.memory.textures, r.info.programs?.length ?? 0]); } return at; }
Object.assign(window, { draw, leak, ready: true });
