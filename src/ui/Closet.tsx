import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { setSound, sfx } from '../audio/sfx';
import { GAME_NAME } from '../config';
import face from '../data/face.json';
import hair from '../data/hair.json';
import wear from '../data/wear.json';
import type { Look, Wear } from '../game/types';
import { store, useSave } from '../store';
import { BROWS } from '../view/face';
import { randomLook, WEAR, wearColors, type WearSlot } from '../view/person';
import { facePicture, Stage, type Zoom } from '../view/stage';
import { icons } from './icons';

type Slot = 'skin' | 'brows' | 'hair' | 'eyes' | 'lips' | 'shadow' | 'lashes' | 'blush' | 'extra' | 'nails' | WearSlot;
const TABS: { id: string; name: string; zoom: Zoom; subs: [Slot, string][] }[] = [
  { id: 'hair', name: 'Hair', zoom: 'head', subs: [['hair', 'Hair']] },
  { id: 'clothes', name: 'Clothes', zoom: 'body', subs: [['top', 'Tops & dresses'], ['bottom', 'Skirts & pants'], ['coat', 'Coats']] },
  { id: 'makeup', name: 'Makeup', zoom: 'head', subs: [['lashes', 'Lashes'], ['shadow', 'Eyeshadow'], ['lips', 'Lips'], ['blush', 'Blush'], ['extra', 'Sparkle']] },
  { id: 'nails', name: 'Nails', zoom: 'hand', subs: [['nails', 'Nails']] },
  { id: 'shoes', name: 'Shoes', zoom: 'feet', subs: [['shoes', 'Shoes'], ['socks', 'Socks']] },
  { id: 'extras', name: 'Extras', zoom: 'body', subs: [['bag', 'Purses'], ['glasses', 'Shades'], ['hat', 'Hats & bows'], ['jewel', 'Jewelry']] },
  { id: 'face', name: 'Face', zoom: 'head', subs: [['skin', 'Skin'], ['eyes', 'Eyes'], ['brows', 'Brows']] },
];
const SUBZOOM: Partial<Record<Slot, Zoom>> = { glasses: 'head', hat: 'head', jewel: 'head' };
const FACE: Slot[] = ['eyes', 'lips', 'shadow', 'lashes', 'blush', 'extra'];
const patterned = (s: Slot): boolean => s === 'top' || s === 'bottom';

function optionsOf(s: Slot): { id: string; name: string }[] {
  if (s === 'hair') return hair.styles;
  if (s in WEAR) return WEAR[s as WearSlot];
  if (s === 'skin' || s === 'brows') return [];
  return (face as unknown as Record<string, { id: string; name: string }[]>)[s]!;
}
function colorsOf(s: Slot, id: string): string[][] {
  if (s === 'skin') return wear.skins.map((c) => [c]);
  if (s === 'brows') return BROWS.map((c) => [c]);
  if (s === 'hair') return hair.colors.map((c) => c.c);
  if (s === 'eyes') return wear.irises.map((c) => [c]);
  if (id === 'none' || id === 'bare' || id === 'barefoot' || id === 'freckles' || id === 'mark' || id === 'gems' || id === 'stars' || id === 'glitter' && s === 'extra' || (id === 'rainbow')) return [];
  if (s === 'lashes') return [['#3a2140'], ...wear.makeup.map((c) => [c])];
  if (s in WEAR) return wearColors(s as WearSlot, id);
  return wear.makeup.map((c) => [c]);
}

