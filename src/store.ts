import { useSyncExternalStore } from 'react';
import { SAVE_KEY } from './config';
import { History } from './game/commands';
import { fitDesigns, freshName, keepDesigns, MAX_DESIGNS, nextId, rename, without, type Design, type Draft } from './game/design';
import { START, type Look } from './game/look';
import { garment, wear, type Garment, type Outfit, type Slot, type Worn } from './game/outfit';
import { breedOf, fitHorse, fitLook, MAX_HORSES, nextHorse, type Horse, type HorseLook } from './game/horses';
import { carDef, fitCar, lookOf, MAX_CARS, nextCar, type Car, type CarLook } from './game/cars';
import { fitPieces, freshPiece, herPieces, keepPieces, MAX_PIECES, nextPiece, renamed, takeOut, type Piece, type PieceDraft } from './game/pieces';
import { MAX_OUTFITS, MAX_PEOPLE, newPerson, openSave, type SaveFile, type Someone } from './game/save';

const read = (): string | null => { try { return localStorage.getItem(SAVE_KEY); } catch { return null; } };
let state: SaveFile = openSave(read());
const history = new History<{ look: Look; outfit: Outfit }>();
const subs = new Set<() => void>();
let timer = 0;
let group = '';

export function saveNow(): void {
  clearTimeout(timer);
  timer = 0;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch { /* storage is full or blocked: play on */ }
}
function set(next: Partial<SaveFile>): void {
  state = { ...state, ...next };
  for (const f of subs) f();
  if (!timer) timer = window.setTimeout(saveNow, 400);
}
const person = (patch: Partial<Someone>): void => set({ people: state.people.map((p, i) => (i === state.cur ? { ...p, ...patch } : p)) });
const now = (): { look: Look; outfit: Outfit } => ({ look: store.look, outfit: store.me.outfit });
addEventListener('pagehide', saveNow);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });

