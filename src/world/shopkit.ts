import * as THREE from 'three';
import type { Own, Part, PropDef } from '../game/types';
import { buildProp } from '../view/build';
import { paint, toyMaterial } from '../view/material';
import { cast } from './cast';
import { Fx } from './fx';
import { detail } from './lod';
import type { Place, World } from './world';

/** What a panel listens to while a place's own code changes it. */
export class Ctl<T> { private subs = new Set<() => void>(); constructor(private s: T) {} get = (): T => this.s; sub = (f: () => void): (() => void) => { this.subs.add(f); return () => { this.subs.delete(f); }; }; set(n: Partial<T>): void { this.s = { ...this.s, ...n }; for (const f of this.subs) f(); } }

/** A picture drawn by hand on a canvas, as a flat thing in the place. `redraw` shows what changed. */
export interface Canvas { c: HTMLCanvasElement; x: CanvasRenderingContext2D; mat: THREE.ShaderMaterial; redraw(): void }

/** What the shops in the mall share: things made on the spot, waiting, and taking over the screen. Everything is thrown away when she leaves. `fine`: how closely other people are drawn, see `detail`. */
export function shopkit(w: World, p: Place, fine = 0.78) {
  const come = cast(w, p); const fx = new Fx(w, p); const root = p.built.root; const own = new Set<THREE.Object3D>(); const ends: (() => void)[] = []; const wait: { t: number; f: () => void }[] = []; let on = '';
  const free = (o: THREE.Object3D): void => o.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); });
  const keep = <T extends THREE.Object3D>(o: T, to: THREE.Object3D = root): T => { to.add(o); own.add(o); return o; };
  p.leave(() => { for (const o of own) free(o); for (const f of ends) f(); w.hidePins(false); });
  p.each((dt) => { for (const q of [...wait]) if ((q.t -= dt) <= 0) { wait.splice(wait.indexOf(q), 1); q.f(); } });
  return {
    fx, root, keep,
    /** Whoever works or shops here. Only she herself is drawn with every triangle. */
    join: ((look, outfit, at, face, then) => come(look, outfit, at, face, (q) => { detail(q.doll.group, false, fine); then?.(q); })) as typeof come,
    make: (d: Part[] | (Pick<PropDef, 'use' | 'parts' | 'col'> & { own?: Own }), to: THREE.Object3D = root): THREE.Group => keep(buildProp(Array.isArray(d) ? { parts: d } : d), to),
    drop: (o: THREE.Object3D | null | undefined): void => { if (!o) return; free(o); o.removeFromParent(); own.delete(o); },
    later: (t: number, f: () => void): void => { wait.push({ t, f }); },
    canvas: (wd: number, h: number): Canvas => { const c = document.createElement('canvas'); c.width = wd; c.height = h; const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.NoColorSpace; map.anisotropy = 4; const mat = toyMaterial({ map, soft: true }); ends.push(() => { map.dispose(); mat.dispose(); c.width = c.height = 0; }); return { c, x: c.getContext('2d')!, mat, redraw: () => { map.needsUpdate = true; } }; },
    /** A flat rectangle that shows one piece (u, v, w, h from the top left, 0 to 1) of a canvas. */
    sheet: (cv: Canvas, wd: number, h: number, [u, v, a, b]: readonly [number, number, number, number] = [0, 0, 1, 1]): THREE.Mesh => { const g = paint(new THREE.PlaneGeometry(wd, h), '#ffffff'); const t = g.attributes.uv!; for (let i = 0; i < t.count; i++) t.setXY(i, u + t.getX(i) * a, 1 - v - (1 - t.getY(i)) * b); return new THREE.Mesh(g, cv.mat); },
    /** She is busy with something: the floating buttons go away and only it hears her. */
    begin: (id: string): void => { on = id; w.hidePins(true); }, busy: (): string => on,
    end: (id: string): boolean => { if (on !== id) return false; on = ''; w.grab = null; w.focus = null; w.hidePins(false); if (!w.me.sitting) w.me.doll.pose = 'idle'; return true; },
  };
}
