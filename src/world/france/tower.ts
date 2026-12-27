import * as THREE from 'three';
import { world as light } from '../../view/material';

/** The tower as a real lattice: every bar is a thin box, and all of them are one shape. Heights are 0 to 1 here, and grow with `h`. */
const out = (y: number): number => Math.max(0.0125, 0.2 * Math.exp(-3.55 * y) + (y < 0.06 ? 0.012 * (1 - y / 0.06) : 0)); // outer edge of the legs
const inn = (y: number): number => { const w = out(y) - 0.081 * Math.exp(-2.25 * y); return y > 0.5 ? 0 : Math.max(0, w); }; // inner edge: they meet halfway up
type V = [number, number, number];
const DECKS = [0.176, 0.352, 0.862];

class Iron {
  pos: number[] = []; nor: number[] = []; tone: number[] = []; private a = new THREE.Vector3(); private b = new THREE.Vector3(); private u = new THREE.Vector3(); private w = new THREE.Vector3();
  private quad(p: THREE.Vector3[], k: number): void { const n = this.u.clone().subVectors(p[1]!, p[0]!).cross(this.w.clone().subVectors(p[2]!, p[0]!)).normalize(); for (const i of [0, 1, 2, 0, 2, 3]) { this.pos.push(...p[i]!.toArray()); this.nor.push(n.x, n.y, n.z); this.tone.push(k); } }
  /** A bar from p to q, r thick. `k` is how light its paint is. */
  bar(p: V, q: V, r: number, k = 1): void {
    const { a, b } = this; a.set(...p); b.set(...q); const d = new THREE.Vector3().subVectors(b, a); if (d.lengthSq() < 1e-9) return; const s = Math.abs(d.y) > d.length() * 0.96 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0); const x = new THREE.Vector3().crossVectors(d, s).normalize().multiplyScalar(r / 2); const z = new THREE.Vector3().crossVectors(x, d).normalize().multiplyScalar(r / 2);
    const c = (e: THREE.Vector3, i: number, j: number): THREE.Vector3 => e.clone().addScaledVector(x, i).addScaledVector(z, j); const l: [number, number][] = [[1, 1], [-1, 1], [-1, -1], [1, -1]]; for (let i = 0; i < 4; i++) { const [m, n] = [l[i]!, l[(i + 1) % 4]!]; this.quad([c(a, ...n), c(a, ...m), c(b, ...m), c(b, ...n)], k); }
  }
  box(w: number, h: number, d: number, x: number, y: number, z: number, k = 1): void { const P = (i: number, j: number, l: number): THREE.Vector3 => new THREE.Vector3(x + i * w / 2, y + j * h, z + l * d / 2); for (const f of [[[-1, 0, 1], [1, 0, 1], [1, 1, 1], [-1, 1, 1]], [[1, 0, -1], [-1, 0, -1], [-1, 1, -1], [1, 1, -1]], [[1, 0, 1], [1, 0, -1], [1, 1, -1], [1, 1, 1]], [[-1, 0, -1], [-1, 0, 1], [-1, 1, 1], [-1, 1, -1]], [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]], [[-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, 1]]] as V[][]) this.quad(f.map((q) => P(...q)), k); }
  /** The same on all four sides. */
  around(f: (at: (x: number, y: number, z: number) => V) => void): void { for (let i = 0; i < 4; i++) { const c = [1, 0, -1, 0][i]!; const s = [0, 1, 0, -1][i]!; f((x, y, z) => [x * c + z * s, y, -x * s + z * c]); } }
}

