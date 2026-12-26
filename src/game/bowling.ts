/** Bowling on a short friendly lane. x is across, z runs away from us to the pins (smaller is further). Everything is in meters and seconds. */
export const LANE = { half: 0.56, foul: 1.2, head: -3.55, pit: -4.75, gutter: 0.17 }; export const BALL_R = 0.15; const PIN_R = 0.075; export const PIN_H = 0.5; const DEEP = 0.27; const SIDE = 0.31;
export const TURNS = 5;
export interface Pin { x: number; z: number; vx: number; vz: number; /** How far it leans, 0 to a quarter turn, and which way. */ lean: number; fall: number; dir: number; down: boolean; /** A shiver that dies away. */ wob: number; /** Swept away or in the pit. */ gone: boolean; y: number; roll: number }
export interface Ball { x: number; z: number; vx: number; vz: number; hook: number; y: number; state: 'roll' | 'gutter' | 'pit' }
export interface Lane { pins: Pin[]; ball: Ball | null; rails: boolean; t: number; /** Things to hear since last asked. */ knocks: number; bumps: number }
/** Four rows, one pin in front. */
export const SPOTS: [x: number, z: number][] = [0, 1, 2, 3].flatMap((r) => Array.from({ length: r + 1 }, (_, i): [number, number] => [(i - r / 2) * SIDE, LANE.head - r * DEEP]));
const pin = ([x, z]: [number, number]): Pin => ({ x, z, vx: 0, vz: 0, lean: 0, fall: 0, dir: 0, down: false, wob: 0, gone: false, y: 0, roll: 0 });
export const rack = (): Pin[] => SPOTS.map(pin); export const lane = (rails = true): Lane => ({ pins: rack(), ball: null, rails, t: 0, knocks: 0, bumps: 0 });
export const up = (l: Lane): number => l.pins.filter((p) => !p.down && !p.gone).length;
/** A finger's push becomes a throw: `x` where the ball stands, `dx`/`dy` how far the finger went (dy up the screen), `curl` how much its path bent. Any push rolls well. */
export function throwOf(x: number, dx: number, dy: number, curl = 0): Ball { const a = Math.max(-0.3, Math.min(0.3, dx / Math.max(1, Math.abs(dy)) * 0.42)); const v = 4.6 + 2.4 * Math.min(1, Math.max(0, Math.hypot(dx, dy) - 30) / 220); return { x: Math.max(-0.4, Math.min(0.4, x)), z: LANE.foul, vx: Math.sin(a) * v, vz: -Math.cos(a) * v, hook: Math.max(-0.9, Math.min(0.9, curl)), y: 0, state: 'roll' }; }
export function send(l: Lane, b: Ball): void { l.ball = b; l.t = 0; }

