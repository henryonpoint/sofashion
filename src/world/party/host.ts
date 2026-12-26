import * as THREE from 'three';
import { music } from '../../audio/music';
import { sfx, tone } from '../../audio/sfx';
import { newId } from '../../game/commands';
import { surprise } from '../../game/closet';
import { dateOf, dressFor, hash, lookOf } from '../../game/friends';
import { kit as wearing } from '../../game/guys';
import { comingUp, perch } from '../../game/holidays';
import { START, type Look } from '../../game/look';
import { CLOTHES, type Outfit } from '../../game/outfit';
import { airy, allItems, ALWAYS, counted, faces, festFor, fromPlan, FULL, GAMES, lift, menu, presents, standing, surpriseOf, thanks, theme, type GameId, type Mime, type Move } from '../../game/party';
import { autoPlace } from '../../game/placement';
import { MAX_PHOTOS } from '../../game/save';
import { isPal } from '../../game/social';
import type { Part, Placed, Spot2 } from '../../game/types';
import { store } from '../../store';
import { ITEMS } from '../../view/build';
import { calm } from '../../view/calm';
import { dish } from '../../view/food-parts';
import { world as light } from '../../view/material';
import { Panel } from '../backroom';
import { near } from '../bits';
import { around, kitOf } from '../courier';
import { HOLIDAYS } from '../festive';
import type { House } from '../house';
import { detail } from '../lod';
import type { Neighbour } from '../neighbours';
import { neighbour } from '../neighbours';
import { sendHome } from '../parcel';
import { Person } from '../person';
import type { PetActor } from '../pet';
import type { Place, World } from '../world';
import { decorate, type Decor } from './decor';
import { GAME } from './games';
import { shoot } from './photo';
import { QUIT, type Drag, type EndCard, type Guest, type Hud, type Stage } from './stage';
import { bouquet, BOW, CAKE, cake, drink, FLAME, FLAMES, hat, present, TRAY } from './stuff';
import { showHud } from '../../ui/PartyUI';

const HELLO = [['hand', 'heart'], ['s-wow', 'home'], ['s-hug'], ['gift', 'heart'], ['laugh', 'heart']]; const TALK = [['music', 'heart'], ['s-wow'], ['laugh'], ['heart', 'home'], ['yum'], ['star'], ['s-dance'], ['cat', 'heart'], ['s-shades'], ['coffee', 'laugh']];
const LOW: Record<string, Outfit[]> = { slumber: [['star-hoodie:1', 'sweat-shorts:2', 'fluffy-slippers:0'], ['knit-set:5', 'fluffy-slippers:1'], ['baggy-hoodie:2', 'sweat-shorts:0', 'fluffy-slippers:3'], ['knit-set:4', 'fluffy-slippers:4'], ['graphic-sweatshirt:1', 'leggings:0', 'fluffy-slippers:2'], ['knit-set:1', 'fluffy-slippers:5']].map(wearing) };

