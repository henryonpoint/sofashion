import * as THREE from 'three';
import type { TimeOfDay } from '../../game/types';
import { world } from '../../view/material';

/** Where the painted far shore stands: how far back, how wide and high, and the height of its lower edge. The water ends at `y0` + 0.4. */
export const FAR = { z: -34, w: 80, y0: -1, h: 16.5 };
const W = 3200; const H = 660; const PX = W / FAR.w; const X = (m: number): number => (m + FAR.w / 2) * PX; const Y = (m: number): number => H - (m - FAR.y0) * PX; const SHORE = -0.6;
const rnd = (i: number, k = 1): number => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const LOOK = {
  day: { sky: ['#3f9bea', '#8fd0fa', '#e2f5ff', '#fff6e6'], far: '#b9d6ee', mid: '#9fbfe2', near: '#7fa6d2', lit: '#f4fbff', glass: '#8db4dc', on: 0.35, hill: ['#a8cfd8', '#86bfae'], tree: ['#4f9f7c', '#3d8a6c'], lamp: '#fff6da' },
  sunset: { sky: ['#4c58c0', '#c877c0', '#ff9f9c', '#ffdf9e'], far: '#d98cae', mid: '#a5679f', near: '#754b8c', lit: '#ffe39a', glass: '#8d5a96', on: 0.42, hill: ['#c97fa8', '#8f5b92'], tree: ['#5b3f78', '#4a3268'], lamp: '#ffe6a8' },
  night: { sky: ['#0a0d33', '#221f63', '#5b3d92', '#d17f9c'], far: '#5a4a97', mid: '#35316f', near: '#1f2156', lit: '#ffd98a', glass: '#2a2a66', on: 0.5, hill: ['#3f3a80', '#262659'], tree: ['#191c4b', '#12143a'], lamp: '#ffe2a0' },
} as const;

