import { useEffect, useRef, useState, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { myCar } from '../../game/cars';
import { byeTalk, callPoints, callTalk, MEETS, meetAt, MOST, planFor, ROAD_TRIP, sceneFor, type Ring } from '../../game/calls';
import { bitesize, dateOf, line, lookOf } from '../../game/friends';
import { myHomes } from '../../game/homes';
import { friendsOf } from '../../game/social';
import type { Beat } from '../../game/types';
import { store, useSave } from '../../store';
import { CallView, outside } from '../../world/callview';
import { buzz } from '../../world/meet';
import type { SheetProps } from '../App';
import { art } from '../art';
import { Avatar } from '../avatar';
import { Face, PLACE, useNeighbour } from '../LifeUI';
import './call.css';

const Pic = ({ n }: { n: string }): ReactNode => (art[n] ? <span className="pic" dangerouslySetInnerHTML={{ __html: art[n]! }} /> : <b>{n}</b>);
const has = (k: string): boolean => !!art[k];
type Step = 'ring' | 'talk' | 'menu' | 'where' | 'sure' | 'home' | 'text' | 'bye';
export interface CallProps { who: string; /** Straight to choosing a place or a home. */ go?: 'meet' | 'visit'; ring?: Ring }

/** A phone call: it rings, they pick up, a little talk in pictures, and then what to do together. Closing it is hanging up. */
export default function Call(p: SheetProps): ReactNode { return <Phone key={JSON.stringify(p.props)} {...p} />; }
function Phone({ w, close, props }: SheetProps): ReactNode {
  const { who, go, ring } = (props ?? { who: '' }) as CallProps; const s = useSave(); const d = useNeighbour(who); const day = dateOf(); const [n] = useState(() => s.today.n[`call:${who}`] ?? 0);
  const [step, setStep] = useState<Step>(go === 'meet' ? 'where' : go === 'visit' ? 'home' : ring?.how === 'text' ? 'text' : ring ? 'talk' : 'ring'); const [said, setSaid] = useState<{ me: boolean; pics: string[]; pose: string } | null>(null); const [or, setOr] = useState<{ pics: string[]; pick: () => void }[] | null>(null);
  const [place, setPlace] = useState(ring?.place ?? ''); const [more, setMore] = useState(''); const [swap, setSwap] = useState<(() => void) | null>(null); const [live, setLive] = useState(step === 'ring' || step === 'talk'); const [ok, setOk] = useState(false); const view = useRef<CallView | null>(null); const ready = useRef<Promise<void> | null>(null); const slot = useRef<HTMLSpanElement>(null); const alive = useRef(true); const skip = useRef<(() => void) | null>(null); const chats = useRef(0);
  useEffect(() => { alive.current = true; return () => { alive.current = false; skip.current?.(); }; }, []);
  const wait = (secs: number): Promise<void> => new Promise((r) => { const end = (): void => { clearTimeout(h); skip.current = null; r(); }; const h = setTimeout(end, secs * 1000); skip.current = end; });
  /** The camera is on from the first ring to the last goodbye. Without it (no internet yet) the call goes on with small drawings. */
  useEffect(() => {
    if (!live || !d) return; const at = sceneFor(who, day, n + (ring ? 3 : 0)); const v = new CallView(w, who, at); view.current = v; v.slot = () => slot.current; const me = store.me;
    ready.current = v.open([me.look, me.outfit], [lookOf(d, day), w.life.wears(d, outside(at))]).then(() => { if (alive.current) setOk(true); }).catch((e: unknown) => { console.warn(e); }); return () => { v.close(); view.current = null; };
  }, [live, !!d]); // eslint-disable-line
  /** They answered: the first call of the day with each friend counts. */
  const count = (): void => { const pts = callPoints(store.get().today.n, who); w.life.bump(`call:${who}`); w.life.bump('calls'); if (pts) { const q = store.get(); store.set({ friends: { ...q.friends, [who]: (q.friends[who] ?? 0) + pts } }); } };
  const play = async (beats: Beat[]): Promise<void> => {
    for (const b of beats) { if (!alive.current) return; if (typeof b !== 'string') { const rest = await new Promise<string[]>((r) => setOr(b.or.map((l) => ({ pics: bitesize(line(l[0]!).pics, has), pick: () => { setOr(null); r(l); } })))); await play(rest); continue; } const l = line(b); const secs = 1.35 + l.pics.length * 0.4; setSaid({ ...l, pics: bitesize(l.pics, has) }); view.current?.say(l.me, l.pose, secs); (l.me ? sfx.pop : sfx.tap)(); if (l.pose === 'laugh') sfx.giggle(); await wait(secs); }
  };
  const chat = async (): Promise<void> => { if (!d) return; setLive(true); if (!ready.current) await wait(0.05); await ready.current; if (!alive.current) return; if (view.current) view.current.lead = 'them'; setStep('talk'); await play(callTalk(d, store.get().friends[who], day, n + chats.current++)); if (!alive.current) return; if (ring?.idea === 'meet' && ring.place && chats.current === 1) { await play([`t cheer ${meetAt(ring.place)!.pic} question`]); if (alive.current) setStep('sure'); } else if (ring?.idea === 'visit' && chats.current === 1) { await play(['t wave fr-visit question']); if (alive.current) setStep('home'); } else { setSaid(null); setStep('menu'); } };
  const started = useRef(false); useEffect(() => {
    if (!d || started.current) return; started.current = true; if (step === 'talk') { count(); void chat(); return; } if (step !== 'ring') return;
    void (async () => { buzz(); await wait(1.3); if (!alive.current) return; buzz(); await wait(1.1); await ready.current; if (!alive.current) return; sfx.sparkle(); count(); await chat(); })();
  }, [d]); // eslint-disable-line
  useEffect(() => { if (view.current) view.current.aside = step === 'where' || step === 'home' || step === 'sure'; }, [step]);
  if (!d) return <div className="call" />;
  const top = d.wear.cols[0]!; const others = friendsOf(s).filter((id) => id !== who).slice(0, 12); const crew = [who, ...(more ? [more] : [])].slice(0, MOST); const party = s.plan?.kind === 'party';
  /** A party she has planned is only given up when she says so. */
  const agree = (f: () => void) => (): void => { sfx.pop(); if (party) setSwap(() => f); else f(); };
  const meet = (now: boolean): void => { close(); w.life.meeting.agree(planFor('meet', crew, place)); sfx.sparkle(); if (now && w.place?.def.id !== place) setTimeout(() => { void w.go(place); }, 60); };
  const visit = (id: string, now: boolean): void => { close(); w.life.meeting.agree(planFor('visit', crew, id)); sfx.sparkle(); if (now && w.place?.def.id !== id) setTimeout(() => { void w.go(`${id}.door`); }, 60); };
  const bye = async (): Promise<void> => { setStep('bye'); setOr(null); await play(byeTalk(who, day, n)); if (alive.current) close(); };
  const Second = others.length > 0 && <div className="call-more" role="group" aria-label="Bring one more"><Pic n="fr-add" />{others.map((id) => <button key={id} aria-pressed={more === id} aria-label="Bring this friend" onClick={() => { sfx.tap(); setMore(more === id ? '' : id); }}><Face id={id} size={46} /></button>)}</div>;
  /** Choosing a place or a home: a card over the call, with the friend looking on. */
  const pick = live ? 'call pick over' : 'call pick';
  if (step === 'where') return <div className={pick}><div className="call-head">{live ? <button className="round" aria-label="Back to the call" onClick={() => { sfx.tap(); setSwap(null); setStep('menu'); }}><Pic n="arrow" /></button> : <Face id={who} size={44} />}<h2>Where?</h2></div>{Second}<div className="call-grid">{[...(myCar(s) ? [ROAD_TRIP] : []), ...MEETS].map((m) => <button key={m.id} onClick={() => { sfx.pop(); setPlace(m.id); setStep('sure'); }}><Pic n={m.pic} /><b>{m.name}</b></button>)}</div></div>;
  const homes = myHomes(s); const here = w.place?.def.id ?? '';
  if (step === 'home') return <div className={pick}><div className="call-head">{live ? <button className="round" aria-label="Back to the call" onClick={() => { sfx.tap(); setSwap(null); setStep('menu'); }}><Pic n="arrow" /></button> : <Face id={who} size={44} />}<h2>{homes.length > 1 ? 'Which home?' : 'Come over?'}</h2></div>{!swap && Second}{swap ? <Swap yes={swap} no={() => setSwap(null)} /> : <div className="call-homes">{[...homes].sort((a, b) => +(b.id === here) - +(a.id === here)).map((h) => <div key={h.id}><Pic n={h.icon} /><b>{h.name}</b>{h.id === here ? <button className="done" onClick={agree(() => visit(h.id, true))}>Come now</button> : <><button className="soft" onClick={agree(() => visit(h.id, false))}>Later</button><button className="done" onClick={agree(() => visit(h.id, true))}>Go home</button></>}</div>)}</div>}</div>;
  if (step === 'sure' && place) return <div className={pick}><div className="call-head"><button className="round" aria-label="Other places" onClick={() => { sfx.tap(); setStep('where'); }}><Pic n="arrow" /></button></div><div className="call-sure"><div className="call-duo"><Face id={who} size={92} />{more && <Face id={more} size={92} />}</div><Pic n="arrow" /><Pic n={PLACE[place] ?? 'map'} /><h2>{meetAt(place)?.name}</h2></div>{swap ? <Swap yes={swap} no={() => setSwap(null)} /> : <>{Second}<div className="call-row"><button className="soft" onClick={agree(() => meet(false))}><Pic n="fr-later" />Later</button><button className="done" onClick={agree(() => meet(true))}>{here === place ? 'Right here!' : 'Go now'}</button></div></>}</div>;
  if (step === 'text') return <div className={pick}><div className="call-head"><Face id={who} size={44} /><h2>{d.name}</h2></div><div className="call-text">{ring?.idea === 'photo' && ring.place ? <figure><span className="at"><Pic n={PLACE[ring.place]!} /></span><Avatar look={lookOf(d, day)} shirt={top} size={150} /></figure> : <p>{(ring?.idea === 'visit' ? ['fr-visit', 'question'] : ring?.idea === 'meet' && ring.place ? [PLACE[ring.place]!, 'question'] : [d.habit.pic, 'heart']).map((p, i) => <Pic key={i} n={p} />)}</p>}{said && <p className="mine">{said.pics.map((p, i) => <Pic key={i} n={p} />)}</p>}</div>
    {!said && <div className="call-row">{[['heart'], ['laugh']].map((l) => <button key={l[0]} className="soft" aria-label={`Send ${l[0]}`} onClick={() => { sfx.pop(); count(); setSaid({ me: true, pics: l, pose: '' }); void wait(1.6).then(() => { if (alive.current) close(); }); }}><Pic n={l[0]!} /></button>)}{ring?.idea === 'visit' ? <button className="done" onClick={() => { sfx.pop(); count(); setStep('home'); }}><Pic n="fr-visit" />Yes!</button> : ring?.place ? <button className="done" onClick={() => { sfx.pop(); count(); setStep('sure'); }}><Pic n={PLACE[ring.place]!} />Yes!</button> : <button className="done" onClick={() => { sfx.pop(); count(); void chat(); }}><Pic n="fr-pick" />Call</button>}</div>}</div>;
  const Flat = !ok && <Avatar look={step === 'ring' ? s.people[s.cur]!.look : lookOf(d, day)} {...(step !== 'ring' && { shirt: top })} size={220} />;
  return <div className={`call full ${step}`} onClick={() => skip.current?.()}>
    {Flat && <span className="call-flat">{Flat}</span>}
    <div className="call-name"><Face id={who} size={38} /><b>{d.name}</b>{step === 'ring' && <span className="dots3"><i /><i /><i /></span>}</div>
    {step !== 'ring' && <span ref={slot} className="call-me" />}
    <div className="call-foot">{said && <div key={said.pics.join() + String(said.me)} className={said.me ? 'call-say me' : 'call-say'} role="status">{said.pics.map((p, i) => <Pic key={i} n={p} />)}</div>}
      {or && <div className="call-or">{or.map((o, i) => <button key={i} onClick={(e) => { e.stopPropagation(); sfx.pop(); o.pick(); }}>{o.pics.map((p, k) => <Pic key={k} n={p} />)}</button>)}</div>}
      {step === 'menu' && <div className="call-menu"><button onClick={() => { sfx.pop(); void chat(); }}><Pic n="fr-chat" />Chat</button><button onClick={() => { sfx.pop(); setStep('where'); }}><Pic n="fr-meet" />Meet up</button><button onClick={() => { sfx.pop(); setStep('home'); }}><Pic n="fr-visit" />Come over</button></div>}
      <button className="call-end" aria-label="Hang up" onClick={(e) => { e.stopPropagation(); sfx.tap(); if (step === 'menu') void bye(); else close(); }}><Pic n="fr-hang" /></button></div>
  </div>;
}
const Swap = ({ yes, no }: { yes: () => void; no: () => void }): ReactNode => <div className="call-swap" role="alertdialog" aria-label="Swap your party plan?"><p><Pic n="fr-party" /><b>Swap your party plan?</b></p><div className="call-row"><button className="soft" onClick={() => { sfx.tap(); no(); }}>Keep party</button><button className="done" onClick={() => { sfx.pop(); yes(); }}>Swap</button></div></div>;
