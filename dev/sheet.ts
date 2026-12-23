import * as THREE from 'three';
import { Person, randomLook, type Pose } from '../src/view/person';
import type { Mood } from '../src/view/face';
import type { Look } from '../src/game/types';
import base from '../src/data/character.json';

export interface Cell { look?: Partial<Look>; pose?: Pose; mood?: Mood; ry?: number; crop?: 'body' | 'head' | 'hand'; t?: number; label?: string }
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
document.body.append(r.domElement);
r.outputColorSpace = THREE.LinearSRGBColorSpace;
(window as any).sheet = (cells: Cell[], cols: number, cw: number, ch: number, bg = ['#ffe3ee', '#e9e0ff', '#dff3ff', '#fff1d6', '#dcf7ea']) => {
  const rows = Math.ceil(cells.length / cols);
  r.setPixelRatio(1); r.setSize(cols * cw, rows * ch);
  r.setScissorTest(true);
  let tris = 0, calls = 0;
  cells.forEach((c, i) => {
    const p = new Person({ ...(base as Look), ...c.look } as Look);
    if (c.pose) p.setPose(c.pose);
    if (c.mood) p.mood = c.mood;
    const T = c.t ?? 0.9; for (let k = 0; k < 60; k++) p.update(T / 60);
    p.group.rotation.y = (c.ry ?? 0) * Math.PI / 180;
    const s = new THREE.Scene(); s.background = new THREE.Color(bg[i % bg.length]); s.add(p.group);
    const cam = new THREE.PerspectiveCamera(20, cw / ch, 0.1, 50);
    const crop = c.crop ?? 'body';
    const h = crop === 'body' ? 1.95 : crop === 'head' ? 0.95 : 0.3;
    const y = crop === 'body' ? 0.86 : crop === 'head' ? 1.24 : 0.92;
    const d = Math.max(h, (crop === 'body' ? 1.05 : crop === 'head' ? 0.95 : .3) / (cw / ch)) / 2 / Math.tan(10 * Math.PI / 180);
    cam.position.set(0, y + d * 0.12, d); cam.lookAt(0, y, 0);
    if (crop === 'hand') { const v = p.handPos(new THREE.Vector3()); cam.position.set(v.x, v.y, v.z + 0.6); cam.lookAt(v); }
    const x = (i % cols) * cw, yy = (rows - 1 - Math.floor(i / cols)) * ch;
    r.setViewport(x, yy, cw, ch); r.setScissor(x, yy, cw, ch); r.render(s, cam);
    tris = Math.max(tris, r.info.render.triangles); calls = r.info.render.calls;
    if (c.label) { const l = document.createElement('div'); l.textContent = c.label; l.style.cssText = `position:absolute;left:${x}px;top:${Math.floor(i / cols) * ch + ch - 26}px;width:${cw}px;text-align:center;font:600 14px ui-rounded,Nunito,sans-serif;color:#5b3a78`; document.body.append(l); }
  });
  return { tris, calls };
};
(window as any).randomLook = (all: boolean) => randomLook(base as Look, all);
(window as any).ready = true;
