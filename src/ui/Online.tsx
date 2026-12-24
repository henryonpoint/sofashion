import { useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { sfx } from '../audio/sfx';
import type { SaveFile } from '../game/save';
import { useSave } from '../store';
import { online, type Found } from '../sync';
import { Pic } from './App';
import './online.css';

const useOnline = (): void => { useSyncExternalStore(online.sub, () => `${online.state}${online.code}`); };
const WHY: Record<Exclude<Found, { ok: true }>['why'], string> = {
  code: 'That is not quite a secret code. It has four words and two numbers.', none: 'No world has that code. Check each word.', newer: 'That world is from a newer version. Close this page, open it again, then try once more.', offline: 'No connection just now. Try again in a moment.',
};
/** One world at a glance: her picture, coins, stars and pets. */
const World = ({ s, title }: { s: SaveFile; title: string }): ReactNode => { const me = s.people[s.cur]!; return <div className="ol-world">{me.pic ? <img src={me.pic} alt="" /> : <span className="none"><Pic n="people" /></span>}<b>{title}</b><span className="who"><Pic n="coin" />{s.coins}<Pic n="star" />{s.stars}{s.pets.length > 0 && <><Pic n="petpaw" />{s.pets.length}</>}</span></div>; };

/** Typing a code from another device. */
function Enter({ close }: { close: () => void }): ReactNode {
  const mine = useSave(); const [text, setText] = useState(''); const [note, setNote] = useState(''); const [busy, setBusy] = useState(false); const [got, setGot] = useState<SaveFile | null>(null);
  const find = async (): Promise<void> => { if (busy) return; setBusy(true); setNote(''); const f = await online.find(text); setBusy(false); if (f.ok) { sfx.sparkle(); setGot(f.save); } else { sfx.nope(); setNote(WHY[f.why]); } };
  if (got) return <div className="ol-ask"><World s={got} title="Found it!" /><p>{mine.made ? 'Play this world here? The one on this device is set aside, and you can bring it back.' : 'Play this world here?'}</p><div className="row"><button className="soft" onClick={() => { sfx.tap(); setGot(null); }}>Not now</button><button className="done" onClick={() => { sfx.sparkle(); online.join(); }}>Yes, play it</button></div></div>;
  return <form className="ol-ask" onSubmit={(e) => { e.preventDefault(); void find(); }}><label htmlFor="ol-code">Type your secret code</label>
    <input id="ol-code" value={text} onChange={(e) => setText(e.target.value)} placeholder="word-word-word-word-00" maxLength={60} autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="go" />
    <p role="status">{busy ? 'Looking…' : note}</p><div className="row"><button type="button" className="soft" onClick={() => { sfx.tap(); close(); }}>Back</button><button className="done" disabled={busy || !text.trim()}>Find my world</button></div></form>;
}
/** The part of the settings about playing on more than one device. */
export function OnlineSettings(): ReactNode {
  useOnline(); const [typing, setTyping] = useState(false); const [note, setNote] = useState(''); const [busy, setBusy] = useState(false); const [sure, setSure] = useState(''); const code = useRef<HTMLElement>(null);
  const copy = async (): Promise<void> => { try { await navigator.clipboard.writeText(online.code); sfx.sparkle(); setNote('Copied.'); } catch { const r = document.createRange(); if (code.current) { r.selectNodeContents(code.current); getSelection()?.removeAllRanges(); getSelection()?.addRange(r); } setNote('Press and hold the code to copy it.'); } };
  const make = async (): Promise<void> => { if (busy) return; setBusy(true); setNote(''); const ok = await online.make(); setBusy(false); if (ok) sfx.sparkle(); else { sfx.nope(); setNote('No connection just now. Try again in a moment.'); } };
  const back = online.before && <button className="ol-small" onClick={() => { sfx.tap(); setSure('back'); }}>Bring back the world set aside</button>;
  if (typing) return <><h3>Play on every device</h3><Enter close={() => setTyping(false)} /></>;
  if (sure) return <><h3>Play on every device</h3><div className="ol-ask"><p>{sure === 'back' ? 'Swap to the world that was set aside? The one you have now is set aside instead.' : 'Stop here? Your world stays on this device, but it will not follow you any more. Write the code down first.'}</p><div className="row"><button className="soft" onClick={() => { sfx.tap(); setSure(''); }}>Keep it</button><button className="done" onClick={() => { if (sure === 'back') online.back(); else { online.leave(); setSure(''); } }}>{sure === 'back' ? 'Swap' : 'Stop'}</button></div></div></>;
  if (online.state === 'off') return <><h3>Play on every device</h3><div className="setmove"><button disabled={busy} onClick={() => void make()}><Pic n="cloudkey" />{busy ? 'Making it…' : 'Make a secret code'}</button><button onClick={() => { sfx.tap(); setTyping(true); }}><Pic n="cloudtype" />I have a code</button></div><p className="setnote" role="status">{note || 'Type the code once on each phone or computer, and your world follows you.'}</p>{back}</>;
  const say = { ok: 'Saved online', busy: 'Saving…', waiting: 'Will save online when there is a connection', newer: 'Close the game and open it again to update it', clash: 'Two worlds: pick one', off: '' }[online.state];
  return <><h3>Play on every device</h3><div className="ol-card"><span className={`ol-state ${online.state}`} role="status"><i />{say}</span><b className="ol-code" ref={code}>{online.code}</b>
    <p>{note || 'Type this code once on each phone or computer. Keep it secret: anyone with it can open your world.'}</p><div className="row"><button className="done" onClick={() => void copy()}>Copy code</button><button className="soft" onClick={() => { sfx.tap(); setSure('stop'); }}>Stop here</button></div></div>{back}</>;
}
/** On a new phone or computer: a way in before she makes anybody. */
export function HaveCode(): ReactNode {
  const [open, setOpen] = useState(false); if (!online.ready || online.code) return null;
  return <><button className="ol-have" onClick={() => { sfx.pop(); setOpen(true); }}><Pic n="cloudtype" />I have a code</button>{open && <div className="ol-over" role="dialog" aria-modal="true" aria-label="Secret code"><Enter close={() => setOpen(false)} /></div>}</>;
}
/** Shown when two devices were changed apart from each other. */
export function Clash(): ReactNode {
  useOnline(); const mine = useSave(); const o = online.other; if (online.state !== 'clash' || !o) return null; const pick = (w: 'here' | 'online'): void => { sfx.sparkle(); online.choose(w); };
  return <div className="ol-over" role="alertdialog" aria-modal="true" aria-label="Which world?"><div className="ol-ask"><h2>Which world?</h2><p>You played on two devices without a connection. Pick the one to keep playing. The other is set aside.</p><div className="ol-two"><button onClick={() => pick('here')}><World s={mine} title="This device" /></button><button onClick={() => pick('online')}><World s={o} title="Other device" /></button></div></div></div>;
}
