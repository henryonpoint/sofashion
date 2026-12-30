import * as THREE from 'three';
import { sfx, tone } from '../../audio/sfx';
import type { TapDef } from '../../game/types';
import { store } from '../../store';
import type { Person } from '../person';
import type { Frame } from '../../view/poses';
import { detail } from '../lod';
import type { PetActor } from '../pet';
import type { Play } from '../play';
import { B, C, L, O } from '../rides/kit';
import { TABLES } from './hall';

// The same cat as on the campus. Once both parts are together: import { DEAN, DEAN_SIZE } from '../campus/dean' and drop these two lines.
const DEAN = { kind: 'cat' as const, name: 'Dean', col: 2, wear: ['collar:0'], ear: 0, tail: 1 }; const DEAN_SIZE = [1.5, 1.22, 1.3] as const;
/** A book is held before the chest, not before the face. */
export const reading = (q: Person): void => { q.doll.tune = (f: Frame): void => { if (q.doll.pose !== 'hold') return; const down = q.sitting ? 0.07 : 0.14; f.arm.forEach((a, i) => { a.h = [i ? 0.11 : 0.09, 0.752 - down, 0.235]; a.e = [0.85, -0.75, -0.3]; a.f = [-0.35, 0.12, 1]; a.n = [-1, 0.1, -0.35]; }); f.r.head[0] = 0.16; }; };
const SHADE = 0.27;
const LAMPS = TABLES.flatMap(([x, z]) => [[x - 0.75, z + 0.12], [x + 0.75, z + 0.12]] as [number, number][]);
const W = (id: string, col = 0): { id: string; col: number } => ({ id, col });
const FIRE = `precision highp float; varying vec2 u; uniform float t,k; float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
void main(){ vec2 p=vec2(u.x*2.-1.,u.y); float w=n(vec2(p.x*3.,p.y*2.6-t*1.9))*.6+n(vec2(p.x*6.,p.y*5.-t*3.1))*.4; p.x+=(w-.5)*.6*p.y; float s=1.-abs(p.x)*1.15-p.y*(1.05+.5*sin(p.x*9.+t*.7)*.5)-.12; float f=smoothstep(.0,.42,s+w*.42-.16)*smoothstep(1.,.7,p.y); if(f<.02) discard; vec3 c=mix(vec3(1.,.36,.10),vec3(1.,.70,.22),smoothstep(.2,.7,f)); c=mix(c,vec3(1.,.95,.68),smoothstep(.72,1.,f*(1.1-p.y*.6))); gl_FragColor=vec4(c,smoothstep(.02,.35,f)*k); }`;
/** An open book for reading in the hands. */
export const readable = (c: string): Parameters<Play['make']>[0] => [B(0.15, 0.015, 0.2, -0.076, -0.01, 0, c, { e: [0, 0, 8] }), B(0.15, 0.015, 0.2, 0.076, -0.01, 0, c, { e: [0, 0, -8] }), B(0.14, 0.012, 0.185, -0.072, 0.004, 0, '#fff6e2', { e: [0, 0, 8] }), B(0.14, 0.012, 0.185, 0.072, 0.004, 0, '#fff6e2', { e: [0, 0, -8] })];

