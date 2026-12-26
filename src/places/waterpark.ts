import * as THREE from 'three';
import { bridgeAt, depthAt, isSurf, lightsOf, pathOf, POOLS, suits, swimLook, swimOutfit, underGlass, waterAt, waveAt } from '../game/slides';
import { garment, type Outfit } from '../game/outfit';
import { someGuy } from '../game/guys';
import { START, type Look } from '../game/look';
import type { Spot2 } from '../game/types';
import { store } from '../store';
import { toyOut, world as light } from '../view/material';
import type { Person } from '../world/person';
import { shopkit } from '../world/shopkit';
import { comforts } from '../world/slides/bar';
import { makePark } from '../world/slides/park';
import { rides } from '../world/slides/ride';
import { rims } from '../world/slides/rims';
import { lazy } from '../world/slides/river';
import { splashPad } from '../world/slides/splash';
import { fallMaterial, falls, steam, steamMaterial, stillWater, waveWater, wetMaterial } from '../world/slides/water';
import { waves } from '../world/slides/waves';
import type { PlaceCode } from '../world/world';

const files = import.meta.glob<{ name: string; look: Partial<Look> }>('../data/people/*.json', { import: 'default' });
/** Neighbors who love the water. Only their looks are used; the guys wear a tee and shorts. */
const CROWD = ['pippa', 'ines', 'mina', 'nima', 'odette', 'juno', 'zadie', 'marisol'];