function puffs(x: CanvasRenderingContext2D, cx: number, cy: number, s: number, a: string, b: string, k: number): void {
  for (const [c, dy] of [[b, 0.22], [a, 0]] as const) { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 7; i++) { const q = (i - 3) / 3; const r = s * (0.42 - Math.abs(q) * 0.2 + rnd(i, k) * 0.12); const px = cx + q * s * 1.35; const py = cy - (1 - q * q) * s * 0.3 + dy * s; x.moveTo(px + r, py); x.arc(px, py, r, 0, 7); } x.fill(); }
}
/** A slim tower with rows of windows. */
function tower(x: CanvasRenderingContext2D, u: number, w: number, h: number, c: string, t: TimeOfDay, seed: number): void {
  const L = LOOK[t]; const kind = Math.floor(rnd(seed, 3) * 6); const foot = Y(SHORE); const top = foot - h; x.fillStyle = c;
  const parts: [number, number, number][] = kind < 2 ? [[0.3, 0, 0.4], [0.14, 0.14, 0.72], [0, 0.36, 1]] : kind === 2 ? [[0, 0, 0.55], [0.2, 0.22, 0.8]] : [[0, 0, 1]];
  for (const [a, b, q] of parts) x.fillRect(u + a * w, top + b * h, q * w, h * (1 - b));
  if (kind === 0) { x.beginPath(); x.moveTo(u + w * 0.3, top + 1); x.lineTo(u + w / 2, top - w * 0.9); x.lineTo(u + w * 0.7, top + 1); x.fill(); x.fillRect(u + w / 2 - 1, top - w * 1.5, 2, w); }
  if (kind === 3) { x.beginPath(); x.ellipse(u + w / 2, top + 1, w / 2, w * 0.42, 0, Math.PI, 0); x.fill(); }
  if (kind === 4) { x.beginPath(); x.moveTo(u, top + 1); x.lineTo(u + w, top - w * 0.55); x.lineTo(u + w, top + 1); x.fill(); }
  const s = 5.2; for (const [a, b, q] of parts) for (let v = top + b * h + 5; v < foot - 8; v += s * 1.35) for (let j = u + a * w + 3; j < u + (a + q) * w - 4; j += s) { const on = rnd(j * 3.1 + v * 7.7, seed) > L.on; x.fillStyle = on ? (rnd(j + v, 9) > 0.86 ? '#ffb7c9' : rnd(j + v, 5) > 0.8 ? '#fffaf0' : L.lit) : L.glass; x.globalAlpha = on ? (t === 'day' ? 0.5 : 0.95) : 0.5; x.fillRect(j, v, s * 0.56, s * 0.72); }
  x.globalAlpha = 1;
}
function draw(x: CanvasRenderingContext2D, t: TimeOfDay): void {
  const L = LOOK[t]; const g = x.createLinearGradient(0, 0, 0, Y(SHORE)); [0, 0.45, 0.82, 1].forEach((s, i) => g.addColorStop(s, L.sky[i]!)); x.fillStyle = g; x.fillRect(0, 0, W, H);
  if (t === 'night') {
    // A soft river of stars, then the bright ones.
    for (let i = 0; i < 90; i++) { const q = rnd(i, 2); const cx = X(-30 + q * 62); const cy = Y(5 + q * 6 + (rnd(i, 3) - 0.5) * 3); const r = 40 + rnd(i, 4) * 80; const f = x.createRadialGradient(cx, cy, 0, cx, cy, r); f.addColorStop(0, i % 3 ? '#8f7fe018' : '#f0a8d818'); f.addColorStop(1, '#8f7fe000'); x.fillStyle = f; x.fillRect(cx - r, cy - r, r * 2, r * 2); }
    for (let i = 0; i < 900; i++) { const v = rnd(i, 12) ** 0.8; x.globalAlpha = 0.25 + rnd(i, 13) * 0.75 * (1 - v * 0.5); x.fillStyle = ['#ffffff', '#ffe9c4', '#cfd8ff'][i % 3]!; const s = rnd(i, 14) ** 6 * 2.6 + 1; x.beginPath(); x.arc(rnd(i, 11) * W, v * (Y(SHORE) - 40), s * 0.8, 0, 7); x.fill(); } x.globalAlpha = 1;
  }
  const disc = (mx: number, my: number, r: number, c: string, halo: string, k: number): void => { const cx = X(mx); const cy = Y(my); const R = r * PX; const f = x.createRadialGradient(cx, cy, R * 0.8, cx, cy, R * k); f.addColorStop(0, `${halo}aa`); f.addColorStop(0.35, `${halo}33`); f.addColorStop(1, `${halo}00`); x.fillStyle = f; x.fillRect(cx - R * k, cy - R * k, R * k * 2, R * k * 2); x.fillStyle = c; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill(); };
  if (t === 'night') { disc(12.6, 3.7, 0.95, '#fff6dd', '#ffdcae', 6); x.fillStyle = '#efdcc0'; x.globalAlpha = 0.6; for (const [a, b, r] of [[-0.3, 0.3, 0.2], [0.25, 0.05, 0.27], [-0.2, -0.34, 0.15], [0.35, 0.5, 0.11], [0.12, -0.5, 0.12]] as const) { x.beginPath(); x.arc(X(12.6 + a), Y(3.7 + b), r * PX, 0, 7); x.fill(); } x.globalAlpha = 1; }
  if (t === 'sunset') disc(3.4, 0.9, 1.25, '#fff3c0', '#ffd08a', 7);
  if (t === 'day') { disc(9, 7.6, 0.7, '#fffbe6', '#fff2c0', 6); }
  if (t !== 'night') for (let i = 0; i < 17; i++) puffs(x, X(-37 + i * 4.7 + rnd(i, 31) * 2), Y(2.6 + rnd(i, 32) * 6.5), 34 + rnd(i, 33) * 46, t === 'day' ? '#ffffffee' : i % 2 ? '#ffc9b4dd' : '#ff9fb4cc', t === 'day' ? '#cfe6f8dd' : '#a868b0aa', i + 40);
  else for (let i = 0; i < 9; i++) puffs(x, X(-36 + i * 9 + rnd(i, 31) * 3), Y(2 + rnd(i, 32) * 4), 44 + rnd(i, 33) * 40, '#7a5aa866', '#3d307a66', i + 40);
  // Hills, then three rows of city, lower and paler the further away.
  L.hill.forEach((c, k) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, Y(SHORE)); for (let i = 0; i <= 80; i++) { const m = -40 + i; const far = Math.abs(m) / 40; x.lineTo(X(m), Y(SHORE + (0.35 + far * 1.5) * (0.8 + Math.sin(m * (0.23 + k * 0.11) + k * 2) * 0.35) * (k ? 0.62 : 1))); } x.lineTo(W, Y(SHORE)); x.fill(); });
  const crowd = (m: number): number => 0.35 + 0.65 * Math.exp(-(((m + 5) / 9) ** 2)) + 0.3 * Math.exp(-(((m - 14) / 6) ** 2));
  ([[L.far, 2.5, 26, 1], [L.mid, 2.0, 30, 2], [L.near, 1.25, 34, 3]] as const).forEach(([c, high, wide, k]) => { for (let m = -34; m < 34; m += 0.5 + rnd(Math.round(m * 10), k) * 0.55) { if (rnd(Math.round(m * 10), k + 7) > 0.92 - Math.abs(m) * 0.012) continue; const h = high * crowd(m) * (0.45 + rnd(Math.round(m * 10), k + 3) ** 1.6 * 1.05); tower(x, X(m), wide * (0.55 + rnd(Math.round(m * 10), k + 5) * 0.6), h * PX, c, t, k * 1000 + Math.round(m * 10)); }
    const f = x.createLinearGradient(0, Y(SHORE + 1.3), 0, Y(SHORE)); f.addColorStop(0, `${L.sky[3]}00`); f.addColorStop(1, `${L.sky[3]}${k < 3 ? '66' : '2a'}`); x.fillStyle = f; x.fillRect(0, Y(SHORE + 1.3), W, 1.3 * PX); });
  // A big wheel of light, a bridge, and trees with lamps along the water.
  const wx = X(-14.2); const wy = Y(0.95); const wr = 1.25 * PX; x.strokeStyle = t === 'day' ? '#ffffff' : '#ffc4d6'; x.lineWidth = 3; x.beginPath(); x.arc(wx, wy, wr, 0, 7); x.stroke(); x.lineWidth = 1.2; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; x.beginPath(); x.moveTo(wx, wy); x.lineTo(wx + Math.cos(a) * wr, wy + Math.sin(a) * wr); x.stroke(); x.fillStyle = ['#ff8fb8', '#ffe08a', '#8fe0ff'][i % 3]!; x.beginPath(); x.arc(wx + Math.cos(a) * wr, wy + Math.sin(a) * wr, 4.6, 0, 7); x.fill(); } x.lineWidth = 4; x.beginPath(); x.moveTo(wx - wr * 0.5, Y(SHORE)); x.lineTo(wx, wy); x.lineTo(wx + wr * 0.5, Y(SHORE)); x.stroke();
  for (let i = 0; i < 260; i++) { const m = -40 + i * 0.31 + rnd(i, 71) * 0.2; const r = (0.14 + rnd(i, 72) * 0.2) * PX; x.fillStyle = L.tree[i % 2]!; x.beginPath(); x.ellipse(X(m), Y(SHORE + 0.1) - r * 0.5, r * 0.8, r * (i % 5 ? 1 : 1.9), 0, 0, 7); x.fill(); }
  x.fillStyle = L.tree[1]; x.fillRect(0, Y(SHORE + 0.1), W, H);
  if (t !== 'day') for (let i = 0; i < 130; i++) { const cx = X(-39 + i * 0.6 + rnd(i, 81) * 0.12); const cy = Y(SHORE + 0.16); const f = x.createRadialGradient(cx, cy, 0, cx, cy, 13); f.addColorStop(0, '#fff6d8'); f.addColorStop(0.18, L.lamp); f.addColorStop(0.35, `${L.lamp}55`); f.addColorStop(1, `${L.lamp}00`); x.fillStyle = f; x.fillRect(cx - 13, cy - 13, 26, 26); }
}

