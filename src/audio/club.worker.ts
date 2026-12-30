import { shout, stem, type Shout, type Stem, type Track } from './club-synth';

/** Draws the club's loops beside the game, one stem at a time. */
self.onmessage = (e: MessageEvent<{ n: number; track?: Track; stem?: Stem; shout?: Shout }>): void => {
  const { n, track, stem: s, shout: k } = e.data; const o = track && s ? stem(track, s) : shout(k!); const one = s === 'bass' || k === 'fresh' || k === 'boom'; const R = one ? null : o.R;
  (self as unknown as { postMessage(m: unknown, t: Transferable[]): void }).postMessage({ n, L: o.L, R }, [o.L.buffer as ArrayBuffer, ...(R ? [R.buffer as ArrayBuffer] : [])]);
};
