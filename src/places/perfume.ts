import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import { someGuy } from '../game/guys';
import { addNote, BOTTLES, BOWS, keepIn, kept, lessNote, liquid, MAX_NOTES, NEW_SCENT, NOTES, openScent, packScent, PAY, TOPS, type Scent } from '../game/keepsakes';
import type { Part, Vec3 } from '../game/types';
import { store } from '../store';
import { makeScent, neckOf, stir } from '../view/scent';
import { admire, chatter, craft, shop, type Choice } from '../world/atelier';
import type { Person } from '../world/person';
import { spray, trail } from '../world/trail';
import type { PlaceCode } from '../world/world';

const AT = new THREE.Vector3(0.2, 0.895, 0.43); const HOME: [number, number] = [1.62, 0.5];
const leaf = (x: number, y: number, a: number, k = 1): string => `<path transform="translate(${x} ${y}) rotate(${a}) scale(${k})" d="M0 6C-4 2-3-4 0-7c3 3 4 9 0 13z" fill="#4fb879"/>`;
const NOTE_ART = [
  `${leaf(8, 24, 60)}${leaf(24, 24, -60)}<circle cx="16" cy="14" r="10" fill="#ff6f9f"/><path d="M16 14a3 3 0 1 1 3 3 6 6 0 1 1 3.500-7M9 18c3 5 11 5 14 0" fill="none" stroke="#c9356f" stroke-width="1.900" stroke-linecap="round"/>`,
  '<circle cx="16" cy="16" r="12.500" fill="#ffb52e"/><circle cx="16" cy="16" r="10.300" fill="#fff4cf"/><g fill="#ffc93c"><path d="M16 14.500L12.500 7a9.500 9.500 0 0 1 7 0zM16 17.500l3.500 7.500a9.500 9.500 0 0 1-7 0zM17.400 15.300l3.500-7.500a9.500 9.500 0 0 1 4.300 5.500zM14.600 16.700l-3.500 7.500a9.500 9.500 0 0 1-4.300-5.500zM14.600 15.300l-7.800-2a9.500 9.500 0 0 1 4.300-5.500zM17.400 16.700l7.800 2a9.500 9.500 0 0 1-4.300 5.500z"/></g>',
  '<path d="M7 4c3 9 4 16 3 25M11 3c4 9 5 16 5 26" stroke="#8a5a3c" stroke-width="2.600" fill="none" stroke-linecap="round"/><g fill="#ffe9b5"><ellipse cx="22" cy="8" rx="3" ry="5"/><ellipse cx="27" cy="12.500" rx="3" ry="5" transform="rotate(75 27 12.500)"/><ellipse cx="25" cy="18" rx="3" ry="5" transform="rotate(145 25 18)"/><ellipse cx="19" cy="18" rx="3" ry="5" transform="rotate(215 19 18)"/><ellipse cx="17.500" cy="12" rx="3" ry="5" transform="rotate(285 17.500 12)"/></g><circle cx="22" cy="13.500" r="3" fill="#ffb52e"/>',
  '<path d="M8 17a5.500 5.500 0 0 1 .5-11 7.500 7.500 0 0 1 14-.5A5.800 5.800 0 0 1 24 17z" fill="#c9dcf2"/><g fill="#5fb4f2"><path d="M10 19c2 3 2.500 4 2.500 5.200a2.500 2.500 0 0 1-5 0C7.500 23 8 22 10 19zM17 21.500c2 3 2.500 4 2.500 5.200a2.500 2.500 0 0 1-5 0c0-1.200.5-2.200 2.500-5.200zM24 19c2 3 2.500 4 2.500 5.200a2.500 2.500 0 0 1-5 0c0-1.200.5-2.200 2.500-5.200z"/></g>',
  `<path d="M10 30c1-8 1-12 0-18M22 30c-1-8-1-12 0-18M16 30V12" stroke="#4fb879" stroke-width="2" fill="none"/><g fill="#a583f2">${[10, 16, 22].flatMap((x, i) => [3, 7, 11, 15].map((y) => `<ellipse cx="${x - 1.900}" cy="${y + (i === 1 ? -0.500 : 2)}" rx="2.300" ry="2.500"/><ellipse cx="${x + 1.900}" cy="${y + (i === 1 ? -0.500 : 2)}" rx="2.300" ry="2.500"/>`)).join('')}</g>`,
  '<path d="M16 30C15 20 16 14 16 8" stroke="#2f9468" stroke-width="2"/><path d="M16 14C10 14 6 10 7 3c6 0 10 4 9 11zM16 14c6 0 10-4 9-11-6 0-10 4-9 11z" fill="#6fdcb4"/><path d="M16 25c-6 1-11-2-12-8 6-2 11 1 12 8zM16 25c6 1 11-2 12-8-6-2-11 1-12 8z" fill="#4fc79a"/>',
  `<path d="M16 29C7 29 3 22 4 16S11 7 16 10c5-3 11 0 12 6s-3 13-12 13z" fill="#ff9f6e"/><path d="M16 10c-3 5-3 12 0 19" fill="none" stroke="#e8703e" stroke-width="1.800"/><path d="M8 14c1-2 2-3 4-3" stroke="#ffd3b8" stroke-width="2.200" fill="none" stroke-linecap="round"/>${leaf(20, 6, 65, 0.900)}`,
  `<path d="M10 20c1-8 5-13 11-16 0 6 1 10 2 15" fill="none" stroke="#7a4a3a" stroke-width="2"/>${leaf(25, 6, 70, 0.900)}<circle cx="9.500" cy="23" r="6.500" fill="#e8325f"/><circle cx="23" cy="23" r="6.500" fill="#d42452"/><path d="M6.500 21c.5-1.500 1.500-2.300 3-2.500M20 21c.5-1.500 1.500-2.300 3-2.500" stroke="#ffb3c6" stroke-width="1.800" stroke-linecap="round" fill="none"/>`,
];
const V = '#a583f2'; const cap = '<path d="M13 5h6v5h-6z" fill="#f0b84a"/>';
const BOTTLE_ART = [`${cap}<circle cx="16" cy="19" r="10" fill="${V}"/><path d="M10 17a7 7 0 0 1 4-5" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/>`, `${cap}<rect x="6" y="10" width="20" height="19" rx="3" fill="${V}"/><path d="M10 14v7" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`, `<path d="M13 2h6v5h-6z" fill="#f0b84a"/><path d="M12 7h8l3 5-1.500 18h-11L9 12z" fill="${V}"/><path d="M13 13l.6 8" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`, `<path d="M13.500 2h5v5h-5z" fill="#f0b84a"/><path d="M14 7h4c1 7 8 9 8 16 0 5-5 7-10 7S6 28 6 23c0-7 7-9 8-16z" fill="${V}"/><path d="M10.500 22c0-2.500 1.500-4 3-5.500" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/>`];
const TOP_ART = ['<path d="M12 22h8v6h-8z" fill="#f0b84a"/><circle cx="16" cy="14" r="9" fill="#ffb9d2"/><circle cx="12.500" cy="10.500" r="2.500" fill="#fff"/>', '<path d="M6 26h20v3.500H6z" fill="#e0a02c"/><path d="M5 25L3.500 11l6.500 5 6-10 6 10 6.500-5L27 25z" fill="#f0b84a"/><circle cx="16" cy="6" r="2.300" fill="#ff5a92"/><circle cx="4" cy="11" r="2" fill="#ff5a92"/><circle cx="28" cy="11" r="2" fill="#ff5a92"/>', '<path d="M16 2l4 9.200 10 .8-7.600 6.500L24.800 28 16 22.800 7.200 28l2.400-9.500L2 12l10-.8z" fill="#f0b84a"/>', '<g fill="#ff9ec4"><circle cx="16" cy="8" r="5.500"/><circle cx="23.500" cy="13.500" r="5.500"/><circle cx="20.500" cy="22" r="5.500"/><circle cx="11.500" cy="22" r="5.500"/><circle cx="8.500" cy="13.500" r="5.500"/></g><circle cx="16" cy="16" r="4.500" fill="#ffd95e"/>'];
const list = (names: readonly string[], art: string[]): Choice[] => names.map((n, i) => ({ name: n[0]!.toUpperCase() + n.slice(1), svg: art[i] }));

