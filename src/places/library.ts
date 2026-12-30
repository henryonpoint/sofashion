import type { PlaceCode } from '../world/world';
import { store } from '../store';
import { Hall, heightAt } from '../world/library/hall';
const code: PlaceCode = (w, p) => {
  p.ground(heightAt); const hall = new Hall(store.get().season); p.built.root.add(hall.root); p.each((dt) => { const { season, time } = store.get(); hall.step(dt, season, time); }); p.leave(() => hall.dispose());
  if (import.meta.env.DEV) (window as unknown as { lib: unknown }).lib = { hall };
};
export default code;