const NOISE = 'float hs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}';
const VERT = 'varying vec3 w; varying vec3 q; varying vec2 u; void main(){ u=uv; q=position; vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }';
/** Finds what a ray from `p` along `r` sees on the far shore. */
const SEES = `uniform sampler2D map; uniform vec2 shift; vec3 sees(vec3 p, vec3 r, float blur){ float t=(${FAR.z.toFixed(1)}+shift.y-p.z)/min(r.z,-.05); vec3 h=p+r*t; vec2 c=vec2((h.x-shift.x)/${FAR.w.toFixed(1)}+.5,(h.y-(${FAR.y0.toFixed(1)}))/${FAR.h.toFixed(1)}); return textureLod(map,vec2(c.x,clamp(c.y,.03,.995)),blur).rgb; }`;
export const GLASS = { x: 0, z: 2, r: 8.6, panels: 11, half: 49.4 };
const MAX = 12;

/** The lake outside, the shore with the city behind it, and the polished floor that mirrors both. One picture serves all three. */
export class Lake {
  readonly far: THREE.Mesh; readonly water: THREE.Mesh; readonly floor: THREE.Mesh; readonly candles = Array.from({ length: MAX }, () => new THREE.Vector4(0, -9, 0, 0));
  private canvas = document.createElement('canvas'); private map: THREE.CanvasTexture; private now: TimeOfDay | null = null; private junk: { dispose(): void }[] = [];
  private shift = { value: new THREE.Vector2() }; private deep = { value: new THREE.Color() }; private tint = { value: new THREE.Color() }; readonly ice = { value: 0 };
  constructor() {
    this.canvas.width = W; this.canvas.height = H; this.map = new THREE.CanvasTexture(this.canvas); this.map.colorSpace = THREE.NoColorSpace; this.map.anisotropy = 4; this.map.generateMipmaps = true; this.map.minFilter = THREE.LinearMipmapLinearFilter; this.junk.push(this.map);
    const base = { map: { value: this.map }, shift: this.shift, uTime: world.uTime, uNight: world.uNight, uAmbient: world.uAmbient };
    const mesh = (g: THREE.BufferGeometry, m: THREE.ShaderMaterial): THREE.Mesh => { this.junk.push(g, m); const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o; };
    this.far = mesh(new THREE.PlaneGeometry(FAR.w, FAR.h).translate(0, FAR.y0 + FAR.h / 2, 0), new THREE.ShaderMaterial({ uniforms: base, vertexShader: VERT, fragmentShader: `uniform sampler2D map; uniform float uTime,uNight; varying vec2 u; ${NOISE} void main(){ vec3 c=texture2D(map,u).rgb; float l=dot(c,vec3(.33)); float k=smoothstep(.55,.9,l)*step(.8,uNight)*step(u.y,.3)*step(1.3,distance(u*vec2(80.,16.5),vec2(52.6,4.7))); c*=1.+k*(.35*sin(uTime*2.2+hs(floor(u*vec2(1400.,300.)))*40.)); gl_FragColor=vec4(c,1.); }` }));
    this.far.position.z = FAR.z; this.far.renderOrder = -9;
    const g = new THREE.PlaneGeometry(90, 40).rotateX(-Math.PI / 2).translate(0, 0, -14); const p = g.attributes.position!; for (let i = 0; i < p.count; i++) p.setY(i, p.getZ(i) < -14 ? SHORE : -0.28);
    this.water = mesh(g, new THREE.ShaderMaterial({ uniforms: { ...base, deep: this.deep, tint: this.tint, ice: this.ice }, vertexShader: VERT, fragmentShader: `uniform float uTime,uNight,ice; uniform vec3 deep,tint,uAmbient; varying vec3 w; ${NOISE} ${SEES}
      void main(){ vec3 v=normalize(w-cameraPosition); float d=distance(w,cameraPosition); float far=clamp((d-12.)/34.,0.,1.);
        vec2 a=w.xz*vec2(.9,2.6); float n1=noise(a+vec2(uTime*.22,uTime*.35)),n2=noise(a*2.7-vec2(uTime*.3,-uTime*.5)),n3=noise(w.xz*vec2(5.,15.)+uTime*.8);
        float calm=1.-ice*.9; vec3 n=normalize(vec3((n1-.5)*.05+(n2-.5)*.04+(n3-.5)*.02*(1.-far),1.,(n1-.5)*.12+(n2-.5)*.10+(n3-.5)*.05*(1.-far))*vec3(calm,1.,calm)); vec3 r=reflect(v,n); r.y=abs(r.y)+.004;
        vec3 s=(sees(w,r,1.)+sees(w,normalize(r+vec3(0.,.035*calm,0.)),2.)+sees(w,normalize(r+vec3(0.,.09*calm,0.)),3.))/3.;
        float f=mix(.42,.86,pow(1.-abs(dot(v,vec3(0,1,0))),3.)); vec3 c=mix(deep,s*tint,f); c+=smoothstep(.70,.86,n1*.55+n2*.45)*(1.-far)*vec3(.12,.12,.15)*(1.-uNight*.5)*calm;
        vec3 frost=vec3(.86,.93,1.)*uAmbient; float fr=noise(w.xz*1.3)*.5+noise(w.xz*5.)*.3+noise(w.xz*vec2(19.,14.))*.2; c=mix(c,mix(c*.45+frost*.42,frost,smoothstep(.5,.72,fr)),ice*.85); gl_FragColor=vec4(c,1.); }` }));
    this.water.renderOrder = -8;
    this.floor = mesh(new THREE.PlaneGeometry(34, 19).rotateX(-Math.PI / 2).translate(0, 0, 2.9), new THREE.ShaderMaterial({ uniforms: { ...base, ...world, lights: { value: this.candles } }, vertexShader: VERT, fragmentShader: `uniform float uTime,uNight; uniform vec3 uAmbient; uniform vec4 lights[${MAX}]; uniform vec4 uLampPos[6]; uniform vec3 uLampCol[6]; varying vec3 w; ${NOISE} ${SEES}
      float line(float x,float t){ float f=fwidth(x)*1.1+.0001; return 1.-smoothstep(t,t+f,abs(x)); }
      float wrap(float raw,float x,float t){ float f=fwidth(raw)*1.1+.0001; return (1.-smoothstep(t,t+f,abs(x)))*min(1.,t*3./f); }
      void main(){ vec2 g=w.xz-vec2(${GLASS.x.toFixed(1)},${GLASS.z.toFixed(1)}); float R=length(g); if(w.z<-3.72&&R>${(GLASS.r + 0.08).toFixed(2)}) discard;
        vec2 q=w.xz-vec2(0.,-1.6); float d=length(q); float an=atan(q.x,q.y);
        // Midnight marble with pale and golden veins.
        vec2 m=w.xz*.62+vec2(noise(w.xz*.9),noise(w.xz*.8+7.))*1.5; float v1=abs(noise(m)-.5),v2=abs(noise(m*2.3+4.)-.5); float k=.55+.45*noise(w.xz*.5);
        vec3 c=mix(vec3(.105,.115,.30),vec3(.155,.145,.36),noise(w.xz*1.1)); c=mix(c,vec3(.36,.36,.62),(1.-smoothstep(0.,.045,v1))*.42*k); c=mix(c,vec3(.80,.62,.36),(1.-smoothstep(0.,.012,v2))*.35*k);
        // Gold laid into it: rings and a star around the pool, then a fan that follows the glass.
        float gold=0.; float a8=abs(mod(an+3.14159/16.,3.14159/8.)-3.14159/16.); float tip=mix(3.75,2.05,smoothstep(0.,.19635,a8)); float star=smoothstep(tip+.012,tip-.012,d)*step(2.0,d); float hs_=sin(an*8.),half_=clamp(hs_/(fwidth(hs_)*1.4)+.5,0.,1.); 
        vec3 pale=vec3(.93,.82,.78),rose=vec3(.62,.36,.50); c=mix(c,mix(pale,rose,half_)*(.93+.1*noise(m*3.)),star*.92); gold=max(gold,line(d-tip,.012)*step(2.0,d)*step(d,3.76)); gold=max(gold,max(line(d-2.0,.028),max(line(d-1.86,.012),line(d-3.95,.022))));
        float fan=atan(g.x,-g.y)*57.2958; float outer=step(4.0,d); gold=max(gold,wrap(R,mod(R+.75,3.1)-1.55,.013)*outer*.8); float seg=mod(fan+4.4909,17.9636)-8.9818; gold=max(gold,wrap(fan*R*.01745,seg*R*.01745,.009)*outer*step(1.8,R)*.55*smoothstep(1.2,-1.5,g.y));
        c=mix(c,vec3(.98,.76,.42),gold);
        vec3 lit=uAmbient*1.02; for(int i=0;i<6;i++){ vec3 e=uLampPos[i].xyz-w; float s=clamp(1.-dot(e,e)/(uLampPos[i].w*uLampPos[i].w),0.,1.); lit+=uLampCol[i]*s*s*.9; } c*=lit;
        // What the polish mirrors: ribs and lake behind the glass, warm walls beside it, and every candle.
        vec3 v=normalize(w-cameraPosition); vec3 n=normalize(vec3((noise(w.xz*3.)-.5)*.012,1.,(noise(w.xz*3.+9.)-.5)*.02)); vec3 r=reflect(v,n); vec3 s=sees(w,r,2.5); s=mix(s,sees(w,normalize(r+vec3(0.,.05,0.)),4.),.5);
        float tw=(-3.6-w.z)/r.z; float hx=w.x+r.x*tw,hy=w.y+r.y*tw; float wall=smoothstep(6.4,6.7,abs(hx)); vec3 side=mix(vec3(.20,.19,.40),vec3(.75,.48,.36),exp(-hy*.55)*.5+.1)*uAmbient; s=mix(s,side,wall);
        vec2 dr=normalize(r.xz); float b=dot(g,dr); float dist=-b+sqrt(max(0.,b*b-R*R+${(GLASS.r * GLASS.r).toFixed(2)})); vec2 hit=g+dr*dist; float th=atan(hit.x,-hit.y)*57.2958; float rib=1.-smoothstep(.5,1.1,abs(mod(th+4.4909,8.9818)-4.4909)); s=mix(s,vec3(.85,.62,.36)*uAmbient,rib*(1.-wall)*.7);
        float fr=.16+.62*pow(1.-max(0.,-v.y),4.); c=mix(c,s,fr*mix(.62,.72,uNight));
        for(int i=0;i<${MAX};i++){ vec4 L=lights[i]; if(L.w<=0.) continue; vec3 e=L.xyz-w; float t=dot(e,r); vec3 o=e-r*t; float x=o.x*o.x*42.+(o.y*o.y+o.z*o.z)*7.; c+=vec3(1.,.66,.34)*L.w*(exp(-x)*.55+exp(-x*.16)*.10)*(.25+.75*uNight); }
        gl_FragColor=vec4(c,1.); }` }));
    this.floor.renderOrder = -7;
  }
  look(t: TimeOfDay): void {
    if (this.now === t) return; this.now = t; draw(this.canvas.getContext('2d')!, t); this.map.needsUpdate = true;
    this.deep.value.set({ day: '#2f86b8', sunset: '#6a4a8c', night: '#101344' }[t]); this.tint.value.set({ day: '#e8f7ff', sunset: '#ffeef0', night: '#e6e2ff' }[t]);
  }
  /** The same lake somewhere else, for the way over. */
  move(x: number, z: number): void { this.shift.value.set(x, z); this.far.position.set(x, 0, FAR.z + z); this.water.position.set(x, 0, z); }
  dispose(): void { for (const j of this.junk) j.dispose(); }
}
