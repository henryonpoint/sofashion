import * as THREE from 'three';
import type { Outfit } from '../../../game/outfit';
import type { Season } from '../../../game/types';
import { store } from '../../../store';
import { toyMaterial, world as light } from '../../../view/material';
import type { Frame } from '../../../view/poses';
import type { Play } from '../../play';
import type { Neighbour } from '../../neighbours';
import type { Place, World } from '../../world';

/** What the tea house and the bath house share: rooms with a garden behind them. Indoors the evening is warm; what is outside gets its own blue night here. */
export const inner = (): THREE.ShaderMaterial => toyMaterial({ town: true });
export function outer(g: Play): THREE.ShaderMaterial { const m = g.keep(toyMaterial({ out: true, town: true })); m.fragmentShader = m.fragmentShader.replace('/*CAR-LIGHT*/', 'c = mix(c, base * vec3(0.44, 0.44, 0.74) * (0.62 + 0.38 * l) + glow / (vec3(1.0) + glow * 1.5) * base * 1.35, uNight * 0.92); if (kd == 4) c = mix(c, base * vec3(1.0, 0.82, 0.86) * (0.60 + 0.42 * smoothstep(5.6, 1.2, vW.y)), uNight * 0.75);'); return m; }
/** Petals, leaves, snow or fireflies in a box behind (or around) the house. [x0,y0,z0,x1,y1,z1] */
export function falling(g: Play, s: Season, box: [number, number, number, number, number, number], n: number): void {
  if (s === 'summer') return; const p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = Math.random(); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: light.uTime, uNight: light.uNight, px: { value: 800 }, a: { value: new THREE.Vector3(...box.slice(0, 3)) }, b: { value: new THREE.Vector3(...box.slice(3)) }, col: { value: new THREE.Color(s === 'winter' ? '#ffffff' : s === 'spring' ? '#ffc2da' : '#ee8a4a') }, big: { value: s === 'winter' ? 0.075 : 0.085 }, sp: { value: s === 'winter' ? 0.5 : 0.36 } },
    vertexShader: 'uniform vec3 a,b; uniform float uTime,px,big,sp; void main(){ float t=fract(position.y-uTime*sp*(.6+.5*position.x)/(b.y-a.y)); vec3 q=vec3(mix(a.x,b.x,position.x),mix(a.y,b.y,t),mix(a.z,b.z,position.z)); q.x+=sin(uTime*.7+position.z*30.)*.35; vec4 v=viewMatrix*vec4(q,1.); gl_Position=projectionMatrix*v; gl_PointSize=px*2.166*big*(.6+.7*position.z)/-v.z; }', fragmentShader: 'uniform vec3 col; uniform float uNight; void main(){ float d=length((gl_PointCoord-.5)*vec2(1.,1.35)); if(d>.5) discard; gl_FragColor=vec4(col*mix(1.,.72,uNight),(1.-smoothstep(.34,.5,d))*.9); }' }));
  const o = g.add(new THREE.Points(q, m)); o.frustumCulled = false; o.renderOrder = 3; o.onBeforeRender = (r) => { m.uniforms.px!.value = r.domElement.height; };
}
/** The sky behind the house: a soft gradient of the hour, a moon and stars at night. */
export function heaven(g: Play, x: number, y: number, z: number, w: number, h: number): void {
  const m = g.keep(new THREE.ShaderMaterial({ depthWrite: false, uniforms: { uNight: light.uNight }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform float uNight; varying vec2 v; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } void main(){ vec3 day=mix(vec3(.93,.97,1.),vec3(.45,.75,.97),smoothstep(.15,1.,v.y)); vec3 dusk=mix(vec3(1.,.80,.62),vec3(.62,.50,.84),smoothstep(.1,.9,v.y)); vec3 dark=mix(vec3(.42,.33,.66),vec3(.09,.08,.26),smoothstep(.05,.85,v.y)); vec3 c=uNight<.55?mix(day,dusk,uNight/.55):mix(dusk,dark,(uNight-.55)/.45); vec2 q=v*vec2(${(w * 1.6).toFixed(1)},${(h * 1.6).toFixed(1)}); vec2 i=floor(q); float s=step(.93,h(i))*smoothstep(.12,.0,length(fract(q)-.5)); c+=s*smoothstep(.8,1.,uNight)*(.4+.6*h(i+3.))*smoothstep(.3,.6,v.y); gl_FragColor=vec4(c,1.); }` }));
  const o = g.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), m)); o.position.set(x, y, z); o.renderOrder = -20; o.frustumCulled = false;
}
/** Kneeling on a mat with her feet under her. */
export function kneel(f: Frame): void {
  f.sit = 1; f.hip[1] = -0.268; f.hip[2] = -0.03; f.r.hips = [0.02, 0, 0]; f.leg.forEach((l) => { l.p = [-0.01, 0.028, -0.115]; l.k = [0.12, 0.2, 1]; l.free = true; l.r = [1.2, 0]; });
}
export const kneelWith = (more: (f: Frame, t: number) => void) => (f: Frame, t: number): void => { kneel(f); more(f, t); };
const quiet = (): void => { /* not on this device: they stay as they are */ };
/** What everybody wears while they are in this place: she, and whoever comes in or came along. `her` and `them` may answer null for "as you are". They get their own things back when she leaves. */
export function lent(w: World, p: Place, her: () => Outfit | null, them: (own: Outfit, guy: boolean, i: number, n?: Neighbour) => Outfit | null, away = false): { again(): void; all(): void } {
  const seen = new Map<Neighbour, string>(); let wait = 0; let mine = ''; let gone = false; const again = (): void => { const o = her(); mine = JSON.stringify(o); void w.dress().catch(quiet); };
  // Whoever asks for her own clothes meanwhile (the closet, for example) gets what is worn here.
  w.dress = async (): Promise<void> => { await w.me.doll.dress(store.me.look, her() ?? store.me.outfit); };
  const all = (): void => { let i = 0; for (const n of w.life.here) { const k = i++; const now = JSON.stringify(them({}, false, k, n)); if (seen.get(n) === now) continue; seen.set(n, now); n.ready(true); if (away) n.p.doll.group.visible = false; /* nobody is seen changing: they show again once they are dressed */ void w.life.wear(n, (look, own) => them(own, !!look.guy, k, n) ?? own).catch(() => { n.p.doll.group.visible = true; }); } };
  let first = true; p.each((dt) => { if (gone || (wait -= dt) > 0) return; wait = 0.4; all(); if (first ? !w.busy : JSON.stringify(her()) !== mine) { first = false; again(); } }); again();
  p.leave(() => { gone = true; delete (w as Partial<World>).dress; void w.dress().catch(quiet); for (const n of seen.keys()) { n.ready(false); void w.life.wear(n, null).catch(quiet); } }); return { again, all };
}
export const noShoes = (o: Outfit): Outfit => { const { shoes: _off, ...rest } = o; return rest; };
