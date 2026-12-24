// Drawing help for the posters: lettering as outlines (so it can be bent), smooth shapes, stippled shading.
// Fonts are read from outside the project: FONTS=<folder with node_modules/@fontsource and opentype.js>.
const path = require('path'); const root = path.join(process.env.FONTS ?? '.', 'node_modules'); const opentype = require(path.join(root, 'opentype.js')); const fs = require('fs');
const FONTS = { anton: 400, bebas: ['bebas-neue', 400], abril: ['abril-fatface', 400], bowlby: ['bowlby-one', 400], capra: ['caprasimo', 400], chango: 400, federo: 400, gravitas: ['gravitas-one', 400], vibes: ['great-vibes', 400], jose: ['josefin-sans', 400], joseb: ['josefin-sans', 700], jost: 500, jostb: ['jost', 800], kaushan: ['kaushan-script', 400], lime: ['limelight', 400], lobster: 400, monoton: 400, oleo: ['oleo-script', 700], playfair: ['playfair-display', 400], playfairb: ['playfair-display', 900], poiret: ['poiret-one', 400], right: ['righteous', 400], shrik: ['shrikhand', 400], spicy: ['spicy-rice', 400], bodoni: ['bodoni-moda', 500], bodonib: ['bodoni-moda', 800], bagel: ['bagel-fat-one', 400], sansita: ['sansita-swashed', 800], gloock: 400 };
const cache = {};
const used = new Set();
function font(n) { if (cache[n]) return cache[n]; const q = FONTS[n]; const [d, w] = Array.isArray(q) ? q : [n, q]; used.add(d); const b = fs.readFileSync(path.join(root, '@fontsource', d, 'files', `${d}-latin-${w}-normal.woff`)); return (cache[n] = opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))); }
const f2 = (n) => +n.toFixed(2);
/** Outline of a line of text, starting at 0,0, `size` high. */
function outline(fn, str, size, track = 0) {
  const f = font(fn); const k = size / f.unitsPerEm; let x = 0; const cmds = []; const gl = [...str].map((c) => { const g = f.charToGlyph(c); if (!g.index && c !== ' ') throw new Error(`${fn} has no ${c}`); return g; });
  gl.forEach((g, i) => { cmds.push(...g.getPath(x, 0, size).commands.map((c) => ({ ...c, gi: i }))); x += g.advanceWidth * k + track + (gl[i + 1] ? f.getKerningValue(g, gl[i + 1]) * k : 0); });
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const c of cmds) for (const [a, b] of [['x', 'y'], ['x1', 'y1'], ['x2', 'y2']]) if (c[a] !== undefined) { x0 = Math.min(x0, c[a]); x1 = Math.max(x1, c[a]); y0 = Math.min(y0, c[b]); y1 = Math.max(y1, c[b]); }
  return { cmds, x0, x1, y0, y1 };
}
const dOf = (cmds, m) => cmds.map((c) => { const p = (a, b) => { const [x, y] = m(c[a], c[b]); return `${f2(x)} ${f2(y)}`; }; return c.type === 'Z' ? 'Z' : c.type === 'C' ? `C${p('x1', 'y1')} ${p('x2', 'y2')} ${p('x', 'y')}` : c.type === 'Q' ? `Q${p('x1', 'y1')} ${p('x', 'y')}` : `${c.type}${p('x', 'y')}`; }).join('');
/** The same outline cut into short pieces, so that any bend stays smooth. */
function bend(cmds, m) { let x = 0, y = 0, sx = 0, sy = 0; const out = []; const go = (a, b) => { const [p, q] = m(a, b); out.push(`L${f2(p)} ${f2(q)}`); };
  for (const c of cmds) { if (c.type === 'M') { const [p, q] = m(c.x, c.y); out.push(`M${f2(p)} ${f2(q)}`); sx = c.x; sy = c.y; } else if (c.type === 'Z') { for (let i = 1; i <= 8; i++) go(x + (sx - x) * i / 8, y + (sy - y) * i / 8); out.push('Z'); x = sx; y = sy; continue; } else { const N = 10; for (let i = 1; i <= N; i++) { const t = i / N, u = 1 - t; if (c.type === 'L') go(x + (c.x - x) * t, y + (c.y - y) * t); else if (c.type === 'Q') go(u * u * x + 2 * u * t * c.x1 + t * t * c.x, u * u * y + 2 * u * t * c.y1 + t * t * c.y); else go(u ** 3 * x + 3 * u * u * t * c.x1 + 3 * u * t * t * c.x2 + t ** 3 * c.x, u ** 3 * y + 3 * u * u * t * c.y1 + 3 * u * t * t * c.y2 + t ** 3 * c.y); } } x = c.x; y = c.y; }
  return out.join(''); }
