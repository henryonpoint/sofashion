import { useEffect, useRef, useState } from 'react';

/** A number that counts up to its new value, and drops at once when something is bought. */
export function useTick(to: number): number {
  const [n, set] = useState(to); const at = useRef(to);
  useEffect(() => {
    if (to <= at.current) { at.current = to; set(to); return; }
    const from = at.current; const t0 = performance.now() + 450; let h = 0; const run = (t: number): void => { const k = Math.min(1, Math.max(0, (t - t0) / 650)); at.current = Math.round(from + (to - from) * k); set(at.current); if (k < 1) h = requestAnimationFrame(run); }; h = requestAnimationFrame(run); return () => cancelAnimationFrame(h);
  }, [to]);
  return n;
}
