/** Plain data types. Nothing in src/game may import three.js, React or the DOM. */
import type { RoomKind } from './styles';
export type Vec3 = [number, number, number];

/** One rounded shape. `p` is the bottom-centre for solids, the centre for torus/tube/flat. */
export interface Part {
  s: 'box' | 'cyl' | 'cone' | 'ball' | 'dome' | 'cap' | 'torus' | 'lathe' | 'flat' | 'tube'
    | 'lock' | 'fan' | 'curls' | 'braid' | 'shell' | 'skirt' | 'halo' | 'puff' | 'arch' | 'drape' | 'fir' | 'swag' | 'bloom' | 'ribbon' | 'pillow' | 'gourd' | 'bat' | 'cloth';
  /** Size. Meaning depends on the shape (see view/shapes.ts). */
  d: number[];
  p?: Vec3;
  /** Rotation in degrees. */
  e?: Vec3;
  /** Colour: a slot letter (a, b, c, d), a palette name, or #hex. */
  c: string;
  /** Corner radius for boxes and cylinders. */
  r?: number;
  /** Mirror copies across x, z or both. */
  mir?: 'x' | 'z' | 'xz';
  /** Repeat: count, then step. */
  rep?: [number, number, number, number];
  /** Evenly spaced copies around the y axis. */
  ring?: number;
  /** Moving group this part belongs to. "glow" lights up; "screen" is a TV picture, "art" the picture of a poster. */
  g?: string;
  /** Points for lathe ([radius, y]) and tube ([x, y, z]). */
  pts?: number[][];
  /** Size of its print: 1 small, 2 medium, 3 large. */
  k?: 1 | 2 | 3;
  /** Named outline for "flat" and "pillow". */
  shape?: string;
  /** Second colour, for hair that fades towards the tips. */
  c2?: string;
  /** Extra scale around the origin, applied before rotation. */
  sc?: Vec3;
  /** Hair fan settings: azimuth and elevation in degrees, 0 is the face. On a dome, `az` keeps only that slice. */
  az?: [number, number];
  el?: [number, number];
  /** Hang down to this height, in head units. */
  len?: number;
  flare?: number;
  wave?: [number, number];
  sweep?: number;
  /** 0 is a pointed tip, 1 is cut blunt. */
  tip?: number;
  /** Count for hair; for plain shapes, the number of sides (fewer is lighter: 8 for small far things). A box with r 0 is the lightest of all. */
  n?: number;
  /** Pattern channel for clothes: 1 = top, 2 = bottom. */
  pat?: 1 | 2;
  /** Posters: only there when hung in one of these ways (words of `hung` with spaces between). */
  only?: string;
  /** Left out this time. */
  off?: boolean;
  /** What it is made of (furniture only). The colour stays `c`; the finish adds grain, veins, weave or shine. */
  f?: Finish;
}
/** Wood grain runs along x, y or z of the item. stripe, gingham, floral, leopard and checker print cream over `c`. */
export type Finish = 'woodx' | 'woody' | 'woodz' | 'marble' | 'travertine' | 'boucle' | 'linen' | 'velvet' | 'cane' | 'metal' | 'gloss' | 'leather' | 'tile' | 'fluted' | 'plush' | 'stripe' | 'gingham' | 'floral' | 'leopard' | 'checker' | 'smoke' | 'dots' | 'plaid' | 'zebra' | 'cabana' | 'damask' | 'houndstooth' | 'riverstone';

export type Place = 'floor' | 'small' | 'wall' | 'rug' | 'hang';
export type TapAction =
  | 'lamp' | 'tv' | 'open' | 'seat' | 'music' | 'eat' | 'spin' | 'wobble' | 'strum'
  | 'closet' | 'dispense' | 'type' | 'ring' | 'bloom' | 'read' | 'steam' | 'water' | 'pop' | 'fish' | 'snap' | 'unpack' | 'gaze' | 'candles';

export interface Seat { p: Vec3; pose: 'sit' | 'lie' | 'idle'; ry?: number }
export interface Surface { x: number; y: number; z: number; w: number; d: number }

