import type { ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { ask as read } from '../../world/library/ask';
import { ask } from '../../world/sorority/ask';
import { hash } from '../../game/friends';
import { useSave } from '../../store';
import { Pic, type SheetProps } from '../App';
import './fd-notice.css';

/** What is on at Maple Hill, and where a tap takes her. */
const CARDS: readonly { id: string; name: string; pics: [string, string]; to: string; col: string; /** What the house begins with when she gets there. */ next?: 'sale' | 'secret' | 'club' }[] = [
  { id: 'game', name: 'Game day', pics: ['fd-leaf', 'fd-otter'], to: 'field.start', col: '#ffe9b8' }, { id: 'bake', name: 'Bake sale', pics: ['fd-bake', 's-cupcake'], to: 'sorority', col: '#efe4ff', next: 'sale' }, { id: 'secret', name: 'Secret sister', pics: ['fd-sister', 'heart'], to: 'sorority', col: '#ffe1ec', next: 'secret' }, { id: 'class', name: 'Classes', pics: ['fd-study', 'co-studio'], to: 'college.start', col: '#dcefe6' }, { id: 'books', name: 'Book club', pics: ['cu-library', 't-book'], to: 'library', col: '#dfeaf8', next: 'club' },
];
/** The noticeboard on the lawn: big pictures, no reading needed. The game always hangs on top, the rest changes places every day. */
export default function Notice({ w, close }: SheetProps): ReactNode {
  const { today } = useSave(); const l = [CARDS[0]!, ...CARDS.slice(1).sort((a, b) => hash(today.date + a.id) - hash(today.date + b.id))]; let gone = false;
  const go = ({ to, next }: (typeof CARDS)[number]): void => { if (gone) return; gone = true; ask.next = next === 'sale' || next === 'secret' ? next : ''; read.next = next === 'club' ? next : ''; sfx.pop(); close(); void w.go(to); };
  return <><h2>On campus today</h2><div className="fdn">{l.map((c, i) => <button key={c.id} style={{ background: c.col, rotate: `${[-1, 1.2, -0.8, 1, -1.4][i]}deg` }} onClick={() => go(c)}><s /><span><Pic n={c.pics[0]} /><Pic n={c.pics[1]} /></span><em>{c.name}</em></button>)}</div></>;
}
