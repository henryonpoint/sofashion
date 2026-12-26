import { sfx } from '../../audio/sfx';
import { art } from '../../ui/art';
import type { World } from '../world';

const W = 420; const H = 560; const COLS = ['#ff5a92', '#ffd95e', '#8fe0ff', '#cdb1ff', '#ffffff'];
const load = (svg: string): Promise<HTMLImageElement> => new Promise((r, no) => { const i = new Image(); i.onload = () => r(i); i.onerror = no; i.src = `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" '))}`; });
export const FRAMES = ['white', 'gold', 'confetti'] as const;
/** A party photo as it goes into the album: what the camera sees inside the frame, or its middle when there is none. */
export async function shoot(w: World, box: DOMRect | null, frame: string): Promise<string> {
  const v = w.stage.canvas; const r = v.getBoundingClientRect(); const h = Math.min(r.height * 0.8, r.width * 4 / 3); const b = box ?? new DOMRect(r.left + (r.width - h * 0.75) / 2, r.top + (r.height - h) / 2, h * 0.75, h); const k = v.width / r.width; const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!; g.fillStyle = '#ffeaf3'; g.fillRect(0, 0, W, H); g.imageSmoothingQuality = 'high';
  // Drawn and copied in one go, because the picture is gone after the browser shows it.
  w.frame(0, 0, v.clientWidth, v.clientHeight); g.drawImage(v, (b.left - r.left) * k, (b.top - r.top) * k, b.width * k, b.height * k, 0, 0, W, H); sfx.camera();
  if (frame === 'white') { g.fillStyle = '#fffdfb'; for (const [x, y, a, d] of [[0, 0, W, 22], [0, 0, 22, H], [W - 22, 0, 22, H], [0, H - 74, W, 74]] as const) g.fillRect(x, y, a, d); const i = await load(art.heart!); g.drawImage(i, W / 2 - 20, H - 58, 40, 40); }
  if (frame === 'gold') { g.strokeStyle = '#e6c77f'; g.lineWidth = 26; g.strokeRect(0, 0, W, H); g.strokeStyle = '#fff8e6'; g.lineWidth = 3; g.strokeRect(20, 20, W - 40, H - 40); }
  if (frame === 'confetti') { g.strokeStyle = '#ff86ae'; g.lineWidth = 30; g.strokeRect(0, 0, W, H); for (let i = 0; i < 90; i++) { const q = i / 90 * 2 * (W + H); const [x, y] = q < W ? [q, 9] : q < W + H ? [W - 9, q - W] : q < 2 * W + H ? [2 * W + H - q, H - 9] : [9, 2 * (W + H) - q]; g.save(); g.translate(x + (i % 3 - 1) * 9, y + (i % 4 - 1.5) * 8); g.rotate(i * 1.7); g.fillStyle = COLS[i % 5]!; g.fillRect(-5, -3, 10, 6); g.restore(); } }
  return c.toDataURL('image/jpeg', 0.8);
}
