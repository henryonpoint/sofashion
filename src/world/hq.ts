import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import { SIZES, sizeOf, type Company } from '../game/company';
import { kit } from '../game/guys';
import { garment } from '../game/outfit';
import { store } from '../store';
import { colorOf, drawEmblem, drawName } from '../view/emblem';
import { mixHex } from '../view/patterns';
import { newSize } from './dealdone';
import type { Play } from './play';
import { Hud } from './rides/kit';
import type { Place, World } from './world';
import './hq.css';

/** What the lobby, the top floor and the tower outside share: her company, its sign, the elevator and the party when it grows. */
export const company = (): Company => store.get().company ?? { name: '', kind: 'fashion', sign: 0, col: 0, deals: 0 };
export const sizeNow = (): number => { const s = store.get(); return s.company ? sizeOf(s.company.deals, s.free) : 0; };
const places = Object.keys(import.meta.glob('../data/places/*.json')); export const hasPlace = (id: string): boolean => places.some((f) => f.endsWith(`/${id}.json`));
const sheets = Object.keys(import.meta.glob('../ui/sheets/*.tsx')); export const hasSheet = (id: string): boolean => sheets.some((f) => f.endsWith(`/${id}.tsx`));
export const INK = '#b98a35';

/** Something flat with a picture drawn on it, thrown away with the place. */
export function sign(g: Play, w: number, h: number, px: number, draw: (x: CanvasRenderingContext2D, W: number, H: number) => void, o: { clear?: boolean; shine?: boolean } = {}): { mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>; redraw(): void } {
  const c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px); const x = c.getContext('2d')!; const map = g.keep(new THREE.CanvasTexture(c)); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const mat = g.keep(new THREE.MeshBasicMaterial({ map, transparent: !!o.clear, toneMapped: false })); const mesh = g.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat)); const redraw = (): void => { x.clearRect(0, 0, c.width, c.height); draw(x, c.width, c.height); map.needsUpdate = true; }; redraw();
  if (!o.shine) g.p.each(() => { const l = { day: 1, sunset: 0.93, night: 0.74 }[store.get().time]; mat.color.setRGB(l, l * 0.985, l * 0.96); });
  return { mesh, redraw };
}
/** Her emblem with the name of the company under it, in brass for marble. */
export function nameplate(x: CanvasRenderingContext2D, W: number, H: number, ink = INK): void { const c = company(); const s = Math.min(W, H * 0.66); drawEmblem(x, c, { x: (W - s) / 2, y: 0, size: s, plain: true, ink }); drawName(x, c, W / 2, H * 0.83, W * 0.96, H * 0.24, ink); }
/** Her flag: the color of the company with the emblem in the middle. */
export function flag(x: CanvasRenderingContext2D, W: number, H: number): void {
  const c = company(); const k = colorOf(c); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, k.hex); g.addColorStop(1, mixHex(k.hex, k.deep, 0.45)); x.fillStyle = g; x.fillRect(0, 0, W, H); x.strokeStyle = '#e6c582'; x.lineWidth = H * 0.012; x.strokeRect(H * 0.035, H * 0.035, W - H * 0.07, H * 0.93);
  const s = H * 0.58; drawEmblem(x, c, { x: (W - s) / 2, y: H * 0.1, size: s }); drawName(x, c, W / 2, H * 0.82, W * 0.8, H * 0.17, '#fff3d6');
}
/** A row of buttons with pictures that may take two lines. A tap anywhere else closes it. */
export class Menu extends Hud { constructor(host: HTMLElement) { super(host); this.el.classList.add('hqm'); } }

/** Whether she comes out of the elevator: then its doors are open. */
export const lift = { riding: false, /** She has just stepped out of it. */ came: false };
export function liftDoors(p: Place): { open(k: number): void } { const o = p.built.props.get('lift'); let k = lift.riding ? 1 : 0; let want = 0; lift.came = lift.riding; lift.riding = false; p.each((dt) => { k += (want - k) * (1 - Math.exp(-dt * 5)); for (const c of o?.children ?? []) if (c.userData.g === 'l' || c.userData.g === 'r') c.position.x = (c.userData.g === 'l' ? -1 : 1) * k * 0.7; }); return { open: (v) => { want = v; } }; }

/** If the last deal made the company grow, everyone claps and she sees what it is now. */
export function grew(w: World, p: Place, g: Play, wait = 1.2): boolean {
  const t = newSize(); if (!t) return false; const k = colorOf(company());
  g.later(wait, () => { for (const q of p.people) if (q !== w.me) { if (q.sitting) q.doll.pose = 'cheer'; else { q.face(w.me.x, w.me.z); q.act('cheer', 3); } } w.me.act('cheer', 2.4); sfx.applause(); for (const s of [-1.4, 0, 1.4]) g.fx.burst([w.me.x + s, 2, w.me.z], { n: 40, up: 3.6, out: 2, secs: 2.4, cols: [k.hex, k.pale, '#f0c96f', '#fffaf4'] }); });
  g.later(wait + 1.6, () => { if (w.place === p) w.sheet('companysize', { size: SIZES.indexOf(t) }); }); return true;
}

/** Ready for the big desk with one tap. The rail gives another suit each time. */
const SUITS = [['boss-silk-blouse:0', 'boss-trousers:0', 'boss-blazer:0', 'boss-heels:0', 'boss-glasses:2', 'briefcase:0'], ['boss-silk-blouse:1', 'boss-pencil-skirt:0', 'boss-blazer:1', 'boss-gold-heels:0', 'briefcase:1'], ['boss-silk-blouse:0', 'boss-pinstripe-trousers:0', 'boss-pinstripe-blazer:0', 'boss-heels:0', 'boss-glasses:0'], ['boss-silk-blouse:5', 'boss-trousers:3', 'boss-blazer:3', 'boss-heels:3', 'briefcase:3'], ['boss-dress:0', 'boss-gold-heels:0', 'boss-glasses:2']];
let suit = 0;
const has = (id: string | undefined, style: string): boolean => !!id && !!garment.get(id)?.styles.includes(style);
/** A tap on the rail: into a power suit, or back into what she came in. If she is still in scrubs, the clothes she left at the hospital stay the ones she gets back. */
export function suits(w: World, p: Place, g: Play, tap: string): void {
  const inSuit = (): boolean => { const { outfit: o, own } = store.me; return !!own && [o.coat, o.dress].some((q) => has(q?.id, 'boss')); };
  p.on(tap, () => {
    if (w.busy) return; const back = inSuit(); sfx.zip(); g.fx.jump(p.built.props.get('suits'), 0.05);
    void w.blink(() => { const { outfit: o, own } = store.me; if (back) store.ownClothes(); else { if (own && has(o.top?.id, 'doctor')) store.ownClothes(); store.workClothes(kit(SUITS[suit++ % SUITS.length]!)); } w.me.faceAngle(0); w.me.act(back ? 'cheer' : 'model', 2); sfx.sparkle(); w.say(w.me, back ? ['hanger', 'heart'] : ['hq-suit', 'crown'], 1.8); g.fx.burst([w.me.x, 1.4, w.me.z], { n: 22, up: 1.5, out: 1, cols: ['#a3324f', '#f0c96f', '#fffaf4', '#e58fa6'] }); });
  });
}
