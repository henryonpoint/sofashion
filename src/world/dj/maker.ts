import { Club, type Side } from '../../audio/club';
import { recordOf, tile } from '../../audio/club-mix';
import type { Stem } from '../../audio/club-synth';
import { audio } from '../../audio/engine';
import { music } from '../../audio/music';
import { sfx } from '../../audio/sfx';
import { BANDS, COVERS, COLS, empty, FIRST_WORDS, flip, freeId, isOn, keepMix, LAST_WORDS, LAYERS, LEADS, lucky, mixName, newMix, plain, ROWS, type Layer, type Mix } from '../../game/mixes';
import { store } from '../../store';
import type { World } from '../world';
import { cover } from './covers';
import { button, copy, el, pic } from './desk';
import { editing } from './mine';

/** Where her track sounds: on a deck of the club, or by itself at home. */
export interface Stage { club: Club; side: Side; begin(): void }
const TAB: Record<Layer, { pic: string; name: string; stem: Stem; cols: string[] }> = {
  beat: { pic: 'x-dj-drums', name: 'Beat', stem: 'drums', cols: ['#ff7d9c', '#ffd45e', '#7de8ff', '#b79cff', '#8be8a8'] }, bass: { pic: 'x-dj-bass', name: 'Bass', stem: 'bass', cols: ['#b79cff', '#a48bff', '#8f7bff', '#7a6bff', '#6a5cff'] },
  tune: { pic: 'x-dj-tune', name: 'Tune', stem: 'lead', cols: ['#ff8fc0', '#ff9d7a', '#ffc46b', '#f5e36b', '#9be86b', '#5fe0b8', '#6fd2ff'] }, voice: { pic: 'x-dj-voice', name: 'Voice', stem: 'voice', cols: ['#ff8fc0', '#ffb07a', '#ffd45e', '#8be8a8', '#7de8ff'] },
};
const BAND_PIC = ['x-dj-chords', 'cb-club', 'x-dj-cans', 'x-dj-slow']; const LEAD_PIC = ['x-dj-pluck', 'x-dj-wood', 'x-dj-bells', 'x-dj-horn', 'x-dj-meow'];

