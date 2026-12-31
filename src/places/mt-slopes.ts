import { Play } from '../world/play';
import type { PlaceCode } from '../world/world';
import { base, ground } from '../world/montana/slopes/land';
import { buildings } from '../world/montana/slopes/build';
import { Air } from '../world/montana/slopes/air';
import { Hud } from '../world/rides/kit';
const code: PlaceCode = (w, p) => { const g = new Play(w, p); const hud = new Hud(w.pins.root.closest('#game') ?? document.body); p.ground(ground); const b = base(g); buildings(g, b.near); const air = new Air(g, hud, b.far); p.each((dt, t) => { b.near.visible = !air.on; air.step(dt, t); }); Object.assign(window, { air }); };
export default code;
