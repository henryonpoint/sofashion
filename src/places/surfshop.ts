import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import { someGuy } from '../game/guys';
import { addMark, edge, keepIn, kept, NEW_BOARD, openBoard, packBoard, PAINTS, PATS, PAY, SHAPES, STICKERS, type Board } from '../game/keepsakes';
import type { TimeOfDay, Vec3 } from '../game/types';
import { store } from '../store';
import { makeBoard, outline, sticker, type BoardView } from '../view/board';
import { viewMaterial } from '../view/openings';
import { paintVista } from '../view/vista';
import { admire, chatter, craft, shop, type Choice } from '../world/atelier';
import type { Person } from '../world/person';
import type { PlaceCode } from '../world/world';

const AT: Vec3 = [-0.4, 0.2, 0.52]; const BESIDE: [number, number] = [-1.35, 0.62]; const SPOTS = [[0.5, 0.62], [0.34, 0.36], [0.66, 0.46], [0.42, 0.78], [0.62, 0.24], [0.5, 0.5], [0.36, 0.54], [0.6, 0.7]] as const;
const cap = (s: string): string => s[0]!.toUpperCase() + s.slice(1);
const PAT_ART = ['', '<path d="M12 2h3v28h-3zM18 2h3v28h-3z" fill="#ff6f91"/>', '<path d="M2 14h28v5H2z" fill="#ffc0cd"/><path d="M2 19h28v5H2z" fill="#ff98ae"/><path d="M2 24h28v6H2z" fill="#ff6f91"/><path d="M8 14a8 8 0 0 1 16 0z" fill="#ffb35c"/>', '<path d="M2 15c5-5 9 5 14 0s9 5 14 0v15H2z" fill="#ffb3c4"/><path d="M2 22c5-5 9 5 14 0s9 5 14 0v8H2z" fill="#ff6f91"/>', '<path d="M16 16c2-3 6 0 4 4s-10 3-11-3S14 6 21 9s7 12 1 17" fill="none" stroke="#ff6f91" stroke-width="3.500" stroke-linecap="round"/>', '<g fill="#ff6f91"><circle cx="9" cy="9" r="3"/><circle cx="20" cy="9" r="3"/><circle cx="14" cy="16" r="3"/><circle cx="25" cy="16" r="3"/><circle cx="9" cy="23" r="3"/><circle cx="20" cy="23" r="3"/></g>'];
const PAT_NAME = ['Plain', 'Stripes', 'Sunset', 'Waves', 'Swirls', 'Dots']; const COLORS = ['Cream', 'Pink', 'Orange', 'Yellow', 'Mint', 'Blue', 'Purple', 'Night']; const dots: Choice[] = PAINTS.map((c, i) => ({ name: COLORS[i]!, c }));

