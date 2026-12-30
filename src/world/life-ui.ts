import type { Ring } from '../game/calls';
import type { Garment } from '../game/outfit';
import type { Pose } from '../view/doll';

/** What the page shows for people, favours and photos. The world writes it, src/ui/LifeUI.tsx draws it. */
export interface Toast { id: number; pics: string[]; coins: number; stars: number; big?: boolean }
export interface UiState {
  /** Chatting with someone. */
  talk: { id: string; name: string; hearts: number; up: boolean } | null;
  /** Answers to choose from. */
  choices: { pics: string[]; pick: () => void }[] | null;
  /** Someone asks for something. */
  offer: { id: string; yes: () => void; no: () => void } | null;
  /** The row of things she can do on the spot; `want` is the one a favour needs now. */
  moods: { want: Pose | '' } | null;
  photo: { who: string } | null;
  /** Friends she is with, or a plan that waits. `idea` is the picture of something to do. */
  together: { who: string[]; mode: 'with' | 'wait' | 'visit'; kind: 'meet' | 'visit'; place: string; idea: string | null } | null;
  /** The phone rings, or a message came. */
  ring: Ring | null;
  /** Someone new in her phone, or a present from a friend. */
  card: { who: string; gift?: Garment } | null;
  toasts: Toast[];
  /** The map button is the way to go. */
  map: boolean;
}
export class LifeUi {
  private state: UiState = { talk: null, choices: null, offer: null, moods: null, photo: null, together: null, ring: null, card: null, toasts: [], map: false }; private subs = new Set<() => void>(); private n = 0;
  get = (): UiState => this.state;
  sub = (f: () => void): (() => void) => { this.subs.add(f); return () => { this.subs.delete(f); }; };
  set(p: Partial<UiState>): void { if ((Object.keys(p) as (keyof UiState)[]).every((k) => this.state[k] === p[k])) return; this.state = { ...this.state, ...p }; for (const f of this.subs) f(); }
  private cards = 0;
  private busy = false; private queue: NonNullable<UiState['card']>[] = [];
  /** Presents and new friends wait while her hands are full, for example with a book. */
  hold(on: boolean): void { this.busy = on; const { card } = this.state; if (!on) this.next(500); else if (card) { this.cards++; this.queue.unshift(card); this.set({ card: null }); } }
  private next(ms: number): void { setTimeout(() => { if (this.busy || this.state.card) return; const c = this.queue.shift(); if (c) this.show(c); }, ms); }
  /** A card for a few seconds. */
  show(card: NonNullable<UiState['card']>): void { if (this.busy || (this.queue.length && this.state.card)) { this.queue.push(card); return; } const n = ++this.cards; this.set({ card }); setTimeout(() => { if (n === this.cards) { this.set({ card: null }); this.next(400); } }, 7000); }
  toast(pics: string[], coins = 0, stars = 0, big = false): void {
    const id = ++this.n; this.set({ toasts: [...this.state.toasts, { id, pics, coins, stars, big }].slice(-3) }); setTimeout(() => this.set({ toasts: this.state.toasts.filter((t) => t.id !== id) }), big ? 4200 : 3000);
  }
}
