/** Rules of the music drop: a ball falls through pegs that play notes and always ends in a cup. Sizes are metres on the board; y goes up from the cups. */
export const BOARD = { w: 0.62, top: 1.5, cup: 0.2 }; export const BALL = 0.036; export const PEG = 0.018; export const BALLS = 5;
export const CUPS = [5, 2, 3, 8, 3, 2, 5];
export interface Peg { x: number; y: number; /** Which note it plays. */ note: number }
export const PEGS: Peg[] = Array.from({ length: 8 }, (_, r) => { const n = r % 2 ? 7 : 6; return Array.from({ length: n }, (_, i): Peg => ({ x: (i - (n - 1) / 2) * 0.178, y: 1.32 - r * 0.137, note: i * 2 + (r % 2) })); }).flat();
export interface Ball { x: number; y: number; vx: number; vy: number; t: number; cup: number }
export const cupAt = (x: number): number => Math.max(0, Math.min(CUPS.length - 1, Math.floor((x + BOARD.w) / (BOARD.w * 2) * CUPS.length)));
export const release = (x: number): Ball => ({ x: Math.max(-BOARD.w + 0.06, Math.min(BOARD.w - 0.06, x)), y: BOARD.top, vx: 0, vy: 0, t: 0, cup: -1 });
/** Move a ball on by a moment. Returns the pegs it touched. */
export function step(b: Ball, dt: number, rnd: () => number = Math.random): number[] {
  const hit: number[] = []; if (b.cup >= 0) return hit; let left = Math.min(dt, 0.1);
  while (left > 0) {
    const h = Math.min(left, 1 / 240); left -= h; b.t += h; b.vy -= 3.1 * h; b.x += b.vx * h; b.y += b.vy * h; const R = BALL + PEG;
    PEGS.forEach((p, i) => { const dx = b.x - p.x; const dy = b.y - p.y; const d = Math.hypot(dx, dy); if (d >= R) return; const nx = d > 1e-4 ? dx / d : 1; const ny = d > 1e-4 ? dy / d : 0; b.x = p.x + nx * R; b.y = p.y + ny * R; const v = b.vx * nx + b.vy * ny; if (v < 0) { b.vx -= 1.5 * v * nx; b.vy -= 1.5 * v * ny; b.vx += (rnd() - 0.5) * 0.32; if (v < -0.12) hit.push(i); } });
    const m = BOARD.w - BALL; if (Math.abs(b.x) > m) { b.x = Math.sign(b.x) * m; b.vx *= -0.6; }
    // Nothing ever gets stuck: after a while it slides through to the cups.
    if (b.t > 9) { b.y = Math.min(b.y, BOARD.cup); }
    if (b.y <= BOARD.cup) { b.cup = cupAt(b.x); break; }
  }
  return hit;
}
