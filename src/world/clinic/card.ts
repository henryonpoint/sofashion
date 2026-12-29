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
