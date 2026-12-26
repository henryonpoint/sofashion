import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { FILMS } from '../../films';
import { SHOWS } from '../../game/cinema';
import type { MovieGame } from '../../places/screen';
import { Pic, type SheetProps } from '../App';
import './fun.css';

const Poster = ({ id }: { id: string }): ReactNode => { const c = useRef<HTMLCanvasElement>(null); useEffect(() => { const x = c.current!.getContext('2d')!; x.save(); x.scale(0.9, 0.9); FILMS[id]!.poster(x, 0.6); x.restore(); }, [id]); return <canvas ref={c} width={180} height={252} />; };
/** The film itself, small, while we look at the audience. */
function Pip({ of }: { of: HTMLCanvasElement }): ReactNode { const c = useRef<HTMLCanvasElement>(null); useEffect(() => { let id = 0; const x = c.current!.getContext('2d')!; const f = (): void => { x.drawImage(of, 0, 0, 320, 200); id = requestAnimationFrame(f); }; f(); return () => cancelAnimationFrame(id); }, [of]); return <canvas className="movie-pip" ref={c} width={320} height={200} />; }

/** Three round buttons under a film, and after it the posters for the next one. */
export default function Movie({ close, props }: SheetProps): ReactNode {
  const g = props as MovieGame | undefined; useEffect(() => { if (!g) close(); return () => g?.stop(); }, [g, close]); return g ? <Bar g={g} close={close} /> : null;
}
function Bar({ g, close }: { g: MovieGame; close: () => void }): ReactNode {
  const s = useSyncExternalStore(g.s.sub, g.s.get);
  if (s.phase === 'end') return <div className="movie-next">{s.got && <div className="got"><Pic n="coin" />{s.got.coins}{s.got.stars > 0 && <><Pic n="star" />{s.got.stars}</>}</div>}<div className="posters">{SHOWS.map((q) => <button key={q.id} aria-label={`Watch ${q.name}`} onClick={() => g.next(q.id)}><Poster id={q.id} />{s.seen.includes(q.id) && <span className="star"><Pic n="star" /></span>}</button>)}</div><button className="done" onClick={close}>All done</button></div>;
  return <div className="movie">{s.back && <Pip of={g.picture} />}<button aria-label="Eat popcorn" onClick={() => g.munch()}>{s.corn !== null && <i style={{ ['--k' as string]: s.corn }} />}<Pic n="t-popcorn" /></button><button className={s.back ? 'on' : ''} aria-label={s.back ? 'Look at the screen' : 'Look at your friends'} onClick={() => g.look()}><Pic n={s.back ? 's-bigscreen' : 's-friends'} /></button><button aria-label="Leave the film" onClick={close}><Pic n="door" /></button></div>;
}
