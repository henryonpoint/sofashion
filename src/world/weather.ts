import * as THREE from 'three';
import type { Season } from '../game/types';

const N = 130; const BOX = [16, 7, 10] as const;
/** Snow in winter, petals in spring, leaves in autumn. One draw. */
export class Weather {
  readonly mesh: THREE.Points;
  private kind: Season | null = null;
  constructor() {
    const g = new THREE.BufferGeometry(); const p = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) p[i] = Math.random(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, at: { value: new THREE.Vector3() }, box: { value: new THREE.Vector3(...BOX) }, col: { value: new THREE.Color() }, fall: { value: 1 }, big: { value: 1 }, px: { value: 1 } },
      vertexShader: `uniform float t,fall,big,px; uniform vec3 at,box; varying float a; void main(){ vec3 q=position*box; q.y-=t*fall*(.6+.6*position.x); q.x+=sin(t*.7+position.z*20.)*.5; vec3 o=at-box*vec3(.5,.15,.5); q=mod(q-o,box)+o; a=position.y; vec4 v=viewMatrix*vec4(q,1.); gl_Position=projectionMatrix*v; gl_PointSize=big*px*(.6+.6*position.z)/-v.z; }`,
      fragmentShader: 'uniform vec3 col; varying float a; void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor=vec4(col,(1.-smoothstep(.3,.5,d))*(.55+.4*a)); }',
    });
    this.mesh = new THREE.Points(g, m); this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = 6;
    this.mesh.onBeforeRender = (r) => { (this.mesh.material as THREE.ShaderMaterial).uniforms.px!.value = r.domElement.height; };
  }
  set(s: Season | null): void {
    this.kind = s; this.mesh.visible = s !== null && s !== 'summer'; if (!this.mesh.visible) return; const u = (this.mesh.material as THREE.ShaderMaterial).uniforms;
    (u.col!.value as THREE.Color).set(s === 'winter' ? '#ffffff' : s === 'spring' ? '#ffc2da' : '#ec9a4e'); u.fall!.value = s === 'winter' ? 0.8 : 0.5; u.big!.value = s === 'winter' ? 0.17 : 0.2;
    this.mesh.geometry.setDrawRange(0, s === 'winter' ? N : 34);
  }
  update(_dt: number, t: number, at: THREE.Vector3): void { if (!this.kind) return; const u = (this.mesh.material as THREE.ShaderMaterial).uniforms; u.t!.value = t; (u.at!.value as THREE.Vector3).copy(at); }
}
