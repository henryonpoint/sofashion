import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { sfx } from '../audio/sfx';
import type { Look, Zoom } from '../game/look';
import { bare, type Outfit } from '../game/outfit';
import type { Studio } from '../view/studio';
import type { World } from '../world/world';
import { Pic } from './App';
import { openStudio } from './Creator';
import './sheets/salon.css';

/** The salon behind her, softly out of focus: a tiny picture of the real room, stretched. */
function backdrop(w: World): string {
  const hid = [w.me, ...(w.place?.people ?? [])].map((p) => p.doll.group).filter((g) => g.visible); for (const g of hid) g.visible = false;
  w.stage.renderer.render(w.scene, w.cam); for (const g of hid) g.visible = true;
  const src = w.stage.canvas; const a = src.width / src.height; const c = document.createElement('canvas'); const x = c.getContext('2d')!; const k = document.createElement('canvas'); const y = k.getContext('2d')!;
  c.width = Math.round(Math.sqrt(1900 * a)); c.height = Math.round(c.width / a); x.fillStyle = '#ffe3ee'; x.fillRect(0, 0, c.width, c.height);
  // Halving again and again is a cheap, smooth blur.
  k.width = c.width * 4; k.height = c.height * 4; y.imageSmoothingQuality = 'high'; y.drawImage(src, 0, 0, k.width, k.height); x.imageSmoothingQuality = 'high'; x.drawImage(k, 0, 0, c.width, c.height);
  y.clearRect(0, 0, k.width, k.height); for (const [dx, dy] of [[0, 0], [3, 2], [-3, 2], [3, -2], [-3, -2]] as const) { y.globalAlpha = dx ? 0.4 : 1; y.drawImage(c, dx, dy, k.width, k.height); }
  return k.toDataURL('image/jpeg', 0.85);
}

/** The close-up: the same crisp girl as in the creator, in front of the salon. */
export function useCloseUp(w: World, look: Look, zoom: Zoom, outfit: Outfit, /** Hat and glasses too. */ all = false): { studio: RefObject<Studio | null>; wait: boolean; ready: boolean } {
  const studio = useRef<Studio | null>(null); const [ready, setReady] = useState(false); const [wait, setWait] = useState(false); const asked = useRef(0); const now = useRef({ look, outfit }); now.current = { look, outfit }; const on = (o: Outfit): Outfit => (all ? o : bare(o));
  useEffect(() => {
    let open = true;
    void openStudio(w.stage).then(async (s) => {
      await s.setLook(now.current.look, on(now.current.outfit)).catch(() => { /* no internet yet */ }); if (!open) return;
      const bg = backdrop(w); w.show(false); w.stage.canvas.style.background = `linear-gradient(#fff2,#fff6),url(${bg}) center/cover`;
      studio.current = s; w.stage.show = s; s.onPoke = sfx.giggle; setReady(true);
    }).catch(() => { /* stay with the room view */ });
    return () => { open = false; if (studio.current) { studio.current = null; w.show(true); } };
  }, [w]);
  useEffect(() => {
    const s = studio.current; if (!s) return; const n = ++asked.current; const slow = window.setTimeout(() => { if (n === asked.current) setWait(true); }, 250);
    s.setLook(look, on(outfit)).catch(() => { /* keep what she has */ }).finally(() => { clearTimeout(slow); if (n === asked.current) setWait(false); });
  }, [look, outfit, ready, all]);
  useEffect(() => { studio.current?.focus(zoom); }, [zoom, ready]);
  return { studio, wait, ready };
}
/** Draws over the picture of her rather than inside the panel. */
export const Over = ({ children }: { children: ReactNode }): ReactNode => createPortal(children, document.getElementById('game')!);

export type FxKind = 'cut' | 'color' | 'brush' | 'polish';
const TOOL: Record<FxKind, string> = { cut: 'salonHair', color: 'salonColor', brush: 'salonBrush', polish: 'salonNails' };
export const fxSound = (k: FxKind): void => { if (k === 'cut') { sfx.snip(); setTimeout(sfx.snip, 220); } else if (k === 'color') sfx.splash(); else sfx.sparkle(); };
/** A tool dances over her for a moment with little bits flying. It never blocks a tap. */
export const Fx = ({ kind, n, col }: { kind: FxKind; n: number; col: string }): ReactNode => <Over><div key={n} className={`salon-fx ${kind}`} aria-hidden="true"><span><Pic n={TOOL[kind]} /></span>{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ left: `${30 + (i * 37) % 41}%`, animationDelay: `${0.12 + (i % 5) * 0.09}s`, background: i % 4 === 3 ? '#ffd95e' : col, rotate: `${i * 47}deg` }} />)}</div></Over>;

/** Blow-dry, chair spin, then the round mirror clears with a flash. A tap anywhere jumps to the end. */
export function Reveal({ studio, done }: { studio: RefObject<Studio | null>; done: () => void }): ReactNode {
  const [step, setStep] = useState(0); const over = useRef(false); const end = useRef(done); end.current = done;
  const finish = (): void => { if (over.current) return; over.current = true; sfx.star(); end.current(); };
  useEffect(() => {
    sfx.dryer(); studio.current?.twirl();
    const a = [setTimeout(() => { setStep(1); sfx.pick(); }, 850), setTimeout(() => { setStep(2); sfx.sparkle(); }, 1450), setTimeout(finish, 2100)];
    return () => { for (const t of a) clearTimeout(t); };
  }, []);
  return <Over><button className={`salon-reveal s${step}`} aria-label="Skip" onClick={finish}>{step === 0 ? <span className="dry"><Pic n="salonDryer" /></span> : <Mirror />}</button></Over>;
}
const Mirror = (): ReactNode => <svg className="mirror" viewBox="0 0 200 200" aria-hidden="true"><circle className="glass" cx="100" cy="100" r="84" fill="#d5f1ff" /><path className="glass" d="m62 122 44-60M92 134l38-52" stroke="#fff" strokeWidth="11" strokeLinecap="round" /><circle cx="100" cy="100" r="88" fill="none" stroke="#fffaf6" strokeWidth="17" /><circle cx="100" cy="100" r="79" fill="none" stroke="#f3bd62" strokeWidth="4" />{Array.from({ length: 14 }, (_, i) => <circle key={i} className="bulb" cx={100 + Math.cos(i / 14 * Math.PI * 2) * 88} cy={100 + Math.sin(i / 14 * Math.PI * 2) * 88} r="6" fill="#ffe9a0" />)}</svg>;
/** The photo at the end, with whatever goes under it. */
export const Photo = ({ src, title, children }: { src: string; title: string; children: ReactNode }): ReactNode => <><Over><div className="salon-flash" aria-hidden="true" /></Over><div className="salon-photo"><figure>{src && <img src={src} alt="" />}<figcaption>{title}</figcaption></figure><div>{children}</div></div></>;
