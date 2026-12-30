/** Something elsewhere on the campus, such as the noticeboard, can ask the library to begin with one thing: set it, then go to `library`. */
export const ask: { next: '' | 'club' | 'borrow' } = { next: '' };
/** Taken once, on arrival. */
export const asked = (): (typeof ask)['next'] => { const q = ask.next; ask.next = ''; return q; };