const code: PlaceCode = (w, p) => {
  const { fx, make, drop, later, play, join, root } = shop(w, p); trail(w, p, fx); const own: THREE.Object3D[] = []; const free = (o: THREE.Object3D | null): void => { if (!o) return; o.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }); o.removeFromParent(); }; p.leave(() => { own.forEach(free); free(bottle); stir.value = 0; });
  const cols = (s: Scent): string[] => [...new Set(s.notes.map((n) => NOTES[n]!.c))];

  // ---------- her own shelf ----------
  const mine = (): Scent[] => kept(store.get().done, 'scent', openScent).slice(-3); const SPOT: Vec3[] = [[2.25, 1.53, -2.4], [2.25, 1.03, -2.36], [2.25, 0.53, -2.3]]; const fill = (): void => { own.splice(0).forEach(free); mine().reverse().forEach((s, i) => { const o = makeScent(s); o.position.set(...SPOT[i]!); o.scale.setScalar(1.12); root.add(o); own.push(o); }); }; fill();
  let turnAt = 0; p.on('mine', () => { const l = mine().reverse(); if (!l.length) { sfx.pop(); w.say(w.me, ['s-avscent', '?'], 2); return; } const i = turnAt++ % l.length; const o = own[i]!; fx.jump(o, 0.2); w.me.act('hold', 1.2); later(0.35, () => { spray(w, fx, cols(l[i]!)); w.me.faceAngle(0); w.me.act('cheer', 1.5); admire(w, p, ['s-wow', 's-flower']); }); });

  // ---------- people ----------
  let nose: Person | null = null; const back = (): void => { if (nose && Math.hypot(nose.x - HOME[0], nose.z - HOME[1]) > 0.2) nose.go(p.grid, HOME, () => nose?.faceAngle(0)); };
  void join({ skin: 2, hair: 18, hairCol: 5, fringe: 1, eyeCol: 5, liner: 1, blush: 2 }, { top: { id: 'turtleneck', col: 6 }, bottom: { id: 'pleated-skirt', col: 2 }, shoes: { id: 'ballet-flats', col: 1 }, jewelry: { id: 'layered-chains', col: 0 }, glasses: { id: 'round-glasses', col: 0 } }, HOME, 0, (q) => { nose = q; later(1, () => { if (w.busy) return; q.act('wave', 1.6); w.say(q, ['s-avscent', 'heart']); }); });
  const g = someGuy(store.get().season); void join(g.look, g.outfit, [-1.55, 0.55], 20, (q) => { q.sit([-1.55, 0.46, 0.55], 20); });
  chatter(w, p, 10, () => { const q = p.people[Math.floor(Math.random() * p.people.length)]; if (q) w.say(q, [['s-flower', 'heart'], ['s-avscent', '?'], ['s-wow']][Math.floor(Math.random() * 3)]!); });

  // ---------- blending ----------
  let bottle: THREE.Group | null = null; let s: Scent = NEW_SCENT; let turn = 0; let spin = 0; let closed = false; let pop = 1;
  const show = (): void => { free(bottle); bottle = makeScent(s, closed); bottle.position.copy(AT); root.add(bottle); };
  const near = (): void => { w.focus = { at: new THREE.Vector3(AT.x, closed ? 1.12 : 1.16, AT.z), tall: 0.9, wide: 0.76, pitch: 13, clear: 0.72 }; };
  const counts = (): number[] => NOTES.map((_, i) => s.notes.filter((n) => n === i).length); const swirl = (): void => { stir.value = 1; };
  p.each((dt, t) => { stir.value = Math.max(0, stir.value - dt * 0.55); if (!bottle) return; spin *= Math.exp(-dt * 2.4); turn += spin * dt; bottle.rotation.y = turn + Math.sin(t * 0.6) * 0.35; pop = Math.min(1, pop + dt * 3); const e = 1 + Math.sin(pop * 7) * (1 - pop) * 0.22; bottle.scale.set(1 / e, e, 1 / e); });
  const c = craft(w, {
    look: 'scents', start: () => ({ bottle: s.bottle, top: s.top, bow: s.bow }),
    steps: [
      { name: 'Scents', svg: NOTE_ART[0], groups: [{ k: 'note', kind: 'pics', n: 4, add: true, list: list(NOTES.map((n) => n.name), NOTE_ART) }] },
      { name: 'Bottle', svg: BOTTLE_ART[0], groups: [{ k: 'bottle', kind: 'pics', n: 4, list: list(BOTTLES, BOTTLE_ART) }] },
      { name: 'Top and ribbon', svg: TOP_ART[1], groups: [{ k: 'top', kind: 'pics', n: 4, list: list(TOPS, TOP_ART) }, { k: 'bow', kind: 'dots', list: ['Pink', 'White', 'Gold', 'Blue', 'Purple', 'Green'].map((name, i) => ({ name, c: BOWS[i] })) }] },
    ],
    step: (i) => { const was = closed; closed = i === 2; if (closed !== was) { show(); pop = 0; near(); if (closed) sfx.drop(); } },
    picked: (k, i, set) => {
      if (k === 'note') {
        // A drop falls in; only then does the color change.
        s = addNote(s, i); set({ count: counts(), undo: true }); const y1 = AT.y + neckOf(s) - 0.06; const d = make([{ s: 'ball', d: [0.026, 0.034, 0.026], c: NOTES[i]!.c, n: 10, g: 'glow' }, { s: 'cone', d: [0.019, 0.04], p: [0, 0.045, 0], c: NOTES[i]!.c, n: 8, g: 'glow' }], [AT.x, AT.y + 0.7, AT.z]); sfx.drop(); const now = s;
        play(0.34, (q) => { d.position.y = AT.y + 0.7 + (y1 - AT.y - 0.7) * q * q; }, () => { drop(d); if (!bottle || s !== now) { if (bottle) show(); return; } show(); pop = 0; swirl(); spin += 2.5; sfx.bubbles(); fx.burst([AT.x, y1 + 0.08, AT.z], { n: 14, up: 0.9, out: 0.45, fall: 0.8, size: 0.035, secs: 1, cols: [NOTES[i]!.c, '#ffffff'] }); });
      } else { s = { ...s, [k]: i }; show(); pop = 0; sfx.pop(); swirl(); }
    },
    undo: (set) => { s = lessNote(s); set({ count: counts(), undo: s.notes.length > 0 }); show(); swirl(); },
    open: () => {
      s = { ...s, notes: [] }; closed = false; show(); turn = 0; near(); let moved = 0; if (nose) { nose.pace = 2.6; nose.go(p.grid, [1.55, -0.2], () => nose?.faceAngle(-60)); } w.me.put([0.2, -0.42], 0);
      w.grab = { down: () => { moved = 0; return true; }, drag: (_q, dx) => { moved += Math.abs(dx); turn += dx * 0.014; spin = dx * 0.5; stir.value = Math.min(1, stir.value + Math.abs(dx) * 0.02); }, up: () => {}, tap: () => { if (moved < 12) { swirl(); spin = 6; sfx.bubbles(); } return true; } };
    },
    close: () => { free(bottle); bottle = null; back(); },
    finish: (won) => {
      // Nothing chosen: the lady of the house adds a rose and some rain.
      if (!s.notes.length) s = { ...s, notes: [0, 3] }; closed = true; show(); pop = 0; swirl(); spin = 5; sfx.ding(); store.set({ done: keepIn(store.get().done, 'scent', packScent(s), 3) }); fill(); w.focus = { at: new THREE.Vector3(0.45, 1.16, 0.2), tall: 1.75, wide: 1.5, pitch: 12, ease: 3 };
      later(0.6, () => { spray(w, fx, cols(s), 75); fx.burst([AT.x, 1.35, AT.z], { n: 34, up: 1.5, out: 1.7, fall: 0.9, size: 0.06, secs: 2.2, cols: [...cols(s), liquid(s)[0]] }); w.me.act('cheer', 2); if (nose) { nose.act('cheer', 2.4); w.say(nose, ['s-flower', 's-wow', 'heart'], 2.6); } sfx.applause(); });
      later(2, () => won({ text: 'It smells wonderful!', coins: PAY, stars: store.once('perfume:first') ? 1 : 0, does: [{ id: 'wear', label: 'Put it on' }] }));
    },
    act: () => { later(0.3, () => { w.me.put([0.2, 1.5], 0); spray(w, fx, cols(s), 90); w.me.act('dance', 2.4); admire(w, p, ['s-wow', 's-flower'], 6); }); },
  });
  p.on('blend', () => c.open()); void MAX_NOTES;

  // ---------- small things ----------
  let k = 0; p.on('shelf', () => { const n = k++ % NOTES.length; sfx.pick(); const cc = [NOTES[n]!.c, NOTES[(n + 3) % NOTES.length]!.c, NOTES[(n + 5) % NOTES.length]!.c]; for (let i = 0; i < 5; i++) later(i * 0.09, () => { sfx.sparkle(); fx.burst([-2.1 + i * 0.37, 1.15 + (i % 2) * 0.48, -2.6], { n: 7, up: 0.8, out: 0.4, fall: 0.6, size: 0.06, secs: 1.3, cols: cc }); }); w.say(w.me, [['s-flower'], ['s-lemon'], ['s-cherry'], ['s-cloud']][n % 4]!.concat('heart'), 1.8); });
  const still = p.built.props.get('still')!; let hot = 0; p.on('still', () => { hot = 4; sfx.steam(); fx.jump(still, 0.04); w.say(w.me, ['s-drop'], 1.5); }); let bub = 0; p.each((dt) => { hot = Math.max(0, hot - dt); if ((bub -= dt) > 0) return; bub = hot ? 0.12 : 1.4; fx.burst([-3.55, 1.7, 0.15], { n: 1, up: 0.8, out: 0.25, fall: -0.15, size: hot ? 0.3 : 0.18, secs: 1.6, cols: ['#ffffff', '#f3e8ff'] }); if (hot) fx.burst([-2.87, 0.95, 0.3], { n: 1, up: 0.4, out: 0.1, fall: -0.1, size: 0.09, secs: 0.8, ring: true, cols: ['#ff9ec4', '#8fdcff'] }); });
  const bulb = p.built.props.get('bulb')!; p.on('puff', () => { sfx.steam(); play(0.35, (q) => { const e = Math.sin(q * Math.PI); bulb.scale.set(1 + e * 0.2, 1 - e * 0.45, 1 + e * 0.2); }); fx.burst([2.85, 1.32, 1.1], { n: 46, up: 0.7, out: 1.3, fall: -0.05, size: 0.24, secs: 1.8, cols: ['#ffd3e6', '#fff4f8', '#e2cffa'] }); });
  p.on('rose', () => { sfx.sparkle(); fx.burst([3.9, 1.15, 1.1], { n: 20, up: 0.9, out: 0.5, fall: 0.4, size: 0.06, secs: 1.8, cols: ['#ff4f7f', '#ffd95e', '#ffffff'] }); fx.secret('perfume-rose', [3.9, 1.3, 1.1]); });
  const cat = p.built.props.get('cat')!; p.each((_, t) => { cat.scale.y = 1 + Math.sin(t * 1.6) * 0.025; }); p.on('cat', () => { sfx.purr(); w.say(new THREE.Vector3(2, 0.55, 1.75), ['heart'], 2); fx.burst([2, 0.4, 1.8], { n: 6, up: 0.9, out: 0.3, fall: 0.2, size: 0.08, secs: 1.4, cols: ['#ff8fb8'] }); });
  const PETAL = ['#ff8fb8', '#ffd95e', '#c58bff', '#fff4f8']; let f = 0; p.on('flowers', () => { const cc = PETAL[f++ % 4]!; sfx.pick(); const parts: Part[] = [{ s: 'cyl', d: [0.007, 0.2], p: [0, -0.06, 0], c: '#4fb879', n: 5 }, ...Array.from({ length: 6 }, (_, i): Part => ({ s: 'ball', d: [0.034, 0.012, 0.022], p: [Math.cos(i * 1.047) * 0.036, 0.15, Math.sin(i * 1.047) * 0.036], e: [0, -i * 60, 0], c: cc, n: 7 })), { s: 'ball', d: [0.022, 0.02, 0.022], p: [0, 0.145, 0], c: '#ffb52e', n: 7 }]; fx.hold({ parts }, 14, false); });
  const lamp = p.built.props.get('lamp')!; p.on('lamp', () => { sfx.sparkle(); fx.jump(lamp, 0.12); fx.burst([0.2, 2.9, 0], { n: 34, up: 0.4, out: 1.5, fall: 1.4, secs: 1.9, size: 0.08, cols: ['#ff9ec4', '#ffd95e', '#a5ecd4', '#c9b0ff'] }); });
};
export default code;
