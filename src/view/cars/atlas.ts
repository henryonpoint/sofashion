import * as THREE from 'three';
import { STICKERS } from '../../game/cars';
import { GLYPHS, STICKER_ART } from './stickers';

let sheet: THREE.CanvasTexture | null = null;
/** All stickers and the letters for plates on one picture, made once and shared by every car. */
export function atlas(): THREE.Texture {
  if (sheet) return sheet; const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d')!; x.lineCap = x.lineJoin = 'round';
  STICKERS.forEach((n, i) => {
    const k = 192 * 0.86 / 32; x.save(); x.translate(i % 4 * 192 + 96, Math.floor(i / 4) * 192 + 96); x.scale(k, k); x.translate(-16, -16); const l = STICKER_ART[n]!; const p = l.map(([d]) => new Path2D(d));
    // A white edge all round, like a real sticker.
    x.strokeStyle = x.fillStyle = '#ffffff'; l.forEach(([, , w], j) => { x.lineWidth = (w ?? 0) + 3.4; x.stroke(p[j]!); if (!w) x.fill(p[j]!); }); l.forEach(([, col, w], j) => { if (w) { x.strokeStyle = col; x.lineWidth = w; x.stroke(p[j]!); } else { x.fillStyle = col; x.fill(p[j]!); } }); x.restore();
  });
  x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 54px ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", "Nunito", system-ui, sans-serif';
  [...GLYPHS].forEach((g, i) => { x.save(); x.translate(i % 16 * 64 + 32, 768 + Math.floor(i / 16) * 64 + 32); if (g === '♥') { x.scale(1.75, 1.75); x.translate(-16, -16.5); x.fill(new Path2D(STICKER_ART.heart![0]![0])); } else { const w = x.measureText(g).width; x.scale(Math.min(1, 46 / w), 1); x.fillText(g, 0, 3); } x.restore(); });
  sheet = new THREE.CanvasTexture(c); sheet.flipY = false; sheet.premultiplyAlpha = true; sheet.colorSpace = THREE.NoColorSpace; sheet.anisotropy = 4; sheet.generateMipmaps = true; sheet.minFilter = THREE.LinearMipmapLinearFilter; return sheet;
}
export const stickerNo = (s: string | undefined): number => STICKERS.indexOf(s as 'heart');
/** The letters of a plate as numbers for the shader; a space is empty. Nothing typed shows a heart. */
export function plateLetters(t: string, into: Float32Array): number { const l = [...(t.trim() || '♥')].slice(0, 8); l.forEach((g, i) => { const n = GLYPHS.indexOf(g); into[i] = n < 0 ? 63 : n; }); return l.length; }
