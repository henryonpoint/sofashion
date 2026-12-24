// Contact sheet for looking at the pets: dev/pets.html?kind=cat&poses=idle,sit&yaw=0,90&col=0&ear=0&tail=0&wear=collar:0&s=300&t=1.2&time=night&row=yaw|col|ear|tail|wear
import * as THREE from 'three';
import { PetDoll, type PetPose } from '../src/view/petdoll';
import { setLight } from '../src/view/material';
const q = new URLSearchParams(location.search); const l = (k: string, d: string): string[] => (q.get(k) ?? d).split(',');
const kind = (q.get('kind') ?? 'cat') as 'cat' | 'dog'; const poses = l('poses', 'idle') as PetPose[]; const yaws = l('yaw', '0,35,90,180'); const cols = l('col', '0'); const ears = l('ear', '0'); const tails = l('tail', '0'); const wears = l('wear', ''); const S = +(q.get('s') ?? 260); const T = +(q.get('t') ?? 1.2); const n = Math.max(yaws.length, cols.length, ears.length, tails.length, wears.length);
const r = new THREE.WebGLRenderer({ canvas: document.getElementById('c') as HTMLCanvasElement, antialias: true, preserveDrawingBuffer: true }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.setSize(S * n, S * poses.length); r.setClearColor('#ffe9f1'); r.autoClear = false; r.clear(); r.setScissorTest(true); setLight((q.get('time') ?? 'day') as 'day', true);
const cam = new THREE.PerspectiveCamera(22, 1, 0.1, 20); const tall = +(q.get('tall') ?? 0.72); const cy = +(q.get('cy') ?? 0.24); const pitch = +(q.get('pitch') ?? 14) * Math.PI / 180; const d = tall / 2 / Math.tan(11 * Math.PI / 180); cam.position.set(0, cy + Math.sin(pitch) * d, Math.cos(pitch) * d); cam.lookAt(0, cy, 0);
void (async () => {
  for (let y = 0; y < poses.length; y++) for (let x = 0; x < n; x++) {
    const p = await PetDoll.make({ kind, col: +(cols[x % cols.length]!), ear: +(ears[x % ears.length]!), tail: +(tails[x % tails.length]!), wear: wears[x % wears.length]!.split('~').filter(Boolean) }); const s = new THREE.Scene(); s.add(p.group); p.group.rotation.y = +yaws[x % yaws.length]! * Math.PI / 180; p.pose = poses[y]!; p.speed = 1; p.snap(); for (let i = 0; i < T * 30; i++) p.update(1 / 30, i / 30);
    r.setViewport(x * S, (poses.length - 1 - y) * S, S, S); r.setScissor(x * S, (poses.length - 1 - y) * S, S, S); r.render(s, cam);
  }
  document.title = 'done';
})();
