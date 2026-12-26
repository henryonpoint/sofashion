import * as THREE from 'three';
import { sfx, tone } from '../../audio/sfx';
import { depthAt, timed, untilWave, waterAt, wavesLast, waveAt } from '../../game/slides';
import type { Vec3 } from '../../game/types';
import { store } from '../../store';
import { calm } from '../../view/calm';
import type { Person } from '../person';
import { carry, type Park } from './park';
import type { waveWater } from './water';

/** The wave pool. A horn, then waves that lift everybody; she jumps over or dives through, and no wave is ever a miss. */
export function waves(k: Park, water: ReturnType<typeof waveWater>) {
  const { w, p, hud } = k; const others: { q: Person; x: number; z: number; ring: THREE.Group | null; at: Vec3; hop: number; pal?: boolean }[] = []; let trick: { how: 'jump' | 'dive'; t: number; good: string } | null = null; let deep = 0; let good = 0; let on = false; let calmT = 0; const at: Vec3 = [10, -1, -1.6]; let snap = true;
  const horn = (): void => { if (k.wave >= 0) return; k.wave = 0; good = 0; for (const [f, t] of [[392, 0], [392, 0.45], [523, 0.9]] as const) { tone(f, f * 0.99, 0.38, 0.16, 'sawtooth', t); tone(f / 2, f / 2, 0.38, 0.1, 'triangle', t); } k.fx.jump(p.built.props.get('horn'), 0.12); k.fx.burst([4.2, 1.7, 1.2], { n: 14, cols: ['#ffc75f', '#fff3e2'], up: 1.6 }); for (const o of others) w.say(o.q, ['wp-wave'], 1.6); };
  const stop = (): void => { if (!on) return; on = false; w.me.stand(); w.me.put([at[0], 1.5], 0); trick = null; for (const o of others.filter((q) => q.pal)) others.splice(others.indexOf(o), 1); k.end('waves'); };
  const act = (how: 'jump' | 'dive') => (): void => { if (trick && trick.t < 0.7) return; const g = timed(untilWave(at[2], k.wave)); trick = { how, t: 0, good: k.wave < 0 ? 'splash' : g }; sfx.splash(); k.splash(at[0], at[2], how === 'jump' ? 0.8 : 1.1, waveAt(at[2], k.wave)); if (k.wave >= 0 && g !== 'splash') { if (g === 'just right') { good++; sfx.sparkle(); k.fx.burst([at[0], 1.1, at[2]], { n: 18, up: 2.4, cols: ['#ffd95e', '#fff3c4', '#ff9ec0'] }); } hud.say(g === 'just right' ? 'Just right!' : 'Nice!'); } else hud.say(''); };
  const keys = (): void => hud.keys([...(k.wave < 0 ? [{ label: 'Horn', pic: 'wp-horn', main: true, f: () => { horn(); keys(); } }] : []), { label: 'Jump', pic: 'wp-jump', main: k.wave >= 0, f: act('jump') }, { label: 'Dive', pic: 'wp-dive', f: act('dive') }, { label: 'Get out', pic: 'wp-out', f: stop }]);
  const key = (e: KeyboardEvent): void => { if (!on || e.repeat) return; if (/^(Space|ArrowUp|KeyW)$/.test(e.code)) { act('jump')(); e.preventDefault(); } if (/^(ArrowDown|KeyS)$/.test(e.code)) { act('dive')(); e.preventDefault(); } }; addEventListener('keydown', key); p.leave(() => { removeEventListener('keydown', key); on = false; });
  const start = async (): Promise<void> => {
    if (on) return; await k.suit.wear(); if (on || w.place !== p) return; on = true; snap = true; trick = null; at[0] = 9.4; at[2] = -1.5; at[1] = -0.92; k.begin('waves', stop, { tap: () => act('jump')() }); w.me.doll.seated = false; carry(w.me, at, 180, 'idle'); k.splash(at[0], at[2], 1); k.pals().slice(0, 2).forEach((n, i) => { k.take(n); others.push({ q: n.p, x: at[0] + (i ? -1.15 : 1.15), z: at[2] - 0.15, ring: null, at: [at[0], -1, at[2]], hop: 0, pal: true }); }); sfx.splash(); horn(); keys(); hud.say('Here they come');
  };
  p.each((dt, t) => {
    if (k.wave >= 0) { k.wave += dt * (calm() ? 0.8 : 1); if (k.wave > wavesLast) { k.wave = -1; if (on) { keys(); hud.say(good > 2 ? `${good} just right!` : 'Calm again'); calmT = 2.6; w.me.act('cheer', 1); if (store.once('waves:first')) { store.earn(10, 1); w.say(w.me, ['star', 'coin'], 2.4); sfx.star(); } } } } water.move(k.wave); if (calmT > 0 && (calmT -= dt) <= 0) hud.say('');
    others.forEach((o, i) => { const h = waveAt(o.z, k.wave); const s = untilWave(o.z, k.wave); if (!o.ring && k.wave >= 0 && Math.abs(s - 0.12) < 0.06 && o.hop <= 0) { o.hop = 0.8; if (on || Math.hypot(w.me.x - o.x, w.me.z - o.z) < 6) sfx.splash(); k.splash(o.x, o.z, 0.5, h); } o.hop -= dt; const up = Math.max(0, Math.sin(Math.max(0, o.hop) / 0.8 * Math.PI)); o.at[0] = o.x + Math.sin(t * 0.3 + i * 2) * 0.15; o.at[2] = o.z; o.at[1] = o.ring ? 0.13 + h + Math.sin(t * 1.7 + i) * 0.015 : -depthAt(o.x, o.z, 'wave') + h * 0.72 + up * 0.3; if (o.ring) { o.ring.position.set(o.at[0], o.at[1] - 0.08, o.at[2]); const tilt = (waveAt(o.z + 0.3, k.wave) - waveAt(o.z - 0.3, k.wave)) * 1.1; o.ring.rotation.set(-tilt, 0.3 + Math.sin(t * 0.2) * 0.3, 0); if (!o.q.sitting) carry(o.q, o.at, 0); o.q.ry = o.ring.rotation.y; o.q.doll.group.rotation.x = -tilt; if (h > 0.25 && o.q.doll.pose === 'float') o.q.doll.pose = 'cheer'; else if (h < 0.05) o.q.doll.pose = 'float'; } else carry(o.q, o.at, o.pal ? 170 : i * 50 - 40, o.hop > 0 ? 'cheer' : 'idle'); });
    if (on) {
      const h = waveAt(at[2], k.wave); const f = w.me.doll; let y = -0.92 + h * 0.8 + Math.sin(t * 1.8) * 0.012; let pose: 'idle' | 'cheer' | 'swim' = h > 0.3 ? 'cheer' : 'idle';
      if (trick) { trick.t += dt; const u = trick.t / 1.05; if (trick.how === 'jump') { y += Math.sin(Math.min(1, u) * Math.PI) * (trick.good === 'just right' ? 0.95 : 0.6); pose = 'cheer'; } else { y = -0.02 + h * 0.5 - Math.sin(Math.min(1, u) * Math.PI) * 0.75 + (u < 0.18 ? 0.35 * Math.sin(u / 0.18 * Math.PI) : 0); pose = 'swim'; } if (u >= 1) { k.splash(at[0], at[2], trick.how === 'jump' ? 1.1 : 0.6, h); sfx.splash(); if (trick.how === 'dive') sfx.bubbles(); trick = null; } }
      at[1] = y; if (f.pose !== pose) carry(w.me, at, 180, pose); w.me.ry = pose === 'swim' ? Math.PI : Math.PI * (0.82 + 0.06 * Math.sin(t * 0.5)); f.group.position.y = y; f.group.rotation.y = w.me.ry;
      w.focus = { at: new THREE.Vector3(at[0], 0.7, at[2] - 0.3), tall: 4.6, wide: 4.0, yaw: 0, pitch: 17, ease: snap ? 5 : 3 }; snap = false; if (k.wave < 0 && calmT <= 0) keys();
    }
    // Walking about: her feet find the floor, and swimming begins where it gets deep.
    const q = w.me; if (!k.on && !q.sitting) { const wet = waterAt(q.x, q.z); const d = wet === 'land' || wet === 'splash' ? 0 : depthAt(q.x, q.z, wet); if (d > 0.12 && !k.suit.on) void k.suit.wear(); q.gait = d > 0.78 ? 'swim' : 'walk'; q.pace = d > 0.78 ? 1.5 : d > 0.2 ? 1.7 : 2.65; const swims = q.doll.pose === 'swim'; const h = wet === 'wave' ? waveAt(q.z, k.wave) : 0; const want = d ? (swims ? -0.02 : -d) + h * 0.8 : NaN; if (d) { deep = Number.isNaN(deep) ? want : deep + (want - deep) * (1 - Math.exp(-dt * 7)); q.doll.group.position.y = deep; if (q.walking && Math.random() < dt * 5) k.fx.burst([q.x, 0.05 + h, q.z], { n: 5, cols: ['#ffffff', '#cdf6fa'], up: 1.2, out: 0.7, size: 0.06, secs: 0.6 }); } else deep = NaN; }
  });
  return { start, stop, horn, guest: (q: Person, x: number, z: number, ring = -1): void => { others.push({ q, x, z, ring: ring < 0 ? null : k.ringOf(ring), at: [x, -1, z], hop: 0 }); }, on: (): boolean => on };
}
