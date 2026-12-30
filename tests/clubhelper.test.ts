import { afterEach, expect, it, vi } from 'vitest';
import { TRACKS } from '../src/audio/club-tracks';

/** An audio context that makes no sound: every node takes whatever it is told. */
const node = (): unknown => new Proxy(function () { /* */ }, { get: (_, k) => (k === 'value' ? 0 : k === 'then' ? undefined : node()), set: () => true, apply: (_t, _s, a) => a[0] ?? node() });
const context = (): BaseAudioContext => new Proxy({}, { get: (_, k) => (k === 'currentTime' ? 0 : k === 'sampleRate' ? 44100 : k === 'audioWorklet' ? undefined : () => node()) }) as BaseAudioContext;
afterEach(() => vi.unstubAllGlobals());

it('one club stopping never takes the helper away from the next one', async () => {
  let open = 0; vi.stubGlobal('Worker', class { onmessage: ((e: unknown) => void) | null = null; constructor() { open++; } postMessage(): void { /* */ } terminate(): void { open--; } });
  const { Club } = await import('../src/audio/club'); const make = (silent = false): InstanceType<typeof Club> => new Club(context(), node() as AudioNode, node() as AudioNode, 0, false, silent);
  const still = make(true); const hall = make(); void hall.load(0, TRACKS[0]!); await Promise.resolve(); expect(open).toBe(1);
  still.stop(0); expect(open).toBe(1); const beach = make(); beach.stop(0); expect(open).toBe(1); hall.stop(0); hall.stop(0); expect(open).toBe(0);
});
