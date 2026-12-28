import { useEffect, useState, type ReactNode } from 'react';
import { carDef, type CarLook } from '../game/cars';
import { askCar, carKey, keptCar } from '../view/carpic';
import { Pic } from './App';

/** A picture of a car as she painted it; the plain picture of the model until it is ready. Call drawCarsWith once before. */
export function CarPic({ model, look }: { model: string; look: CarLook }): ReactNode {
  const key = carKey(model, look); const [got, setGot] = useState<[string, string]>(['', '']);
  useEffect(() => (keptCar(key) ? undefined : askCar(model, look, (u) => setGot([key, u]))), [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const u = keptCar(key) ?? (got[0] === key ? got[1] : ''); return u ? <i className="gx-car" style={{ backgroundImage: `url(${u})` }} /> : <i className="gx-car wait"><Pic n={carDef(model).icon} /></i>;
}
