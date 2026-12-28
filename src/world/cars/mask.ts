import * as THREE from 'three';

/** A small painted map laid over a car from the side: along its length and its height. Both sides share it, so what she does here happens there too. Red: covered with new paint or foam. Green: rinsed. */
export class CarMask {
  readonly W = 80; readonly H = 40; private px = new Uint8Array(this.W * this.H * 4); readonly tex = new THREE.DataTexture(this.px, this.W, this.H); private body: number[] = []; private inv = { value: new THREE.Matrix4() }; private mats: THREE.Material[] = [];
  readonly u = { gmMap: { value: this.tex }, gmBox: { value: new THREE.Vector4() }, gmCar: this.inv, gmShine: { value: -9 }, gmDirt: { value: 0 } };
  constructor(readonly car: THREE.Object3D, readonly len: number, readonly high: number) {
    this.tex.minFilter = this.tex.magFilter = THREE.LinearFilter; this.tex.needsUpdate = true; this.u.gmBox.value.set(len, high, 0, 0); this.cells();
  }
  /** Which cells of the map have any car in them. */
  private cells(): void {
    this.car.updateWorldMatrix(true, true); const inv = this.car.matrixWorld.clone().invert(); const m = new THREE.Matrix4(); const seen = new Set<number>(); const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] as const; const q = new THREE.Vector3();
    this.car.traverse((o) => { if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh || (o.material as THREE.Material).transparent) return; const g = o.geometry as THREE.BufferGeometry; const p = g.getAttribute('position'); const ix = g.index; const n = ix ? ix.count : p.count; m.multiplyMatrices(inv, o.matrixWorld);
      for (let i = 0; i + 2 < n; i += 3) { for (let k = 0; k < 3; k++) v[k as 0 | 1 | 2].fromBufferAttribute(p, ix ? ix.getX(i + k) : i + k).applyMatrix4(m); const big = Math.max(v[0].distanceTo(v[1]), v[1].distanceTo(v[2]), v[2].distanceTo(v[0])); const S = Math.min(12, Math.max(1, Math.ceil(big / 0.06)));
        for (let a = 0; a < S; a++) for (let b = 0; a + b < S; b++) { const s = (a + 0.33) / S; const t = (b + 0.33) / S; q.copy(v[0]).multiplyScalar(1 - s - t).addScaledVector(v[1], s).addScaledVector(v[2], t); const c = this.cell(q.z, q.y); if (c >= 0) seen.add(c); } } });
    this.body = [...seen];
  }
  private cell(z: number, y: number): number { const i = Math.floor((z / this.len + 0.5) * this.W); const j = Math.floor(y / this.high * this.H); return i < 0 || j < 0 || i >= this.W || j >= this.H ? -1 : j * this.W + i; }
  /** Soft dab at a spot on the car, in metres. `ch` 0 red, 1 green; `k` how much. */
  dab(z: number, y: number, r: number, k: number, ch: 0 | 1 = 0, less = false): void {
    const ci = (z / this.len + 0.5) * this.W; const cj = y / this.high * this.H; const ri = r / this.len * this.W; const rj = r / this.high * this.H;
    for (let j = Math.max(0, Math.floor(cj - rj)); j <= Math.min(this.H - 1, cj + rj); j++) for (let i = Math.max(0, Math.floor(ci - ri)); i <= Math.min(this.W - 1, ci + ri); i++) { const d = Math.hypot((i + 0.5 - ci) / ri, (j + 0.5 - cj) / rj); if (d > 1) continue; const at = (j * this.W + i) * 4 + ch; const w = k * 255 * (1 - d * d); this.px[at] = Math.min(255, Math.max(0, this.px[at]! + (less ? -w : w))); }
    this.tex.needsUpdate = true;
  }
  fill(ch: 0 | 1, k: number): void { for (let i = 0; i < this.W * this.H; i++) this.px[i * 4 + ch] = Math.round(k * 255); this.tex.needsUpdate = true; }
  /** Brings everything a step closer to full (or empty). True when it is there. */
  flow(ch: 0 | 1, by: number, to = 255): boolean { let done = true; for (let i = 0; i < this.W * this.H; i++) { const a = i * 4 + ch; const v = this.px[a]!; if (v === to) continue; done = false; this.px[a] = to > v ? Math.min(to, v + by * 255) : Math.max(to, v - by * 255); } this.tex.needsUpdate = true; return done; }
  /** How much of the car is covered, 0 to 1. */
  share(ch: 0 | 1): number { if (!this.body.length) return 1; let n = 0; for (const c of this.body) if (this.px[c * 4 + ch]! > 120) n++; return n / this.body.length; }
  /** A spot on the car that still has nothing, or null. */
  bare(ch: 0 | 1): [z: number, y: number] | null { const l = this.body.filter((c) => this.px[c * 4 + ch]! < 100); if (!l.length) return null; const c = l[Math.floor(l.length / 2)]!; return [((c % this.W + 0.5) / this.W - 0.5) * this.len, (Math.floor(c / this.W) + 0.5) / this.H * this.high]; }
  /** Gives a car its own copy of its materials that listens to this map. `show`: 'in' only where covered, 'out' only where not, 'wash' dirt and foam. */
  wear(o: THREE.Object3D, show: 'in' | 'out' | 'wash'): void {
    const made = new Map<THREE.Material, THREE.Material>(); /* Windows and shadows need no paint: the second car in the same place hides its own. */ o.traverse((m) => { if (!(m instanceof THREE.Mesh) || !(m.material instanceof THREE.ShaderMaterial)) return; const from = m.material as THREE.ShaderMaterial; if (from.transparent) { if (show === 'in' && m.visible) { m.visible = false; m.userData.hid = true; } return; } let to = made.get(from); if (!to) { to = this.patch(from, show); made.set(from, to); this.mats.push(to); } m.userData.plain = from; m.material = to; });
  }
  /** Their own materials again. */
  off(o: THREE.Object3D): void { o.traverse((m) => { if (m.userData.hid) { m.visible = true; delete m.userData.hid; } if (m instanceof THREE.Mesh && m.userData.plain) { m.material = m.userData.plain as THREE.Material; delete m.userData.plain; } }); }
  private patch(f: THREE.ShaderMaterial, show: 'in' | 'out' | 'wash'): THREE.ShaderMaterial {
    const main = /void\s+main\s*\(\s*(void)?\s*\)\s*\{/; const m = new THREE.ShaderMaterial({ uniforms: { ...f.uniforms, ...this.u }, defines: { ...f.defines }, transparent: f.transparent, depthWrite: f.depthWrite, blending: f.blending, side: f.side,
      vertexShader: `${f.vertexShader.replace(main, 'void gmMain() {')}\nuniform mat4 gmCar; varying vec3 gmAt;\nvoid main() { gmMain(); vec4 cw = vec4(position, 1.0);\n#ifdef USE_INSTANCING\n cw = instanceMatrix * cw;\n#endif\n gmAt = (gmCar * modelMatrix * cw).xyz; }`,
      fragmentShader: `${f.fragmentShader.replace(main, 'void gmMain() {')}\nuniform sampler2D gmMap; uniform vec4 gmBox; uniform float gmShine, gmDirt; varying vec3 gmAt;
float gmH(vec3 p) { return fract(sin(dot(p, vec3(12.7, 78.2, 39.4))) * 4375.5); }
float gmN(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(gmH(i), gmH(i + vec3(1,0,0)), f.x), mix(gmH(i + vec3(0,1,0)), gmH(i + vec3(1,1,0)), f.x), f.y), mix(mix(gmH(i + vec3(0,0,1)), gmH(i + vec3(1,0,1)), f.x), mix(gmH(i + vec3(0,1,1)), gmH(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main() { vec4 k = texture2D(gmMap, vec2(gmAt.z / gmBox.x + 0.5, gmAt.y / gmBox.y));
${show === 'wash' ? '' : `float s = k.r + (gmN(gmAt * 9.0) - 0.5) * 0.34 + (gmH(floor(gmAt * 120.0)) - 0.5) * 0.3 * (1.0 - k.r); if (k.r > 0.985) s = 1.0; if (k.r < 0.02) s = 0.0; if (s ${show === 'in' ? '<' : '>='} 0.5) discard;`}
gmMain();
${show === 'wash' ? `float low = 1.0 - smoothstep(0.15, 0.8, gmAt.y / gmBox.y); float d = gmN(gmAt * 3.1) * 0.6 + gmN(gmAt * 8.0) * 0.4; float spots = smoothstep(0.62, 0.68, gmN(gmAt * 6.0 + 4.0) + low * 0.22);
float dirt = clamp(max(smoothstep(0.52, 0.66, d + low * 0.3) * 0.78, spots * 0.85) + 0.2, 0.0, 1.0) * gmDirt * (1.0 - smoothstep(0.3, 0.7, k.g)); gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.62, 0.48, 0.36), dirt * 0.82);
float film = smoothstep(0.25, 0.6, k.r + (gmN(gmAt * 14.0) - 0.5) * 0.4); gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.97, 0.98, 1.0), film * 0.55);` : ''}
float band = gmAt.z + gmAt.y * 0.6 - gmShine; gl_FragColor.rgb += (exp(-band * band * 26.0) * 0.55 + exp(-(band + 0.42) * (band + 0.42) * 160.0) * 0.4) * step(0.12, gmAt.y); }` });
    Object.assign(m.defaultAttributeValues, f.defaultAttributeValues); return m;
  }
  /** Call every frame while a car wears it. */
  step(): void { this.car.updateWorldMatrix(true, false); this.inv.value.copy(this.car.matrixWorld).invert(); }
  dispose(): void { this.tex.dispose(); for (const m of this.mats) m.dispose(); }
}
