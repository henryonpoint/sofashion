import * as THREE from 'three';

/** The inside of a car, in the car's own space: hair and hats bend along its roof, doors and windows instead of poking through. */
export interface Cab {
  /** Where the car is; kept, not copied. */ at: THREE.Matrix4;
  /** Half width at the belt, how much narrower per meter above it, height of the belt. */ wall: number; lean: number; belt: number;
  /** Height of the ceiling in the middle (9 with the roof open), how much lower it is at the sides, half width there. */ top: number; drop: number; wt: number; /** The rear window at head height. */ back: number;
}
export const CAB = /* glsl */ `uniform mat4 uCab; uniform vec4 uCabW,uCabT;
float softly(float v,float lim,float r){ float a=lim-r; return v>a?a+r*(1.-exp((a-v)/r)):v; }
vec3 inCab(vec3 w){ if(uCabW.x<=0.) return w; mat3 R=mat3(uCab); vec3 q=(w-uCab[3].xyz)*R; float up=max(0.,q.y-uCabW.z);
  float k=min(1.,abs(q.x)/uCabT.z); q.y=softly(q.y,uCabT.x-uCabT.y*k*k*k*k,.07); float s=softly(abs(q.x),uCabW.x-uCabW.y*up,.05); q.x=q.x<0.?-s:s; if(up>0.) q.z=-softly(-q.z,-uCabT.w,.05); return uCab[3].xyz+R*q; }`;
export const cabUniforms = (): Record<string, THREE.IUniform> => ({ uCab: { value: new THREE.Matrix4() }, uCabW: { value: new THREE.Vector4() }, uCabT: { value: new THREE.Vector4(9, 0, 1, -9) } });
export function setCab(m: THREE.ShaderMaterial, c: Cab | null): void { const u = m.uniforms; if (!u.uCab) return; if (!c) { u.uCabW!.value.set(0, 0, 0, 0); return; } u.uCab.value = c.at; u.uCabW!.value.set(c.wall, c.lean, c.belt, 0); u.uCabT!.value.set(c.top, c.drop, c.wt, c.back); }
