import * as THREE from 'three';
import type { Doll, Pose } from './doll';
import { world as light } from './material';
import type { Stage } from './stage';

export interface Shot { pose: Pose; /** Turn in degrees. */ turn?: number; /** Seconds into the pose. */ at?: number; /** Picture size in pixels. */ w: number; h: number; /** Metres of height to show, and the height of the middle. */ tall: number; mid: number; /** Look a little up or down at her, in degrees. */ pitch?: number }
const scene = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(20, 1, 0.1, 40);

/**
 * A real picture of someone, cut out with nothing behind them. It borrows the person for a moment and puts everything back,
 * all before the next frame is drawn, so nothing shows on screen.
 */
export function cutout(stage: Stage, doll: Doll, o: Shot): HTMLCanvasElement {
  const r = stage.renderer; const g = doll.group; const home = g.parent; const keep = { p: g.position.clone(), ry: g.rotation.y, pose: doll.pose, seated: doll.seated, speed: doll.speed, amb: light.uAmbient.value.clone(), shade: light.uShade.value.clone(), night: light.uNight.value, haze: light.uHaze.value.clone(), snow: light.uSnow.value, lamps: light.uLampCol.value.map((v) => v.clone()), size: r.getSize(new THREE.Vector2()), pr: r.getPixelRatio() };
  scene.add(g); g.position.set(0, 0, 0); g.rotation.y = (o.turn ?? 0) * Math.PI / 180; doll.pose = o.pose; doll.seated = false; doll.speed = 0; const eyes = doll as unknown as { since: number; blinkAt: number; shutTo: number }; const t0 = eyes.since; const blink = eyes.blinkAt; eyes.blinkAt = Infinity; eyes.shutTo = 0; doll.update(0, t0); for (let i = 1; i <= 6; i++) doll.update(0.12, t0 + (o.at ?? 0.7) * i / 6);
  light.uAmbient.value.set(1, 1, 1); light.uShade.value.set('#dbccf0'); light.uNight.value = 0; light.uHaze.value.set(0, 1, 0); light.uSnow.value = 0; for (const v of light.uLampCol.value) v.set(0, 0, 0);
  const hid: THREE.Object3D[] = []; g.traverse((m) => { if (m instanceof THREE.Mesh && m.renderOrder === 2 && m.visible && m.parent === g) { m.visible = false; hid.push(m); } });
  const d = o.tall / 2 / Math.tan(10 * Math.PI / 180); const a = (o.pitch ?? 0) * Math.PI / 180; cam.aspect = o.w / o.h; cam.position.set(0, o.mid + Math.sin(a) * d, Math.cos(a) * d); cam.lookAt(0, o.mid, 0); cam.updateProjectionMatrix();
  r.setPixelRatio(1); r.setSize(o.w * 2, o.h * 2, false); r.render(scene, cam);
  const c = document.createElement('canvas'); c.width = o.w; c.height = o.h; const x = c.getContext('2d')!; x.imageSmoothingQuality = 'high'; x.drawImage(r.domElement, 0, 0, o.w, o.h);
  for (const m of hid) m.visible = true; r.setPixelRatio(keep.pr); r.setSize(keep.size.x, keep.size.y, false);
  light.uAmbient.value.copy(keep.amb); light.uShade.value.copy(keep.shade); light.uNight.value = keep.night; light.uHaze.value.copy(keep.haze); light.uSnow.value = keep.snow; light.uLampCol.value.forEach((v, i) => v.copy(keep.lamps[i]!));
  if (home) home.add(g); else g.removeFromParent(); g.position.copy(keep.p); g.rotation.y = keep.ry; doll.pose = keep.pose; doll.seated = keep.seated; doll.speed = keep.speed; for (let i = 0; i < 4; i++) doll.update(0.12, t0); eyes.blinkAt = blink;
  return c;
}
/** The same picture in one flat colour, for "make her look like this" cards. */
export function silhouette(c: HTMLCanvasElement, colour: string): HTMLCanvasElement { const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const x = o.getContext('2d')!; x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = colour; x.fillRect(0, 0, o.width, o.height); return o; }
