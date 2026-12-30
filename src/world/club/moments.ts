import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import type { Fame } from '../../game/club';
import { store } from '../../store';
import { calm } from '../../view/calm';
import type { Play } from '../play';
import { snap } from '../rides/kit';
import type { Place, World } from '../world';
import type { Dance } from './dance';
import type { Room } from './room';

/** Two big wings of light on the wall between the stairs. She stands in front of them, they open, and there is a photo. */
export class Wings {
  /** A photo is being taken. */ on = false; private open = 0; private want = 0; private t = 0;
  constructor(private w: World, p: Place, private g: Play) {
    const l = p.built.props.get('wing-1'); const r = p.built.props.get('wing1');
    p.each((dt) => { this.t += dt; this.open += (this.want - this.open) * Math.min(1, dt * 2.2); const a = 0.85 * (1 - this.open) + (calm() ? 0 : Math.sin(this.t * 1.5) * 0.07); if (r) r.rotation.y = -a * 0.75; if (l) l.rotation.y = a * 0.75; });
  }
  pose(): void {
    const { w, g } = this; if (w.busy) return; w.busy = this.on = true; this.want = 1; w.me.faceAngle(0); w.me.act('model', 4); const tall = w.stage.canvas.clientHeight > w.stage.canvas.clientWidth; g.begin({ at: new THREE.Vector3(0, 1.0, -14.7), tall: tall ? 4.6 : 2.9, wide: 3, pitch: 2, ease: 2.6, clear: 3 }); sfx.sparkle();
    g.later(1.6, () => { w.me.doll.pose = 'cheer'; }); g.later(2.4, () => { const url = snap(w, { at: [0, 1.12, -14.7], tall: 3.1, pitch: 1, clear: 3 }); sfx.camera(); w.busy = this.on = false; g.end(); this.want = 0; w.me.act('laugh', 1.2); g.later(0.5, () => w.sheet('fr-river', { urls: [url] })); });
  }
}

/** The club has made her something new: she stands ten metres tall on the screens and the whole hall celebrates. No name anywhere, only her. */
export function party(w: World, room: Room, dance: Dance, f: Fame): void {
  const { g } = room; const m = w.me; w.busy = true; dance.show = 1; dance.grand = true; w.hidePins(true); const tall = w.stage.canvas.clientHeight > w.stage.canvas.clientWidth; m.stand(); m.put([0, 0.4], 0); dance.me.go('hands'); dance.party = true; w.focus = { at: new THREE.Vector3(0, 4.4, -1.5), tall: tall ? 13 : 9.6, wide: 5, yaw: 0, pitch: 3, ease: 1.6, clear: 30 }; room.screen(5); room.beams(5);
  const boom = (): void => { room.confetti(); room.hands(6); room.jump(5); sfx.applause(); }; g.later(0.4, boom); g.later(2.2, () => { dance.me.go('jump'); room.clap(5); }); g.later(3.6, () => { room.confetti(); room.lights(true); room.wave(); dance.me.go('heart'); }); g.later(6, () => { boom(); w.say(m, ['star', 'cb-dj', 'star'], 2.6); if (store.once(`fame:${f.id}`)) store.earn(40, 2); });
  g.later(8.6, () => { room.lights(false); dance.party = false; dance.show = 0; dance.grand = false; dance.me.stop(); w.focus = null; w.hidePins(false); w.busy = false; });
}
