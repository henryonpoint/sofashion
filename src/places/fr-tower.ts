import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import type { Part, TimeOfDay } from '../game/types';
import { store } from '../store';
import { frenchFolk } from '../world/france/folk';
import { ITEMS } from '../view/build';
import { sendHome } from '../world/deliver';
import { CITY, city } from '../world/france/city';
import { lever, makeTower } from '../world/france/tower';
import { Play } from '../world/play';
import { Hud, snap } from '../world/rides/kit';
import '../world/france/hud.css';
import type { PlaceCode } from '../world/world';

const LAMP = 'fr-tower-lamp'; const RIBBON = ['#f0627f', '#7fb4e0', '#ffd35e', '#8b7ad0', '#5fae8a', '#ff9d6e']; const TIES = 10;
const LIGHTS: [string, string, [number, number, number, number]][] = [['fe-gold', 'Gold', [1, 0.8, 0.4, 0]], ['fe-rose', 'Rose', [1.15, 0.42, 0.68, 1]], ['fe-blue', 'Blue', [0.4, 0.75, 1.35, 1]], ['fe-mint', 'Mint', [0.45, 1.15, 0.75, 1]]];
/** A painting of the city, as wide as `w` metres. */
const flat = 'uniform sampler2D map; varying vec2 v; void main(){ gl_FragColor=vec4(texture2D(map,v).rgb,1.); }'; const up = 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';