function build(): { pos: number[]; nor: number[]; tone: number[] } {
  const g = new Iron(); const step: number[] = [0.018]; let y = 0.018; // where the crossbars are: closer together where the legs are thin
  for (const top of [0.158, 0.336, 0.5]) { const from = y; const n = top === 0.158 ? 5 : top === 0.336 ? 7 : 7; for (let i = 1; i <= n; i++) { const q = i / n; y = from + (top - from) * (q * 1.12 - q * q * 0.12); step.push(y); } y = top; if (top < 0.5) { y = top === 0.158 ? 0.2 : 0.372; step.push(y); } }
  const legs = step.length; for (let i = 1; i <= 17; i++) step.push(0.5 + (0.862 - 0.5) * (i / 17));
  for (let i = 1; i < step.length; i++) {
    const a = step[i - 1]!; const b = step[i]!; const [oa, ob, ia, ib] = [out(a), out(b), inn(a), inn(b)]; const thick = 0.0052 * (1 - a * 0.42); const thin = 0.0027 * (1 - a * 0.25); const big = i < legs; const dark = 0.9;
    g.around((at) => {
      g.bar(at(oa, a, oa), at(ob, b, ob), thick); // the four outer edges
      if (big) for (const s of [-1, 1]) {
        g.bar(at(s * ia, a, oa), at(s * ib, b, ob), thick * 0.86); if (s > 0) g.bar(at(ia, a, ia), at(ib, b, ib), thick * 0.7, dark);
        // Crosses on the outer face of a leg, and lighter ones on its inner face.
        g.bar(at(s * oa, a, oa), at(s * ib, b, ob), thin); g.bar(at(s * ia, a, oa), at(s * ob, b, ob), thin); g.bar(at(s * ob, b, ob), at(s * ib, b, ob), thin * 1.15);
        if (b <= 0.2) { const m = (a + b) / 2; const om = out(m); const im = inn(m); g.bar(at(s * om, m, om), at(s * im, m, om), thin * 0.75); const c = (oa + ia) / 2; const d = (ob + ib) / 2; const e = (om + im) / 2; g.bar(at(s * c, a, oa), at(s * om, m, om), thin * 0.75); g.bar(at(s * c, a, oa), at(s * im, m, om), thin * 0.75); g.bar(at(s * om, m, om), at(s * d, b, ob), thin * 0.75); g.bar(at(s * im, m, om), at(s * d, b, ob), thin * 0.75); g.bar(at(s * e, m, om), at(s * d, b, ob), thin * 0.6); }
        g.bar(at(s * oa, a, ia), at(s * ib, b, ib), thin, dark); g.bar(at(s * ia, a, ia), at(s * ob, b, ib), thin, dark); g.bar(at(s * ob, b, ib), at(s * ib, b, ib), thin, dark);
      } else { g.bar(at(-oa, a, oa), at(ob, b, ob), thin); g.bar(at(oa, a, oa), at(-ob, b, ob), thin); g.bar(at(-ob, b, ob), at(ob, b, ob), thin); if (a < 0.72) g.bar(at(0, a, oa), at(0, b, ob), thin * 0.8); }
    });
  }
  // The round arches between the legs: two curves with struts between them, leaning with the face.
  g.around((at) => { const N = 18; const y0 = 0.052; const R = inn(y0); const top = 0.146; let p: [V, V] | null = null; for (let i = 0; i <= N; i++) { const t = Math.PI * i / N; const x = Math.cos(t); const s = Math.sin(t); const y1 = y0 + (top - y0) * s; const y2 = y0 + (top + 0.017 - y0) * s; const A = at(x * (R - 0.006), y1, out(y1) + 0.001); const B = at(x * (R + 0.011), y2, out(y2) + 0.001); if (p) { g.bar(p[0], A, 0.0042, 1.05); g.bar(p[1], B, 0.0042, 1.05); g.bar(i % 2 ? p[0] : p[1], i % 2 ? B : A, 0.0022); } g.bar(A, B, 0.0024); p = [A, B]; } });
  // Decks: a slab, a row of little arches under it and a railing above.
  DECKS.forEach((q, i) => {
    const w = out(q) + [0.017, 0.012, 0.0085][i]!; const t = [0.013, 0.009, 0.008][i]!; g.box(w * 2, t, w * 2, 0, q, 0, 1.12); g.box(w * 2 + 0.006, 0.003, w * 2 + 0.006, 0, q + t, 0, 1.25); if (i < 2) g.box(w * 1.94, 0.004, w * 1.94, 0, q - 0.022 / (i + 1), 0, 1.0);
    g.around((at) => { const n = [22, 14, 7][i]!; const d = 0.022 / (i + 1); const r = [0.011, 0.009, 0.009][i]!; for (let k = 0; k <= n; k++) { const x = (k / n * 2 - 1) * w * 0.985; if (i < 2) g.bar(at(x, q - d, w * 0.97), at(x, q, w * 0.97), 0.0022, 0.95); g.bar(at(x, q + t, w * 0.99), at(x, q + t + r, w * 0.99), 0.0016, 1.1); } g.bar(at(-w * 0.99, q + t + r, w * 0.99), at(w * 0.99, q + t + r, w * 0.99), 0.0024, 1.2); });
  });
  // Rooms on the decks, the lantern on top, the mast; and stone feet.
  g.box(0.075, 0.018, 0.075, 0, 0.19, 0, 0.78); g.box(0.05, 0.014, 0.05, 0, 0.362, 0, 0.78); g.box(0.034, 0.022, 0.034, 0, 0.87, 0, 0.72); g.box(0.045, 0.004, 0.045, 0, 0.892, 0, 1.2); g.box(0.022, 0.014, 0.022, 0, 0.896, 0, 1.0);
  g.around((at) => { g.bar(at(0.011, 0.91, 0.011), at(0.0045, 0.932, 0.0045), 0.004); g.bar(at(0.0045, 0.932, 0.0045), at(0.002, 0.955, 0.002), 0.003); }); g.box(0.015, 0.006, 0.015, 0, 0.93, 0, 1.2); g.bar([0, 0.94, 0], [0, 1, 0], 0.0042, 1.1);
  for (const x of [-1, 1]) for (const z of [-1, 1]) { const m = (out(0) + inn(0)) / 2; g.box(0.103, 0.011, 0.103, x * m, 0, z * m, 1.75); g.box(0.09, 0.009, 0.09, x * m, 0.011, z * m, 1.65); }
  return g;
}

