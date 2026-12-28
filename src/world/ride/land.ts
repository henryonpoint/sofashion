import type { Log, Trunk } from '../../game/riding';
import type { Roads } from '../../game/roads';
import type { Spot2 } from '../../game/types';

/** Somewhere to ride to. `r`: how close is there. */
export interface Spot { id: string; name: string; icon: string; at: Spot2; r: number }
/** Open ground to ride on, in numbers. Hooves, plants and the picture all ask the same ones. */
export interface Land {
  /** Half its size, from the middle; or with `box` a long stretch: west, north, east, south. */ readonly edge: number; readonly box?: readonly [number, number, number, number];
  readonly roads: Roads; readonly spots: readonly Spot[]; readonly trunks: Trunk[]; readonly logs: Log[]; /** Where the round button leads, and what it says. */ readonly home: { to: string; label: string };
  /** The ground itself, also below a bridge and the water. */ bed(x: number, z: number): number; /** Where a foot stands. */ y(x: number, z: number): number;
  /** Metres to the water, below 0 in it. */ water(x: number, z: number): number; /** How deep it is, 0 on dry land. */ wet(x: number, z: number): number;
  /** Metres to the nearest path, below 0 on it, at most 14. */ path(x: number, z: number): number; onBridge(x: number, z: number): boolean; /** Below 1 in a riding ring. */ ring(x: number, z: number): number; /** Near a narrow way: friends ride one behind the other. */ narrow(x: number, z: number): boolean;
  /** What a hoof steps on, where it is not the usual. */ under?(x: number, z: number): 'sand' | null;
}