function Pic({ stage, slot, look, id }: { stage: Stage; slot: Slot; look: Look; id: string }): ReactNode {
  const [src, setSrc] = useState('');
  const mine = (look as unknown as Record<string, Wear>)[slot]!;
  const col = mine.id === id || slot === 'hair' ? mine.col : optionsOf(slot).findIndex((o) => o.id === id);
  const isFace = FACE.includes(slot);
  // Faces depend on the whole look; clothes only on themselves.
  const key = isFace ? `${slot}/${id}/${JSON.stringify([look.skin, look.eyes, look.lips, look.shadow, look.lashes, look.blush, look.extra, look.brows])}` : `${slot}/${id}/${col}/${mine.id === id ? mine.pat ?? 0 : 0}/${slot === 'hair' ? look.skin : ''}`;
  useEffect(() => {
    let live = true;
    const try1: Look = { ...look, [slot]: { ...mine, id, col: isFace ? mine.col : col, pat: mine.id === id ? mine.pat ?? 0 : 0 } };
    if (isFace) setSrc(facePicture(try1, slot as 'eyes'));
    else void stage.picture(slot as WearSlot, try1, key).then((s) => { if (live) setSrc(s); });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return src ? <img src={src} alt="" draggable={false} className={isFace ? 'full' : ''} /> : <i className="wait" />;
}

const NailPic = ({ id, col }: { id: string; col: string }): ReactNode => {
  const rb = ['#ff8fb8', '#ffc56b', '#8be3b4', '#8fcfff'];
  const long = id === 'long' || id === 'french' || id === 'hearts';
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => {
        const x = 17 + i * 22; const top = [34, 24, 26, 38][i]!; const h = long ? 40 : 30;
        const c = id === 'french' ? '#ffd9e4' : id === 'rainbow' ? rb[i]! : col;
        return (
          <g key={i}>
            <rect x={x - 10} y={top + 8} width="20" height="90" rx="10" fill="#f9c9ae" />
            {id !== 'bare' && <rect x={x - 8} y={top - (long ? 10 : 0)} width="16" height={h} rx="8" fill={c} />}
            {id === 'french' && <path d={`M${x - 8} ${top + 1}v-3a8 8 0 0 1 16 0v3q-8 5-16 0z`} fill="#fff" />}
            {id === 'hearts' && <path transform={`translate(${x} ${top + 8}) scale(.55)`} d="M0 9C-9 2-9-7-4-7c2 0 4 2 4 4 0-2 2-4 4-4 5 0 5 9-4 16z" fill="#fff" />}
            {id !== 'bare' && <rect x={x - 4} y={top + 2} width="3" height="12" rx="1.5" fill="#fff" opacity=".6" />}
          </g>
        );
      })}
    </svg>
  );
};

const bgOf = (c: string[]): string => (c.length > 1 ? `linear-gradient(135deg, ${c[0]} 0 52%, ${c[1]} 52%)` : c[0]!);
const PAT_ICON: Record<string, string> = { plain: '', hearts: '♥', stripes: '≡', dots: '•', gingham: '▦', flowers: '✿', stars: '★', bows: '⋈' };