export interface ItemDef {
  id: string;
  name: string;
  cat: string;
  styles: string[];
  place: Place;
  size: Vec3;
  /** Name of a colourway set in palette.json or colors-<name>.json. */
  cols: string;
  parts: Part[];
  /** Likes to stand with its back to a wall. */
  back?: boolean;
  /** Chairs may tuck under this. */
  under?: boolean;
  tuck?: boolean;
  surfaces?: Surface[];
  seats?: Seat[];
  tap?: TapAction;
  /** Light colour and height, for lamps. `r` 0: it burns, but is too small to light the room. */
  light?: { y: number; col?: string; r?: number };
  /** How moving groups open: axis, degrees, hinge. */
  hinge?: Record<string, { axis: 'x' | 'y' | 'z' | 'slide'; to: number; at: Vec3 }>;
  /** Coins, once per thing. Left out: free. */
  price?: number;
  /** Where her wardrobe opens when she uses it (`tap` closet): shoes, bags and so on. */
  opens?: string;
  /** Posters: how each color choice hangs. The picture is found by the thing's id in posters.json. */
  hung?: ('frame' | 'tape' | 'clip')[];
  /** Which tune a music maker plays. */
  tune?: number;
}

export type Rot = 0 | 1 | 2 | 3;
export type WallSide = 'back' | 'left' | 'right';

export interface Placed {
  id: string;
  item: string;
  col: number;
  rot: Rot;
  /** Floor: room position. Wall: x = distance along the wall, y = centre height. On another item: local to it. */
  x: number;
  y: number;
  z: number;
  wall?: WallSide;
  on?: string;
  /** Lamps lit, screens on. */
  lit?: number;
  /** What she changed herself, by color slot. See game/restyle.ts. */
  own?: Own;
  /** Put there by a one-tap holiday (its id). "Pack away" takes out exactly these. */
  fest?: string;
  /** In a moving box: what waits in it for a place. */
  pack?: Placed[];
}
/** Her own color and material for one color slot of a thing. "wood" follows the shape of each part; "mine-…" is a fabric she designed. */
export interface Dye { /** Color, #rrggbb. */ c?: string; f?: Finish | 'plain' | 'wood' | `mine-${string}`; /** Second color of a print. */ c2?: string; /** Size of a print: 1 small, 2 medium, 3 large. */ k?: 1 | 2 | 3 }
export type Slot = 'a' | 'b' | 'c' | 'd';
export type Own = Partial<Record<Slot, Dye>>;

/** `own`: her two colors, and her own pattern (walls, floor) or cloth (curtains). */
export interface SurfaceChoice { id: string; col: number; own?: { a?: string; b?: string; pat?: string; f?: Dye['f']; k?: 1 | 2 | 3 } }
export interface MovingBox { id: string; x: number; z: number; col: number; items: Placed[] }

export interface RoomState {
  wall: SurfaceChoice;
  floor: SurfaceChoice;
  window: SurfaceChoice;
  curtain: SurfaceChoice;
  door: SurfaceChoice;
  mood: SurfaceChoice;
  items: Placed[];
  /** How wide and deep the room was when it was saved, so everything can move along when a room is built anew. */
  size?: [w: number, d: number];
}
export type SurfaceKind = 'wall' | 'floor' | 'window' | 'curtain' | 'door' | 'mood';

