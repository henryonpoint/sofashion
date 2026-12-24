/** How a room fills an upright phone: from its front edge just above the buttons at the bottom to the top of its back wall just below the ones at the top. */
export interface Frame { /** Metres from top to bottom of the screen. */ tall: number; /** The height the camera looks at. */ y: number; pitch: number }
export const UPRIGHT = 25;
/** `top` and `bottom` are parts of the screen height that buttons cover, 0 to 1. `fov` in degrees. */
export function fillFrame(room: { h: number; d: number }, top: number, bottom: number, fov: number, pitch = UPRIGHT): Frame {
  const s = Math.sin(pitch * Math.PI / 180); const c = Math.cos(pitch * Math.PI / 180); const k = Math.tan(fov * Math.PI / 360);
  const seen = (tall: number, y: number, py: number, pz: number): number => { const far = tall / 2 / k; return ((py - y) * c - pz * s) / ((far - (py - y) * s - pz * c) * k); };
  const low = -1 + 2 * bottom; const high = 1 - 2 * top; let a = 1; let b = 30; let y = 1;
  for (let i = 0; i < 26; i++) { const tall = (a + b) / 2; let p = -tall; let q = tall; for (let j = 0; j < 22; j++) { y = (p + q) / 2; if (seen(tall, y, 0, room.d / 2) > low) p = y; else q = y; } if (seen(tall, y, room.h, -room.d / 2) > high) a = tall; else b = tall; }
  return { tall: b, y, pitch };
}
