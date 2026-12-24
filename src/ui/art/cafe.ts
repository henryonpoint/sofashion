import { DRINKS, drinkOf, SIZES, TOPPINGS, TREATS, treatOf, type Order } from '../../game/cafe';

const line = (d: string, c: string, w = 2): string => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot = (x: number, y: number, r: number, c: string): string => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const cream = (y: number, n: number, w: number): string => Array.from({ length: n }, (_, i) => { const k = w * (1 - i / (n + 0.7)); return `<ellipse cx="15" cy="${y - i * (n > 4 ? 2.1 : 2.7)}" rx="${k.toFixed(1)}" ry="2.300" fill="${i % 2 ? '#fff' : '#ffd6e5'}"/>`; }).join('');

/** What sits on a drink whose top edge is at `y` and which is `w` wide. */
function topArt(id: string, y: number, w: number, base: number): string {
  const r = w / 2; const face = `<ellipse cx="15" cy="${y + 0.6}" rx="${r}" ry="2.600" fill="#fff0dc"/>`;
  switch (id) {
    case 'cream': return cream(y, 3, r);
    case 'tower': return cream(y, 7, r) + dot(15, y - 14.5, 1.900, '#f4525f');
    case 'cherry': return cream(y, 2, r) + dot(15, y - 5, 2.500, '#f4525f') + line(`M15 ${y - 7}q1-3 4-3.500`, '#3da36c', 1.300);
    case 'sprinkle': return cream(y, 3, r) + [['#ff5a92', -4, 0], ['#5a9bf0', 0, -1], ['#ffc94d', 4, 0], ['#3fbf9a', -2, -3.500], ['#9a72e8', 2.500, -3.500]].map(([c, x, v]) => dot(15 + (x as number) * r / 6, y + (v as number), 0.950, c as string)).join('');
    case 'marsh': return [[-3.500, 0], [0.300, 0.700], [3.800, -0.200], [-1.500, -2.600], [2, -2.700]].map(([x, v], i) => `<rect x="${15 + x! * r / 6 - 1.700}" y="${y + v! - 2}" width="3.400" height="3.600" rx="1.100" fill="${i % 2 ? '#ffc4d9' : '#fff'}" stroke="#f0c3d3" stroke-width=".5"/>`).join('');
    case 'boba': return [0, 1, 2, 3, 4, 5, 6].map((i) => dot(15 + ((i % 4) - 1.5 + (i > 3 ? 0.5 : 0)) * r * 0.42, base - 2.300 - (i > 3 ? 2.500 : 0), 1.350, '#3b2350')).join('');
    case 'heart': return face + `<path d="M15 ${y + 2.600}c-5-2-3-4.400 0-2.600 3-1.800 5 .6 0 2.600z" fill="#a8623d"/>`;
    case 'leaf': return face + `<ellipse cx="15" cy="${y + 0.6}" rx="3.600" ry="1.500" fill="#7da63f"/>` + line(`M11.400 ${y + 0.6}h7.200`, '#fff', 0.7);
    case 'cat': return face + `<path d="m12 ${y - 1.800} 1.600 1h2.800l1.600-1v2.800c0 2-6 2-6 0z" fill="#a8623d"/>` + dot(14, y + 0.500, 0.500, '#fff') + dot(16, y + 0.500, 0.500, '#fff');
    case 'umbrella': return line(`M17 ${y + 1}l2-8`, '#c98d5e', 1.300) + `<path d="M12.500 ${y - 6.500}q5.500-7.500 13 1.200z" fill="#ff5a92"/><path d="M17.200 ${y - 9.500}l4.200 4 -5-.8z" fill="#ffd95e"/>`;
    case 'duck': return `<path d="M9.500 ${y}c0 3 11 3 11-1.500l1-2-4 1c-2-.6-3-1-3-1z" fill="#ffd13d"/>` + dot(12.500, y - 4, 3, '#ffd13d') + `<path d="m9.900 ${y - 4.200}-2.900 1 3 1z" fill="#ff8a3d"/>` + dot(11.700, y - 4.800, 0.650, '#3b2350');
    case 'pickle': return `<rect x="13" y="${y - 9}" width="5" height="12" rx="2.500" fill="#6da83f" transform="rotate(14 15 ${y})"/>` + dot(16.500, y - 6, 0.700, '#a8dd76') + dot(15.500, y - 3, 0.700, '#a8dd76') + dot(17.500, y - 3.800, 0.600, '#a8dd76');
    default: return '';
  }
}
/** A cup of anything, as the inside of a 32 × 32 picture. Size shows as height. */
export function cupArt(o: Pick<Order, 'size' | 'drink' | 'top'>): string {
  const i = Math.max(0, SIZES.findIndex((s) => s.id === (o.size || 'm'))); const h = [11, 15, 19][i]!; const w = [11, 13, 15][i]!; const b = 29.5; const y = b - h; const d = o.drink ? drinkOf(o.drink) : null;
  const body = (t: number, c: string): string => { const k = (b - t) / h; const u = w / 2 * (0.86 + 0.14 * k); return `<path d="M${15 - u} ${t}h${u * 2}l-${u - w * 0.43 + 0.001} ${b - t - 1.500}q-.2 1.500-1.700 1.500h-${w * 0.86 - 3.400}q-1.500 0-1.700-1.500z" fill="${c}"/>`; };
  let s = line(`M${15 + w * 0.48} ${y + h * 0.28}q5-.5 4.200 ${h * 0.22}t-4.700 ${h * 0.24}`, d ? '#ffd3e4' : '#cfe3f2', 2.200) + body(y, '#dff1fc');
  if (d) { s += body(y + 1.800, d.col) + (d.hot || o.top ? '' : line(`M${15 - w * 0.12} ${y + 5}l-1.500-${h * 0.5 + 4}`, '#ff5a92', 1.800)) + `<rect x="${15 - w / 2 + 0.5}" y="${y + 1.200}" width="${w - 1}" height="2.300" rx="1.100" fill="${d.foam}"/>`; }
  s += `<path d="M${15 - w * 0.33} ${y + 5}v${h * 0.4}" stroke="#fff" stroke-opacity=".6" stroke-width="1.500" stroke-linecap="round"/>`;
  return s + (o.top ? topArt(o.top, y + 1.300, w - 1, b - 0.6) : '');
}
export function treatArt(id: string, col = 0): string {
  if (id === 'none' || !id) return '<ellipse cx="16" cy="19" rx="12" ry="6.500" fill="#fff"/><ellipse cx="16" cy="18.300" rx="12" ry="6.300" fill="#ffd9e6"/><ellipse cx="16" cy="18" rx="8" ry="3.900" fill="#fff"/>';
  const t = treatOf(id); const [a, b] = t.cols[col % t.cols.length]! as [string, string]; const plate = '<ellipse cx="16" cy="26" rx="13.500" ry="3.600" fill="#ffd9e6"/>';
  switch (t.id) {
    case 'croissant': return plate + `<path d="M3.500 23c-1-6 5-15 12.500-15s13.500 9 12.500 15c-3 2-6-1-7-3-3-2.500-8-2.500-11 0-1 2-4 5-7 3z" fill="${a}"/>` + line('M10 10.500l2.500 7.500M16 8.500v8.800M22 10.500 19.500 18M6.500 15.500l3.500 4M25.500 15.500 22 19.500', b, 2);
    case 'donut': return plate + `<ellipse cx="16" cy="17.500" rx="12" ry="8.500" fill="${b}"/><ellipse cx="16" cy="15.500" rx="11.500" ry="7.500" fill="${a}"/><ellipse cx="16" cy="15.500" rx="3.800" ry="2.300" fill="#fff4f8"/>` + line('M8 14l1.500 1M12 10.500l1.700.5M20 10l1 1.200M24 15l1.300-1M20.500 19.500l1.500.7M12 20l-1.500.6', '#fff', 1.500) + line('M9.500 18l1-1M23 12l1.400.4M16 21.300h1.500', '#ffd95e', 1.500);
    case 'cookie': return plate + dot(16, 16, 10.500, a) + [[12, 12], [19, 11], [21, 17], [14.500, 18], [10, 19], [18, 22]].map(([x, y]) => dot(x!, y!, 1.700, b)).join('');
    case 'cupcake': return plate + `<path d="M8.500 17h15l-2 9.500h-11z" fill="${b}"/><path d="M6.500 17.500c-1-4 2-5.500 3.500-5.500 0-4 3-4.500 6-6.500 3 2 6 2.500 6 6.500 1.500 0 4.500 1.500 3.500 5.500z" fill="${a}"/>` + dot(16, 5.500, 2.400, '#f4525f');
    case 'macaron': { const c = t.cols[(col + 1) % t.cols.length]!; const m = (x: number, y: number, p: string, q: string): string => `<rect x="${x}" y="${y}" width="13" height="4.200" rx="2.100" fill="${p}"/><rect x="${x + 0.8}" y="${y + 3.500}" width="11.400" height="2.200" fill="${q}"/><rect x="${x}" y="${y + 5.200}" width="13" height="4.200" rx="2.100" fill="${p}"/>`; return plate + m(2.500, 16, a, b) + m(16.500, 16, c[0]!, c[1]!) + m(9.500, 6.500, a, b); }
    default: return plate + `<path d="M5 14 24 10l3 3v12.500H5z" fill="${b}"/><path d="M5 18.500h22v2.500H5z" fill="#fff"/><path d="M5 14 24 8.500l3 3.500v2.500H5z" fill="${a}"/>` + dot(14, 9.500, 2.700, '#f4525f') + line('M14 7l1.500-1.500', '#3da36c', 1.500);
  }
}
/** Only the topping, bigger, for buttons. */
export const toppingArt = (id: string, drink = 'latte'): string => {
  if (id === 'none') return cupArt({ size: 'l', drink, top: '' });
  const art = TOPPINGS.find((t) => t.id === id)?.art; return `<g transform="${art ? 'translate(-13.500 -22) scale(1.970 2.100)' : id === 'boba' ? 'translate(-6 -17.500) scale(1.450)' : id === 'tower' ? 'translate(-3.500 0) scale(1.280)' : 'translate(-7.700 -8) scale(1.560)'}">${id === 'boba' ? cupArt({ size: 'l', drink, top: 'boba' }) : topArt(id, art ? 17.500 : id === 'tower' ? 20 : 17, 13, 29)}</g>`;
};
const pics: Record<string, string> = {
  coffee: cupArt({ size: 'l', drink: 'latte', top: 'cream' }), cafemenu: `<rect x="5" y="3" width="22" height="26" rx="4" fill="#ff8fb8"/><rect x="8" y="6" width="16" height="20" rx="2.500" fill="#fff"/><g transform="translate(9 9.500) scale(.45)">${cupArt({ size: 'l', drink: 'berry', top: '' })}</g>${line('M19 13h2M19 18h2', '#ffc94d', 2.200)}`,
  apron: '<path d="M11 4c0 5 10 5 10 0h3l1 9 2.500 2v13h-23V15L7 13l1-9z" fill="#ff8fb8"/><path d="M10 18h12v5a3 3 0 0 1-3 3h-6a3 3 0 0 1-3-3z" fill="#fff"/><path d="M16 24.800c-4-2.500-2.500-5 0-3.200 2.500-1.800 4 .7 0 3.200z" fill="#ff5a92"/>',
  bell: '<path d="M4 22a12 12 0 0 1 24 0z" fill="#ffc94d"/><rect x="3" y="22" width="26" height="4.500" rx="2.200" fill="#9a72e8"/><circle cx="16" cy="8.500" r="2.500" fill="#ff8fb8"/><path d="M9 18.500a7.500 7.500 0 0 1 4-4.500" stroke="#fff3c4" stroke-width="2" stroke-linecap="round" fill="none"/>',
  book: '<path d="M16 8c-3-3-8-3-12-2v18c4-1 9-1 12 2 3-3 8-3 12-2V6c-4-1-9-1-12 2z" fill="#9a72e8"/><path d="M16 9.500c-2.500-2-6-2.300-9.500-1.700v13.700c3.500-.5 7 0 9.500 2 2.500-2 6-2.500 9.500-2V7.800c-3.500-.6-7-.3-9.500 1.700z" fill="#fff"/><path d="M16 9.500v14" stroke="#d9c7f5" stroke-width="1.500"/><path d="M12 17c-4-2.500-2.500-5 0-3.200 2.500-1.800 4 .7 0 3.200z" fill="#ff8fb8"/>',
  next: line('M7 16h17M17 9l7 7-7 7', '#ff5a92', 4), again: line('M24.500 11A10 10 0 1 0 26 18', '#ff5a92', 3.800) + '<path d="M27.500 4.500v8.500H19z" fill="#ff5a92"/>', tick: line('M7 17l6 6L25 9', '#3fbf9a', 4.500),
  yum: dot(16, 16, 12, '#ffd45e') + line('M9 13c1-2.500 3.500-2.500 4.500 0M18.500 13c1-2.500 3.500-2.500 4.500 0', '#6b2f4d', 2.200) + '<path d="M9.500 17.500h13c0 8-13 8-13 0z" fill="#6b2f4d"/><path d="M17 20.500h5c0 6-5 6-5 0z" fill="#ff8fb8"/>',
  silly: dot(16, 16, 12, '#ffd45e') + dot(11.500, 13, 3, '#fff') + dot(21, 13, 3.600, '#fff') + dot(12.300, 13.500, 1.300, '#6b2f4d') + dot(20, 12.300, 1.500, '#6b2f4d') + line('M10 21c2-2 3 2 5 0s3 2 5 0 2 .5 2.500 0', '#6b2f4d', 2.200),
};
for (const d of DRINKS) pics[`drink-${d.id}`] = cupArt({ size: 'l', drink: d.id, top: '' });
for (const t of TREATS) pics[`treat-${t.id}`] = treatArt(t.id);
export default pics;
