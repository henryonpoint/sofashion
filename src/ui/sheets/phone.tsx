import { useEffect, useRef, useState, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { dishOf, forget, greetingOf, PERKS } from '../../game/calls';
import { favourOf, HEARTS, hearts, SECRETS, town, VIBE, WHERE, WISH_COINS, WISHES } from '../../game/friends';
import { MAX_PHOTOS } from '../../game/save';
import { friendsOf, isPal, MAX_PALS } from '../../game/social';
import { store, useSave } from '../../store';
import { Errands } from '../../world/errands';
import type { SheetProps } from '../App';
import { art } from '../art';
import { download } from '../Camera';
import { Face, Hearts, PLACE, StepPics, useNeighbour } from '../LifeUI';
import './phone.css';

const Pic = ({ n }: { n: string }): ReactNode => <span className="pic" dangerouslySetInnerHTML={{ __html: art[n] ?? '' }} />;
const TABS = [['today', 'star', 'Today'], ['friends', 'heart', 'Friends'], ['favours', 'gift', 'Favors'], ['camera', 'camera', 'Photos'], ['secrets', 'question', 'Secrets']] as const; type Tab = typeof TABS[number][0];
let last: Tab = 'today';
/** The party button is there as soon as parties are. */
const PARTY = Object.keys(import.meta.glob('./party.tsx')).length > 0;
const PEOPLE = [...new Set(WHERE.map((w) => w.who))];

function Today({ w }: SheetProps): ReactNode {
  const { today: t } = useSave(); const left = t.wishes.length - t.done.length;
  return <><p className="ph-lead">{left ? 'Little wishes for today' : 'All done. New ones tomorrow!'}</p>{t.wishes.map((id) => { const w = WISHES.find((x) => x.id === id); const done = t.done.includes(id); return w && <div key={id} className={done ? 'ph-wish done-w' : 'ph-wish'}><span className="ph-pics">{w.pics.map((p) => <Pic key={p} n={p} />)}</span><b>{w.text}</b>{done ? <Pic n="check" /> : <span className="ph-pay">{WISH_COINS}<Pic n="coin" /></span>}</div>; })}
    <div className={left ? 'ph-all' : 'ph-all on'}>{t.wishes.map((id) => <i key={id} className={t.done.includes(id) ? 'on' : ''} />)}<span>All three</span><Pic n="star" /></div>
    <button className="ph-snap" onClick={() => { sfx.pop(); w.sheet('mycars'); }}><Pic n="c-mini" /><b>My cars</b></button></>;
}
/** One line of the contact list. */
function Friend({ id, open }: { id: string; open: () => void }): ReactNode {
  const s = useSave(); const d = useNeighbour(id); const at = town(s).get(id)?.place;
  return <button className="ph-friend" aria-label={d?.name} onClick={() => { sfx.pop(); open(); }}><Face id={id} size={56} /><span className="ph-who"><b>{d?.name}</b><Hearts n={hearts(s.friends[id])} /></span><span className="ph-at">{d && <Pic n={d.vibe ? VIBE[d.vibe].pic : d.habit.pic} />}{at && <><Pic n="arrow" /><Pic n={PLACE[at] ?? 'map'} /></>}</span></button>;
}
/** Everything about one friend, and what to do together. */
function Contact({ id, w, back }: { id: string; w: SheetProps['w']; back: () => void }): ReactNode {
  const s = useSave(); const d = useNeighbour(id); const [sure, setSure] = useState(false); const pts = s.friends[id] ?? 0; const h = hearts(pts); const next = HEARTS[h]; const from = h ? HEARTS[h - 1]! : 0; const at = town(s).get(id)?.place; const match = !!s.today.n[`match:${id}`];
  const go = (how?: 'meet' | 'visit') => (): void => { sfx.pop(); w.sheet('call', { who: id, ...(how && { go: how }) }); }; const pal = isPal(id); if (!d) return null;
  const look = (p: (typeof PERKS)[number]): string => (p.hearts === 2 && h >= 2 && greetingOf(id, pts) === 'shake' ? 'fr-shake' : p.hearts === 5 && h >= 5 ? `r-${dishOf(id)}` : p.pic);
  return <div className="ph-card"><button className="round ph-back" aria-label="All friends" onClick={() => { sfx.tap(); back(); }}><Pic n="arrow" /></button>
    <div className="ph-top1"><Face id={id} size={104} /><div><h3>{d.name}</h3><Hearts n={h} /><span className="ph-bar"><i style={{ width: `${next ? Math.max(6, (pts - from) / (next - from) * 100) : 100}%` }} /></span><span className="ph-at">{d.vibe && <Pic n={VIBE[d.vibe].pic} />}<Pic n={d.habit.pic} />{at && <><Pic n="arrow" /><Pic n={PLACE[at] ?? 'map'} /></>}</span></div></div>
    <div className="ph-do"><button className="call" onClick={go()}><Pic n="fr-pick" />Call</button><button className="meet" onClick={go('meet')}><Pic n="fr-meet" />Meet up</button><button className="visit" onClick={go('visit')}><Pic n="fr-visit" />Come over</button></div>
    <div className="ph-perks">{PERKS.map((p) => { const on = h >= p.hearts; const can = p.hearts === 4 && on; const In = <><Pic n={look(p)} /><small>{can && match ? 'Matching!' : p.text}</small><em><Pic n="heart" />{p.hearts}</em></>; return can ? <button key={p.hearts} className="on" aria-pressed={match} aria-label="Match outfits today" onClick={() => { sfx.sparkle(); const t = store.get().today; store.set({ today: { ...t, n: { ...t.n, [`match:${id}`]: match ? 0 : 1 } } }); void w.life.redress(id); }}>{In}</button> : <span key={p.hearts} className={on ? 'on' : ''}>{In}</span>; })}</div>
    <div className="ph-more">{PARTY && <button onClick={() => { sfx.pop(); w.sheet('party', { who: id }); }}><Pic n="fr-party" />Party</button>}{pal && <button onClick={() => { sfx.pop(); w.sheet('newfriend', { edit: id }); }}><Pic n="fr-edit" />Change</button>}{pal && !sure && <button onClick={() => { sfx.tap(); setSure(true); }}><Pic n="bin" />Remove</button>}</div>
    {sure && <div className="ph-sure" role="alertdialog" aria-label="Remove this friend?"><b>Take {d.name} out of town?</b><div className="row"><button className="soft" onClick={() => { sfx.pop(); setSure(false); }}>Keep</button><button className="done" onClick={() => { sfx.undo(); w.life.meeting.forget(id); const q = store.get(); store.set({ ...forget(q, id), pals: q.pals.filter((x) => x.id !== id) }); back(); }}>Remove</button></div></div>}
  </div>;
}
function Friends({ w, props }: SheetProps): ReactNode {
  const s = useSave(); const [who, setWho] = useState((props as { who?: string } | undefined)?.who ?? ''); const mine = friendsOf(s).filter((id) => isPal(id) || PEOPLE.includes(id)); const spots = town(s); const top = useRef<HTMLDivElement>(null);
  useEffect(() => { top.current?.parentElement?.scrollTo(0, 0); }, [who]); if (who && mine.includes(who)) return <div ref={top}><Contact id={who} w={w} back={() => setWho('')} /></div>;
  const left = PEOPLE.filter((p) => s.friends[p] === undefined);
  return <div ref={top}>{s.pals.length < MAX_PALS && <button className="ph-snap" onClick={() => { sfx.pop(); w.sheet('newfriend'); }}><Pic n="fr-add" /><b>New friend</b></button>}
    <div className="ph-friends">{mine.map((id) => <Friend key={id} id={id} open={() => setWho(id)} />)}</div>
    {left.length > 0 && <><p className="ph-lead">Say hello to meet them</p><div className="ph-unmet">{left.map((p) => { const at = spots.get(p)?.place; return <div key={p}><span><Pic n="question" /></span>{at && <Pic n={PLACE[at] ?? 'map'} />}</div>; })}</div></>}</div>;
}
function Favours({ w, close }: SheetProps): ReactNode {
  const s = useSave(); const now = s.favour && favourOf(s.favour.id);
  return <>{now && <div className="ph-now"><div className="ph-steps"><Face id={now.who} size={48} />{now.steps.map((st, i) => <span key={i} className={i < s.favour!.step ? 'past' : i === s.favour!.step ? 'cur' : ''}><StepPics s={st} />{i < s.favour!.step && <Pic n="check" />}</span>)}</div><div className="row"><button className="soft" onClick={() => { sfx.tap(); Errands.drop(); }}>Drop it</button><button className="done" onClick={() => { sfx.pop(); close(); }}>Show me</button></div></div>}
    {Errands.today().filter((f) => f.id !== now?.id).map((f) => <button key={f.id} className="ph-favour" disabled={!!now} aria-label={`Help with ${f.pic}`} onClick={() => { close(); w.life.errands.start(f.id); }}><Face id={f.who} size={48} /><Pic n={f.pic} /><span className="ph-steps">{f.steps.map((st, i) => <StepPics key={i} s={st} />)}</span><span className="ph-pay">{s.done.includes(`favour:${f.id}`) ? Math.round(f.coins / 2) : f.coins}<Pic n="coin" /></span></button>)}</>;
}
function Photos({ w, close }: SheetProps): ReactNode {
  const s = useSave(); const [big, setBig] = useState<number | null>(null); const pic = big === null ? undefined : s.album[big];
  if (pic) return <div className="ph-big"><img src={pic} alt="" /><div className="row"><button className="round" aria-label="Back" onClick={() => { sfx.tap(); setBig(null); }}><Pic n="photo" /></button><button className="round" aria-label="Download" onClick={() => { sfx.pop(); download(pic); }}><Pic n="save" /></button><button className="round" aria-label="Throw away" onClick={() => { sfx.drop(); store.set({ album: s.album.filter((_, i) => i !== big) }); setBig(null); }}><Pic n="bin" /></button></div></div>;
  return <><button className="ph-snap" onClick={() => { sfx.pop(); close(); setTimeout(() => w.life.camera(), 60); }}><Pic n="camera" /><b>Take a photo</b></button><div className="ph-album">{Array.from({ length: MAX_PHOTOS }, (_, i) => (s.album[i] ? <button key={i} aria-label={`Photo ${i + 1}`} onClick={() => { sfx.tap(); setBig(i); }}><img src={s.album[i]} alt="" /></button> : <i key={i} />))}</div></>;
}
function Secrets(): ReactNode {
  const s = useSave(); const got = s.done.filter((d) => d.startsWith('secret:')).map((d) => d.slice(7)); const more = got.filter((g) => !SECRETS.some((x) => x.id === g));
  return <><p className="ph-lead"><b>{got.length}</b> {got.length === 1 ? 'secret' : 'secrets'} found</p><div className="ph-secrets">{SECRETS.map((x) => { const on = got.includes(x.id); return <div key={x.id} className={on ? 'on' : ''}><Pic n={x.pic} /><span>{on ? x.text : '???'}</span></div>; })}{more.map((g) => <div key={g} className="on"><Pic n={[g, g.replace(/.*-/, '')].find((k) => art[k]) ?? 'gift'} /><span>{(g.replace(/.*:/, '').replace(/-/g, ' ')).replace(/^./, (c) => c.toUpperCase())}</span></div>)}</div></>;
}

/** Her phone. */
export default function Phone(p: SheetProps): ReactNode {
  const s = useSave(); const [tab, set] = useState<Tab>(() => TABS.find((t) => t[0] === (p.props as { tab?: Tab } | undefined)?.tab)?.[0] ?? last); last = tab;
  const View = { today: Today, friends: Friends, favours: Favours, camera: Photos, secrets: Secrets }[tab];
  return <div className="phone"><div className="ph-top"><Pic n={{ day: 'sun', sunset: 'sunset', night: 'moon' }[s.time]} /><h2>{TABS.find((t) => t[0] === tab)![2]}</h2></div><div className="ph-screen" key={tab}><View {...p} /></div>
    <nav className="ph-dock">{TABS.map(([id, pic, name]) => <button key={id} aria-label={name} aria-pressed={tab === id} onClick={() => { sfx.tap(); set(id); }}><i className={id}><Pic n={pic} /></i></button>)}</nav></div>;
}
