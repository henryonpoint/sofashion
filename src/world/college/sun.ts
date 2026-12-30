import * as THREE from 'three';

const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
const SHAPES = ['none', 'round', 'arch', 'wide'] as const; export type Shape = (typeof SHAPES)[number];
/** The outline of a window on its wall, around its own middle. */
export const outline = (s: Shape): [number, number][] => { if (s === 'round') return Array.from({ length: 20 }, (_, i): [number, number] => [Math.cos(i / 10 * Math.PI) * 0.085, Math.sin(i / 10 * Math.PI) * 0.085]); if (s === 'arch') return [[-0.065, -0.11], [0.065, -0.11], ...Array.from({ length: 11 }, (_, i): [number, number] => [Math.cos(i / 10 * Math.PI) * 0.065, 0.045 + Math.sin(i / 10 * Math.PI) * 0.065])]; return [[-0.12, -0.06], [0.12, -0.06], [0.12, 0.06], [-0.12, 0.06]]; };
/** The model house in numbers, all its light comes from here. `from`: where the light comes from at this time of day, always slanting in from behind the house, so that every bed of the cat can be reached. The first bed needs only the window that is there, the second one the star beside it, the third either (tests/college.test.ts). */
export const SUN = { w: 0.92, d: 0.6, mid: 0.27, beds: [[-0.18, 0.04], [0.24, 0.03], [0.02, 0.18]] as [number, number][], back: [-0.27, 0.22] as const, shape: outline, from: (day: number): THREE.Vector3 => { const a = Math.PI * clamp(day, 0.06, 0.94); return new THREE.Vector3(-Math.cos(a) * 1.05, 0.3 + Math.sin(a) * 0.4, -1).normalize(); } };
