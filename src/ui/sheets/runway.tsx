import { useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { THEMES } from '../../game/closet';
import { POSES_TO_STRIKE, SHOW_BACKS, SHOW_TUNES, type Plan } from '../../game/runway';
import { LIGHTS } from '../../game/shoot';
import { Pic, type SheetProps } from '../App';
import './runway.css';

/** What a model looks like on a button: skin, hair, and the colors they have on. */
export interface Mini { skin: string; hair: string; top: string; low: string; dress: boolean; guy: boolean; ready: boolean }
export interface ShowView { on: 'plan' | 'live' | 'me' | 'over'; plan: Plan; minis: Mini[]; left: number }
export interface ShowCtl { get(): ShowView; sub(f: () => void): () => void; plan(p: Partial<Plan>): void; dress(i: number): void; begin(): void; cheer(k: 'flash' | 'clap' | 'petals'): void; pose(p: (typeof POSES_TO_STRIKE)[number]): void; closed(): void }
const NOTE = ['k-mirrorball', 'guitar', 's-beach', 's-cloud']; const NOTES = ['Disco', 'Guitar', 'Beach', 'Dream']; const POSE = ['mannequin', 'hand', 'dance', 'cheer', 'laugh'];

function Figure({ m }: { m: Mini }): ReactNode {
  return <svg viewBox="0 0 40 52" aria-hidden="true"><path d={m.guy ? 'M11 13C9 3 31 3 29 13l-1 4H12z' : 'M9 24C7 2 33 2 31 24c-3 4-19 4-22 0z'} fill={m.hair} /><rect x="17" y="18" width="6" height="8" fill={m.skin} /><ellipse cx="20" cy="14" rx="7.200" ry="7.800" fill={m.skin} /><path d={m.guy ? 'M12.500 12c1-6 14-6 15 0-4-3-10-3-15 0z' : 'M12 14c0-9 16-9 16 0-3-1-6-3-8-5-2 2-5 4-8 5z'} fill={m.hair} />
    {m.dress ? <path d="M14 24h12l2 9 5 16H7l5-16z" fill={m.top} /> : <><path d="M12 35h16l1 15h-7l-2-9-2 9h-7z" fill={m.low} /><path d={m.guy ? 'M12 24h16l4 13h-4v1H12v-1H8z' : 'M13 24h14l4 12h-4v1H13v-1H9z'} fill={m.top} /></>}</svg>;
}
/** The plan of a fashion show: who wears what, light, music and the picture behind. While it runs, the same panel becomes three things to do from the front row, and then her own poses. */
export default function Runway({ close, props }: SheetProps): ReactNode {
  const c = props as ShowCtl; const s = useSyncExternalStore(c.sub, c.get); useEffect(() => () => c.closed(), [c]); useEffect(() => { if (s.on === 'over') close(); }, [s.on, close]); const p = s.plan; const t = THEMES[p.theme]!;
  if (s.on === 'live' || s.on === 'over') return <div className="runway live"><button aria-label="Take a picture" onClick={() => c.cheer('flash')}><Pic n="k-camera" /></button><button aria-label="Clap" onClick={() => c.cheer('clap')}><Pic n="k-clap" /></button><button aria-label="Throw petals" onClick={() => c.cheer('petals')}><Pic n="s-flower" /></button></div>;
  if (s.on === 'me') return <div className="runway live me">{POSES_TO_STRIKE.map((q, i) => <button key={q} disabled={!s.left} aria-label={`Pose ${i + 1}`} onClick={() => c.pose(q)}><Pic n={POSE[i]!} /></button>)}</div>;
  return <div className="runway">
    <div className="for"><button className="theme" aria-label={`${t.name}. Another theme`} onClick={() => { sfx.shuffle(); c.plan({ theme: (p.theme + 1) % THEMES.length }); }}><Pic n={t.pic} /><i><Pic n="k-shuffle" /></i></button>
      {s.minis.map((m, i) => <button key={i} className={`mini${m.ready ? ' ok' : ''}`} aria-label={`Dress model ${i + 1}`} onClick={() => { sfx.pop(); c.dress(i); }}><Figure m={m} /><i><Pic n={m.ready ? 'check' : 'hanger'} /></i></button>)}</div>
    <div className="set"><div role="group" aria-label="Lights">{LIGHTS.map((l, i) => <button key={l.id} className="lit" aria-label={`Light ${i + 1}`} aria-pressed={p.light === i} onClick={() => { sfx.tap(); c.plan({ light: i }); }}><i style={{ background: `radial-gradient(#fff,${l.c} 62%)` }} /></button>)}</div>
      <div role="group" aria-label="Music">{SHOW_TUNES.map((n, i) => <button key={n} aria-label={NOTES[i]} aria-pressed={p.tune === i} onClick={() => c.plan({ tune: i })}><Pic n={NOTE[i]!} /></button>)}</div></div>
    <div className="set backs" role="group" aria-label="Picture behind">{Array.from({ length: SHOW_BACKS }, (_, i) => <button key={i} aria-label={`Backdrop ${i + 1}`} aria-pressed={p.back === i} onClick={() => { sfx.shuffle(); c.plan({ back: i }); }}><Pic n={`t-bd${i}`} /></button>)}</div>
    <button className="done" onClick={() => { sfx.sparkle(); c.begin(); }}><Pic n="t-runway" />Start the show</button>
  </div>;
}