function tip(p: Pin, vx: number, vz: number, l: Lane): void { const s = Math.hypot(vx, vz); if (!p.down && s < 0.22) { p.wob = Math.max(p.wob, s * 0.9); return; } p.vx = vx; p.vz = vz; if (!p.down) { p.down = true; p.dir = Math.atan2(vx, vz); p.fall = 1.2 + s * 2.2; l.knocks++; } }
function tick(l: Lane, dt: number): void {
  const b = l.ball; l.t += dt; const edge = LANE.half - BALL_R * 0.6;
  if (b) {
    b.x += b.vx * dt; b.z += b.vz * dt;
    if (b.state === 'roll') { if (b.z < -0.6) b.vx += b.hook * dt; if (Math.abs(b.x) > edge) { if (l.rails) { b.x = Math.sign(b.x) * edge; b.vx *= -0.72; b.hook = 0; l.bumps++; } else if (b.z > LANE.pit) { b.state = 'gutter'; b.x = Math.sign(b.x) * (LANE.half + LANE.gutter * 0.5); b.vx = 0; l.bumps++; } } } else if (b.state === 'gutter') b.y = Math.max(-0.1, b.y - dt * 0.8);
    if (b.z < LANE.pit) { b.state = 'pit'; b.y -= dt * 2.2; b.vz *= 1 - dt * 3; if (b.y < -0.6) l.ball = null; }
    // Never crawl: a ball slowed by pins still goes through.
    if (b.state === 'roll' && b.vz > -1.8) b.vz -= dt * 6;
  }
  const P = l.pins;
  if (b?.state === 'roll') for (const p of P) { if (p.gone || (p.down && p.lean > 1)) continue; const nx = p.x - b.x; const nz = p.z - b.z; const d = Math.hypot(nx, nz); if (d > BALL_R + PIN_R || d < 1e-6) continue; const ux = nx / d; const uz = nz / d; const v = (b.vx - p.vx) * ux + (b.vz - p.vz) * uz; if (v <= 0) continue; const j = 1.6 * v / (1 / 6 + 1); b.vx -= j / 6 * ux; b.vz -= j / 6 * uz; tip(p, p.vx + j * ux, p.vz + j * uz, l); }
  for (const p of P) {
    if (p.gone) continue; p.wob *= Math.exp(-dt * 3.2); if (!p.down) continue;
    p.x += p.vx * dt; p.z += p.vz * dt; p.lean = Math.min(Math.PI / 2, p.lean + p.fall * dt); p.fall += Math.sin(p.lean + 0.15) * 26 * dt; const s = Math.hypot(p.vx, p.vz); const k = Math.max(0, 1 - (p.lean > 1.5 ? 2.6 : 0.9) * dt / Math.max(0.2, s)); p.vx *= k; p.vz *= k; p.roll += s * dt * 5; p.y = Math.max(0, PIN_R * 0.9 * Math.sin(p.lean)) + (p.lean < 1.5 ? Math.sin(p.lean * 2) * Math.min(0.12, s * 0.03) : 0);
    const side = LANE.half + LANE.gutter; if (Math.abs(p.x) > side) { p.x = Math.sign(p.x) * side; p.vx *= -0.55; } if (p.z < LANE.pit) { p.y = 0; p.gone = true; continue; }
    if (s < 0.12 && p.lean > 1.5) continue;
    // A falling pin is a stick: whatever it sweeps into gets a push.
    const len = PIN_H * 0.85 * Math.sin(p.lean); const ex = Math.sin(p.dir) * len; const ez = Math.cos(p.dir) * len; const L2 = ex * ex + ez * ez;
    for (const q of P) { if (q === p || q.gone || (q.down && q.lean > 1.2)) continue; const t = L2 > 1e-5 ? Math.max(0, Math.min(1, ((q.x - p.x) * ex + (q.z - p.z) * ez) / L2)) : 0; const nx = q.x - p.x - ex * t; const nz = q.z - p.z - ez * t; const d = Math.hypot(nx, nz); if (d > PIN_R * 1.9 || d < 1e-6) continue; const swing = p.lean < 1.5 ? p.fall * 0.13 * t : 0; const v = ((p.vx + Math.sin(p.dir) * swing - q.vx) * nx + (p.vz + Math.cos(p.dir) * swing - q.vz) * nz) / d; if (v <= 0) continue; const j = 0.82 * v; p.vx -= j * 0.8 * nx / d; p.vz -= j * 0.8 * nz / d; tip(q, q.vx + j * nx / d, q.vz + j * nz / d, l); }
  }
}
/** Goes on in small even steps, so it is the same on every device. */
export function roll(l: Lane, dt: number): void { let left = Math.min(dt, 0.25); while (left > 1e-6) { const s = Math.min(1 / 180, left); tick(l, s); left -= s; } }
export const still = (l: Lane): boolean => !l.ball && (l.t > 5 || l.pins.every((p) => p.gone || (!p.down && p.wob < 0.02) || (p.down && p.lean > 1.5 && Math.hypot(p.vx, p.vz) < 0.15)));

export interface Turn { first: number | null; second: number | null }
export const fresh = (): Turn[] => Array.from({ length: TURNS }, () => ({ first: null, second: null }));
export const strike = (t: Turn): boolean => t.first === 10; export const spare = (t: Turn): boolean => !strike(t) && t.first !== null && t.second !== null && t.first + t.second === 10; export const over = (t: Turn): boolean => strike(t) || t.second !== null;
/** Coins and a star for a whole game. Everyone gets something. */
export function pay(turns: Turn[]): { coins: number; stars: number } { const pins = turns.reduce((s, t) => s + (t.first ?? 0) + (t.second ?? 0), 0); return { coins: 6 + Math.round(pins / 5) + turns.filter(strike).length, stars: turns.some(strike) || turns.filter(spare).length > 1 ? 1 : 0 }; }
