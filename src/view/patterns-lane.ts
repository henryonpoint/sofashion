import { fill, line, N, rnd, type Pattern } from './pen';

/** Ground for Garden Lane. */
const more: Record<string, Pattern> = {
  // Big pale paving stones in three rows, each stone a slightly different shade.
  flags: { size: 1.93, draw: (x, a, b) => {
    fill(x, a); const h = N / 3; const cuts = [[0, 0.42, 0.74], [0.2, 0.55], [0.08, 0.36, 0.8]];
    cuts.forEach((c, j) => { c.forEach((u, i) => { const to = c[i + 1] ?? c[0]! + 1; x.fillStyle = b; x.globalAlpha = [0.05, 0.28, 0.14, 0.34, 0.1, 0.22, 0.02, 0.18][(j * 3 + i) % 8]!; for (const o of [-N, 0]) x.fillRect(u * N + o, j * h, (to - u) * N, h); x.globalAlpha = 0.9; x.strokeStyle = b; x.lineWidth = 3; for (const o of [-N, 0]) line(x, [u * N + o, j * h, u * N + o, j * h + h]); }); line(x, [0, j * h, N, j * h]); });
    x.fillStyle = b; for (let i = 0; i < 40; i++) { x.globalAlpha = 0.35; x.beginPath(); x.arc(rnd(i) * N, rnd(i + 70) * N, 0.8 + (i % 3) * 0.5, 0, 7); x.fill(); } x.globalAlpha = 1;
  } },
};
export default more;
