import * as THREE from 'three';
import type { Look } from '../game/types';
import { drawFace, FACE_SIZE, type Mood } from './face';
import { paint, toy } from './material';
import { Person, type Pose, type WearSlot } from './person';
import { Shadows } from './shadows';

export type Zoom = 'body' | 'head' | 'hand' | 'feet';
const FOV = 22;

/** The dressing room: one person on a little podium. */
export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 40);
  private person: Person;
  private spin = 0;
  private spinTo = 0;
  private zoom: Zoom = 'body';
  private at = new THREE.Vector3(0, 0.82, 0);
  private dist = 6;
  private snap = true;
  private busy = 0;
  private bounce = 1;
  private vel = 0;
  private hearts: { m: THREE.Mesh; v: THREE.Vector3; life: number }[] = [];
  private last = 0;
  private slow = 0;
  private dpr = Math.min(2, devicePixelRatio || 1);
  private raf = 0;
  private jobs: (() => void)[] = [];

  constructor(private canvas: HTMLCanvasElement, look: Look, lite: boolean) {
    if (lite) this.dpr = 1;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !lite, alpha: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.person = new Person(look);
    this.scene.add(this.person.group);
    const disc = new THREE.Mesh(paint(new THREE.CylinderGeometry(0.62, 0.66, 0.09, 48).translate(0, -0.045, 0), '#ffffff'), toy);
    const rim = new THREE.Mesh(paint(new THREE.CylinderGeometry(0.72, 0.76, 0.08, 48).translate(0, -0.13, 0), '#ffb3d1'), toy);
    this.scene.add(disc, rim);
    const sh = new Shadows();
    sh.begin(); sh.add(0, 0.004, 0.02, 0.17, 0.13, 0, 0.13, 0.3); sh.end();
    this.scene.add(sh.mesh);
    const hg = ['#ff8fc0', '#ffd45e', '#a7dcff'].map((c) => {
      const s = new THREE.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(-0.25, -0.25, -0.55, -0.05, -0.5, 0.22); s.bezierCurveTo(-0.46, 0.5, -0.12, 0.52, 0, 0.26); s.bezierCurveTo(0.12, 0.52, 0.46, 0.5, 0.5, 0.22); s.bezierCurveTo(0.55, -0.05, 0.25, -0.25, 0, -0.5);
      return paint(new THREE.ShapeGeometry(s), c);
    });
    for (let i = 0; i < 15; i++) { const m = new THREE.Mesh(hg[i % 3], toy); m.visible = false; this.scene.add(m); this.hearts.push({ m, v: new THREE.Vector3(), life: 0 }); }
    this.person.setPose('wave');
    this.person.mood = 'joy';
    this.busy = 2.2;
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      try { sessionStorage.setItem('lite', '1'); } catch { /* fine */ }
      setTimeout(() => location.reload(), 300);
    });
    this.bindTouch();
    this.raf = requestAnimationFrame(this.frame);
  }

  private bindTouch(): void {
    let x = 0; let moved = 0; let id = -1;
    const c = this.canvas;
    c.addEventListener('pointerdown', (e) => { if (id >= 0) return; id = e.pointerId; x = e.clientX; moved = 0; try { c.setPointerCapture(id); } catch { /* ok */ } });
    c.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; const d = e.clientX - x; x = e.clientX; moved += Math.abs(d); this.spinTo += d * 0.012; });
    const up = (e: PointerEvent): void => { if (e.pointerId !== id) return; id = -1; if (moved < 8 && e.type === 'pointerup') this.poke(); };
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);
  }
  onPoke: () => void = () => {};
  private pokes = 0;
  poke(): void {
    const list: [Pose, Mood, number][] = [['giggle', 'joy', 1.3], ['pose', 'wink', 1.8], ['twirl', 'happy', 0.9], ['cheer', 'joy', 1.4], ['wave', 'happy', 1.8], ['dance', 'joy', 2.6], ['idle', 'kiss', 1.2]];
    const [p, m, t] = list[this.pokes++ % list.length]!;
    if (this.zoom !== 'hand') this.act(p, m, t);
    this.burst(6);
    this.onPoke();
  }
  act(p: Pose, m: Mood, t: number): void { this.person.setPose('none'); this.person.setPose(p); this.person.mood = m; this.busy = t; if (p === 'twirl') this.spinTo = Math.round(this.spinTo / (Math.PI * 2)) * Math.PI * 2; }

  wear(look: Look, fun: boolean): void {
    this.person.setLook(look);
    if (fun) { this.vel = 4.5; this.bounce = 0.94; }
  }
  celebrate(): void { this.burst(15); this.act('twirl', 'joy', 0.9); }
  focus(z: Zoom): void {
    if (z !== this.zoom) this.spinTo = Math.round(this.spinTo / (Math.PI * 2)) * Math.PI * 2;
    this.zoom = z;
    if (z === 'hand') { this.busy = 0; }
  }
  private burst(n: number): void {
    let k = 0;
    for (const h of this.hearts) {
      if (k >= n) break;
      if (h.life > 0) continue;
      k++;
      h.life = 1;
      const a = Math.random() * 6.28;
      const top = this.at.y + (this.zoom === 'body' ? 0.35 : 0.1);
      h.m.position.set(Math.cos(a) * 0.25, top + Math.random() * 0.2, 0.3);
      h.v.set(Math.cos(a) * 0.9, 0.6 + Math.random() * 0.9, 0.3);
      h.m.visible = true;
    }
  }

  private frame = (now: number): void => {
    this.raf = requestAnimationFrame(this.frame);
    const raw = (now - this.last) / 1000;
    this.last = now;
    if (document.hidden) return;
    const dt = Math.min(0.05, raw);
    // Quietly lower the sharpness if the phone is struggling.
    if (raw < 0.5) { this.slow = raw > 0.026 ? this.slow + raw : Math.max(0, this.slow - raw * 2); if (this.slow > 2 && this.dpr > 1) { this.dpr = Math.max(1, this.dpr - 0.5); this.slow = 0; } }
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (!w || !h) return;
    const pr = this.renderer.getPixelRatio();
    const size = this.renderer.getSize(new THREE.Vector2());
    if (size.x !== w || size.y !== h || pr !== this.dpr) { this.renderer.setPixelRatio(this.dpr); this.renderer.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }

    const p = this.person;
    this.busy -= dt;
    if (this.busy <= 0) { p.setPose(this.zoom === 'hand' ? 'nails' : 'idle'); p.mood = this.zoom === 'body' ? 'happy' : 'smile'; }
    this.spin += (this.spinTo - this.spin) * (1 - Math.exp(-dt * 10));
    p.group.rotation.y = this.spin;
    p.update(dt);
    this.vel += (1 - this.bounce) * 260 * dt - this.vel * 9 * dt;
    this.bounce += this.vel * dt;
    p.group.scale.y *= this.bounce;
    p.group.scale.x *= 2 - this.bounce;
    p.group.scale.z *= 2 - this.bounce;
    p.gaze.x = Math.max(-1, Math.min(1, -Math.sin(this.spin) * 1.4));

    const box = { body: [1.98, 1.25, 0.8], head: [0.98, 0.86, 1.25], hand: [0.36, 0.34, 0], feet: [0.62, 0.62, 0.22] }[this.zoom] as [number, number, number];
    const half = Math.tan((FOV / 2) * Math.PI / 180);
    const dist = Math.max(box[0] / 2 / half, box[1] / 2 / half / this.cam.aspect);
    const goal = new THREE.Vector3(0, box[2], 0);
    if (this.zoom === 'hand') p.handPos(goal);
    const k = this.snap ? 1 : 1 - Math.exp(-dt * 7);
    this.snap = false;
    this.at.lerp(goal, k);
    this.dist += (dist - this.dist) * k;
    this.cam.position.set(this.at.x, this.at.y + this.dist * 0.1, this.at.z + this.dist);
    this.cam.lookAt(this.at);

    for (const q of this.hearts) {
      if (q.life <= 0) continue;
      q.life -= dt * 1.1;
      q.v.y -= dt * 1.4;
      q.m.position.addScaledVector(q.v, dt);
      q.m.scale.setScalar(Math.max(0.001, Math.min(1, q.life * 2.4)) * 0.075);
      q.m.rotation.z = Math.sin(q.life * 9) * 0.4;
      if (q.life <= 0) q.m.visible = false;
    }
    this.renderer.render(this.scene, this.cam);
    const job = this.jobs.shift();
    if (job) job();
  };

  // ---- Little pictures for the closet ----
  private pics = new Map<string, Promise<string>>();
  private rt: THREE.WebGLRenderTarget | null = null;
  /** A picture of one piece on its own. Made one per frame so scrolling never stutters. */
  picture(slot: WearSlot | 'hair', look: Look, key: string): Promise<string> {
    const hit = this.pics.get(key);
    if (hit) return hit;
    const made = new Promise<string>((done) => { this.jobs.push(() => done(this.shoot(slot, look))); });
    if (this.pics.size > 400) this.pics.delete(this.pics.keys().next().value!);
    this.pics.set(key, made);
    return made;
  }
  private shoot(slot: WearSlot | 'hair', look: Look): string {
    const N = 160;
    const rt = (this.rt ??= new THREE.WebGLRenderTarget(N, N, { samples: 4 }));
    const p = new Person(look, slot);
    p.setPose('none');
    for (let i = 0; i < 20; i++) p.update(0.05);
    p.group.rotation.y = slot === 'bag' ? 0.75 : slot === 'shoes' ? 0.65 : slot === 'hair' ? 0.25 : 0.15;
    const s = new THREE.Scene();
    s.add(p.group);
    const b = new THREE.Box3().setFromObject(p.group);
    const c = b.getCenter(new THREE.Vector3());
    const e = b.getSize(new THREE.Vector3());
    const cam = new THREE.PerspectiveCamera(16, 1, 0.05, 40);
    const d = (Math.max(e.x, e.y, 0.12) * 1.14) / 2 / Math.tan(8 * Math.PI / 180) + e.z / 2;
    cam.position.set(c.x, c.y + d * 0.12, c.z + d);
    cam.lookAt(c);
    const r = this.renderer;
    r.setRenderTarget(rt);
    r.setClearColor(0xffffff, 0);
    r.clear();
    r.render(s, cam);
    const px = new Uint8Array(N * N * 4);
    r.readRenderTargetPixels(rt, 0, 0, N, N, px);
    r.setRenderTarget(null);
    p.dispose();
    const cv = document.createElement('canvas');
    cv.width = cv.height = N;
    const im = new ImageData(N, N);
    for (let y = 0; y < N; y++) im.data.set(px.subarray((N - 1 - y) * N * 4, (N - y) * N * 4), y * N * 4);
    cv.getContext('2d')!.putImageData(im, 0, 0);
    return cv.toDataURL();
  }
  dispose(): void { cancelAnimationFrame(this.raf); this.person.dispose(); this.rt?.dispose(); this.renderer.dispose(); }
}

/** Close-ups of the painted face, for the makeup drawers. */
export function facePicture(look: Look, part: 'eyes' | 'lips' | 'shadow' | 'lashes' | 'blush' | 'extra', mood: Mood = 'smile'): string {
  const big = document.createElement('canvas');
  big.width = big.height = FACE_SIZE;
  drawFace(big.getContext('2d')!, look, { mood, blink: 0, lx: 0, ly: 0 });
  const [x, y, w] = { eyes: [272, 196, 172], lips: [196, 344, 120], shadow: [272, 186, 176], lashes: [272, 190, 176], blush: [300, 292, 176], extra: [262, 276, 180] }[part] as [number, number, number];
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  cv.getContext('2d')!.drawImage(big, x, y, w, w, 0, 0, 128, 128);
  return cv.toDataURL();
}