/** Everything that lives in the reading room by itself: lamps, fire, the globe, students, the librarian, and Dean, the campus cat. */
export class Life {
  readonly lit: boolean[]; private pools: THREE.InstancedMesh; private cones: THREE.InstancedMesh; private shades: THREE.InstancedMesh; private fire: THREE.ShaderMaterial; private night = store.get().time !== 'day'; private spin = 0.12; private lights = TABLES.map(([x, z]) => ({ at: new THREE.Vector3(x, 1.35, z + 0.2), col: '#ffd58a', r: 3.4 })); private hearth = { at: new THREE.Vector3(10.6, 0.75, -4.9), col: '#ff9a4a', r: 4.6 }; private desk = { at: new THREE.Vector3(-7.4, 2.2, -1.2), col: '#ffd9a0', r: 3.6 };
  librarian: Person | null = null; readonly readers: Person[] = []; dean: PetActor | null = null; readonly nap: [number, number, number] = [-6.55, 1.02, -1.42]; private shh = 0; private pets = 0; private t = 0;
  constructor(private g: Play) {
    const { w, p } = g; this.lit = LAMPS.map(() => this.night);
    const glow = (soft: number): THREE.ShaderMaterial => g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: soft ? 'varying vec2 u; uniform float k; void main(){ float d=length(u-.5)*2.; gl_FragColor=vec4(vec3(1.,.72,.34)*k*pow(max(0.,1.-d),1.7),1.); }' : 'varying vec2 u; uniform float k; void main(){ gl_FragColor=vec4(vec3(1.,.80,.42)*k*u.y*u.y*.55,1.); }', uniforms: { k: { value: 0.6 } } }));
    const disc = new THREE.PlaneGeometry(1.5, 1.02); disc.rotateX(-Math.PI / 2); this.pools = g.add(new THREE.InstancedMesh(disc, glow(1), 8)); const cone = new THREE.CylinderGeometry(0.12, 0.3, 0.27, 18, 1, true); this.cones = g.add(new THREE.InstancedMesh(cone, glow(0), 8)); const shell = new THREE.SphereGeometry(0.17, 18, 8, 0, 6.2832, 0, 1.5); shell.scale(1, 0.75, 1); this.shades = g.add(new THREE.InstancedMesh(shell, g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying float h; varying float f; void main(){ h=1.-position.y/.128; vec4 q=viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.); f=abs(normalize(normalMatrix*normal).z); gl_Position=projectionMatrix*q; }', fragmentShader: 'varying float h; varying float f; void main(){ gl_FragColor=vec4(mix(vec3(.10,.42,.24),vec3(.62,.66,.26),h*h)*(.35+.65*f)*.62,1.); }' })), 8));
    for (const m of [this.pools, this.cones, this.shades]) { m.renderOrder = 4; m.frustumCulled = false; }
    this.fire = g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); }', fragmentShader: FIRE, uniforms: { t: { value: 0 }, k: { value: 1 } } })); for (const [x, z, s, r] of [[10.6, -5.5, 1, 0], [10.52, -5.42, 0.72, 0.2]] as const) { const m = g.add(new THREE.Mesh(new THREE.PlaneGeometry(0.98 * s, 0.86 * s), this.fire)); m.position.set(x, 0.16 + 0.43 * s, z); m.rotation.y = r; m.renderOrder = 3; }
    this.lamps(); p.on('lamp', (t) => { const i = Number(t.id[4]) * 2 + (t.id[5] === 'b' ? 1 : 0); this.lit[i] = !this.lit[i]; sfx.snap(); if (this.lit[i]) tone(880 + i * 60, 880 + i * 60, 0.4, 0.03); this.lamps(); if (this.lit.every(Boolean)) { sfx.sparkle(); w.say(w.me, ['lamp', 'heart'], 1.6); } });
    const globe = p.built.props.get('globe')!; const pick = [['whale', 'wave'], ['fq-pencil', 'question'], ['cat', 'crown'], ['s-cake', 'arrow'], ['umbrella', 'day-rain']]; let n = 0; p.on('globe', () => { this.spin = 9; sfx.whoosh(); g.later(1.5, () => w.say(new THREE.Vector3(8.75, 1.75, -2.6), pick[n++ % pick.length]!, 2)); });
    let flick = 1; p.on('fire', (t) => { sfx.shuffle(); flick = 1.5; g.fx.burst(g.fx.mid(t), { n: 16, cols: ['#ffb03a', '#ffe27a', '#ff7a4a'], up: 1.6, out: 0.4, fall: -0.4, size: 0.05, secs: 1.4 }); w.say(w.me, ['s-marsh', 'heart'], 1.8); w.me.act('hold', 1.6); });
    let look = 0; p.on('lady', (t) => { const l = [['s-moon', 'book'], ['x-lb-door', 'question'], ['s-moon', 'wow']]; sfx.ding(); w.say(new THREE.Vector3(t.at[0], 3.5, t.at[2]), l[look++ % 3]!, 2.4); g.fx.burst([t.at[0] + 0.15, 2.5, t.at[2] + 0.1], { n: 8, cols: ['#ffe9a8', '#7fd0d8'], up: 0.5, out: 0.3, fall: 0, size: 0.05, secs: 1.4 }); });
    p.on('stroll', (t) => { w.me.faceAngle(0); if (w.me.z < -5.4) { if (t.id === 'up3') { sfx.pop(); w.say(w.me, ['wow', 'heart'], 1.8); w.me.act('wave', 1.6); } else w.me.act('idle', 0.5); } });
    p.each((dt, t) => { this.t += dt; flick += (1 - flick) * dt; this.fire.uniforms.t!.value = t; this.hearth.r = 4.4 + Math.sin(t * 9) * 0.1 + Math.sin(t * 5.3) * 0.16; globe.rotation.y += this.spin * dt; this.spin += (0.12 - this.spin) * dt * 0.7; const now = store.get().time !== 'day'; if (now !== this.night) { this.night = now; this.lit.fill(now); this.lamps(); } if (this.t > 1) { this.t = 0; for (const q of this.readers) detail(q.doll.group, false, w.focus ? 0.8 : 1.25); } });
    this.people();
  }
  /** Which lamps shine: their cones, the light on the table, and the light in the room. */
  lamps(): void { const m = new THREE.Matrix4(); let n = 0; const y = 0.757; LAMPS.forEach(([x, z], i) => { if (!this.lit[i]) return; this.pools.setMatrixAt(n, m.makeTranslation(x, y + 0.006 + i * 0.0004, z)); this.cones.setMatrixAt(n, m.makeTranslation(x, y + 0.13, z)); this.shades.setMatrixAt(n++, m.makeTranslation(x, y + SHADE, z)); }); for (const q of [this.pools, this.cones, this.shades]) { q.count = n; q.visible = n > 0; q.instanceMatrix.needsUpdate = true; } const l = this.g.w.extraLamps; l.length = 0; l.push(this.hearth, this.desk); this.lights.forEach((q, i) => { if (this.lit[i * 2] || this.lit[i * 2 + 1]) l.push(q); }); }
  private people(): void {
    const { g } = this; const { w, p } = g; const box = (id: string, x: number, z: number, f: (t: TapDef) => void, act: string): void => { p.tap({ id, label: id === 'librarian' ? 'Librarian' : 'Student', at: [x, 0.3, z], box: [0.55, 1.4, 0.5], stand: id === 'librarian' ? [-7.4, -0.35] : [x < 0 ? x - 0.1 : x + 0.1, z + 2.0], act }); p.on(act, f); };
    g.join({ skin: 3, hair: 13, tex: 0, hairCol: 13, eyeCol: 3, lipCol: 6, mouth: 1, brow: 2, lash: 2 }, { top: W('cable-vest', 1), bottom: W('maple-kilt', 0), coat: W('letter-cardigan', 3), shoes: W('canvas-lows', 1), glasses: W('study-glasses', 2) }, [-7.4, -2.15], 0, (q) => { this.librarian = q; const mug = g.make([C(0.042, 0.085, 0, 0, 0, '#e8b04a', 12), O(0.028, 0.008, 0.058, 0.042, 0, '#e8b04a', 9)], null); let next = 5; p.each((dt) => { if ((next -= dt) > 0 || q.walking || q.doll.pose !== 'idle' || w.focus) return; next = 7 + Math.random() * 7; const k = Math.random(); if (k < 0.4) { q.doll.give(mug); q.act('hold', 3); g.later(3.2, () => q.doll.give(null)); } else if (k < 0.7) q.act('work', 3); else q.face(-6.5, 0); }); });
    const LINES = [['x-lb-shh', 'x-lb-dean'], ['book', 'heart', 'coffee'], ['x-lb-shh', 'music', 'silly'], ['x-lb-dean', 'crown'], ['x-lb-open', 'thumbs']]; box('librarian', -7.4, -2.15, () => { const q = this.librarian; if (!q) return; q.face(w.me.x, w.me.z); w.me.face(q.x, q.z); w.say(q, LINES[this.shh++ % LINES.length]!, 2.4); q.act(this.shh % 2 ? 'wave' : 'laugh', 1.6); sfx.pop(); }, 'librarian');
    const looks: [Parameters<Play['join']>[0], Parameters<Play['join']>[1], [number, number], string][] = [
      [{ skin: 9, hair: 8, tex: 3, hairCol: 1, eyeCol: 2, lipCol: 5, mouth: 1, lash: 3 }, { top: W('maple-sweatshirt', 0), bottom: W('campus-cord-skirt', 2), shoes: W('canvas-lows', 2), glasses: W('study-glasses', 0) }, [-1.5, -1.07], '#d69a43'],
      [{ guy: 1, skin: 5, hair: 1, tex: 1, hairCol: 2, eyeCol: 3, brow: 1, mouth: 1, lash: 0, shape: 1 }, { top: W('maple-hoodie', 2), bottom: W('corduroy-trousers', 0), shoes: W('retro-sneakers', 0) }, [3.4, -3.92], '#447f8e'],
      [{ skin: 1, hair: 6, tex: 1, hairCol: 9, eyeCol: 4, lipCol: 3, freckles: 2, mouth: 2, lash: 2 }, { top: W('cable-vest', 3), bottom: W('maple-kilt', 3), shoes: W('canvas-lows', 4) }, [-3.4, -3.92], '#8e2f4f'],
    ];
    const SAY = [['coffee', 'thumbs'], ['x-lb-b4', 'laugh'], ['sleep', 'x-lb-shh'], ['flower', 'book'], ['x-lb-dean', 'heart']]; let s = 0;
    looks.forEach(([look, outfit, [x, z], c], i) => g.join(look, outfit, [x, z], 0, (q) => { this.readers.push(q); this.seat.set(q, [x, 0.48, z]); q.sit([x, 0.48, z], 0); q.doll.pose = 'hold'; this.own.set(q, g.make(readable(c), null)); this.book(q); box(`reader${i}`, x, z, () => { w.me.face(x, z); w.say(q, SAY[s++ % SAY.length]!, 2.2); q.doll.pose = 'wave'; sfx.pop(); g.later(1.6, () => { if (q.doll.pose === 'wave') q.doll.pose = 'hold'; }); }, `reader${i}`); }));
    void w.pets.add({ id: 'lib-dean', ...DEAN, along: false }, this.nap, 40).then((a) => { if (!a) return; this.dean = a; a.rest = 'sleep'; a.doll.group.scale.multiply(new THREE.Vector3(...DEAN_SIZE)); });
    w.pets.onTap = (a) => { if (a !== this.dean) { w.pets.hello(a); return; } this.pets++; if (this.pets % 3) sfx.purr(); else sfx.meow(); a.doll.joy = 2; w.pets.burst(a.top, 'heart', 5); a.act({ pose: this.pets % 3 ? 'petted' : 'roll', secs: 2.4 }); w.say(a.top.clone().setY(a.top.y + 0.35), this.pets % 3 ? ['x-lb-dean', 'crown'] : ['fish', 'question'], 2); };
  }
  private own = new Map<Person, THREE.Object3D>(); private seat = new Map<Person, [number, number, number]>();
  /** Back to the chair and the book. */
  home(q: Person): void { const s = this.seat.get(q); if (!s) return; q.put([s[0], s[2]], 0); q.sit(s, 0); q.doll.pose = 'hold'; this.book(q); }
  /** A student takes up their own book again. */
  book(q: Person): void { reading(q); q.doll.give(this.own.get(q) ?? null); }
  /** Dean comes to where the work is. Cats do. */
  move(to: [number, number, number], face: number, rest: 'sleep' | 'sit' = 'sleep'): void { const a = this.dean; if (!a) return; a.put(to, face); a.rest = rest; }
}
/** A blanket over the lap, for long evenings. */
export const blanket = (c: string): Parameters<Play['make']>[0] => [B(0.5, 0.05, 0.42, 0, 0.12, 0.16, c, { r: 0.02, f: 'plaid' }), B(0.52, 0.42, 0.05, 0, -0.26, 0.36, c, { r: 0.02, f: 'plaid' })];
export const mug = (c: string): Parameters<Play['make']>[0] => [L([[0.001, 0], [0.04, 0], [0.046, 0.01], [0.048, 0.085], [0.043, 0.085], [0.04, 0.02], [0.001, 0.018]], c, 14), O(0.028, 0.008, 0.062, 0.042, 0, c, 9), C(0.043, 0.004, 0, 0.074, 0, '#7a4a30', 12), B(0.018, 0.014, 0.018, 0.01, 0.077, 0.008, '#fff6ee', { r: 0.004 }), B(0.018, 0.014, 0.018, -0.014, 0.077, -0.008, '#fff6ee', { r: 0.004 })];
export const steam = (g: Play, at: [number, number, number]): void => g.fx.burst(at, { n: 5, cols: ['#ffffff'], up: 0.35, out: 0.06, fall: -0.05, size: 0.05, secs: 1.8, soft: true });

