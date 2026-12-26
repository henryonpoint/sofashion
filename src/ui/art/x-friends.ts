/** Pictures for calling friends, meeting up and having them over. */
const c = (x: number, y: number, r: number, f: string): string => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const p = (d: string, f: string): string => `<path d="${d}" fill="${f}"/>`;
const r = (x: number, y: number, w: number, h: number, q: number, f: string): string => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}"/>`;
const l = (d: string, s: string, w = 1.8): string => `<path d="${d}" stroke="${s}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const HOT = '#ff5a92'; const INK = '#3b2350'; const GREEN = '#35b97a'; const SKIN = '#ffc9a0'; const WARM = '#c98256';
const HANDSET = 'M9 5c2-2 4-1 5 1l1.500 3.500c.6 1.500 0 2.500-1.500 3.500-1 .7-1 1.500 0 3 1.300 2 2.700 3.300 4.500 4.500 1.200.8 2 .8 2.800-.2 1-1.300 2-1.800 3.500-1.200l3.500 1.500c2 1 2.600 3 .7 5C24 29.500 17 27 11.500 21.500S4 8.500 9 5z';
/** Someone from the chest up. */
const bust = (x: number, y: number, hair: string, skin: string, top: string, k = 1): string => `<g transform="translate(${x} ${y}) scale(${k})">${c(0, -1, 6.4, hair)}${p('M-8 14c0-6 3-8.500 8-8.500s8 2.500 8 8.500z', top)}${c(0, 0, 4.8, skin)}${p('M-5 -1C-5-6 5-6 5-1 2-2 0-3-1-4-2-2-3-1-5-1z', hair)}</g>`;
const house = (wall: string, roof: string): string => p('M5 15L16 5l11 10v13H5z', wall) + p('M2.500 16.500L16 3.500l13.500 13-2 2L16 8 4.500 18.500z', roof);
const star = (x: number, y: number, s: number, f: string): string => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-5C.8-1.500 1.500-.8 5 0 1.500.8.8 1.500 0 5-.8 1.500-1.500.8-5 0-1.500-.8-.8-1.500 0-5z" fill="${f}"/>`;
const PAINT: Record<string, string> = { black: '#3a3444', white: '#ffffff', grey: '#a9a5b3', pink: '#ff9fc4', red: '#ee4b55', brown: '#9a6642', orange: '#ff9d45', yellow: '#ffd84f', green: '#62bf7a', blue: '#5b9df0', purple: '#a77be8' };
/** A blob of paint for a color that dominates a room. */
const paint = (f: string): string => p('M16 3c6 0 7 4 10 6s4 7 1 10-1 7-6 9-8-1-12-1-7-4-6-9 0-6 3-10 5-5 10-5z', f) + `<path d="M16 3c6 0 7 4 10 6s4 7 1 10-1 7-6 9-8-1-12-1-7-4-6-9 0-6 3-10 5-5 10-5z" fill="none" stroke="#3b235033" stroke-width="1.200"/>` + l('M9 12c1-3 3-4 6-4.500', '#ffffffb0', 2.4);
export default {
  'fr-call': p(HANDSET, GREEN) + l('M19 5c4 .5 7.500 4 8 8M19 9.500c2 .3 3.300 1.700 3.600 3.600', '#8ee0b8', 2),
  'fr-hang': `<g transform="rotate(135 16 16)">${p(HANDSET, '#fff')}</g>`,
  'fr-pick': p(HANDSET, '#fff'),
  'fr-meet': bust(10.5, 14, '#7a4a32', SKIN, HOT, 0.95) + bust(21.5, 14, '#3a2c3f', WARM, '#5b9df0', 0.95) + star(16, 5, 0.75, '#ffc93c'),
  'fr-visit': house('#ffe3b8', HOT) + r(12, 17, 8, 11, 1.5, '#8a5a3c') + c(18, 23, 0.9, '#ffd84f') + p('M16 15.500c-3-2-3.500-4.500-1.700-4.900.9-.2 1.500.4 1.700 1 .2-.6.8-1.200 1.700-1 1.800.4 1.300 2.900-1.700 4.900z', '#ff7fae'),
  'fr-party': p('M4 28L11 11l10 10z', '#a77be8') + p('M6.500 22L9 16.500l6.500 6.500-5 2.200z', '#ffd84f') + l('M16 12c0-4 2-6 5-7M20 16c3-3 6-3 8-1', HOT, 2) + c(25, 6, 1.8, '#5b9df0') + c(13.5, 5.5, 1.6, '#ffc93c') + c(27.5, 21, 1.7, '#62bf7a') + star(22, 10.5, 0.55, '#ffc93c'),
  'fr-add': bust(13, 15, '#7a4a32', SKIN, '#a77be8', 1.15) + c(24.5, 9, 6.2, GREEN) + l('M24.500 5.800v6.400M21.300 9h6.400', '#fff', 2.2),
  'fr-edit': bust(13, 15, '#7a4a32', SKIN, '#ff9fc4', 1.15) + `<g transform="rotate(42 24 12)">${r(22, 2, 4, 14, 1, '#ffc93c')}${p('M22 16h4l-2 4z', '#f3d9b0')}${r(22, 1, 4, 3, 1, HOT)}</g>`,
  'fr-new': star(14, 17, 2.3, '#ffc93c') + star(25, 7.500, 1.1, HOT) + star(25, 26, 0.8, '#5b9df0'),
  'fr-shake': p('M2 13l6-3 9 5-4 7-3 1z', SKIN) + p('M30 13l-6-3-8 3-4 5c1.500 1.500 3 1 4-.5l1.500-1.500 7 6z', WARM) + r(0.500, 10, 5, 9, 1.5, HOT) + r(26.500, 10, 5, 9, 1.5, '#5b9df0') + l('M16 3v4M9.500 4.500l2 3M22.500 4.500l-2 3', '#ffc93c', 2),
  'fr-later': c(16, 16, 12.5, '#fff') + `<circle cx="16" cy="16" r="12.500" fill="none" stroke="${INK}" stroke-width="2.400"/>` + l('M16 9v7l5 3', HOT, 2.6),
  'fr-number': r(8, 2.5, 16, 27, 4, INK) + r(10, 6, 12, 19, 1.5, '#ffe6f1') + bust(16, 14, '#7a4a32', SKIN, HOT, 0.72) + c(16, 27.200, 1, '#fff'),
  'fr-chat': p('M4 6h17a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H11l-5 5v-5H4a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3z', '#ffb3d1') + p('M14 13h14a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-1v4.500L22.500 25H14a3 3 0 0 1-3-3v-6a3 3 0 0 1 3-3z', '#fff') + c(16.500, 19, 1.500, HOT) + c(21, 19, 1.500, HOT) + c(25.500, 19, 1.500, HOT),
  ...Object.fromEntries(Object.entries(PAINT).map(([k, f]) => [`fr-c-${k}`, paint(f)])),
} as Record<string, string>;
