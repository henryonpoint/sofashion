// Development only: contact sheets of the horses. window.sheet([{ look, yaw, v, ph, pose, ride, … }], width, height, columns)
import * as THREE from 'three';
import { PLAIN, type HorseLook } from '../src/game/horses';
import { HorseView, type HorsePose } from '../src/view/horse';
import { Doll } from '../src/view/doll';
import { ridingHelmet } from '../src/view/horse/helmet';
import { Rider } from '../src/view/horse/ride';
import { START } from '../src/game/look';
import { START_OUTFIT, type Outfit } from '../src/game/outfit';
import { setLight } from '../src/view/material';
THREE.ColorManagement.enabled = false; const r = new THREE.WebGLRenderer({ alpha: false, canvas: document.getElementById('c') as HTMLCanvasElement, antialias: true, preserveDrawingBuffer: true }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false;
const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); const sky = new THREE.Scene(); sky.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, vertexShader: 'varying vec2 u; void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u; void main(){ vec3 c=mix(vec3(.72,.83,.55),vec3(.80,.89,.66),smoothstep(0.,.42,u.y)); vec3 s=mix(vec3(1.,.96,.88),vec3(.72,.88,.96),smoothstep(.44,1.,u.y)); gl_FragColor=vec4(mix(c,s,smoothstep(.36,.52,u.y)),1.);}' })));
export interface Shot { look?: Partial<HorseLook>; yaw?: number; up?: number; tall?: number; cy?: number; cz?: number; v?: number; turn?: number; /** Part of the stride to stop at. */ ph?: number; pose?: HorsePose; secs?: number; hop?: number; far?: boolean; time?: 'day' | 'sunset' | 'night'; dirty?: number; shine?: number; ride?: boolean; wear?: Outfit; saddle?: object }
async function sheet(shots: Shot[], W = 400, H = 400, cols = 4): Promise<object> {
  const rows = Math.ceil(shots.length / cols); r.setPixelRatio(1); r.setSize(W * Math.min(cols, shots.length), H * rows); r.setClearColor('#d6e8cf'); r.setScissorTest(false); r.clear(); r.setScissorTest(true); let tris = 0;
  for (const [i, s] of shots.entries()) {
    const h = await HorseView.make({ ...PLAIN, ...s.look }, s.far); const scene = new THREE.Scene(); scene.add(h.group); setLight(s.time ?? 'day', false); h.pose = s.pose ?? 'idle'; h.speed = s.v ?? 0; h.turn = s.turn ?? 0; h.dirty = s.dirty ?? 0; h.shine = s.shine ?? 0.6; let R: Rider | null = null; if (s.ride) { const d = await Doll.make(START, s.wear ?? START_OUTFIT); scene.add(d.group); d.helmet(ridingHelmet()); R = new Rider(h, d, s.look?.leather ?? PLAIN.leather, s.look?.saddle === 'western'); if (s.saddle) Object.assign(R.saddle, s.saddle); } let t = 1; const g = h.group; const st = (): void => { const d = 1 / 60; g.rotation.y += h.turn * d; g.position.x += Math.sin(g.rotation.y) * h.speed * d; g.position.z += Math.cos(g.rotation.y) * h.speed * d; h.update(d, t); R?.update(d, t); t += d; };
    for (let k = 0; k < (s.secs ?? 2) * 60; k++) st(); if (s.ph !== undefined && h.speed) for (let k = 0; k < 300; k++) { st(); const e = Math.abs(h.steps.phase - s.ph); if (Math.min(e, 1 - e) < 0.014) break; } if (s.hop !== undefined) { h.hop(0.8, 0.42); for (let k = 0; k < s.hop * 48; k++) st(); }
    const cam = new THREE.PerspectiveCamera(16, W / H, 0.1, 60); const tall = s.tall ?? 2.1; const d = tall / 2 / Math.tan(8 * Math.PI / 180); const yaw = (s.yaw ?? 40) * Math.PI / 180 + g.rotation.y; const up = (s.up ?? 8) * Math.PI / 180; const c = new THREE.Vector3(0, s.cy ?? 0.88, s.cz ?? 0.12).applyAxisAngle(new THREE.Vector3(0, 1, 0), g.rotation.y).add(g.position); cam.position.set(c.x + Math.sin(yaw) * Math.cos(up) * d, c.y + Math.sin(up) * d, c.z + Math.cos(yaw) * Math.cos(up) * d); cam.lookAt(c);
    const x = (i % cols) * W; const y = (rows - 1 - Math.floor(i / cols)) * H; r.setViewport(x, y, W, H); r.setScissor(x, y, W, H); r.render(sky, flat); r.clearDepth(); r.render(scene, cam); tris = Math.max(tris, h.triangles); R?.dispose(); R?.doll.dispose(); h.dispose();
  }
  return { tris };
}
Object.assign(window, { sheet, HorseView, THREE, ready: true });
