import * as THREE from 'three';
import { store } from '../../../store';
import type { Play } from '../../play';

/** One tall mirror on the back wall: she and whoever is close are really seen in it, before a soft painted picture of the other side of the shop. */
const vs = 'varying vec3 vW; varying vec2 vU; void main(){ vec4 q=modelMatrix*vec4(position,1.); vW=q.xyz; vU=position.xy; gl_Position=projectionMatrix*viewMatrix*q; }';
const fs = `varying vec3 vW; varying vec2 vU; uniform sampler2D map,who; uniform vec3 tint; uniform float zm,live; uniform vec2 px;
void main(){ vec3 d=normalize(vW-cameraPosition); float t=(zm-5.6-cameraPosition.z)/d.z; vec3 q=cameraPosition+d*t; vec3 c=texture2D(map,clamp(vec2(.5-q.x/9.8,q.y/3.4),.004,.996)).rgb;
if(q.y<0.){ float s=-cameraPosition.y/d.y; float z=zm-(cameraPosition+d*s).z; c=vec3(.75,.57,.38)*(.84+.16*smoothstep(0.,5.6,5.6-z)); }
c*=tint; c=mix(c,vec3(.84,.87,.93)*tint,.16);
if(live>.5){ vec2 u=gl_FragCoord.xy/px; vec4 w=texture2D(who,vec2(1.-u.x,u.y)); c=mix(c,w.rgb*vec3(.97,.98,1.)/max(w.a,.001),w.a*.96); }
float g=vU.x*.94+vU.y*.34; float s=smoothstep(.04,.034,abs(g+.1))+.6*smoothstep(.014,.011,abs(g)); c+=.08*s*tint; gl_FragColor=vec4(c,1.); }`;
export function glass(g: Play, x: number, y: number, w: number, h: number, z: number): void {
  const dark = store.get().time === 'night'; const c = document.createElement('canvas'); c.width = 512; c.height = 168; const q = c.getContext('2d')!; const box = (col: string, a: number, b: number, e: number, f: number): void => { q.fillStyle = col; q.fillRect(a, b, e, f); };
  box('#f3e7d2', 0, 0, 512, 168); box('#c08e5c', 0, 118, 512, 50); box('#7d5538', 0, 115, 512, 4); box('#b98552', 0, 0, 512, 10); for (let i = 0; i < 30; i++) box('#a9794c', i * 18, 119, 1, 49);
  for (const u of [60, 380]) { box('#7d5538', u - 4, 34, 98, 66); box(dark ? '#31406f' : '#cfe6f5', u, 38, 90, 58); box(dark ? '#5a6a9c' : '#ffffff', u, 78, 90, 18); box('#8fa9c4', u + 20, 62, 46, 16); box('#f3e7d2', u + 43, 38, 3, 58); } box('#7d5538', 214, 40, 84, 60); ['#c9503f', '#47705a', '#e8b872', '#4f6b8c'].forEach((k, i) => box(k, 220 + i * 19, 46, 15, 48));
  const map = g.keep(new THREE.CanvasTexture(c)); map.generateMipmaps = false; map.minFilter = THREE.LinearFilter;
  const m = g.keep(new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: { map: { value: map }, who: { value: null }, tint: { value: new THREE.Color(1, 1, 1) }, zm: { value: z }, live: { value: 0 }, px: { value: new THREE.Vector2() } } }));
  const o = g.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), m)); o.position.set(x, y + h / 2, z); let to: THREE.WebGLRenderTarget | null = null; const cam = new THREE.PerspectiveCamera(); cam.matrixAutoUpdate = cam.matrixWorldAutoUpdate = false; const flip = new THREE.Matrix4().makeScale(-1, 1, 1); const size = new THREE.Vector2(); const old = new THREE.Color(); const W = g.w;
  g.p.leave(() => { to?.dispose(); to = null; });
  g.p.each(() => {
    const t = store.get().time; (m.uniforms.tint!.value as THREE.Color).setRGB(...(t === 'night' ? [0.86, 0.77, 0.7] : t === 'sunset' ? [1, 0.94, 0.88] : [1, 1, 1]) as [number, number, number]);
    const near = W.me.x > x - 3 && W.me.x < x + 2.6 && Math.abs(W.cam.position.x - x) < 7; m.uniforms.live!.value = near ? 1 : 0; if (!near) return; const r = W.stage.renderer; r.getDrawingBufferSize(size); (m.uniforms.px!.value as THREE.Vector2).copy(size); const [a, b] = [Math.round(size.x * 0.6), Math.round(size.y * 0.6)]; if (!to) to = new THREE.WebGLRenderTarget(a, b, { samples: 2 }); else if (to.width !== a || to.height !== b) to.setSize(a, b); m.uniforms.who!.value = to.texture;
    const v = W.cam; v.updateMatrixWorld(); cam.matrixWorldInverse.multiplyMatrices(v.matrixWorldInverse, new THREE.Matrix4().makeTranslation(0, 0, 2 * z).multiply(new THREE.Matrix4().makeScale(1, 1, -1))); cam.matrixWorld.copy(cam.matrixWorldInverse).invert(); cam.projectionMatrix.multiplyMatrices(flip, v.projectionMatrix); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    const auto = r.autoClear; const al = r.getClearAlpha(); r.getClearColor(old); r.setRenderTarget(to); r.setClearColor(0, 0); r.clear(); r.autoClear = false;
    for (const n of [W.me, ...g.p.people.filter((n) => n !== W.me && n.doll.group.visible && Math.abs(n.x - x) < 1.7).slice(0, 2)]) if (n.doll.group.visible) r.render(n.doll.group as unknown as THREE.Scene, cam);
    r.setRenderTarget(null); r.autoClear = auto; r.setClearColor(old, al);
  });
}
