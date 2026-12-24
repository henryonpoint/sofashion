import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as Press, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { PALETTE } from '../../game/restyle';
import { Pic } from '../App';

export type HSV = [h: number, s: number, v: number];
export function toHsv(c: string): HSV { const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255) as HSV; const v = Math.max(r, g, b); const d = v - Math.min(r, g, b); const h = !d ? 0 : v === r ? ((g - b) / d + 6) % 6 : v === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, v ? d / v : 0, v]; }
export function toHex([h, s, v]: HSV): string { const f = (n: number): string => { const k = (n + h / 60) % 6; return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255).toString(16).padStart(2, '0'); }; return `#${f(5)}${f(3)}${f(1)}`; }
/** The paint box: families of ready colors, and a free picker behind the first button. `live` is true while she is still dragging. */
export function Colors({ value, onPick, label }: { value: string; onPick: (c: string, live: boolean) => void; label: string }): ReactNode {
  const [free, setFree] = useState(false); const v = value.toLowerCase(); const known = PALETTE.some((f) => f.colors.some((c) => c.c === v));
  if (free) return <Free value={v} onPick={onPick} back={() => { sfx.tap(); setFree(false); }} />;
  return <div className="deco-colors" role="radiogroup" aria-label={label}>
    <div className="deco-fam"><b aria-hidden="true">Any</b><div><button role="radio" aria-checked={!known} aria-label="Any color" onClick={() => { sfx.tap(); setFree(true); }}><i className="any">{!known && <u style={{ background: v }} />}</i></button></div></div>
    {PALETTE.map((f) => <div key={f.name} className="deco-fam" role="group" aria-label={f.name}><b aria-hidden="true">{f.name}</b><div>{f.colors.map((c) => <button key={c.c} role="radio" aria-label={c.name} title={c.name} aria-checked={c.c === v} onClick={() => onPick(c.c, false)}><i style={{ background: c.c }} /></button>)}</div></div>)}
  </div>;
}
function Free({ value, onPick, back }: { value: string; onPick: (c: string, live: boolean) => void; back: () => void }): ReactNode {
  const [q, setQ] = useState<HSV>(() => toHsv(value)); const now = useRef(q); const held = useRef(false); const hex = toHex(q);
  useEffect(() => { if (!held.current && toHex(now.current) !== value) { now.current = toHsv(value); setQ(now.current); } }, [value]);
  const set = (n: HSV, live: boolean): void => { now.current = n; setQ(n); onPick(toHex(n), live); };
  const at = (e: Press<HTMLDivElement>): HSV => { const r = e.currentTarget.getBoundingClientRect(); const k = (v: number): number => Math.min(1, Math.max(0, v)); return [now.current[0], k((e.clientX - r.left) / r.width), 1 - k((e.clientY - r.top) / r.height)]; };
  const key = (e: KeyboardEvent): void => { const s = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!s) return; e.preventDefault(); const k = e.shiftKey ? 0.1 : 0.03; const [h, a, b] = now.current; set([h, Math.min(1, Math.max(0, a + s[0]! * k)), Math.min(1, Math.max(0, b + s[1]! * k))], true); };
  const done = (): void => { if (held.current) { held.current = false; onPick(toHex(now.current), false); } };
  return <div className="deco-free">
    <div className="deco-field" role="slider" tabIndex={0} aria-label="Color strength and brightness" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(q[2] * 100)} aria-valuetext={`Strength ${Math.round(q[1] * 100)}, brightness ${Math.round(q[2] * 100)}`} style={{ background: `linear-gradient(#0000,#000),linear-gradient(90deg,#fff,${toHex([q[0], 1, 1])})` }} onKeyDown={key} onKeyUp={(e) => { if (e.key.startsWith('Arrow')) onPick(toHex(now.current), false); }}
      onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); held.current = true; set(at(e), true); }} onPointerMove={(e) => { if (held.current) set(at(e), true); }} onPointerUp={done} onPointerCancel={done}><i style={{ left: `${q[1] * 100}%`, top: `${(1 - q[2]) * 100}%`, background: hex }} /></div>
    <div className="deco-hue"><button className="deco-b" aria-label="Ready colors" onClick={back}><Pic n="d-all" /></button><input type="range" aria-label="Hue" min={0} max={359} value={Math.round(q[0])} onChange={(e) => { held.current = true; set([+e.target.value, Math.max(now.current[1], 0.001), now.current[2]], true); }} onPointerUp={done} onKeyUp={done} onBlur={done} /><i style={{ background: hex }} /></div>
  </div>;
}
