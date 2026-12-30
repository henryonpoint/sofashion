import * as THREE from 'three';
import { world as light } from '../../../view/material';
import type { Play } from '../../play';

/** The city behind the street: many towers and the green mountains behind them, in one draw. Windows are worked out by the shader, so a thousand of them cost nothing. */
export interface Tower {
  /** Middle of the foot. */ x: number; z: number; w: number; d: number; h: number; y?: number; c: string;
  /** 0 homes with balconies, 1 offices with long glass bands, 2 tall narrow panes, 3 plain walls, 4 a wall of slow colored light. */ k: number;
  /** Light along its corners at night. */ edge?: string; /** Steps in towards the top. */ steps?: number; ry?: number;
}
const vert = `attribute vec3 c; attribute vec4 a; attribute vec3 e; attribute vec2 s; varying vec3 vc,vn,ve,vw; varying vec4 va; varying vec2 vs; varying vec2 vu;
void main(){ vc=c; va=a; ve=e; vs=s; vu=uv; vn=normal; vec4 w=modelMatrix*vec4(position,1.); vw=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
// a: kind, seed, width of this side, height; vs: how many metres up the whole tower goes, and the edge light on or off.
const frag = `uniform vec3 uAmbient,uShade,uSun,uHazeCol,uHaze,uGlassCol; uniform float uNight,uTime; varying vec3 vc,vn,ve,vw; varying vec4 va; varying vec2 vs; varying vec2 vu;
float h1(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
void main(){
  float k=floor(va.x+.5); float day=1.-uNight; vec3 n=normalize(vn); float lf=smoothstep(-.1,.75,dot(n,uSun)); vec3 c=vc; vec3 glow=vec3(0.);
  if(k>8.5){ c=mix(vc,vc*1.14,smoothstep(.2,1.,vu.y)); c*=mix(uShade,vec3(1.),lf)*uAmbient; }
  else if(n.y>.5){ c=vc*1.06*uAmbient; }
  else {
    vec2 cell=k<.5?vec2(.95,1.05):k<1.5?vec2(1.5,.9):k<2.5?vec2(.62,1.5):vec2(1.1,1.1); vec2 p=vu/cell; float cols=max(1.,floor(va.z/cell.x)); p.x=(vu.x/va.z)*cols; vec2 id=floor(p); vec2 f=fract(p); vec2 aa=fwidth(p)*.8+.001;
    vec2 lo=k<.5?vec2(.2,.3):k<1.5?vec2(.03,.3):k<2.5?vec2(.24,.12):vec2(.2,.3); vec2 hi=k<.5?vec2(.8,.86):k<1.5?vec2(.97,.86):k<2.5?vec2(.76,.88):vec2(.8,.86);
    vec2 m=smoothstep(lo-aa,lo+aa,f)*(1.-smoothstep(hi-aa,hi+aa,f)); float win=m.x*m.y; if(k>2.5) win=0.; if(vu.y<1.1||vu.y>va.w-.55) win=0.;
    float r=h1(id+va.y*17.3); float r2=h1(id.yx+va.y*7.1+3.); if(k>.5&&k<1.5) r=h1(vec2(floor(id.x/3.)+va.y*17.3,id.y));
    vec3 wall=vc*mix(uShade,vec3(1.),lf); if(k<.5){ float bal=(1.-smoothstep(.16-aa.y,.16+aa.y,f.y))*step(.1,f.x)*step(f.x,.9); wall=mix(wall,wall*1.16+.03,bal*.8); wall*=1.-.14*smoothstep(.16,.2,f.y)*(1.-smoothstep(.2,.3,f.y)); } else wall*=1.-.07*smoothstep(.86,.98,f.y);
    vec3 sky=mix(uGlassCol*.74,uGlassCol*1.02,clamp(.35+.5*(vu.y/va.w)+.25*sin(id.x*1.7+id.y*.6+va.y),0.,1.)); vec3 pane=mix(sky,vc*.6,.2+.25*r2);
    float far=smoothstep(.22,.6,max(fwidth(p.x),fwidth(p.y))); float on=step(r,k>.5&&k<1.5?.46:.5); vec3 warm=r2<.62?vec3(1.,.83,.52):r2<.78?vec3(1.,.93,.76):r2<.88?vec3(.74,.92,1.):r2<.95?vec3(1.,.66,.78):vec3(.66,1.,.86); warm*=.72+.36*h1(id*1.3+va.y); warm*=.86+.28*f.y;
    vec3 dark=vc*vec3(.27,.26,.46)+vec3(.02,.02,.07); c=mix(wall*uAmbient*mix(1.,.8,uNight),mix(pane*uAmbient,mix(mix(dark,warm,on),mix(dark,vec3(.95,.76,.56),.42),far),uNight),mix(win,.4,far*step(.5,win+.6)*step(k,2.5)));
    if(k>3.5){ float g=vu.y*.32+vu.x*.22; vec3 a1=.5+.5*cos(vec3(0.,2.1,4.2)+g+uTime*.16+va.y*2.); vec2 q=fract(vu*2.6)-.5; float dotm=1.-smoothstep(.2,.42,length(q)+.0*aa.x); vec3 wv=mix(vec3(.96,.42,.72),vec3(.36,.72,1.),a1.x); wv=mix(wv,vec3(1.,.8,.48),a1.z*.45); float band=.5+.5*sin(g*2.6-uTime*.32); float edge=step(.35,vu.x)*step(vu.x,va.z-.35)*step(1.4,vu.y)*step(vu.y,va.w-.5); c=mix(c,wv*(.38+.6*band)*(.45+.75*dotm),uNight*edge); c=mix(c,mix(vc,vec3(.86,.93,1.),.5+.2*band)*uAmbient,day*edge*.8); }
    if(vs.y>.5){ float ex=min(vu.x,va.z-vu.x); float l=(1.-smoothstep(.05,.13,ex))+(1.-smoothstep(.1,.2,abs(va.w-vu.y-.12))); float run=.72+.28*sin((vu.y+vs.x)*.5-uTime*.7); float soft=exp(-ex*2.4)*.32; c=mix(c,ve*1.12,clamp(l,0.,1.)*uNight*run); c+=ve*soft*uNight; c=mix(c,mix(vc,vec3(1.),.4)*uAmbient,clamp(l,0.,1.)*day*.6); }
    // Light from the street climbs up the walls.
    c+=vec3(.36,.13,.26)*exp(-max(0.,vw.y)*.27)*uNight*.62; c*=mix(1.,.86+.14*smoothstep(0.,3.,vw.y),day);
  }
  float hz=smoothstep(0.,1.,(-vw.z-uHaze.x)/uHaze.y)*uHaze.z; if(k>8.5) hz*=.92; c=mix(c,uHazeCol,hz*(1.-.35*uNight*step(k,8.5)));
  gl_FragColor=vec4(c,1.); }`;

export class Towers {
  readonly o: THREE.Mesh;
  /** `peaks`: mountains as lines of [x, height], each at its own distance. */
  constructor(g: Play, list: Tower[], peaks: { z: number; c: string; pts: [number, number][] }[]) {
    const P: number[] = []; const N: number[] = []; const U: number[] = []; const C: number[] = []; const A: number[] = []; const E: number[] = []; const S: number[] = [];
    const put = (q: number[][], n: number[], uv: number[][], c: THREE.Color, a: number[], e: THREE.Color, s: number[]): void => { for (const i of [0, 1, 2, 0, 2, 3]) { P.push(...q[i]!); N.push(...n); U.push(...uv[i]!); C.push(c.r, c.g, c.b); A.push(...a); E.push(e.r, e.g, e.b); S.push(...s); } };
    list.forEach((t, i) => {
      const c = new THREE.Color(t.c); const e = new THREE.Color(t.edge ?? '#000'); const on = t.edge ? 1 : 0; const n = t.steps ?? 1; let y = t.y ?? 0; const a = (t.ry ?? 0) * Math.PI / 180; const seed = (i * 0.618) % 1 * 9 + 1; const R = (x: number, z: number): [number, number] => [t.x + x * Math.cos(a) + z * Math.sin(a), t.z - x * Math.sin(a) + z * Math.cos(a)];
      for (let k = 0; k < n; k++) {
        const s = 1 - k * 0.2; const h = n === 1 ? t.h : k === 0 ? t.h * 0.58 : t.h * 0.42 / (n - 1); const [w, d] = [t.w * s / 2, t.d * s / 2]; const top = y + h;
        for (const [nx, nz, l, x0, z0, x1, z1] of [[0, 1, w * 2, -w, d, w, d], [1, 0, d * 2, w, d, w, -d], [-1, 0, d * 2, -w, -d, -w, d]] as const) { const p = R(x0, z0); const q = R(x1, z1); const m = [nx * Math.cos(a) + nz * Math.sin(a), 0, -nx * Math.sin(a) + nz * Math.cos(a)]; put([[p[0], y, p[1]], [q[0], y, q[1]], [q[0], top, q[1]], [p[0], top, p[1]]], m, [[0, 0], [l, 0], [l, h], [0, h]], c, [t.k, seed + nx * 0.37 + k, l, h], e, [y, on]); }
        const l = [R(-w, d), R(w, d), R(w, -d), R(-w, -d)]; put(l.map(([x, z]) => [x, top, z]), [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], c, [t.k, seed, 1, 1], e, [y, 0]); y = top;
      }
    });
    const none = new THREE.Color(0, 0, 0); for (const m of peaks) { const c = new THREE.Color(m.c); for (let i = 0; i < m.pts.length - 1; i++) { const [x0, h0] = m.pts[i]!; const [x1, h1] = m.pts[i + 1]!; const s = Math.max(-1, Math.min(1, (h1 - h0) / Math.max(1, x1 - x0) * -0.9)); const n = new THREE.Vector3(s, 0.45, 0.7).normalize().toArray(); put([[x0, -3, m.z], [x1, -3, m.z], [x1, h1, m.z], [x0, h0, m.z]], n, [[0, 0], [1, 0], [1, 1], [0, 1]], c, [9, 0, 1, 1], none, [0, 0]); } }
    const geo = g.keep(new THREE.BufferGeometry()); const F = (l: number[], k: number): THREE.Float32BufferAttribute => new THREE.Float32BufferAttribute(l, k); geo.setAttribute('position', F(P, 3)); geo.setAttribute('normal', F(N, 3)); geo.setAttribute('uv', F(U, 2)); geo.setAttribute('c', F(C, 3)); geo.setAttribute('a', F(A, 4)); geo.setAttribute('e', F(E, 3)); geo.setAttribute('s', F(S, 2));
    const { uAmbient, uShade, uSun, uHazeCol, uHaze, uGlassCol, uNight, uTime } = light; this.o = g.add(new THREE.Mesh(geo, g.keep(new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: { uAmbient, uShade, uSun, uHazeCol, uHaze, uGlassCol, uNight, uTime } })))); this.o.frustumCulled = false; this.o.renderOrder = 1;
  }
}
