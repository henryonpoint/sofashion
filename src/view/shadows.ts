import * as THREE from 'three';

const MAX = 260;
/** Every soft shadow in the room, painted in a single draw call. */
export class Shadows {
  readonly mesh: THREE.InstancedMesh;
  private box = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4);
  private n = 0;
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private e = new THREE.Euler();
  private static PAD = 0.3;

  constructor() {
    const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    g.setAttribute('aBox', this.box);
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      uniforms: { uCol: { value: new THREE.Color('#3a1d5c') } },
      vertexShader: `attribute vec4 aBox; varying vec2 vP; varying vec4 vB;
        void main(){ vB=aBox; vP=position.xz*(aBox.xy*2.0+${(Shadows.PAD * 2).toFixed(2)}); gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.0);} `,
      fragmentShader: `uniform vec3 uCol; varying vec2 vP; varying vec4 vB;
        void main(){ float r=min(vB.z,min(vB.x,vB.y)); vec2 q=abs(vP)-vB.xy+r; float d=length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;
        float a=(1.0-smoothstep(-0.14,0.22,d))*vB.w; if(a<0.004) discard; gl_FragColor=vec4(uCol,a);} `,
    });
    this.mesh = new THREE.InstancedMesh(g, mat, MAX);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 1;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.box.setUsage(THREE.DynamicDrawUsage);
  }
  begin(): void { this.n = 0; }
  /** Half sizes, corner radius and strength. `wall` lays the shadow on a wall instead of the floor. */
  add(x: number, y: number, z: number, hw: number, hd: number, rot: number, r: number, strength: number, wall = false): void {
    if (this.n >= MAX) return;
    this.e.set(wall ? Math.PI / 2 : 0, rot, 0, 'YXZ');
    this.q.setFromEuler(this.e);
    this.m.compose(new THREE.Vector3(x, y, z), this.q, new THREE.Vector3(hw * 2 + Shadows.PAD * 2, 1, hd * 2 + Shadows.PAD * 2));
    this.mesh.setMatrixAt(this.n, this.m);
    this.box.setXYZW(this.n, hw, hd, r, strength);
    this.n++;
  }
  end(): void { this.mesh.count = this.n; this.mesh.instanceMatrix.needsUpdate = true; this.box.needsUpdate = true; }
}
