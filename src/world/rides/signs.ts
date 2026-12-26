import * as THREE from 'three';
import type { Play } from '../play';

/** Every name in the park is painted on one picture, so all signs together are drawn in one go. They glow a little in the evening by themselves. */
const LIST: [text: string, x: number, y: number, z: number, w: number, h: number, col: string][] = [['Starlight', -21.5, 4.92, -3.5, 5.6, 0.9, '#ffe9b0'], ['Log flume', -14.05, 1.95, -5.15, 2.7, 0.58, '#bdf0ff'], ['Ring toss', 8.6, 3.31, -4.22, 2.1, 0.5, '#ffd3e2'], ['Water race', 16.9, 3.31, -4.22, 2.1, 0.5, '#bdf0ff'], ['Coaster', 14.1, 2.93, -4.38, 1.75, 0.6, '#ffe9b0'], ['Bumper cars', 23.7, 3.42, -2.42, 3.6, 0.42, '#ffd3e2'], ['High striker', 11.4, 5.72, -4.4, 2.0, 0.46, '#ffd3e2'], ['Big wheel', -21.5, 1.22, -10.86, 1.9, 0.46, '#ffe9b0'], ['Carousel', -5.6, 4.06, -2.9, 2.3, 0.56, '#ffe9b0'], ['Flying chairs', 2.2, 1.0, -3.62, 2.3, 0.5, '#bdf0ff'], ['Glitter bar', -1.1, 2.62, -2.52, 1.3, 0.34, '#ffd3e2'], ['Cotton candy', -9.9, 0.62, -1.83, 1.3, 0.32, '#ff5f93'], ['Popcorn', 5.6, 0.62, -2.13, 1.2, 0.34, '#e8395f'], ['Lemonade', 18.4, 0.62, -1.53, 1.2, 0.34, '#c98a10']];
/** These hang in the air, so they get a board of their own. */
const BOARD = new Set(['Big wheel', 'Carousel', 'Flying chairs', 'Glitter bar', 'High striker']);
export function signs(g: Play): THREE.Mesh {
  const c = document.createElement('canvas'); const W = c.width = 1024; const ROW = 128; c.height = 1024; const x = c.getContext('2d')!; const pos: number[] = []; const uv: number[] = []; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  LIST.forEach(([s, px, py, pz, w, h, col], i) => {
    const X = (i % 2) * W / 2; const Y = Math.floor(i / 2) * ROW; const k = Math.min(504 / w, 120 / h); const cw = w * k; const ch = h * k; const [mx, my] = [X + W / 4, Y + ROW / 2]; const dark = !/^#(5|c|e8|ff5)/.test(col);
    if (!dark) { x.fillStyle = '#fffaf0'; x.beginPath(); x.roundRect(mx - cw / 2, my - ch / 2, cw, ch, ch * 0.4); x.fill(); }
    if (BOARD.has(s)) { x.fillStyle = '#ffcf5c'; x.beginPath(); x.roundRect(mx - cw / 2, my - ch / 2, cw, ch, ch * 0.36); x.fill(); x.fillStyle = '#5b3a78'; x.beginPath(); x.roundRect(mx - cw / 2 + 6, my - ch / 2 + 6, cw - 12, ch - 12, ch * 0.3); x.fill(); } let f = ch * 0.74; x.font = `800 ${f}px ui-rounded,"SF Pro Rounded","Arial Rounded MT Bold",Nunito,Quicksand,system-ui,sans-serif`; f *= Math.min(1, cw * 0.9 / x.measureText(s).width); x.font = x.font.replace(/[\d.]+px/, `${f}px`);
    if (dark) { x.shadowColor = '#ff7ab0'; x.shadowBlur = 12; } x.fillStyle = col; x.fillText(s, mx, my + f * 0.05); x.shadowBlur = 0; x.shadowColor = 'transparent';
    const [u0, u1, v0, v1] = [(mx - cw / 2) / W, (mx + cw / 2) / W, 1 - (my + ch / 2) / 1024, 1 - (my - ch / 2) / 1024]; for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { pos.push(px + (a! - 0.5) * w, py + (b! - 0.5) * h, pz); uv.push(a ? u1 : u0, b ? v1 : v0); }
  });
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); const t = g.keep(new THREE.CanvasTexture(c)); t.anisotropy = 4; const m = g.add(new THREE.Mesh(q, g.keep(new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })))); m.renderOrder = 3; return m;
}
