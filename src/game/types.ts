/** Plain data types. Nothing in src/game may import three.js, React or the DOM. */
export type Vec3 = [number, number, number];

/** One rounded shape. `p` is the bottom-centre for solids, the centre for torus/tube/flat. */
export interface Part {
  s: 'box' | 'cyl' | 'cone' | 'ball' | 'dome' | 'cap' | 'torus' | 'lathe' | 'flat' | 'tube'
    | 'lock' | 'fan' | 'curls' | 'braid' | 'shell' | 'skirt';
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
  /** Moving group this part belongs to. "glow" lights up; "screen" is a TV picture. */
  g?: string;
  /** Points for lathe ([radius, y]) and tube ([x, y, z]). */
  pts?: number[][];
  /** Named outline for "flat". */
  shape?: string;
  /** Second colour, for hair that fades towards the tips. */
  c2?: string;
  /** Extra scale around the origin, applied before rotation. */
  sc?: Vec3;
  /** Hair fan settings: azimuth and elevation in degrees, 0 is the face. */
  az?: [number, number];
  el?: [number, number];
  /** Hang down to this height, in head units. */
  len?: number;
  flare?: number;
  wave?: [number, number];
  sweep?: number;
  /** 0 is a pointed tip, 1 is cut blunt. */
  tip?: number;
  n?: number;
  /** Pattern channel for clothes: 1 = top, 2 = bottom. */
  pat?: 1 | 2;
}

export type Place = 'floor' | 'small' | 'wall' | 'rug' | 'hang';
export type TapAction =
  | 'lamp' | 'tv' | 'open' | 'seat' | 'music' | 'eat' | 'spin' | 'wobble' | 'strum'
  | 'closet' | 'dispense' | 'type' | 'ring' | 'bloom';

export interface Seat { p: Vec3; pose: 'sit' | 'lie'; ry?: number }
export interface Surface { x: number; y: number; z: number; w: number; d: number }

export interface ItemDef {
  id: string;
  name: string;
  cat: string;
  styles: string[];
  place: Place;
  size: Vec3;
  /** Name of a colourway set in palette.json. */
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
  /** Light colour and height, for lamps. */
  light?: { y: number; col?: string; r?: number };
  /** How moving groups open: axis, degrees, hinge. */
  hinge?: Record<string, { axis: 'x' | 'y' | 'z' | 'slide'; to: number; at: Vec3 }>;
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
}

export interface SurfaceChoice { id: string; col: number }
export interface MovingBox { id: string; x: number; z: number; col: number; items: Placed[] }

export interface RoomState {
  wall: SurfaceChoice;
  floor: SurfaceChoice;
  window: SurfaceChoice;
  curtain: SurfaceChoice;
  door: SurfaceChoice;
  mood: SurfaceChoice;
  items: Placed[];
}
export type SurfaceKind = 'wall' | 'floor' | 'window' | 'curtain' | 'door' | 'mood';

export interface RoomDef {
  id: string;
  w: number; d: number; h: number;
  window: { x: number; y: number; w: number; h: number };
  door: { x: number; w: number; h: number };
  spawn: [number, number];
  start: RoomState;
  boxes: MovingBox[];
}

export interface Wear { id: string; col: number; pat?: number }
/** Everything about how a person looks. Any piece goes with any other. */
export interface Look {
  skin: number;
  hair: Wear;
  eyes: { id: string; col: number };
  brows: number;
  lips: Wear;
  nails: Wear;
  coat: Wear;
  shadow: Wear;
  lashes: Wear;
  blush: Wear;
  extra: Wear;
  top: Wear;
  bottom: Wear;
  shoes: Wear;
  socks: Wear;
  bag: Wear;
  glasses: Wear;
  hat: Wear;
  jewel: Wear;
}
export type LookSlot = Exclude<keyof Look, 'skin' | 'brows'>;

export type TimeOfDay = 'day' | 'sunset' | 'night';

export interface Save {
  v: number;
  name: string;
  time: TimeOfDay;
  music: boolean;
  sound: boolean;
  look: Look;
  rooms: Record<string, RoomState>;
  boxes: MovingBox[];
  /** Ids of little surprises already found. */
  found: string[];
}
