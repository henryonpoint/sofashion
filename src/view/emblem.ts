import type { Company } from '../game/company';

/** The emblem of her company: flat drawings on a grid of 32, so they can be drawn on any canvas (the tower, cards, packages, posters) and in any panel. */
export interface CompanyColor { name: string; /** Main, pale, deep. */ hex: string; pale: string; deep: string }
export const COLORS: readonly CompanyColor[] = [
  { name: 'Fuchsia', hex: '#e8308c', pale: '#ffd9ec', deep: '#8f1457' }, { name: 'Ruby', hex: '#d62840', pale: '#ffdad8', deep: '#7d1226' }, { name: 'Coral', hex: '#ff6f5b', pale: '#ffe1d6', deep: '#a83629' },
  { name: 'Honey', hex: '#e9a11f', pale: '#fff0c9', deep: '#8a560b' }, { name: 'Emerald', hex: '#0f9d6c', pale: '#d3f3e2', deep: '#075440' }, { name: 'Lagoon', hex: '#12a5ae', pale: '#d2f3f3', deep: '#0a5963' },
  { name: 'Sky', hex: '#3f9bf0', pale: '#dbeeff', deep: '#1c4f91' }, { name: 'Cobalt', hex: '#3049d1', pale: '#dde3ff', deep: '#18246f' }, { name: 'Violet', hex: '#8a4be0', pale: '#ebdfff', deep: '#482085' },
  { name: 'Blush', hex: '#f08fb4', pale: '#ffeaf1', deep: '#a34a6d' }, { name: 'Cocoa', hex: '#8a5440', pale: '#f3e2d6', deep: '#47271c' }, { name: 'Midnight', hex: '#2b2a46', pale: '#e4e2f0', deep: '#151428' },
];
/** Ink of a layer: w ivory, g gold, h dark gold, p the pale color, c the main one, d the deep one. */
type Ink = 'w' | 'g' | 'h' | 'p' | 'c' | 'd';
/** Layers from back to front. A number at the end draws a line that wide instead of filling. */
export interface Sign { id: string; name: string; art: readonly (readonly [Ink, string, number?])[] }
const dot = (x: number, y: number, r: number): string => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const spark = (x: number, y: number, r: number): string => { const q = r * 0.17; return `M${x} ${y - r}Q${x + q} ${y - q} ${x + r} ${y}Q${x + q} ${y + q} ${x} ${y + r}Q${x - q} ${y + q} ${x - r} ${y}Q${x - q} ${y - q} ${x} ${y - r}z`; };
export const SIGNS: readonly Sign[] = [
  { id: 'crown', name: 'Crown', art: [['g', 'M7.500 21L6 11.200l5.300 4L16 8.300l4.700 6.900 5.300-4L24.500 21z'], ['g', dot(6, 10, 1.6) + dot(16, 7, 1.8) + dot(26, 10, 1.6)], ['w', 'M7.500 22.400h17v2.400h-17z'], ['c', dot(16, 17.6, 1.5) + dot(11.4, 18.4, 1) + dot(20.6, 18.4, 1)]] },
  { id: 'gem', name: 'Gem', art: [['w', 'M10 8h12l5 6-11 12L5 14z'], ['p', 'M10 8l1.500 6H5zM22 8l-1.500 6H27zM11.500 14h9L16 26z'], ['g', spark(25.5, 7.5, 3.2)]] },
  { id: 'spark', name: 'Sparkle', art: [['w', spark(14.5, 17, 10)], ['g', spark(24, 8, 4.6)], ['p', spark(24.5, 24.5, 2.8)]] },
  { id: 'wings', name: 'Butterfly', art: [['w', 'M15.500 15C13 8 6 5.500 4.800 9c-1 3.200 2 7.400 6.700 8.200C7.500 18 6 21.500 8 23.900c2.300 2.400 6.300-.8 7.500-5.900zM16.500 15C19 8 26 5.500 27.200 9c1 3.200-2 7.400-6.700 8.200 4 .8 5.500 4.300 3.500 6.700-2.300 2.400-6.300-.8-7.500-5.900z'], ['p', dot(8.6, 11, 1.7) + dot(23.4, 11, 1.7) + dot(10.6, 21, 1.3) + dot(21.4, 21, 1.3)], ['g', 'M16 12c1 0 1.300 1.500 1.300 5S16.800 24.500 16 24.500s-1.300-4-1.300-7.500.3-5 1.300-5z'], ['g', 'M15.600 12.500C15 9.500 13.800 8 12.300 7.600M16.400 12.500c.6-3 1.800-4.500 3.300-4.900', 0.9]] },
  { id: 'cat', name: 'Cool cat', art: [['w', 'M7 7.200c2.600.2 4.700 1.500 6 3.200a13 13 0 0 1 6 0c1.300-1.700 3.400-3 6-3.200.8 3 .9 5.400.4 8 .4 1.300.6 2.300.6 3.300 0 4.600-4.400 7.500-10 7.500S6 23.100 6 18.500c0-1 .2-2 .6-3.300-.5-2.600-.4-5 .4-8z'], ['d', 'M7.500 15.300h17l-.6 1.400c-.3 2.300-1.700 3.700-3.600 3.700-2 0-3.300-1.300-3.600-3.200h-1.400c-.3 1.900-1.600 3.200-3.600 3.200-1.900 0-3.300-1.400-3.600-3.700z'], ['p', 'M10 16.400l1.600 2.400M19 16.400l1.600 2.400', 0.9], ['c', 'M14.800 21.300h2.400L16 22.700z']] },
  { id: 'rose', name: 'Rose', art: [['p', 'M16 20.500v7M16 26c-3.500.6-5.800-.6-6.500-3 3-.9 5.500 0 6.500 3zM16 25c3.300.5 5.300-.7 6-3-2.800-.8-5 .2-6 3z', 1.6], ['w', 'M16 5c2.600 0 4.300 1.200 5 3 2.700.6 4 3 3.300 5.700-.6 4.300-3.800 7.300-8.300 7.300s-7.700-3-8.300-7.300C7 11 8.300 8.600 11 8c.7-1.800 2.400-3 5-3z'], ['c', 'M11.800 9.500c1 4.500 3.500 7 8.700 7.500M20.500 8.700c.3 3.300-1.700 5.300-4.700 5.300-2 0-3-1.500-2.500-3 .5-1.400 2.600-1.700 3.700-.5M9.500 12.500c.7 3.500 2.800 5.700 6 6.500', 1.3]] },
  { id: 'moon', name: 'Moon', art: [['w', 'M19.500 5.300A11 11 0 1 0 26.600 20 9.300 9.300 0 0 1 19.500 5.300z'], ['g', spark(23.3, 11.2, 4.2)], ['p', dot(11.4, 14, 1.4) + dot(14.8, 21.5, 1.8) + dot(9.6, 19.2, 1)]] },
  { id: 'bolt', name: 'Bolt', art: [['h', 'M19.500 5L8 18.500h6.300L12.500 28 25 13.500h-6.800L21 5z'], ['g', 'M18.500 4L7 17.500h6.300L11.500 27 24 12.500h-6.800L20 4z'], ['w', spark(25.5, 22, 3.4)]] },
  { id: 'palm', name: 'Palm', art: [['g', dot(21.5, 12, 5)], ['w', 'M14.300 13.500c1.600 4 1.900 8.500 1.200 13h3.100c.4-4.700-.6-9.300-2.800-13.300z'], ['w', 'M15.300 13.500C12 9.200 7 9.300 5 13.500c3.500-1.200 7-1 10.300 0zM15.300 13.500c-4 .3-6.500 3-6 7 2-3.500 3.500-5.400 6-7zM15.300 13.500C14.300 8.500 10.800 5.700 7 7c3.500 1.300 6 3.500 8.300 6.500zM15.300 13.500c.4-5 4-7.800 7.700-6.800-3.500 1.400-6 3.500-7.700 6.800zM15.300 13.500c3.700-3 8.700-1.700 9.700 2.800-3.200-2-6.300-2.800-9.700-2.800z'], ['p', 'M9 26.500c4.500-2 10-2 14 0z']] },
  { id: 'heel', name: 'High heel', art: [['w', 'M6.500 7.500c2.600 1 4.800 3 6.600 5.800 2.700 4.200 5.400 6.900 10.600 7.900 2.400.5 3.600 1.400 3.600 2.800H18c-4.500 0-7.300-3-9.500-7.600L7.600 25H5.900C5.800 18.500 5.200 12 6.500 7.500z'], ['g', 'M17.700 24h9.700v1.500h-9.900c-3 0-5.500-1.500-7.300-4l.6-1.700c1.900 2.700 4.100 4.200 6.900 4.200z'], ['g', spark(21.5, 13.3, 3.6)]] },
  { id: 'bow', name: 'Bow', art: [['p', 'M14.500 17l-4.800 9.500 3-.8 1.300 2.300 3-9.500zM17.500 17l4.800 9.500-3-.8-1.300 2.300-3-9.500z'], ['w', 'M15 13.500C11.500 8.500 6.500 7 4.800 8.800c-1.500 2-1.500 8.900 0 10.800 1.700 1.900 6.700.4 10.200-3.600zM17 13.500c3.500-5 8.500-6.500 10.200-4.700 1.500 2 1.500 8.900 0 10.800-1.700 1.900-6.700.4-10.200-3.600z'], ['c', 'M7.500 12.500l4.500 2M7.500 16.300l4.500-.8M24.500 12.500l-4.500 2M24.500 16.300l-4.500-.8', 1], ['g', 'M13.300 12.200c0-1 5.400-1 5.400 0v5.400c0 1-5.400 1-5.400 0z']] },
  { id: 'world', name: 'World', art: [['w', dot(15.5, 16.5, 9)], ['c', 'M9 12c2.500-1.800 5-.8 5.500 1s-1.500 2.400-1.800 4.200-2.700 1.300-3.900-.4c-.9-1.300-1-3.600.2-4.800zM17.500 9.200c2.500 0 4.500 1.800 5 3.700-1.600.9-3 .1-4.200-.6-1.300-.8-2-3.100-.8-3.100zM16 18.500c2-1 5.200-.4 5.500 1.300.3 1.800-2.500 4-4.300 3.900-1.700-.2-3-4.300-1.200-5.200z'], ['g', 'M4.800 21.500C2.500 25.300 8 25.500 15 21.700s13-9.600 11.200-12c-.7-1-2.300-1-4.200-.5', 1.7], ['g', spark(26, 7.5, 3)]] },
];
const at = <T>(l: readonly T[], i: number): T => l[((i % l.length) + l.length) % l.length]!;
export const colorOf = (c: Pick<Company, 'col'>): CompanyColor => at(COLORS, c.col);
export const signOf = (c: Pick<Company, 'sign'>): Sign => at(SIGNS, c.sign);
const inks = (k: CompanyColor): Record<Ink, string> => ({ w: '#fffaf2', g: '#ffd06a', h: '#c98f2b', p: k.pale, c: k.hex, d: k.deep });
type Mark = Pick<Company, 'sign' | 'col'>;
/** Draws the emblem. On a canvas it fills the whole square; on a context it goes to `x`, `y` with that `size`. `plain` leaves out the round badge, for a wall or a package that is in her color already; `ink` draws all of it in one color without a badge, like brass letters. */
export function drawEmblem(to: HTMLCanvasElement | CanvasRenderingContext2D, c: Mark, o: { x?: number; y?: number; size?: number; plain?: boolean; ink?: string } = {}): void {
  const own = 'getContext' in to; const x = own ? to.getContext('2d')! : to; const size = o.size ?? (own ? Math.min(to.width, to.height) : 32);
  const left = o.x ?? (own ? (to.width - size) / 2 : 0); const top = o.y ?? (own ? (to.height - size) / 2 : 0); const k = colorOf(c); const i = inks(k);
  if (o.ink) {
    // One color: the darker details are cut out of it, on a sheet of its own so the ground stays whole.
    const s = document.createElement('canvas'); s.width = s.height = Math.max(1, Math.ceil(size)); const y = s.getContext('2d')!; y.scale(size / 32, size / 32); y.lineCap = y.lineJoin = 'round'; y.fillStyle = y.strokeStyle = o.ink;
    for (const [n, d, w] of signOf(c).art) { const p = new Path2D(d); y.globalCompositeOperation = n === 'c' || n === 'd' ? 'destination-out' : 'source-over'; y.globalAlpha = n === 'p' || n === 'h' ? 0.75 : 1; if (w) { y.lineWidth = w; y.stroke(p); } else y.fill(p); }
    if (own) x.clearRect(0, 0, to.width, to.height); x.drawImage(s, left, top); return;
  }
  x.save(); if (own) x.clearRect(0, 0, to.width, to.height); x.translate(left, top); x.scale(size / 32, size / 32); x.lineCap = x.lineJoin = 'round';
  if (!o.plain) { const disc = (r: number, f: string): void => { x.fillStyle = f; x.beginPath(); x.arc(16, 16, r, 0, 7); x.fill(); }; disc(15.8, i.h); disc(15.4, i.g); disc(14.2, k.deep); disc(13.7, k.hex); x.save(); x.beginPath(); x.arc(16, 16, 13.7, 0, 7); x.clip(); x.globalAlpha = 0.16; x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(12, 5, 16, 11, -0.4, 0, 7); x.fill(); x.restore(); x.translate(16, 16); x.scale(0.8, 0.8); x.translate(-16, -16.3); }
  for (const [n, d, w] of signOf(c).art) { const p = new Path2D(d); const f = i[n]; if (w) { x.strokeStyle = f; x.lineWidth = w; x.stroke(p); } else { x.fillStyle = f; x.fill(p); } }
  x.restore();
}
/** The same emblem as the inside of a 32 × 32 picture, for panels. */
export function emblemSvg(c: Mark): string {
  const k = colorOf(c); const i = inks(k);
  return `<circle cx="16" cy="16" r="15.800" fill="${i.g}"/><circle cx="16" cy="16" r="14.200" fill="${k.deep}"/><circle cx="16" cy="16" r="13.700" fill="${k.hex}"/><g transform="translate(3.2 2.960) scale(.8)" stroke-linecap="round" stroke-linejoin="round">${signOf(c).art.map(([n, d, w]) => (w ? `<path d="${d}" fill="none" stroke="${i[n]}" stroke-width="${w}"/>` : `<path d="${d}" fill="${i[n]}"/>`)).join('')}</g>`;
}
/** What to call it in signs: the name she gave it, or a neutral one when this device does not know it. */
export const signName = (c: Pick<Company, 'name'>): string => c.name || 'My company';
/** Her company's name in one line, as big as fits in `w` by `h` around the middle `x`, `y`. */
export function drawName(x: CanvasRenderingContext2D, c: Pick<Company, 'name'>, mx: number, my: number, w: number, h: number, ink: string): void {
  const t = signName(c); x.save(); x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle'; const font = (s: number): string => `800 ${s}px "Avenir Next","Century Gothic",Futura,"Trebuchet MS",system-ui,sans-serif`;
  x.font = font(h); const k = Math.min(1, w / x.measureText(t).width); x.font = font(h * k); x.fillText(t, mx, my + h * k * 0.05); x.restore();
}
