import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import { store } from '../store';
import { paint, toy } from '../view/material';
import { buildProp } from '../view/build';
import type { Part } from '../game/types';
import { detail } from './lod';
import { Person } from './person';
import type { Place, World } from './world';

/** A moving staircase along z. It starts at `from` [x, z, height] and ends at `to`; both ends have a short flat piece. */
export interface Escalator { from: [x: number, z: number, y: number]; to: [z: number, y: number]; /** Where the ride leads, `place.arrival`. Without it one only arrives on this one. */ go?: string; /** The point where someone who comes from the other floor stands afterwards. */ land?: [x: number, z: number] }
/** She is on her way between the floors: only then the ride goes on at the other end. */
let riding = false;
const PITCH = 0.4; const FLAT = 0.6; const SPEED = 1.25;
const soft = (t: number): number => { const k = Math.max(0, Math.min(1, t)); const e = 0.06; return k < e ? k * k / (2 * e) / (1 - e) : k > 1 - e ? 1 - (1 - k) ** 2 / (2 * e) / (1 - e) : (k - e / 2) / (1 - e); };

/** The steps of the moving stairs of the mall, and riding them. Call it after the place's own `p.ground`. */
export function escalators(w: World, p: Place, act: string, list: Escalator[]): void {
  const geo = paint(new THREE.BoxGeometry(0.98, 0.3, PITCH - 0.025).translate(0, -0.15, 0), '#cfc6e4'); const lip = paint(new THREE.BoxGeometry(0.98, 0.02, 0.05).translate(0, 0.004, PITCH / 2 - 0.04), '#ffd95e');
  p.leave(() => { geo.dispose(); lip.dispose(); for (const e of all) for (const m of e.mesh) m.dispose(); });
  const all = list.map((e) => { const run = Math.abs(e.to[0] - e.from[1]); const dir = Math.sign(e.to[0] - e.from[1]); const n = Math.floor(run / PITCH); const mesh = [geo, lip].map((g) => { const m = new THREE.InstancedMesh(g, toy, n); m.frustumCulled = false; p.built.root.add(m); return m; }); return { e, run, dir, n, mesh }; });
  type Way = (typeof all)[number];
  const high = (q: Way, s: number): number => q.e.from[2] + (q.e.to[1] - q.e.from[2]) * soft((s - FLAT) / (q.run - FLAT * 2)); const M = new THREE.Matrix4();
  let ride: Way | null = null; let s = 0; let stop = 0; let out = false; const at = new THREE.Vector3();
  const under = Person.ground; p.ground((x, z) => (ride && Math.abs(x - ride.e.from[0]) < 0.3 && ride.run > Math.abs(z - ride.e.from[1]) ? high(ride, (z - ride.e.from[1]) * ride.dir) : under?.(x, z) ?? 0));
  const place = (): void => { const q = ride!; const m = w.me; m.x = q.e.from[0]; m.z = q.e.from[1] + s * q.dir; m.faceAngle(q.dir > 0 ? 0 : 180); at.set(m.x * 0.86, high(q, s) + 1.25, m.z); w.focus = { at, tall: 4.6, wide: 3, pitch: 13, ease: 3.2 }; };
  p.on(act, (t) => { const q = all.find((a) => a.e.go && Math.abs(a.e.from[0] - t.at[0]) < 0.5); if (!q || ride) return; w.busy = true; w.me.halt(); ride = q; s = 0; stop = q.run * 0.62; out = false; sfx.ding(); });
  // Just came from the other floor: the last part of the ride.
  const came = riding ? all.find((a) => a.e.land && Math.hypot(w.me.x - a.e.land[0], w.me.z - a.e.land[1]) < 0.02) : null; riding = false; if (came) { ride = came; s = came.run * 0.42; stop = came.run; place(); w.me.put([w.me.x, w.me.z], came.dir > 0 ? 0 : 180); }
  p.each((dt, t) => {
    for (const q of all) { const k = (t * SPEED / PITCH) % 1; for (let i = 0; i < q.n; i++) { const u = (i + k) * q.run / q.n; M.makeRotationY(0); M.setPosition(q.e.from[0], high(q, u), q.e.from[1] + u * q.dir); for (const m of q.mesh) m.setMatrixAt(i, M); } for (const m of q.mesh) m.instanceMatrix.needsUpdate = true; }
    if (!ride) return; w.busy = true; s += dt * SPEED; const m = w.me; if (m.doll.pose === 'walk') m.doll.pose = 'idle';
    if (s < stop) { place(); return; }
    if (ride.e.go && stop < ride.run) { if (!out) { out = riding = true; void w.go(ride.e.go); } place(); return; }
    const land = ride.e.land!; ride = null; w.busy = false; w.focus = null; m.go(p.grid, land);
  });
}

