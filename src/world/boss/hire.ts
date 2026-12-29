import { sfx, tone } from '../../audio/sfx';
import { POSTS } from '../../game/boss';
import type { Look } from '../../game/look';
import { art } from '../../ui/art';
import type { Pose } from '../../view/doll';
import { gag, pose, type Gag } from './gags';
import { ease, GUY, mix, v3, type Board } from './room';

/** The job in POSTS and what it looks like when somebody loves doing it. */
const DOES: Gag[] = ['nap', 'confetti', 'plant', 'cake', 'disco', 'ducks', 'bubbles', 'plane', 'joke', 'yarn'];
const PEOPLE: { look: Partial<Look>; wear: string[]; can: Pose; pics: string[]; k?: number }[] = [
  { look: { skin: 11, hair: 14, tex: 3, hairCol: 1, eyeCol: 1, eye: 5 }, wear: ['wrap-dress:0', 'ankle-boots:1', 'big-hoops:0'], can: 'dance', pics: ['dance', 'music'] }, { look: { ...GUY, skin: 1, hair: 0, tex: 0, hairCol: 9, eyeCol: 5, freckles: 2 }, wear: ['rugby-shirt:0', 'corduroy-trousers:0', 'high-tops:3'], can: 'laugh', pics: ['laugh', 'k-banana'] },
  { look: { skin: 5, hair: 3, tex: 1, hairCol: 21, eyeCol: 7, eye: 4, shape: 6 }, wear: ['cardigan-set:0', 'pleated-trousers:0', 'slim-loafers:0', 'reading-glasses:0'], can: 'cheer', pics: ['yarn', 'k-crown'] }, { look: { ...GUY, skin: 8, hair: 2, tex: 2, hairCol: 1, eyeCol: 2 }, wear: ['graphic-sweatshirt:1', 'straight-jeans:0', 'retro-sneakers:0'], can: 'wave', pics: ['wave', 'k-bolt'] },
  { look: { skin: 2, hair: 6, tex: 0, hairCol: 16, eyeCol: 2, eye: 3 }, wear: ['turtleneck:2', 'wide-trousers:0', 'ballet-flats:0'], can: 'model', pics: ['k-sparkle', 'star'] }, { look: { ...GUY, skin: 13, hair: 6, tex: 1, hairCol: 1, eyeCol: 1, beard: 2 }, wear: ['henley:1', 'waistcoat:1', 'pleated-trousers:1', 'brogues:2'], can: 'cheer', pics: ['cake', 'heart'] },
];
/** Three great people come in and all of them get a job: she decides who does what, and each shows at once why that was a brilliant idea. */
export async function hire(b: Board): Promise<void> {
  const { deck, w } = b; const { me } = w; const xs = [5.0, 6.1, 7.2]; const Z = -2.65; b.look({ at: [6.1, 1.25, Z], tall: 2.6, wide: 2.9, pitch: 9 }); me.put([3.95, -2.3], 60); const l = mix(PEOPLE).slice(0, 3); const jobs = mix(POSTS.map((_, i) => i)).slice(0, 3); const slide = (n: number): void => b.screen((x, W, H) => { const c = document.createElement('div'); c.innerHTML = art[POSTS[n]!.pic] ?? ''; const im = new Image(); im.onload = () => { x.fillStyle = '#fff4e6'; x.beginPath(); x.arc(W / 2, H / 2, H * 0.4, 0, 7); x.fill(); x.drawImage(im, W / 2 - H * 0.25, H * 0.25, H * 0.5, H * 0.5); b.slide.done(); }; im.src = `data:image/svg+xml,${encodeURIComponent((art[POSTS[n]!.pic] ?? '').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" '))}`; });
  deck.hint('bz-hire', 'Three great people'); const all = await Promise.all(l.map((q) => b.guest(q.look, q.wear, [9.4, Z], -90)));
  all.forEach((q, i) => { void b.move(1.1 + i * 0.25, (k) => { q.put([9.4 + (xs[i]! - 9.4) * ease(k), Z], -90); q.doll.pose = k < 1 ? 'walk' : 'idle'; q.doll.speed = 2; }).then(() => { q.put([xs[i]!, Z], -90); q.faceAngle(-4); }); }); await b.wait(1.9);
  for (const [i, q] of all.entries()) { const d = l[i]!; b.look({ at: [xs[i]!, 1.25, Z], tall: 2.0, wide: 1.6, pitch: 8 }); w.say(q, d.pics, 2); pose(b, q, d.can, 1.9); sfx.shuffle(); await b.wait(2); }
  const left = [...jobs]; const team = [...b.desk.team];
  for (const [i, q] of all.entries()) {
    b.look({ at: [xs[i]!, 1.25, Z], tall: 2.1, wide: 1.7, pitch: 8 }); deck.hint('bz-hire', 'Which job fits?'); q.doll.lookAt(null); const n = left.length > 1 ? await deck.choose(left.map((j) => ({ pic: POSTS[j]!.pic, label: POSTS[j]!.name, big: true, word: true }))) : 0; const job = left.splice(n, 1)[0]!; team.push(job); const p = POSTS[job]!; deck.hint(p.pic, p.name); slide(job);
    // A badge flies over and lands on them; then they get going.
    const badge = b.sheet(0.24, 0.3, 300); const { x, c } = badge; x.fillStyle = '#fffaf2'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = b.tint.hex; x.fillRect(0, 0, c.width, c.height * 0.2); const im = new Image(); im.src = `data:image/svg+xml,${encodeURIComponent((art[p.pic] ?? '').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" '))}`; await im.decode(); x.drawImage(im, c.width * 0.13, c.height * 0.28, c.width * 0.74, c.width * 0.74); badge.done(); me.act('wave', 1); badge.mesh.position.set(me.x + 0.3, 1.1, Z + 0.3); sfx.whoosh(); await b.fly(badge.mesh, v3(xs[i]!, 0.86, Z + 0.3), 0.6, 0.5, 0.8); sfx.ding(); tone(523, 523, 0.12, 0.08, 'triangle'); tone(784, 784, 0.3, 0.08, 'triangle', 0.1); pose(b, q, 'cheer', 1); await b.wait(0.9); void b.move(0.3, (k) => badge.mesh.scale.setScalar(Math.max(0.01, 0.8 * (1 - k))));
    b.look({ at: [6.1, 1.35, Z], tall: 2.6, wide: 2.7, pitch: 9 }); all.forEach((o, j) => { if (j !== i) o.doll.lookAt(v3(xs[i]!, 1.2, Z)); }); const g = DOES[job]!; await gag(b, g, q, v3(g === 'plant' || g === 'cake' ? xs[i]! + (i === 2 ? -0.55 : 0.55) : g === 'ducks' || g === 'yarn' ? 6.1 : xs[i]!, 0.03, g === 'ducks' || g === 'yarn' ? Z + 0.6 : g === 'plant' ? Z - 0.65 : g === 'nap' ? Z + 0.3 : Z + 0.15)); q.put([xs[i]!, Z], 0);
  }
  b.save({ team: team.slice(-12) }); deck.hint('k-party', 'Welcome!'); b.look({ at: [6.0, 1.3, Z], tall: 2.6, wide: 2.9, pitch: 9 }); for (const q of [me, ...all]) pose(b, q, 'cheer', 2.6); sfx.applause(); b.confetti(v3(6.1, 2.3, Z), 60); await b.wait(2.2);
}