/** One party in her home, from the decorations to the goodbyes. It is asked for once when she comes in. */
export function host(w: World, p: Place, h: House): void {
  const S0 = store.get(); const plan = fromPlan(S0.plan!, S0); const t = theme(plan.theme); const seed = hash(dateOf() + plan.theme + Object.values(S0.parties).reduce((a, b) => a + b, 0)); const coming = comingUp(HOLIDAYS, new Date())[0]!; const fest = festFor(t, plan.col, plan.big, coming); const col = fest.palettes[0]!.dots; const kit = kitOf(w, p); const { fx } = kit; const { me } = w;
  let gone = false; let over = false; let settled = false; let started = 0; const guests: Guest[] = []; const played = new Set<GameId>(); const count: Partial<Record<string, number>> = {}; let photo: string | null = null; const owed: { item: string; col: number; from: string }[] = []; let decor: Decor | null = null; let dog: PetActor | null = null; let heavy = 0;
  const game = w.pins.root.parentElement!; game.classList.add('partying');
  const ui = new Panel<Hud>({ phase: 'prep', theme: t, mood: 6, hot: null, song: t.tune, ask: null, menu: [...new Set<GameId>([...t.special.slice(1), 'dance', ...ALWAYS])].filter((g) => g !== t.special[0]).slice(0, 5), flash: 0, end: null });
  const solo = ui.sub(() => { const f = ui.s.phase; game.classList.toggle('pt-solo', f !== 'prep' && f !== 'dress' && f !== 'party'); game.classList.toggle('pt-over', f === 'end'); });
  const wasTime = S0.time; const timed = !!t.time && t.time !== wasTime; const unmount = showHud(game, w, ui, press);

  // ---------- which room, who can stand where ----------
  const front = h.rooms.find((r) => r.room.door.w > 0) ?? h.rooms[0]!; const step = (d: typeof front, side: 'left' | 'right'): typeof front | null => (d.room.gaps?.some((g) => g.side === side) ? h.rooms[h.rooms.indexOf(d) + (side === 'left' ? -1 : 1)] ?? null : null);
  const size = (d: typeof front): number => d.room.w * d.room.d; const linked = (d: typeof front): (typeof front)[] => [step(d, 'left'), step(d, 'right')].filter((x): x is typeof front => !!x);
  const main = t.out ? h.rooms.filter((r) => r.room.open).sort((a, b) => size(b) - size(a))[0] ?? front : t.id === 'dinner' ? h.rooms.find((r) => r.room.kind === 'dining' && size(r) > 11) ?? front : front;
  const rate = (d: typeof front): number => (d === front ? 3 : d.room.kind === 'dining' || d.room.kind === 'living' ? 2 : d.room.open || d.room.kind === 'kitchen' ? 1 : !/bath|powder|closet/.test(d.room.kind ?? '') && size(main) < 20 ? 0.5 : -1); const next = plan.who.length > (size(main) < 20 ? 1 : 3) ? linked(main).filter((d) => rate(d) > 0).sort((a, b) => rate(b) - rate(a)).slice(0, size(main) < 20 ? 2 : 1) : [];
  const box = (d: typeof front): Stage['area'] => ({ x0: d.at.x - d.room.w / 2, x1: d.at.x + d.room.w / 2, z0: d.at.z - d.room.d / 2, z1: d.at.z + d.room.d / 2 }); const area = box(main);
  const doors: Spot2[] = [main, ...next, ...linked(main)].flatMap((d) => [...(d.room.door.w ? [[d.at.x + d.room.door.x, d.at.z - d.room.d / 2 + 0.45] as Spot2] : []), ...(d.room.inner ?? []).map((q): Spot2 => [d.at.x + q.x, d.at.z - d.room.d / 2 + 0.45]), ...(d.room.gaps ?? []).map((q): Spot2 => [d.at.x + (q.side === 'left' ? -1 : 1) * d.room.w / 2, d.at.z + (q.z0 + Math.min(q.z1, d.room.d / 2)) / 2])]);
  /** Where guests come in: the front door, or the way into this room when the door is not on the same floor. */
  const door: Spot2 = [front.at.x + front.room.door.x, front.at.z - front.room.d / 2 + 0.55]; let come: Spot2 = door; let can: Stage['can'] = () => false; let level = 0;
  const reach = (): void => { can = around(p.grid, near(p.grid, [main.at.x + main.room.spawn[0], main.at.z + main.room.spawn[1]])); level = 2; }; reach();
  if (!can(...near(p.grid, door)) || !front.room.door.w || (main !== front && Math.abs(front.at.x - main.at.x) > 5)) { const g = doors.filter((d) => d[0] > area.x0 - 0.2 && d[0] < area.x1 + 0.2)[0]; come = near(p.grid, g ? [g[0] + (g[0] < main.at.x ? 0.4 : -0.4), g[1]] : [area.x0 + 0.5, main.at.z], (x, z) => can(x, z)); }

  // ---------- moving bodies ----------
  const moves = new Map<Person, { m: Move; t: number; T: number }>(); const leans = new Map<Person, [number, number]>(); const line: { path: Spot2[]; q: Person[]; s: number; long: number; end: () => void }[] = []; const GAP = 0.74;
  const straight = (q: Person): void => { q.doll.group.rotation.x = q.doll.group.rotation.z = 0; };
  const body: Stage['body'] = (q, m, secs) => { if (!calm() || m === 'low') moves.set(q, { m, t: 0, T: secs }); };
  const lean: Stage['lean'] = (q, k, side = 0) => { if (k === null) { leans.delete(q); straight(q); } else leans.set(q, [k, side]); };
  const sway = (dt: number): void => {
    for (const [q, m] of moves) {
      m.t += dt; const g = q.doll.group; if (m.t >= m.T) { moves.delete(q); straight(q); continue; } const a = m.t; const e = Math.min(1, a * 5, (m.T - a) * 5); const b = Math.abs(Math.sin(a * 7.5));
      if (m.m === 'hop') g.position.y += b * 0.16 * e; else if (m.m === 'sway') g.rotation.z = Math.sin(a * 5) * 0.16 * e; else if (m.m === 'spin') g.rotation.y += a / m.T * Math.PI * 2 * Math.max(1, Math.round(m.T)); else if (m.m === 'stomp') { g.rotation.z = Math.sin(a * 11) * 0.13 * e; g.position.y += Math.abs(Math.sin(a * 11)) * 0.05; } else if (m.m === 'roll') g.rotation.z = Math.sin(a * 2.2) * 0.3 * e; else if (m.m === 'low') g.rotation.x = 0.28 * e; else if (m.m === 'glide') { const s = Math.sin(a * 3.4) * 0.2 * e; g.position.x += Math.cos(q.ry) * s; g.position.z -= Math.sin(q.ry) * s; } else g.position.x += Math.sin(a * 38) * 0.012 * e;
    }
    for (const [q, [k, side]] of leans) { const g = q.doll.group; g.rotation.x = -k; g.rotation.z = side; g.position.x -= Math.sin(q.ry) * -Math.sin(k) * 0.35; g.position.z -= Math.cos(q.ry) * -Math.sin(k) * 0.35; }
    for (const l of [...line]) { l.s += dt * 1.35; const last = l.s >= l.long; l.q.forEach((q, i) => { let s = l.s - i * GAP; for (let k = 1; k < l.path.length; k++) { const a = l.path[k - 1]!; const b = l.path[k]!; const d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s <= d) { q.x = a[0] + (b[0] - a[0]) * s / d; q.z = a[1] + (b[1] - a[1]) * s / d; q.face(b[0], b[1]); if (q.doll.pose !== 'walk') q.act('walk', 1e6); q.doll.group.rotation.z = Math.sin(l.s * 6) * 0.1; return; } s -= d; } }); if (last) { line.splice(line.indexOf(l), 1); l.end(); } }
  };
  const go = (q: Person, to: Spot2, most = 7): Promise<void> => { let there = false; return Promise.race([new Promise<void>((r) => q.go(p.grid, to, () => { there = true; r(); })), kit.pause(most)]).then(() => { if (!there && !gone) q.halt(); }); };
  const turn = (q: Person, to: Spot2): void => { const a = Math.atan2(to[0] - q.x, to[1] - q.z) * 180 / Math.PI; q.faceAngle(Math.max(-68, Math.min(68, a))); };
  const everyone = (): Person[] => [me, ...guests.map((g) => g.q)];
  const cheer = (by: number, all = false): void => { const was = ui.s.mood; ui.set({ mood: lift(was, by) }); if (all) everyone().forEach((q, i) => kit.later(i * 0.05, () => { if (q.sitting) return; q.act('cheer', 1.7); })); if (was < FULL && ui.s.mood >= FULL - 0.5) { ui.set({ mood: FULL }); sfx.star(); confetti([me.x, 2, me.z], 60); w.say(me, ['heart', 'pt-party'], 2.4); } };
  const again = (id: string): number => { const n = count[id] ?? 0; count[id] = n + 1; return n; };
  function confetti(at: [number, number, number], n = 40): void { fx.burst(at, { n: calm() ? 8 : n, up: 2.6, out: 1.9, fall: 2.6, secs: 1.9, size: 0.085, cols: [...col, '#ff8fb8', '#ffd95e', '#8fe0ff'] }); }

  // ---------- guests ----------
  const style = t.id === 'holiday' ? 'party' : t.style;
  async function invite(id: string, i: number): Promise<{ look: Look; outfit: Outfit } | null> {
    const s = store.get(); let k = hash(id + seed); const rand = (): number => { k = (k * 16807 + 11) % 2147483647; return k / 2147483647; }; let look: Look; let base: Outfit; let guy: boolean;
    if (isPal(id)) { const f = s.pals.find((x) => x.id === id); if (!f) return null; look = { ...START, ...f.look }; base = f.outfit; guy = !!look.guy; } else { const n = await neighbour(id); look = { ...START, ...lookOf(n, dateOf()) }; base = dressFor(n, s.season, 'home', CLOTHES, `${dateOf()}${plan.theme}`); guy = !!n.kits; }
    const low = LOW[t.id]; const outfit = guy ? base : low ? low[(hash(id) + i) % low.length]! : surprise(CLOTHES, { style, season: s.season === 'winter' && !t.out ? 'spring' : s.season, rand }); delete outfit.bag; if (!t.out) { delete outfit.glasses; if (t.big === 'cake') delete outfit.hat; } if (!guy && !t.out) delete outfit.coat; return { look, outfit };
  }
  const making = plan.who.map(async (id, i): Promise<Guest | null> => { try { const x = await invite(id, i); if (!x || gone) return null; const q = await Person.make(x.look, x.outfit, id); if (gone) { q.doll.dispose(); return null; } return { id, ...x, q, t: 1, spot: null, seat: null, pair: null, wish: null, box: null, hat: null }; } catch { return null; } });

  // ---------- what stands about ----------
  const kind = plan.food; const dishes = menu(kind, S0.cooked, plan.who.length, seed); const big = t.big === 'cake'; const table: { o: THREE.Object3D; at: THREE.Vector3; id: string }[] = []; let cakeAt: THREE.Vector3 | null = null; const flames: THREE.Object3D[] = []; let pile: Spot2 | null = null; let boxes = 0;
  const put = (parts: Part[], at: THREE.Vector3, id: string): THREE.Group => { const o = kit.make(id === 'cake' ? { parts, col: CAKE } : parts, p.built.root, [at.x, at.y, at.z]); fx.jump(o, 0.3); table.push({ o, at, id }); return o; };
  const setTable = (): void => { if (!decor) return; const pl = [...decor.plates]; if (big && pl.length) { const c = pl.shift()!; cakeAt = c.at; put(cake(), c.at, 'cake'); const o = table.at(-1)!.o; for (const [x, y, z] of FLAMES) flames.push(kit.make(FLAME, o, [x, y, z])); } const tray = pl.length > 1 ? pl.pop()! : null; if (tray) { const o = put(TRAY, tray.at, 'drinks'); for (let k = 0; k < 4; k++) kit.make(drink(k), o, [Math.cos(k * 1.57 + 0.6) * 0.09, 0.012, Math.sin(k * 1.57 + 0.6) * 0.09]); } if (kind !== 'potluck') for (const id of dishes) { const at = pl.shift(); if (at) put(dish(id), at.at, id); } free.push(...pl.map((x) => x.at)); };
  const free: THREE.Vector3[] = [];

  // ---------- touches while nothing special goes on ----------
  const seg = [new THREE.Vector3(), new THREE.Vector3()] as const;
  const who = (x: number, y: number): Guest | null => { const r = w.aim({ x, y, moved: 0 }).ray; let best: Guest | null = null; let q = 0.13; for (const g of guests) { const o = g.q.doll.group.position; const low = g.q.sitting ? -0.35 : 0.1; const d = r.distanceSqToSegment(seg[0].set(o.x, o.y + low, o.z), seg[1].set(o.x, o.y + low + 1.35, o.z)); if (d < q) { q = d; best = g; } } return best; };
  const loose: NonNullable<World['grab']> = { loose: true, down: () => false, drag: () => {}, up: () => {}, tap: (q) => { if (w.busy || ui.s.phase !== 'party') return false; const g = who(q.x, q.y); if (!g) return false; poke(g); return true; } };
  function poke(g: Guest): void {
    const { q } = g; if (g.wish) { const id = g.wish; g.wish = null; press(id); return; } sfx.pop(); if (!q.sitting && !q.walking) { q.face(me.x, me.z); q.act((['wave', 'laugh', 'cheer', 'dance'] as const)[again(`tap:${g.id}`) % 4]!, 1.7); g.t = Math.max(g.t, 2); } if (!me.sitting && !me.walking && Math.hypot(q.x - me.x, q.z - me.z) < 2.4) { me.face(q.x, q.z); me.act('laugh', 1.4); } w.say(q, TALK[(hash(g.id) + (count[`tap:${g.id}`] ?? 0) * 3) % TALK.length]!, 1.9); fx.burst([q.x, 1.7, q.z], { n: 5, up: 0.9, out: 0.4, fall: 0.3, size: 0.07, secs: 1, cols: ['#ff5a92', '#ffb3d1'] }); ui.set({ mood: lift(ui.s.mood, 2.5, count[`tap:${g.id}`] ?? 0) });
  }

  // ---------- what guests do by themselves ----------
  const taken = (g: Guest | null): Spot2[] => [[me.x, me.z], ...guests.filter((o) => o !== g).map((o): Spot2 => o.spot ?? [o.q.x, o.q.z])]; const rooms = [main, ...next];
  const seats = (): { id: string; at: [number, number, number]; ry: number; stand: Spot2 }[] => rooms.flatMap((d) => d.state.items.flatMap((i) => { const def = ITEMS[i.item]; if (!def?.seats || i.on || def.tap !== 'seat' && def.cat !== 'rest' || /toilet|tub|swing/.test(def.id)) return []; const q = d.furniture.pose(i); const s = Math.sin(q.rot * Math.PI / 2); const c = Math.cos(q.rot * Math.PI / 2); return def.seats.flatMap((o, k) => { if (o.pose === 'lie') return []; const [a, y, b] = perch(def, o); const x = d.at.x + q.x + a * c + b * s; const z = d.at.z + q.z - a * s + b * c; const ry = q.rot * 90 + (o.ry ?? 0); const f = ry * Math.PI / 180; const stand = near(p.grid, [x + Math.sin(f) * 0.6, z + Math.cos(f) * 0.6], (u, v) => can(u, v)); return Math.hypot(stand[0] - x, stand[1] - z) < 1.1 && y > 0.2 && y < 0.9 ? [{ id: `${d.id}/${i.id}/${k}`, at: [x, q.y + y, z] as [number, number, number], ry, stand }] : []; }); }));
  const leaveSeat = (g: Guest): void => { if (g.q.sitting) g.q.stand(); g.seat = null; };
  const start = (g: Guest, to: Spot2, then: () => number): void => { leaveSeat(g); g.spot = to; g.t = -1; const turn = ++started; const run = turn; void go(g.q, to, 9).then(() => { if (gone || busy() || g.spot !== to || run !== turn) return; g.t = then(); }); };
  const busy = (): boolean => ui.s.phase !== 'party'; const areas = rooms.map(box); type Do = 'dance' | 'eat' | 'sit' | 'chat' | 'look' | 'pet'; const doing = new Map<Guest, Do>();
  /** A place with air around it, near something or anywhere in the rooms of the party. */
  const air = (g: Guest, at?: Spot2, far = 9, pull = 0.5): Spot2 | null => airy(can, areas, doors, taken(g), at ? { at, far, pull, rand: Math.random } : { at: [me.x, me.z], pull: 0.45, rand: Math.random });
  const one = <T,>(l: readonly T[]): T | undefined => l[Math.floor(Math.random() * l.length)];
  function idea(g: Guest): void {
    const { q } = g; const l: [number, () => boolean, Do][] = []; doing.delete(g); if (level < 2) reach();
    l.push([t.id === 'disco' || t.id === 'karaoke' ? 5 : t.id === 'movie' || t.id === 'dinner' ? 1.2 : 3, () => { const at = air(g); if (!at) return false; start(g, at, () => { turn(q, Math.random() < 0.5 ? decor!.mid : [me.x, me.z]); const T = 4 + Math.random() * 5; q.act('dance', T); if (Math.random() < 0.5) body(q, one(['hop', 'sway', 'spin', 'glide'] as const)!, Math.min(T, 3)); return T + 0.4; }); return true; }, 'dance']);
    if (table.length) l.push([2.4, () => { const d = one(table)!; const at = air(g, [d.at.x, d.at.z], 1.5, 1.2); if (!at) return false; start(g, at, () => { q.face(d.at.x, d.at.z); const sip = d.id === 'drinks'; const o = kit.make(sip ? drink(Math.floor(Math.random() * 5)) : bite(d.id)); o.removeFromParent(); fx.jump(d.o, 0.1); q.doll.give(o); q.act('hold', 5.2); sfx.pop(); kit.later(0.8, () => { if (!busy() && !q.walking) turn(q, [me.x, me.z]); }); kit.later(4.7, () => { q.doll.give(null); kit.drop(o); if (!busy()) w.say(q, [sip ? 'pt-drinks' : 'yum', 'heart'], 1.5); }); return 5.6; }); return true; }, 'eat']);
    const s = seats().filter((x) => !guests.some((o) => o.seat === x.id) && Math.hypot(x.at[0] - me.x, x.at[2] - me.z) > 0.5 && !guests.some((o) => o !== g && o.q.sitting && Math.hypot(o.q.doll.group.position.x - x.at[0], o.q.doll.group.position.z - x.at[2]) < 0.4)); if (s.length) l.push([t.id === 'movie' || t.id === 'dinner' ? 5 : 2.2, () => { const x = one(s)!; start(g, x.stand, () => { if (guests.some((o) => o !== g && o.seat === x.id)) return 0.5; g.seat = x.id; q.sit(x.at, x.ry); kit.later(1.5, () => { if (!busy() && q.sitting) { q.doll.pose = 'laugh'; kit.later(2, () => { if (q.sitting) q.doll.pose = 'sit'; }); if (Math.random() < 0.6) w.say(q, one(TALK)!, 1.7); } }); return 8 + Math.random() * 8; }); return true; }, 'sit']);
    const pal = guests.find((o) => o !== g && !o.pair && o.t > 1.5 && !o.q.sitting && o.spot); if (pal) l.push([2.2, () => { const at = air(g, [pal.q.x, pal.q.z], 1.5, 0.8); if (!at) return false; doing.set(pal, 'chat'); g.pair = pal; pal.pair = g; pal.t = 12; start(g, at, () => { q.face(pal.q.x, pal.q.z); pal.q.face(q.x, q.z); let k = 0; const say = (): void => { if (gone || busy() || k > 2) { g.pair = pal.pair = null; return; } const a = k % 2 ? pal : g; const b = k % 2 ? g : pal; w.say(a.q, one(TALK)!, 1.5); if (!b.q.sitting && !b.q.walking) b.q.act(k % 2 ? 'laugh' : 'wave', 1.4); k++; kit.later(1.7, say); }; say(); pal.t = 5.4; return 5.6; }); return true; }, 'chat']);
    const things = rooms.flatMap((d) => d.state.items.filter((i) => { const def = ITEMS[i.item]; return def && def.id !== 'moving-box' && !i.on && (i.wall === 'back' || (def.place === 'floor' && (def.tap || def.size[1] > 0.7))); }).map((i) => { const at = d.furniture.pose(i); return { x: d.at.x + at.x, z: d.at.z + at.z, def: ITEMS[i.item]! }; })); if (things.length) l.push([1.6, () => { const o = one(things)!; const at = air(g, [o.x, o.z + 0.7], 1.5, 0.8); if (!at) return false; start(g, at, () => { q.face(o.x, o.z); q.act(one(['hold', 'cheer', 'model'] as const)!, 2.6); w.say(q, one([['s-wow'], ['heart', 'home'], ['s-camera2', 'heart']])!, 1.8); return 3; }); return true; }, 'look']);
    const pets = w.pets.all.filter((a) => a.y < 0.1 && can(...near(p.grid, [a.x, a.z]))); if (pets.length) l.push([1.5, () => { const a = one(pets)!; const at = standing(can, { x0: a.x - 1, x1: a.x + 1, z0: a.z - 1, z1: a.z + 1 }, doors, 1, [a.x, a.z], 0.5, taken(g), 1)[0]; if (!at) return false; start(g, at, () => { if (Math.hypot(a.x - q.x, a.z - q.z) > 1.6) return 0.4; q.face(a.x, a.z); q.act('work', 2.6); body(q, 'low', 2.6); a.act({ pose: 'petted', secs: 2.6 }, { pose: 'hop', secs: 1 }); a.sound(); w.say(q, ['paw', 'heart'], 1.8); return 3; }); return true; }, 'pet']);
    // The more people do the same, the less it tempts the next one.
    const same = (d: Do): number => guests.filter((x) => doing.get(x) === d).length; for (const x of l) x[0] /= (1 + 1.6 * same(x[2])) ** (x[2] === 'dance' && x[0] > 4 ? 1 : 2);
    for (let k = 0; k < 5 && l.length; k++) { let r = Math.random() * l.reduce((n, x) => n + x[0], 0); const i = l.findIndex((x) => (r -= x[0]) < 0); const [x] = l.splice(Math.max(0, i), 1); if (x![1]()) { doing.set(g, x![2]); return; } } g.t = 1.5; q.act('dance', 1.4);
  }
  const bite = (id: string): Part[] => (id === 'cake' ? [{ s: 'cyl', d: [0.055, 0.006], c: '#ffffff', n: 16 }, { s: 'box', d: [0.05, 0.045, 0.06], p: [0, 0.006, 0], c: col[0]!, r: 0.006 }, { s: 'ball', d: [0.012], p: [0, 0.056, 0], c: '#c8333f', n: 8 }] : [{ s: 'cyl', d: [0.06, 0.006], c: '#ffffff', n: 16 }, ...[0, 1, 2].map((i): Part => ({ s: 'ball', d: [0.02, 0.014, 0.018], p: [Math.cos(i * 2.1) * 0.024, 0.014, Math.sin(i * 2.1) * 0.024], c: ['#e8a04a', '#ff7a5c', '#7fc96f'][(i + id.length) % 3]!, n: 8 }))]);

  // ---------- the clock of the party ----------
  let at = 0; let song = 0; let hint = 14; let bang = 70 + (seed % 25); const extra: ((dt: number, t: number) => void)[] = []; let dim = 0; let dimTo = 0; const lit = new THREE.Color(); let deep = 0;
  me.doll.group.rotation.order = 'YXZ';
  // Only while a picture is drawn is it darker, and right after that the light is what it was: the mood of the room counts on it.
  w.scene.onBeforeRender = () => { if (!deep++ && dim) { const a = light.uAmbient.value; lit.copy(a); a.multiplyScalar(1 - dim * 0.62); } else if (deep === 1) lit.setRGB(-1, 0, 0); }; w.scene.onAfterRender = () => { if (!--deep && lit.r >= 0) light.uAmbient.value.copy(lit); };
  p.each((dt, now) => {
    if (over) return; level = 0; decor?.tick(dt, now); sway(dt); for (const f of extra) f(dt, now); if (!w.grab && !w.busy && ui.s.phase === 'party') w.grab = loose;
    // A power cut is dark for a moment: everything is lit with less, whatever the time of day.
    if (dim > 0.001 || dimTo) { dim += (dimTo - dim) * (1 - Math.exp(-dt * 7)); if (!dimTo && dim < 0.01) dim = 0; }
    flames.forEach((f, i) => { if (f.visible) { f.scale.set(1, 1 + Math.sin(now * 13 + i * 2) * 0.16, 1); f.rotation.z = Math.sin(now * 9 + i) * 0.09; } });
    if (busy() || w.busy) return; at += dt; song += dt; ui.s.mood = Math.min(FULL, ui.s.mood + dt * 0.09); if (song > 6) { song = 0; ui.set({}); }
    for (const g of guests) { if (g.t < 0) { if (!g.q.walking && !g.q.sitting) { g.t = 0.5; } } else if ((g.t -= dt) <= 0) { if (g.pair) { g.pair.pair = null; g.pair = null; } idea(g); } aside(g, dt); g.q.doll.lookAt(!g.q.walking && Math.hypot(g.q.x - me.x, g.q.z - me.z) < 1.8 ? look.set(me.x, 1.35, me.z) : null); }
    part(dt);
    // Somebody has an idea for the special moment of this party, and says so until it was played.
    if ((hint -= dt) < 0) { hint = 24; const id = [t.special[0]!, ...ui.s.menu].find((x) => !played.has(x)); const g = one(guests.filter((x) => !x.q.walking)); if (id && g) { for (const x of guests) x.wish = null; g.wish = id; w.say(g.q, [GAMEPIC(id), 'question'], 5); kit.later(9, () => { g.wish = null; }); if (id === t.special[0]) ui.set({ hot: id }); sfx.pop(); } }
    if (guests.length && (bang -= dt) < 0) { bang = Infinity; void wow(); }
  });
  const look = new THREE.Vector3(); const GAMEPIC = (id: GameId): string => GAMES[id].pic;
  /** Whoever hides her, or somebody else, from the camera moves on to a place in the open. One at a time, and only while she stands. */
  let look_ = 1; const part = (dt: number): void => {
    if ((look_ -= dt) > 0 || me.walking) return; look_ = 0.6; const hides = (a: Person, b: Person, side: number, deep: number): boolean => Math.abs(a.x - b.x) < side && a.z - b.z > 0.05 && a.z - b.z < deep; const still = guests.filter((g) => !g.q.walking && !g.q.sitting && g.t > 0 && g.t < 1e5);
    const g = still.find((a) => hides(a.q, me, 0.42, 2.2)) ?? still.find((a) => guests.some((b) => b !== a && !b.q.walking && hides(a.q, b.q, 0.4, 1.7))); if (!g) return; const at = air(g, [g.q.x, g.q.z], 3.5, 0.5); if (!at || Math.hypot(at[0] - g.q.x, at[1] - g.q.z) < 0.3) return;
    if (g.pair) { g.pair.pair = null; g.pair = null; } const rest = Math.max(2.5, g.t); start(g, at, () => { turn(g.q, [me.x, me.z]); g.q.act('dance', rest); doing.set(g, 'dance'); return rest + 0.3; });
  };
  /** Nobody stands inside her. */
  const aside = (g: Guest, dt: number): void => { const { q } = g; if (q.walking || q.sitting || line.length) return; const dx = q.x - me.x || 0.01; const dz = q.z - me.z; const d = Math.hypot(dx, dz); if (me.sitting || d > 0.6) return; const x = q.x + dx / d * dt * 0.8; const z = q.z + dz / d * dt * 0.6; if (can(x, z)) { q.x = x; q.z = z; } else if (can(x, q.z)) q.x = x; else if (can(q.x, z)) q.z = z; };

  /** One surprise at every party. */
  async function wow(): Promise<void> {
    let s = surpriseOf(seed, t.id, guests.length); if (s === 'dark' && store.get().time === 'day') s = 'dog'; sfx.star();
    if (s === 'dog') {
      ring(); const g = guests[0]!; w.say(me, ['bell', 'question'], 1.8); await kit.pause(1); if (gone || over) return; opened(); const a = await w.pets.add({ id: 'party-dog', kind: 'dog', name: '', col: seed % 4, wear: [], ear: 0, tail: 0, along: false }, near(p.grid, come)).catch(() => null); if (!a || gone || over) return; dog = a; const bow = kit.make(BOW); bow.removeFromParent(); a.doll.group.add(bow); bow.position.set(0, 0.27, 0.2); extra.push(() => { a.doll.joy = Math.max(a.doll.joy, 0.5); }); a.sound(); w.say(g.q, ['s-dog', 's-bow'], 2.6);
      a.go(p.grid, near(p.grid, [me.x + 0.5, me.z + 0.3]), 2.6, () => { a.act({ pose: 'hop', secs: 1.4 }, { pose: 'beg', secs: 1.6 }, { pose: 'roll', secs: 2 }); a.sound(); if (!busy() && !me.walking && !me.sitting) me.act('cheer', 1.6); w.say(me, ['s-dog', 'heart'], 2); fx.burst([a.x, 0.6, a.z], { n: 12, up: 1.2, out: 0.6, cols: ['#ff5a92', '#ffb3d1'] }); cheer(9); }); return;
    }
    if (s === 'conga') { await conga(); return; }
    // The lights go out. Everybody has a candle, and it is lovelier than before.
    const was = [...w.extraLamps]; ui.set({ phase: 'play' }); w.busy = true; me.halt(); tone(220, 60, 0.6, 0.12, 'triangle'); music.duck(9); dimTo = 1; decor?.dark(0); w.extraLamps.length = 0; await kit.pause(0.9); if (gone || over) return; const own: THREE.Object3D[] = []; const lamps: World['extraLamps'] = [];
    for (const q of everyone()) { if (q.walking) q.halt(); w.say(q, ['s-wow'], 1.2); const o = kit.make([{ s: 'cyl', d: [0.045, 0.008], c: '#d9b36a', n: 14 }, { s: 'cyl', d: [0.016, 0.085], p: [0, 0.008, 0], c: '#fff6e0', n: 9 }, { s: 'ball', d: [0.012, 0.027, 0.012], p: [0, 0.118, 0], c: '#ffc766', n: 7, g: 'glow' }, { s: 'halo', d: [0.17, 0.17], p: [0, 0.12, 0.01], c: '#ffb45e', g: 'halo', n: 14 }]); o.removeFromParent(); q.doll.give(o); own.push(o); if (!q.sitting) q.act('hold', 9); tone(900, 1200, 0.12, 0.05, 'sine'); const l = { at: new THREE.Vector3(q.x, 1.2, q.z + 0.3), col: '#ffb060', r: 2.3 }; lamps.push(l); w.extraLamps.push(l); await kit.pause(0.35); if (gone || over) return; }
    ui.set({ ask: { pics: ['s-candle', 'heart'], text: 'So cozy!', opts: [{ id: 'light', pic: 'd-light', label: 'Lights on', go: true }] } }); await Promise.race([new Promise<void>((r) => { answer = () => r(); }), kit.pause(14)]); if (gone || over) return; answer = null; dimTo = 0; decor?.dark(1); w.extraLamps.splice(0, Infinity, ...was); sfx.sparkle(); for (const q of everyone()) q.doll.give(null); for (const o of own) kit.drop(o); ui.set({ phase: 'party', ask: null }); w.busy = false; cheer(12, true); confetti([me.x, 2, me.z]);
  }
  /** Everybody in one line, through every room of the party. */
  async function conga(): Promise<void> {
    reach(); const all = everyone(); const stops: Spot2[] = []; const free = (x: number, z: number): boolean => can(x, z);
    // A wide round along the edge of every room, twice through the main one, so the line is long and everybody is seen.
    for (const d of [main, ...next, main]) { const b = box(d); for (const [u, v] of [[0.86, 0.86], [0.86, 0.3], [0.14, 0.3], [0.14, 0.86]] as const) { const x = b.x0 + (b.x1 - b.x0) * u; const z = b.z0 + (b.z1 - b.z0) * v; const q = near(p.grid, [x, z], free); if (Math.hypot(q[0] - x, q[1] - z) < 1.5 && !stops.some((o, i) => i === stops.length - 1 && Math.hypot(o[0] - q[0], o[1] - q[1]) < 0.4)) stops.push(q); } } if (stops.length < 2) stops.push(near(p.grid, [me.x, me.z]), [...decor!.mid]);
    const path: Spot2[] = [stops[0]!]; for (const s of stops.slice(1)) for (const q of p.grid.path(path.at(-1)!, s)) if (Math.hypot(q[0] - path.at(-1)![0], q[1] - path.at(-1)![1]) > 0.01) path.push(q);
    const steps = path.slice(1).map((q, i) => Math.hypot(q[0] - path[i]![0], q[1] - path[i]![1])); const long = steps.reduce((a, b) => a + b, 0); const on = (s: number): Spot2 => { for (let i = 0; i < steps.length; i++) { if (s <= steps[i]!) { const k = s / steps[i]!; const a = path[i]!; const b = path[i + 1]!; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; } s -= steps[i]!; } return path.at(-1)!; }; const first = Math.min(long, (all.length - 1) * GAP);
    ui.set({ phase: 'play', ask: { pics: ['s-dance', 'laugh'], text: 'Conga!' } }); w.busy = true; me.halt(); if (me.sitting) me.stand(); for (const g of guests) { leaveSeat(g); g.q.halt(); g.q.doll.give(null); g.pair = null; g.spot = null; } music.tune(3); sfx.applause(); await Promise.all(all.map((q, i) => go(q, on(Math.max(0, first - i * GAP)), 4))); if (gone || over) return;
    // The camera keeps the whole line in the picture, as far as the screen is wide enough.
    const film = (): void => { const x = all.map((q) => q.x); const a = Math.min(...x); const b = Math.max(...x); w.focus = { at: new THREE.Vector3((a + b) / 2, 1, all.reduce((n, q) => n + q.z, 0) / all.length), tall: 3.2, wide: Math.min(4.8, Math.max(2.6, b - a + 1)), pitch: 14, clear: 16, ease: 2.6 }; }; extra.push(film);
    let done = false; const end = new Promise<void>((r) => { line.push({ path, q: all, s: first, long: Math.max(long, first + 0.1), end: () => { done = true; r(); } }); }); const beat = (k: number): void => { if (done || gone) return; tone(k % 4 === 3 ? 520 : 330, k % 4 === 3 ? 560 : 330, 0.1, 0.05, 'triangle'); if (k % 4 === 3) { const q = all[(k >> 2) % all.length]!; fx.burst([q.x, 1.6, q.z], { n: 6, up: 1.2, out: 0.7 }); } kit.later(0.36, () => beat(k + 1)); }; beat(0); await Promise.race([end, kit.pause(30)]); if (gone || over) return; done = true; line.length = 0; extra.splice(extra.indexOf(film), 1); w.focus = null; for (const q of all) { straight(q); if (q.doll.pose === 'walk') q.act('cheer', 1.5); q.halt(); } if (!p.grid.free(me.x, me.z)) me.put(near(p.grid, [me.x, me.z])); music.tune(ui.s.song); ui.set({ phase: 'party', ask: null }); w.busy = false; for (const g of guests) g.t = 1.6 + Math.random(); cheer(12, true);
  }

  // ---------- the games ----------
  let answer: ((id: string) => void) | null = null; let stopIt: (() => void) | null = null; let drag: Drag | null = null;
  const grab: NonNullable<World['grab']> = { down: (q) => { drag?.start?.(q.x, q.y); return !!drag; }, drag: (q, dx, dy) => drag?.move?.(dx, dy, q.x, q.y), up: () => drag?.end?.(), tap: (q) => { drag?.tap?.(q.x, q.y); return true; }, pinch: () => {} };
  async function play(id: GameId): Promise<void> {
    if (ui.s.phase !== 'party' && ui.s.phase !== 'menu') return; const f = GAME[id]; const junk: THREE.Object3D[] = []; const bin: { dispose(): void }[] = []; const ends: (() => void)[] = []; const ticks: ((dt: number, t: number) => void)[] = []; let on = true; const quit = new Promise<never>((_, no) => { stopIt = () => { if (on) { on = false; no(QUIT); } }; }); quit.catch(() => {}); reach();
    ui.set({ phase: 'play', ask: null, ...(ui.s.hot === id ? { hot: null } : {}) }); w.busy = true; w.grab = grab; me.halt(); if (me.sitting) me.stand(); for (const g of guests) { leaveSeat(g); g.q.halt(); g.q.doll.give(null); g.pair = null; g.spot = null; g.wish = null; } const n = again(id); const hands = new Map<Person, THREE.Group>();
    const s: Stage = {
      w, p, kit, ui, t, col, decor: decor!, main, me, guests, seed: seed + n * 7, can: (x, z) => can(x, z), doors, area, mid: decor!.mid, on: () => on && !gone, tell: (a) => ui.set({ ask: a }), wait: (secs) => Promise.race([kit.pause(secs), quit]),
      ask: (a) => { ui.set({ ask: a }); return Promise.race([new Promise<string>((r) => { answer = (x) => { answer = null; r(x); }; }), quit]); }, drag: (d) => { drag = d; }, look: (q, tall, o = {}) => { w.focus = { at: new THREE.Vector3(...q), tall, pitch: 10, clear: 16, ease: 3.4, ...o }; },
      faces: (k, q, o, m) => { const l = faces(can, area, doors, k, q, o, m); return l.length < k ? [...l, ...standing(can, area, doors, k - l.length, q, 0.5, l, 5)] : l; }, turn, spots: (k, q, gap = 0.72, far = 4) => standing(can, area, doors, k, q, gap, [], far), go: (q, to, most) => Promise.race([go(q, to, most), quit]),
      gather: async (l, to, face, back) => { const left = [...to]; await Promise.race([Promise.all(l.map((q) => { let i = 0; left.forEach((x, k) => { if (Math.hypot(x[0] - q.x, x[1] - q.z) < Math.hypot(left[i]![0] - q.x, left[i]![1] - q.z)) i = k; }); const [x] = left.splice(i, 1); return x ? go(q, x, 5).then(() => { if (on && !gone && Math.hypot(q.x - x[0], q.z - x[1]) > 0.35) q.put(x); }) : kit.pause(0.1); })), quit]); for (const q of l) if (face !== undefined) { if (typeof face === 'number') q.faceAngle(face); else if (back) q.face(...face); else turn(q, face); } },
      body, lean, sit: (q, x, y, face) => { q.x = x[0]; q.z = x[1]; q.sit([x[0], y, x[1]], face); }, mime: async (q, acts) => { for (const [pose, secs, m] of acts as readonly Mime[]) { q.act(pose, secs + 0.05); if (m) body(q, m, secs); await Promise.race([kit.pause(secs), quit]); } },
      make: (parts, q, to, c) => { const o = kit.make(c ? { parts, col: c } : parts, to ?? p.built.root, q ?? [0, 0, 0]); junk.push(o); return o; }, add: (o, to) => { kit.keep(o, to ?? p.built.root); junk.push(o); return o; }, keep: (o) => { bin.push(o); return o; },
      hold: (q, parts) => { const old = hands.get(q); q.doll.give(null); if (old) { kit.drop(old); hands.delete(q); } if (!parts) return null; const o = kit.make(parts); o.removeFromParent(); q.doll.give(o); hands.set(q, o); return o; },
      each: (g) => { ticks.push(g); extra.push(g); }, after: (g) => { ends.push(g); }, cheer: (by, all) => { ui.set({ mood: lift(ui.s.mood, by, n) }); cheer(0, all); }, everyone, confetti, name: (q) => guests.find((g) => g.q === q)?.id ?? 'me', shoot: async () => { const c = await shoot(w, game.querySelector('.pt-frame')?.getBoundingClientRect() ?? null, ui.s.ask?.frame ?? 'plain'); photo = c; },
    };
    Object.assign(s, { cakeAt, flames, table }); let done = false; try { await f(s as Stage & Extra); done = true; } catch (e) { if (e !== QUIT) console.error(e); } if (gone) { for (const b of bin) b.dispose(); return; }
    on = false; stopIt = null; answer = null; drag = null; for (const g of ends) g(); for (const g of ticks) extra.splice(extra.indexOf(g), 1); for (const o of hands.values()) kit.drop(o); for (const q of everyone()) { q.doll.give(null); q.doll.lookAt(null); q.gait = 'walk'; moves.delete(q); leans.delete(q); straight(q); if (q.sitting) q.stand(); if (!q.walking && q.doll.pose !== 'cheer') q.act('idle', 0.01); if (!can(q.x, q.z)) { const x = near(p.grid, [q.x, q.z], (a, b) => can(a, b)); q.put(x); } } for (const o of junk) kit.drop(o); for (const b of bin) b.dispose();
    if (done || n === 0) played.add(id); w.focus = null; w.grab = null; w.busy = false; ui.set({ phase: 'party', ask: null }); hint = Math.max(hint, 16); for (const g of guests) g.t = 0.6 + Math.random() * 2;
  }

  // ---------- coming and going ----------
  function ring(): void { for (const [f, x] of [[880, 0], [698, 0.32]] as const) tone(f, f, 0.6, 0.1, 'triangle', x); }
  const opened = (): void => { if (come !== door) return; sfx.door(); front.shell.door = 1; kit.later(1.5, () => { front.shell.door = 0; }); };
  async function arrive(g: Guest, i: number): Promise<void> {
    const { q } = g; const side = i % 2 ? 0.45 : -0.1; const at = near(p.grid, [come[0] + side, come[1] + 0.05], (x, z) => can(x, z)); q.put(at, come === door ? 0 : me.x > at[0] ? 90 : -90); w.add(q); detail(q.doll.group, false, heavy > 205e3 ? 2 : heavy ? 1.35 : plan.who.length > 4 ? 1.05 : 0.8); q.doll.group.rotation.order = 'YXZ'; q.pace = 2.2; guests.push(g); g.t = 1e6; g.spot = at;
    const pot = kind === 'potluck' ? dishes[i] : undefined; const plate = pot ? free.shift() : undefined; const two: [string, string] = [[col[1]!, '#ffd95e'], ['#ff8fb8', '#fff3f8'], ['#8fc6f5', '#ffffff'], ['#b9aefc', '#ffd95e'], [col[0]!, '#ff5a92'], ['#8fd8b8', '#ffffff']][i % 6] as [string, string]; const gift = !plate && (i < 3 || t.brings === 'gift'); const o = kit.make(pot && plate ? dish(pot) : gift ? present(...two) : t.brings === 'flowers' ? bouquet(two[0], '#ffffff') : [...drink(i)]); o.removeFromParent(); if (plate) { o.scale.setScalar(0.8); o.position.set(-0.06, 0.02, 0.1); const all = new THREE.Group(); all.add(o); kit.keep(all, stash); all.removeFromParent(); q.doll.give(all); } else { if (gift) o.position.set(-0.05, -0.05, 0.08); const all = new THREE.Group(); all.add(o); kit.keep(all, stash); all.removeFromParent(); q.doll.give(all); }
    if (t.big === 'cake') { const c = kit.make(hat(two[0], two[1])); c.removeFromParent(); g.hat = c; } w.say(q, HELLO[(i + seed) % HELLO.length]!, 2); q.act('wave', 0.9); await kit.pause(0.8); if (gone || over) return;
    const mine = airy(can, [area], doors, taken(g), { at: [me.x + (i % 2 ? 1.1 : -1.1), me.z], far: 2.8, pull: 0.8 }) ?? standing(can, area, [], 1, [me.x, me.z], 0.45, taken(g), 6)[0] ?? at; g.spot = mine; await go(q, mine, 6); if (gone || over) return; q.face(me.x, me.z); if (!w.busy && !me.walking && !me.sitting) { me.face(q.x, q.z); me.act(i % 2 ? 'cheer' : 'wave', 1.2); } fx.burst([(q.x + me.x) / 2, 1.5, (q.z + me.z) / 2], { n: 7, up: 0.9, out: 0.4, fall: 0.3, cols: ['#ff5a92', '#ffb3d1'], size: 0.07 }); sfx.pop(); cheer(3); await kit.pause(1); if (gone || over) return;
    q.doll.give(null); if (pot && plate) { o.removeFromParent(); kit.drop(o); put(dish(pot), plate, pot); w.say(q, ['yum', 'heart'], 1.6); } else if (gift && pile) { const [x, z, y] = [[0, 0, 0], [0.27, 0.05, 0], [0.12, 0.24, 0], [-0.17, 0.22, 0], [0.13, 0.08, 0.17], [0.05, 0.14, 0.17]][boxes++ % 6] as [number, number, number]; const b = kit.make(present(...two), p.built.root, [pile[0] + x, y, pile[1] + z]); b.rotation.y = i * 0.7; fx.jump(b, 0.3); gifts.push(b); g.box = { o: b, item: '', cols: two }; kit.drop(o); } else kit.drop(o); g.t = 0.3;
  }
  const stash = new THREE.Group(); const gifts: THREE.Object3D[] = [];

  // ---------- the evening ----------
  async function run(): Promise<void> {
    while (w.busy || !p.people) { await kit.pause(0.15); if (gone) return; } if (!main.holds(me.x, me.z)) { const to = near(p.grid, [main.at.x + main.room.spawn[0], main.at.z + main.room.spawn[1]]); await w.blink(() => { me.stand(); me.put(to, 0); h.home.now = main; }); if (gone) return; }
    if (timed) w.setTime(t.time!); music.tune(t.tune); reach(); const n = Math.min(6, (big ? 1 : 0) + dishes.length + 1);
    /* A home that is full of lovely things already needs fewer of them. */ const full = w.stage.renderer.info.render.triangles > 185e3;
    decor = decorate(w, p, main, full ? [] : next, kit, { all: h.rooms, fest: full ? { ...fest, steps: fest.steps.map(({ n: _, ...s }) => s) } : fest, n, ...(t.lights ? { lights: t.lights } : {}), runway: t.big === 'runway', ball: t.id === 'disco' || t.id === 'karaoke' || t.id === 'fashion' }); if (!p.grid.free(me.x, me.z)) me.put(near(p.grid, [me.x, me.z]), 0); reach(); w.say(me, [t.id === 'holiday' ? coming.pic : t.pic, 'heart'], 2.4); if (!me.sitting && !me.walking) me.act('cheer', 1.6);
    const far = standing(can, area, doors, 60, decor.mid, 0.3, [], 9).filter((q) => Math.min(q[0] - area.x0, area.x1 - q[0], q[1] - area.z0) < 0.75 && decor!.plates.every((x) => Math.hypot(x.at.x - q[0], x.at.z - q[1]) > 0.7)).sort((a, b) => Math.hypot(a[0] - come[0], a[1] - come[1]) - Math.hypot(b[0] - come[0], b[1] - come[1])); pile = far.find((q) => { p.grid.block(q[0] + 0.05, q[1] + 0.1, 0.4, 0.35, 0, 0.1); const c = around(p.grid, near(p.grid, decor!.mid)); if (c(...near(p.grid, come))) return true; main['ground'](); decor!.block(); return false; }) ?? null; if (pile) { const q = pile; decor.also = () => p.grid.block(q[0] + 0.05, q[1] + 0.1, 0.4, 0.35, 0, 0.1); }
    kit.later(1.2, setTable); await decor.up(); if (gone || over) return; { const n = w.stage.renderer.info.render.triangles; heavy = n > 150e3 ? n : 0; } if (heavy) detail(me.doll.group, false, heavy > 205e3 ? 1.2 : 0.7); reach();
    ui.set({ phase: 'dress', ask: { pics: ['hanger'], text: t.dress, opts: [{ id: 'wear', pic: 'hanger', label: 'Get dressed' }, { id: 'open', pic: 't-doorbell', label: 'Open the door', go: true }] } });
    for (;;) { const a = await new Promise<string>((r) => { answer = r; }); if (gone || over) return; if (a === 'open') break; w.sheet('wardrobe'); } answer = null; ui.set({ phase: 'door', ask: { pics: ['pt-party'], text: 'Here they come' } });
    const all = await Promise.all(making); if (gone || over) return; const l = all.filter((g): g is Guest => !!g); if (!l.length) { void bye(); return; }
    for (let i = 0; i < l.length; i += 2) { ring(); if (!i) w.say(me, ['bell'], 1.2); await kit.pause(0.9); if (gone || over) return; opened(); const two = l.slice(i, i + 2); const done = two.map((g, k) => kit.pause(k * 0.7).then(() => (gone || over ? undefined : arrive(g, i + k)))); await Promise.race([Promise.all(done), kit.pause(l.length > 2 ? 3.6 : 9)]); if (gone || over) return; }
    for (const g of l) if (g.t > 1e5) kit.later(3, () => { if (g.t > 1e5) g.t = 0.4; }); if (g0(l)) { const got = presents(allItems(store.get().rooms), Math.min(2, Math.max(1, l.filter((g) => g.box).length)), seed); l.filter((g) => g.box).slice(0, got.length).forEach((g, i) => { g.box!.item = got[i]!; }); } for (const g of l) if (g.hat) { ((g.q.doll as unknown as { head: { group: THREE.Group } }).head.group).add(g.hat); g.hat.position.set(0.02, 0.21, -0.01); g.hat.scale.setScalar(1.25); g.hat.rotation.set(-0.12, 0, -0.16); }
    ui.set({ phase: 'party', ask: null }); sfx.sparkle(); cheer(4, true); confetti([decor.mid[0], 2, decor.mid[1]], 50);
  }
  const g0 = (l: Guest[]): boolean => l.length > 0;

  /** Everything she gets, at once and only once. However she leaves, nothing is lost. */
  function settle(): EndCard {
    settled = true; const s = store.get(); const who = guests.length ? guests.map((g) => g.id) : plan.who; const x = thanks(s, t.id, guests.length, played.size); const giving = guests.filter((g) => g.box?.item); if (!giving.length && guests.length) giving.push(...guests.slice(0, 1)); const names = giving.map((g, i) => ({ item: g.box?.item || presents(allItems(s.rooms), 1, seed + i)[0]!, from: g.id })); if (guests.length) owed.push(...names.map((q) => ({ ...q, col: seed % 3 })));
    store.set({ ...(s.plan === S0.plan && { plan: null }), ...(guests.length ? { parties: counted(s.parties, t.id) } : {}) }); if (guests.length) { for (const g of guests) w.life.befriend({ id: g.id, p: g.q } as unknown as Neighbour, x.points); store.earn(x.coins, x.stars); } let full = false; if (photo) { if (store.get().album.length < MAX_PHOTOS) store.set({ album: [...store.get().album, photo] }); else full = true; }
    return { faces: who.map((id) => ({ id, points: guests.length ? x.points : 0 })), coins: guests.length ? x.coins : 0, stars: guests.length ? x.stars : 0, photo, full, got: guests.length ? names : [], keep: (decor?.items ?? []).filter((i) => ITEMS[i.item]!.place !== 'rug' && !['party-lights', 'balloons'].includes(i.item)).slice(0, 3).map((i) => i.item), kept: null };
  }
  async function bye(): Promise<void> {
    if (settled) return; ui.set({ phase: 'bye', ask: { pics: ['hand', 'heart'], text: 'Bye-bye!' }, hot: null }); w.busy = true; if (me.sitting) me.stand(); me.halt(); if (!photo && guests.length) { for (const g of guests) leaveSeat(g); for (const q of everyone()) { q.halt(); q.faceAngle(0); q.act('wave', 1.4); } await kit.pause(0.5); if (gone) return; } if (!photo && guests.length) photo = await shoot(w, null, 'white').catch(() => null); if (gone) return; const card = settle(); music.duck(2); for (const g of guests) { leaveSeat(g); g.q.halt(); g.pair = null; g.spot = null; g.t = 1e6; } reach();
    const by = near(p.grid, [come[0] + (come[0] > main.at.x ? -0.95 : 0.95), come[1] + 0.35], (x, z) => can(x, z)); await go(me, by, 5); if (gone) return; me.face(...come);
    const out = async (g: Guest, i: number): Promise<void> => { const { q } = g; const wait = near(p.grid, [by[0] + (come[0] > main.at.x ? 0.6 : -0.6) + (i % 2) * 0.3, by[1] + 0.45], (x, z) => can(x, z)); q.pace = 3; await go(q, wait, 5); if (gone) return; q.face(me.x, me.z); q.act('wave', 1.1); w.say(q, ['s-hug', 'heart'], 1.3); me.face(q.x, q.z); me.act('wave', 1.1); sfx.pop(); await kit.pause(1); if (gone) return; await go(q, near(p.grid, come), 4); if (gone) return; opened(); q.faceAngle(180); await kit.pause(0.35); if (gone) return; if (g.hat) { g.hat.removeFromParent(); kit.drop(g.hat); } detail(q.doll.group, true); w.remove(q); guests.splice(guests.indexOf(g), 1); };
    const last = [...guests]; const outs = last.map((g, i) => kit.pause(i * 1.5).then(() => (gone ? undefined : out(g, i)))); if (dog) { const d = dog; d.go(p.grid, near(p.grid, come), 2.4, () => { d.sound(); }); } await Promise.race([Promise.all(outs), kit.pause(4 + last.length * 2.6)]); if (gone) return; for (const g of [...guests]) { detail(g.q.doll.group, true); w.remove(g.q); } guests.length = 0; if (dog) { const d = dog; dog = null; const i = w.pets.all.indexOf(d); if (i >= 0) w.pets.all.splice(i, 1); d.doll.group.removeFromParent(); d.doll.dispose(); }
    w.busy = false; if (last.length) await tidy(); if (gone) return; ui.set({ phase: 'end', ask: null, end: card }); w.busy = true; sfx.star(); music.tune(null);
    for (;;) { const a = await new Promise<string>((r) => { answer = r; }); if (gone) return; if (a.startsWith('keep:')) { const k = a.slice(5); const c = ui.s.end!; ui.set({ end: { ...c, kept: c.kept === k ? null : k } }); sfx.pop(); continue; } break; } finish();
  }
  /** A last hands-on moment: swipe, and the paper and cups fly into a bag. She can leave it as well. */
  async function tidy(): Promise<void> {
    reach(); const l = standing(can, area, [], 90, decor!.mid, 0.33, [], 5).sort((a, b) => hash(`${a}`) - hash(`${b}`)).slice(0, 14).map((q, i) => { const o = kit.make(i % 3 === 0 ? [{ s: 'cyl', d: [0.035, 0.09, 0.045], c: ['#ff8fae', '#ffc45c', '#a8dc8f'][i % 3]!, n: 12 }, { s: 'cyl', d: [0.004, 0.1], p: [0.01, 0.05, 0], e: [0, 0, -14], c: '#ffffff', n: 5 }] : i % 3 === 1 ? [{ s: 'torus', d: [0.06, 0.012], p: [0, 0.02, 0], e: [80, 0, 0], c: col[i % 3]!, n: 14 }, { s: 'torus', d: [0.045, 0.011], p: [0.05, 0.02, 0.03], e: [96, 0, 0], c: '#ff8fb8', n: 12 }] : [0, 1, 2, 3, 4].map((k): Part => ({ s: 'box', d: [0.05, 0.004, 0.03], p: [Math.cos(k * 1.3) * 0.08, 0.004, Math.sin(k * 1.3) * 0.07], e: [0, k * 40, 0], c: ['#ff5a92', '#ffd95e', '#8fe0ff', '#cdb1ff'][k % 4]!, r: 0 })), p.built.root, [q[0], 0.01, q[1]]); if (i % 3 === 0) { o.rotation.z = 1.5; o.position.y = 0.045; } o.rotation.y = i; return o; }); if (l.length < 4) { for (const o of l) kit.drop(o); return; }
    let left = l.length; const total = left; ui.set({ phase: 'play', ask: { pics: ['finger'], text: 'Swipe it clean', k: 0, opts: [{ id: 'leave', label: 'Skip' }] } }); w.busy = true; w.grab = grab; let end: () => void = () => {}; const all = new Promise<void>((r) => { end = r; answer = () => r(); stopIt = () => r(); }); const v = new THREE.Vector3();
    const wipe = (x: number, y: number): void => { const c = w.stage.canvas; for (const o of [...l]) { v.copy(o.position).project(w.cam); if (Math.hypot((v.x + 1) / 2 * c.clientWidth - x, (1 - v.y) / 2 * c.clientHeight - y) > 46) continue; l.splice(l.indexOf(o), 1); left--; const a = o.position.clone(); sfx.whoosh(); kit.play(0.5, (k) => { o.position.lerpVectors(a, v.set(me.x, 0.9, me.z), k * k).y += Math.sin(k * Math.PI) * 0.6; o.rotation.x += 0.2; o.scale.setScalar(1 - k * 0.6); }, () => { kit.drop(o); sfx.pop(); }); ui.set({ ask: { ...ui.s.ask!, k: 1 - left / total } }); if (!left) { sfx.sparkle(); me.act('cheer', 1.6); kit.later(0.9, end); } } }; drag = { start: wipe, move: (_x, _y, x, y) => wipe(x, y), tap: wipe };
    await all; if (gone) return; for (const o of l) kit.drop(o); drag = null; answer = null; stopIt = null; w.grab = null; w.busy = false;
  }
  /** Her room is as it was. */
  function finish(): void {
    if (over) return; const keep = ui.s.end?.kept; const kept = keep ? decor?.items.find((i) => i.item === keep) : undefined; over = true; w.busy = false; w.focus = null; w.grab = null; decor?.down(); for (const x of [...table.map((q) => q.o), ...gifts]) kit.drop(x); if (pile) main['ground'](); close(); if (timed && store.get().time === t.time) w.setTime(wasTime); sfx.sparkle();
    let r = main.state; if (kept) { const at = autoPlace(main.room, r, ITEMS, ITEMS[kept.item]!); if (at) r = { ...r, items: [...r.items, { id: newId(), item: kept.item, col: kept.col, ...at }] }; else owed.push({ ...kept, from: '' }); }
    if (owed.length) { const pack = owed.splice(0).map((q): Placed => ({ id: newId(), item: q.item, col: q.col, rot: 0, x: 0, y: 0, z: 0 })); const at = autoPlace(main.room, r, ITEMS, ITEMS['moving-box']!); r = { ...r, items: [...r.items, { id: `parcel${newId()}`, item: 'moving-box', col: 0, rot: 0, x: at?.x ?? 0, y: 0, z: at?.z ?? main.room.d / 2 - 0.45, pack }] }; } if (r !== main.state) main.apply(r, false); w.say(me, ['heart', 'home'], 2.4); me.act('cheer', 1.5);
  }
  const close = (): void => { solo(); game.classList.remove('partying', 'pt-solo', 'pt-over'); unmount(); music.tune(null); me.doll.group.rotation.order = 'XYZ'; detail(me.doll.group, true); dim = dimTo = 0; w.scene.onBeforeRender = w.scene.onAfterRender = () => {}; };
  p.leave(() => { gone = true; if (over) return; over = true; stopIt?.(); decor?.down(true); if (!settled && guests.length) settle(); if (settled && owed.length) void sendHome(owed.splice(0).map(({ item, col: c }) => ({ item, col: c }))); else if (!settled && store.get().place !== p.def.id && store.get().plan === S0.plan) store.set({ plan: null }); if (timed && store.get().time === t.time) store.set({ time: wasTime }); for (const g of guests) detail(g.q.doll.group, true); for (const m of making) void m.then((g) => { if (g && !guests.includes(g)) g.q.doll.dispose(); }); me.doll.lookAt(null); close(); });

  /** One word from any button. */
  function press(id: string): void {
    if (gone || over) return; if (id === 'x') { stopIt?.(); return; } if (answer) { const f = answer; f(id); return; } if (ui.s.phase === 'menu' && (id === 'menu' || id === 'back')) { sfx.tap(); ui.set({ phase: 'party' }); return; } if (ui.s.phase !== 'party' && ui.s.phase !== 'menu') return;
    if (id === 'music') { const n = (ui.s.song + 1) % 6; ui.set({ song: n }); music.tune(n); sfx.shuffle(); w.say(me, [['s-dance', 's-heart', 'k-mirrorball', 's-shades', 'coffee', 's-moon'][n]!, 'music'], 1.7); const k = again('music'); ui.set({ mood: lift(ui.s.mood, 5, k) }); for (const g of guests) if (!g.q.sitting && !g.q.walking && g.t > 0) { g.q.act('dance', 2.6); g.t = 3; } if (!me.walking && !me.sitting) me.act('dance', 2.4); return; }
    if (id === 'menu') { sfx.tap(); ui.set({ phase: 'menu' }); return; } if (id === 'bye') { sfx.pop(); void bye(); return; } if (id in GAME) { sfx.pop(); void play(id as GameId); }
  }
  void run();
}
/** What only a few games look at. */
export interface Extra { cakeAt: THREE.Vector3 | null; flames: THREE.Object3D[]; table: { o: THREE.Object3D; at: THREE.Vector3; id: string }[] }
