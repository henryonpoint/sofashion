import * as THREE from 'three';
import { sfx, tone } from '../../audio/sfx';
import { fitSign } from '../../game/boss';
import { art } from '../../ui/art';
import { drawEmblem } from '../../view/emblem';
import type { Part } from '../../game/types';
import { C, GOLD, S } from '../rides/kit';
import { gag, pose, type Gag } from './gags';
import { ease, GUY, mix, some, TOP, v3, type Board } from './room';

const W = 0.74; const H = 1.0; const AT = v3(0, TOP + 0.012, -0.72);
const PEN: Part[] = [{ s: 'cone', d: [0.016, 0.06], p: [0, 0, 0], e: [180, 0, 0], c: '#fff4e6', n: 10 }, C(0.017, 0.2, 0, 0.055, 0, GOLD, 12, { f: 'metal' }), C(0.02, 0.018, 0, 0.12, 0, '#5a2a3c', 12), C(0.016, 0.13, 0, 0.25, 0, '#5a2a3c', 12, { d: [0.017, 0.13, 0.011] }), S(0.015, 0.015, 0.015, 0, 0.375, 0, GOLD, 8)];
const STAMP: Part[] = [C(0.13, 0.05, 0, 0, 0, GOLD, 24, { f: 'metal' }), C(0.05, 0.13, 0, 0.05, 0, '#7a4836', 16, { d: [0.045, 0.13, 0.06] }), S(0.075, 0.07, 0.075, 0, 0.16, 0, '#7a4836', 16)];
/** The people across the world who want to do something together, and what they bring. */
const PARTNERS = [
  { look: { skin: 12, hair: 0, tex: 3, hairCol: 13, eyeCol: 1, lipCol: 4, eye: 4 }, wear: ['wrap-dress:1', 'slim-loafers:0', 'pearl-necklace:0', 'big-hoops:0'] },
  { look: { ...GUY, skin: 3, hair: 4, tex: 1, hairCol: 21, eyeCol: 6, beard: 3 }, wear: ['oxford-shirt:0', 'waistcoat:0', 'pleated-trousers:0', 'brogues:2'] },
  { look: { skin: 0, hair: 6, tex: 0, hairCol: 7, eyeCol: 5, eye: 3 }, wear: ['trench-coat:0', 'turtleneck:1', 'wide-trousers:0', 'ankle-boots:0', 'round-shades:0'] },
];
/** What the two of them agree on top of everything else. */
const EXTRAS: { id: Gag; pic: string; label: string }[] = [{ id: 'cake', pic: 'cake', label: 'Cake Fridays' }, { id: 'ducks', pic: 't-duck', label: 'Office ducks' }, { id: 'disco', pic: 'k-mirrorball', label: 'Lunch disco' }, { id: 'plant', pic: 'plant', label: 'A jungle' }, { id: 'joke', pic: 'laugh', label: 'Daily jokes' }, { id: 'yarn', pic: 'yarn', label: 'Giant yarn' }];
const icon = async (n: string): Promise<HTMLImageElement> => { const im = new Image(); im.src = `data:image/svg+xml,${encodeURIComponent((art[n] ?? '').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" '))}`; await im.decode(); return im; };

