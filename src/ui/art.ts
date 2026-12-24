/**
 * Every picture used on floating buttons, bubbles and the map: name → drawing.
 * Add a file to src/ui/art/ that exports Record<string, string>; each string is what goes inside a 32 × 32 picture, in flat colours.
 */
export type Pics = Record<string, string>;
const all: Pics = Object.assign({}, ...Object.values(import.meta.glob<Pics>('./art/*.ts', { eager: true, import: 'default' })));
export const art: Pics = Object.fromEntries(Object.entries(all).map(([k, v]) => [k, `<svg viewBox="0 0 32 32" aria-hidden="true">${v}</svg>`]));