/** What the house itself is like, apart from everything she can choose. */
export interface Arch {
  /** Openings between rooms have a round top, `casing` is the color of the edge round them. */ round?: boolean; casing?: string;
  /** The color of beams, and `f` what they are made of. */ trim?: string; f?: Finish;
  /** `n` beams, `size` high: with `out` they come that far out of the back wall, without it they run along it. */ beams?: { n: number; size: number; out?: number; c?: string };
  /** A big air duct along the back wall, in this color. */ duct?: string;
  /** Mouldings on the walls, a lighter shade of the wall she chose. */ panel?: boolean; /** How high the edge below the ceiling is. */ crown?: number;
  /** In a very high room: how high lamps hang, on long cords. */ hang?: number;
  /** More windows. They get the same kind, view and curtains as the first one. `x` is along the wall. */ windows?: { side: WallSide; x: number; y: number; w: number; h: number }[];
  /** A pointed roof over the room: side walls are only `eave` high, and the roof comes `out` over the back wall. `glass` for a greenhouse, else boards in color `c` inside and `top` outside. */ gable?: { eave: number; out: number; c?: string; top?: string; glass?: boolean };
  /** The window stands in a bay, `deep` metres out of the back wall, with a narrower window on each side and a cushioned seat in it (`c` is the cushion). */ bay?: { deep: number; c?: string };
  /** The color of skirting boards, edges and the front of the floor. */ edge?: string; /** Doors to the rooms behind: a door style and its two colors. */ leaf?: [style: string, a: string, b: string];
  /** Steel windows between two rooms. Both rooms list them. */ panes?: { side: 'left' | 'right'; x: number; y: number; w: number; h: number; c?: string }[];
}
export interface RoomDef {
  id: string;
  w: number; d: number; h: number;
  window: { x: number; y: number; w: number; h: number };
  door: { x: number; w: number; h: number };
  spawn: [number, number];
  /** Where its middle is, for homes with several rooms side by side. A window or door that is 0 wide is not there. */
  at?: [x: number, z: number];
  /** Outdoors, such as a balcony: a floor and railings, without walls, window, door or ceiling. */
  open?: { rails: ('back' | 'left' | 'right')[]; style: 'glass' | 'white' | 'gold' | 'picket' | 'bronze' | 'steel' | 'iron' | 'arcade' | 'rope' | 'tiled' | 'bamboo' };
  /** A fireplace that is part of this room: every look keeps it, in the stone that suits the style (`cols`, otherwise the first). A smaller fireplace of the look makes way for a low piece of its own, or for `else`. */
  hearth?: { i: string; at: [x: number, z: number]; cols: Record<string, number>; else: string };
  /** Openings in the side walls that lead to the next room: from z0 to z1, h high. */
  gaps?: { side: 'left' | 'right'; z0: number; z1: number; h: number }[];
  /** Doors in the back wall to rooms that are not next in line, such as a bathroom: the middle, how wide and high, and the id of the room behind it. */
  inner?: { x: number; w: number; h: number; to: string; /** Stairs behind a round opening, in place of a door. */ stairs?: 'up' | 'down' }[];
  /** The bones of a special home, drawn by view/architecture.ts. */
  arch?: Arch;
  /** Parts of the floor that stay free, in front of openings and where the pool is. Rugs stay out of the wet ones too. */
  clear?: { x: number; z: number; w: number; d: number; wet?: boolean }[];
  /** What the window looks out on. */
  sees?: 'street' | 'city' | 'sea' | 'country' | 'garden' | 'campus' | 'roofs' | 'terrace' | 'snow' | 'canal' | 'avenue' | 'parterre' | 'amalfi' | 'high' | 'harbor' | 'valley' | 'lonepeak';
  /** What it is for. Ready-made looks have their own furniture for each kind. Left out: a studio, with everything in one. */
  kind?: RoomKind;
  start: RoomState;
  boxes: MovingBox[];
}

export type TimeOfDay = 'day' | 'sunset' | 'night';

/* ---------- Places: every street, shop and room outside the decorating rules is one JSON file. ---------- */
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type Spot2 = [x: number, z: number];