const code: PlaceCode = (w, p) => {
  const root = p.built.root; const season = store.get().season; const glass = underGlass(season); const own: THREE.Mesh[] = []; const k = shopkit(w, p, 0.9); const park = makePark(w, p, k);
  const add = (g: THREE.BufferGeometry, m: THREE.Material, order = 0): THREE.Mesh => { const o = new THREE.Mesh(g, m); o.renderOrder = order; root.add(o); own.push(o); return o; }; p.leave(() => { for (const o of own) { o.geometry.dispose(); if (o.material !== toyOut) (o.material as THREE.Material).dispose(); } });

  // The water, its edges, and the curtain in the rocks.
  const wet = wetMaterial(); const still = add(stillWater(), wet, -3); still.frustumCulled = false; const wave = waveWater(); const sea = add(wave.geo, wet, -3); sea.frustumCulled = false; add(rims(), toyOut);
  add(falls([{ x: -12.25, z: -3.35, w: 1.95, y0: 0.02, y1: 1.98, out: 0.22 }, { x: 10, z: -5.5, w: 4.6, y0: 0.05, y1: 1.12, out: 0.3 }]), fallMaterial(), 3);
  // Steam over warm water, behind whoever sits in it: a little in the evening, a lot in winter.
  const puffs: [number, number, number][] = [...Array.from({ length: 9 }, (_, i): [number, number, number] => [POOLS.hot.x - Math.cos(i / 8 * Math.PI) * 1.15, 0.1, POOLS.hot.z - 0.35 - Math.sin(i / 8 * Math.PI) * 0.7]), ...(glass ? Array.from({ length: 26 }, (_, i): [number, number, number] => [-13 + (i * 7.3) % 36, 0.05, -5 + (i * 2.9) % 5.6]) : [])]; add(steam(puffs), steamMaterial(glass ? 0.34 : 0.26), 5).frustumCulled = false;

  // Nobody walks on the river or into the landing pools. The wave pool and the lagoon have steps.
  for (let x = p.def.area[0]; x < p.def.area[2]; x += 0.25) for (let z = p.def.area[1]; z < 1.6; z += 0.25) if (['river', 'hot', 'tube', 'fast', 'boat'].includes(waterAt(x + 0.125, z + 0.125))) p.grid.block(x + 0.125, z + 0.125, 0.02, 0.02, 0, 0.13);
  p.ground((x, z) => { const b = bridgeAt(x, z); if (b !== null) return b; const q = waterAt(x, z); return q === 'land' ? 0 : -depthAt(x, z, q) + (q === 'wave' ? waveAt(z, park.wave) * 0.7 : 0); });

  const ride = rides(park); const river = lazy(park); const pool = waves(park, wave); const pad = splashPad(park); const bar = comforts(park, river);
  for (const id of ['comet', 'coral', 'raft'] as const) p.on(id, () => void ride.start(id));
  for (const id of ['cabin', 'shop', 'towel', 'river', 'bar', 'hot', 'snack']) p.on(id, bar.does.get(id)!);
  p.on('pearl', () => { bar.does.get('pearl')!(); k.fx.secret('waterpark-pearl', [-8.6, 0.7, -9]); });
  p.on('waves', () => void pool.start()); p.on('bucket', () => { void park.suit.wear(); pad.over(); }); p.on('cannon', () => pad.cannon());

  // Under the glass roof no snow falls or lies; outside it does. And the sky stays level when a ride turns the camera around.
  let day = ''; const snow = w.scene.children.find((o) => o instanceof THREE.Points && o.renderOrder === 6) as THREE.Points | undefined; const dome = w.scene.children.find((o) => o.renderOrder === -100) as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> | undefined; const far = new THREE.Vector3();
  if (glass) light.uSnow.value = 0; w.scene.onBeforeRender = (_r, _s, cam) => { if (glass && snow) ((snow.material as THREE.ShaderMaterial).uniforms.at!.value as THREE.Vector3).z = -21; if (dome && park.on === 'ride') { cam.getWorldDirection(far); const l = Math.hypot(far.x, far.z) || 1; dome.material.uniforms.hor!.value = far.set(cam.position.x + far.x / l * 60, 0, cam.position.z + far.z / l * 60).project(cam as THREE.PerspectiveCamera).y; } };
  p.leave(() => { w.scene.onBeforeRender = () => {}; });

  // The tunnel lights shine on what is near it; at night the pools glow too.
  p.each(() => { const n = store.get().time; if (n === day) return; day = n; w.extraLamps.length = 0; if (n !== 'day') { const l = lightsOf('coral'); const [x, y, z] = pathOf('coral').at(l[Math.floor(l.length / 2)]!); w.extraLamps.push({ at: new THREE.Vector3(x, y - 1.6, z + 1), col: '#c79bff', r: 4.5 }); } }); p.leave(() => { w.extraLamps.length = 0; });

  const wide = w.stage.canvas.clientWidth > w.stage.canvas.clientHeight;
  // Guests outside the picture are not drawn: bodies are the most expensive thing here.
  const seen = new THREE.Frustum(); const view = new THREE.Matrix4(); const ball = new THREE.Sphere(new THREE.Vector3(), 1.7); p.each(() => { seen.setFromProjectionMatrix(view.multiplyMatrices(w.cam.projectionMatrix, w.cam.matrixWorldInverse)); for (const q of park.guests) { ball.center.copy(q.doll.group.position); ball.center.y += 0.8; q.doll.group.visible = q === park.mate && (wide || park.on === 'ride') ? park.on === 'ride' : seen.intersectsSphere(ball) && (park.on !== 'ride' || ball.center.distanceTo(w.cam.position) < 9); } });

  // Guests: two on the river, two in the waves, one who keeps sliding, one in the sun, one behind the bar.
  const colors = suits(() => true).filter((s) => isSurf(s.id)); const look = async (id: string): Promise<Partial<Look>> => swimLook({ ...START, ...(await files[`../data/people/${id}.json`]!()).look }); let here = true; p.leave(() => { here = false; });
  const know = [...w.life.meeting.with, ...(store.get().plan?.who ?? [])]; const guests = CROWD.filter((id) => !know.includes(id)); // nobody is here twice
  const guest = async (n: number, at: Spot2, then: (q: Person) => void): Promise<void> => { try { const l = await look(guests[n % guests.length]!); if (!here) return; const o: Outfit = swimOutfit(n === 4 ? { hat: { id: 'sun-hat', col: 0 } } : {}, colors[(n * 3) % colors.length]!); await k.join(l, n === 4 && garment.has('round-shades') ? { ...o, glasses: { id: 'round-shades', col: 0 } } : o, at, 0, (q) => { park.guests.push(q); then(q); }); } catch { /* not on this device */ } };
  // A wide picture shows most of the park at once, so fewer there; and friends who came along take the place of some.
  const crowd: (() => void)[] = [
    () => void guest(2, [12.2, -2.4], (q) => pool.guest(q, 12.4, -2.7)), () => void guest(0, [6, -10], (q) => ride.guest(q)), () => void guest(1, [-5, -7.4], (q) => river.guest(q)),
    () => void guest(4, [16.9, 3.3], (q) => { p.untap('rest2b'); q.sit([16.9, 0.46, 3.5], -5, 'lie'); }), () => void guest(3, [7, -1.2], (q) => pool.guest(q, 6.9, -0.9, 4))];
  for (const f of crowd.slice(0, Math.max(0, (wide ? 3 : 5) - Math.round(know.length * 1.5)))) f();
  const keeper = someGuy('summer'); void k.join(keeper.look, keeper.outfit, [-3.8, -5.75], 0, (q) => { bar.host(q); park.guests.push(q); let idle = 3; p.each((dt) => { if (park.on !== 'bar' && (idle -= dt) < 0) { idle = 5 + Math.random() * 5; q.act(Math.random() < 0.7 ? 'work' : 'dance', 2.6); } }); }).catch(() => null);
  // Company for the raft when she came alone.
  if (!know.length) void guest(5 + Math.floor(Math.random() * 3), [3.1, -7.9], (q) => { q.faceAngle(60); park.mate = q; });
  Object.assign(window as unknown as Record<string, unknown>, import.meta.env.DEV ? { wp: { ride, river, pool, pad, bar, park } } : {});
};
export default code;
