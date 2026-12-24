const q = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
/** True when she has asked her phone or computer for less movement. */
export const calm = (): boolean => !!q?.matches;