const vert = 'attribute float tone; varying vec3 n,w; varying float k,u; uniform float uTime,high,flip; void main(){ n=normal; k=tone; u=position.y; vec4 p=modelMatrix*vec4(position,1.); if(flip>.5){ p.x+=sin(p.y*2.3+uTime*1.5)*.11*min(1.,-p.y*.5); } w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }';
const frag = 'uniform vec3 uAmbient,uShade,uHazeCol; uniform float uNight,uTime,spark,flip; uniform vec4 tint; uniform vec3 uSun; varying vec3 n,w; varying float k,u; void main(){ float d=dot(normalize(n),normalize(uSun)); vec3 c=mix(vec3(.60,.43,.33),vec3(.80,.62,.49),smoothstep(0.,.9,u))*k; c=min(c,vec3(1.,.96,.89)); c*=mix(uShade*.93,vec3(1.1),smoothstep(-.25,.7,d))*uAmbient; c=mix(c,uHazeCol,.1);' +
  // At night lamps inside throw gold on every bar, brighter low down and under each deck.
  'float up=.62+.3*smoothstep(.35,0.,u)+.34*exp(-abs(u-.165)*26.)+.3*exp(-abs(u-.34)*30.)+.4*exp(-abs(u-.87)*24.); vec3 gold=mix(vec3(1.,.56,.18),vec3(1.,.83,.45),clamp(up*.8-n.y*.25-.2+(1.-k)*.3,0.,1.))*up*1.12; gold=mix(gold,tint.rgb*dot(gold,vec3(.5,.42,.2))*1.15,tint.a); float on=smoothstep(.3,1.,uNight)*.95+.42*step(.3,uNight)*(1.-smoothstep(.3,1.,uNight)); c=mix(c,gold*min(k,1.1),on); c+=spark*vec3(.10,.09,.07); gl_FragColor=vec4(mix(c,uHazeCol*.8,flip*.35),1.); }';
const dots = 'attribute float s; varying float a,big; uniform float uTime,spark,px,h; void main(){ vec4 p=viewMatrix*modelMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; float t=uTime*(2.4+s*2.)+s*91.; float f=fract(t); float on=step(.62,fract(sin(floor(t)*12.9+s*78.2)*437.5)); a=on*spark*sin(f*3.1416); big=s; gl_PointSize=clamp(a*(.16+.2*fract(s*7.))*h*.0581*px*2.2/-p.z,0.,60.); }';
const star = 'varying float a,big; uniform float uNight; void main(){ if(a<.02) discard; vec2 p=gl_PointCoord-.5; float d=length(p); float r=smoothstep(.5,.0,d)*.35+smoothstep(.16,.05,d)+smoothstep(.05,.0,abs(p.x))*smoothstep(.5,.0,abs(p.y))+smoothstep(.05,.0,abs(p.y))*smoothstep(.5,.0,abs(p.x)); gl_FragColor=vec4(mix(vec3(1.,.95,.78),vec3(1.),step(.6,big))*r*a*mix(.75,1.,uNight),1.); }';

