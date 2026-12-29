import * as THREE from 'three';
import { awards, WORKS } from '../../game/boss';
import type { Part } from '../../game/types';
import { store } from '../../store';
import { CH, CW, PALS, picture, SCENES } from '../../view/cover';
import { cutout } from '../../view/cutout';
import { colorOf, drawEmblem } from '../../view/emblem';
import type { Play } from '../play';
import { B, C, F, GOLD, S } from '../rides/kit';
import type { World } from '../world';
import { globe, RAD, type Globe } from './globe';
import { drawPoster, sheetOf } from './room';

const METAL = ['#d99a66', '#dfe4ee', '#f2c14e'];
/** A small prize for one kind of work: bronze, silver, then gold with a crown of stars. */
const prize = (level: number): Part[] => { const m = METAL[level - 1]!; return [C(0.075, 0.035, 0, 0, 0, '#4a2330', 18), C(0.018, 0.07, 0, 0.035, 0, m, 10, { f: 'metal' }), C(0.095, 0.025, 0, 0.18, 0, m, 26, { e: [90, 0, 0], f: 'metal' }), ...(level > 1 ? [-1, 1].map((x) => F('leaf', 0.05, 0.15, 0.016, x * 0.115, 0.17, 0, m, 4, { e: [0, 0, x * -20] })) : []), ...(level > 2 ? [-1, 0, 1].map((x) => F('star', 0.055, 0.055, 0.014, x * 0.065, 0.335 - Math.abs(x) * 0.02, 0, m, 1)) : [S(0.016, 0.016, 0.016, 0, 0.285, 0, m, 8)])]; };
/** The magazine with her on it, in what she wears right now. It is painted when she comes in and never kept. */
async function magazine(w: World, c: HTMLCanvasElement): Promise<void> {
  const { company, boss } = store.get(); if (!company) return; const x = c.getContext('2d')!; const n = company.deals; const pal = PALS[n % 7]!; x.save(); x.scale(c.width / CW, c.height / CH); SCENES[[8, 0, 6, 2, 4][n % 5]!]!(x, pal); const pic = cutout(w.stage, w.me.doll, { pose: n % 2 ? 'model' : 'cheer', turn: n % 2 ? 12 : 0, at: 0.8, w: 560, h: 640, tall: n % 2 ? 1.62 : 1.95, mid: n % 2 ? 0.92 : 0.95 }); x.drawImage(pic, CW / 2 - 280, 70, 560, 640);
  x.fillStyle = '#ffffff'; x.strokeStyle = pal[2]; x.lineJoin = 'round'; x.lineWidth = 18; x.textAlign = 'center'; x.font = '900 132px "Arial Black", Inter, system-ui, sans-serif'; x.strokeText('BOSS', CW / 2, 128, CW - 40); x.fillText('BOSS', CW / 2, 128, CW - 40); drawEmblem(x, company, { x: CW - 124, y: CH - 128, size: 100 }); const best = awards(boss).sort((a, b) => b.level - a.level)[0]; const im = await picture(best ? WORKS.find((d) => d.id === best.id)!.pic : 'k-crown').catch(() => null); if (im) { x.fillStyle = '#ffffff'; x.beginPath(); x.arc(76, CH - 78, 52, 0, 7); x.fill(); x.drawImage(im, 38, CH - 116, 76, 76); } x.restore();
}
/** Before there is a product or a poster: her city as a quick sketch, with one tower that is clearly hers. */
function skyline(x: CanvasRenderingContext2D, W: number, H: number, k: ReturnType<typeof colorOf>): void {
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, k.pale); g.addColorStop(1, '#fffaf2'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(W * 0.72, H * 0.24, W * 0.12, 0, 7); x.fill();
  const row = (l: number[], y: number, col: string, a: number): void => { x.globalAlpha = a; x.fillStyle = col; l.forEach((h, i) => { const s = W / l.length; x.fillRect(i * s, y - h * H, s * 0.9, h * H + H); if (i % 3 === 1) { x.beginPath(); x.moveTo(i * s, y - h * H); x.lineTo((i + 0.45) * s, y - h * H - H * 0.06); x.lineTo((i + 0.9) * s, y - h * H); x.fill(); } }); x.globalAlpha = 1; };
  row([0.22, 0.34, 0.18, 0.4, 0.28, 0.36, 0.2, 0.3], H * 0.78, k.hex, 0.35); row([0.16, 0.1, 0.24, 0.14, 0.12, 0.26, 0.17], H * 0.86, k.deep, 0.55); const m = W * 0.44; x.fillStyle = k.deep; x.fillRect(m - W * 0.1, H * 0.3, W * 0.2, H); x.fillRect(m - W * 0.065, H * 0.22, W * 0.13, H * 0.1); x.fillRect(m - 2, H * 0.12, 4, H * 0.12);
  x.fillStyle = '#ffe9b0'; for (let i = 0; i < 24; i++) if (i * 7 % 5) x.fillRect(m - W * 0.075 + (i % 3) * W * 0.056, H * 0.35 + Math.floor(i / 3) * H * 0.065, W * 0.036, H * 0.035); x.fillStyle = '#ff6f91'; x.beginPath(); const y = H * 0.1; const r = W * 0.035; x.moveTo(m, y + r); x.bezierCurveTo(m - r * 1.9, y - r * 0.2, m - r * 0.8, y - r * 1.4, m, y - r * 0.4); x.bezierCurveTo(m + r * 0.8, y - r * 1.4, m + r * 1.9, y - r * 0.2, m, y + r); x.fill();
}
/**
 * The wall that grows with her company: a magazine with her on it, her newest posters and a shelf of prizes. About 3 m wide and 2 m high.
 * `at` is the middle of its lower edge on the wall, `ry` where it looks. Call `again` after new work. Everything goes with the place.
 */
