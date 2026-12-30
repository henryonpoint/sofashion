import * as THREE from 'three';
import { store } from '../../store';
import type { Place, World } from '../world';
import { midOf, ROOMS, type RoomId } from './rooms';

/** What hangs on the wall across the room, seen only in the glass: soft shapes are enough. */
const LOOKS: Partial<Record<RoomId, { wall: string; line: string; low: string; floor: string; bits: (x: CanvasRenderingContext2D) => void }>> = {
  dressing: { wall: '#f6eef4', line: '#e6daf2', low: '#fbf6ee', floor: '#dcc5a4', bits: (x) => { const rail = (u: number, l: string[]): void => { x.fillStyle = '#fbf8f3'; x.fillRect(u - 6, 78, 152, 146); x.fillStyle = '#c9b3e2'; x.fillRect(u, 86, 140, 132); l.forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.roundRect(u + 6 + i * 19, 96, 15, 74 + (i * 37) % 44, 5); x.fill(); }); x.fillStyle = '#d9a94a'; x.fillRect(u, 91, 140, 4); }; rail(24, ['#8e2f4f', '#fff6e6', '#e4ab9f', '#b99be0', '#f2cf72', '#8fae8b', '#fff']); rail(350, ['#f2cf72', '#fff', '#a78be0', '#e9b6cf', '#7f9fc4', '#fff6e6', '#8e2f4f']); x.fillStyle = '#fffaf0'; x.fillRect(214, 66, 88, 158); x.fillStyle = '#e8dcc8'; x.fillRect(222, 76, 72, 66); x.fillRect(222, 152, 72, 66); } },
  foyer: { wall: '#f1e8f4', line: '#dccbe8', low: '#fffaf2', floor: '#ddd0e2', bits: (x) => { for (const u of [96, 356]) { x.fillStyle = '#fffaf0'; x.beginPath(); x.roundRect(u - 38, 50, 76, 120, [38, 38, 0, 0]); x.fill(); x.fillStyle = '#d5ebf5'; x.beginPath(); x.roundRect(u - 31, 57, 62, 108, [31, 31, 0, 0]); x.fill(); } } },
  living: { wall: '#e9dff2', line: '#d3c3e6', low: '#e9dff2', floor: '#e2cfae', bits: (x) => { x.fillStyle = '#d9a94a'; x.fillRect(170, 60, 120, 84); x.fillStyle = '#f3e6d6'; x.fillRect(176, 66, 108, 72); x.fillStyle = '#e4ab9f'; x.beginPath(); x.arc(214, 104, 20, 0, 7); x.fill(); x.fillStyle = '#9fb08c'; x.beginPath(); x.arc(246, 112, 16, 0, 7); x.fill(); x.fillStyle = '#fff3d0'; x.beginPath(); x.arc(90, 110, 26, 0, 7); x.fill(); } },
};
const W = 512; const H = 256;
const vs = 'varying vec3 vW; varying vec2 vU; void main(){ vec4 q=modelMatrix*vec4(position,1.); vW=q.xyz; vU=position.xy; gl_Position=projectionMatrix*viewMatrix*q; }';
// The glass looks through to a painted room as far behind it as the real one is in front, and to whoever stands before it.
const fs = `varying vec3 vW; varying vec2 vU; uniform sampler2D map,who; uniform vec3 fl,tint; uniform vec4 box; uniform float zm,deep,live; uniform vec2 px;
void main(){ vec3 d=normalize(vW-cameraPosition); float t=(zm-deep-cameraPosition.z)/d.z; vec3 q=cameraPosition+d*t; vec3 c=texture2D(map,clamp(vec2(1.-(q.x-box.x)/box.y,q.y/box.z),.004,.996)).rgb;
if(q.y<0.){ float s=-cameraPosition.y/d.y; float z=zm-(cameraPosition+d*s).z; c=fl*(.86+.16*smoothstep(0.,deep,deep-z)); }
c=c*tint; c=mix(c,vec3(.80,.85,.95)*tint,.16);
if(live>.5){ vec2 u=gl_FragCoord.xy/px; vec4 w=texture2D(who,vec2(1.-u.x,u.y)); c=mix(c,w.rgb*vec3(.97,.98,1.)/max(w.a,.001),w.a*.96); }
float g=vU.x*.94+vU.y*.34; float s=smoothstep(.035,.03,abs(g+.02))+.6*smoothstep(.013,.01,abs(g-.055)); c+=.10*s*tint; gl_FragColor=vec4(c,1.); }`;
/** The mirrors of the house. In the dressing room they really show her, from every step she takes. */
export class Mirrors {
  private mats: { id: RoomId; m: THREE.ShaderMaterial; x: number; zm: number }[] = []; private junk: { dispose(): void }[] = []; private to: THREE.WebGLRenderTarget | null = null; private cam = new THREE.PerspectiveCamera(); private old = new THREE.Color(); private size = new THREE.Vector2(); private flip = new THREE.Matrix4().makeScale(-1, 1, 1);
  constructor(private w: World, private p: Place) {
    this.cam.matrixAutoUpdate = false; this.cam.matrixWorldAutoUpdate = false;
    p.each(() => this.step()); p.leave(() => { for (const j of this.junk) j.dispose(); this.to?.dispose(); });
  }
  /** Glass on the back wall of a room. `y` is its lower edge; `top` says whether it ends in a half circle or is an oval. */
  hang(id: RoomId, x: number, y: number, w: number, h: number, z: number, top: 'arch' | 'oval'): void {
    const s = new THREE.Shape(); if (top === 'oval') s.absellipse(0, h / 2, w / 2, h / 2, 0, Math.PI * 2); else { const r = w / 2; s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, Math.PI, false); } const g = new THREE.ShapeGeometry(s, 20); this.junk.push(g);
    let k = this.mats.find((q) => q.id === id); if (!k) this.mats.push(k = this.make(id, z)); const o = new THREE.Mesh(g, k.m); o.position.set(midOf(id) + x, y, z); this.p.built.root.add(o);
  }
  private make(id: RoomId, z: number): (typeof this.mats)[number] {
    const l = LOOKS[id]!; const r = ROOMS.find((q) => q.id === id)!; const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')!; x.fillStyle = l.wall; x.fillRect(0, 0, W, H); x.fillStyle = l.line; for (let i = 0; i < 40; i++) x.fillRect(i * 13, 0, 3, H); x.fillStyle = l.low; x.fillRect(0, 186, W, 70); x.fillStyle = l.line; x.fillRect(0, 184, W, 3); l.bits(x);
    const map = new THREE.CanvasTexture(c); map.generateMipmaps = false; map.minFilter = THREE.LinearFilter; const m = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: { map: { value: map }, who: { value: null }, fl: { value: new THREE.Color(l.floor).convertLinearToSRGB() }, tint: { value: new THREE.Color(1, 1, 1) }, box: { value: new THREE.Vector4(midOf(id) - r.w / 2, r.w, r.h, 0) }, zm: { value: z }, deep: { value: 5.6 }, live: { value: 0 }, px: { value: new THREE.Vector2(1, 1) } } });
    this.junk.push(map, m); return { id, m, x: midOf(id), zm: z };
  }
  private step(): void {
    const { w } = this; const t = store.get().time; const night = t === 'night'; for (const k of this.mats) k.m.uniforms.tint!.value.setRGB(...(night ? [0.78, 0.7, 0.66] : t === 'sunset' ? [1, 0.93, 0.88] : [1, 1, 1]) as [number, number, number]);
    const k = this.mats.find((q) => q.id === 'dressing'); if (!k) return; const near = Math.abs(w.cam.position.x - k.x) < 9; k.m.uniforms.live!.value = near ? 1 : 0; if (!near) { this.to?.dispose(); this.to = null; k.m.uniforms.who!.value = null; return; }
    const r = w.stage.renderer; r.getDrawingBufferSize(this.size); k.m.uniforms.px!.value.copy(this.size); const [a, b] = [Math.round(this.size.x * 0.6), Math.round(this.size.y * 0.6)]; if (!this.to) this.to = new THREE.WebGLRenderTarget(a, b, { samples: 2 }); else if (this.to.width !== a || this.to.height !== b) this.to.setSize(a, b); k.m.uniforms.who!.value = this.to.texture;
    // Look through a camera on the other side of the glass; turned over sideways, so that fronts stay fronts.
    const c = this.cam; const v = w.cam; v.updateMatrixWorld(); const m = new THREE.Matrix4().makeTranslation(0, 0, 2 * k.zm).multiply(new THREE.Matrix4().makeScale(1, 1, -1)); c.matrixWorldInverse.multiplyMatrices(v.matrixWorldInverse, m); c.matrixWorld.copy(c.matrixWorldInverse).invert(); c.projectionMatrix.multiplyMatrices(this.flip, v.projectionMatrix); c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    const auto = r.autoClear; const al = r.getClearAlpha(); r.getClearColor(this.old); r.setRenderTarget(this.to); r.setClearColor(0, 0); r.clear(); r.autoClear = false;
    const l = this.p.people.filter((q) => q !== w.me && q.doll.group.visible && Math.abs(q.doll.group.position.x - k.x) < 4.3).sort((x, y) => x.doll.group.position.z - y.doll.group.position.z).slice(0, 2);
    for (const q of [w.me, ...l]) if (q.doll.group.visible) r.render(q.doll.group as unknown as THREE.Scene, c);
    r.setRenderTarget(null); r.autoClear = auto; r.setClearColor(this.old, al);
  }
}
