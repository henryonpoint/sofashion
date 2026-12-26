import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { REGIONS, tintOf } from '../../game/kitchen';
import { recipe } from '../../game/pantry';
import { useSave } from '../../store';
import type { ServedCtl } from '../../world/kitchen';
import { Pic, type SheetProps } from '../App';
import { ItemThumb } from '../Thumb';
import './recipes.css';

/** The dish is ready: how well it turned out, what it brings, and what to do with it. */
export default function Served({ close, props }: SheetProps): ReactNode {
  const c = props as ServedCtl | undefined; const s = useSave(); const r = c && recipe(c.id); const chose = useRef(false); const all = useRef(c); useEffect(() => { if (!r) close(); }, [r, close]);
  // Closing the card is as good as sitting down to eat.
  useEffect(() => { const x = all.current; return () => { if (x && !chose.current) setTimeout(() => { if (!chose.current && !document.querySelector('.kt-served')) x.eat(); }, 60); }; }, []);
  if (!c || !r) return null; const pick = (f: () => void) => (): void => { chose.current = true; sfx.pop(); close(); f(); };
  return <div className="kt-served" style={{ '--tint': tintOf(r.region) } as CSSProperties}>
    <div className="opts">
      <div className="kt-plate"><Pic n={`r-${r.id}`} /></div><h2>{r.name}</h2>
      <div className="kt-stars" role="img" aria-label={`${c.stars} of 3 stars`}>{[1, 2, 3].map((i) => <i key={i} className={i <= c.stars ? 'on' : ''}><Pic n="star" /></i>)}</div>
      <div className="kt-won">{c.first && <b className="kt-new">New!</b>}{!s.free && <b><Pic n="coin" />+{c.coins}</b>}{c.star > 0 && <b><Pic n="star" />+{c.star}</b>}</div>
      {c.won.map((m) => <div key={m.region ?? m.n} className="kt-party">{m.item ? <ItemThumb id={m.item} /> : <Pic n="trophy" />}<b>{m.region ? `First from ${m.region === 'middle-east' ? 'the ' : ''}${REGIONS.find((x) => x.id === m.region)?.name}` : `${m.n} dishes`}</b>{!s.free && <span><Pic n="coin" />+{m.coins}</span>}{m.stars > 0 && <span><Pic n="star" />+{m.stars}</span>}</div>)}
    </div>
    <div className="kt-foot"><button className="done kt-start" onClick={pick(c.eat)}><Pic n="kt-eat" />Eat</button><div className="kt-two low"><button className="soft" onClick={pick(c.photo)}><Pic n="camera" />Photo</button><button className="soft" onClick={pick(c.carry)}><Pic n="kt-takeout" />Take along</button></div></div>
  </div>;
}
