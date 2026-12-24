import { useEffect, useRef, type ReactNode } from 'react';
import type { Look } from '../../game/look';
import type { Outfit } from '../../game/outfit';
import type { Person } from '../../world/person';
import type { SheetProps } from '../App';
import { Closet } from '../Closet';

export interface StyleCtl { who: Person; look: Look; start: Outfit; done: (o: Outfit | null) => void }
/** Dress a customer for the day shown over their head. Closing without finishing is fine too. */
export default function Style({ w, close, props }: SheetProps): ReactNode {
  const c = props as StyleCtl | undefined; const said = useRef(false);
  useEffect(() => { if (!c) { close(); return; } said.current = false; return () => { if (!said.current) c.done(null); }; }, [c, close]);
  return c ? <Closet w={w} close={close} mode="style" who={c.who} look={c.look} start={c.start} onDone={(o) => { said.current = true; close(); c.done(o); }} /> : null;
}
