import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { fillFrame } from '../src/view/frame';

describe('rooms on an upright phone', () => {
  for (const [name, h, d, top, bottom] of [['a tall room', 3.8, 5, 0.07, 0.2], ['a low room', 2.9, 4, 0.1, 0.24]] as const) it(`${name} fills the space between the buttons`, () => {
    const f = fillFrame({ h, d }, top, bottom, 26); const cam = new THREE.PerspectiveCamera(26, 390 / 844, 0.5, 120); const far = f.tall / 2 / Math.tan(13 * Math.PI / 180); const p = f.pitch * Math.PI / 180;
    cam.position.set(0, f.y + Math.sin(p) * far, Math.cos(p) * far); cam.lookAt(0, f.y, 0); cam.updateMatrixWorld();
    expect(new THREE.Vector3(0, 0, d / 2).project(cam).y).toBeCloseTo(-1 + 2 * bottom, 2); expect(new THREE.Vector3(0, h, -d / 2).project(cam).y).toBeCloseTo(1 - 2 * top, 2);
  });
});
