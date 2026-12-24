import type { ReactNode } from 'react';
import type { Slot } from '../../game/outfit';
import type { SheetProps } from '../App';
import { Closet } from '../Closet';

/** Straight to designing her own clothes, with the wardrobe behind it. Open with `w.sheet('design')`, or `{ slot: 'dress' }`. */
export default function DesignSheet({ w, close, props }: SheetProps): ReactNode { return <Closet w={w} close={close} mode="wardrobe" making {...(props as { slot?: Slot } | undefined)} />; }
