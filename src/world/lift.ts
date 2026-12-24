import { sfx } from '../audio/sfx';
import type { Place, World } from './world';

/** The trip she is on: the floor she left, and the floor she is sent to without asking (after moving up). */
export const trip: { from: string | null; to: string | null } = { from: null, to: null };

/** The elevator doors on any floor above the lobby: they close behind her when she arrives, and open when she leaves. Give the answer to p.on('lift'). */
export function liftDoors(w: World, p: Place): () => void {
  const door = p.built.props.get('lift'); let open = trip.from === '*' ? 1 : 0; let want = 0; trip.from = null;
  p.each((dt) => { open += (want - open) * (1 - Math.exp(-dt * 6)); for (const c of door?.children ?? []) if (c.userData.g === 'l' || c.userData.g === 'r') c.position.x = (c.userData.g === 'l' ? -1 : 1) * open * 0.7; });
  return () => { want = 1; sfx.ding(); w.busy = true; w.me.faceAngle(180); setTimeout(() => { if (w.place !== p) return; trip.from = p.def.id; w.busy = false; void w.go('lobby.lift'); }, 520); };
}
