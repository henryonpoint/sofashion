import * as THREE from 'three';
import type { Part } from '../game/types';
import { toy, toyGlass, toyGlow } from '../view/material';
import { buildParts } from '../view/shapes';

type Food = typeof import('../view/food-parts');
let got: Food | null = null; let on: Promise<Food> | null = null;
/** All food and dishes, loaded the first time she is in a kitchen: they are no part of the first download. */
export const loadFood = (): Promise<Food> => (on ??= import('../view/food-parts').then((f) => (got = f), (e: unknown) => { on = null; throw e; }));
/** Nothing to see when it is not on this device and there is no network. */
export const dish = (id: string): Part[] => got?.dish(id) ?? [];
export const whole = (id: string): Part[] => got?.whole(id) ?? [];
/** Food without the painted fade towards the floor, which would make it dark. */
export function plated(parts: Part[]): THREE.Group {
  const o = new THREE.Group(); if (parts.length) for (const [g, geo] of buildParts(parts, [], false)) { const m = new THREE.Mesh(geo, g === 'glass' ? toyGlass : g === 'glow' ? toyGlow : toy); m.userData.g = g; if (g === 'glass') m.renderOrder = 3; o.add(m); } return o;
}
