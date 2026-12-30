import type * as THREE from 'three';
import { buildProp } from '../../view/build';

/** The desk, seen from its middle on the stage: 2.4 wide, 0.7 deep, 1.0 high. She stands 0.4 behind it and looks toward +z. A stand-in until the DJ side is ready. */
export function buildBooth(): THREE.Group {
  const disc = (x: number) => [{ s: 'cyl' as const, d: [0.26, 0.03], p: [x, 1, 0] as [number, number, number], c: '#1c1530', n: 28 }, { s: 'cyl' as const, d: [0.09, 0.034], p: [x, 1, 0] as [number, number, number], c: '#ff7fc0', n: 20 }];
  return buildProp({ parts: [{ s: 'box', d: [2.4, 0.94, 0.62], p: [0, 0, 0], c: '#2a2150', r: 0.06 }, { s: 'box', d: [2.4, 0.06, 0.7], p: [0, 0.94, 0], c: '#4a3b86', r: 0.02 }, ...disc(-0.72), ...disc(0.72), { s: 'box', d: [0.52, 0.05, 0.46], p: [0, 1, 0], c: '#191330', r: 0.015 }] });
}
