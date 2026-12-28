import * as THREE from 'three';
import type { StopDef } from '../../game/roads';
import type { Spot2 } from '../../game/types';
import { art } from '../../ui/art';
import type { Play } from '../play';

const M = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const UPV = new THREE.Vector3(0, 1, 0); const V = new THREE.Vector3(); const S = new THREE.Vector3();
/** Glowing arrows that run along the road towards where she is going. */
export class Arrows {
  private n = 14; private o: THREE.InstancedMesh; private mat: THREE.ShaderMaterial;
  constructor(g: Play, private y: (x: number, z: number) => number) {
    const s = new THREE.BufferGeometry(); const w = 0.95; const l = 0.75; const t = 0.62; const P = [[0, l], [w, -l * 0.35], [w, -l * 0.35 - t], [0, l - t], [-w, -l * 0.35], [-w, -l * 0.35 - t]] as const; const tri = [0, 1, 2, 0, 2, 3, 0, 3, 5, 0, 5, 4]; s.setAttribute('position', new THREE.Float32BufferAttribute(tri.flatMap((i) => [P[i]![0], 0, P[i]![1]]), 3));
    this.mat = g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 } }, vertexShader: 'varying float d; void main(){ vec4 p=viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.); d=-p.z; gl_Position=projectionMatrix*p; }', fragmentShader: 'uniform float t; varying float d; void main(){ float a=smoothstep(4.,9.,d)*smoothstep(70.,34.,d); float w=.5+.5*sin(d*.32+t*5.); gl_FragColor=vec4(mix(vec3(1.,.62,.8),vec3(1.,.97,.75),w),a*(.5+.45*w)); }' }));
    this.o = g.add(new THREE.InstancedMesh(s, this.mat, this.n)); this.o.frustumCulled = false; this.o.renderOrder = 2; this.o.visible = false;
  }
  show(line: Spot2[] | null, at: number, t: number): void {
    this.o.visible = !!line; if (!line) return; this.mat.uniforms.t!.value = t; const gap = 4.6; let need = gap - (t * 2.4) % gap + 5; let i = at; let k = 0; let run = 0;
    while (i < line.length - 1 && k < this.n) { const [a, b] = [line[i]!, line[i + 1]!]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (run + l >= need && l > 0.01) { const f = (need - run) / l; const [x, z] = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; M.compose(V.set(x, this.y(x, z) + 0.14, z), Q.setFromAxisAngle(UPV, Math.atan2(b[0] - a[0], b[1] - a[1])), S.setScalar(1)); this.o.setMatrixAt(k++, M); need += gap; } else { run += l; i++; } }
    this.o.count = k; this.o.instanceMatrix.needsUpdate = true;
  }
}
const CELL = 128;
const load = (n: string): Promise<HTMLImageElement> => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent((art[n] ?? '').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" '))}`; });
/** A round picture high above every place one can drive to. From far away it stays big enough to see and to tap. */
export class Signs {
  readonly o: THREE.InstancedMesh; private mat: THREE.ShaderMaterial; private goal: THREE.InstancedBufferAttribute;
  constructor(g: Play, readonly stops: readonly StopDef[], private y: (x: number, z: number) => number, private up = 8.5) {
    const n = stops.length; const cols = Math.ceil(Math.sqrt(n)); const c = document.createElement('canvas'); c.width = c.height = 1; const T = g.keep(new THREE.CanvasTexture(c)); T.colorSpace = THREE.NoColorSpace; T.anisotropy = 4;
    void Promise.all(stops.map((s) => load(s.icon).catch(() => null))).then((l) => { const q = document.createElement('canvas'); q.width = q.height = cols * CELL; const x = q.getContext('2d'); if (!x) return; l.forEach((im, i) => { const [a, b] = [(i % cols + 0.5) * CELL, (Math.floor(i / cols) + 0.5) * CELL]; const ring = ['#ff7fa8', '#ffb52e', '#7a6be0', '#35b9a8', '#4c9ef0'][i % 5]!; x.fillStyle = ring; x.beginPath(); x.moveTo(a - 14, b + 42); x.lineTo(a, b + 63); x.lineTo(a + 14, b + 42); x.fill(); x.beginPath(); x.arc(a, b - 6, 55, 0, 7); x.fill(); x.fillStyle = '#fffaf2'; x.beginPath(); x.arc(a, b - 6, 47, 0, 7); x.fill(); if (im) x.drawImage(im, a - 35, b - 41, 70, 70); }); T.image = q; T.dispose(); T.needsUpdate = true; });
    const geo = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0); geo.setAttribute('cell', new THREE.InstancedBufferAttribute(new Float32Array(stops.flatMap((_, i) => [i % cols, Math.floor(i / cols)])), 2)); this.goal = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); geo.setAttribute('goal', this.goal);
    this.mat = g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: T }, t: { value: 0 }, n: { value: cols } }, vertexShader: `attribute vec2 cell; attribute float goal; uniform float t, n; varying vec2 u; varying float a; void main(){ u=vec2((cell.x+uv.x)/n, 1.-(cell.y+1.-uv.y)/n); vec4 c=viewMatrix*vec4(instanceMatrix[3].xyz,1.); float d=-c.z; float s=max(3.4, d*.062)*(1.+goal*(.25+.1*sin(t*4.))); c.y+=sin(t*1.3+instanceMatrix[3].x)*.25; c.xy+=position.xy*s; a=smoothstep(7.,14.,d); gl_Position=projectionMatrix*c; vec4 e=projectionMatrix*(viewMatrix*vec4(instanceMatrix[3].xyz,1.)+vec4(0.,s,0.,0.)); a*=1.-smoothstep(.58,.76,e.y/max(.01,e.w)); }`, fragmentShader: 'uniform sampler2D map; varying vec2 u; varying float a; void main(){ vec4 q=texture2D(map,u); if(q.a<.05) discard; gl_FragColor=vec4(q.rgb/max(.01,1.),q.a*a); }' }));
    this.o = g.add(new THREE.InstancedMesh(geo, this.mat, n)); stops.forEach((s, i) => this.o.setMatrixAt(i, M.makeTranslation(s.at[0], this.y(...s.at) + this.up, s.at[1]))); this.o.frustumCulled = false; this.o.renderOrder = 6;
  }
  step(t: number, to: StopDef | null): void { this.mat.uniforms.t!.value = t; this.stops.forEach((s, i) => { this.goal.array[i] = s === to ? 1 : 0; }); this.goal.needsUpdate = true; }
  /** The sign under a touch: the closest one, if any. */
  hit(cam: THREE.PerspectiveCamera, x: number, y: number, w: number, h: number): StopDef | null { let best: StopDef | null = null; let q = 1e9; for (const s of this.stops) { V.set(s.at[0], this.y(...s.at) + this.up, s.at[1]).applyMatrix4(cam.matrixWorldInverse); const d = -V.z; if (d < 9) continue; const size = Math.max(3.4, d * 0.062); V.y += size * 0.55; V.applyMatrix4(cam.projectionMatrix); const px = size / d / Math.tan(cam.fov / 360 * Math.PI) / 2 * h; const e = Math.hypot((V.x + 1) / 2 * w - x, (1 - V.y) / 2 * h - y); if (e < Math.max(26, px * 0.6) && d < q) { q = d; best = s; } } return best; }
}
