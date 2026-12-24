import { sfx, tone } from '../audio/sfx';
import room from '../data/rooms/home.json';
import type { RoomDef } from '../game/types';
import { store } from '../store';
import { art } from '../ui/art';
import '../ui/sheets/decorate.css';
import { Decorator, LOOKS } from '../world/decorate';
import { decorators } from '../world/decorators';
import type { PlaceCode } from '../world/world';

const code: PlaceCode = (w, p) => {
  const d = new Decorator(w, p, room as unknown as RoomDef, 'home'); decorators.now = d; if (import.meta.env.DEV) Object.assign(window, { looks: { d, LOOKS } });
  p.on('out', () => { sfx.door(); d.shell.door = 1; d.later(0.32, () => { void w.go('street.home'); }); });
  p.on('curtain', () => {
    const open = d.shell.curtain > 0.5; if (d.state.curtain.id !== 'none') { d.shell.curtain = open ? 0 : 1; [0, 0.08, 0.16].forEach((t) => tone(open ? 700 : 500, open ? 500 : 760, 0.08, 0.05, 'triangle', t)); if (!open) w.say(w.me, [{ day: 'sun', sunset: 'sunset', night: 'moon' }[store.get().time], 'heart'], 1.8); }
    else { w.me.act('wave', 1.6); w.say(w.me, ['bird', 'heart'], 1.8); }
  });
  // The floating button. It hides while any panel is open.
  const b = document.createElement('button'); b.className = 'decorate-go'; b.innerHTML = `${art.decorate}<span>Decorate</span>`; b.onclick = () => { if (w.busy) return; sfx.pop(); w.sheet('decorate'); }; w.pins.root.parentElement!.append(b);
  p.leave(() => { b.remove(); if (decorators.now === d) decorators.now = null; });
};
export default code;
