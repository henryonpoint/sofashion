import * as THREE from 'three';
import type { Look, Zoom } from '../game/look';
import { START_OUTFIT, type Outfit } from '../game/outfit';
import { Doll } from './doll';
import { get, Girl } from './girl';
import { Hands } from './nails';
import type { Show, Stage, Touch } from './stage';

const FOV = 18;
const FRAME: Record<Zoom, [h: number, w: number, y: number]> = { face: [0.66, 0.56, 1.36], eyes: [0.44, 0.48, 1.345], hair: [1.10, 0.90, 1.30], body: [1.98, 1.05, 0.865], hand: [0.30, 0.44, 1.235] };

/** The place she stands while she is being designed. Drag to turn her, tap to make her smile. */
export class Studio implements Show {
  readonly renderer: THREE.WebGLRenderer;
  private canvas: HTMLCanvasElement;
  private scene = new THREE.Scene();
  private cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 20);
  private girl!: Girl; private doll!: Doll; private outfit: Outfit = START_OUTFIT;
  private spin = 0; private spinTo = 0; private roll = 0; private rollTo = 0;
  private zoom: Zoom = 'body';
  private y = 0.87; private dist = 6; private snap = true;
  private hop = 0; private hopV = 0; private sway = new THREE.Vector2(); private swayV = new THREE.Vector2(); private lastSpin = 0;
  private blinkAt = 2; private shutUntil = 0; private nod = 0;
  private hearts: { m: THREE.Mesh; v: THREE.Vector3; life: number }[] = [];
  private t = 0;
  onPoke: () => void = () => {};
  private hands: Hands | null = null; private look: Look | null = null; private floor!: THREE.Object3D;
  /** The close-up hands arrive the first time they are wanted. Until then she is shown as usual. */
  async nails(): Promise<void> { if (!this.hands) { const h = await Hands.load(get); if (this.hands) return; this.hands = h; h.group.visible = false; if (this.look) h.set(this.look); this.scene.add(h.group); } }
  /** Her look and what she wears. Without an outfit she keeps the one she has on. */
  async setLook(l: Look, o = this.outfit): Promise<void> { this.look = l; this.outfit = o; this.hands?.set(l); await this.doll.dress(l, o); }
  private pose(hand: boolean): void { const on = hand && !!this.hands; if (this.hands) this.hands.group.visible = on; this.doll.group.visible = this.floor.visible = !on; }

  static async open(stage: Stage, look: Look, outfit: Outfit = START_OUTFIT): Promise<Studio> {
    const s = new Studio(stage);
    s.girl = await Girl.load(stage.lite ? 512 : 1024);
    s.doll = await Doll.fine(s.girl); s.scene.add(s.doll.group);
    await s.setLook(look, outfit);
    s.girl.onHair = () => { s.swayV.y += 1.2; s.hopV = 0.5; };
    return s;
  }
  private constructor(stage: Stage) {
    this.renderer = stage.renderer; this.canvas = stage.canvas;
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}', fragmentShader: 'precision mediump float;varying vec2 u;void main(){vec2 p=(u-.5)*vec2(1.4,1.);vec2 a=(p-vec2(.02,0.))/vec2(.17,.10),b=(p-vec2(.10,-.04))/vec2(.30,.16);float k=.40*exp(-dot(a,a))+.14*exp(-dot(b,b));gl_FragColor=vec4(vec3(.55,.22,.38)*k,k);}', premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
    this.scene.add(fl); this.floor = fl;
    const s = new THREE.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(-0.95, 0.1, -0.45, 0.7, 0, 0.25); s.bezierCurveTo(0.45, 0.7, 0.95, 0.1, 0, -0.5);
    const hg = new THREE.ShapeGeometry(s); const mats = ['#ff7fae', '#ffd45e', '#a7dcff'].map((c) => new THREE.MeshBasicMaterial({ color: c }));
    for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(hg, mats[i % 3]); m.visible = false; this.scene.add(m); this.hearts.push({ m, v: new THREE.Vector3(), life: 0 }); }
  }
  drag(_p: Touch, dx: number): void { this.spinTo += dx * 0.011; }
  tap(): void { this.cheer(5); this.onPoke(); }
  focus(z: Zoom): void { if (z === 'hand') void this.nails().then(() => { if (this.zoom === 'hand') this.snap = true; }).catch(() => { /* no internet yet */ }); if ((z === 'hand') !== (this.zoom === 'hand')) this.snap = true; if (z !== this.zoom) this.spinTo = Math.round(this.spinTo / (Math.PI * 2)) * Math.PI * 2; this.zoom = z; }
  turn(by: number): void { this.spinTo += by; }
  cheer(n: number): void { this.shutUntil = this.t + 0.75; this.hopV = 1.5; this.rollTo = (Math.random() < 0.5 ? -1 : 1) * 0.09; this.burst(n); }
  /** A happy spin. */
  twirl(): void { this.spinTo = (Math.round(this.spinTo / (Math.PI * 2)) + 1) * Math.PI * 2; this.hopV = 1.6; this.burst(16); this.shutUntil = this.t + 1.1; }
  private burst(n: number): void {
    let k = 0; const size = FRAME[this.zoom][0];
    for (const h of this.hearts) { if (k >= n) break; if (h.life > 0) continue; k++; h.life = 1; const a = Math.random() * 6.28; h.m.position.set(Math.cos(a) * size * 0.16, this.y + size * (0.05 + Math.random() * 0.15), 0.32); h.v.set(Math.cos(a) * 0.5, 0.5 + Math.random() * 0.6, 0.1).multiplyScalar(size * 0.75); h.m.visible = true; }
  }
  private place(h: number, w: number, y: number, k: number, aspect: number): void {
    const half = Math.tan(FOV / 2 * Math.PI / 180); const d = Math.max(h / 2 / half, w / 2 / half / aspect);
    this.y += (y - this.y) * k; this.dist += (d - this.dist) * k;
    this.cam.aspect = aspect; this.cam.position.set(0, this.y + this.dist * 0.05, this.dist); this.cam.lookAt(0, this.y, 0); this.cam.updateProjectionMatrix();
  }
  frame(dt: number, _t: number, w: number, h: number): void {
    this.t += dt; const t = this.t;
    this.spin += (this.spinTo - this.spin) * (1 - Math.exp(-dt * 8));
    const dv = (this.spin - this.lastSpin) / Math.max(dt, 0.004); this.lastSpin = this.spin;
    this.swayV.x += (-this.sway.x * 60 - this.swayV.x * 5 - dv * 5) * dt; this.swayV.y += (-this.sway.y * 60 - this.swayV.y * 5) * dt; this.sway.addScaledVector(this.swayV, dt); this.sway.clampLength(0, 1);
    this.hopV -= 9 * dt; this.hop = Math.max(0, this.hop + this.hopV * dt); if (this.hop === 0) this.hopV = 0;
    if (t > this.blinkAt) { this.shutUntil = Math.max(this.shutUntil, t + 0.13); this.blinkAt = t + 2.2 + Math.random() * 3.4; }
    const g = this.girl; g.blink(t < this.shutUntil);
    if (t > this.shutUntil + 0.4) this.rollTo = 0;
    this.roll += (this.rollTo - this.roll) * (1 - Math.exp(-dt * 7));
    const close = this.zoom === 'face' || this.zoom === 'eyes'; this.nod += ((close ? 1 : 0) - this.nod) * (1 - Math.exp(-dt * 5)); const calm = 1 - this.nod * 0.75;
    const d = this.doll; d.group.rotation.y = this.spin; d.group.position.y = this.hop;
    d.tilt.set(0.035 * calm + Math.sin(t * 0.9) * 0.014, 0.052 * calm + Math.sin(t * 0.55) * 0.045 * calm, 0.052 * calm + Math.sin(t * 0.7) * 0.012 + this.roll);
    d.update(Math.min(dt, 0.05), t); g.wind(t, this.sway.x * 0.35 + Math.sin(t * 1.1) * 0.03, this.sway.y * 0.35 + Math.sin(t * 1.4) * 0.02);
    const f = FRAME[this.zoom === 'hand' && !this.hands ? 'body' : this.zoom]; this.pose(this.zoom === 'hand'); if (this.hands) { this.hands.group.rotation.set(Math.sin(t * 0.7) * 0.02, Math.sin(t * 0.5) * 0.03 + Math.max(-0.5, Math.min(0.5, this.spin * 0.25)), 0); this.hands.group.position.y = 1.2 + this.hop * 0.12; }
    this.place(f[0], f[1], f[2], this.snap ? 1 : 1 - Math.exp(-dt * 6), w / h); this.snap = false;
    for (const q of this.hearts) { if (q.life <= 0) continue; q.life -= dt * 1.1; q.v.y -= dt * 0.9; q.m.position.addScaledVector(q.v, dt); q.m.scale.setScalar(Math.max(0.001, Math.min(1, q.life * 2.4)) * 0.035 * FRAME[this.zoom][0] ** 0.6); q.m.rotation.z = Math.sin(q.life * 9) * 0.4; if (q.life <= 0) q.m.visible = false; }
    this.renderer.render(this.scene, this.cam);
  }
  /** A small picture of her, for the list of people and for the choice buttons. */
  photo(N: number, z: Zoom | [h: number, w: number, y: number, x?: number, hand?: number], type = 'image/webp', turn = 0): string {
    const r = this.renderer; const g = this.girl; const d = this.doll; const pr = r.getPixelRatio(); const size = r.getSize(new THREE.Vector2()); const keep = [this.y, this.dist] as const;
    r.setPixelRatio(1); r.setSize(N * 2, N * 2, false);
    const f = typeof z === 'string' ? FRAME[z] : z; g.blink(false); d.group.rotation.y = turn; d.group.position.y = 0; d.tilt.set(0.01, 0.03, -0.02); d.update(0, 0); g.wind(0, 0, 0);
    for (const q of this.hearts) q.m.visible = false;
    this.pose(z === 'hand' || !!(f as number[])[4]); if (this.hands) { this.hands.group.rotation.set(0, 0, 0); this.hands.group.position.y = 1.2; }
    this.place(f[0], f[1], f[2], 1, 1); this.cam.position.x = (f as number[])[3] ?? 0; this.cam.lookAt(this.cam.position.x, this.y, 0); r.render(this.scene, this.cam);
    const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d')!; x.imageSmoothingQuality = 'high'; x.drawImage(this.canvas, 0, 0, N, N);
    r.setPixelRatio(pr); r.setSize(size.x, size.y, false); [this.y, this.dist] = keep;
    return c.toDataURL(type, 0.86);
  }
}
