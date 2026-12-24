import type { ReactNode } from 'react';
import type { Slot } from '../../game/outfit';
import type { SheetProps } from '../App';
import { Closet } from '../Closet';

/** Everything she owns. Open with `w.sheet('wardrobe')`, or `{ slot: 'shoes' }` to start somewhere. */
export default function Wardrobe({ w, close, props }: SheetProps): ReactNode { return <Closet w={w} close={close} mode="wardrobe" {...(props as { slot?: Slot } | undefined)} />; }