/** The lever upstairs: while it is on, the lights go on glittering. */
export const lever = { on: false, /** The color of the lights; the last number is how much of it, 0 is gold. */ tint: { value: new THREE.Vector4(1, 0.8, 0.4, 0) } };
export interface Tower { group: THREE.Group; /** Points of light all over it for some seconds. */ glitter(secs: number): void; readonly on: number; step(dt: number): void; dispose(): void }
/** A tower `h` metres high on a square foot. `mirror`: also the picture of it in the water, `mirror` metres above the ground (so below it). */
export function makeTower(h: number, o: { mirror?: number; beam?: boolean; /** Always lit, whatever the time is. */ lit?: boolean } = {}): Tower {
  const all0 = { ...light, tint: lever.tint, ...(o.lit ? { uNight: { value: 1 } } : {}) };
  const q = build(); const cut = (keep: (i: number) => boolean): THREE.BufferGeometry => { const l: [number[], number[], number[]] = [[], [], []]; for (let i = 0; i < q.tone.length; i += 3) if (keep(i)) { l[0].push(...q.pos.slice(i * 3, i * 3 + 9)); l[1].push(...q.nor.slice(i * 3, i * 3 + 9)); l[2].push(...q.tone.slice(i, i + 3)); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(l[0], 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(l[1], 3)); o.setAttribute('tone', new THREE.Float32BufferAttribute(l[2], 1)); o.computeBoundingSphere(); return o; };
  const geo = cut((i) => q.nor[i * 3 + 2]! > -0.25); // the back of a bar is never seen
  const spark = { value: 0 }; const mat = (flip: number): THREE.ShaderMaterial => new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: { ...all0, spark, flip: { value: flip } } }); const group = new THREE.Group(); const junk: { dispose(): void }[] = [geo];
  const m1 = mat(0); junk.push(m1); const iron = new THREE.Mesh(geo, m1); iron.scale.setScalar(h); group.add(iron);
  if (o.mirror !== undefined) { const m2 = mat(1); junk.push(m2); const low = cut((i) => q.nor[i * 3 + 2]! > 0.2 && q.pos[i * 3 + 2]! > 0 && q.pos[i * 3 + 1]! < 0.42); junk.push(low); const r = new THREE.Mesh(low, m2); r.scale.set(h, -h, h); r.position.y = o.mirror * 2; r.renderOrder = -3.5; group.add(r); }
  // Lamps sit on the bars, so the glitter draws the tower by itself.
  const n = 520; const at = new Float32Array(n * 3); const s = new Float32Array(n); const all = q.pos.length / 3; let i = 0; for (let j = 0; i < n && j < n * 20; j++) { const v = Math.floor(((j * 0.61803) % 1) * all) * 3; const z = q.pos[v + 2]!; const y = q.pos[v + 1]!; if (z < -0.01 || y < 0.03 || (y < 0.2 && j % 3)) continue; at.set([q.pos[v]!, y, z], i * 3); s[i++] = (i * 0.7548) % 1; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(at.slice(0, i * 3), 3)); pg.setAttribute('s', new THREE.BufferAttribute(s.slice(0, i), 1)); const pm = new THREE.ShaderMaterial({ vertexShader: dots, fragmentShader: star, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...all0, spark, px: { value: 800 }, h: { value: h } } }); const pts = new THREE.Points(pg, pm); pts.scale.setScalar(h); pts.renderOrder = 5; pts.visible = false; pts.onBeforeRender = (r) => { pm.uniforms.px!.value = r.domElement.height; }; group.add(pts); junk.push(pg, pm);
  // A warm glow around it, and the turning light on top.
  const gm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...all0 }, vertexShader: 'varying vec2 v; void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float uNight; uniform vec4 tint; varying vec2 v; void main(){ float y=v.y*.5+.5; float w=.13+.55*exp(-y*3.2); float d=abs(v.x)/w; float a=exp(-d*d*1.6)*(1.-smoothstep(.72,1.,y))*smoothstep(0.,.05,y); gl_FragColor=vec4(mix(vec3(1.,.55,.22),tint.rgb*.8,tint.a)*a*.34*uNight,1.); }' }); const gg = new THREE.PlaneGeometry(h * 0.85, h * 1.12).translate(0, h * 0.53, -h * 0.21); const glow = new THREE.Mesh(gg, gm); glow.renderOrder = -2; group.add(glow); junk.push(gg, gm);
  const beam = new THREE.Group(); if (o.beam !== false) { const L = h * 2.6; const bg = new THREE.BufferGeometry(); const p: number[] = []; const e: number[] = []; for (const d of [-1, 1]) for (const [a, b] of [[-1, 1]] as const) { p.push(0, 0, 0, d * L, a * L * 0.045, 0, d * L, b * L * 0.045, 0); e.push(1, 0, 0); } bg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); bg.setAttribute('e', new THREE.Float32BufferAttribute(e, 1)); const bm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { ...all0 }, vertexShader: 'attribute float e; varying float k; void main(){ k=e; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float uNight; varying float k; void main(){ gl_FragColor=vec4(vec3(1.,.93,.75)*k*k*.42*smoothstep(.6,1.,uNight),1.); }' }); const b = new THREE.Mesh(bg, bm); b.frustumCulled = false; b.renderOrder = 5; beam.add(b); beam.position.y = h * 0.905; group.add(beam); junk.push(bg, bm); }
  let left = 0;
  return { group, glitter: (t) => { left = Math.max(left, t); }, get on() { return spark.value; }, step: (dt) => { left = Math.max(0, left - dt); const want = left > 0 ? 1 : 0; spark.value += (want - spark.value) * Math.min(1, dt * 3); pts.visible = spark.value > 0.02; const n = all0.uNight.value; glow.visible = n > 0.2; beam.visible = n > 0.6; beam.rotation.y += dt * 0.5; }, dispose: () => { for (const j of junk) j.dispose(); group.removeFromParent(); } };
}