export interface PropDef {
  /** A thing from the item library (src/data/items-*.json) … */
  use?: string;
  /** … or its own shapes. */
  parts?: Part[];
  /** Colour choice: a number picks from the item's colour set, a list gives slots a, b, c… */
  col?: number | string[];
  at?: [x: number, z: number] | Vec3;
  /** Turn, in degrees. 0 faces the player. */
  ry?: number;
  sc?: number;
  /** Many copies: [x, z, turn?, scale?]. Used instead of `at`. */
  many?: number[][];
  /** Ground it takes up, [width, depth]. Worked out from its size if left out. false: walk through it. */
  block?: [number, number] | false;
  shadow?: false;
  season?: Season[];
  /** Gentle endless movement around its own base point. */
  anim?: 'spin' | 'sway' | 'bob' | 'swing';
  /** Gives code a handle on it: `place.props.get(id)`. It becomes its own mesh. */
  id?: string;
}
/** Something to tap: she walks there, then `act` happens. */
export interface TapDef {
  id: string;
  /** Read aloud by screen readers and shown on desktop hover. Two words at most. */
  label: string;
  /** Name of a picture in src/ui/art. Leave out for a surprise with no floating button. */
  icon?: string;
  /** Middle of the bottom of the tappable box, and its size. */
  at: Vec3;
  box: Vec3;
  ry?: number;
  /** Where she stands to use it, and which way she looks (degrees). Default: right in front. */
  stand?: Spot2;
  face?: number;
  /** "go:place" or "go:place.door" travels; "sit" uses `seat`; "sheet:name" opens a panel; anything else is registered by the place's code. */
  act: string;
  seat?: { p: Vec3; ry?: number; pose?: 'sit' | 'lie' };
  season?: Season[];
  /** The end of a street: it counts across the whole width. */
  end?: boolean;
  /** The button shows from this many metres away. Default: 7 outdoors. */
  far?: number;
}
/** A piece of flat ground: a rectangle `r`, or a smooth outline `pts` ([x, z] points). With `w` the points are the middle of a winding path that wide. */
export interface GroundDef { r?: [number, number, number, number]; pts?: number[][]; w?: number; c: string; c2?: string; pat?: string; /** Moving water with foam at the rim. */ water?: boolean; season?: Season[] }
/** What a door says when it is pointed at or touched, or null for things that are not doors. */
export const doorSign = (t: { act: string; label: string }): string | null => (t.act === 'through' || t.act === 'way' ? `Go to the ${t.label.toLowerCase()}` : t.act === 'down' ? 'Take the subway' : t.act === 'out' || t.act === 'enter' || t.act.startsWith('go:') ? t.label : null);
/**
 * Is she walking into this door? `stand` is the spot in front of it where a tap would send her. True when she is that close or closer,
 * within its width, and heading for it, not just passing by.
 */
export function walksIn(t: { at: Vec3; box: Vec3; ry?: number }, stand: Spot2, x: number, z: number, dx: number, dz: number): boolean {
  const a = (t.ry ?? 0) * Math.PI / 180; const [nx, nz] = [Math.sin(a), Math.cos(a)]; const out = (p: number, q: number): number => (p - t.at[0]) * nx + (q - t.at[2]) * nz; const len = Math.hypot(dx, dz);
  if (!len || Math.abs((x - t.at[0]) * nz - (z - t.at[2]) * nx) > t.box[0] / 2 + 0.05) return false;
  const d = out(x, z); return d > -0.3 && d < Math.max(0.5, out(stand[0], stand[1])) + 0.12 && (dx * nx + dz * nz) / len < -0.7;
}
export interface ViewDef { tall?: number; wide?: number; pitch?: number; yaw?: number; y?: number }
export interface PlaceDef {
  id: string;
  name: string;
  /** Picture for the map. */
  icon: string;
  kind: 'room' | 'street';
  /** Walkable area. */
  area: [x0: number, z0: number, x1: number, z1: number];
  /** She alone may go further towards the camera, over the road, up to this z. */
  road?: number;
  /** A dollhouse room: middle of the floor at 0,0, back wall at z = -d/2. */
  room?: { w: number; d: number; h: number; wall: string; wall2?: string; wallPat?: string; floor: string; floor2?: string; floorPat?: string; trim?: string;
    /** The place's own code draws the walls and floor (decorated rooms). */ bare?: true };
  /** Where the walls between rooms side by side are, along x: each room becomes a piece of its own, and is left out of the picture when it is out of sight. */
  seams?: number[];
  /** Flat coloured ground, painted in order. `pat` is a pattern from view/patterns.ts. */
  ground?: GroundDef[];
  /** Metres of world to show: up-and-down, and at least this much side to side. */
  view?: ViewDef & { /** Changes for a phone held upright. */ portrait?: ViewDef };
  /** Outdoors. haze: [metres behind z = 0 where distance starts to fade, over how many metres, how much 0-1]. horizon: z where the ground meets the sky. sun: place in the sky, in screen heights right of the middle and above the horizon. */
  sky?: { haze?: [number, number, number]; horizon?: number; sun?: [number, number]; /** How many metres behind her things can still be seen, for places with a wide view; 70 when left out. */ far?: number };
  /** Named arrival points. "start" is used when no door is named. */
  arrive: Record<string, { at: Spot2; face?: number }>;
  props: PropDef[];
  taps: TapDef[];
  lamps?: { at: Vec3; col?: string; r?: number; always?: boolean }[];
  /** Neighbours who are here, by id from src/data/people. */
  people?: { who: string; at: Spot2; face?: number; roam?: number; sit?: Vec3; season?: Season[]; time?: TimeOfDay[] }[];
}

