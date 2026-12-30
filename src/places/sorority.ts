import { sfx, tone } from '../audio/sfx';
import { HOMES, isMine } from '../game/homes';
import { store } from '../store';
import { RoomBar } from '../world/sorority/bar';
import { formal, movie, photo, porch, PORCH_AT, porchNow, porchParts, steps } from '../world/sorority/fun';
import { Mirrors } from '../world/sorority/mirror';
import { House, onStairs, type RoomId } from '../world/sorority/rooms';
import { asked } from '../world/sorority/ask';
import { KEPT } from '../world/sorority/bakes';
import { helped, sale } from '../world/sorority/sale';
import { secret } from '../world/sorority/secret';
import { REST, Stage, type Choice } from '../world/sorority/stage';
import { bidDay, big, bracelet, ready, sing, sister, snacks, tour } from '../world/sorority/welcome';
import { host, HOSTS, type Sis } from '../world/sorority/who';
import type { PlaceCode } from '../world/world';

/** Starlight House on the campus of Maple Hill: the rooms, the people, and what they do together. */
const code: PlaceCode = (w, p) => {
  const h = new House(w, p); const glass = new Mirrors(w, p); for (let i = 0; i < 4; i++) glass.hang('dressing', -2.38 + i * 0.92, 0.99, 0.78, 1.34, -2.704, 'arch'); glass.hang('foyer', 0.05, 1.33, 0.56, 0.56, -2.745, 'oval'); glass.hang('living', 2.35, 1.56, 0.89, 1.22, -2.712, 'arch');
  const s = new Stage(w, p, h);
  // The porch wears what she chose.
  let deck = s.g.make(porchParts(porchNow())); deck.position.set(...PORCH_AT); const dress = (id: string): void => { s.g.drop(deck); deck = s.g.make(porchParts(id)); deck.position.set(...PORCH_AT); };

  // What came of the bake sales stays in the front garden.
  const there = new Set<string>(); const keep = (): void => { for (const c of helped()) if (!there.has(c.id)) { there.add(c.id); const k = KEPT[c.id]; s.g.make(k.parts()).position.set(...k.at); p.grid.block(k.at[0], k.at[2], k.size[0], k.size[1]); } }; keep();

  // Up and down the curved stairs.
  const climb = (up: boolean): void => s.run('stairs', async () => {
    if (up) { await s.walk(w.me, [1.85, 1.35], -60); s.look([0.6, 2.0, 0], 5, { pitch: 8, wide: 4.8, ease: 3 }); await s.climb([w.me], true); await s.blink(() => { w.me.put([22.6, -1.9], 20); s.free(); }); } else { await s.walk(w.me, [22.45, -2.05], 180); const t = onStairs(1); await s.blink(() => { w.me.sit(t.at, t.face + 180); w.me.doll.seated = false; s.look([0.6, 2.0, 0], 5, { pitch: 8, wide: 4.8, ease: 20 }); }); await s.climb([w.me], false); w.me.put([1.6, 1.6], 0); s.free(); }
  }, false);
  p.on('up', () => climb(true)); p.on('down', () => climb(false));
  // The banister is the quick way down.
  p.on('rail', () => s.run('rail', async () => { const { me } = w; const t = onStairs(1, 0.52); await s.blink(() => { me.sit(t.at, t.face + 180); s.look([0.6, 2.0, 0], 5, { pitch: 8, wide: 4.8, ease: 20 }); }); w.say(me, ['wow'], 1); tone(300, 1200, 1.3, 0.06, 'sine'); await s.tween(1.5, (k) => { const u = 1 - k * k; const q = onStairs(u, 0.52); me.sit([q.at[0], u * 2.82 + 0.62, q.at[2]], q.face + 90); }); me.put([1.7, 1.7], 0); me.doll.pose = 'cheer'; sfx.star(); s.confetti([1.7, 1.4, 1.7], 30); s.g.fx.secret('so-banister', [1.7, 1.8, 1.7]); await s.wait(1.1); s.free(); }, false));

  const upstairs = (id: RoomId): boolean => id === 'dressing';
  const visit = (id: RoomId): void => { if (s.on || w.busy || h.now === id) return; const to = REST[id]; if (upstairs(id) || upstairs(h.now) || Math.abs(w.me.x - to[0]) > 12) s.run('room', async () => { await s.blink(() => { w.me.put(to, 0); }); }, false); else w.me.go(p.grid, to); };

  const ACTS: Record<string, () => Promise<unknown>> = { tour: () => tour(s), bead: () => bracelet(s), board: () => snacks(s), song: () => sing(s), bid: () => bidDay(s), movie: () => movie(s), step: () => steps(s), formal: () => formal(s), photo: () => photo(s), porch: () => porch(s, dress), sale: () => sale(s, keep), secret: () => secret(s) };
  const LIST: [string, string, string][] = [['sale', 'so-sale', 'Bake sale'], ['secret', 'so-secret', 'Secret sister'], ['tour', 'so-tour', 'House tour'], ['bead', 'so-bead', 'Bracelets'], ['board', 'so-board', 'Snack board'], ['song', 'so-song', 'Sing'], ['movie', 't-popcorn', 'Movie night'], ['step', 'so-step', 'Step dance'], ['formal', 'so-gown', 'Formal'], ['photo', 'camera', 'Photo'], ['porch', 'so-porch', 'Porch']];
  const bid = (): boolean => ready() && !sister();
  const play = async (id: string): Promise<void> => { await ACTS[id]!(); if (id !== 'bid' && bid() && !store.did('so:told')) { store.once('so:told'); s.free(); await s.say('so-dot', 'There is a letter here with your name on it. Come and find me!', ['so-letter', 'heart']); } };
  const together = (): void => s.run('together', async () => { const l: Choice[] = LIST.map(([id, pic, label]) => ({ id, pic, label, ok: store.did(`so:${id}`) })); if (bid()) l.unshift({ id: 'bid', pic: 'so-letter', label: 'The letter', hot: true }); await play(await s.pick(l)); });
  const bar = new RoomBar(w, visit, together); p.leave(() => bar.gone()); let sheet = false; p.each(() => { sheet = w.busy; bar.step(h.now, !s.on && !sheet && !w.focus, bid() || !store.did('so:tour')); });

  p.on('movie', () => s.run('movie', () => play('movie'))); p.on('photo', () => s.run('photo', () => play('photo'))); p.on('sale', () => s.run('sale', () => play('sale'))); p.on('secret', () => s.run('secret', () => play('secret')));
  // Each of them: a tap says something, and offers what she likes best.
  const said = new Map<Sis, number>(); const pinned = new Map<Sis, string>();
  const signs = (): void => { for (const q of HOSTS) { const icon = q.id === 'so-dot' && bid() ? 'so-letter' : q.pic; if (pinned.get(q.id) === icon) continue; pinned.set(q.id, icon); const front = Math.max(-1.0, q.z + (q.y === undefined ? 0.75 : 0.95)); p.tap({ id: q.id, label: q.name, icon, at: [q.x, q.y ? q.y - 0.2 : 0, q.z], box: [0.75, q.y ? 1.35 : 1.65, 0.6], act: 'sister', stand: q.id === 'so-priya' ? [q.x, 0.75] : q.id === 'so-dot' ? [q.x - 0.3, 0.8] : [q.x + (q.id === 'so-yuki' ? 0.7 : 0.35), front] }); } mine(); };
  // The white door upstairs is hers once she is a sister.
  const own = p.def.taps.find((t) => t.id === 'mine')!; const hers = (): boolean => isMine(HOMES.find((q) => q.id === 'starlight')!, store.get()); let locked = false; const mine = (): void => { if (hers() === !locked) return; locked = !locked; if (locked) p.untap('mine'); else p.tap(own); };
  p.on('sister', (t) => { const id = t.id as Sis; const me = host(id); if (id === 'so-dot' && bid()) { s.run('bid', () => play('bid')); return; } s.run('chat', async () => {
    const q = s.who(id); if (me.y === undefined) q.face(w.me.x, w.me.z); w.me.face(me.x, me.z); q.doll.pose = me.y === undefined ? 'wave' : 'laugh'; const n = said.get(id) ?? 0; said.set(id, n + 1); s.look([(w.me.x + me.x) / 2, (me.y ?? 0) + 0.95, (w.me.z + me.z) / 2], 2.5, { pitch: 9 }); const own = big() === id && n % 3 === 0;
    await s.say(id, own ? 'There is my little sister! Sit, talk, eat. In any order.' : me.chat[n % me.chat.length]![0], own ? ['heart', 'so-star'] : me.chat[n % me.chat.length]![1]); s.hush(); const act = LIST.find((l) => l[0] === me.act)!; const a = await s.pick([{ id: act[0], pic: act[1], label: act[2], hot: true }, { id: 'more', pic: 'heart', label: 'Chat' }, { id: 'bye', pic: 'hand', label: 'Bye' }]);
    if (a === 'bye') { q.doll.pose = 'wave'; w.me.doll.pose = 'wave'; await s.wait(0.9); return; } if (a === 'more') { const c = me.chat[(n + 1) % me.chat.length]!; said.set(id, n + 2); await s.say(id, c[0], c[1]); sfx.giggle(); w.me.doll.pose = 'laugh'; await s.wait(1); return; } await play(a);
  }); });
  s.after = signs; signs();
  // Gerald the piano answers when he is touched.
  let song = 0; p.on('gerald', () => { const l = [[60, 64, 67], [62, 65, 69], [59, 62, 67], [60, 67, 72]][song++ % 4]!; l.forEach((m, i) => { const f = 440 * 2 ** ((m - 69) / 12); tone(f, f, 0.8, 0.09, 'triangle', i * 0.13); }); w.say(w.me, ['note', 'heart'], 1.4); s.g.fx.jump(p.built.props.get('piano'), 0.04); if (song === 4) s.g.fx.secret('so-gerald', [-10.9, 1.6, -1.6]); });

  // The noticeboard on the lawn can send her here for one thing.
  const first = asked(); if (first) { const go = (): void => { if (w.place !== p || s.on) return; if (w.busy) { s.g.later(0.3, go); return; } s.run(first, () => play(first)); }; s.g.later(0.6, go); }
  void s.bring().then(() => { if (w.place !== p || s.on || first || store.did('so:tour') || !s.folk.size) return; const hello = (): void => { if (w.place !== p) return; if (w.busy || h.now !== 'foyer') { s.g.later(0.4, hello); return; } if (s.on || w.focus) return; s.run('hello', async () => { const q = s.who('so-tess'); w.me.face(q.x, q.z); q.face(w.me.x, w.me.z); q.doll.pose = 'wave'; s.look([0.1, 1.15, 0.9], 2.9, { pitch: 9, wide: 3 }); await s.say('so-tess', 'You came! I am Tess. Welcome to Starlight House.', ['so-signs', 'heart']); s.hush(); if (await s.pick([{ id: 'tour', pic: 'so-tour', label: 'Tour, please', hot: true }, { id: 'look', pic: 'eyes', label: 'Look around' }]) === 'tour') await play('tour'); else await s.say('so-tess', 'Open every door. The squeaky one is fine, it just talks a lot.', ['door', 'laugh']); }); }; hello(); });
  if (import.meta.env.DEV) (window as unknown as { so: unknown }).so = { h, s, play, run: (id: string) => s.run(id, () => play(id)) };
};
export default code;
