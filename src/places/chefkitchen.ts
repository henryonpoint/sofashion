import * as THREE from 'three';
import * as snd from '../audio/chef';
import { sfx } from '../audio/sfx';
import { MAX_MENU, type Creation } from '../game/menu';
import { store } from '../store';
import type { Book } from '../world/chef/book';
import { Brigade } from '../world/chef/brigade';
import { coat } from '../world/chef/coat';
import { ChefHud } from '../world/chef/hud';
import type { Service } from '../world/chef/service';
import type { Studio } from '../world/chef/studio';
import { diningView } from '../world/chef/view';
import { menuWall } from '../world/chef/wall';
import { Play } from '../world/play';
import { PLACES, type PlaceCode } from '../world/world';

const code: PlaceCode = (w, p) => {
  const g = new Play(w, p); const { fx } = g; const team = new Brigade(g, w); const dress = coat(w, p); g.later(0.8, dress.wear); g.later(2.5, dress.wear); // the page may dress her itself when the game opens here
  diningView(g); menuWall(g);

  // ---------- her jacket ----------
  p.on('dress', () => { void w.blink(() => { const on = dress.next(); w.me.faceAngle(0); w.me.act(on ? 'model' : 'cheer', 2); sfx.sparkle(); w.say(w.me, on ? ['x-ch-hat', 'heart'] : ['hanger', 'heart'], 1.7); fx.burst([w.me.x, 1.4, w.me.z], { n: 22, up: 1.5, out: 1, cols: ['#e0b45c', '#fffdf8', '#2f6a5e', '#f3c6cb'] }); if (on) g.later(1, () => team.yes()); }); });

  // ---------- the pantry changes its colors ----------
  p.on('out', () => { for (const i of [0, 1]) { const d = p.built.props.get(`door${i}`); if (d) { let t = 0; p.each((dt) => { t += dt; d.rotation.y = (i ? 1 : -1) * Math.sin(Math.min(1, t * 2) * Math.PI) * 0.9 * Math.exp(-t); }); } } sfx.door(); w.go(PLACES.includes('comet') ? 'comet.kitchen' : 'park'); });

  // ---------- a new dish, and her menu ----------
  const hud = new ChefHud(w); let studio: Studio | null = null; let book: Book | null = null; let table: Service | null = null; let here = true; let loading = false;
  const alone = (): boolean => here && !studio && !book && !table && !loading && !w.busy;
  const wait = async <T>(f: () => Promise<T>, then: (m: T) => void): Promise<void> => { loading = true; try { const m = await f(); loading = false; if (alone()) then(m); } catch { loading = false; if (here) w.say(w.me, ['x-ch-plate', '?'], 1.5); } };
  const create = (d: Creation | null): void => { if (!d && store.get().menu.length >= MAX_MENU) { w.say(w.me, ['x-ch-menu', 'x-ch-pen'], 2); open(); return; } void wait(() => import('../world/chef/studio'), (m) => { studio = new m.Studio(g, w, hud, team, d, (saved) => { studio = null; if (saved) { w.me.act('cheer', 1.6); w.say(w.me, ['x-ch-plate', 'heart'], 2); } }); }); };
  const open = (): void => { void wait(() => import('../world/chef/book'), (m) => { book = new m.Book(w, hud, create, () => { book = null; }); }); };
  p.on('create', () => { if (alone()) create(null); }); p.on('menu', () => { if (alone()) open(); });
  const serve = (): void => { void wait(() => import('../world/chef/service'), (m) => { table = new m.Service(g, w, hud, team, (again) => { table = null; if (again) serve(); }); }); };
  p.on('service', () => { if (alone()) serve(); });
  p.each((dt) => { studio?.tick(dt); table?.tick(dt); });
  p.leave(() => { here = false; studio?.free(); table?.free(); studio = table = null; book = null; w.busy = false; w.grab = null; hud.gone(); if (import.meta.env.DEV) delete (window as unknown as { chef?: unknown }).chef; });
  if (import.meta.env.DEV) (window as unknown as { chef: unknown }).chef = { studio: () => studio, table: () => table, create, hud };
  void THREE; void snd;
};
export default code;
