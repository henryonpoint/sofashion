// Renders sound without a speaker so it can be measured. In the page: await render('cafe', 40, false) or await effects()
import { room } from '../src/audio/engine';
import { MOODS, Player, type MoodName } from '../src/audio/music';
import { sfx } from '../src/audio/sfx';
function pack(b: AudioBuffer): string { const l = b.getChannelData(0); const r = b.getChannelData(1); const o = new Int16Array(l.length * 2); for (let i = 0; i < l.length; i++) { o[i * 2] = Math.max(-1, Math.min(1, l[i]!)) * 32767; o[i * 2 + 1] = Math.max(-1, Math.min(1, r[i]!)) * 32767; } let s = ''; const u = new Uint8Array(o.buffer); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }
async function render(name: MoodName, secs: number, night: boolean): Promise<{ l: string }> {
  const c = new OfflineAudioContext(2, 44100 * secs, 44100); const rv = room(c, 1.9, 0.62); rv.connect(c.destination); const p = new Player(c, c.destination, rv, name, night, 0.05, true); p.gain.gain.value = 0.62; p.fill(secs); return { l: pack(await c.startRendering()) };
}
/** Every sound effect, two seconds each, through the game's own engine. */
async function effects(): Promise<{ l: string; names: string[] }> {
  const names = Object.keys(sfx); const c = new OfflineAudioContext(2, 44100 * 2 * names.length, 44100); Object.assign(window, { AudioContext: function () { return c; } }); Object.defineProperty(c, 'state', { get: () => 'running' }); dispatchEvent(new PointerEvent('pointerdown')); dispatchEvent(new PointerEvent('pointerup')); dispatchEvent(new MouseEvent('click'));
  names.forEach((n, i) => { void c.suspend(i * 2 + 0.02).then(() => { try { (sfx as unknown as Record<string, (x?: string) => void>)[n]!(n === 'step' ? 'stone' : undefined); } catch (e) { console.log(n, e); } void OfflineAudioContext.prototype.resume.call(c); }); });
  return { l: pack(await c.startRendering()), names };
}
Object.assign(window, { render, effects, moods: Object.keys(MOODS) }); document.title = 'ready';
