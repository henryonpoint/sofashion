import { START, type Look } from '../game/look';
import { START_OUTFIT, type Outfit } from '../game/outfit';
import type { Grid } from '../game/grid';
import type { Spot2, Vec3 } from '../game/types';
import { Doll, type Pose } from '../view/doll';

const turnTo = (a: number, b: number, k: number): number => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * k; };

/** How fast she walks, in metres a second. */
export const WALK = 2.65;

/** Someone in the world: a doll plus where she is and where she is going. */
export class Person {
  x = 0; z = 0; ry = 0; pace = WALK;
  /** The pose for moving about: 'idle' glides, as on ice. */
  gait: Pose = 'walk';
  /** Height of the ground at a point, set by the place she is in. */
  static ground: ((x: number, z: number) => number) | null = null;
  private path: Spot2[] = []; private after: (() => void) | null = null; private want: number | null = null; private seat: Vec3 | null = null;
  constructor(readonly doll: Doll, readonly id = '') {}
  static async make(look: Look, outfit: Outfit, id = ''): Promise<Person> { return new Person(await Doll.make(look, outfit, { light: id !== 'me' }), id); }
  /** Someone a place cannot do without. If their hair or clothes are not on this device and there is no network, they come in what is always here. */
  static sure(look: Look, outfit: Outfit, id = ''): Promise<Person> { return Person.make(look, outfit, id).catch(() => Person.make(START, START_OUTFIT, id)); }
  get walking(): boolean { return this.path.length > 0; }
  /** Where she is walking to. */
  get goal(): Spot2 | null { return this.path[this.path.length - 1] ?? null; }
  get sitting(): boolean { return this.seat !== null; }
  put(at: Spot2, face = 0): void { this.halt(); this.seat = null; this.doll.seated = false; [this.x, this.z] = at; this.ry = face * Math.PI / 180; this.want = null; this.doll.pose = 'idle'; this.sync(); }
  /** Stop walking and forget what she was going to do. */
  halt(): void { this.path = []; this.after = null; if (this.doll.pose === this.gait) this.doll.pose = 'idle'; }
  /** Walk around things to a point; `then` runs on arrival, and never if she is sent elsewhere first. */
  go(grid: Grid, to: Spot2, then?: () => void): void {
    this.stand(); const p = grid.path([this.x, this.z], to); this.path = p; this.after = then ?? null; this.want = null;
    if (!p.length) this.arrive();
  }
  /** Turn to face a point. */
  face(x: number, z: number): void { this.want = Math.atan2(x - this.x, z - this.z); }
  faceAngle(deg: number): void { this.want = deg * Math.PI / 180; }
  sit(p: Vec3, ry = 0, pose: Pose = 'sit'): void { this.halt(); this.seat = p; this.ry = ry * Math.PI / 180; this.want = null; this.doll.pose = pose; this.doll.seated = pose !== 'lie'; }
  stand(): void { if (!this.seat) return; this.seat = null; this.doll.seated = false; this.doll.pose = 'idle'; }
  /** Hold a pose for a while, then stand normally again. */
  act(pose: Pose, secs = 1.8): void { if (this.seat) return; this.halt(); this.doll.pose = pose; this.until = secs; }
  private until = 0;
  /** Move directly, for keys. */
  push(grid: Grid, dx: number, dz: number, dt: number, k = 1): void {
    this.stand(); this.path = []; this.after = null; this.easy = k; const s = this.pace * k * dt / Math.hypot(dx, dz); const nx = this.x + dx * s; const nz = this.z + dz * s; const stuck = !grid.free(this.x, this.z);
    if (stuck ? grid.inside(nx, nz) : grid.free(nx, nz)) { this.x = nx; this.z = nz; } else if (grid.free(nx, this.z)) this.x = nx; else if (grid.free(this.x, nz)) this.z = nz;
    this.want = Math.atan2(dx, dz); this.doll.pose = this.gait; this.keyed = 2;
  }
  private keyed = 0; private easy = 1; private fast = WALK;
  private arrive(): void { if (this.doll.pose === this.gait) this.doll.pose = 'idle'; const f = this.after; this.after = null; f?.(); }
  update(dt: number, t: number): void {
    if (this.until > 0 && (this.until -= dt) <= 0 && !this.seat) this.doll.pose = 'idle';
    if (this.keyed > 0 && --this.keyed === 0 && !this.path.length && this.doll.pose === this.gait) this.doll.pose = 'idle';
    // A long way to go: she speeds up a little, and slows down again near the end.
    let far = 0; let ax = this.x; let az = this.z; for (const [bx, bz] of this.path) { far += Math.hypot(bx - ax, bz - az); ax = bx; az = bz; } const quick = this.pace * (1 + 0.35 * Math.min(1, Math.max(0, (far - 2.5) / 3))); this.fast += (quick - this.fast) * (1 - Math.exp(-dt * 4));
    let left = this.fast * dt; let done = false;
    if (this.path.length) this.doll.pose = this.gait;
    while (this.path.length && left > 0) {
      const [px, pz] = this.path[0]!; const dx = px - this.x; const dz = pz - this.z; const d = Math.hypot(dx, dz);
      if (d > 0.01) this.want = Math.atan2(dx, dz);
      if (d <= left) { this.x = px; this.z = pz; left -= d; this.path.shift(); done = !this.path.length; } else { this.x += dx / d * left; this.z += dz / d * left; left = 0; }
    }
    if (this.want !== null) this.ry = turnTo(this.ry, this.want, 1 - Math.exp(-dt * 11));
    if (done) this.arrive();
    this.doll.speed = this.doll.pose === 'walk' ? (this.keyed ? this.pace * this.easy : this.fast) : 0;
    this.sync(); this.doll.update(dt, t);
  }
  private sync(): void { const g = this.doll.group; if (this.seat) g.position.set(...this.seat); else g.position.set(this.x, Person.ground?.(this.x, this.z) ?? 0, this.z); g.rotation.y = this.ry; }
}
