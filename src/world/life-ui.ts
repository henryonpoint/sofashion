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
  toasts: Toast[];
  /** The map button is the way to go. */
  map: boolean;
}
export class LifeUi {
  private state: UiState = { talk: null, choices: null, offer: null, moods: null, photo: null, toasts: [], map: false }; private subs = new Set<() => void>(); private n = 0;
  get = (): UiState => this.state;
  sub = (f: () => void): (() => void) => { this.subs.add(f); return () => { this.subs.delete(f); }; };
  set(p: Partial<UiState>): void { if ((Object.keys(p) as (keyof UiState)[]).every((k) => this.state[k] === p[k])) return; this.state = { ...this.state, ...p }; for (const f of this.subs) f(); }
  toast(pics: string[], coins = 0, stars = 0, big = false): void {
    const id = ++this.n; this.set({ toasts: [...this.state.toasts, { id, pics, coins, stars, big }].slice(-3) }); setTimeout(() => this.set({ toasts: this.state.toasts.filter((t) => t.id !== id) }), big ? 4200 : 3000);
  }
}
