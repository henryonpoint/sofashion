import { store } from '../../store';
/** Which of the eight layouts the cover of one of her own tracks has; -1 for the records of the house. While she is at the grid, what is there now counts. */
let now: { id: string; cover: number } | null = null;
export const editing = (m: { id: string; cover: number } | null): void => { now = m; };
export const lookOf = (id: string): number => (now?.id === id ? now.cover : store.get().mixes.find((m) => m.id === id)?.cover ?? -1);
