import { sfx } from '../../audio/sfx';
import { MAX_MENU, titleOf, type Creation } from '../../game/menu';
import { store } from '../../store';
import { platePicture } from '../../view/gourmet/pic';
import type { World } from '../world';
import { button, el, pic, type ChefHud } from './hud';

/** Her menu as a book: every dish by picture. A star means guests get it tonight; a dish can be changed or taken off. */
export class Book {
  private root = el('ck-book'); private page = el('ck-page'); private sure = false;
  constructor(private w: World, private hud: ChefHud, private make: (d: Creation | null) => void, private over: () => void) { hud.show(true); w.busy = true; w.hidePins(true); this.root.append(this.page); this.root.onclick = (e) => { if (e.target === this.root) this.close(); }; hud.put(this.root); this.all(); sfx.sparkle(); }
  private x(f: () => void): HTMLElement { const b = button({ pic: 'x-ch-clear', label: 'Close', tap: f }); b.classList.add('ck-x'); return b; }
  private img(d: Creation, px: number): string { return `<img alt="" src="${platePicture(this.w.stage.renderer, d, px)}">`; }
  private all(): void {
    const { menu } = store.get(); const g = el('ck-grid'); const top = el('ck-top', pic('x-ch-comet'));
    g.append(...menu.map((d) => { const b = document.createElement('button'); b.innerHTML = `${this.img(d, 256)}<i class="${d.on ? '' : 'off'}">${pic('s-star')}</i>`; b.setAttribute('aria-label', titleOf(d)); b.onclick = () => { sfx.tap(); this.one(d.id); }; return b; }));
    if (menu.length < MAX_MENU) { const b = document.createElement('button'); b.className = 'new'; b.innerHTML = pic('x-ch-plate'); b.setAttribute('aria-label', 'New dish'); b.onclick = () => { this.close(); this.make(null); }; g.append(b); } this.page.replaceChildren(this.x(() => this.close()), top, g);
  }
  private one(id: string): void {
    const d = store.get().menu.find((q) => q.id === id); if (!d) { this.all(); return; } this.sure = false; const box = el('ck-big', this.img(d, 512)); const h = document.createElement('h2'); h.textContent = titleOf(d); const row = el('ck-row');
    const star = button({ pic: 's-star', label: 'Tonight', cls: d.on ? 'do' : 'off', tap: () => { store.set({ menu: store.get().menu.map((q) => (q.id === id ? { ...q, on: !q.on } : q)) }); sfx.pick(); this.one(id); } }); star.setAttribute('aria-pressed', String(d.on));
    const bin = button({ pic: 'x-ch-bin', label: 'Take off', tap: () => { if (!this.sure) { this.sure = true; bin.classList.add('sure'); sfx.nope(); return; } store.set({ menu: store.get().menu.filter((q) => q.id !== id) }); sfx.whoosh(); this.all(); } });
    row.append(button({ pic: 'x-ch-back', label: 'Back', tap: () => { sfx.tap(); this.all(); } }), star, button({ pic: 'x-ch-pen', label: 'Change', tap: () => { this.close(); this.make(d); } }), bin); box.append(h, row); this.page.replaceChildren(this.x(() => this.close()), box);
  }
  private closed = false;
  close(): void { if (this.closed) return; this.closed = true; this.root.remove(); this.hud.take(this.root); this.hud.show(false); this.w.busy = false; this.w.hidePins(false); this.over(); }
}
