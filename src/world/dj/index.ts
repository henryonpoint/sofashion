import * as THREE from 'three';
import { audio } from '../../audio/engine';
import { music, sample } from '../../audio/music';
import type { Drum } from '../../audio/notes';
import type { Floor, Pulse, Sound } from '../../game/club';
import { store } from '../../store';
import { setPlayed } from '../setplayed';
import type { Place, World } from '../world';

const BEAT = 60 / 124;
/** The house music of the club. It plays by itself; she can take over with `playSet`. */
export function startSound(_w: World, p: Place): Sound & { drop(): void } {
  const drops = new Set<() => void>(); let gain: GainNode | null = null; let c: AudioContext | null = null; let t0 = performance.now() / 1000; let step = 0; let over = false; music.on(false);
  const beat = (): number => ((c ? c.currentTime : performance.now() / 1000) - t0) / BEAT;
  const tick = (): void => {
    if (!c) { const a = audio(); if (!a) return; const b = beat(); c = a.c; gain = c.createGain(); gain.gain.value = 0.3; gain.connect(a.music); t0 = c.currentTime - b * BEAT; step = Math.ceil(b * 4) + 1; }
    if (!store.get().music || document.hidden) { step = Math.ceil(beat() * 4) + 1; return; }
    for (; step / 4 < beat() + 0.35 / BEAT; step++) { const s = step % 16; const hits: Drum[] = []; if (s % 4 === 0) hits.push('kick'); if (s === 4 || s === 12) hits.push('clap'); if (s % 4 === 2) hits.push('open'); for (const h of hits) { const b = sample(c, h); if (b) { const q = c.createBufferSource(); q.buffer = b; q.connect(gain!); q.start(Math.max(c.currentTime, t0 + step / 4 * BEAT)); } } }
  };
  const timer = window.setInterval(tick, 100); const stop = (): void => { if (over) return; over = true; clearInterval(timer); gain?.disconnect(); music.on(store.get().music); }; p.leave(stop);
  return { pulse: (): Pulse => { const b = beat(); return { beat: b, bar: Math.floor(b / 4), energy: 0.6, build: 0, cols: ['#ff7ac0', '#7a6bff', '#5ad6ff'] }; }, onDrop: (f) => { drops.add(f); return () => { drops.delete(f); }; }, stop, drop: () => { for (const f of drops) f(); } };
}
/** She steps up as the DJ. `done` is called when she leaves the desk, however she does. */
export function playSet(w: World, p: Place, floor: Floor, sound: Sound, done: () => void): void {
  let on = true; const box = document.createElement('div'); box.style.cssText = 'grid-area:1/1;align-self:end;justify-self:center;z-index:5;display:flex;gap:12px;padding:20px'; const end = (won: boolean): void => { if (!on) return; on = false; box.remove(); w.focus = null; w.grab = null; w.hidePins(false); w.me.stand(); w.me.put([0, -2.3], 180); if (won) setPlayed(); done(); };
  const b = (t: string, f: () => void): void => { const q = document.createElement('button'); q.textContent = t; q.style.cssText = 'min-width:90px;height:60px;border-radius:20px;background:#fff;font:800 16px var(--font)'; q.onclick = f; box.append(q); };
  b('Drop', () => { (sound as Sound & { drop?: () => void }).drop?.(); floor.jump(4); floor.confetti(); floor.hands(4); }); b('Finish', () => end(true)); w.pins.root.parentElement!.append(box);
  w.me.sit([0, 1.1 + 0.25, -2.01], 0, 'dance'); w.me.doll.seated = false; w.focus = { at: new THREE.Vector3(0, 2.1, -1), tall: 4.6, yaw: 168, pitch: 14, ease: 2.6, clear: 14 }; w.hidePins(true); w.grab = { down: () => true, drag: () => {}, up: () => {}, tap: () => true }; p.leave(() => end(false));
}