const attrs = (o = {}) => Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => ` ${k}="${v}"`).join('');
/** Path tag. */
const P = (d, fill = 'none', o) => `<path d="${d}" fill="${fill}"${attrs(o)}/>`;
/** Text: middle at x (align l or r for the sides), baseline at y; `w` fits the width, `h` stretches the height of the letters. */
function T(fn, str, x, y, { size = 60, w, h, track = 0, align = 'c', fill = '#000', ...o } = {}) {
  let q = outline(fn, str, size, track); if (w && !h) { const s = size * w / (q.x1 - q.x0); q = outline(fn, str, s, track * s / size); } const W = q.x1 - q.x0; const kx = w && h ? w / W : 1; const ky = h ? h / -q.y0 : 1; const x0 = align === 'c' ? x - W * kx / 2 : align === 'r' ? x - W * kx : x;
  return P(dOf(q.cmds, (a, b) => [x0 + (a - q.x0) * kx, y + b * ky]), fill, o);
}
/** Letters filling the space between two curves: top(u) and bot(u) for u from 0 to 1. `lean(u, v)` moves x. */
function E(fn, str, x0, x1, top, bot, fill, { lean, track = 0, ...o } = {}) { const q = outline(fn, str, 100, track); const m = (a, b) => { const u = (a - q.x0) / (q.x1 - q.x0); const v = (b - q.y0) / (q.y1 - q.y0); return [x0 + (x1 - x0) * (lean ? lean(u, v) : u), top(u) + (bot(u) - top(u)) * v]; }; return P(bend(q.cmds, m), fill, o); }
/** Text along a circle; `at` is the angle of its middle in degrees (0 is up). `in` turns it to read along the bottom. */
function A(fn, str, cx, cy, r, { size = 40, at = 0, track = 0, fill = '#000', under = false, ...o } = {}) { const q = outline(fn, str, size, track); const mid = (q.x0 + q.x1) / 2; return P(bend(q.cmds, (a, b) => { const R = under ? r + b : r - b; const t = (under ? -1 : 1) * (a - mid) / r + at * Math.PI / 180; return [cx + Math.sin(t) * R, cy - Math.cos(t) * R]; }), fill, o); }
/** Smooth curve through points. */
function S(p, close = true, k = 1) { const n = p.length; const g = (i) => (close ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]); let d = `M${p[0].map(f2).join(' ')}`; for (let i = 0; i < (close ? n : n - 1); i++) { const [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; d += `C${f2(b[0] + (c[0] - a[0]) / 6 * k)} ${f2(b[1] + (c[1] - a[1]) / 6 * k)} ${f2(c[0] - (e[0] - b[0]) / 6 * k)} ${f2(c[1] - (e[1] - b[1]) / 6 * k)} ${f2(c[0])} ${f2(c[1])}`; } return d + (close ? 'Z' : ''); }
const L = (p, close = true) => `M${p.map((q) => q.map(f2).join(' ')).join('L')}${close ? 'Z' : ''}`;
/** A stroke that swells and thins: points with a width each [x, y, w]. */
function brush(p, fill, o) { const N = p.length; const a = [], b = []; for (let i = 0; i < N; i++) { const q = p[Math.max(0, i - 1)], r = p[Math.min(N - 1, i + 1)]; const dx = r[0] - q[0], dy = r[1] - q[1], l = Math.hypot(dx, dy) || 1; const w = p[i][2] / 2; a.push([p[i][0] - dy / l * w, p[i][1] + dx / l * w]); b.push([p[i][0] + dy / l * w, p[i][1] - dx / l * w]); } return P(S([...a, ...b.reverse()]), fill, o); }
const C = (x, y, r, fill, o) => `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r)}" fill="${fill}"${attrs(o)}/>`;
const O = (x, y, rx, ry, fill, o) => `<ellipse cx="${f2(x)}" cy="${f2(y)}" rx="${f2(rx)}" ry="${f2(ry)}" fill="${fill}"${attrs(o)}/>`;
const R = (x, y, w, h, fill, o) => `<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" fill="${fill}"${attrs(o)}/>`;
const G = (s, o) => `<g${attrs(o)}>${Array.isArray(s) ? s.join('') : s}</g>`;
const at = (x, y, s, { r = 0, k = 1, ky = k } = {}) => G(s, { transform: `translate(${f2(x)} ${f2(y)}) rotate(${f2(r)}) scale(${k} ${ky})` });
/** A hill: heights along the page, filled down to `low`. */
const hill = (p, low, fill, o) => P(`${S(p, false)}L${p.at(-1)[0]} ${low}L${p[0][0]} ${low}Z`, fill, o);
function rays(cx, cy, r, n, fill, { rot = 0, part = 0.5, r0 = 0, ...o } = {}) { let d = ''; for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI + rot; const b = a + part * 2 * Math.PI / n; d += L([[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0], [cx + Math.cos(a) * r, cy + Math.sin(a) * r], [cx + Math.cos(b) * r, cy + Math.sin(b) * r], [cx + Math.cos(b) * r0, cy + Math.sin(b) * r0]]); } return P(d, fill, o); }
const star = (x, y, r, fill, n = 5, k = 0.4, rot = 0, o) => P(L(Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI * i / n - Math.PI / 2 + rot; const q = i % 2 ? r * k : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; })), fill, o);
function rng(s) { return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
let ids = 0; const defs = []; const def = (s) => { const id = `d${++ids}`; defs.push(s(id)); return id; };
/** Color that runs from one to the next. dir: v h d r. */
function fade(cols, dir = 'v') { const st = cols.map((c, i) => { const [a, o, op] = Array.isArray(c) ? c : [c, i / (cols.length - 1)]; return `<stop offset="${o}" stop-color="${a}"${op !== undefined ? ` stop-opacity="${op}"` : ''}/>`; }).join(''); return `url(#${def((id) => (dir === 'r' ? `<radialGradient id="${id}">${st}</radialGradient>` : `<linearGradient id="${id}" x1="0" y1="${dir === 'u' ? 1 : 0}" x2="${dir === 'v' || dir === 'u' ? 0 : 1}" y2="${dir === 'h' || dir === 'u' ? 0 : 1}">${st}</linearGradient>`))})`; }
/** Shading in dots, as on an old stone print: strongest at the start of `dir` (v top, u bottom, h left, l right, r middle, e edge). */
function dots(d, color, dir = 'v', k = 0.8, fine = 0.34) {
  const [a, b] = [[0, k], [1, 0]]; const st = (o, v) => `<stop offset="${o}" stop-color="#000" stop-opacity="${v}"/>`; const V = { v: '0 0 0 1', u: '0 1 0 0', h: '0 0 1 0', l: '1 0 0 0', d: '0 0 1 1', q: '1 0 0 1' }[dir];
  const g = def((id) => (V ? (([x1, y1, x2, y2]) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${st(...a)}${st(...b)}</linearGradient>`)(V.split(' ')) : `<radialGradient id="${id}">${dir === 'r' ? st(0, k) + st(1, 0) : st(0.55, 0) + st(1, k)}</radialGradient>`));
  const q = def((id) => `<filter id="${id}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${fine}" numOctaves="2" seed="${ids}" result="n"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 3.2 -1.1" result="m"/><feComposite in="SourceGraphic" in2="m" operator="arithmetic" k1="0" k2="1" k3="1" k4="-1" result="s"/><feComponentTransfer in="s" result="t"><feFuncA type="linear" slope="7"/></feComponentTransfer><feFlood flood-color="${color}"/><feComposite in2="t" operator="in" result="f"/><feComposite in="f" in2="SourceAlpha" operator="${'in'}"/></filter>`);
  // The shape cuts the dots off cleanly at its edge.
  const c = def((id) => `<clipPath id="${id}"><path d="${d}"/></clipPath>`); return `<g clip-path="url(#${c})"><path d="${d}" fill="url(#${g})" filter="url(#${q})"/></g>`;
}
const clip = (d, s) => { const c = def((id) => `<clipPath id="${id}"><path d="${d}"/></clipPath>`); return G(s, { 'clip-path': `url(#${c})` }); };
const box = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`;
const list = [];
/** One poster. age: 0 new to 1 old; paper: color of the sheet that shows in worn places. */
function poster(id, name, o, draw) { list.push({ id, name, w: 700, h: 1000, age: 0.4, paper: '#f3e7cf', ...o, make() { defs.length = 0; ids = 0; const s = draw(); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.w} ${this.h}"><defs>${defs.join('')}</defs>${s.flat(9).join('')}</svg>`; } }); }
module.exports = { P, T, E, A, S, L, C, O, R, G, at, hill, rays, star, rng, fade, dots, clip, box, brush, bend, outline, poster, list, used, def };