export const store = {
  get: (): SaveFile => state,
  sub: (f: () => void): (() => void) => { subs.add(f); return () => subs.delete(f); },
  get look(): Look { return state.people[state.cur]!.look; },
  /** Changes sharing a `drag` name become one undo step, so a slider undoes in one tap. */
  wear(look: Look, drag = '', clothes?: Outfit): void {
    const outfit = clothes ?? store.me.outfit;
    if (JSON.stringify([look, outfit]) === JSON.stringify([store.look, store.me.outfit])) return;
    if (!drag || drag !== group) history.push(now());
    group = drag;
    person({ look, outfit });
  },
  endDrag(): void { group = ''; },
  undo(): void { const l = history.undo(now()); group = ''; if (l) person(l); },
  redo(): void { const l = history.redo(now()); group = ''; if (l) person(l); },
  finish(name: string, pic: string): void { person({ name: name.trim().slice(0, 16), pic }); set({ made: true }); history.clear(); saveNow(); },
  show(i: number): void { if (state.people[i]) { history.clear(); set({ cur: i }); } },
  add(look: Look = { ...START }, outfit?: Outfit): boolean {
    if (state.people.length >= MAX_PEOPLE) return false;
    history.clear();
    set({ people: [...state.people, { ...newPerson(look), ...(outfit && { outfit }) }], cur: state.people.length });
    return true;
  },
  remove(i: number): void {
    if (state.people.length < 2) return;
    history.clear();
    const people = state.people.filter((_, k) => k !== i);
    set({ people, cur: Math.min(state.cur > i ? state.cur - 1 : state.cur, people.length - 1) });
    saveNow();
  },
  sound(on: boolean): void { set({ sound: on }); },
  /** Change anything else in the save: `store.set({ time: 'night' })`. */
  set,
  get me(): Someone { return state.people[state.cur]!; },
  /** Put something on, or take it off with null. The creator can undo it with `undo`; anywhere else, undo starts afresh. */
  dress(slot: Slot, w: Worn | null, undo = false): void { if (undo) { store.wear(store.look, '', wear(store.me.outfit, slot, w)); return; } history.clear(); person({ outfit: wear(store.me.outfit, slot, w) }); },
  outfit(o: Outfit): void { history.clear(); person({ outfit: { ...o } }); },
  keepOutfit(): void { person({ saved: [...store.me.saved, { ...store.me.outfit }].slice(-MAX_OUTFITS) }); },
  dropOutfit(i: number): void { person({ saved: store.me.saved.filter((_, k) => k !== i) }); },
  /** Work clothes from a locker: her own wait inside, and `ownClothes` brings them back exactly as they were. */
  workClothes(o: Outfit): void { history.clear(); person({ own: { ...store.me.outfit }, outfit: { ...o } }); },
  ownClothes(): void { const { own } = store.me; if (!own) return; history.clear(); person({ outfit: own, own: undefined }); },
  picture(pic: string): void { person({ pic }); },
  /** Keeps something she designed. With `id` it changes that one, and everybody who wears it changes too. */
  design(d: Draft, id = ''): Design | null {
    const { designs } = state; const old = designs.find((q) => q.id === id); if (!old && designs.length >= MAX_DESIGNS) return null;
    const auto = !old || old.name === freshName(designs, old, old.id); const made = fitDesigns([{ ...d, id: old?.id ?? nextId(designs), name: auto ? freshName(designs, d, id) : old.name }])[0]; if (!made) return null;
    const list = old ? designs.map((q) => (q === old ? made : q)) : [...designs, made]; const slot = garment.get(made.id)?.slot; keepDesigns(list);
    const again = (o: Outfit): Outfit => (slot && o[slot]?.id === made.id ? { ...o } : o); set({ designs: list, people: old ? state.people.map((p) => ({ ...p, outfit: again(p.outfit) })) : state.people }); return made;
  },
  /** Furniture from the studio: keeps a new design, or changes an old one everywhere it stands. Null when there is no room for more. */
  piece(d: PieceDraft, id = ''): Piece | null {
    const { pieces } = state; const old = pieces.find((q) => q.id === id && q.kind === d.kind); if (!old && herPieces(pieces).length >= MAX_PIECES) return null; const rest = pieces.filter((q) => q !== old);
    const name = old && old.name !== freshPiece(rest, old) ? old.name : freshPiece(rest, d); const made = fitPieces([{ ...d, id: old?.id ?? nextPiece(pieces, d.kind), name }])[0]; if (!made) return null; const list = old ? pieces.map((q) => (q === old ? made : q)) : [...pieces, made]; keepPieces(list); set({ pieces: list }); return made;
  },
  namePiece(id: string, name: string): void { const pieces = state.pieces.map((p) => (p.id === id ? renamed(p, name) : p)); keepPieces(pieces); set({ pieces }); },
  /** `keep`: copies at home stay, only the design goes. Otherwise they are taken out, and what stood on them goes into a box. */
  dropPiece(id: string, keep: boolean): void { const rooms = keep ? state.rooms : takeOut(state.rooms, id); const pieces = keep ? state.pieces.map((p) => (p.id === id ? { ...p, gone: true as const } : p)) : state.pieces.filter((p) => p.id !== id); keepPieces(pieces); set({ pieces, rooms }); },
  nameDesign(id: string, name: string): void { const designs = state.designs.map((d) => (d.id === id ? rename(d, name) : d)); keepDesigns(designs); set({ designs }); },
  /** Removes a design. Whoever wears it changes into the plain shape first. */
  dropDesign(id: string): void {
    const d = state.designs.find((q) => q.id === id); if (!d) return; const own = (g: Garment): boolean => store.has(g.id, g.price); const off = (o: Outfit): Outfit => without(o, d, own);
    const people = state.people.map((p) => ({ ...p, outfit: off(p.outfit), saved: p.saved.map(off), ...(p.own ? { own: off(p.own) } : {}) })); const designs = state.designs.filter((q) => q !== d); keepDesigns(designs); history.clear(); set({ designs, people });
  },
  /** Money only ever goes down by choice. */
  earn(coins: number, stars = 0): void { set({ coins: state.coins + coins, stars: state.stars + stars }); },
  has: (id: string, price = 1): boolean => state.free || price === 0 || state.owned.includes(id),
  /** True if she now owns it. */
  buy(id: string, price: number): boolean {
    if (store.has(id, price)) return true;
    if (state.coins < price) return false;
    set({ coins: state.coins - price, owned: [...state.owned, id] });
    return true;
  },
  /** A new car in the color she chose, and it is the one she drives. Null when it costs too much or the garage is full. */
  buyCar(model: string, look: Partial<CarLook> = {}): Car | null {
    const { price } = carDef(model); const free = state.free; if (state.cars.length >= MAX_CARS || (!free && state.coins < price)) return null; const c = fitCar({ id: nextCar(state.cars), model, name: '', look: { ...lookOf(model), ...look } })!;
    set({ cars: [...state.cars, c], car: c.id, coins: state.coins - (free ? 0 : price) }); return c;
  },
  /** Change how a car looks. */
  tuneCar(id: string, look: Partial<CarLook>): void { set({ cars: state.cars.map((c) => (c.id === id ? fitCar({ ...c, look: { ...c.look, ...look } })! : c)) }); },
  nameCar(id: string, name: string): void { set({ cars: state.cars.map((c) => (c.id === id ? { ...c, name: name.trim().slice(0, 16) } : c)) }); },
  /** A new horse, and it is the one she rides. `gift` for the gentle one who became her friend. Null when it costs too much or her four stalls are full. */
  addHorse(look: HorseLook, gift = false, name = ''): Horse | null {
    const free = state.free || gift; const { price } = breedOf(look.breed); if (state.horses.length >= MAX_HORSES || (!free && state.coins < price)) return null; const h: Horse = { id: nextHorse(state.horses), name: name.trim().slice(0, 16), look: fitLook(look), love: gift ? 2 : 1, dust: 0 };
    set({ horses: [...state.horses, h], horse: h.id, coins: state.coins - (free ? 0 : price) }); return h;
  },
  /** Change how a horse is dressed, or how dusty and how fond of her it is. */
  tuneHorse(id: string, n: Partial<Omit<Horse, 'id' | 'look'>> & { look?: Partial<HorseLook> }): void { set({ horses: state.horses.map((h) => (h.id === id ? fitHorse({ ...h, ...n, name: (n.name ?? h.name).trim(), look: { ...h.look, ...n.look } })! : h)) }); },
  rideHorse(id: string): void { if (state.horses.some((h) => h.id === id)) set({ horse: id }); },
  /** Gives a car away. The next one in the garage becomes the one she drives. */
  dropCar(id: string): void { const cars = state.cars.filter((c) => c.id !== id); set({ cars, car: state.car === id ? cars[0]?.id ?? '' : state.car }); },
  did: (id: string): boolean => state.done.includes(id),
  /** True the first time only. */
  once(id: string): boolean { if (state.done.includes(id)) return false; set({ done: [...state.done, id] }); return true; },
  /** The whole save as text, and back again. */
  pack: (): string => { saveNow(); return JSON.stringify(state); },
  unpack(text: string): boolean {
    let ok = false; try { const r = JSON.parse(text) as { people?: unknown[]; v?: unknown } | null; ok = !!r && typeof r.v === 'number' && Array.isArray(r.people); } catch { /* not a save */ }
    if (ok) { history.clear(); set(openSave(text)); saveNow(); }
    return ok;
  },
  get canUndo(): boolean { return history.canUndo; },
  get canRedo(): boolean { return history.canRedo; },
};
export const useSave = (): SaveFile => useSyncExternalStore(store.sub, store.get);
