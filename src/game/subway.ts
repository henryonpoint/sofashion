/** The subway lines. `to` is where she comes out; stops with stairs on the street arrive at the arrival point `subway`. */
export interface Stop { id: string; name: string; icon: string; to: string; x: number; y: number; col: string }
export const STOPS: Stop[] = [
  { id: 'street', name: 'Downtown', icon: 'street', to: 'street.subway', x: 62, y: 58, col: '#ff5a92' },
  { id: 'avenue', name: 'Avenue', icon: 's-avenue', to: 'avenue.subway', x: 262, y: 82, col: '#9a62e8' },
  { id: 'park', name: 'Park', icon: 'spring', to: 'park.subway', x: 82, y: 178, col: '#2fae85' },
  { id: 'beach', name: 'Beach', icon: 'summer', to: 'beach.subway', x: 250, y: 192, col: '#3f8fe8' },
];
export const stop = (id: string): Stop => STOPS.find((s) => s.id === id) ?? STOPS[0]!;
/** Where she can ride to from here: everywhere else. */
export const canRide = (from: string, to: string): boolean => from !== to && STOPS.some((s) => s.id === to);
/** Which station she is in. Remembered while the game is open. */
export const trip = { at: 'street' };
/** Seconds of the ride: when daylight comes, and when the train arrives. */
export const RIDE = { party: 0.5, light: 3.3, dog: 4.2, end: 8.6 };