const code: PlaceCode = (w, p) => {
  const { fx, join, later, play, root } = shop(w, p); const cold = ['autumn', 'winter'].includes(store.get().season);

  // ---------- the sea in the window ----------
  const cv = document.createElement('canvas'); const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.NoColorSpace; const mat = viewMaterial(map); const geo = new THREE.PlaneGeometry(3.24, 1.96); geo.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(16).fill(255), 4, true)); const pane = new THREE.Mesh(geo, mat); pane.position.set(-0.9, 1.84, -2.965); root.add(pane);
  let was: TimeOfDay | null = null; p.each(() => { const t = store.get().time; if (t === was) return; const first = !was; was = t; paintVista(cv, 'sea', t, 846, 512, 0.55); if (!first) map.dispose(); map.needsUpdate = true; }); p.leave(() => { geo.dispose(); mat.dispose(); map.dispose(); });

  // ---------- her boards on the wall, and the one on the stand ----------
  const hung: BoardView[] = []; const mine = (): Board[] => kept(store.get().done, 'board', openBoard).slice(-3); const fill = (): void => { hung.splice(0).forEach((q) => q.free()); mine().reverse().forEach((b, i) => { const v = makeBoard(b); v.o.position.set(1.75 + [0, -0.55, 0.55][i]!, 0.39, -2.78); v.o.scale.setScalar(0.86); root.add(v.o); hung.push(v); }); }; fill();
  let b: Board = { ...NEW_BOARD, marks: [] }; const board = makeBoard(b); board.o.position.set(...AT); root.add(board.o); p.leave(() => { hung.forEach((q) => q.free()); board.free(); });
  p.on('mine', () => { if (!hung.length) { sfx.pop(); w.say(w.me, ['s-avboard', '?'], 2); return; } sfx.sparkle(); hung.forEach((q, i) => later(i * 0.15, () => fx.jump(q.o, 0.1))); w.me.faceAngle(0); w.me.act('cheer', 1.8); fx.burst([1.75, 1.6, -2.4], { n: 26 }); admire(w, p, ['s-wow', 't-surf'], 5); });

  // ---------- people ----------
  let pal: Person | null = null; const g = someGuy(store.get().season);
  void join({ ...g.look, hairCol: 5 }, cold ? g.outfit : { top: { id: 'tie-dye-tee', col: 0 }, bottom: { id: 'denim-shorts', col: 0 }, shoes: { id: 'flip-flops', col: 1 } }, [3.9, 0.45], -10, (q) => { pal = q; later(1, () => { if (w.busy) return; q.act('wave', 1.6); w.say(q, ['t-surf', 'heart']); }); });
  void join({ skin: 9, hair: 12, hairCol: 1, fringe: 1, eyeCol: 1, liner: 1, blush: 1 }, cold ? { top: { id: 'star-hoodie', col: 1 }, bottom: { id: 'cycling-shorts', col: 0 }, shoes: { id: 'flip-flops', col: 0 } } : { dress: { id: 'swimsuit', col: 0 }, coat: { id: 'beach-shirt', col: 0 }, shoes: { id: 'flip-flops', col: 2 }, glasses: { id: 'wrap-shades', col: 1 } }, [-1.75, -2.3], 15, (q) => { q.sit([-1.75, 0.52, -2.3], 15); });
  chatter(w, p, 10, () => { const q = p.people[Math.floor(Math.random() * p.people.length)]; if (q) w.say(q, [['t-surf', 'heart'], ['t-shell'], cold ? ['t-cocoa', 'heart'] : ['summer', 'heart'], ['s-wow']][Math.floor(Math.random() * 4)]!); });

  // ---------- making a board ----------
  let turn = 0; let spin = 0; let kind = 1; let ink = 3; let drew = 0; let spot = 0; let step = 0; const steps: Board[] = [];
  const set1 = (): { undo: boolean } => ({ undo: steps.length > 0 }); const stamp = (x: number, y: number): void => { const m = { k: kind, c: ink, x, y }; b = addMark(b, m); board.add(b, m); };
  const wide = (y: number): number => edge(b.shape, y); const inside = (x: number, y: number): boolean => Math.abs(x - 0.5) < wide(y);
  p.each((dt) => { spin *= Math.exp(-dt * 2.2); turn += spin * dt; if (Math.abs(spin) < 0.4) turn += (Math.round(turn / 6.283) * 6.283 - turn) * (1 - Math.exp(-dt * 4)); board.o.rotation.y = turn; });
  const near = (): void => { w.focus = { at: new THREE.Vector3(AT[0], 0.16 + SHAPES[b.shape]!.l / 2, AT[2]), tall: SHAPES[b.shape]!.l + 0.42, wide: 0.95, pitch: 5, ease: 5 }; };
  const spray = (x: number, y: number): void => { const { l, w: ww } = SHAPES[b.shape]!; fx.burst([AT[0] + (x - 0.5) * ww, AT[1] + y * l, AT[2] + 0.12], { n: kind ? 7 : 2, up: 0.5, out: 0.4, fall: 0.8, size: 0.04, secs: 0.7, cols: [PAINTS[ink]!, '#ffffff'] }); };
  let hit: { x: number; y: number } | null = null;
  const c = craft(w, {
    look: 'waves', start: () => ({ shape: b.shape, base: b.base, pat: b.pat, col: b.col, kind, ink }),
    steps: [
      { name: 'Shape', svg: outline(1), groups: [{ k: 'shape', kind: 'pics', n: 4, list: SHAPES.map((s, i) => ({ name: s.name, svg: outline(i) })) }] },
      { name: 'Color', svg: '<path d="M5 12h22l-2 17H7z" fill="#fff8ee" stroke="#d9c4b4" stroke-width="1.500"/><ellipse cx="16" cy="12" rx="11" ry="4" fill="#ff6f91"/><path d="M8 14v8a2 2 0 0 0 4 0v-4a2 2 0 0 1 4 0v2" stroke="#ff6f91" stroke-width="3.500" fill="none" stroke-linecap="round"/><path d="M6 10C8 0 24 0 26 10" stroke="#a89bb8" stroke-width="2" fill="none"/>', groups: [{ k: 'base', kind: 'dots', list: dots }] },
      { name: 'Pattern', svg: PAT_ART[3]!, groups: [{ k: 'pat', kind: 'pics', n: 6, list: PATS.map((_, i) => ({ name: PAT_NAME[i]!, svg: `<rect x="2" y="2" width="28" height="28" rx="6" fill="#fff8ee" stroke="#ead9c8" stroke-width="1.500"/>${PAT_ART[i]}` })) }, { k: 'col', kind: 'dots', list: dots.map((d) => ({ ...d, name: `${d.name} pattern` })) }] },
      { name: 'Stickers', svg: sticker(1, '#ff6f91'), groups: [{ k: 'kind', kind: 'pics', n: 4, list: STICKERS.map((s, i) => ({ name: s === 'spray' ? 'Spray paint' : cap(s), svg: sticker(i, '#ff6f91') })) }, { k: 'ink', kind: 'dots', list: dots }] },
    ],
    step: (i) => { step = i; },
    picked: (k, i, set) => {
      if (k === 'shape') { b = { ...b, shape: i }; board.show(b); near(); spin = 7; sfx.shuffle(); const l = SHAPES[i]!.l; for (let n = 0; n < 5; n++) fx.burst([AT[0] + (n % 2 ? 0.22 : -0.22), 0.4 + n * l * 0.19, AT[2] + 0.1], { n: 9, up: 0.9, out: 0.8, fall: 1.4, size: 0.07, secs: 1.1, cols: ['#ffffff', '#fff3dc'] }); }
      else if (k === 'base' || k === 'pat' || k === 'col') { b = { ...b, [k]: i }; if (k === 'col' && !b.pat) b.pat = 1; board.show(b); sfx.pop(); fx.burst([AT[0], 1.1, AT[2] + 0.15], { n: 14, up: 1, out: 1, fall: 1.2, size: 0.05, secs: 0.9, cols: [PAINTS[k === 'base' ? i : b.col]!] }); fx.jump(board.o, 0.05); }
      else if (k === 'ink') { ink = i; sfx.pick(); }
      else { kind = i; const [x, y] = SPOTS[spot++ % SPOTS.length]!; steps.push(b); if (i) stamp(x, y); else for (let q = 0; q < 9; q++) stamp(0.5 + Math.sin(q * 0.8 + spot) * wide(y) * 0.7, y - 0.12 + q * 0.03); spray(x, y); if (i) sfx.pop(); else sfx.steam(); set(set1()); }
    },
    undo: (set) => { const q = steps.pop(); if (q) { b = { ...b, marks: q.marks }; board.show(b); } set(set1()); },
    open: () => {
      b = { ...b, marks: [] }; steps.length = 0; step = 0; turn = 0; spin = 0; board.show(b); near(); w.me.put(BESIDE, 80); w.me.act('hold', 2);
      const at = (q: { x: number; y: number }): { x: number; y: number } | null => { const h = w.aim(q as never).intersectObject(board.o)[0]; return h?.uv && Math.cos(turn) > 0 && inside(h.uv.x, h.uv.y) ? { x: h.uv.x, y: h.uv.y } : null; };
      const ctl = (): void => { c.mark(set1()); };
      w.grab = {
        down: (q) => { drew = 0; hit = step === 3 && c.state().phase === 'make' ? at(q) : null; if (hit) { steps.push(b); stamp(hit.x, hit.y); spray(hit.x, hit.y); drew = 1; if (kind) sfx.pop(); else sfx.steam(); ctl(); } return true; },
        drag: (q, dx) => {
          if (!hit) { spin = dx * 0.45; return; } const n = at(q); if (!n) return; const { l, w: ww } = SHAPES[b.shape]!; const d = Math.hypot((n.x - hit.x) * ww, (n.y - hit.y) * l); const gap = kind ? 0.15 : 0.022; if (d < gap) return;
          const m = Math.min(12, Math.floor(d / gap)); const from = hit; for (let i = 1; i <= m; i++) stamp(from.x + (n.x - from.x) * i / m, from.y + (n.y - from.y) * i / m); hit = n; spray(n.x, n.y); if (kind) sfx.pop(); else if (drew++ % 12 === 0) sfx.steam();
        },
        up: () => { hit = null; }, tap: () => { if (!drew) { spin = 8; sfx.pop(); } return true; },
      };
    },
    close: () => { turn = 0; spin = 0; },
    finish: (won) => {
      hit = null; spin = 15; sfx.sparkle(); store.set({ done: keepIn(store.get().done, 'board', packBoard(b), 3) }); fill(); const l = SHAPES[b.shape]!.l; w.focus = { at: new THREE.Vector3(-0.75, 1.2, 0.5), tall: 2.7, wide: 1.9, pitch: 7, ease: 3 }; w.me.put([-1.3, 0.85], 20); fx.burst([AT[0], l, AT[2]], { n: 50, up: 2.4, out: 1.7, secs: 1.8, cols: [PAINTS[b.base]!, PAINTS[b.col]!, '#8fe0ff', '#ffffff'] });
      later(0.6, () => { sfx.applause(); w.me.act('cheer', 2.4); if (pal) { pal.act('cheer', 2.4); w.say(pal, ['s-wow', 't-surf'], 2.6); } }); later(2.1, () => won({ text: 'It’s ready for the beach!', coins: PAY, stars: store.once('surfshop:first') ? 1 : 0, does: [{ id: 'beach', label: cold ? 'To the beach' : 'Go surfing' }] }));
    },
    act: () => { later(0.25, () => { void w.go('beach.surf'); }); },
  });
  p.on('shape', () => c.open());

  // ---------- small things ----------
  p.on('swim', () => w.sheet('shop', { slot: 'dress' })); p.on('warm', () => w.sheet('shop', { slot: 'top' })); p.on('hats', () => w.sheet('shop', { slot: 'hat' })); p.on('shades', () => w.sheet('shop', { slot: 'glasses' }));
  p.on('nook', () => { sfx.pop(); w.me.sit([-0.35, 0.52, -2.3], 0); if (cold) fx.hold({ parts: [{ s: 'cyl', d: [0.045, 0.09, 0.05], c: '#ff7a6b', n: 12 }, { s: 'ball', d: [0.036, 0.02, 0.036], p: [0, 0.08, 0], c: '#fffdf8', n: 8 }] }, 9); w.say(w.me, [cold ? 't-cocoa' : 'summer', 'heart'], 2); });
  const rack = [0, 1, 2, 3].map((i) => p.built.props.get(`rack${i}`)!); p.on('rack', () => { rack.forEach((o, i) => later(i * 0.12, () => { sfx.drop(); play(0.8, (k) => { o.rotation.z = Math.sin(k * 14) * 0.1 * (1 - k); }, () => { o.rotation.z = 0; }); })); w.say(w.me, ['t-surf', 's-wow'], 1.8); });
  const neon = p.built.props.get('neon')!; let lit = true; p.on('neon', () => { lit = !lit; neon.visible = lit; if (lit) sfx.sparkle(); else sfx.pop(); fx.burst([-3.5, 2.7, -2.7], { n: 12, up: 0.8, cols: ['#8ffff2', '#ff8fb0'] }); });
  const cans = p.built.props.get('cans')!; p.on('cans', () => { fx.jump(cans, 0.12); sfx.bubbles(); fx.burst([0.55, 0.9, 0.2], { n: 34, up: 2.6, out: 0.9, size: 0.08, cols: ['#1fb5ad', '#ffc94d', '#ff6f91', '#8b6cf0'] }); });
  p.on('coco', () => { fx.hold({ parts: [{ s: 'ball', d: [0.06, 0.055, 0.06], c: '#9a6a48', n: 10 }, { s: 'cyl', d: [0.048, 0.01], p: [0, 0.09, 0], c: '#fffaf0', n: 10 }, { s: 'cyl', d: [0.006, 0.13], p: [0.02, 0.08, 0], e: [0, 0, -18], c: '#ff6f91', n: 5 }] }, 9); sfx.bubbles(); w.say(w.me, ['s-avcoco', 'heart'], 2); });
  p.on('cocoa', () => { fx.hold({ parts: [{ s: 'cyl', d: [0.045, 0.09, 0.05], c: '#1fb5ad', n: 12 }, { s: 'cyl', d: [0.045, 0.006], p: [0, 0.088, 0], c: '#7a4632', n: 12 }, { s: 'ball', d: [0.03, 0.018, 0.03], p: [0, 0.085, 0], c: '#fffdf8', n: 8 }] }, 9); sfx.steam(); fx.jump(p.built.props.get('pot'), 0.12); fx.burst([2.85, 1.2, 1.15], { n: 10, up: 0.6, out: 0.3, fall: -0.4, size: 0.12, secs: 1.6, cols: ['#ffffff'] }); w.say(w.me, ['t-cocoa', 'heart'], 2); });
  const crab = p.built.props.get('crab')!; let hide = 0; p.each((dt, t) => { hide = Math.max(0, hide - dt); crab.position.y += ((hide > 1.2 ? 0.84 : 0.92) - crab.position.y) * (1 - Math.exp(-dt * 9)); crab.rotation.y = Math.sin(t * 0.7) * 0.5; }); p.on('crab', () => { hide = 2; sfx.giggle(); w.say(new THREE.Vector3(3.95, 1.15, 1.2), ['heart'], 1.8); fx.secret('surfshop-crab', [3.93, 1.2, 1.2]); });
  const chime = p.built.props.get('chime')!; let swing = 0; p.each((dt, t) => { swing = Math.max(0, swing - dt * 0.4); chime.rotation.z = Math.sin(t * 5) * (0.03 + swing * 0.3); chime.rotation.y += dt * (0.2 + swing * 3); }); p.on('chime', () => { swing = 1; sfx.sparkle(); later(0.4, () => sfx.ding()); later(0.8, () => sfx.sparkle()); fx.burst([0.98, 2.5, -1.8], { n: 14, up: 0.4, out: 0.7, fall: 0.8, secs: 1.6, size: 0.06, cols: ['#ffb3c7', '#8fe0d6', '#cdb1ff'] }); });
  const stove = p.built.props.get('stove'); let ember = 0; if (stove) p.each((dt) => { if ((ember -= dt) > 0) return; ember = 0.5; fx.burst([-3.75, 0.5, 2.05], { n: 1, up: 0.6, out: 0.2, fall: -0.2, size: 0.045, secs: 1, cols: ['#ffd45e', '#ff9a3e'] }); }); p.on('stove', () => { sfx.steam(); w.me.act('hold', 2.4); fx.burst([-3.75, 0.5, 2.05], { n: 22, up: 1.5, out: 0.6, fall: -0.2, size: 0.06, secs: 1.5, cols: ['#ffd45e', '#ff9a3e', '#ff7a3a'] }); w.say(w.me, ['t-fire', 'heart'], 2); });
  p.on('ice', () => { sfx.splash(); fx.jump(p.built.props.get('ice'), 0.1); const cc = ['#ff7a6b', '#ffc94d', '#7fd98a', '#ff8fb8'][Math.floor(Math.random() * 4)]!; fx.hold({ parts: [{ s: 'cyl', d: [0.032, 0.12], c: cc, n: 10 }, { s: 'cyl', d: [0.014, 0.05, 0.028], p: [0, 0.12, 0], c: cc, n: 8 }] }, 8); fx.burst([-3.75, 0.6, 1.8], { n: 18, up: 1.8, out: 0.8, cols: ['#eafaff', '#8fdcf0'] }); });

  // Balance board: over the roller, left and right, longer each time she tries.
  const plank = p.built.props.get('plank')!; const roll = p.built.props.get('roll')!; roll.position.z = 1.52; let ride = 0; let len = 0; let goes = 0; const seat: Vec3 = [1.6, 0.26, 1.7]; const rest = (): void => { plank.position.set(1.6, 0.19, 1.7); plank.rotation.z = 0.2; }; rest();
  p.on('balance', () => { if (ride) return; ride = len = 3 + Math.min(4, goes++); w.busy = true; w.me.sit(seat, 0, 'cheer'); w.me.doll.seated = false; sfx.pop(); w.focus = { at: new THREE.Vector3(1.6, 1.2, 1.5), tall: 2.6, wide: 2, pitch: 7 }; });
  p.each((dt) => { if (!ride) return; ride = Math.max(0, ride - dt); const k = len - ride; const a = Math.sin(k * 3.4) * 0.26 * Math.min(1, k * 2); const x = 1.6 + Math.sin(k * 3.4 + 0.5) * 0.17; plank.position.set(x, 0.2, 1.7); plank.rotation.z = -a; roll.position.x = 1.6 + (x - 1.6) * 0.5; seat[0] = x; seat[1] = 0.225; w.me.doll.group.rotation.z = a * 0.35; if (Math.random() < dt * 5) fx.burst([x + Math.sign(a) * 0.5, 0.15, 1.75], { n: 2, up: 1, out: 0.4, size: 0.06, secs: 0.7, cols: ['#8fe0ff', '#ffffff'] });
    if (!ride) { w.busy = false; w.focus = null; w.me.doll.group.rotation.z = 0; w.me.stand(); w.me.put([1.6, 1.25], 0); w.me.act('cheer', 1.6); rest(); sfx.ding(); fx.burst([1.6, 1.6, 1.4], { n: 26 }); w.say(w.me, ['star', 's-avbal'], 2); } });
};
export default code;
