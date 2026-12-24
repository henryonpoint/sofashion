import { useState, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { cast, dateOf, favourOf, HEARTS, hearts, SECRETS, WHERE, WISH_COINS, WISHES } from '../../game/friends';
import { MAX_PHOTOS } from '../../game/save';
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
const PEOPLE = [...new Set(WHERE.map((w) => w.who))];

function Today(): ReactNode {
  const { today: t } = useSave(); const left = t.wishes.length - t.done.length;
  return <><p className="ph-lead">{left ? 'Little wishes for today' : 'All done. New ones tomorrow!'}</p>{t.wishes.map((id) => { const w = WISHES.find((x) => x.id === id); const done = t.done.includes(id); return w && <div key={id} className={done ? 'ph-wish done-w' : 'ph-wish'}><span className="ph-pics">{w.pics.map((p) => <Pic key={p} n={p} />)}</span><b>{w.text}</b>{done ? <Pic n="check" /> : <span className="ph-pay">{WISH_COINS}<Pic n="coin" /></span>}</div>; })}
    <div className={left ? 'ph-all' : 'ph-all on'}>{t.wishes.map((id) => <i key={id} className={t.done.includes(id) ? 'on' : ''} />)}<span>All three</span><Pic n="star" /></div></>;
}
function Friend({ id }: { id: string }): ReactNode {
  const s = useSave(); const d = useNeighbour(id); const pts = s.friends[id]; const h = hearts(pts); const at = cast(s.time, s.season, dateOf()).get(id)?.place; const next = HEARTS[h]; const from = h ? HEARTS[h - 1]! : 0;
  if (pts === undefined) return <div className="ph-friend new"><span className="life-face"><Pic n="question" /></span><span className="ph-at">{at && <Pic n={PLACE[at] ?? 'map'} />}</span></div>;
  return <div className="ph-friend"><Face id={id} size={58} /><b>{d?.name}</b><Hearts n={h} /><span className="ph-bar"><i style={{ width: `${next ? Math.max(6, (pts - from) / (next - from) * 100) : 100}%` }} /></span><span className="ph-at">{d && <Pic n={d.habit.pic} />}{at && <Pic n={PLACE[at] ?? 'map'} />}</span></div>;
}
function Friends(): ReactNode { const s = useSave(); const met = PEOPLE.filter((p) => s.friends[p] !== undefined).sort((a, b) => s.friends[b]! - s.friends[a]!); return <div className="ph-friends">{[...met, ...PEOPLE.filter((p) => s.friends[p] === undefined)].map((p) => <Friend key={p} id={p} />)}</div>; }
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
