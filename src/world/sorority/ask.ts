/** Something elsewhere on the campus, such as the noticeboard, can ask the house to begin with one thing: set it, then go to `sorority`. */
export const ask: { next: '' | 'sale' | 'secret' } = { next: '' };
/** Taken once, on arrival. */
export const asked = (): string => { const q = ask.next; ask.next = ''; return q; };
