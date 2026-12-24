import { useEffect, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import { MAX_PHOTOS } from '../../game/save';
import { store, useSave } from '../../store';
import { shrink } from '../../view/cover';
import type { Pose } from '../../view/doll';
import { decorators } from '../../world/decorators';
import { keepCover } from '../../world/jobs';
import type { Place } from '../../world/world';
import { icons } from '../icons';
import { Pic, type SheetProps } from '../App';
import { download } from '../Camera';
import './roomphoto.css';

const W = 960; const H = 1280; const SERIF = 'Didot, "Bodoni 72", "Playfair Display", "Times New Roman", serif'; const SANS = '"Helvetica Neue", Inter, Arial, sans-serif';
const VIEWS = [['left', 'Left'], ['mid', 'Middle'], ['right', 'Right'], ['near', 'Close']] as const; type View = typeof VIEWS[number][0];
const HER: { pose: Pose | ''; pic: string; label: string }[] = [{ pose: '', pic: 'd-photo', label: 'Only the room' }, { pose: 'idle', pic: 'idle', label: 'Stand' }, { pose: 'wave', pic: 'hand', label: 'Wave' }, { pose: 'laugh', pic: 'laugh', label: 'Laugh' }, { pose: 'phone', pic: 'phone', label: 'Selfie' }];
const DESIGNS = [['plain', 'Photo'], ['serif', 'Classic'], ['frame', 'Framed'], ['bold', 'Bold']] as const; type Design = typeof DESIGNS[number][0];
const ROOM: Record<string, string> = { living: 'The living room', dining: 'The dining room', kitchen: 'The kitchen', bed: 'The bedroom', bath: 'The bathroom', powder: 'The powder room', kids: 'The kids room' };

/** One slot for each place, run before every picture is drawn. A place only takes new steps, so this keeps to one. */
const slots = new WeakMap<Place, { f: (() => void) | null }>();
const running = (p: Place): { f: (() => void) | null } => { let s = slots.get(p); if (!s) { const n: { f: (() => void) | null } = { f: null }; s = n; slots.set(p, n); p.each(() => n.f?.()); } return s; };
/** Print a title and the season on the photo, the way an interiors magazine does. */
function print(g: CanvasRenderingContext2D, design: Design, title: string, line: string): void {
  if (design === 'plain') return; const y0 = design === 'frame' ? 0 : 60; const d = g.getImageData(0, y0, W, 200).data; let sum = 0; for (let i = 0; i < d.length; i += 64) sum += d[i]! * 0.3 + d[i + 1]! * 0.59 + d[i + 2]! * 0.11; const pale = sum / (d.length / 64) > 150; const ink = design === 'frame' || pale ? '#231a1e' : '#ffffff';
  const fit = (font: (px: number) => string, text: string, wide: number, most: number): number => { g.font = font(100); return Math.min(most, wide / g.measureText(text).width * 100); }; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  if (design === 'frame') { g.fillStyle = '#fffdf9'; g.fillRect(0, 0, W, 214); g.fillRect(0, 0, 44, H); g.fillRect(W - 44, 0, 44, H); g.fillRect(0, H - 96, W, 96); const px = fit((s) => `500 ${s}px ${SERIF}`, title, W - 130, 170); g.font = `500 ${px}px ${SERIF}`; g.fillStyle = ink; g.fillText(title, W / 2, 110 + px * 0.33); g.font = `500 28px ${SANS}`; g.fillText(line, W / 2, H - 40); return; }
  // A soft shade behind the words keeps them easy to read on any wall.
  const veil = (from: number, to: number): void => { const s = g.createLinearGradient(0, from, 0, to); const c = pale ? '255,252,247' : '24,14,20'; s.addColorStop(0, `rgba(${c},.62)`); s.addColorStop(1, `rgba(${c},0)`); g.fillStyle = s; g.fillRect(0, Math.min(from, to), W, Math.abs(to - from)); }; veil(0, 330); veil(H, H - 170); g.fillStyle = ink;
  if (design === 'serif') { const t = title.toUpperCase(); const px = fit((s) => `500 ${s}px ${SERIF}`, t, W - 100, 230); g.font = `500 ${px}px ${SERIF}`; g.fillText(t, W / 2, 58 + px * 0.76); g.font = `500 28px ${SANS}`; g.fillText(line, W / 2, H - 52); return; }
  const t = title.toLowerCase(); g.textAlign = 'left'; const px = fit((s) => `800 ${s}px ${SANS}`, t, W - 96, 240); g.font = `800 ${px}px ${SANS}`; g.fillText(t, 44, 44 + px * 0.78); g.font = `700 30px ${SANS}`; g.fillText(line, 50, H - 52);
}

/** Everything out of the way: her room in a magazine frame, with or without her, to keep in the album. */
export default function RoomPhoto({ w, close }: SheetProps): ReactNode {
  const d = decorators.now; const save = useSave(); const [view, setView] = useState<View>('mid'); const [her, setHer] = useState<Pose | ''>(''); const [design, setDesign] = useState<Design>('serif'); const [title, setTitle] = useState('Home'); const [pic, setPic] = useState<HTMLCanvasElement | null>(null); const [url, setUrl] = useState(''); const [kept, setKept] = useState(false); const [full, setFull] = useState(false); const box = useRef<HTMLDivElement>(null); const want = useRef(her); want.current = her; const cam = useRef<{ x: number; y: number; z: number; tall: number; yaw: number; pitch: number } | null>(null); const [port, setPort] = useState<DOMRect | null>(null); const busy = useRef(false);
  const line = `${ROOM[d?.room.kind ?? ''] ?? (d?.room.open ? 'Outside' : 'The apartment')}, ${save.season}`;
  useEffect(() => { const e = w.stage.canvas; const see = (): void => setPort(e.getBoundingClientRect()); see(); const o = new ResizeObserver(see); o.observe(e); return () => o.disconnect(); }, [w]);
  // Where the camera starts for each view. After that she can turn, move and zoom it herself.
  useEffect(() => {
    if (!d) return; const R = d.room; const h = R.open ? 2.4 : R.h; const side = view === 'left' ? -1 : view === 'right' ? 1 : 0; const near = view === 'near';
    cam.current = { x: d.at.x + side * Math.max(0, R.w / 2 - h * 0.36), y: near ? 0.85 : h * 0.47, z: d.at.z - R.d * (near ? 0.15 : 0.1), tall: near ? 1.9 : h * 1.02, yaw: side * -14, pitch: near ? 12 : 9 };
  }, [d, view]);
  useEffect(() => {
    if (!d) { close(); return; } const { me } = w; const place = w.place; const R = d.room; const spot: [number, number] = [me.x, me.z]; const turn = me.doll.group.rotation.y * 180 / Math.PI; let away = false; let seen = -1e9; let held = false; me.stand(); me.halt(); w.busy = true; w.hidePins(true);
    const f = { at: new THREE.Vector3(), tall: 3, pitch: 8, yaw: 0, clear: R.d, ease: 9 }; w.focus = f;
    const step = (): void => {
      const c = cam.current; const e = w.stage.canvas; const b = box.current; if (!c) return;
      if (b) { const v = b.getBoundingClientRect(); const o = e.getBoundingClientRect(); const k = e.clientHeight / v.height; f.tall = c.tall * k; const y = ((v.top + v.bottom) / 2 - o.top) / e.clientHeight - 0.5; const x = ((v.left + v.right) / 2 - o.left) / e.clientWidth - 0.5; f.at.set(c.x - x * f.tall * e.clientWidth / e.clientHeight, c.y + y * f.tall, c.z); f.yaw = c.yaw; f.pitch = c.pitch; }
      const p = want.current; if (!p && !away) { spot[0] = me.x; spot[1] = me.z; me.put([900, 900]); away = true; } if (p && away) { away = false; seen = -1e9; }
      // She stands where the camera looks, on the nearest free bit of floor.
      if (p && place && Math.abs(c.x - seen) > 0.6 && !held) { seen = c.x; let q = 1e9; let at: [number, number] | null = null; for (let x = -R.w / 2 + 0.3; x < R.w / 2 - 0.2; x += 0.2) for (let z = -R.d / 2 + 0.4; z < R.d / 2 - 0.3; z += 0.2) { const e = (d.at.x + x - c.x - 0.35) ** 2 + (z - 0.5) ** 2 * 0.5; if (e < q && place.grid.free(d.at.x + x, d.at.z + z)) { q = e; at = [d.at.x + x, d.at.z + z]; } } if (at) me.put(at, c.yaw); }
      if (p && !me.walking && me.doll.pose !== p) { me.faceAngle(c.yaw); me.act(p, 1e9); } if (!p) for (const q of place?.people ?? []) q.doll.group.visible = false;
    }; const run = running(place!); run.f = step; step();
    const grab: NonNullable<typeof w.grab> = { down: () => true, up: () => {}, tap: (p) => { if (want.current && place) { const at = w.floor(p); if (at && d.holds(at.x, at.z)) { sfx.tap(); held = true; me.go(place.grid, [at.x, at.z], () => me.faceAngle(cam.current?.yaw ?? 0)); } } return true; }, pinch: (k) => { const c = cam.current; if (c) c.tall = Math.min((R.open ? 2.6 : R.h) * 1.35, Math.max(0.8, c.tall / k)); }, drag: (_p, dx, dy) => { const c = cam.current; if (!c) return; const m = f.tall / w.stage.canvas.clientHeight; c.x = Math.min(d.at.x + R.w / 2, Math.max(d.at.x - R.w / 2, c.x - dx * m)); c.y = Math.min(R.h, Math.max(0.3, c.y + dy * m)); c.yaw = Math.max(-26, Math.min(26, (d.at.x - c.x) / (R.w / 2) * 22)); } }; w.grab = grab;
    return () => { if (run.f === step) run.f = null; if (away || seen > -1e9) me.put(spot, turn); else if (!me.sitting) me.act('idle', 0.01); for (const q of place?.people ?? []) q.doll.group.visible = true; if (w.place === place) { w.focus = null; if (w.grab === grab) w.grab = null; } };
  }, [d, w, close]);
  // The title is printed again on the same photo when she changes it.
  useEffect(() => { if (!pic) { setUrl(''); return; } const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!; g.drawImage(pic, 0, 0); print(g, design, title.trim() || 'Home', line); setUrl(c.toDataURL('image/jpeg', 0.92)); }, [pic, design, title, line]);
  const shoot = (): void => {
    const b = box.current; if (!b || busy.current) return; busy.current = true; const v = w.stage.canvas; const r = v.getBoundingClientRect(); const q = b.getBoundingClientRect(); const R = w.stage.renderer; const old = R.getPixelRatio(); const cw = v.clientWidth; const ch = v.clientHeight; const k = Math.min(W / q.width, 4096 / Math.max(cw, ch));
    // Drawn larger for a moment and copied in one go, so nothing shows on screen.
    R.setPixelRatio(k); R.setSize(cw, ch, false); w.frame(0, 0, cw, ch); const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!; g.fillStyle = '#efe6e0'; g.fillRect(0, 0, W, H); g.imageSmoothingQuality = 'high'; const e = v.width / r.width; g.drawImage(v, (q.left - r.left) * e, (q.top - r.top) * e, q.width * e, q.height * e, 0, 0, W, H); R.setPixelRatio(old); R.setSize(cw, ch, false); w.frame(0, 0, cw, ch);
    sfx.snip(); setPic(c); setKept(false); setFull(false); busy.current = false;
  };
  const keep = async (): Promise<void> => {
    if (!url || kept) return; if (store.get().album.length >= MAX_PHOTOS) { setFull(true); sfx.nope(); return; } const i = new Image(); i.src = url; await i.decode(); const c = document.createElement('canvas'); c.width = 420; c.height = 560; const g = c.getContext('2d')!; g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, 420, 560);
    store.set({ album: [...store.get().album, c.toDataURL('image/jpeg', 0.82)] }); if (design !== 'plain') { let s = ''; for (const n of [0.82, 0.6, 0.4]) { s = shrink(c, 240, 320, n); if (s.length < 60000) break; } keepCover(s); } setKept(true); sfx.sparkle();
  };
  const back = (): void => { sfx.tap(); w.sheet('decorate'); }; if (!d) return null;
  const words = design !== 'plain' && <label className="rp-title"><span>Title</span><input value={title} maxLength={16} enterKeyHint="done" autoComplete="off" onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Enter') e.currentTarget.blur(); }} /></label>;
  const looks = <div className="rp-row" role="radiogroup" aria-label="Cover">{DESIGNS.map(([id, name]) => <button key={id} role="radio" aria-checked={design === id} onClick={() => { sfx.tap(); setDesign(id); setKept(false); }}>{name}</button>)}</div>;
  return <div className="rphoto">
    {!pic && port && <div className="rp-port" style={{ left: port.left, top: port.top, width: port.width, height: port.height }}><div className={`rp-box ${design}`} ref={box}>{design !== 'plain' && <b style={{ fontSize: `${Math.min(design === 'frame' ? 13 : 19, (design === 'bold' ? 150 : 128) / Math.max(1, (title || 'Home').length))}cqw` }}>{design === 'serif' ? (title || 'Home').toUpperCase() : design === 'bold' ? (title || 'Home').toLowerCase() : title || 'Home'}</b>}</div></div>}
    {pic ? <><div className="rp-shot" style={port ? { left: port.left, top: port.top, width: port.width, height: port.height } : undefined}>{url && <img src={url} alt={`Photo of your room: ${title}`} />}</div><div className="rp-tools">{looks}{words}<div className="rp-row end"><button className="round" aria-label="Take another" onClick={() => { sfx.tap(); setPic(null); }}><Pic n="camera" /></button><button className="round" aria-label="Download" onClick={() => { sfx.pop(); download(url); }}><Pic n="save" /></button>{full ? <button className="done" onClick={() => w.sheet('phone', { tab: 'camera' })}>Album full</button> : <button className="done" disabled={kept} onClick={() => void keep()}>{kept ? 'In your album' : 'Keep it'}</button>}<button className="round" aria-label="Back to decorating" onClick={back}>{icons.close}</button></div></div></>
      : <div className="rp-tools"><div className="rp-row" role="radiogroup" aria-label="View">{VIEWS.map(([id, name]) => <button key={id} role="radio" aria-checked={view === id} onClick={() => { sfx.tap(); setView(id); }}>{name}</button>)}</div><div className="rp-row pics" role="radiogroup" aria-label="In the photo">{HER.map((p) => <button key={p.label} role="radio" aria-label={p.label} title={p.label} aria-checked={her === p.pose} onClick={() => { sfx.tap(); setHer(p.pose); }}><Pic n={p.pic} /></button>)}</div>{looks}<div className="rp-row end"><button className="round" aria-label="Back to decorating" onClick={back}>{icons.close}</button><button className="rp-shoot" aria-label="Take the photo" onClick={shoot}><b /></button><span className="round ghost" /></div></div>}
  </div>;
}
