import { useEffect, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { CUTS, ICINGS, STEPS, TOPS, type Phase } from '../../game/dough';
import type { BakeCtl, BakeState } from '../../places/bakerykitchen';
import { Pic, type SheetProps } from '../App';
import './oven.css';

const none: BakeState = { bake: 'pizza', phase: 'pick', k: 0, top: 'cheese', cut: 'heart', ice: 1, n: 0, word: '', coins: 0 };
const PICS: Partial<Record<Phase, string>> = { knead: 's-dough', roll: 's-pin', sauce: 's-sauce', cut: 's-cutter', top: 's-cheese', bake: 's-oven', ice: 's-icing', share: 's-share' }; const WORDS: Partial<Record<Phase, string>> = { knead: 'Push the dough', roll: 'Roll it out', sauce: 'Spread the sauce', cut: 'Tap to cut', top: 'Toppings', bake: 'It is rising', ice: 'Tap a cookie', share: 'Time to share' };
const CUT: Record<string, string> = { heart: 'M16 27C5 19 4 12 8.500 9S15 8 16 12c1-4 3-6 7.500-3S27 19 16 27z', star: 'M16 4l3.700 8.200 8.800.900-6.600 6 1.900 8.800L16 23.300 8.200 27.900l1.900-8.800-6.600-6 8.800-.900z', flower: 'M16 4a5 5 0 0 1 5 6 5 5 0 0 1 4 9 5 5 0 0 1-9 3 5 5 0 0 1-9-3 5 5 0 0 1 4-9 5 5 0 0 1 5-6z', moon: 'M21 4a12.500 12.500 0 1 0 6 17A11 11 0 0 1 21 4z', cloud: 'M9 25a6 6 0 0 1-1-12 8 8 0 0 1 15-1 6.500 6.500 0 0 1 1 13z', round: 'M16 5a11 11 0 1 0 .01 0z' };
/** Pizza or cookies, step by step. The work is done with the finger on the table; here are the choices of each step. */
export default function OvenSheet({ close, props }: SheetProps): ReactNode {
  const ctl = props as BakeCtl | undefined; const s = useSyncExternalStore(ctl?.sub ?? (() => () => {}), ctl?.get ?? (() => none)); useEffect(() => { if (!ctl) close(); return () => ctl?.stop(); }, [ctl, close]); if (!ctl) return null;
  if (s.phase === 'pick') return <div className="oven"><div className="pick"><button onClick={() => ctl.pick('pizza')}><Pic n="s-pizza" /><b>Pizza</b></button><button onClick={() => ctl.pick('cookies')}><Pic n="s-cookie" /><b>Cookies</b></button></div></div>;
  if (s.phase === 'done') return <div className="oven"><div className="won"><p>{s.word}</p><div className="prize"><Pic n="coin" /><b>{s.coins}</b></div><div className="row"><button className="done" onClick={() => { sfx.pick(); ctl.take(); close(); }}>Take some</button><button className="soft" onClick={() => ctl.again()}>Again</button></div></div></div>;
  const l = STEPS[s.bake]; const i = l.indexOf(s.phase); const hand = s.phase === 'knead' || s.phase === 'roll' || s.phase === 'bake';
  return <div className="oven">
    <ol aria-label="Steps">{l.map((x, j) => <li key={x} className={j < i ? 'past' : j === i ? 'now' : ''}><Pic n={PICS[x]!} /></li>)}</ol>
    <div className="mid">
      {(hand || s.phase === 'sauce' || s.phase === 'share') && <div className="hand"><div className={`big ${s.phase}`}><Pic n={PICS[s.phase]!} /></div><p>{WORDS[s.phase]}</p>{hand && <div className="bar" role="progressbar" aria-valuenow={Math.round(s.k * 100)} style={{ '--k': s.k } as CSSProperties}><i /></div>}</div>}
      {s.phase === 'top' && <div className="grid4">{TOPS.map((t) => <button key={t.id} aria-label={t.name} title={t.name} aria-pressed={s.top === t.id} onClick={() => ctl.set({ top: t.id })}><Pic n={`s-${t.id}`} /></button>)}</div>}
      {s.phase === 'cut' && <div className="grid4 three">{CUTS.map((t) => <button key={t.id} aria-label={t.name} title={t.name} aria-pressed={s.cut === t.id} onClick={() => ctl.set({ cut: t.id })}><svg viewBox="0 0 32 32" aria-hidden="true"><path d={CUT[t.id]} fill="#f1d9ae" stroke="#c9a24c" strokeWidth="2.400" strokeLinejoin="round" /></svg></button>)}</div>}
      {s.phase === 'ice' && <div className="grid4">{ICINGS.map((c, j) => <button key={c} aria-label={`Icing ${j + 1}`} aria-pressed={s.ice === j} onClick={() => ctl.set({ ice: j })}><i style={{ background: c }} /></button>)}<button aria-label="Sprinkles" title="Sprinkles" aria-pressed={s.ice < 0} onClick={() => ctl.set({ ice: -1 })}><Pic n="s-sprinkle" /></button></div>}
    </div>
    {s.phase !== 'bake' && s.phase !== 'share' && <div className="foot">{(s.phase === 'sauce' || s.phase === 'top' || s.phase === 'cut') && <button className="soft" aria-label="Undo" onClick={() => ctl.undo()}><Pic n="s-fresh" /></button>}<button className="done" disabled={s.phase === 'cut' && !s.n} onClick={() => ctl.next()}>{s.phase === 'top' || s.phase === 'cut' ? 'Bake it' : s.phase === 'ice' ? 'Share' : 'Next'}</button></div>}
  </div>;
}
