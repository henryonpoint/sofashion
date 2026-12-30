import * as THREE from 'three';

/** What every shader of the hall shares. All brightness comes in through these, already softened by `Glow`; patterns only wander with uTurn. */
export const lit = {
  uC0: { value: new THREE.Color('#ff5fae') }, uC1: { value: new THREE.Color('#7a6bff') }, uC2: { value: new THREE.Color('#5fe0ff') },
  /** Slow time for wandering light: turns, and seconds. */ uTurn: { value: 0 }, uSec: { value: 0 },
  /** How bright: floor, screens, beams, spots of the prism, the house itself. */ uFloor: { value: 0.6 }, uScreen: { value: 0.8 }, uBeam: { value: 0.5 }, uSpot: { value: 0.7 }, uHouse: { value: 0.5 },
  /** 1 at golden hour, by day. */ uGold: { value: 0 },
  /** Where the camera turns to, for haze. */ uHaze: { value: new THREE.Color('#2a1650') },
  uPrism: { value: new THREE.Vector3(0, 5.35, -1.5) },
};
/** Which uniforms, and the functions for them. `spots`: colored light the prism throws on whatever is at p. */
export const GLSL = /* glsl */ `
uniform vec3 uC0,uC1,uC2,uHaze,uPrism; uniform float uTurn,uSec,uFloor,uScreen,uBeam,uSpot,uHouse,uGold;
float h21(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
float vnoise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y); }
vec3 pal(float x){ x=fract(x)*3.; vec3 a=mix(uC0,uC1,smoothstep(0.,1.,x)); a=mix(a,uC2,smoothstep(1.,2.,x)); return mix(a,uC0,smoothstep(2.,3.,x)); }
vec3 rainbow(float x){ return .55+.45*cos(6.2832*(x+vec3(0.,.33,.67))); }
vec3 spots(vec3 p){ vec3 d=normalize(p-uPrism); float el=acos(clamp(-d.y,-1.,1.)),row=el*6.2; float n=max(3.,floor(sin(el)*26.)); float r=floor(row); float a=(atan(d.x,d.z)/6.2832+.5)*floor(max(3.,sin((r+.5)/6.2)*26.))+uTurn*(mod(r,2.)<.5?.55:-.4)+r*.37; vec2 c=vec2(floor(a),r); float n0=floor(max(3.,sin((r+.5)/6.2)*26.)); c.x=mod(c.x,n0); float h=h21(c+3.7); vec2 f=vec2(fract(a)-.5,fract(row)-.5); float k=smoothstep(.40,.12,length(f*vec2(1.,1.25)))*step(.38,h); return k*mix(pal(h*3.1),rainbow(h*7.),.35); }
vec3 fog(vec3 c,vec3 w){ float d=distance(w,cameraPosition); return mix(c,uHaze*(.55+.45*uHouse),.62*smoothstep(12.,46.,d)*(1.-.35*smoothstep(0.,9.,w.y))); }
`;
