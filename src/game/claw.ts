/** Rules of the claw machine. It always brings something up. */
export const PLUSH = ['heart', 'star', 'cloud', 'berry', 'moon'] as const;
export type Plush = typeof PLUSH[number];
/** `wear` is something to wear, `item` something for the home, `plush` a soft toy to hug. */
export interface Prize { kind: 'plush' | 'wear' | 'item'; id: string; x: number; z: number; ry: number }
/** Half the size of the floor of the machine. The hole prizes fall into is at the front left. */
export const PIT = { x: 0.66, z: 0.36 }; export const CHUTE = { x: -0.5, z: 0.22 };
/** Small things that fit in a claw machine. */
export const PRIZE_ITEMS = ['lava-lamp', 'neon-bolt', 'neon-heart', 'moon-lantern', 'sun-mirror', 'jelly-lamp', 'gumball', 'sewing-machine', 'guitar'];
export const PRIZE_WEAR = ['round-shades', 'heart-shades', 'cat-shades', 'star-necklace', 'hoop-earrings', 'hair-bow', 'claw-clip', 'barrettes', 'bucket-hat', 'beanie', 'belt-bag', 'tote'];
export const PRIZE_COINS = 8;
const SPOTS: [number, number][] = [[-0.5, -0.24], [-0.17, -0.26], [0.17, -0.24], [0.5, -0.25], [-0.13, 0.03], [0.22, 0.05], [0.55, 0.04], [0.02, 0.29], [0.38, 0.3]];
const mix = <T>(list: readonly T[], rnd: () => number): T[] => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; } return a; };
/** Fill the machine: up to four special things she does not have yet, the rest soft toys. */
export function fill(has: (id: string) => boolean, rnd: () => number = Math.random): Prize[] {
  const wear = mix(PRIZE_WEAR.filter((x) => !has(x)), rnd).slice(0, 2); const item = mix(PRIZE_ITEMS.filter((x) => !has(`item:${x}`)), rnd).slice(0, 2);
  const list: Pick<Prize, 'kind' | 'id'>[] = [...wear.map((id) => ({ kind: 'wear' as const, id })), ...item.map((id) => ({ kind: 'item' as const, id }))];
  const soft = mix([...PLUSH, ...PLUSH], rnd); while (list.length < SPOTS.length) list.push({ kind: 'plush', id: soft[list.length]! });
  const at = mix(SPOTS, rnd); return list.map((q, i) => ({ ...q, x: at[i]![0], z: at[i]![1], ry: (rnd() - 0.5) * 50 }));
}
/** The claw helps: it closes on whatever is nearest. */
export function nearest(list: Prize[], x: number, z: number): Prize | null { let best: Prize | null = null; let d = Infinity; for (const p of list) { const k = Math.hypot(p.x - x, p.z - z); if (k < d) { d = k; best = p; } } return best; }
export const inPit = (x: number, z: number): [number, number] => [Math.max(-PIT.x, Math.min(PIT.x, x)), Math.max(-PIT.z, Math.min(PIT.z, z))];