/** The big contract: a fun extra clause, her own signature with the golden pen, the seal, and a handshake. */
export async function contract(b: Board): Promise<void> {
  const { deck } = b; deck.hint(null); b.look({ at: [0.45, 1.35, -1.3], tall: 2.3, wide: 2.0 }); const who = some(PARTNERS); const him = await b.guest(who.look, who.wear, [3.2, -2.9], -90); b.w.me.doll.lookAt(v3(0.9, 1.4, -2)); b.team.forEach((q, i) => { if (i === 2) { q.doll.group.visible = false; } }); const chair = b.p.built.props.get('chair2'); if (chair) chair.visible = false;
  b.tidy(() => { for (const n of ['chair2', 'bosschair']) { const o = b.p.built.props.get(n); if (o) o.visible = true; } });
    await b.move(1.5, (k) => { him.x = 3.2 - 2.3 * ease(k); him.z = -2.9 + 0.95 * ease(k); him.doll.pose = k < 1 ? 'walk' : 'idle'; him.doll.speed = 1.6; }); him.put([0.9, -1.95], -10); him.doll.lookAt(v3(0, 1.3, -1.6)); pose(b, him, 'wave', 1.6); b.w.say(him, ['wave', 'bz-sign'], 2); sfx.ding(); await b.wait(1.5);
    // The paper rolls out over the table.
    const page = b.sheet(W, H, 620); page.mesh.rotation.x = -Math.PI / 2; page.mesh.position.copy(AT); const roll = b.make([C(0.045, W + 0.05, 0, 0, 0, '#fffaf0', 14, { e: [0, 0, 90] })], [0, TOP + 0.05, AT.z - H / 2]); const { x, c } = page; const [cw, ch] = [c.width, c.height]; const strokes: number[][] = []; let seal = 0; let extra: HTMLImageElement | null = null; let fresh = true;
    const paint = (): void => {
      x.fillStyle = '#fffaf0'; x.fillRect(0, 0, cw, ch); x.strokeStyle = '#d9ab5e'; x.lineWidth = cw * 0.012; x.strokeRect(cw * 0.04, cw * 0.04, cw * 0.92, ch - cw * 0.08); x.lineWidth = cw * 0.004; x.strokeRect(cw * 0.06, cw * 0.06, cw * 0.88, ch - cw * 0.12); drawEmblem(x, b.company, { x: cw * 0.41, y: ch * 0.075, size: cw * 0.18 });
      x.fillStyle = '#d8cbe6'; for (let i = 0; i < 4; i++) { x.beginPath(); x.roundRect(cw * 0.14, ch * (0.255 + i * 0.04), cw * [0.72, 0.66, 0.72, 0.4][i]!, ch * 0.012, 6); x.fill(); } if (extra) x.drawImage(extra, cw * 0.4, ch * 0.415, cw * 0.2, cw * 0.2); else { x.strokeStyle = '#d8cbe6'; x.setLineDash([14, 12]); x.lineWidth = 4; x.beginPath(); x.arc(cw * 0.5, ch * 0.49, cw * 0.09, 0, 7); x.stroke(); x.setLineDash([]); }
      x.strokeStyle = '#a99bc4'; x.lineWidth = 3; x.beginPath(); x.moveTo(cw * 0.1, ch * 0.86); x.lineTo(cw * 0.9, ch * 0.86); x.stroke(); if (fresh) { x.globalAlpha = 0.16; x.fillStyle = b.tint.hex; x.beginPath(); x.roundRect(cw * 0.09, ch * 0.6, cw * 0.82, ch * 0.245, 24); x.fill(); x.globalAlpha = 1; }
      x.strokeStyle = '#2f2b6b'; x.lineCap = x.lineJoin = 'round'; x.lineWidth = cw * 0.014; for (const s of strokes) ink(s, s.length); if (seal) { x.save(); x.translate(cw * 0.8, ch * 0.85); x.rotate(-0.16); x.fillStyle = '#b8233f'; x.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2; const r = cw * (0.112 + 0.008 * Math.sin(a * 7)); x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); drawEmblem(x, b.company, { x: -cw * 0.085, y: -cw * 0.085, size: cw * 0.17, ink: '#ffc7c9' }); x.restore(); } page.done();
    };
    const px = (n: number): number => cw * (0.09 + n / 100 * 0.82); const py = (n: number): number => ch * (0.6 + n / 100 * 0.245); const ink = (s: number[], n: number): void => { x.beginPath(); x.moveTo(px(s[0]!), py(s[1]!)); if (n < 4) x.lineTo(px(s[0]!) + 0.5, py(s[1]!)); for (let i = 2; i + 1 < n; i += 2) { const a = px(s[i]!); const q = py(s[i + 1]!); if (i + 3 < n) x.quadraticCurveTo(a, q, (a + px(s[i + 2]!)) / 2, (q + py(s[i + 3]!)) / 2); else x.lineTo(a, q); } x.stroke(); };
    paint(); page.mesh.scale.y = 0.02; sfx.brush(); await b.move(0.8, (k) => { const q = ease(k); page.mesh.scale.y = Math.max(0.02, q); page.mesh.position.z = AT.z - H / 2 * (1 - q); roll.position.z = AT.z - H / 2 + H * q; roll.rotation.x = q * 9; }); b.drop(roll);
    // One silly extra goes into the deal.
    b.look({ at: [0, 0.95, -0.9], tall: 1.5, wide: 1.3, pitch: 34 }); deck.hint('bz-sign', 'Add one thing'); const l = mix(EXTRAS).slice(0, 3); const pick = l[await deck.choose(l.map((q) => ({ pic: q.pic, label: q.label, big: true, word: true })))]!; extra = await icon(pick.pic); paint(); sfx.sparkle(); b.g.fx.burst([0, TOP + 0.1, AT.z], { n: 18 }); pose(b, him, 'laugh', 1.5); b.w.say(him, [pick.pic, 'heart'], 1.8); await b.wait(1.3);
    // The golden pen follows her finger; the line is really hers.
    b.look({ at: [0, TOP, AT.z + 0.27], tall: 0.66, wide: 0.82, pitch: 62 }); const pen = b.make(PEN, [0.4, TOP + 0.3, AT.z + 0.4]); const lean = (o: THREE.Object3D): void => { o.rotation.set(0.35, 0, -0.55); }; lean(pen); const home = v3(0.3, TOP + 0.06, AT.z + 0.42); const tip = home.clone(); b.each((dt) => { pen.position.lerp(tip, Math.min(1, dt * 18)); });
    const put = (p: { x: number; y: number }): [number, number] | null => { const h = b.w.floor({ ...p, moved: 0 }, AT.y); if (!h) return null; const u = ((h.x + W / 2) / W - 0.09) / 0.82 * 100; const v = ((h.z - AT.z + H / 2) / H - 0.6) / 0.245 * 100; tip.set(Math.min(W / 2, Math.max(-W / 2, h.x)), TOP + 0.015, h.z); return [Math.min(100, Math.max(0, u)), Math.min(100, Math.max(0, v))]; }; let last = 0;
    const touch = (): void => b.touch({ down: (p) => { const q = put(p); if (q) { if (fresh) { fresh = false; } strokes.push([...q]); paint(); } }, drag: (_a, _b, p) => { const q = put(p); const s = strokes[strokes.length - 1]; if (!q || !s) return; const n = s.length; if (Math.hypot(q[0] - s[n - 2]!, (q[1] - s[n - 1]!) * 0.4) < 0.5) return; s.push(...q); paint(); if (performance.now() - last > 70) { last = performance.now(); tone(1500 + Math.random() * 900, 1300, 0.05, 0.016, 'triangle'); } }, up: () => { tip.y = TOP + 0.09; } });
    const mine = b.desk.sign; for (let ok = false; !ok;) {
      deck.hint('bz-pen', 'Sign it, big and bold'); touch(); await new Promise<void>((r) => { const show = (): void => { deck.tiles([{ pic: 'bz-again', label: 'Again' }, ...(mine.length ? [{ pic: 'bz-pen', label: 'Same as last time' }] : [])], -1, (i) => { sfx.brush(); strokes.length = 0; fresh = i === 0; if (i) void auto().then(show); else { paint(); show(); } }); void deck.ok('Done').then(r); }; const auto = async (): Promise<void> => { deck.clear(); b.touch(null); for (const s of mine) { const w: number[] = []; strokes.push(w); await b.move(Math.min(1.1, 0.15 + s.length / 160), (k) => { const n = Math.max(2, Math.floor(s.length / 2 * k) * 2); while (w.length < n) w.push(s[w.length]!); tip.set(-W / 2 + px(w[w.length - 2]!) / cw * W, TOP + 0.015, AT.z - H / 2 + py(w[w.length - 1]!) / ch * H); paint(); }); } touch(); }; show(); });
      ok = strokes.length > 0; if (!ok) { deck.hint('bz-pen', 'Any squiggle will do'); await b.wait(0.9); }
    }
    b.touch(null); fresh = false; paint(); b.save({ sign: fitSign(strokes) }); tip.set(0.55, TOP + 0.5, AT.z + 0.2); sfx.sparkle();
    // The seal of the company.
    const seat = v3((0.8 - 0.5) * W, TOP + 0.01, AT.z - H / 2 + H * 0.85); const stamp = b.make(STAMP, [seat.x, TOP + 0.45, seat.z]); b.each((_dt, t) => { if (!seal) stamp.position.y = TOP + 0.36 + Math.sin(t * 3) * 0.02; }); deck.hint('bz-stamp', 'Now the seal'); await deck.ok('Stamp!', 'bz-stamp'); seal = 1; await b.move(0.14, (k) => { stamp.position.y = TOP + 0.36 * (1 - k); }); sfx.drop(); tone(75, 42, 0.25, 0.28); paint(); b.look({ at: [0, TOP + 0.02, AT.z + 0.26], tall: 0.62, wide: 0.8, pitch: 62, ease: 20 }); await b.wait(0.25); await b.move(0.5, (k) => { stamp.position.y = TOP + ease(k) * 0.8; }); b.drop(stamp); b.drop(pen); await b.wait(1.1);
    // They shake on it, and the extra starts at once.
    deck.hint(null); b.look({ at: [0.35, 1.3, -1.7], tall: 1.9, wide: 1.8 }); const me = b.w.me; me.put([0.28, -2.05], 90); him.put([0.9, -2.05], -90); me.faceAngle(90); him.faceAngle(-90); const bc = b.p.built.props.get('bosschair'); if (bc) bc.visible = false; me.doll.pose = him.doll.pose = 'hold'; const hold = b.each((_dt, t) => { me.doll.pose = him.doll.pose = 'hold'; const y = Math.abs(Math.sin(t * 9)) * 0.02; me.doll.group.position.y = y; him.doll.group.position.y = y; }); deck.hint('bz-shake', 'It is a deal!'); sfx.applause(); b.confetti(v3(0.6, 1.7, -1.8), 50); await b.wait(2.1); hold(); if (bc) bc.visible = true; b.sit(); him.put([0.9, -1.95], 0); deck.hint(pick.pic, pick.label);
    b.cheer(); b.look({ at: [0.2, 1.35, -1.1], tall: 2.7, wide: 2.8 }); pose(b, him, 'cheer', 2.4); page.mesh.visible = false; await gag(b, pick.id, him, v3(pick.id === 'yarn' ? 0 : pick.id === 'ducks' ? 0 : -0.75, TOP, -0.5));
}
