import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { someGuy } from '../game/guys';
import { store } from '../store';
import { paintingsFrom } from '../view/paintings';
import { paintAt } from '../world/easel';
import type { Person } from '../world/person';
import { shopkit } from '../world/shopkit';
import type { PlaceCode } from '../world/world';

const AT = { x: 1.1, y: 1.43, z: 0.446 };


paintingsFrom(() => store.get().paintings);

const code: PlaceCode = (w, p) => {
  const k = shopkit(w, p); const { fx } = k; let keeper: Person | null = null; const crowd: Person[] = [];
  // ---------- the canvas on the easel ----------
  const paint = paintAt(w, p, k, AT, { crowd: () => [keeper, ...crowd].filter((q): q is Person => !!q) }); p.on('paint', () => paint());

  // ---------- things that answer ----------
  p.on('salon', () => { const q = crowd[Math.floor(Math.random() * crowd.length)] ?? keeper; sfx.sparkle(); w.say(w.me, ['s-mx-frame', 'heart']); if (q) k.later(1, () => w.say(q, ['s-wow'])); fx.burst([-3.25, 2, -2.8], { n: 16, up: 1, out: 1.4, cols: ['#ffd23f', '#f0523c', '#ff9db8'] }); });
  p.on('gallery', () => { const l = store.get().paintings; const n = l.filter(Boolean).length; l.forEach((q, i) => { if (q) k.later(i * 0.12, () => { fx.jump(p.built.props.get(`gal${i}`), 0.05); tone(440 + i * 90, 660 + i * 90, 0.12, 0.06, 'triangle'); }); }); if (n) { w.say(w.me, ['s-mx-frame', 'star']); w.me.act('cheer', 1.6); } else w.say(w.me, ['s-mx-brush', 'question']); });
  const hues = ['#e23b3b', '#ff7f3f', '#ffcf33', '#7cc04f', '#3f8fe0', '#8a5bd0', '#e86fc0']; let puffs = 0; p.on('pigments', () => { const i = puffs++; sfx.whoosh(); tone(300 + i % 7 * 70, 500 + i % 7 * 70, 0.25, 0.06, 'sine'); for (let n = 0; n < 3; n++) k.later(n * 0.12, () => fx.burst([2.0 + n * 0.45, 1.4 + n * 0.3, -2.6], { n: 14, up: 1.1, out: 0.9, fall: 0.5, secs: 1.6, size: 0.16, cols: [hues[(i + n) % 7]!] })); if (puffs === 5) fx.secret('art-rainbow', [2.45, 1.9, -2.5]); });
  let squash = 0; p.on('tube', () => { squash = 1; sfx.splash(); tone(180, 70, 0.35, 0.1, 'sine'); fx.burst([-4.0, 0.4, -0.6], { n: 26, up: 1.8, out: 1.5, size: 0.11, cols: ['#f0523c', '#ff7a66'] }); w.me.act('laugh', 1.6); }); p.each((dt, t) => { const o = p.built.props.get('tube'); if (!o) return; squash *= Math.exp(-dt * 3); const j = Math.sin(t * 22) * squash * 0.07; o.scale.set(1 + squash * 0.12 - j, 1 - squash * 0.12 + j, 1 + squash * 0.12 - j); });
  const POTS: number[][][] = [[[0.001, 0], [0.1, 0], [0.15, 0.08], [0.14, 0.17], [0.07, 0.26], [0.06, 0.32], [0.085, 0.36]], [[0.001, 0], [0.09, 0], [0.17, 0.05], [0.2, 0.12], [0.19, 0.13]], [[0.001, 0], [0.13, 0], [0.15, 0.1], [0.11, 0.2], [0.14, 0.3], [0.12, 0.38]], [[0.001, 0], [0.12, 0], [0.13, 0.03], [0.12, 0.22], [0.125, 0.24]]]; let pot: THREE.Group; let at = 0; let whirl = 0.4; let rise = 1;
  const mould = (): void => { k.drop(pot); pot = k.make([{ s: 'lathe', d: [26], p: [0, 0, 0], pts: POTS[at % POTS.length]!, c: ['#d98a62', '#c9b6e6', '#8fc9b6', '#f2c14f'][at % 4]! }, { s: 'torus', d: [POTS[at % 4]!.at(-1)![0]! - 0.008, 0.012], p: [0, POTS[at % 4]!.at(-1)![1]!, 0], c: '#fff5e4', n: 24, e: [90, 0, 0] }]); pot.position.set(-3.7, 0.56, 0.85); rise = 0; }; mould(); rise = 1;
  p.on('clay', () => { at++; whirl = 14; mould(); tone(110, 220, 0.9, 0.07, 'triangle'); sfx.brush(); w.me.act('work', 1.4); k.later(1.1, () => { sfx.sparkle(); fx.burst([-3.7, 1.1, 0.85], { n: 10, up: 1, out: 0.6, size: 0.05 }); }); }); p.each((dt) => { whirl += (0.4 - whirl) * (1 - Math.exp(-dt * 1.5)); rise = Math.min(1, rise + dt * 1.1); const e = rise * rise * (3 - 2 * rise); pot.rotation.y += whirl * dt; pot.scale.set(1.5 - e * 0.5, 0.25 + e * 0.75, 1.5 - e * 0.5); });

  // ---------- people ----------
  void k.join({ skin: 6, hair: 7, hairCol: 5, fringe: 0, eyeCol: 3 }, { top: { id: 'stripe-tee', col: 0 }, bottom: { id: 'wide-trousers', col: 3 }, shoes: { id: 'ballet-flats', col: 1 }, glasses: { id: 'round-shades', col: 1 } }, [2.75, -0.75], -20, (q) => { keeper = q; k.later(0.9, () => { q.act('wave', 1.6); w.say(q, ['s-mx-brush', 'heart']); }); });
  const guy = someGuy(store.get().season); void k.join(guy.look, guy.outfit, [-2.6, -1.35], 170, (q) => { crowd.push(q); });
  let chat = 8; p.each((dt) => { if (k.busy() || (chat -= dt) > 0) return; chat = 10 + Math.random() * 8; const q = crowd[0]; if (q) w.say(q, [['s-mx-frame', 'heart'], ['s-mx-brush', 's-wow'], ['s-mx-vase']][Math.floor(Math.random() * 3)]!); });
};
export default code;