export function Closet({ canvas, lite, onReady }: { canvas: HTMLCanvasElement; lite: boolean; onReady: () => void }): ReactNode {
  const { look, sound } = useSave();
  const [tab, setTab] = useState(0);
  const [sub, setSub] = useState(0);
  const stageRef = useRef<Stage | null>(null);
  const stage = useMemo(() => (stageRef.current ??= new Stage(canvas, look, lite)), [canvas, lite]); // eslint-disable-line react-hooks/exhaustive-deps
  const first = useRef(true);
  const list = useRef<HTMLDivElement>(null);
  const t = TABS[tab]!;
  const slot = t.subs[Math.min(sub, t.subs.length - 1)]![0];

  useEffect(() => { onReady(); stage.onPoke = sfx.giggle; }, [stage, onReady]);
  useEffect(() => { setSound(sound); }, [sound]);
  useEffect(() => { stage.wear(look, !first.current); first.current = false; }, [stage, look]);
  useEffect(() => { stage.focus(SUBZOOM[slot] ?? t.zoom); }, [stage, slot, t.zoom]);
  useEffect(() => { list.current?.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' }); }, [slot]);
  useEffect(() => {
    const k = (e: KeyboardEvent): void => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'z') return;
      e.preventDefault();
      if (e.shiftKey) store.redo(); else store.undo();
    };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, []);

  const flat = slot === 'skin' || slot === 'brows';
  const cur: Wear = flat ? { id: '', col: look[slot as 'skin'] } : (look as unknown as Record<string, Wear>)[slot]!;
  const put = (w: Partial<Wear>): void => {
    const next: Look = { ...look, [slot]: flat ? w.col : { ...cur, ...w } };
    // Picking a skirt while in a dress swaps the dress for a tee, so the skirt is always seen.
    if (slot === 'bottom' && WEAR.top.find((g) => g.id === look.top.id)?.dress) next.top = { id: 'tee', col: look.top.col, pat: 0 };
    store.wear(next);
  };
  const pickOption = (id: string): void => {
    const n = colorsOf(slot, id).length;
    const col = slot in WEAR && id !== cur.id && n ? optionsOf(slot).findIndex((o) => o.id === id) % n : cur.col;
    put({ id, col, ...(patterned(slot) ? { pat: id === cur.id ? cur.pat ?? 0 : 0 } : {}) });
    if (['lashes', 'shadow', 'lips', 'blush', 'extra', 'nails', 'jewel'].includes(slot)) sfx.sparkle(); else sfx.pop();
  };
  const colors = colorsOf(slot, cur.id);

  return (
    <>
      <div className="bar top">
        <div className="grp">
          <button className="round" aria-label="Undo" disabled={!store.canUndo} onClick={() => { store.undo(); sfx.undo(); }}>{icons.undo}</button>
          <button className="round" aria-label="Redo" disabled={!store.canRedo} onClick={() => { store.redo(); sfx.tap(); }}>{icons.redo}</button>
        </div>
        <button className="round" aria-label={sound ? 'Turn sound off' : 'Turn sound on'} onClick={() => { store.sound(!sound); setSound(!sound); if (!sound) sfx.pop(); }}>{sound ? icons.sound : icons.mute}</button>
      </div>
      <button className="dice" aria-label="Surprise me" onClick={() => { store.wear(randomLook(look)); stage.celebrate(); sfx.shuffle(); }}>{icons.dice}</button>
      <section className="panel" aria-label={`${GAME_NAME} closet`}>
        <nav>
          {TABS.map((q, i) => (
            <button key={q.id} aria-pressed={i === tab} onClick={() => { setTab(i); setSub(0); sfx.tap(); }}>{icons[q.id]}<span>{q.name}</span></button>
          ))}
        </nav>
        {t.subs.length > 1 && (
          <div className="subs">
            {t.subs.map(([s, n], i) => <button key={s} aria-pressed={i === sub} onClick={() => { setSub(i); sfx.tap(); }}>{n}</button>)}
          </div>
        )}
        {!flat && (
          <div className="items" ref={list} key={slot}>
            {optionsOf(slot).map((o) => (
              <button key={o.id} aria-pressed={o.id === cur.id} aria-label={o.name} title={o.name} onClick={() => pickOption(o.id)}>
                {slot === 'nails' ? <NailPic id={o.id} col={wear.makeup[look.nails.col % wear.makeup.length]!} />
                  : (o.id === 'none' || o.id === 'barefoot') && !FACE.includes(slot) ? <b className="nope" />
                    : <Pic stage={stage} slot={slot} look={look} id={o.id} />}
              </button>
            ))}
          </div>
        )}
        {colors.length > 0 && (
          <div className={flat ? 'dots big' : 'dots'} role="group" aria-label="Colours">
            {colors.map((c, i) => <button key={i} aria-label={`Colour ${i + 1}`} aria-pressed={cur.col % colors.length === i} style={{ background: bgOf(c) }} onClick={() => { put({ col: i }); sfx.tap(); }} />)}
          </div>
        )}
        {patterned(slot) && (
          <div className="dots pats" role="group" aria-label="Patterns">
            {wear.patterns.map((p, i) => <button key={p} aria-label={p} title={p} aria-pressed={(cur.pat ?? 0) === i} onClick={() => { put({ pat: i }); sfx.tap(); }}>{PAT_ICON[p]}</button>)}
          </div>
        )}
      </section>
    </>
  );
}
