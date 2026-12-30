import { useEffect, useRef, type ReactNode } from 'react';
import type { Look } from '../../game/look';
import type { Outfit, Slot } from '../../game/outfit';
import type { Person } from '../../world/person';
import type { SheetProps } from '../App';
import { Closet } from '../Closet';

export interface StyleCtl { who: Person; look: Look; start: Outfit; /** Which drawer to open first. */ slot?: Slot; /** Which style to show first, where there is some of it. */ style?: string; done: (o: Outfit | null) => void }
/** Dress a customer for the day shown over their head. Closing without finishing is fine too. */
export default function Style({ w, close, props }: SheetProps): ReactNode {
  const c = props as StyleCtl | undefined; const said = useRef(false);
  useEffect(() => { if (!c) { close(); return; } said.current = false; return () => { if (!said.current) c.done(null); }; }, [c, close]);
  return c ? <Closet w={w} close={close} mode="style" who={c.who} look={c.look} start={c.start} {...(c.slot ? { slot: c.slot } : {})} {...(c.style ? { style: c.style } : {})} onDone={(o) => { said.current = true; close(); c.done(o); }} /> : null;
}