/** The picture grid: paint tiles, hear them at once, and everything fits. Whatever she leaves is kept. */
export function openMaker(w: World, at: Stage | null, old: Mix | null, close: () => void): void {
  const id = old?.id ?? freeId(store.get().mixes); if (!id) { close(); return; } let m: Mix = old ?? newMix(id); if (!old) for (const l of ['bass', 'tune'] as const) m = lucky(m, l);
  let own: Club | null = null; if (!at) { const a = audio(); if (a) { music.rest(true); own = new Club(a.c, a.music, a.fx); at = { club: own, side: 0, begin: () => {} }; } } at?.begin();
  const root = el('djx dj-over'); const sheet = el('dj-sheet dj-make'); root.append(sheet); let layer: Layer = 'tune'; let bar = 0; let over = false; const wide = (): boolean => innerWidth > innerHeight; let was = wide();
  const dirty = new Set<Stem>(); let timer = 0; const hear = (...s: Stem[]): void => { for (const q of s) dirty.add(q); clearTimeout(timer); timer = window.setTimeout(() => { const l = [...dirty]; dirty.clear(); if (at && !over) void at.club.redraw(at.side, recordOf(m), l); }, 90); };
  const change = (n: Mix): void => { m = n; editing(m); }; editing(m);
  const save = (): void => { if (!empty(m)) store.set({ mixes: keepMix(store.get().mixes, m) }); };
  const end = (keep: boolean): void => { if (over) return; over = true; clearTimeout(timer); cancelAnimationFrame(raf); if (keep) save(); else store.set({ mixes: store.get().mixes.filter((q) => q.id !== id) }); editing(null); own?.stop(); if (own) music.rest(false); root.remove(); offPlace?.(); close(); }; let offPlace: (() => void) | null = null; const here = w.place; here?.leave(() => { if (offPlace) end(true); }); offPlace = () => { offPlace = null; };
  let grid: HTMLElement; let head: HTMLElement; let cells: { e: HTMLElement; r: number; c: number }[] = []; let line: HTMLElement;
  const name = (): void => { const n = el('dj-name'); const b = button('', '', 'Another cover', () => { change({ ...m, cover: (m.cover + 1) % COVERS }); sfx.pop(); name(); }); b.append(copy(cover(recordOf(m), m.cover))); const t = button('', mixName(m), 'Another name', () => { const r = (k: number): number => Math.floor(Math.random() * k); change({ ...m, name: [r(FIRST_WORDS.length), r(LAST_WORDS.length)] }); sfx.shuffle(); name(); }); t.style.minHeight = '44px'; n.append(b, t); head.firstElementChild?.replaceWith(n); };
  const paint = (): void => {
    const all = wide(); const cols = all ? COLS : 8; const from = all ? 0 : bar * 8; const g = el('dj-grid'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', TAB[layer].name); g.style.setProperty('--cols', String(cols)); line = el('', '', 's'); g.append(line); cells = [];
    for (let r = 0; r < ROWS[layer]; r++) for (let c = 0; c < cols; c++) { const e = document.createElement('i'); e.style.setProperty('--p', TAB[layer].cols[r]!); if ((c + from) % 8 < 1 || (c + from) % 8 === 4) e.className = 'beat'; e.classList.toggle('on', isOn(m, layer, r, c + from)); e.style.gridArea = `${r + 1}/${c + 1}`; g.append(e); cells.push({ e, r, c: c + from }); }
    // Touch one tile or paint over many: the first decides whether tiles go on or off.
    let to: boolean | null = null; let last = -1; const hit = (x: number, y: number): void => { const q = g.getBoundingClientRect(); const c = Math.floor((x - q.left - 5) / (q.width - 10) * cols); const r = Math.floor((y - q.top - 5) / (q.height - 10) * ROWS[layer]); if (c < 0 || c >= cols || r < 0 || r >= ROWS[layer]) return; const i = r * cols + c; if (i === last) return; last = i; const s = isOn(m, layer, r, c + from); to ??= !s; if (s === to) return; change(flip(m, layer, r, c + from)); cells[i]!.e.classList.toggle('on', to); if (to) at?.club.taste(tile(m, layer, r)); else sfx.tap(); hear(TAB[layer].stem); };
    g.onpointerdown = (e) => { if (e.button) return; try { g.setPointerCapture(e.pointerId); } catch { /* fine */ } to = null; last = -1; hit(e.clientX, e.clientY); }; g.onpointermove = (e) => { if (to !== null) hit(e.clientX, e.clientY); }; g.onpointerup = g.onpointercancel = () => { to = null; }; grid?.replaceWith(g); grid = g;
  };
  const build = (): void => {
    was = wide(); sheet.replaceChildren(); head = el('dj-head', '<span></span>'); head.append(button('dj-pill go', `${pic('x-dj-ok')}<span>Done</span>`, 'Done', () => { sfx.star(); end(true); })); const tabs = el('dj-tabs'); for (const l of LAYERS) { const b = button('', pic(TAB[l].pic), TAB[l].name, () => { layer = l; sfx.tap(); for (const q of tabs.children) q.setAttribute('aria-pressed', String(q === b)); paint(); }); b.setAttribute('aria-pressed', String(l === layer)); tabs.append(b); }
    const opts = el('dj-opts'); const a = el('', '', 'span'); const z = el('', '', 'span'); if (!was) for (const i of [0, 1]) { const b = button('', String(i + 1), `Part ${i + 1}`, () => { bar = i; sfx.tap(); for (const q of a.children) q.setAttribute('aria-pressed', String(q === b)); paint(); }); b.setAttribute('aria-pressed', String(i === bar)); a.append(b); }
    z.append(button('', pic('x-dj-dice'), 'Surprise me', () => { change(lucky(m, layer)); sfx.shuffle(); paint(); hear(TAB[layer].stem); })); const band = button('', pic(BAND_PIC[m.band]!), 'Another band', () => { change({ ...m, band: (m.band + 1) % BANDS }); band.innerHTML = pic(BAND_PIC[m.band]!); sfx.pop(); hear('chords', 'bass', 'drums', 'lead', 'voice'); }); const lead = button('', pic(LEAD_PIC[m.lead]!), 'Another instrument', () => { change({ ...m, lead: (m.lead + 1) % LEADS }); lead.innerHTML = pic(LEAD_PIC[m.lead]!); at?.club.taste(tile(m, 'tune', 3)); hear('lead'); });
    const star = button('', pic('star'), 'My signature drop', () => { change(m.star ? plain(m) : { ...m, star: true }); star.setAttribute('aria-pressed', String(!!m.star)); if (m.star) sfx.star(); else sfx.pop(); }); star.setAttribute('aria-pressed', String(!!m.star)); z.append(band, lead, star);
    if (old) { let sure = 0; const bin = button('', pic('x-dj-bin'), 'Throw away', () => { if (performance.now() - sure < 3000) { end(false); return; } sure = performance.now(); bin.innerHTML = '?'; sfx.pop(); setTimeout(() => { bin.innerHTML = pic('x-dj-bin'); }, 3000); }); z.append(bin); } opts.append(a, z); grid = el('dj-grid'); sheet.append(head, tabs, grid, opts); name(); paint();
  };
  build(); w.pins.root.parentElement!.append(root); if (at) void at.club.redraw(at.side, recordOf(m), ['drums', 'bass', 'chords', 'lead', 'voice']).then(() => { if (own) return; }); if (at) at.club.cross(at.side ? 1 : -1);
  let raf = 0; let t = performance.now(); const tick = (n: number): void => { raf = requestAnimationFrame(tick); const dt = Math.min(0.1, (n - t) / 1000); t = n; if (own) { const s = store.get(); own.switches(s.music, s.sound); own.step(dt); } if (was !== wide()) build(); if (!at) { line.hidden = true; return; } const c = Math.floor((((at.club.loop * 2) % COLS) + COLS) % COLS); const show = was || Math.floor(c / 8) === bar; line.hidden = !show; if (show) line.style.transform = `translateX(${(was ? c : c % 8) * 100}%)`; }; raf = requestAnimationFrame(tick);
}
