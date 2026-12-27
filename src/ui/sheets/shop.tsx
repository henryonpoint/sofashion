import type { ReactNode } from 'react';
import type { Slot } from '../../game/outfit';
import type { SheetProps } from '../App';
import { Closet } from '../Closet';

/** Try on everything; only what is bought goes home. Open with `w.sheet('shop')`, or `{ slot: 'hat', style: 'french' }`. */
export default function Shop({ w, close, props }: SheetProps): ReactNode { return <Closet w={w} close={close} mode="shop" {...(props as { slot?: Slot; style?: string } | undefined)} />; }