const SKY = { day: ['#5fb8f7', '#d3efff', '#ffffff'], sunset: ['#8f7fe0', '#ffc9a8', '#ffe3d0'], night: ['#1c1950', '#5b469c', '#6d60b4'] } as const;
/** The sky behind the glass: slow clouds, and stars at night. */
export function skylight(p: Place, z: number): void {
  const geo = new THREE.PlaneGeometry(70, 26).translate(0, 7, z); const u = { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, c: { value: new THREE.Color() }, n: { value: 0 }, t: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ uniforms: u, depthWrite: false, vertexShader: 'varying vec2 q; void main(){ q=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 q; uniform vec3 a,b,c; uniform float n,t;
    float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float puff(vec2 p,float s){ vec2 i=vec2(floor(p.x/s),0.); p.x=mod(p.x,s)-s*.5; float r=1e3; for(int k=0;k<4;k++){ float e=float(k); vec2 o=vec2((e-1.5)*.95,abs(e-1.5)<1.?.35:0.); r=min(r,length((p-o)*vec2(1.,1.25))-(.62+.25*h(i+e))); } return smoothstep(.06,-.06,max(r,-p.y-.28)); }
    void main(){ vec3 k=mix(b,a,clamp((q.y-1.)/11.,0.,1.)); vec2 g=floor(q*1.3); vec2 f=fract(q*1.3)-.5-(vec2(h(g),h(g+7.))-.5)*.7; k+=n*smoothstep(.09,.02,length(f))*step(.55,h(g+3.))*(.6+.4*sin(t*2.+h(g)*40.));
    k=mix(k,c,(.95-n*.5)*max(puff(q-vec2(t*.12,7.6),11.),puff((q-vec2(t*.08+5.,10.4))*1.2,13.))); gl_FragColor=vec4(k,1.); }` });
  const m = new THREE.Mesh(geo, mat); m.renderOrder = -5; m.frustumCulled = false; p.built.root.add(m); p.leave(() => { geo.dispose(); mat.dispose(); });
  let was = ''; p.each((_dt, t) => { u.t.value = t; const time = store.get().time; if (time === was) return; was = time; const l = SKY[time]; u.a.value.set(l[0]); u.b.value.set(l[1]); u.c.value.set(l[2]); for (const k of ['a', 'b', 'c'] as const) u[k].value.convertLinearToSRGB(); u.n.value = time === 'night' ? 1 : 0; });
}
/** What a panel can listen to. */
export class Ctl<T> { private subs = new Set<() => void>(); constructor(private s: T) {} get = (): T => this.s; sub = (f: () => void): (() => void) => { this.subs.add(f); return () => { this.subs.delete(f); }; }; set(n: Partial<T>): void { this.s = { ...this.s, ...n }; for (const f of this.subs) f(); } }
/** The little things every activity needs: shapes that are freed on leaving, and doing something a moment later. */
export function kit(p: Place): { make(parts: Part[], to?: THREE.Object3D): THREE.Group; drop(o: THREE.Object3D | null): void; later(secs: number, f: () => void): void } {
  const own = new Set<THREE.Object3D>(); const free = (o: THREE.Object3D): void => o.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }); const wait: { t: number; f: () => void }[] = [];
  p.leave(() => { for (const o of own) free(o); own.clear(); }); p.each((dt) => { for (const q of [...wait]) if ((q.t -= dt) <= 0) { wait.splice(wait.indexOf(q), 1); q.f(); } });
  return { make: (parts, to = p.built.root) => { const o = buildProp({ parts }); to.add(o); own.add(o); return o; }, drop: (o) => { if (!o) return; free(o); o.removeFromParent(); own.delete(o); }, later: (t, f) => { wait.push({ t, f }); } };
}
/** People who are far off the screen are not drawn, and those in the crowd are drawn simply. `here`: who has come at all. */
export function crowd(w: World, p: Place, list: Person[], here: (q: Person) => boolean = () => true): void {
  const all = p.people; const inn = (q: Person, on: boolean): void => { const i = all.indexOf(q); if (on && i < 0) all.push(q); else if (!on && i >= 0) all.splice(i, 1); }; p.leave(() => list.forEach((q) => inn(q, true)));
  p.each(() => { const x = w.focus?.at.x ?? w.me.x; for (const q of list) { inn(q, here(q)); q.doll.group.visible = Math.abs(q.x - x) < 7.5 && here(q); if (q.doll.group.visible) detail(q.doll.group, false); } });
}
