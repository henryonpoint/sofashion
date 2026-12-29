import { palettes } from '../../game/look';
import { art } from '../../ui/art';

const pics = new Map<string, Promise<HTMLImageElement | null>>();
/** One of our own pictures, ready to draw on a canvas. */
export function image(name: string): Promise<HTMLImageElement | null> {
  let p = pics.get(name); if (p) return p; const svg = art[name]; const src = svg?.replace('<svg', '<svg width="96" height="96"'); const text = src?.includes('xmlns') ? src : src?.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  p = new Promise((ok) => { if (!text) { ok(null); return; } const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`; }); pics.set(name, p); return p;
}
const PAPER = [['#fbe6df', '#e8a99f'], ['#e4efe2', '#8fb596'], ['#fdf0d2', '#e3b257'], ['#e6ecf8', '#93a9d6'], ['#f1e6f6', '#b796cf']] as const;
/** The thank-you card: a photo on colored paper with a drawing of what it was about, a wobbly border and a heart. Small enough to keep a dozen. */
export async function card(photo: HTMLCanvasElement, trouble: string): Promise<string> {
  const [W, H] = [240, 320]; const o = document.createElement('canvas'); o.width = 204; o.height = 272; const x = o.getContext('2d')!; x.scale(0.85, 0.85); const [bg, ink] = PAPER[Math.floor(Math.random() * PAPER.length)]!; x.fillStyle = bg; x.fillRect(0, 0, W, H);
  x.fillStyle = `${ink}66`; for (let i = 0; i < 40; i++) { const a = (i * 71) % W; const b = (i * 113) % H; x.beginPath(); x.arc(a, b, 2.2, 0, 7); x.fill(); }
  x.save(); x.translate(W / 2, 138); x.rotate((Math.random() - 0.5) * 0.05); x.shadowColor = '#4a435644'; x.shadowBlur = 8; x.shadowOffsetY = 3; x.fillStyle = '#ffffff'; x.fillRect(-101, -125, 202, 250); x.shadowColor = 'transparent'; x.drawImage(photo, 0, 0, 240, 300, -93, -117, 186, 232);
  x.fillStyle = `${ink}cc`; x.translate(0, -124); x.rotate(-0.06); x.fillRect(-30, -9, 60, 18); x.restore();
  x.fillStyle = '#5f4a5c'; x.font = '800 27px Nunito, "Baloo 2", system-ui, sans-serif'; x.textAlign = 'center'; x.fillText('Thank you!', W / 2 - 14, 302);
  const [pic, love] = await Promise.all([image(trouble), image('x-cl-heart')]); if (pic) { x.save(); x.translate(204, 240); x.rotate(0.16); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(0, 0, 27, 0, 7); x.fill(); x.drawImage(pic, -20, -20, 40, 40); x.restore(); } if (love) x.drawImage(love, 192, 276, 32, 32);
  return o.toDataURL('image/jpeg', 0.74);
}

/** The thank-you of a child: the doctor and the child in wax crayon, under a sun, with what it was about in a bubble. */
export async function crayon(doc: { hair: number; skin: number }, kid: { hair: number; skin: number }, trouble: string): Promise<string> {
  const o = document.createElement('canvas'); o.width = 204; o.height = 272; const x = o.getContext('2d')!; x.fillStyle = '#fffdf6'; x.fillRect(0, 0, 204, 272); const R = Math.random; const of = <T,>(l: readonly T[]): T => l[Math.floor(R() * l.length)]!; x.lineCap = x.lineJoin = 'round';
  /** A crayon never does the same line twice. */
  const line = (l: [number, number][], c: string, w = 3.2): void => { x.strokeStyle = c; for (let k = 0; k < 2; k++) { x.globalAlpha = 0.75; x.lineWidth = w * (0.8 + R() * 0.4); x.beginPath(); l.forEach(([a, b], i) => { const p = a + (R() - 0.5) * 1.8; const q = b + (R() - 0.5) * 1.8; if (i) x.lineTo(p, q); else x.moveTo(p, q); }); x.stroke(); } x.globalAlpha = 1; };
  const ring = (cx: number, cy: number, r: number, h = r, n = 18, a = 0, b = Math.PI * 2): [number, number][] => Array.from({ length: n + 1 }, (_, i) => [cx + Math.cos(a + (b - a) * i / n) * r, cy + Math.sin(a + (b - a) * i / n) * h]);
  /** Colored in, not quite to the edge. */
  const fill = (path: [number, number][], c: string): void => { x.save(); x.beginPath(); path.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.clip(); x.globalAlpha = 0.28; x.fillStyle = c; x.fill(); const xs = path.map((p) => p[0]); const ys = path.map((p) => p[1]); const [l, r, t, b] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; x.globalAlpha = 0.6; x.strokeStyle = c; x.lineWidth = 3; x.beginPath(); let i = 0; for (let y = t; y < b + 14; y += 4) x.lineTo(i++ % 2 ? r + 3 : l - 3, y + (R() - 0.5) * 3 - (i % 2 ? 8 : 0)); x.stroke(); x.restore(); };
  const hair = (i: number): string => { const c = palettes.hair[i] ?? '#8a5230'; return c; }; const INK = '#4f4660';
  // sky, sun or rainbow, grass
  for (let i = 0; i < 9; i++) line([[4 + i * 22, 8 + (i % 2) * 7], [24 + i * 22, 6 + (i % 3) * 5]], '#8cc4ee', 5); const corner = R() < 0.5; if (corner) { fill(ring(26, 28, 17), '#ffca3a'); line(ring(26, 28, 17), '#f7b500'); for (let i = 0; i < 9; i++) { const a = i * 0.7; line([[26 + Math.cos(a) * 22, 28 + Math.sin(a) * 22], [26 + Math.cos(a) * 32, 28 + Math.sin(a) * 32]], '#f7b500'); } } else ['#f0605c', '#f79a3c', '#ffcf3f', '#5fbf73', '#4f93dc', '#9a6bd6'].forEach((c, i) => line(ring(102, 106, 92 - i * 6, 82 - i * 6, 22, Math.PI * 1.03, Math.PI * 1.97), c, 5));
  for (let i = 0; i < 34; i++) line([[i * 6.2, 232 - (i % 3) * 3], [i * 6.2 + 2, 220 - (i % 4) * 3]], i % 2 ? '#62b36b' : '#86c95f', 3.4); for (let i = 0; i < 3; i++) { const a = 16 + i * 84 + R() * 10; const c = of(['#f0605c', '#9a6bd6', '#f79a3c', '#ff7fb0']); line([[a, 230], [a, 212]], '#4f9a5a'); line(ring(a, 208, 5, 5, 8), c, 5); }
  // two people hand in hand, one tall, one small
  const body = (cx: number, foot: number, k: number, h: string, sk: string, coat: string, trim: string): void => { const top = foot - 104 * k; const W = 19 * k; const dress: [number, number][] = [[cx - W * 0.55, top + 34 * k], [cx + W * 0.55, top + 34 * k], [cx + W, top + 76 * k], [cx - W, top + 76 * k]]; line([[cx - 7 * k, top + 76 * k], [cx - 8 * k, foot], [cx - 14 * k, foot]], INK, 3); line([[cx + 7 * k, top + 76 * k], [cx + 8 * k, foot], [cx + 14 * k, foot]], INK, 3); x.fillStyle = '#fffdf6'; x.beginPath(); dress.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.fill(); fill(dress, coat); line([...dress, dress[0]!], trim); const head = ring(cx, top + 18 * k, 16 * k, 16 * k); fill(ring(cx, top + 12 * k, 20 * k, 17 * k), h); fill(ring(cx, top + 12 * k, 20 * k, 17 * k), h); x.fillStyle = sk; x.globalAlpha = 0.9; x.beginPath(); x.arc(cx, top + 19 * k, 14 * k, 0, 7); x.fill(); x.globalAlpha = 1; line(head, INK, 2.4); line(ring(cx, top + 13 * k, 17 * k, 14 * k, 12, Math.PI * 1.02, Math.PI * 1.98), h, 6 * k); line([[cx - 5 * k, top + 17 * k], [cx - 5 * k, top + 18.5 * k]], INK, 3.4); line([[cx + 5 * k, top + 17 * k], [cx + 5 * k, top + 18.5 * k]], INK, 3.4); line(ring(cx, top + 21 * k, 7 * k, 5.5 * k, 8, 0.25, 2.9), '#d6455c', 2.6); };
  const [sd, sk] = [palettes.skin[doc.skin] ?? '#f0c0a0', palettes.skin[kid.skin] ?? '#f0c0a0']; body(74, 246, 1.18, hair(doc.hair), sd, '#dfeaf5', '#7f9fc4'); body(138, 246, 0.82, hair(kid.hair), sk, of(['#f0605c', '#ffb52e', '#4f93dc', '#9a6bd6', '#ff7fb0', '#5fbf73']), INK); line([[84, 172], [106, 196], [130, 194]], INK, 3); line([[64, 172], [44, 190]], INK, 3); line([[146, 194], [166, 176]], INK, 3); line(ring(74, 170, 9, 12, 8, 0, Math.PI), '#6a6480', 2.4); line(ring(83, 184, 3, 3, 6), '#6a6480', 2.4);
  const love = (cx: number, cy: number, k: number, c: string): void => { const l = Array.from({ length: 21 }, (_, i): [number, number] => { const a = i / 20 * Math.PI * 2; return [cx + k * 16 * Math.sin(a) ** 3, cy - k * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a))]; }); fill(l, c); line(l, c); }; love(106, 128, 0.62, '#f0506e'); love(182, 118, 0.36, '#ff8fb0');
  const pic = await image(trouble); line(ring(172, 66, 25, 22), '#8fa3c8'); line(ring(158, 94, 4, 3, 8), '#8fa3c8'); if (pic) { x.save(); x.translate(172, 66); x.rotate(-0.1); x.drawImage(pic, -16, -16, 32, 32); x.restore(); }
  line([[8, 262], [196, 263]], of(['#f0605c', '#4f93dc', '#9a6bd6', '#f79a3c']), 3); return o.toDataURL('image/jpeg', 0.78);
}
