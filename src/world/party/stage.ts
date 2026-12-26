import type * as THREE from 'three';
import type { Look } from '../../game/look';
import type { Outfit } from '../../game/outfit';
import type { GameId, Mime, Move, PartyTheme } from '../../game/party';
import type { Part, Spot2 } from '../../game/types';
import type { Panel } from '../backroom';
import type { Kit } from '../courier';
import type { Decorator } from '../decorate';
import type { Person } from '../person';
import type { Place, World } from '../world';
import type { Decor } from './decor';

/** What the screen shows during a party. It is one state; every button answers with one word. */
export interface Opt { id: string; pic?: string; label?: string; go?: boolean; on?: boolean; mark?: 'yes' | 'no' }
export interface Ask { pics?: string[]; text?: string; opts?: Opt[]; big?: boolean; /** 0 to 1, a strip that fills. */ k?: number; frame?: string }
export interface EndCard { faces: { id: string; points: number }[]; coins: number; stars: number; photo: string | null; full: boolean; got: { item: string; from: string }[]; keep: string[]; kept: string | null }
export interface Hud { phase: 'prep' | 'dress' | 'door' | 'party' | 'play' | 'menu' | 'bye' | 'end' | 'off'; theme: PartyTheme; mood: number; hot: GameId | null; song: number; ask: Ask | null; menu: GameId[]; flash: number; end: EndCard | null }

export interface Guest { id: string; look: Look; outfit: Outfit; q: Person; /** Seconds until something else comes to mind. Below zero while on the way. */ t: number; spot: Spot2 | null; seat: string | null; pair: Guest | null; wish: GameId | null; /** What they brought, waiting for the present game. */ box: { o: THREE.Group; item: string; cols: [string, string] } | null; hat: THREE.Object3D | null }
/** Thrown when she closes a game, so everything after it is skipped and tidied. */
export const QUIT = Symbol('quit');
export interface Drag { start?(x: number, y: number): void; move?(dx: number, dy: number, x: number, y: number): void; end?(): void; tap?(x: number, y: number): void }

/** What a game can do with the party. Everything it asks for is given back when it is over. */
export interface Stage {
  w: World; p: Place; kit: Kit; ui: Panel<Hud>; t: PartyTheme; col: readonly string[]; decor: Decor; main: Decorator; me: Person; guests: Guest[]; seed: number;
  /** Floor people can get to now, and the doorways to keep free. */ can(x: number, z: number): boolean; doors: Spot2[]; area: { x0: number; z0: number; x1: number; z1: number }; mid: Spot2;
  tell(a: Ask | null): void; ask(a: Ask): Promise<string>; wait(secs: number): Promise<void>; /** True until she closes it. */ on(): boolean;
  drag(d: Drag | null): void; look(at: [number, number, number], tall: number, o?: { wide?: number; pitch?: number; yaw?: number; clear?: number; ease?: number }): void;
  spots(n: number, at: Spot2, gap?: number, far?: number): Spot2[]; /** Places where the camera sees every face. */ faces(n: number, at: Spot2, open?: number, near?: number): Spot2[]; /** Turn to somebody, but never the back to the camera. */ turn(q: Person, to: Spot2): void; go(q: Person, to: Spot2, most?: number): Promise<void>; /** Everybody walks to a place of their own and turns to a point, with `back` even if that is away from the camera. */ gather(who: Person[], to: Spot2[], face?: Spot2 | number, back?: boolean): Promise<void>;
  body(q: Person, m: Move, secs: number): void; mime(q: Person, acts: readonly Mime[]): Promise<void>; lean(q: Person, k: number | null, side?: number): void; sit(q: Person, at: Spot2, y: number, face: number): void;
  /** Something that is thrown away after the game. */ make(parts: Part[], at?: [number, number, number], to?: THREE.Object3D, col?: string[]): THREE.Group; add<T extends THREE.Object3D>(o: T, to?: THREE.Object3D): T; keep<T extends { dispose(): void }>(o: T): T; hold(q: Person, parts: Part[] | null): THREE.Group | null;
  each(f: (dt: number, t: number) => void): void; after(f: () => void): void; cheer(by: number, all?: boolean): void; everyone(): Person[]; confetti(at: [number, number, number], n?: number): void; name(q: Person): string; shoot(): Promise<void>;
}
