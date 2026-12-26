import { useEffect, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import { MAX_PHOTOS } from '../game/save';
import { store } from '../store';
import type { Pose } from '../view/doll';
import type { World } from '../world/world';
import { art } from './art';
import { icons } from './icons';

const Pic = ({ n }: { n: string }): ReactNode => <span className="pic" dangerouslySetInnerHTML={{ __html: art[n] ?? '' }} />;
const POSES: { pose: Pose; pic: string; label: string }[] = [{ pose: 'idle', pic: 'idle', label: 'Stand' }, { pose: 'wave', pic: 'hand', label: 'Wave' }, { pose: 'cheer', pic: 'cheer', label: 'Cheer' }, { pose: 'dance', pic: 'dance', label: 'Dance' }, { pose: 'laugh', pic: 'laugh', label: 'Laugh' }, { pose: 'phone', pic: 'phone', label: 'Selfie' }];
export const FRAMES = ['plain', 'white', 'hearts', 'film', 'stars'] as const; type Frame = typeof FRAMES[number];
/** The size of a picture: 3:4, or the shape of the whole screen on an upright phone, where the picture fills it. Always about as many dots. */
const sizeOf = (r: { width: number; height: number }, dots: number): [w: number, h: number] => { const a = Math.max(0.45, Math.min(0.8, r.width / Math.max(1, r.height))); const w = Math.round(Math.sqrt(dots * a)); return [w, Math.round(w / a)]; };

const load = (svg: string): Promise<HTMLImageElement> => new Promise((r, no) => { const i = new Image(); i.onload = () => r(i); i.onerror = no; i.src = `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" '))}`; });
/** Draw what the camera sees, cut to the frame, with a border around it. */
async function snap(w: World, frame: Frame, box: DOMRect): Promise<HTMLCanvasElement> {
  const [W, H] = sizeOf(box, 720 * 960); const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!; const v = w.stage.canvas; const r = v.getBoundingClientRect(); const k = v.width / r.width;
  const cols = /linear-gradient\((.+?)(?:, ?)((?:rgb|#).+?) 62%\)/.exec(v.style.background); const sky = g.createLinearGradient(0, 0, 0, H * 0.62); sky.addColorStop(0, cols?.[1] ?? '#bfe6ff'); sky.addColorStop(1, cols?.[2] ?? '#ffeaf3'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  // Drawn and copied in one go, because the picture is gone after the browser shows it.
  w.frame(0, 0, v.clientWidth, v.clientHeight); g.drawImage(v, (box.left - r.left) * k, (box.top - r.top) * k, box.width * k, box.height * k, 0, 0, W, H);
  if (frame === 'white') { g.fillStyle = '#fffdfb'; for (const [x, y, a, b] of [[0, 0, W, 40], [0, 0, 40, H], [W - 40, 0, 40, H], [0, H - 150, W, 150]]) g.fillRect(x!, y!, a!, b!); const h = await load(art.heart!); g.drawImage(h, W / 2 - 34, H - 112, 68, 68); }
  if (frame === 'film') { g.fillStyle = '#2e2440'; g.fillRect(0, 0, W, 84); g.fillRect(0, H - 84, W, 84); g.fillStyle = '#fff3f8'; for (let i = 0; i < (W - 20) / 78; i++) for (const y of [22, H - 62]) { g.beginPath(); g.roundRect(18 + i * 78, y, 46, 40, 10); g.fill(); } }
  if (frame === 'hearts' || frame === 'stars') { g.strokeStyle = frame === 'hearts' ? '#ffb3d1' : '#cdb1ff'; g.lineWidth = 44; g.strokeRect(0, 0, W, H); const h = await load(art[frame === 'hearts' ? 'heart' : 'star']!); for (let i = 0; i < 30; i++) { const s = 46 + (i * 37 % 5) * 9; const [x, y] = i < 7 ? [i * W / 6, 14] : i < 14 ? [(i - 7) * W / 6, H - 14] : i < 22 ? [12, (i - 14) * H / 8 + 60] : [W - 12, (i - 22) * H / 8 + 60]; g.save(); g.translate(x, y); g.rotate(((i * 53) % 9 - 4) * 0.09); g.drawImage(h, -s / 2, -s / 2, s, s); g.restore(); } }
  return c;
}
export function download(url: string): void { const a = document.createElement('a'); a.href = url; a.download = `so-fashion-${Date.now().toString(36)}.jpg`; document.body.append(a); a.click(); a.remove(); }

/** Photo mode: buttons away, a frame, a pose, a picture to keep. */
export function Camera({ w, who, close }: { w: World; who: string; close: () => void }): ReactNode {
  const [pose, setPose] = useState<Pose | ''>(w.me.sitting || w.me.doll.pose === 'hold' ? '' : 'wave'); const [frame, setFrame] = useState<Frame>('plain'); const [pic, setPic] = useState<string | null>(null); const [kept, setKept] = useState(false); const [full, setFull] = useState(false); const box = useRef<HTMLDivElement>(null); const poseRef = useRef(pose); poseRef.current = pose; const busy = useRef(false);
  useEffect(() => {
    const { me } = w; const n = w.life.find(who); const third = n?.led ? w.life.meeting.lineUp(n) : null; const mid = new THREE.Vector3(); if (me.walking) me.halt(); w.busy = true; w.hidePins(true);
    const r0 = box.current?.getBoundingClientRect(); const cv = w.stage.canvas; const tall = Math.min(third ? 6.6 : 5, Math.max(2.5, (third ? 2.7 : n ? 1.9 : 1.15) * cv.clientHeight / (r0?.width ?? 300)));
    const f = { at: mid, tall, pitch: cv.clientHeight > cv.clientWidth ? 11 : 8, yaw: 0, clear: 0.9 }; w.focus = f; if (n) { n.hold(true); w.life.space(n); } me.faceAngle(0); if (n) n.p.faceAngle(0); if (third) { third.hold(true); third.p.faceAngle(0); }
    const grab = { down: () => false, drag: () => {}, up: () => {}, tap: () => true }; w.grab = { ...grab, pinch: (k) => { f.tall = Math.min(third ? 6.6 : 5, Math.max(0.9, f.tall / k)); }, down: () => true, drag: (_p, dx, dy) => { f.yaw = Math.max(-60, Math.min(60, f.yaw - dx * 0.35)); f.pitch = Math.max(-2, Math.min(50, f.pitch + dy * 0.2)); } };
    // The frame, or on an upright phone the part of it above the buttons, is not in the middle of the screen, so the camera aims a little lower than the person.
    const aim = (): void => { const r = box.current?.getBoundingClientRect(); const g = me.doll.group.position; const off = r ? ((r.top + r.bottom) / 2 - (r.width > cv.clientWidth - 2 ? 26 : 0) - cv.getBoundingClientRect().top) / cv.clientHeight - 0.5 : 0; mid.set(third ? g.x : n ? (n.p.x + g.x) / 2 : g.x, (me.sitting ? g.y + 0.35 : 0.86) + off * f.tall, n ? (n.p.z + g.z) / 2 : g.z);
      // Things right in front of them are left out, but never the ground at the bottom of the picture.
      const up = f.pitch * Math.PI / 180; const half = w.cam.fov * Math.PI / 360; const d = f.tall / 2 / Math.tan(half); f.clear = Math.min(d - 0.3, Math.max(0.9, d - (mid.y + d * Math.sin(up)) / Math.sin(up + half) * Math.cos(half) + 0.2)); };
    // Customers who sit between them and the camera are left out as well.
    const away = new Set<THREE.Object3D>(); const part = (): void => { const a = f.yaw * Math.PI / 180; for (const q of w.place?.people ?? []) { const g = q.doll.group; if (w.life.here.some((x) => x.p === q)) continue; const x = g.position.x - mid.x; const z = g.position.z - mid.z; const near = x * Math.sin(a) + z * Math.cos(a) > 0.35 && Math.abs(x * Math.cos(a) - z * Math.sin(a)) < 1.7; if (near && g.visible) { g.visible = false; away.add(g); } else if (!near && away.delete(g)) g.visible = true; } };
    const place = w.place; const keep = setInterval(() => { aim(); part(); const want = poseRef.current; if (!want) return; if (me.sitting) { me.stand(); me.faceAngle(0); } if (me.doll.pose !== want) me.act(want, 1e9); }, 60); aim();
    return () => { clearInterval(keep); for (const g of away) g.visible = true; if (n) n.hold(false); third?.hold(false); if (w.place === place) { w.focus = null; w.grab = null; w.busy = false; w.hidePins(false); } if (!me.sitting) { me.act('idle', 0.01); } };
  }, [w, who]);
  useEffect(() => { const k = (e: KeyboardEvent): void => { if (e.key === 'Escape') close(); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [close]);
  const shoot = async (): Promise<void> => {
    if (busy.current || !box.current) return; busy.current = true; const r = box.current.getBoundingClientRect(); const c = await snap(w, frame, r); sfx.snip(); const v = new THREE.Vector3(); const o = w.stage.canvas.getBoundingClientRect();
    const seen = w.life.here.filter((n) => { v.set(n.p.x, 1.1, n.p.z).project(w.cam); const x = o.left + (v.x + 1) / 2 * o.width; const y = o.top + (1 - v.y) / 2 * o.height; return v.z < 1 && x > r.left && x < r.right && y > r.top && y < r.bottom && n.far(w.me.x, w.me.z) < 6; }).map((n) => n.id);
    setPic(c.toDataURL('image/jpeg', 0.92)); setKept(false); w.life.shot(seen); busy.current = false;
  };
  const keep = async (): Promise<void> => {
    if (!pic || kept) return; if (store.get().album.length >= MAX_PHOTOS) { setFull(true); sfx.nope(); return; }
    const i = new Image(); i.src = pic; await i.decode(); const c = document.createElement('canvas'); [c.width, c.height] = sizeOf(i, 420 * 560); c.getContext('2d')!.drawImage(i, 0, 0, c.width, c.height); store.set({ album: [...store.get().album, c.toDataURL('image/jpeg', 0.8)] }); setKept(true); sfx.sparkle();
  };
  return <div className="life-cam">
    {!pic && <><div className={`cam-box ${frame}`} ref={box}><i /><i /><i /><i /></div>
      <div className="cam-bar"><div className="cam-row">{POSES.map((p) => <button key={p.pose} aria-label={p.label} aria-pressed={pose === p.pose} onClick={() => { sfx.tap(); setPose(p.pose); }}><Pic n={p.pic} /></button>)}</div>
        <div className="cam-row frames">{FRAMES.map((f) => <button key={f} aria-label={`Frame: ${f}`} aria-pressed={frame === f} onClick={() => { sfx.tap(); setFrame(f); }}><b className={f} /></button>)}<button className="shoot" aria-label="Take the picture" onClick={() => void shoot()}><b /></button></div></div>
      <button className="round cam-shut" aria-label="Close" onClick={() => { sfx.tap(); close(); }}>{icons.close}</button></>}
    {pic && <div className="cam-shot"><img src={pic} alt="Your photo" /><div className="row">
      <button className="round" aria-label="Another one" onClick={() => { sfx.tap(); setPic(null); setFull(false); }}><Pic n="camera" /></button>
      <button className="round" aria-label="Download" onClick={() => { sfx.pop(); download(pic); }}><Pic n="save" /></button>
      {full ? <button className="done" onClick={() => { close(); w.sheet('phone', { tab: 'camera' }); }}>Album full</button> : <button className="done" disabled={kept} onClick={() => void keep()}>{kept ? 'Kept!' : 'Keep it'}</button>}
      <button className="round" aria-label="Close" onClick={() => { sfx.tap(); close(); }}>{icons.close}</button></div></div>}
  </div>;
}
