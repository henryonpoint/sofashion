import type { Season, Spot2 } from '../../../game/types';
import type { Outfit } from '../../../game/outfit';
import { kit } from '../../../game/guys';
import { Crew, g as she, m as he, one, type Fellow } from '../../campus/crew';
import type { Kit } from '../../campus/kit';
import { bayFolk } from '../folk';
import { night } from '../../rides/kit';

/** Where the dance corner is; the same number is printed by tools/as_neon.py. */
export const STAGE = 15; const FRONT = -2.6;
export const CREW = ['d1', 'd2', 'd3'] as const;
const line = (o: Outfit): string[] => Object.values(o).flatMap((v) => (v ? [`${v.id}:${v.col}`] : []));
/** Where people like to stop. */
const SPOTS: Spot2[] = [[-13.7, 0.2], [-17.4, 0.3], [-5.3, 0.4], [-9.4, 1.2], [9.6, 0.9], [18.2, 1.0], [23.4, 0.6], [6.6, 0.6], [-21, 0.9], [1.4, 1.9], [-2.4, 1.4], [12.0, 1.5]];
const dancers = (cold: boolean): Fellow[] => [
  one('d1', 'own', [STAGE - 0.5, FRONT + 0.95], 0, she('pony', 1, 2, { eye: 2, fringe: 3 }), cold ? ['turtleneck:0', 'bomber-jacket:4', 'parachute-pants:0', 'platform-sneakers:1'] : ['baby-tee:0', 'bomber-jacket:4', 'parachute-pants:0', 'platform-sneakers:1']),
  one('d2', 'own', [STAGE - 1.55, FRONT + 1.2], 0, he('curtains', 2, 1, { eye: 2 }), cold ? ['baggy-hoodie:2', 'cargo-trousers:2', 'high-tops:0'] : ['boxy-tee:1', 'cargo-trousers:2', 'high-tops:0', 'chunky-chain:0']),
  one('d3', 'own', [STAGE + 1.5, FRONT + 1.2], 0, she('bob', 9, 2, { eye: 1, fringe: 1 }), cold ? ['mock-neck-shell:0', 'leather-jacket:0', 'pleated-skirt:1', 'lug-chelsea:0'] : ['layered-tee:0', 'pleated-skirt:1', 'platform-sneakers:0', 'bucket-hat:0']),
];
/** People of today who live here: some stroll and look at windows, a crew dances, somebody sells tea. */
export class Life {
  readonly crew: Crew; private walk: Fellow[] = []; private rest: number[] = [];
  constructor(k: Kit, season: Season) {
    const spot = night() ? 'night' : 'street'; const cold = season === 'winter'; const at: Spot2[] = [[-1.75, -1.5], [1.35, -2.7], [-0.85, -3.7], [2.35, -0.6], [-2.35, 0.7]]; const turn = [35, -25, 15, -40, 30];
    this.walk = at.map((a, i) => { const f = bayFolk(season, { spot: i === 2 ? 'street' : spot, guy: i % 2 === 1, old: i === 3 }); return one(`s${i}`, 'own', a, turn[i]!, f.look, line(f.outfit)); });
    this.crew = new Crew(k.w, k.p, season, [...dancers(cold), one('tea', 'own', [-7.02, FRONT + 0.85], 25, he('crop', 13, 1, { eye: 2 }), cold ? ['turtleneck:0', 'chef-apron:1', 'straight-jeans:0', 'canvas-lows:0'] : ['oxford-shirt:0', 'chef-apron:1', 'straight-jeans:0', 'canvas-lows:0']), ...this.walk]); this.crew.lean = true; this.crew.spare.add('s3').add('s4'); void kit;
    this.rest = this.walk.map((_, i) => 5 + i * 3 + Math.random() * 4);
    k.p.each((dt) => this.walk.forEach((f, i) => { const { q } = f; if (!q || f.busy || q.walking) return; if ((this.rest[i]! -= dt) > 0) return; this.rest[i] = 4 + Math.random() * 9; const [x, z] = SPOTS[Math.floor(Math.random() * SPOTS.length)]!; if (Math.abs(x - q.x) > 14) return; q.pace = 1.25 + i * 0.09; q.go(k.p.grid, [x + (i - 2) * 0.3, z + (i % 3) * 0.25], () => { q.faceAngle(Math.random() < 0.5 ? 25 : -30); if (Math.random() < 0.4) q.act(Math.random() < 0.5 ? 'phone' : 'laugh', 3); }); }));
  }
}
