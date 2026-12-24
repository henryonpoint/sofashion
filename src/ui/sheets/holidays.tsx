import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import { comingUp, festOf, inOrder } from '../../game/holidays';
import { useSave } from '../../store';
import type { Decorator } from '../../world/decorate';
import { decorators } from '../../world/decorators';
import { dressRooms, festIn, HOLIDAYS, type Before } from '../../world/festive';
import { Pic, type SheetProps } from '../App';
import './holidays.css';

let last = ''; const tones: Record<string, string> = {};
/** Choose a holiday and its colors, and the room is decorated in one tap. Every holiday is always here; what is coming up comes first, then this season's. */
export default function Holidays({ w, close }: SheetProps): ReactNode { const d = decorators.now; useEffect(() => { if (!d) close(); }, [d, close]); return d ? <Chooser key={d.id} d={d} w={w} /> : null; }

function Chooser({ d, w }: { d: Decorator; w: SheetProps['w'] }): ReactNode {
  useSyncExternalStore(d.watch, () => d.version); const { season } = useSave(); const [list] = useState(() => comingUp(inOrder(HOLIDAYS, season), new Date())); const [id, setId] = useState(() => (last || festIn(d)) ?? ''); const h = list.find((x) => x.id === id) ?? list[0]!; const [tone, setTone] = useState(tones[h.id] ?? h.palettes[0]!.id); const [was, setWas] = useState<Before>([]);
  const pal = h.palettes.find((p) => p.id === tone) ?? h.palettes[0]!; const rooms = d.home.rooms; const some = rooms.some((r) => festOf(r.state)); const here = festOf(d.state);
  // The whole room in view while choosing.
  useEffect(() => { const fit = (): void => { const c = w.stage.canvas; const a = c.clientWidth / Math.max(1, c.clientHeight); const R = d.room; const k = 25 * Math.PI / 180; w.focus = { at: new THREE.Vector3(d.at.x, R.h / 2, d.at.z), tall: Math.max(R.h * Math.cos(k) + R.d * Math.sin(k) + 0.5, (R.w + 0.4) / a), pitch: 25, yaw: 0, ease: 7 }; }; const t = window.setTimeout(fit, 60); addEventListener('resize', fit); return () => { clearTimeout(t); removeEventListener('resize', fit); w.focus = null; }; }, [d, w]);
  const done = (b: Before, quiet = false): void => { if (!b.length) { sfx.nope(); return; } setWas(b); if (quiet) { sfx.pop(); return; } sfx.sparkle(); if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const R = d.room; for (const x of [-0.3, 0.3]) d.puff(new THREE.Vector3(x * R.w, R.h * 0.55, 0), { cols: pal.dots, n: 22, box: [R.w * 0.22, 0.5, R.d * 0.25], out: 0.7, up: 0.7, size: 0.05, life: 1.1, fall: 0.8 }); };
  const choose = (x: string): void => { const n = list.find((q) => q.id === x)!; sfx.pop(); last = x; setId(x); setTone(tones[x] ?? n.palettes[0]!.id); };
  const color = (p: string): void => { sfx.tap(); tones[h.id] = p; setTone(p); /* Already up? Then the new colors show at once. */ const on = rooms.filter((r) => festOf(r.state) === h.id); if (on.length) { const b = dressRooms(on, h, p); if (b.length) setWas(b); } };
  return <><h2>Holidays</h2><div className="opts fest">
    <div className="fest-all" role="group" aria-label="Holiday">{list.map((x) => <button key={x.id} aria-pressed={x.id === h.id} onClick={() => choose(x.id)}><Pic n={x.pic} /><b>{x.name}</b></button>)}</div>
    <div className="fest-pal" role="group" aria-label="Colors">{h.palettes.map((p) => <button key={p.id} aria-pressed={p.id === pal.id} onClick={() => color(p.id)}><i>{p.dots.map((c) => <u key={c} style={{ background: c }} />)}</i><b>{p.name}</b></button>)}</div>
  </div>
    <div className="fest-go">
      <button className="go" onClick={() => done(dressRooms([d], h, pal.id))}><Pic n="f-room" />Decorate this room</button>
      {rooms.length > 1 && <button className="go all" onClick={() => done(dressRooms(rooms, h, pal.id))}><Pic n="f-home" />Decorate the entire home</button>}
      <button className="sm" disabled={!some} onClick={() => done(dressRooms(here || rooms.length < 2 ? [d] : rooms, null), true)}><Pic n="f-pack" />Pack away</button>
      {rooms.length > 1 && here && <button className="sm" onClick={() => done(dressRooms(rooms, null), true)}><Pic n="f-pack" />Pack away all</button>}
      <button className="sm" disabled={!was.length} onClick={() => { sfx.tap(); for (const [r, s] of was) r.apply(s); setWas([]); }}><Pic n="d-undo" />Undo</button>
    </div></>;
}
