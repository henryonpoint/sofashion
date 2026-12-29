import { sfx } from '../../audio/sfx';
import { art } from '../../ui/art';
import './boss.css';

/** One thing she can pick: a picture by name, a real picture, or just a color. `word` also writes the name under it. */
export interface Tile { pic?: string; img?: string; col?: string; label: string; big?: boolean; word?: boolean }
const X = '<svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19" stroke="#5a2a3c" stroke-width="4" stroke-linecap="round"/></svg>';

/** The tray she decides with. Pictures first; at most one short line on top. */
export class Deck {
  private top = document.createElement('div'); private box = document.createElement('section'); private tray = document.createElement('div'); private row = document.createElement('div'); private tip = document.createElement('div'); private keys: AbortController | null = null;
  constructor(host: HTMLElement, quit: () => void) {
    this.top.className = 'bzd-top'; this.box.className = 'bzd'; this.tray.className = 'bzd-tray'; this.row.className = 'bzd-row'; this.tip.className = 'bzd-hint'; this.tip.setAttribute('role', 'status');
    const x = document.createElement('button'); x.className = 'bzd-x'; x.innerHTML = X; x.setAttribute('aria-label', 'Stop'); x.onclick = () => { sfx.tap(); quit(); };
    this.top.append(this.tip, x); this.box.append(this.tray, this.row); host.append(this.top, this.box); this.off();
  }
  /** Shows only what is asked for next. */
  clear(): void { this.tray.hidden = this.row.hidden = true; this.box.hidden = true; this.tray.replaceChildren(); this.row.replaceChildren(); this.keys?.abort(); this.keys = null; }
  off(): void { this.clear(); this.tip.hidden = true; this.top.hidden = true; }
  on(): void { this.top.hidden = false; }
  hint(pic: string | null, text = ''): void { this.on(); this.tip.hidden = !pic; if (!pic) return; this.tip.innerHTML = `<span>${art[pic] ?? ''}</span>${text}`; this.tip.style.animation = 'none'; void this.tip.offsetWidth; this.tip.style.animation = ''; }
  /** A row of pictures that stays; `on` is the one she has now. */
  tiles(list: readonly Tile[], on: number, pick: (i: number) => void): void {
    this.on(); this.box.hidden = false; this.tray.hidden = !list.length; const all = list.map((t, i) => {
      const b = document.createElement('button'); b.setAttribute('aria-label', t.label); b.title = t.label; b.className = [t.col && !t.pic && !t.img ? 'col' : '', t.big ? 'big' : '', t.word ? 'word' : ''].join(' ').trim(); if (t.col) b.style.background = t.col; b.setAttribute('aria-pressed', String(i === on));
      if (t.img) { const im = new Image(); im.src = t.img; im.alt = ''; b.append(im); } else if (t.pic) { const s = document.createElement('span'); s.innerHTML = art[t.pic] ?? ''; b.append(s); } if (t.word) { const e = document.createElement('em'); e.textContent = t.label; b.append(e); }
      b.onclick = () => { all.forEach((q, j) => q.setAttribute('aria-pressed', String(j === i))); pick(i); }; return b;
    }); this.tray.replaceChildren(...all); this.tray.style.animation = 'none'; void this.tray.offsetWidth; this.tray.style.animation = '';
  }
  /** Waits for one of the pictures. */
  choose(list: readonly Tile[]): Promise<number> { return new Promise((r) => this.tiles(list, -1, (i) => { sfx.pop(); this.clear(); r(i); })); }
  /** Waits for the golden button. Enter works too. */
  ok(label: string, pic = 'bz-ok'): Promise<void> {
    this.on(); this.box.hidden = false; this.row.hidden = false; const b = document.createElement('button'); b.className = 'bzd-ok'; b.innerHTML = `<span>${art[pic] ?? ''}</span>`; b.append(label); this.row.replaceChildren(b); b.style.pointerEvents = 'auto';
    return new Promise((r) => { b.onclick = () => { sfx.pop(); this.clear(); r(); }; });
  }
  gone(): void { this.clear(); this.top.remove(); this.box.remove(); }
}
