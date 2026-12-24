import { useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import type { SaveFile } from '../../game/save';
import { fileName, MAX_FILE, peek } from '../../game/transfer';
import { store, useSave } from '../../store';
import { Pic } from '../App';
import { install } from '../install';
import { online } from '../../sync';
import { OnlineSettings } from '../Online';
import './settings.css';

const Switch = ({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }): ReactNode => <button className="switch" role="switch" aria-checked={on} onClick={() => { set(!on); sfx.tap(); }}><b>{label}</b><i /></button>;

const phone = (inside: ReactNode): ReactNode => <svg viewBox="0 0 80 80" aria-hidden="true"><rect x="14" y="2" width="52" height="76" rx="9" fill="#9a72e8" /><rect x="18" y="7" width="44" height="66" rx="4" fill="#fff" />{inside}</svg>;
const share = <><rect x="25" y="60" width="30" height="13" rx="4" fill="#ffd3e4" /><path d="M36 63h-2v8h12v-8h-2M40 68v-9M37 61.500l3-3 3 3" fill="none" stroke="#2f7ef0" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" /><path d="M23 14h34M23 20h26M23 26h30" stroke="#eadfe6" strokeWidth="3" strokeLinecap="round" /></>;
const dots = <><rect x="48" y="9" width="12" height="13" rx="4" fill="#ffd3e4" /><g fill="#54306b"><circle cx="54" cy="12" r="1.400" /><circle cx="54" cy="15.500" r="1.400" /><circle cx="54" cy="19" r="1.400" /></g><path d="M23 30h34M23 37h26M23 44h30" stroke="#eadfe6" strokeWidth="3" strokeLinecap="round" /></>;
const add = <><rect x="22" y="30" width="36" height="14" rx="4" fill="#ffd3e4" /><rect x="46" y="33" width="8" height="8" rx="2" fill="none" stroke="#54306b" strokeWidth="1.600" /><path d="M50 35v4M48 37h4M26 37h15" stroke="#54306b" strokeWidth="1.600" strokeLinecap="round" /><path d="M23 14h34M23 21h28M23 53h30M23 60h26" stroke="#eadfe6" strokeWidth="3" strokeLinecap="round" /></>;
const home = <><g fill="#eadfe6"><rect x="22" y="13" width="10" height="10" rx="3" /><rect x="35" y="13" width="10" height="10" rx="3" /><rect x="48" y="13" width="10" height="10" rx="3" /><rect x="22" y="28" width="10" height="10" rx="3" /></g><image href="./icon-192.png" x="33" y="26" width="20" height="20" /><path d="m57 45-3 2.500" stroke="#ff5a92" strokeWidth="2.500" strokeLinecap="round" /></>;

function Move(): ReactNode {
  const [note, setNote] = useState(''); const [found, setFound] = useState<{ text: string; save: SaveFile } | null>(null); const input = useRef<HTMLInputElement>(null);
  const save = async (): Promise<void> => {
    const name = fileName(new Date()); const text = store.pack(); const file = new File([text], name, { type: 'application/json' });
    // Phones have a proper "save to files or send" panel. Everywhere else it is an ordinary download.
    if (install.phone() && navigator.canShare?.({ files: [file] })) try { await navigator.share({ files: [file] }); sfx.sparkle(); setNote('Saved. Open the file on your other phone or computer.'); return; } catch (e) { if ((e as Error).name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000); sfx.sparkle(); setNote(`Saved as ${name}. Open it on your other phone or computer.`);
  };
  const open = async (f: File | undefined): Promise<void> => {
    if (!f) return; setFound(null); const text = f.size > MAX_FILE ? '' : await f.text().catch(() => ''); const p = peek(text);
    if (p.ok) { sfx.pop(); setNote(''); setFound({ text, save: p.save }); } else { sfx.nope(); setNote(p.why === 'newer' ? 'That game is from a newer version. Close this page, open it again, then try once more.' : 'That file is not a saved game. Nothing was changed.'); }
  };
  if (found) { const s = found.save; const me = s.people[s.cur]!; return <div className="setask" role="alertdialog" aria-label="Open this game?">
    {me.pic ? <img src={me.pic} alt="" /> : <span className="none"><Pic n="people" /></span>}<b>{me.name || 'Saved game'}</b><span className="who"><Pic n="coin" />{s.coins}<Pic n="star" />{s.stars}{s.pets.length > 0 && <><Pic n="petpaw" />{s.pets.length}</>}</span>
    <p>Play this game here? It takes the place of the game you have now.</p><div className="row"><button className="soft" onClick={() => { sfx.tap(); setFound(null); }}>Keep mine</button><button className="done" onClick={() => { if (store.unpack(found.text.replace(/^\uFEFF/, ''))) location.reload(); }}>Yes, open it</button></div></div>; }
  return <><div className="setmove"><button onClick={() => void save()}><Pic n="phonesave" />Save to a file</button><button onClick={() => input.current?.click()}><Pic n="phoneopen" />Open from a file</button></div>
    <input ref={input} type="file" accept=".json,application/json" hidden aria-label="Open a saved game" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; void open(f); }} /><p className="setnote" role="status">{note}</p></>;
}
function AddHome(): ReactNode {
  const offered = useSyncExternalStore(install.sub, () => install.offered); const kind = install.phone(); if (install.installed() || (!offered && !kind)) return null;
  if (offered) return <><h3>Add to Home Screen</h3><div className="setmove"><button onClick={() => { sfx.pop(); void install.ask(); }}><img src="./icon-192.png" alt="" width="44" height="44" />Add it now</button></div></>;
  const steps = kind === 'iphone' ? [['Tap Share', share], ['Add to Home Screen', add], ['Tap Add. Done!', home]] as const : [['Tap the dots', dots], ['Add to Home screen', add], ['Tap Add. Done!', home]] as const;
  return <><h3>Add to Home Screen</h3><ol className="setsteps">{steps.map(([t, p]) => <li key={t}>{phone(p)}{t}</li>)}</ol></>;
}
export default function Settings(): ReactNode {
  const s = useSave();
  return <><h2>Settings</h2><div className="opts">
    <Switch label="Sounds" on={s.sound} set={(v) => store.sound(v)} />
    <Switch label="Music" on={s.music} set={(v) => store.set({ music: v })} />
    <Switch label="Free Play: everything open" on={s.free} set={(v) => store.set({ free: v })} />
    {online.ready && <OnlineSettings />}
    <h3>Move my game</h3><Move /><AddHome />
  </div></>;
}
