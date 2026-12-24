import { TILE, wraps, type Shape, type Stamp } from '../game/fabric';
type X = CanvasRenderingContext2D;
const disc = (x: X, a: number, b: number, r: number): void => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
/** One shape about 40 px wide, round 0,0. */
export const DRAW: Record<Shape, (x: X, c: string) => void> = {
  dot: (x) => disc(x, 0, 0, 13),
  heart: (x) => { x.beginPath(); x.moveTo(0, 17); x.bezierCurveTo(-32, -4, -16, -26, 0, -9); x.bezierCurveTo(16, -26, 32, -4, 0, 17); x.fill(); },
  star: (x) => { x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 9 : 20; x.lineTo(Math.sin(i * 0.6283) * r, -Math.cos(i * 0.6283) * r); } x.closePath(); x.lineJoin = 'round'; x.lineWidth = 4; x.stroke(); x.fill(); },
  flower: (x, c) => { for (let i = 0; i < 5; i++) disc(x, Math.sin(i * 1.2566) * 11, -Math.cos(i * 1.2566) * 11, 9.5); x.fillStyle = c === '#ffd45e' ? '#ff9d4d' : '#ffd45e'; disc(x, 0, 0, 6.5); },
  stripe: (x) => x.fillRect(-7, -TILE / 2 - 1, 14, TILE + 2),
  leaf: (x) => { x.beginPath(); x.moveTo(0, -21); x.quadraticCurveTo(17, -2, 0, 21); x.quadraticCurveTo(-17, -2, 0, -21); x.fill(); x.strokeStyle = '#ffffff99'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(0, -12); x.lineTo(0, 15); x.stroke(); },
  cat: (x, c) => { x.beginPath(); x.moveTo(-17, -20); x.lineTo(-5, -12); x.lineTo(5, -12); x.lineTo(17, -20); x.lineTo(18, 2); x.quadraticCurveTo(16, 17, 0, 17); x.quadraticCurveTo(-16, 17, -18, 2); x.fill(); x.fillStyle = x.strokeStyle = c === '#3b2350' ? '#ffffff' : '#3b2350'; disc(x, -7, 0, 2.6); disc(x, 7, 0, 2.6); x.lineWidth = 2; x.beginPath(); x.arc(-3, 6, 3, 0, Math.PI); x.arc(3, 6, 3, 0, Math.PI); x.stroke(); },
  cherry: (x) => { disc(x, -10, 10, 9); disc(x, 10, 12, 9); x.strokeStyle = '#4fae7a'; x.lineWidth = 3; x.beginPath(); x.moveTo(-9, 2); x.quadraticCurveTo(-3, -10, 5, -18); x.quadraticCurveTo(9, -6, 10, 4); x.stroke(); x.fillStyle = '#4fae7a'; x.beginPath(); x.ellipse(12, -17, 9, 4, 0.2, 0, 7); x.fill(); },
  wave: (x) => { x.lineWidth = 9; x.lineCap = 'butt'; x.beginPath(); x.moveTo(-TILE / 2 - 1, 0); for (let i = 0; i < 4; i++) { const a = -TILE / 2 + i * TILE / 4; x.quadraticCurveTo(a + TILE / 8, i % 2 ? 22 : -22, a + TILE / 4, 0); } x.stroke(); },
  bow: (x) => { x.lineJoin = 'round'; x.lineWidth = 5; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(0, 0); x.lineTo(s * 18, -11); x.lineTo(s * 18, 11); x.closePath(); x.fill(); x.stroke(); } x.fillStyle = '#ffffffaa'; disc(x, 0, 0, 5); },
};
export function drawTile(x: X, bg: string, stamps: readonly Stamp[]): void {
  x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = bg; x.fillRect(0, 0, TILE, TILE);
  for (const s of stamps) { const line = s.s === 'stripe' || s.s === 'wave'; const at: [number, number][] = s.s === 'stripe' ? wraps(s.x, TILE / 2, 20).filter((q) => q[1] === TILE / 2) : s.s === 'wave' ? wraps(TILE / 2, s.y, 30).filter((q) => q[0] === TILE / 2) : wraps(s.x, s.y, 34); for (const [a, b] of at) { x.save(); x.translate(a, b); if (!line) { x.rotate(s.r); x.scale(s.k, s.k); } x.fillStyle = x.strokeStyle = s.c; DRAW[s.s](x, s.c); x.restore(); } }
}
