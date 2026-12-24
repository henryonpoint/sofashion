import * as THREE from 'three';

export interface Touch { x: number; y: number; /** Total distance moved so far, in pixels. */ moved: number }
/** Whatever is on screen: the character creator or the world. */
export interface Show {
  /** Move everything on, then draw with `stage.renderer`. */
  frame(dt: number, t: number, w: number, h: number): void;
  down?(p: Touch): void;
  drag?(p: Touch, dx: number, dy: number): void;
  up?(p: Touch, cancelled: boolean): void;
  tap?(p: Touch): void;
  /** The mouse moved with no button down, or left. */
  hover?(p: Touch | null): void;
  /** Above 1 zooms in. */
  pinch?(k: number): void;
}

/** Owns the one canvas: size, sharpness, touches and the clock. */
export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  show: Show | null = null;
  private last = 0; private slow = 0; private dpr: number; private t = 0;
  constructor(readonly canvas: HTMLCanvasElement, readonly lite: boolean) {
    this.dpr = lite ? 1 : Math.min(2.5, devicePixelRatio || 1);
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !lite, alpha: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); try { sessionStorage.setItem('lite', '1'); } catch { /* fine */ } setTimeout(() => location.reload(), 300); });
    const on = new Map<number, Touch>(); let gap = 0; let pinched = false;
    const at = (e: PointerEvent): [number, number] => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    canvas.addEventListener('pointerdown', (e) => {
      if (on.size > 1) return;
      try { canvas.setPointerCapture(e.pointerId); } catch { /* fine */ }
      const [x, y] = at(e); const p = { x, y, moved: 0 }; on.set(e.pointerId, p);
      if (on.size === 1) { pinched = false; this.show?.down?.(p); } else { pinched = true; gap = 0; this.show?.up?.([...on.values()][0]!, true); }
    });
    canvas.addEventListener('pointermove', (e) => {
      const p = on.get(e.pointerId); if (!p) { if (e.pointerType === 'mouse' && !e.buttons) { const [x, y] = at(e); this.show?.hover?.({ x, y, moved: 0 }); } return; }
      const [x, y] = at(e); const dx = x - p.x; const dy = y - p.y; p.x = x; p.y = y; p.moved += Math.hypot(dx, dy);
      if (on.size === 2) { const [a, b] = [...on.values()] as [Touch, Touch]; const g = Math.hypot(a.x - b.x, a.y - b.y); if (gap) this.show?.pinch?.(g / gap); gap = g; } else if (!pinched) this.show?.drag?.(p, dx, dy);
    });
    const up = (e: PointerEvent): void => {
      const p = on.get(e.pointerId); if (!p) return; on.delete(e.pointerId);
      if (pinched) return;
      const stop = e.type !== 'pointerup'; this.show?.up?.(p, stop);
      if (!stop && p.moved < 9) this.show?.tap?.(p);
    };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('pointerleave', () => { if (!on.size) this.show?.hover?.(null); });
    canvas.addEventListener('wheel', (e) => { e.preventDefault(); this.show?.pinch?.(Math.exp(-e.deltaY * 0.0012)); }, { passive: false });
    requestAnimationFrame(this.frame);
  }
  private frame = (now: number): void => {
    requestAnimationFrame(this.frame);
    const raw = (now - this.last) / 1000; this.last = now;
    if (document.hidden || !this.show) return;
    const dt = Math.min(0.05, raw); this.t += dt;
    // Quietly lower the sharpness if the phone is struggling.
    if (raw < 0.5) { this.slow = raw > 0.026 ? this.slow + raw : Math.max(0, this.slow - raw * 2); if (this.slow > 1.5 && this.dpr > 1) { this.dpr = Math.max(1, this.dpr - 0.5); this.slow = 0; } }
    const w = this.canvas.clientWidth; const h = this.canvas.clientHeight; if (!w || !h) return;
    const size = this.renderer.getSize(new THREE.Vector2());
    if (size.x !== w || size.y !== h || this.renderer.getPixelRatio() !== this.dpr) { this.renderer.setPixelRatio(this.dpr); this.renderer.setSize(w, h, false); }
    this.show.frame(dt, this.t, w, h);
  };
}
