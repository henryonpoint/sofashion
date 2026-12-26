/** Milk on coffee. Pouring pushes what is already there outwards, a stirring stick pulls it along: the way marbled paper is made, so every scribble turns into ribbons and petals. */
export const MILKS = [{ id: 'milk', name: 'Milk', c: '#fff6e8' }, { id: 'berry', name: 'Strawberry', c: '#ff9db8' }, { id: 'matcha', name: 'Matcha', c: '#a9cf7c' }, { id: 'cocoa', name: 'Cocoa', c: '#5b3324' }, { id: 'sky', name: 'Blueberry', c: '#a99cf0' }] as const;
/** How often a stroke is repeated around the cup: once, mirrored, as petals. */
export const FOLDS = [1, 2, 6] as const; export type Fold = (typeof FOLDS)[number];
export type Tool = 'pour' | 'swirl';
const rgb = (h: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
const CREMA = rgb('#b9774a'); const RIM = rgb('#8a5030');

/** The top of the coffee, `n` dots across. Places go from -1 to 1, the middle is 0,0 and the rim is a circle of 1. */
export class Milk {
  /** Red, green, blue and how much milk, 0-1, for every dot. */
  private a: Float32Array; private b: Float32Array; strokes = 0; private seen = new Set<string>();
  constructor(readonly n = 144) { this.a = new Float32Array(n * n * 4); this.b = new Float32Array(n * n * 4); }
  clear(): void { this.a.fill(0); this.strokes = 0; this.seen.clear(); }
  /** Move every dot at once: `from` says where the milk at a place came from. */
  private warp(from: (x: number, y: number, o: [number, number]) => boolean, col: [number, number, number] | null, box: [number, number, number, number]): void {
    const { n, a, b } = this; b.set(a); const o: [number, number] = [0, 0]; const at = (v: number): number => Math.max(0, Math.min(n - 1, Math.floor((v + 1) / 2 * n))); const [i0, j0, i1, j1] = [at(box[0]), at(box[1]), at(box[2]), at(box[3])];
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = (i + 0.5) / n * 2 - 1; const y = (j + 0.5) / n * 2 - 1; const k = (j * n + i) * 4;
      if (!from(x, y, o)) { if (col) { a[k] = col[0]; a[k + 1] = col[1]; a[k + 2] = col[2]; a[k + 3] = 1; } continue; }
      const u = Math.max(0, Math.min(n - 1.001, (o[0] + 1) / 2 * n - 0.5)); const v = Math.max(0, Math.min(n - 1.001, (o[1] + 1) / 2 * n - 0.5)); const p = Math.floor(u); const q = Math.floor(v); const fu = u - p; const fv = v - q; const s = (q * n + p) * 4; const w = [(1 - fu) * (1 - fv), fu * (1 - fv), (1 - fu) * fv, fu * fv];
      // Colours are weighed by how much milk there is, so edges never turn muddy.
      let m = 0; let r = 0; let g = 0; let h = 0; for (let c = 0; c < 4; c++) { const t = s + (c & 1) * 4 + (c >> 1) * n * 4; const z = w[c]! * b[t + 3]!; m += z; r += z * b[t]!; g += z * b[t + 1]!; h += z * b[t + 2]!; }
      a[k + 3] = m; if (m > 0.001) { a[k] = r / m; a[k + 1] = g / m; a[k + 2] = h / m; }
    }
  }
  /** One drop of milk; everything around it makes room. */
  drop(x: number, y: number, r: number, hex: string): void { const rr = r * r; const R = r * 5; this.warp((px, py, o) => { const dx = px - x; const dy = py - y; const d = dx * dx + dy * dy; if (d <= rr) return false; const far = Math.sqrt(d) / R; const k = 1 + (Math.sqrt(1 - rr / d) - 1) * Math.max(0, 1 - far * far); o[0] = x + dx * k; o[1] = y + dy * k; return true; }, rgb(hex), [x - R, y - R, x + R, y + R]); this.seen.add(hex); }
  /** Pull the stick from one place to the next. */
  pull(x0: number, y0: number, x1: number, y1: number, r = 0.16): void { const dx = x1 - x0; const dy = y1 - y0; const cx = (x0 + x1) / 2; const cy = (y0 + y1) / 2; const R = r * 2.4 + Math.hypot(dx, dy); this.warp((px, py, o) => { const k = Math.exp(-((px - cx) ** 2 + (py - cy) ** 2) / (r * r)) * 0.85; o[0] = px - dx * k; o[1] = py - dy * k; return true; }, null, [cx - R, cy - R, cx + R, cy + R]); }
  /** A stroke from one place to the next, repeated around the cup. */
  stroke(tool: Tool, a: [number, number], b: [number, number], fold: Fold, hex: string): void {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]); const steps = Math.max(1, Math.min(8, Math.ceil(len / 0.05)));
    for (let i = 1; i <= steps; i++) { const p: [number, number] = [a[0] + (b[0] - a[0]) * (i - 1) / steps, a[1] + (b[1] - a[1]) * (i - 1) / steps]; const q: [number, number] = [a[0] + (b[0] - a[0]) * i / steps, a[1] + (b[1] - a[1]) * i / steps];
      for (const f of turns(fold)) { const [qx, qy] = f(q); if (tool === 'pour') { if (Math.hypot(qx, qy) < 1) this.drop(qx, qy, 0.052, hex); } else { const [px, py] = f(p); this.pull(px, py, qx, qy); } } }
    this.strokes += len;
  }
  /** Colours for a picture of n by n dots. */
  paint(out: Uint8Array): void {
    const { n, a } = this; for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k += 4) {
      const x = (i + 0.5) / n * 2 - 1; const y = (j + 0.5) / n * 2 - 1; const d = Math.min(1, Math.hypot(x, y)); const e = Math.max(0, Math.min(1, (a[k + 3]! - 0.28) / 0.34)); const m = e * e * (3 - 2 * e); const t = Math.max(0, (d - 0.72) / 0.28) ** 2;
      for (let c = 0; c < 3; c++) out[k + c] = (CREMA[c]! + (RIM[c]! - CREMA[c]!) * t) * (1 - m) + a[k + c]! * m * (1 - t * 0.12); out[k + 3] = 255;
    }
  }
  /** How much of the cup is milk, 0-1, and how many kinds. */
  get full(): number { let s = 0; for (let k = 3; k < this.a.length; k += 4) s += this.a[k]!; return s / (this.n * this.n * Math.PI / 4); }
  get kinds(): number { return this.seen.size; }
}
/** The same place, turned and mirrored for each repeat. */
export function turns(f: Fold): ((p: [number, number]) => [number, number])[] {
  if (f === 1) return [(p) => p]; if (f === 2) return [(p) => p, ([x, y]) => [-x, y]];
  return Array.from({ length: f }, (_, i) => { const c = Math.cos(i / f * Math.PI * 2); const s = Math.sin(i / f * Math.PI * 2); return ([x, y]: [number, number]): [number, number] => [x * c - y * s, x * s + y * c]; });
}
/** What everyone thinks. There is no wrong cup: an empty one is a joke, a white one is very milky. */
export function praise(m: Pick<Milk, 'full' | 'kinds'>): { word: string; pics: string[]; coins: number } {
  if (m.full < 0.03) return { word: 'Plain and simple!', pics: ['coffee', 'laugh'], coins: 5 }; if (m.full > 0.85) return { word: 'So milky!', pics: ['s-pitcher', 'laugh'], coins: 8 };
  return m.kinds > 2 ? { word: 'A rainbow!', pics: ['s-latteheart', 'heart'], coins: 12 } : { word: 'So pretty!', pics: ['s-latteheart', 'heart'], coins: 10 };
}
