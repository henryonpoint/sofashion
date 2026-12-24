import { useEffect, useRef, useState, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { palettes, type Look, type Zoom } from '../../game/look';
import { clientLook, react, tray, treat, type Client, type WishKind } from '../../game/salon';
import type { SheetProps } from '../App';
import { Pic } from '../App';
import { pic } from '../Creator';
import { Fx, fxSound, Over, Photo, Reveal, useCloseUp, type FxKind } from '../salon';

export interface ShiftProps { client: Client; n: number; of: number; seed: number; /** `coins` is null when she closed the panel early. */ done: (look: Look, coins: number | null, line: string, hits: number) => void }
const FX: Record<WishKind, FxKind> = { hair: 'cut', hairCol: 'color', lips: 'brush', looks: 'brush', nails: 'polish', sticker: 'brush' };
const ZOOM: Record<WishKind, Zoom> = { hair: 'hair', hairCol: 'hair', lips: 'face', looks: 'face', nails: 'hand', sticker: 'face' };
const NAME: Record<WishKind, string> = { hair: 'Hairstyle', hairCol: 'Hair color', lips: 'Lipstick', looks: 'Makeup', nails: 'Nails', sticker: 'Sticker' };
const Lips = ({ c }: { c: string }): ReactNode => <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 15c5-1 7-6 10.500-6 1.200 0 1.800.8 2.500.8s1.300-.8 2.500-.8C22 9 24 14 29 15c-3 6-7 10-13 10S6 21 3 15z" fill={c} /><path d="M6 15.500c5 1.600 15 1.600 20 0-5 4-15 4-20 0z" fill="#0003" /><path d="M11 20.500c2 1.200 4 1.600 6 1.500" stroke="#fff9" strokeWidth="1.800" strokeLinecap="round" fill="none" /></svg>;
/** The picture of one choice. */
const Show = ({ kind, v }: { kind: WishKind; v: number }): ReactNode => kind === 'lips' ? <i className="salon-dot"><Lips c={palettes.lip[v]!} /></i> : kind === 'hairCol' ? <i className="salon-dot"><b style={{ background: palettes.hair[v] }} /></i> : <i style={pic(`${{ hair: 'hair', looks: 'makeup', nails: 'nailArt', sticker: 'sticker' }[kind]}${v}`)} />;

export default function Shift({ w, close, props }: SheetProps): ReactNode {
  const { client, n, of, seed, done } = props as ShiftProps;
  const [look, setLook] = useState<Look>(() => clientLook(client)); const [picks, setPicks] = useState<(number | null)[]>(client.wishes.map(() => null)); const [step, setStep] = useState(0);
  const [fx, setFx] = useState<{ kind: FxKind; n: number } | null>(null); const [mode, setMode] = useState<'pick' | 'show' | 'photo'>('pick'); const [shot, setShot] = useState('');
  const wish = client.wishes[step]!; const { studio, wait, ready } = useCloseUp(w, look, mode === 'pick' ? ZOOM[wish.kind] : 'hair', client.outfit);
  const out = react(client, picks, seed); const full = picks.every((p) => p !== null);
  const state = useRef({ look, out, paid: false }); state.current = { look, out, paid: mode === 'photo' };
  useEffect(() => () => { const s = state.current; done(s.look, s.paid ? s.out.coins : null, s.out.line, s.out.hits); }, []);
  const next = useRef(0); useEffect(() => () => clearTimeout(next.current), []);
  const go = (v: number): void => {
    const kind = FX[wish.kind]; sfx.pop(); fxSound(kind); setFx((f) => ({ kind, n: (f?.n ?? 0) + 1 })); setLook((l) => treat(l, wish.kind, v));
    const p = picks.map((q, i) => (i === step ? v : q)); setPicks(p); clearTimeout(next.current); const open = p.findIndex((q) => q === null); if (open >= 0) next.current = window.setTimeout(() => setStep(open), 1100);
  };
  const tada = async (): Promise<void> => { const s = studio.current; if (s) { await s.setLook(state.current.look).catch(() => { /* keep */ }); setShot(s.photo(320, [0.86, 0.86, 1.28])); } setMode('photo'); sfx.giggle(); s?.cheer(16); };
  if (mode === 'photo') return <><h2>{client.name}</h2><Photo src={shot} title={out.line}>
    <div className="salon-pay" aria-label={`${out.coins} coins`}>{Array.from({ length: 3 }, (_, i) => <span key={i} className={i < out.hits ? '' : 'off'}><Pic n={i < out.hits ? 'heart' : 'laugh'} /></span>)}<b><Pic n="coin" />+{out.coins}</b></div>
    <button className="done" onClick={() => { sfx.pop(); close(); }}>{n < of ? 'Next client' : 'Finish'}</button>
  </Photo></>;
  return <>
    {mode === 'show' && <Reveal studio={studio} done={() => { void tada(); }} />}
    {fx && mode === 'pick' && <Fx kind={fx.kind} n={fx.n} col={fx.kind === 'polish' ? palettes.nail[look.nails]! : fx.kind === 'brush' ? '#ffb3cd' : palettes.hair[look.hairCol]!} />}
    <Over>{(wait || !ready) && <div className="busy" role="status" aria-label="Getting ready" />}{mode === 'pick' && full && <div className="salon-bar"><button className="done big" disabled={!ready} onClick={() => { clearTimeout(next.current); setMode('show'); }}>Ta-da!</button></div>}</Over>
    <h2>{client.name}<small>{n}/{of}</small></h2>
    <div className="salon-wishes" aria-label="Her wishes">{client.wishes.map((q, i) => <button key={q.kind} aria-label={`Wish: ${NAME[q.kind]}`} aria-pressed={i === step} onClick={() => { sfx.tap(); clearTimeout(next.current); setStep(i); }}><Show kind={q.kind} v={q.want} />{picks[i] !== null && <em><Pic n={picks[i] === q.want ? 'heart' : 'laugh'} /></em>}</button>)}</div>
    <div className="opts"><div className="salon-tray">{tray(wish, seed + step * 2).map((v, i) => <button key={v} aria-label={`${NAME[wish.kind]} ${i + 1}`} aria-pressed={picks[step] === v} onClick={() => go(v)}><Show kind={wish.kind} v={v} /></button>)}</div></div>
  </>;
}