const code: PlaceCode = (w, p) => {
  const g = new Play(w, p); const tall = (): boolean => w.stage.canvas.clientHeight > w.stage.canvas.clientWidth;
  const painting = (wide: number, size: number): { mesh: THREE.Mesh; show(t: TimeOfDay): void } => {
    const c = document.createElement('canvas'); c.width = size; c.height = Math.round(size * CITY.h / CITY.w); const x = c.getContext('2d')!; const map = g.keep(new THREE.CanvasTexture(c)); map.colorSpace = THREE.NoColorSpace; map.anisotropy = 4; const m = g.keep(new THREE.ShaderMaterial({ vertexShader: up, fragmentShader: flat, uniforms: { map: { value: map } } })); const h = wide * CITY.h / CITY.w; const geo = new THREE.PlaneGeometry(wide, h * 1.7).translate(0, h * 0.35, 0); const uv = geo.attributes.uv!; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * 1.7); const mesh = g.add(new THREE.Mesh(geo, m)); // the top of the sky goes on upwards
    mesh.renderOrder = -9; let was = '';
    p.leave(() => { c.width = c.height = 0; }); return { mesh, show: (t) => { if (t === was) return; was = t; x.setTransform(size / CITY.w, 0, 0, size / CITY.w, 0, 0); city(x, t); map.needsUpdate = true; } };
  };
  const view = painting(37, 3000); view.mesh.position.set(0.4, -0.35, -11); p.each(() => view.show(store.get().time)); view.show(store.get().time);

  // The switch for the lights. She pulls it, and sees the tower from outside; it goes on glittering for everybody down there.
  const hud = new Hud(w.pins.root.parentElement!); p.leave(() => hud.gone()); const far = new THREE.Vector3(120, 0, 0); let out = false; const arm = p.built.props.get('lever')!; let tip = lever.on ? 0.6 : -0.6; let ask = tip;
  const tower = makeTower(14.8, { lit: true }); tower.group.position.copy(far); p.built.root.add(tower.group); p.leave(() => tower.dispose()); tower.group.visible = false; let back: ReturnType<typeof painting> | null = null; const lawn = g.make([{ s: 'cyl', d: [30, 0.1], p: [0, -0.1, 0], c: '#3b5f6a', n: 40 }, { s: 'cyl', d: [6.4, 0.12], p: [0, -0.1, 0], c: '#8b7fae', n: 40 }]); lawn.position.copy(far); lawn.visible = false;
  const shine = (): void => { tower.glitter(6); sfx.sparkle(); for (const [i, f] of [523, 659, 784, 1047, 1319].entries()) tone(f, f, 0.5, 0.045, 'sine', i * 0.11); };
  const indoors = (): void => { if (!out) return; sfx.pop(); void w.blink(() => { if (!out) return; out = false; hud.hide(); tower.group.visible = lawn.visible = false; if (back) back.mesh.visible = false; g.end(); w.busy = false; w.me.act('cheer', 1.8); if (store.once('fr-lights')) { store.earn(10, 1); sfx.star(); w.say(w.me, ['star', 'coin'], 2.4); } else w.say(w.me, ['f-eiffel', 'heart'], 2); }); };
  p.on('lights', () => {
    if (w.busy) return; w.busy = true; lever.on = true; ask = 0.6; w.me.act('work', 1); sfx.pop(); tone(90, 60, 0.25, 0.12, 'triangle', 0.15);
    g.later(0.7, () => void w.blink(() => {
      out = true; if (!back) { back = painting(66, 2048); back.mesh.position.set(far.x + 3, 1.7, -16); } back.show('night'); back.mesh.visible = tower.group.visible = lawn.visible = true; g.begin({ at: new THREE.Vector3(far.x, tall() ? 6.4 : 6.6, 0), tall: tall() ? 19.5 : 17.5, wide: 7.5, pitch: 3, ease: 1e6 });
      hud.show(LIGHTS.map(([pic, label, c]) => ({ pic, label, lit: () => lever.tint.value.x === c[0] && lever.tint.value.y === c[1], tap: () => { lever.tint.value.set(...c); shine(); } })), { pic: 'fe-off', label: 'Done', tap: indoors }); g.later(0.5, shine);
    }));
  });
  p.leave(() => { if (out) { w.busy = false; w.focus = null; } });
  let again = 0; p.each((dt) => { tip += (ask - tip) * Math.min(1, dt * 7); arm.rotation.x = tip; if (!out) return; w.busy = true; hud.tick(); tower.step(dt); if ((again += dt) > 7) { again = 0; tower.glitter(4); } });

  // Paper planes: no two fly the same way.
  const paper: Part[] = [{ s: 'flat', shape: 'tri', d: [0.3, 0.42, 0.012], p: [0, 0, 0], e: [-90, 0, 0], c: '#ffffff', n: 1 }, { s: 'flat', shape: 'tri', d: [0.1, 0.4, 0.012], p: [0, -0.04, 0], e: [-90, 0, 90], c: '#d5e4f0', n: 1 }]; const TINT = ['#ffffff', '#ffd9e4', '#d9ecff', '#fff1c4']; let air: { o: THREE.Group; t: number; k: number; s: number } | null = null; let thrown = 0; const at = new THREE.Vector3(); const to = new THREE.Vector3();
  const way = (t: number, k: number, s: number, v: THREE.Vector3): THREE.Vector3 => { const q = t / 5.6; const loop = Math.min(1, Math.max(0, (q - 0.24 - k * 0.12) / 0.26)) * Math.PI * 2; const r = 0.75 + k * 0.45; return v.set(0.6 + s * (Math.sin(q * 2.4) * (2.1 + k) * 0.8 + Math.sin(loop) * r * 0.5), 1.35 + q * 1.5 * (0.6 + k) - q ** 3 * 2.4 + (1 - Math.cos(loop)) * r * 0.6, -2.2 - q * 7.6); };
  p.on('plane', () => { if (air) { g.drop(air.o); air = null; } w.me.act('wave', 0.9); sfx.whoosh(); g.later(0.45, () => { const k = [0.2, 0.9, 0.55, 0.05][thrown % 4]!; const o = g.make(paper.map((q, i) => (i ? q : { ...q, c: TINT[thrown % 4]! }))); air = { o, t: 0, k, s: thrown % 2 ? 1 : -1 }; thrown++; if (thrown === 3 && store.once('fr-planes')) g.later(5, () => { store.earn(5, 1); sfx.star(); w.say(w.me, ['star', 'coin'], 2.2); }); else g.later(2.6, () => { sfx.giggle(); w.say(w.me, ['fe-plane', 'heart'], 1.8); if (!w.me.walking && !w.busy) w.me.act('cheer', 1.4); }); }); });
  p.each((dt) => { if (!air) return; air.t += dt; if (air.t > 5.6) { g.drop(air.o); air = null; return; } way(air.t, air.k, air.s, at); way(air.t + 0.06, air.k, air.s, to); air.o.position.copy(at); air.o.lookAt(at.clone().multiplyScalar(2).sub(to)); air.o.rotateZ(Math.sin(air.t * 5) * 0.18); air.o.scale.setScalar(1.15 - air.t * 0.09); });

  // Ribbons on the railing. The ones she has tied stay.
  const ties: THREE.Group[] = []; const tie = (i: number, pop: boolean): void => { const c = RIBBON[i % RIBBON.length]!; const o = g.make([{ s: 'ball', d: [0.035, 0.03, 0.03], p: [0, 0, 0], c, n: 7 }, { s: 'flat', shape: 'heart', d: [0.13, 0.12, 0.02], p: [-0.06, 0.01, 0], e: [0, 0, 90], c, n: 3 }, { s: 'flat', shape: 'heart', d: [0.13, 0.12, 0.02], p: [0.06, 0.01, 0], e: [0, 0, -90], c, n: 3 }, { s: 'tube', d: [0.02], pts: [[0, 0, 0], [-0.05, -0.13, 0.02], [-0.03, -0.3, 0.01]], c, n: 5 }, { s: 'tube', d: [0.02], pts: [[0, 0, 0], [0.05, -0.12, 0.02], [0.07, -0.26, 0.01]], c, n: 5 }]); o.position.set(1.98 + (i % 5) * 0.27 + (i > 4 ? 0.13 : 0), i > 4 ? 0.62 : 1.0, -2.44); ties.push(o); if (pop) { g.fx.jump(o, 0.25); g.fx.burst([o.position.x, o.position.y, -2.3], { n: 12, cols: [c, '#ffffff'], up: 1.2, out: 0.7, size: 0.05, secs: 0.8 }); } };
  for (let i = 0; i < TIES; i++) if (store.did(`fr-tie:${i}`)) tie(i, false); if (!ties.length) { tie(0, false); store.once('fr-tie:0'); } let gust = 0;
  p.on('ribbon', () => { w.me.act('work', 0.9); g.later(0.8, () => { gust = 1; if (ties.length < TIES) { store.once(`fr-tie:${ties.length}`); tie(ties.length, true); sfx.sparkle(); w.say(w.me, ['fe-ribbon', 'heart'], 1.8); if (ties.length === TIES && store.once('fr-ties')) { store.earn(5, 1); sfx.star(); } } else { sfx.whoosh(); w.say(w.me, ['heart'], 1.6); } }); });
  p.each((dt, t) => { gust = Math.max(0, gust - dt * 0.35); ties.forEach((o, i) => { o.rotation.z = Math.sin(t * (2.1 + gust * 6) + i) * (0.1 + gust * 0.3); o.rotation.x = Math.sin(t * 1.6 + i * 2) * 0.12; }); });

  // A picture with the city behind her, and a little tower to take home.
  p.on('photo', () => { if (w.busy) return; w.busy = true; w.me.faceAngle(0); w.me.act('model', 3); g.begin({ at: new THREE.Vector3(-0.7, 1.5, 0.75), tall: tall() ? 4.6 : 3.4, wide: 2.2, pitch: 5, ease: 5 }); g.later(1.3, () => { w.me.doll.pose = 'cheer'; }); g.later(1.9, () => { const url = snap(w, { at: [-0.55, 1.45, 0.75], tall: 3.5, pitch: 6 }); sfx.camera(); g.end(); w.busy = false; w.me.act('laugh', 1.2); g.later(0.4, () => w.sheet('fr-river', { urls: [url] })); }); });
  const show = g.make({ use: LAMP, col: 0 }); show.position.set(3.58, 0.83, -1.42); show.scale.setScalar(0.92); let shopping = false; const price = ITEMS[LAMP]!.price!;
  const leaveShop = (): void => { if (!shopping) return; shopping = false; hud.hide(); g.end(); w.busy = false; };
  p.on('shop', () => { if (w.busy) return; shopping = true; w.busy = true; sfx.pop(); g.begin({ at: new THREE.Vector3(3.2, tall() ? 0.9 : 1.05, -1.5), tall: tall() ? 3.3 : 2.5, wide: 1.5, pitch: 7, ease: 5 }); let sent = false;
    hud.show([{ pic: 'coin', label: `${price} coins`, big: true, gone: () => sent, tap: () => { if (sent) return; const free = store.has(`item:${LAMP}`, price); if (!store.buy(`item:${LAMP}`, price)) { sfx.nope(); w.say(w.me, ['coin', '?'], 1.8); return; } sent = true; void sendHome(LAMP).then((ok) => { if (!ok) w.say(w.me, ['home', '?'], 2); }); if (free) sfx.ding(); else sfx.coin(); g.fx.jump(show, 0.2); g.fx.burst([3.58, 1.3, -1.2], { n: 24, up: 2, out: 1 }); g.later(1.1, () => { leaveShop(); w.me.act('cheer', 1.6); w.say(w.me, ['f-eiffel', 'home', 'heart'], 2.6); }); } }], { pic: 'fe-off', label: 'Not now', tap: () => { sfx.pop(); leaveShop(); } }); });
  p.leave(() => { if (shopping) w.busy = false; }); p.each((_, t) => { show.rotation.y = shopping ? t * 0.9 : -0.3; if (shopping) hud.tick(); });

  // The woman of the stand, and somebody who cannot stop looking.
  const s = store.get().season; g.join({ skin: 3, hair: 4, tex: 1, hairCol: 5, eyeCol: 1, lipCol: 2 }, { top: { id: 'stripe-tee', col: 1 }, bottom: { id: 'wide-trousers', col: 0 }, shoes: { id: 'ballet-flats', col: 0 } }, [3.35, -2.05], 0, (q) => { let n = 2; p.each((dt) => { if ((n -= dt) < 0) { n = 5 + Math.random() * 6; q.act(Math.random() < 0.5 ? 'wave' : 'work', 2); } }); });
  const man = frenchFolk(s); g.join(man.look, man.outfit, [-1.15, -1.95], 160, (q) => { let n = 3; p.each((dt) => { if (!q.walking && !q.sitting && (n -= dt) < 0) { n = 5 + Math.random() * 5; if (Math.random() < 0.5) q.act('phone', 2.6); else q.act('wave', 1.6); } }); });
};
export default code;
