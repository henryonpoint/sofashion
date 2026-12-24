// Renders music without a speaker so it can be measured. In the page: await render('cafe', 40, false)
import { room } from '../src/audio/engine';
import { MOODS, Player, type MoodName } from '../src/audio/music';
async function render(name: MoodName, secs: number, night: boolean): Promise<{ sr: number; l: string }> {
  const c = new OfflineAudioContext(2, 44100 * secs, 44100); const rv = room(c, 1.9, 0.62); rv.connect(c.destination); const p = new Player(c, c.destination, rv, name, night, 0.05, true); p.gain.gain.value = 0.62; p.fill(secs); const b = await c.startRendering(); const l = b.getChannelData(0); const r = b.getChannelData(1); const o = new Int16Array(l.length * 2); for (let i = 0; i < l.length; i++) { o[i * 2] = Math.max(-1, Math.min(1, l[i]!)) * 32767; o[i * 2 + 1] = Math.max(-1, Math.min(1, r[i]!)) * 32767; }
  let s = ''; const u = new Uint8Array(o.buffer); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return { sr: 44100, l: btoa(s) };
}
Object.assign(window, { render, moods: Object.keys(MOODS) }); document.title = 'ready';
