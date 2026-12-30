import type { PlaceCode } from '../world/world';

/** The sports field. The seats, the teams and all there is to do come a moment later; a tap that was quicker is kept until then. */
const code: PlaceCode = (w, p) => {
  p.ground((x, z) => { const d = Math.hypot(x - 6.6, z - 2.0); return d < 1.55 ? 0.155 : 0; });
  let early = ''; for (const a of ['play', 'cheer', 'band', 'mascot', 'stands', 'paint', 'snack', 'show'] as const) p.on(a, () => { early = a; });
  void import('../world/field').then((m) => { if (w.place !== p) return; m.start(w, p); if (early && !w.busy) w.use(early); }).catch(() => { /* not on this device: the field is quiet today */ });
};
export default code;
