import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import { TILE } from '../game/fabric';
import { BACKS, LIGHTS, STANCES, type Mood } from '../game/shoot';
import { store } from '../store';
import { cutout, silhouette } from '../view/cutout';
import { paint, toyMaterial } from '../view/material';
import { hire } from '../world/crew';
import { Fx } from '../world/fx';
import { party } from '../world/jobs';
import { liftDoors } from '../world/lift';
import type { PlaceCode } from '../world/world';


const code: PlaceCode = async (w, p) => {
  const fx = new Fx(w, p); p.on('lift', liftDoors(w, p)); const later = (ms: number, f: () => void): void => { setTimeout(() => { if (w.place === p) f(); }, ms); };

  // The dress on the form wears the newest fabric.
  const c = document.createElement('canvas'); c.width = c.height = TILE; const x = c.getContext('2d')!; x.fillStyle = '#ffd3e4'; x.fillRect(0, 0, TILE, TILE); x.fillStyle = '#ffffff'; for (const [a, b] of [[48, 48], [144, 144]] as const) { x.beginPath(); x.arc(a, b, 20, 0, 7); x.fill(); }
  const map = new THREE.CanvasTexture(c); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.colorSpace = THREE.NoColorSpace; map.anisotropy = 4; const skirtMat = toyMaterial({ map, rep: [6, 2.3], soft: true, double: true }); const bodyMat = toyMaterial({ map, rep: [3, 1.3], soft: true });
  // A full skirt with folds, a bodice and two puffed sleeves.
  const lathe = (pts: [number, number][], n: number): THREE.LatheGeometry => new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), n); const skirt = lathe([[0.62, 0.34], [0.6, 0.42], [0.5, 0.62], [0.35, 0.84], [0.2, 1.0], [0.15, 1.06]], 72); const pos = skirt.attributes.position!;
  for (let i = 0; i < pos.count; i++) { const a = Math.atan2(pos.getX(i), pos.getZ(i)); const k = 1 + Math.cos(a * 9) * 0.075 * Math.max(0, (1.0 - pos.getY(i)) / 0.66); pos.setX(i, pos.getX(i) * k); pos.setZ(i, pos.getZ(i) * k); } skirt.computeVertexNormals();
  const body = lathe([[0.15, 1.04], [0.155, 1.1], [0.2, 1.28], [0.205, 1.36], [0.17, 1.47], [0.09, 1.54], [0.05, 1.6]], 32); const sleeve = new THREE.SphereGeometry(0.1, 18, 12); const belt = new THREE.TorusGeometry(0.157, 0.025, 8, 28).rotateX(Math.PI / 2).translate(0, 1.05, 0); const beltMat = toyMaterial();
  const dress = new THREE.Group(); for (const g of [skirt, body, sleeve]) paint(g, '#ffffff'); paint(belt, '#ff5a92'); dress.add(new THREE.Mesh(skirt, skirtMat), new THREE.Mesh(body, bodyMat), new THREE.Mesh(belt, beltMat)); for (const s of [-1, 1]) { const m = new THREE.Mesh(sleeve, bodyMat); m.position.set(s * 0.21, 1.42, 0); m.scale.set(1, 0.9, 1); dress.add(m); }
  p.built.props.get('form')!.add(dress); p.leave(() => { for (const g of [skirt, body, sleeve, belt, map, skirtMat, bodyMat, beltMat]) g.dispose(); });
  const show = (tile: CanvasImageSource): void => { x.drawImage(tile, 0, 0, TILE, TILE); map.needsUpdate = true; }; const newest = (): void => { const s = store.get().fabrics.at(-1); if (s) { const im = new Image(); im.onload = () => { if (w.place === p) show(im); }; im.src = s; } }; newest();
  let whirl = 0; p.each((dt, t) => { whirl *= Math.exp(-dt * 1.3); dress.rotation.y += dt * whirl; dress.rotation.z = Math.sin(t * 1.2) * 0.012; if (whirl > 3) dress.scale.setScalar(1 + Math.min(0.06, whirl * 0.006)); else dress.scale.setScalar(1); });

  const [tailor, model] = await Promise.all([hire(w, p, 'tailor', [-4.15, -1.1], 35), hire(w, p, 'model', [1.65, -1.3], 0)]); if (w.place !== p) return;
  let sewing = true; p.each(() => { if (tailor && sewing && tailor.doll.pose === 'idle' && !tailor.walking) tailor.doll.pose = 'work'; });
  p.on('fabric', () => {
    w.focus = { at: new THREE.Vector3(-3.05, 0.98, -1.35), tall: 2.1, wide: 1.5, pitch: 6 }; w.me.put([-4.3, 0.6], 60);
    let ok = false; w.sheet('fabric', { show, done: () => { ok = true; whirl = 16; sewing = false; fx.burst([-3, 1.2, -0.9], { n: 40, up: 2.8, fall: 3 }); tailor?.act('cheer', 2.4); if (tailor) w.say(tailor, ['k-fabric', 'heart']); w.me.act('cheer', 2.2); later(2600, () => { sewing = true; w.focus = null; party(w); }); } });
    wait(() => { if (!ok) { w.focus = null; newest(); } });
  });
  /** Runs once the open panel has closed. */
  function wait(f: () => void): void { let on = false; const look = (): void => { if (w.place !== p) return; if (w.busy) on = true; if (on && !w.busy) f(); else setTimeout(look, 90); }; look(); }

  // The photo set follows the three choices at once.
  const lamps = ['lamp0', 'lamp1'].map((n) => p.built.props.get(n)!); const glow = lamps.map((l) => { const m = l.children.find((q) => q.userData.g === 'glow') as THREE.Mesh; return m; }); const backs = BACKS.map((_, i) => p.built.props.get(`back${i}`)!); const beams = [0, 1].map((i) => ({ at: new THREE.Vector3(1.65 + (i ? 1.0 : -1.0), 1.5, -0.4), col: LIGHTS[0].c as string, r: 2.7 })); w.extraLamps.push(...beams); p.leave(() => { w.extraLamps.length = 0; });
  const set = (m: Mood): void => { backs.forEach((b, i) => { b.visible = i === m.back; }); const col = LIGHTS[m.light]!.c; beams.forEach((b) => { b.col = col; }); for (const g of glow) if (g) paint(g.geometry, col); if (model) { model.doll.pose = STANCES[m.pose]!; } }; const rest: Mood = { light: 0, back: 0, pose: 0 }; set(rest); if (model) model.doll.pose = 'idle';
  let idle = true; let pose = 0; let clock = 0; p.each((dt) => { if (!idle || !model || (clock -= dt) > 0) return; clock = 2.6; pose = (pose + 1) % 4; model.doll.pose = (['idle', 'hold', 'wave', 'idle'] as const)[pose]!; model.faceAngle([0, -25, 15, 25][pose]!); });
  let shapes: string[] = [];
  const snap = (m: Mood): string => {
    const o = document.createElement('canvas'); o.width = 180; o.height = 230; const q = o.getContext('2d')!; const col = LIGHTS[m.light]!.c; q.fillStyle = BACKS[m.back]!; q.fillRect(0, 0, 180, 230); const g = q.createRadialGradient(90, 80, 8, 90, 95, 150); g.addColorStop(0, '#ffffffcc'); g.addColorStop(1, '#ffffff00'); q.fillStyle = g; q.fillRect(0, 0, 180, 230); q.fillStyle = '#3b235022'; q.beginPath(); q.ellipse(90, 208, 44, 9, 0, 0, 7); q.fill();
    if (model) q.drawImage(cutout(w.stage, model.doll, { pose: STANCES[m.pose]!, at: 0.75 + Math.random() * 0.4, turn: Math.random() * 20 - 10, w: 180, h: 230, tall: 1.95, mid: 0.86 }), 0, 0); if (m.light) { q.globalCompositeOperation = 'soft-light'; q.fillStyle = col; q.globalAlpha = 0.8; q.fillRect(0, 0, 180, 230); } fx.burst([1.65, 1.5, -0.6], { n: 12, up: 1.5, cols: ['#ffffff', col] }); return o.toDataURL('image/webp', 0.86);
  };
  p.on('shoot', () => {
    if (!model) return; idle = false; model.put([1.65, -1.3], 0); w.me.faceAngle(180); w.me.put([2.95, 0.9], 200); if (!shapes.length) shapes = STANCES.map((s) => silhouette(cutout(w.stage, model.doll, { pose: s, at: 0.8, w: 120, h: 160, tall: 1.95, mid: 0.86 }), '#4a2d5f').toDataURL());
    w.focus = { at: new THREE.Vector3(1.65, 1.05, -1.2), tall: 2.5, wide: 1.9, pitch: 5 };
    let ok = false; w.sheet('shoot', { set, snap, shapes, done: (n: number) => { ok = true; model.act('cheer', 2.4); w.say(model, n >= 7 ? ['heart', 'heart', 'heart'] : ['k-camera', 'heart']); fx.burst([1.65, 1.7, -0.8], { n: 40, up: 2.8, fall: 3 }); w.me.act('cheer', 2); later(2600, () => { w.focus = null; idle = true; party(w); }); } }); wait(() => { if (!ok) { w.focus = null; idle = true; } });
  });

  // Somebody is always asleep in the heap of samples.
  void hire(w, p, 'napper', [4.35, -0.5]).then((q) => {
    if (!q) return; const lie = (): void => { q.sit([4.4, 0.34, -0.72], 80, 'lie'); }; lie(); let z = 2; p.each((dt) => { if (q.doll.pose === 'lie' && !w.busy && (z -= dt) < 0) { z = 6; w.say(new THREE.Vector3(4.2, 1.0, -0.7), ['moon', 'Zzz'], 2.2); } });
    p.on('closet', () => { sfx.pop(); q.stand(); q.put([4.75, 0.05], -30); q.act('cheer', 1.3); w.say(q, ['laugh'], 1.4); fx.burst([4.35, 0.6, -0.7], { n: 26, up: 2.6, cols: ['#ff9dc0', '#7fd6c8', '#ffd95e', '#cdb1ff'] }); fx.jump(p.built.props.get('heap')); w.busy = true;
      later(1100, () => { w.busy = false; let ok = false; w.sheet('closet', { done: () => { ok = true; q.act('dance', 2.2); w.say(q, ['k-hanger', 'k-sparkle', 'heart']); w.me.act('cheer', 2); fx.burst([4.2, 1.6, -1.2], { n: 40, up: 2.4, fall: 3 }); fx.secret('work-napper', [4.35, 1.2, -0.6]); later(2600, () => { party(w); lie(); }); } }); wait(() => { if (!ok) lie(); }); }); });
  });
  p.on('closet', () => sfx.pop());
};
export default code;
