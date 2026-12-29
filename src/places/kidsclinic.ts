import * as THREE from 'three';
import * as snd from '../audio/clinic';
import { sfx } from '../audio/sfx';
import { kidOffer, KID_TOOLS, nextKid, VISITS } from '../game/kidsclinic';
import { kit } from '../game/guys';
import { fitLook, randomLook, START, type Look } from '../game/look';
import type { Part, TimeOfDay, Vec3 } from '../game/types';
import { store } from '../store';
import { viewMaterial } from '../view/openings';
import { paintVista } from '../view/vista';
import { coat, moreFloor } from '../world/clinic/coat';
import { ClinicHud } from '../world/clinic/hud';
import { forest } from '../world/clinic/mural';
import { Visit, type Site } from '../world/clinic/visit';
import type { Person } from '../world/person';
import { Play } from '../world/play';
import { PLACES, type PlaceCode } from '../world/world';

/** Who has been here since the game was opened. */
const past: string[] = [];
/** How tall everybody was, as small marks on the giraffe: they stay while the game is open. */
const marks: { y: number; c: string }[] = [];
const COLS = ['#e2766c', '#f0a03c', '#5fa86c', '#4f93c8', '#9a78cc', '#e88ab0'];
const pick = <T,>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)]!;

const code: PlaceCode = (w, p) => {
  const g = new Play(w, p); const { fx } = g; const hud = new ClinicHud(w); const all: Visit[] = []; let cur: Visit | null = null; hud.root.classList.add('kids'); const dress = coat(w, p); moreFloor(p); g.later(0.8, dress); g.later(2.5, dress);
  const { w: W, d: D, h: H } = p.def.room!; const BACK = -D / 2;

  // ---------- the painted forest, and the garden behind the arch ----------
  const sheet = (tw: number, th: number): THREE.PlaneGeometry => { const q = new THREE.PlaneGeometry(tw, th); q.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(16).fill(255), 4, true)); return q; };
  const wall = document.createElement('canvas'); wall.width = 1408; wall.height = 480; forest(wall); const wt = g.keep(new THREE.CanvasTexture(wall)); wt.colorSpace = THREE.NoColorSpace; wt.anisotropy = 4; const mural = g.add(new THREE.Mesh(sheet(W - 0.02, H - 0.55), g.keep(viewMaterial(wt)))); mural.position.set(0, 0.55 + (H - 0.55) / 2, BACK + 0.012);
  const NX = 2.35; const R = 1.025; const AY = 1.55; const shape = new THREE.Shape(); shape.moveTo(-R, 0.45 - AY); shape.lineTo(R, 0.45 - AY); shape.lineTo(R, 0); shape.absarc(0, 0, R, 0, Math.PI, false); const ag = new THREE.ShapeGeometry(shape, 22); const P = ag.getAttribute('position'); const uv = ag.getAttribute('uv'); for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) / (R * 2) + 0.5, (P.getY(i) - (0.45 - AY)) / (AY - 0.45 + R)); ag.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(P.count * 4).fill(255), 4, true));
  const cv = document.createElement('canvas'); const map = g.keep(new THREE.CanvasTexture(cv)); map.colorSpace = THREE.NoColorSpace; const pane = g.add(new THREE.Mesh(ag, g.keep(viewMaterial(map)))); pane.position.set(NX, AY, BACK + 0.022);
  let was: TimeOfDay | null = null; p.each(() => { const t = store.get().time; if (t === was) return; const first = !was; was = t; paintVista(cv, 'city', t, 512, 520, 0.55); if (!first) map.dispose(); map.needsUpdate = true; });

  // ---------- the giraffe and its marks ----------
  const GX = -2.95; const GZ = BACK + 0.12; const flags: THREE.Object3D[] = [];
  const show = (m: (typeof marks)[number], jump = false): void => { const o = g.make([{ s: 'box', d: [0.17, 0.012, 0.012], p: [0, -0.006, 0], c: m.c, r: 0.004 }, { s: 'flat', shape: 'star', d: [0.06, 0.06, 0.012], p: [0.115, -0.03, 0], c: m.c, n: 3 }]); o.position.set(GX + 0.09, m.y, GZ + 0.022); flags.push(o); if (jump) fx.jump(o, 0.5); };
  marks.forEach((m) => show(m)); const mark = (y: number): void => { const m = { y, c: COLS[marks.length % COLS.length]! }; if (flags.length > 7) { g.drop(flags.shift()!); } marks.push(m); if (marks.length > 8) marks.shift(); show(m, true); sfx.sparkle(); };

  // ---------- children ----------
  const couch = { x: -0.55, z: -1.45, y: 0.675 };
  const site: Site = { couch, seat: [couch.x + 0.12, couch.y, couch.z + 0.16], front: [couch.x + 0.14, couch.z + 0.98], beside: [couch.x - 1.22, couch.z + 0.80], door: [3.3, 1.05], mate: [couch.x + 1.36, couch.z + 0.52], tall: [GX + 0.02, GZ + 0.34], mark, crayon: true, pics: KID_TOOLS, offer: kidOffer };
  const call = (): void => { if (cur) return; const plan = nextKid(past); past.push(plan.trouble.id); if (past.length > 40) past.shift(); begin(plan); };
  const begin = (plan: ReturnType<typeof nextKid>): void => {
    const v = new Visit(g, w, hud, plan, () => { /* no light box here */ }, (again) => { if (cur === v) { cur = null; w.busy = false; } if (again) g.later(0.35, call); }, site); cur = v; all.push(v); w.busy = true;
    w.grab = { down: (q) => { v.down(q); return true; }, drag: (q) => v.drag(q), up: () => v.up(), tap: (q) => { v.tap(q); return true; } }; dress(); void v.start();
  };
  p.on('next', call); p.each((dt) => { for (const v of [...all]) { v.tick(dt); if (v.gone) all.splice(all.indexOf(v), 1); } });
  if (import.meta.env.DEV) (window as unknown as { clinic: unknown }).clinic = { begin, call, cur: () => cur, all, troubles: VISITS };
  p.on('out', () => { if (PLACES.includes('hospital')) w.go('hospital.kids'); else w.go('street'); });

  // ---------- two who build a tower, and somebody who reads to them ----------
  const T: Vec3 = [-2.95, 0.444, 0.95]; const kids: Person[] = []; const lady = (): Look => ({ ...randomLook(START), guy: 0, sticker: 0, mark: 0 });
  const small = (look: Partial<Look>, wear: string[], x: number, face: number, k: number): void => g.join(fitLook({ ...lady(), ...look, eyeSize: 3, lips: 0, shadow: 0, liner: 0, blush: 1 }), kit(wear), [x, T[2]], face, (q) => { q.doll.group.scale.setScalar(k); q.doll.big = 1.14; q.sit([x, 0.27, T[2]], face, 'work'); kids.push(q); });
  small({ skin: 8, hair: 17, tex: 3, hairCol: 1, eyeCol: 1 }, ['stripe-tee:1', 'short-overalls:1', 'sneakers:2'], T[0] - 0.62, 90, 0.62); small({ skin: 2, hair: 4, tex: 1, hairCol: 6, eyeCol: 4, freckles: 2 }, ['tie-dye-tee:1', 'cycling-shorts:1', 'high-tops:1'], T[0] + 0.62, -90, 0.66);
  let reader: Person | null = null; g.join(fitLook({ ...lady(), skin: 5, hair: 13, tex: 1, hairCol: 21, hairCol2: 21, fade: 0 }), kit(['wrap-blouse:3', 'culottes:2', 'slim-loafers:2', 'reading-glasses:1']), [NX + 0.45, BACK + 1.1], 0, (q) => { reader = q; q.sit([NX + 0.42, 0.55, BACK + 0.62], -8, 'phone'); const b = g.make([{ s: 'box', d: [0.13, 0.17, 0.012], p: [-0.066, -0.06, 0], e: [0, 14, 0], c: '#e08d87', r: 0.004 }, { s: 'box', d: [0.13, 0.17, 0.012], p: [0.066, -0.06, 0], e: [0, -14, 0], c: '#e08d87', r: 0.004 }], null); q.doll.give(b); });
  const BL: Part[][] = COLS.slice(0, 5).map((c, i) => [{ s: i % 2 ? 'cyl' : 'box', d: i % 2 ? [0.036, 0.055] : [0.075, 0.055, 0.06], p: [0, 0, 0], c, n: 18, ...(i % 2 ? {} : { r: 0.008 }) } as Part, ...(i === 4 ? [{ s: 'cone', d: [0.045, 0.06], p: [0, 0.055, 0], c: '#f0c15c', n: 14 } as Part] : [])]);
  const blocks = BL.map((b, i) => { const o = g.make(b); o.position.set(T[0] - 0.2 + i * 0.1, T[1], T[2] + 0.17); return o; }); const from = blocks.map((b) => b.position.clone()); let high = 0; let next = 1.5; let fall = -1; const v0 = blocks.map(() => new THREE.Vector3());
  const add = (): void => { if (fall >= 0) return; const b = blocks[high]; if (!b) { fall = 0; blocks.forEach((_, i) => v0[i]!.set((Math.random() - 0.5) * 0.35, 0.2 + i * 0.12, (Math.random() - 0.3) * 0.3)); kids.forEach((q) => { w.say(q, pick([['laugh'], ['Boom', 'laugh']]), 1.3); }); if (!cur) sfx.giggle(); return; } high++; b.userData.to = new THREE.Vector3(T[0] + (Math.random() - 0.5) * 0.012, T[1] + (high - 1) * 0.055, T[2]); b.userData.k = 0; };
  p.each((dt) => {
    if ((next -= dt) < 0) { next = 1.6 + Math.random() * 1.6; add(); }
    if (fall >= 0) { fall += dt; blocks.forEach((b, i) => { const u = v0[i]!; u.y -= dt * 2.4; b.position.addScaledVector(u, dt); const fl = T[1]; if (b.position.y < fl) { b.position.y = fl; u.y = Math.abs(u.y) * 0.3; u.x *= 0.8; u.z *= 0.8; } b.rotation.z += u.x * dt * 14; }); if (fall > 1.4) { blocks.forEach((b, i) => { b.userData.to = from[i]!.clone(); b.userData.k = 0; b.rotation.z = 0; }); fall = -1; high = 0; next = 1.4; } }
    else for (const b of blocks) if (b.userData.to) { b.userData.k = Math.min(1, (b.userData.k as number) + dt * 2.2); const k = b.userData.k as number; b.position.lerp(b.userData.to as THREE.Vector3, k * k); b.position.y = Math.max(b.position.y, (b.userData.to as THREE.Vector3).y) + Math.sin(k * Math.PI) * 0.02; if (k >= 1) { b.position.copy(b.userData.to as THREE.Vector3); b.userData.to = null; } }
  });
  p.on('build', () => { next = 0.1; w.me.act('work', 1.2); sfx.pop(); if (high >= 3) w.say(w.me, ['s-wow'], 1.4); else w.say(kids[0] ?? w.me, ['?', 's-star'], 1.4); });

  const seen = new THREE.Vector3(); p.each(() => { for (const q of reader ? [reader, ...kids] : kids) { seen.set(q.x, 0.5, q.z).project(w.cam as unknown as THREE.Camera); q.doll.group.visible = !cur || (seen.z < 1 && Math.abs(seen.x) < 1.35 && Math.abs(seen.y) < 2); } }); // nobody is drawn who is out of the picture during a visit

  // ---------- bubbles, birds, the owl, the train ----------
  const tube = g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 1.6, 28, 1, true), g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, k: { value: 0 } }, vertexShader: 'varying vec2 u; varying float f; void main(){ u=uv; vec4 p=modelViewMatrix*vec4(position,1.); vec3 n=normalize(normalMatrix*normal); f=1.-abs(dot(n,normalize(-p.xyz))); gl_Position=projectionMatrix*p; }',
    fragmentShader: 'uniform float t,k; varying vec2 u; varying float f; float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } void main(){ vec3 c=mix(vec3(.63,.88,.93),mix(vec3(.98,.80,.86),vec3(.80,.90,.72),.5+.5*sin(t*.25)),.35+.35*sin(u.y*3.-t*.4)); float b=0.; for(int i=0;i<3;i++){ float s=float(i); vec2 q=vec2(u.x*(9.+s*3.),u.y*(7.+s*2.)-t*(.55+s*.22)*(1.+k)); vec2 id=floor(q); vec2 r=fract(q)-.5; r.x*=.75; float a=h(id+s*7.); if(a>.45){ float R=.12+.22*fract(a*9.); vec2 o=vec2(.16*sin(t*2.+a*20.),0.); float d=length(r-o); b+=smoothstep(R,R-.05,d)*(.25+.75*smoothstep(R-.14,R-.02,d)); } } gl_FragColor=vec4(mix(c,vec3(1.),min(1.,b)*.85),.34+.35*f+.4*min(1.,b)); }' })))); tube.position.set(3.72, 1.06, -0.72); tube.renderOrder = 3;
  const swim = g.make([0, 1, 2].flatMap((i): Part[] => { const c = ['#f2935c', '#f4c64e', '#e88ab0'][i]!; const a = i * 2.1; const y = i * 0.42 - 0.5; const [x, z] = [Math.cos(a) * 0.07, Math.sin(a) * 0.07]; return [{ s: 'ball', d: [0.016, 0.024, 0.034], p: [x, y, z], e: [0, -a * 57.3, 0], c, n: 9 }, { s: 'ball', d: [0.005, 0.022, 0.016], p: [x + Math.sin(a) * 0.040, y + 0.002, z - Math.cos(a) * 0.040], e: [0, -a * 57.3, 0], c, n: 6 }]; })); swim.position.set(3.72, 1.1, -0.72);
  let rush = 0; const mob = p.built.props.get('mobile'); const owl = p.built.props.get('owl'); let spin = 0; let hoot = 0; let hoots = 0;
  p.each((dt, t) => { const u = tube.material.uniforms; rush = Math.max(0, rush - dt * 0.5); u.t!.value += dt * (1 + rush); u.k!.value = 0; swim.rotation.y = t * 0.5 + Math.sin(t * 0.7) * 0.4; swim.position.y = 1.1 + Math.sin(t * 0.8) * 0.05; if (mob) { spin = Math.max(0, spin - dt * 1.2); mob.rotation.y += dt * (0.12 + spin); mob.rotation.z = Math.sin(t * 0.9) * 0.02 * (1 + spin); } if (owl) { hoot = Math.max(0, hoot - dt); owl.rotation.y = hoot > 0 ? Math.sin(hoot * 5) * 0.9 : Math.sin(t * 0.5) * 0.25; owl.scale.y = 1 + Math.sin(t * 2.2) * 0.02 + (hoot > 0 ? Math.abs(Math.sin(hoot * 6)) * 0.12 : 0); } });
  p.on('tube', () => { rush = 3; sfx.bubbles(); for (let i = 0; i < 5; i++) g.later(i * 0.16, () => { snd.bone(i + 1); fx.burst([3.72, 1.9, -0.6], { n: 5, up: 0.7, out: 0.4, fall: -0.2, secs: 1.4, size: 0.05, cols: ['#dff3ff', '#ffd6e2', '#ffffff'], ring: true }); }); });
  p.on('mobile', () => { spin = 4; [0, 2, 4, 5, 7].forEach((n, i) => snd.bone(n, i * 0.13)); fx.burst([1.15, 2.5, -0.15], { n: 14, up: 0.3, out: 0.8, fall: 0.8, secs: 1.4, size: 0.05 }); });
  p.on('owl', () => { hoot = 1.3; hoots++; for (const [f, d] of [[392, 0], [330, 0.32], [330, 0.62]] as const) g.later(d, () => snd.hoot(f)); fx.burst([-1.27, 2.6, BACK + 0.6], { n: 6, up: 0.4, out: 0.4, fall: 0.7, secs: 1.1, size: 0.05, cols: ['#f6e6cd', '#c8a07a'] }); if (hoots % 3 === 0) { w.say(w.me, ['s-wow', 'heart'], 1.6); fx.burst([-1.27, 2.6, BACK + 0.7], { n: 30, up: 1.4, out: 1.2, fall: 1.6, secs: 1.5, size: 0.06 }); } });
  p.on('tall', () => { fx.jump(p.built.props.get('giraffe'), 0.03); snd.boing(0.8); w.say(w.me, ['x-cl-giraffe', flags.length ? 's-star' : 'heart'], 1.6); }); p.on('toys', () => { [523, 659].forEach((f, i) => g.later(i * 0.22, () => snd.hoot(f * 0.9))); fx.jump(p.built.props.get('toys'), 0.02); fx.burst([-3.9, 1.1, -0.9], { n: 9, up: 0.9, out: 0.2, fall: -0.2, secs: 1.4, size: 0.06, cols: ['#ffffff', '#f3efe6'] }); w.say(w.me, ['s-train', 'heart'], 1.6); });
  p.on('nook', () => { sfx.shuffle(); const q = reader; w.me.sit([NX - 0.35, 0.55, BACK + 0.62], 8); if (q) w.say(q, pick([['book', 'x-cl-fox', 't-forest'], ['book', 's-moon', 's-star'], ['book', 't-castle', 'x-cl-frog']]).filter((n) => n !== 't-forest'), 2.6); });

  p.leave(() => { for (const v of all) v.free(); all.length = 0; cur = null; w.busy = false; w.grab = null; w.me.doll.tune = null; for (const q of [reader, ...kids]) q?.doll.give(null); hud.gone(); if (import.meta.env.DEV) delete (window as unknown as { clinic?: unknown }).clinic; });
 
};
export default code;
