/** The hands-on part: what she does to make each sort of furniture. Nothing can go wrong in it. No three, no React. */
import type { PieceDraft } from './pieces';

/** line: follow a line. rub: rub all over. taps: one tap on each dot. spin: turn round and round. pull: pull four corners out. weave: from side to side. */
export type Move = 'line' | 'rub' | 'taps' | 'spin' | 'pull' | 'weave';
export type Tool = 'saw' | 'sand' | 'cloth' | 'staple' | 'button' | 'leg' | 'knob' | 'polish' | 'glass' | 'stitch' | 'shuttle' | 'nail' | 'fringe' | 'smooth';
export interface Step { move: Move; tool: Tool; say: string; /** Its material: which part of the design. */ of: number; /** Parts that get their real look when this is done. */ show: readonly number[] }
const st = (move: Move, tool: Tool, say: string, of: number, ...show: number[]): Step => ({ move, tool, say, of, show });
export function stepsFor(p: PieceDraft): Step[] {
  const o = p.o; const f = (i: number): string => p.dye[i]?.f ?? 'plain'; const stone = (i: number): boolean => f(i) === 'marble' || f(i) === 'travertine'; const metal = (i: number): boolean => f(i) === 'metal'; const tufted = o.back === 'tuft' || o.trim === 'buttons' || o.head === 'tuft';
  const shape = (i: number, ...show: number[]): Step => (metal(i) || stone(i) ? st('rub', 'sand', stone(i) ? 'Smooth the stone' : 'Brush the metal', i, ...show) : st('line', 'saw', 'Saw along the line', i, ...show));
  const legs = o.leg === 'skirt' || o.leg === 'fringe' ? st('taps', 'stitch', o.leg === 'fringe' ? 'Sew on the fringe' : 'Sew on the skirt', 3, 2, 3) : o.leg === 'plinth' || o.leg === 'swivel' ? st('spin', 'leg', 'Turn the base on tight', 2, 2, 3) : st('spin', 'leg', 'Screw in the legs', 2, 2, 3);
  switch (p.kind) {
    case 'sofa': case 'armchair': return [st('pull', 'cloth', 'Pull the cloth tight', 0, 0), tufted ? st('taps', 'button', 'Pop in the buttons', 1, 1) : st('taps', 'staple', 'Staple it down', 1, 1), legs];
    case 'chair': return [shape(2, 2), o.seat === 'slab' || o.seat === 'woven' ? st('rub', 'polish', 'Polish the seat', 0, 0, 1) : st('pull', 'cloth', 'Pull the cloth tight', 0, 0, 1), st('spin', 'leg', 'Screw in the legs', 2, 3)];
    case 'table': case 'coffee': return [shape(0), st('spin', 'leg', 'Turn the base on tight', 1, 1, 2), st('rub', 'polish', 'Polish the top', 0, 0)];
    case 'bed': return [f(0) === 'wood' || o.frame === 'slab' ? st('line', 'saw', 'Saw along the line', 0, 0, 2) : tufted ? st('taps', 'button', 'Pop in the buttons', 0, 0, 2) : st('pull', 'cloth', 'Pull the cloth tight', 0, 0, 2), st('rub', 'smooth', 'Smooth the covers', 1, 1, 3)];
    case 'cabinet': return [shape(0, 0), st('spin', 'knob', 'Screw on the handles', 2, 1, 2), st('rub', 'polish', 'Polish it up', 3, 3)];
    case 'shelf': return [shape(0, 0), st('taps', 'nail', 'Tap in the pegs', 1, 1, 2), st('rub', 'polish', 'Polish it up', 0, 3)];
    case 'lamp': return [metal(1) ? st('rub', 'polish', 'Polish the base', 1, 1, 2) : st('rub', 'sand', 'Smooth the base', 1, 1, 2), st('taps', 'stitch', 'Sew the shade', 0, 0, 3)];
    case 'stool': return o.seat === 'slab' ? [shape(0, 0, 1), legs] : [st('pull', 'cloth', 'Pull the cloth tight', 0, 0), tufted ? st('taps', 'button', 'Pop in the buttons', 0, 1) : st('taps', 'staple', 'Staple it down', 1, 1), ...(o.form === 'pouf' || o.form === 'drum' ? [] : [legs])];
    case 'rug': return [st('weave', 'shuttle', 'Weave from side to side', 0, 0, 1, 2, 3), o.edge === 'fringe' ? st('taps', 'fringe', 'Knot the fringe', 2) : st('rub', 'smooth', 'Brush it soft', 0)];
    case 'mirror': return [shape(0, 0, 1, 2), st('rub', 'glass', 'Polish the glass', 0)];
  }
}