/* ---------- People: one JSON file per neighbour in src/data/people. ---------- */
/**
 * One line of a chat, as words: who ("t" the neighbour, "m" the player), a pose ("-" for none), then picture names or short words.
 * `or` lets the player choose: each choice starts with what she says.
 */
export type Beat = string | { or: string[][] };
/** One step of a funny habit. Steps play in order; a step with only `wait` is a pause. */
export interface HabitStep {
  /** Walk to: a spot nearby, back home, up to the player, to another neighbour, to their animal or thing, or around in a small circle. */
  go?: 'roam' | 'home' | 'me' | 'someone' | 'thing' | 'circle' | 'edge';
  pace?: number;
  pose?: string; secs?: number;
  say?: string[];
  /** Little pictures that float up. */
  fx?: string;
  /** Turn towards the player, someone else, or straight ahead. */
  face?: 'me' | 'someone' | 'front' | 'back' | 'thing';
  wait?: number;
  /** Skip this step unless this many hearts are reached. */
  hearts?: number;
}
export interface NeighbourDef {
  id: string; name: string;
  /** What is different from the starting look (positions in creator.json lists). */
  look: Record<string, number>;
  /** Clothes are chosen by rule: style name, favourite colours, and extra slots they like. */
  wear: { style: string; cols: string[]; likes?: string[] };
  /** Whole outfits, as "id:color", instead of clothes by rule. A different one each day; `winter` outdoors in winter, `beach` at the beach in summer. */
  kits?: { any: string[][]; winter: string[][]; beach: string[][] };
  /** What they hold, from src/data/bits.json. */
  holds?: string;
  /** Something that follows them or stands near them, from src/data/bits.json. */
  pal?: { bit: string; how: 'pulls' | 'beside' | 'flock' };
  /** The funny habit, and one word for it (a picture) shown in the phone. */
  habit: { pic: string; steps: HabitStep[]; /** Only while the player is far away: caught in the act. */ shy?: boolean };
  /** New hairstyle every day. */
  restyle?: boolean;
  pace?: number;
  /** Things they mumble on their own. */
  mumbles: string[][];
  talks: Beat[][];
  /** Extra chats from 3 hearts. */
  close: Beat[][];
}
/** `with`: goes wherever this other person goes. `body`: takes over someone the place's own code already added, by their id ("barista"), so there are never two. */
export interface Whereabouts { who: string; place: string; with?: string; body?: string; at: Spot2; face?: number; roam?: number; sit?: Vec3; season?: Season[]; time?: TimeOfDay[] }
/** What has to be true right now. Everything given must match. */
export interface When { place?: string; kind?: 'room' | 'street'; time?: TimeOfDay; season?: Season; pose?: string; sit?: true; wear?: string; count?: [what: string, n: number] }
export interface WishDef { id: string; group: 'wear' | 'do' | 'go' | 'meet'; pics: string[]; text: string; when: When; /** Only when she has a car. */ car?: true }
export type FavourStep =
  /** Go and talk to someone. `gets` is handed over by them, `gives` by the player. */
  | { do: 'talk'; who: string; gets?: string; gives?: string; beats?: Beat[] }
  | { do: 'find'; pic: string; bit: string; place: string; n: number }
  | { do: 'photo'; pic: string; who?: string; place?: string }
  | { do: 'wear'; pic: string; col: string }
  | { do: 'pose'; pic: string; pose: string; who: string };
export interface FavourDef { id: string; who: string; pic: string; ask: Beat[]; coins: number; steps: FavourStep[] }
export interface SecretDef { id: string; pic: string; text: string }
/** What she did today. Starts over at midnight, local time. */
export interface Today { date: string; wishes: string[]; done: string[]; n: Record<string, number> }
