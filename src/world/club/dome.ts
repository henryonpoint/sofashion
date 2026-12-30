import * as THREE from 'three';
import type { Sound } from '../../game/club';
import { calm } from '../../view/calm';
import { world as light } from '../../view/material';
import type { Place, World } from '../world';

/** The dance club seen from the beach: a cut prism as big as a house, out in the sea, with a bridge of lights from the end of the pier. */
export const DOME = { x: -1.6, z: -23.2, r: 4.7, h: 5.6 }; const N = 12;
const FROM: [number, number] = [-11.45, -11.2];
type V = [number, number, number];
export function buildDome(): { root: THREE.Group; step(dt: number): void; dispose(): void } {
  const root = new THREE.Group(); const uni = { uNight: light.uNight, uSec: { value: 0 } }; const { r, h } = DOME; const pos: number[] = []; const bar: number[] = [];
  const ring = (k: number, y: number, o: number): V[] => Array.from({ length: N }, (_, i) => { const a = (i + o) / N * Math.PI * 2; return [Math.sin(a) * r * k, y * h, Math.cos(a) * r * k]; });
  const L = [ring(0.93, 0, 0), ring(1, 0.22, 0.5), ring(0.86, 0.60, 0), ring(0.44, 0.92, 0.5)]; const top: V = [0, h * 1.04, 0];
  // Every side is lit along its edges: `bar` says how far a point is from the three of them.
  const tri = (a: V, b: V, c: V): void => { pos.push(...a, ...b, ...c); bar.push(1, 0, 0, 0, 1, 0, 0, 0, 1); };
  for (let k = 0; k < 3; k++) for (let i = 0; i < N; i++) { const a = L[k]!; const b = L[k + 1]!; const j = (i + 1) % N; const odd = k % 2 === 1; if (odd) { tri(a[i]!, b[(i + 1) % N]!, b[i]!); tri(a[i]!, a[j]!, b[j]!); } else { tri(a[i]!, a[j]!, b[i]!); tri(a[j]!, b[j]!, b[i]!); } }
  for (let i = 0; i < N; i++) tri(L[3]![i]!, L[3]![(i + 1) % N]!, top);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('bar', new THREE.Float32BufferAttribute(bar, 3)); geo.computeVertexNormals();
  const hue = 'vec3 hue(float x){ return .5+.5*cos(6.2832*(x+vec3(0.,.33,.67))); } float soft(float x){ return smoothstep(0.,1.,x); }';
  const mat = new THREE.ShaderMaterial({ uniforms: uni, vertexShader: 'attribute vec3 bar; varying vec3 vB,vN,vW,vL; void main(){ vB=bar; vN=mat3(modelMatrix)*normal; vL=position; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `precision highp float; uniform float uNight,uSec; varying vec3 vB,vN,vW,vL; ${hue}
void main(){ vec3 N=normalize(vN),V=normalize(cameraPosition-vW); if(dot(N,V)<0.) N=-N; float e=min(vB.x,min(vB.y,vB.z)); float w=fwidth(e); float line=1.-smoothstep(.012,.012+w*1.5,e); vec3 R=reflect(-V,N),T=refract(-V,N,.66); float up=vL.y/${h.toFixed(1)};
 float a=N.x*.42+N.y*.30+T.y*.35+uSec*.018; vec3 rain=hue(a)*.75+.25; float fr=pow(1.-max(0.,dot(N,V)),2.);
 vec3 day=mix(vec3(.62,.80,.96),vec3(.97,.98,1.),soft(R.y*.7+.4)); day=mix(day,rain,.34+.16*sin(a*9.)); day+=.30*pow(max(0.,dot(R,normalize(vec3(.4,.6,.7)))),18.);
 vec3 dark=mix(vec3(.10,.07,.26),rain*.85,.30+.34*soft(1.-up)+.12*sin(uSec*.5+a*6.)); dark+=rain*.30*exp(-up*3.2)+fr*.25*rain;
 vec3 c=mix(day,dark,uNight); c=mix(c,mix(vec3(1.),hue(a+.12)*.4+.75,uNight*.6),line*(.65+.3*uNight)); gl_FragColor=vec4(c,1.); }` });
  const dome = new THREE.Mesh(geo, mat); root.add(dome);
  // Light: the door, the bridge, a colorful path on the water and slow beams at night, all in one mesh. kind: 0 plain, 1 beam, 2 on the water.
  const P: number[] = []; const C: number[] = []; const K: number[] = []; const quad = (a: V, b: V, c: V, d: V, col: string, kind: number, id = 0, alpha = 1): void => { const q = new THREE.Color(col); const uv = [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]] as const; [a, b, c, a, c, d].forEach((v, i) => { P.push(...v); C.push(q.r, q.g, q.b, alpha); K.push(uv[i]![0], uv[i]![1], kind, id); }); };
  const [bx, bz] = [FROM[0] - DOME.x, FROM[1] - DOME.z]; const len = Math.hypot(bx, bz); const [ux, uz] = [bx / len, bz / len]; const at = (d: number, s: number, y: number): V => [ux * d - uz * s, y, uz * d + ux * s]; const COL = ['#ff7ac8', '#c79bff', '#7ab8ff', '#6fe6ff', '#8ff0dc', '#ffd98a'];
  // The door: an arch of light.
  const D = r * 1.0; quad(at(D, -0.85, 0.3), at(D, 0.85, 0.3), at(D - 0.1, 0.85, 2.3), at(D - 0.1, -0.85, 2.3), '#2a1452', 5); for (const [s0, s1, y0, y1] of [[-1, -0.82, 0.3, 2.45], [0.82, 1, 0.3, 2.45], [-1, 1, 2.3, 2.48]] as const) quad(at(D + 0.06, s0, y0), at(D + 0.06, s1, y0), at(D, s1, y1), at(D, s0, y1), '#ffc2e8', 0, 0, 1);
  // The bridge with a lamp every meter.
  quad(at(D - 0.2, -0.75, 0.3), at(D - 0.2, 0.75, 0.3), at(len, 0.75, 0.36), at(len, -0.75, 0.36), '#d9a877', 3); for (const s of [-0.78, 0.78]) { quad(at(D - 0.2, s, 0.12), at(len, s, 0.18), at(len, s, 0.40), at(D - 0.2, s, 0.34), '#b9825a', 3); for (let i = 0; i <= 9; i++) { const d = D + 0.4 + (len - D - 0.6) * i / 9; const c = COL[i % 6]!; quad(at(d - 0.04, s, 0.3), at(d + 0.04, s, 0.3), at(d + 0.04, s, 0.95), at(d - 0.04, s, 0.95), '#fff4f8', 3); const o = at(d, s, 1.02); quad([o[0] - 0.13, o[1] - 0.13, o[2]], [o[0] + 0.13, o[1] - 0.13, o[2]], [o[0] + 0.13, o[1] + 0.13, o[2]], [o[0] - 0.13, o[1] + 0.13, o[2]], c, 4); } }
  const solid = P.length / 3; for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 1.15; quad([x - 0.5, 0.03, r * 0.9], [x + 0.5, 0.03, r * 0.9], [x * 1.5 + 0.8, 0.03, r * 0.9 + 8.5], [x * 1.5 - 0.8, 0.03, r * 0.9 + 8.5], COL[i]!, 2, i); }
  for (let i = 0; i < 6; i++) quad([-0.12, h * 0.95, 0], [0.12, h * 0.95, 0], [1.5, h * 0.95 + 15, 0], [-1.5, h * 0.95 + 15, 0], COL[i]!, 1, i);
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); lg.setAttribute('col', new THREE.Float32BufferAttribute(C, 4)); lg.setAttribute('kind', new THREE.Float32BufferAttribute(K, 4)); lg.addGroup(0, solid, 0); lg.addGroup(solid, P.length / 3 - solid, 1);
  const vs = `uniform float uSec; attribute vec4 col,kind; varying vec4 vC,vK; void main(){ vC=col; vK=kind; vec3 p=position; if(kind.z>.5&&kind.z<1.5){ float a=(kind.w-2.5)*.26+.20*sin(uSec*.16+kind.w*1.9); vec2 q=p.xy-vec2(0.,${(h * 0.95).toFixed(2)}); p.xy=vec2(q.x*cos(a)+q.y*sin(a),-q.x*sin(a)+q.y*cos(a))+vec2(0.,${(h * 0.95).toFixed(2)}); } gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`;
  const m0 = new THREE.ShaderMaterial({ uniforms: uni, side: THREE.DoubleSide, vertexShader: vs, fragmentShader: 'precision highp float; uniform float uNight,uSec; varying vec4 vC,vK; void main(){ vec3 c=vC.rgb; if(vK.z>4.5){ float d=abs(vK.x-.5)*2.; c=mix(mix(vec3(1.,.62,.86),vec3(.45,.30,.86),smoothstep(0.,.8,vK.y)),vec3(.20,.10,.42),smoothstep(.1,1.,d)*.75)+vec3(1.,.9,.95)*.35*exp(-vK.y*5.)*(1.-d); } else if(vK.z>3.5){ if(length(vK.xy-.5)>.42) discard; c=mix(c,vec3(1.),.35); } else if(vK.z>2.5){ c*=mix(1.,.42,uNight); if(vK.z<3.5) c*=.93+.07*step(.12,fract(vK.y*26.)); } gl_FragColor=vec4(c,1.); }' });
  const m1 = new THREE.ShaderMaterial({ uniforms: uni, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, premultipliedAlpha: true, vertexShader: vs, fragmentShader: 'precision highp float; uniform float uNight,uSec; varying vec4 vC,vK; void main(){ float s=1.-abs(vK.x-.5)*2.; float a=vK.z>1.5?s*(1.-vK.y)*(.55+.45*sin(vK.y*34.-uSec*1.1+vK.w*2.+sin(vK.x*9.+uSec*.6)))*.42:s*s*pow(1.-vK.y,1.4)*.34*smoothstep(0.,.03,vK.y); gl_FragColor=vec4(vC.rgb*a*uNight,0.); }' });
  const lights = new THREE.Mesh(lg, [m0, m1]); lights.renderOrder = 1; lights.frustumCulled = false; root.add(lights); root.position.set(DOME.x, 0, DOME.z);
  return { root, step(dt) { uni.uSec.value += dt * (calm() ? 0.15 : 1); m1.visible = light.uNight.value > 0.02; }, dispose() { geo.dispose(); mat.dispose(); lg.dispose(); m0.dispose(); m1.dispose(); root.removeFromParent(); } };
}

/** On the beach: the prism, its door, and the music that comes across the water when she walks out on the pier. */
export function domeOut(w: World, p: Place): void {
  const d = buildDome(); p.built.root.add(d.root); p.leave(() => d.dispose()); let sound: (Sound & { through?(a: string, secs?: number): void }) | null = null; let asked = false; let gone = false; p.leave(() => { gone = true; });
  p.each((dt) => {
    d.step(dt); const near = Math.abs(w.me.x + 13) < 2 && w.me.z < (sound || asked ? -5 : -6.5);
    if (near && !asked) { asked = true; void import('../dj').then((q) => { if (gone || !asked) return; sound = q.startSound(w, p); sound.through?.('far', 0.05); }).catch(() => { asked = false; }); }
    if (!near && asked) { asked = false; sound?.stop(); sound = null; }
  });
  p.on('club', () => { void w.go('club'); });
}