export function growthWall(w: World, g: Play, at: [number, number, number], ry = 0): { root: THREE.Group; again(): void } {
  const root = g.add(new THREE.Group()); root.position.set(...at); root.rotation.y = ry * Math.PI / 180; const sheets: ReturnType<typeof sheetOf>[] = []; const made: THREE.Object3D[] = []; let turn = 0; let gone = false;
  const clean = (): void => { turn++; for (const s of sheets.splice(0)) { s.mesh.removeFromParent(); s.free(); } for (const o of made.splice(0)) g.drop(o); }; g.keep({ dispose: () => { gone = true; clean(); } });
  const frame = (x: number, y: number, W: number, H: number): ReturnType<typeof sheetOf> => { const f = g.make([B(W + 0.12, H + 0.12, 0.045, 0, 0, 0, GOLD, { r: 0.012, f: 'metal' }), B(W + 0.03, H + 0.03, 0.05, 0, 0.045, 0.003, '#fff4e6', { r: 0 })], root); f.position.set(x, y - H / 2 - 0.06, 0.025); made.push(f); const s = sheetOf(W, H, 330); s.mesh.position.set(x, y, 0.058); root.add(s.mesh); sheets.push(s); return s; };
  const again = (): void => {
    clean(); const n = turn; const { boss, company } = store.get(); if (!company) return; const ok = (): boolean => !gone && n === turn; const mid = frame(0, 1.42, 0.9, 1.2); void magazine(w, mid.c).then(() => { if (ok()) mid.done(); });
    const l = frame(-1.06, 1.36, 0.72, 0.96); if (!boss.posters.length && !boss.goods.length) { skyline(l.x, l.c.width, l.c.height, colorOf(company)); l.done(); } else void drawPoster(w.stage.renderer, l.c).then(() => { if (ok()) l.done(); }); const older = boss.posters[boss.posters.length - 2]; const r = frame(1.06, 1.36, 0.72, 0.96);
    if (older) { const im = new Image(); im.onload = () => { if (!ok()) return; r.x.drawImage(im, 0, 0, r.c.width, r.c.height); r.done(); }; im.src = older; } else { const col = colorOf(company); r.x.fillStyle = col.hex; r.x.fillRect(0, 0, r.c.width, r.c.height); drawEmblem(r.x, company, { x: r.c.width * 0.16, y: r.c.height * 0.25, size: r.c.width * 0.68 }); r.done(); }
    const won = awards(boss); if (!won.length) return; const shelf = g.make([B(2.9, 0.045, 0.24, 0, 0, 0, '#4a2330', { f: 'gloss' }), B(2.92, 0.012, 0.25, 0, 0.042, 0, GOLD), ...[-1.2, 1.2].map((x) => B(0.03, 0.14, 0.16, x, -0.13, -0.03, GOLD))], root); shelf.position.set(0, 0.36, 0.13); made.push(shelf);
    won.forEach((a, i) => { const x = (i - (won.length - 1) / 2) * 0.28; const o = g.make(prize(a.level), root); o.position.set(x, 0.415, 0.14); made.push(o); const s = sheetOf(0.125, 0.125, 500); s.mesh.position.set(x, 0.62, 0.17); root.add(s.mesh); sheets.push(s); s.x.fillStyle = METAL[a.level - 1]!; s.x.fillRect(0, 0, s.c.width, s.c.height); void picture(WORKS.find((d) => d.id === a.id)!.pic).then((im) => { if (!ok()) return; s.x.drawImage(im, 2, 2, s.c.width - 4, s.c.height - 4); s.done(); }); });
  };
  again(); return { root, again };
}
/** The big globe on its stand, with a pin for every branch; `size` is the width of the ball in meters. Turn `ball.rotation.y` as you like. */
export function branchGlobe(g: Play, at: [number, number, number], size = RAD * 2): Globe {
  const o = globe(); const { boss, company } = store.get(); o.pins(boss.cities, company ? colorOf(company).hex : '#ff4d6a'); o.ball.position.set(...at); o.ball.scale.setScalar(size / (RAD * 2)); g.root.add(o.ball); g.keep({ dispose: () => o.free() }); return o;
}
