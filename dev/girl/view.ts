import * as THREE from 'three';
THREE.ColorManagement.enabled = false;
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
r.outputColorSpace = THREE.LinearSRGBColorSpace;
document.body.append(r.domElement);
/** The eye is painted once: big, glossy and detailed. */
function eyeTex(): THREE.Texture {
  const S = 1024; const cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d')!;
  c.fillStyle = '#fffdfb'; c.fillRect(0, 0, S, S);
  const x = S / 2, y = S / 2, R = 380;
  let g = c.createRadialGradient(x, y, R * .9, x, y, R * 1.02); g.addColorStop(0, '#3a2012'); g.addColorStop(.6, '#3a2012'); g.addColorStop(1, '#3a201200');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, R * 1.02, 0, 7); c.fill();
  g = c.createLinearGradient(0, y - R, 0, y + R); g.addColorStop(0, '#6a3a18'); g.addColorStop(.45, '#a5662a'); g.addColorStop(.85, '#dd9f48'); g.addColorStop(1, '#efbd68');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, R * .88, 0, 7); c.fill();
  for (let i = 0; i < 120; i++) { const a = i / 120 * 6.283; const q = .5 + .5 * Math.sin(i * 12.9); c.strokeStyle = i % 2 ? `rgba(255,232,150,${.06 + .14 * q})` : `rgba(80,40,8,${.05 + .10 * q})`; c.lineWidth = 6; c.beginPath(); c.moveTo(x + Math.cos(a) * R * .6, y + Math.sin(a) * R * .6); c.lineTo(x + Math.cos(a) * R * .82, y + Math.sin(a) * R * .82); c.stroke(); }
  g = c.createRadialGradient(x, y, R * .54, x, y, R * .70); g.addColorStop(0, '#1c0e0b'); g.addColorStop(1, '#1c0e0b00'); c.fillStyle = g; c.beginPath(); c.arc(x, y, R * .7, 0, 7); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(x - R * .36, y - R * .40, R * .19, 0, 7); c.fill();
  c.globalAlpha = .55; c.beginPath(); c.arc(x + R * .36, y + R * .40, R * .08, 0, 7); c.fill(); c.globalAlpha = 1;
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; return t;
}
const vs = `attribute vec3 color, extra, tan; varying vec3 vC,vE,vT,vN,vW; void main(){ vC=color; vE=extra; vT=tan; vN=normal; vW=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`;
const fs = `precision highp float; varying vec3 vC,vE,vT,vN,vW; uniform sampler2D map;
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
void main(){
  vec3 N=normalize(vN), V=normalize(cameraPosition-vW), L=normalize(vec3(-.42,.78,.62)); vec3 base=lin(vC); float ao=vE.x, sh=vE.y, gl=vE.z;
  float nl=dot(N,L), nv=max(dot(N,V),0.); vec3 H=normalize(L+V);
  #ifdef EYE
  base=lin(texture2D(map, vT.xy).rgb);
  #endif
  #ifdef SKIN
  float wet=0., eo=1.;
  if(vT.z>.05 && vT.x<5.){                     // clean eyelid edges
    vec2 e=vec2(abs(vT.x)-.077, vT.y+.030); e.y-=.05*e.x; eo=(length(e/vec2(.0420,.0345))-1.)*.036;
    base=mix(base,lin(vec3(.60,.30,.26)),.70*smoothstep(.0032,.0004,eo));
  }
  if(vT.z>.05 && vT.x<5.){                     // the mouth is painted, so it stays crisp and can change expression
    vec2 m=vec2(vT.x, vT.y+.122); float w=.050, t=min(abs(m.x)/w,1.), k=1.-t*t;
    float top=-.0110*k, bot=-.0110*k-.0170*pow(k,.85); float aa=fwidth(m.y)*1.2+.0002;
    float bow=.0044*pow(k,.7)+.0016*exp(-pow((abs(m.x)-.0085)/.0065,2.))-.0010*exp(-pow(m.x/.004,2.));
    float in1=step(t,.9999), up=smoothstep(bow+.0016,bow-.0010,m.y-top)*step(top,m.y)*in1, lo=smoothstep(.0078*pow(k,.6)+.0022,.0078*pow(k,.6)-.0014,bot-m.y)*step(m.y,bot)*in1;
    vec3 lipc=lin(vec3(.905,.475,.470)); base=mix(base,lipc,up*.62+lo*.74); wet=max(lo,up*.5);
    float o=smoothstep(-aa,aa,top-m.y)*smoothstep(-aa,aa,m.y-bot)*in1;
    vec3 inn=mix(lin(vec3(.36,.09,.12)),lin(vec3(.86,.42,.44)),smoothstep(.0045,-.0010,length((m-vec2(0.,-.0300))*vec2(.32,1.))-.0045));
    float tb=top-.0100*pow(k,.55); inn=mix(inn,vec3(.97,.95,.92)*mix(.62,1.,smoothstep(0.,.0032,top-m.y)),smoothstep(-aa,aa,m.y-tb));
    base=mix(base,inn,o); wet*=1.-o;
    float ln=exp(-pow((m.y-top)/.0011,2.))*in1; base=mix(base,lin(vec3(.42,.14,.14)),ln*.75);
    float dm=length((abs(m)-vec2(w+.0005,0.))*vec2(1.,.75)); base=mix(base,lin(vec3(.62,.27,.23)),.75*smoothstep(.0052,.0004,dm));
  }
  // light bleeds softly through skin, so shadows stay warm
  vec3 dif=smoothstep(vec3(-.55,-.32,-.26),vec3(1.),vec3(nl))*mix(vec3(.62,.36,.32),vec3(1.),sh);
  vec3 aoc=pow(vec3(ao),vec3(.65,1.15,1.3));
  #else
  vec3 dif=vec3(smoothstep(-.28,1.,nl)*mix(.30,1.,sh)); vec3 aoc=pow(vec3(ao),vec3(1.15,1.25,1.2));
  #endif
  vec3 key=vec3(1.0,.95,.88)*1.02, sky=mix(vec3(.62,.46,.50),vec3(.66,.68,.80),N.y*.5+.5)*.84;
  vec3 fill=vec3(.95,.80,.88)*.20*max(0.,dot(N,normalize(vec3(.8,.1,.55))));
  vec3 c=base*(key*dif+(sky+fill)*aoc);
  #ifdef SKIN
  c=mix(c,vec3(.80,.76,.75)*mix(.62,1.,smoothstep(.030,.0,vT.y+.030)),smoothstep(.0007,-.0003,eo));
  #endif
  float rim=pow(1.-nv,3.2)*(.35+.65*max(0.,dot(N,normalize(vec3(.55,.45,-.6)))));
  #ifdef HAIR
  vec3 T=normalize(vT); float n1=dot(T,normalize(H+N*.16)), n2=dot(T,normalize(H-N*.10));
  float s1=pow(max(0.,1.-n1*n1),70.), s2=pow(max(0.,1.-n2*n2),16.); float vis=ao*mix(.35,1.,sh)*gl*smoothstep(-.2,.5,nl);
  c+=vis*(s1*(lin(vC)*1.3+.02)+s2*lin(vC)*.4); c+=rim*vec3(.55,.32,.26)*ao*.12;
  #elif defined(EYE)
  c=base*(.50+.62*ao*mix(.7,1.,sh));
  #else
  float sp=pow(max(0.,dot(N,H)),mix(14.,90.,gl))*gl*.55*sh; c+=sp;
  #ifdef SKIN
  c+=wet*pow(max(0.,dot(N,H)),30.)*.16;
  #endif

  #ifdef SKIN
  c+=rim*vec3(.80,.42,.34)*ao*.55*step(.001,eo);
  #else
  c+=rim*(base*.9+.10)*ao*.75;
  #endif
  #endif
  c=c*(1.+c*.12)/(1.+c*.22);                       // gentle film curve
  gl_FragColor=vec4(pow(max(c,0.),vec3(1./2.2)),1.);
}`;
const scene = new THREE.Scene();
const et = eyeTex();
const meta = await (await fetch('/dev/girl/girl.json')).json(); const buf = await (await fetch('/dev/girl/girl.bin')).arrayBuffer();
for (const m of meta) {
  const g = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color', 'extra', 'tan']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(buf, m[k][0], m[k][1] / 4), 3));
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(buf, m.index[0], m.index[1] / 4), 1));
  scene.add(new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, defines: { [m.kind.toUpperCase()]: '' }, uniforms: { map: { value: et } } })));
}
const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: 'varying vec2 u;void main(){gl_FragColor=vec4(mix(vec3(1.,.86,.90),vec3(.99,.95,.97),smoothstep(0.,.9,1.-distance(u,vec2(.5,.55))*1.2)),1.);}' })); bg.renderOrder = -1; bg.frustumCulled = false; scene.add(bg);
const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.0).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;void main(){vec2 p=(u-.5)*vec2(1.4,1.);float a=.42*exp(-dot((p-vec2(.02,-.0))/vec2(.17,.10),(p-vec2(.02,0.))/vec2(.17,.10)));a+=.15*exp(-dot((p-vec2(.12,-.05))/vec2(.30,.16),(p-vec2(.12,-.05))/vec2(.30,.16)));gl_FragColor=vec4(.55,.22,.38,a);}' })); scene.add(fl);
(window as any).shot = (w: number, h: number, views: { ry: number; y: number; size: number; x?: number }[]) => {
  r.setPixelRatio(devicePixelRatio); r.setSize(w * views.length, h); r.setScissorTest(true);
  views.forEach((v, i) => { const cam = new THREE.PerspectiveCamera(18, w / h, .1, 20); const d = v.size / 2 / Math.tan(9 * Math.PI / 180); const a = v.ry * Math.PI / 180; cam.position.set(Math.sin(a) * d + (v.x ?? 0), v.y + d * .06, Math.cos(a) * d); cam.lookAt(v.x ?? 0, v.y, 0); r.setViewport(i * w, 0, w, h); r.setScissor(i * w, 0, w, h); r.render(scene, cam); });
};
(window as any).ready = true;
