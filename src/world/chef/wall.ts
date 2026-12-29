import * as THREE from 'three';
import { MAX_MENU } from '../../game/menu';
import { store } from '../../store';
import { platePicture } from '../../view/gourmet/pic';
import { viewMaterial } from '../../view/openings';
import type { Play } from '../play';

const C = 4; const R = 3; const S = 168;
/** Her menu in its golden frame in the office: a picture of every dish, and a quiet circle where the next one will be. */
export function menuWall(g: Play): void {
  const { w, p } = g; const cv = document.createElement('canvas'); cv.width = C * S; cv.height = R * S; const x = cv.getContext('2d')!; const map = g.keep(new THREE.CanvasTexture(cv)); map.colorSpace = THREE.NoColorSpace; const mat = g.keep(viewMaterial(map)); const geo = new THREE.PlaneGeometry(1.34, 1.10); geo.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(16).fill(255), 4, true)); const m = g.add(new THREE.Mesh(geo, mat)); m.position.set(-5.28, 1.835, -3.10);
  let seen: unknown = null; let todo: number[] = []; let live = true; p.leave(() => { live = false; });
  const cell = (i: number, img?: HTMLImageElement): void => { const u = (i % C) * S; const v = Math.floor(i / C) * S; x.fillStyle = '#17403a'; x.fillRect(u, v, S, S); x.strokeStyle = '#e0b45c'; x.lineWidth = 2.5; x.strokeRect(u + 7, v + 7, S - 14, S - 14); if (img) x.drawImage(img, u + 11, v + 11, S - 22, S - 22); else { x.globalAlpha = 0.45; x.lineWidth = 2; x.setLineDash([5, 7]); x.beginPath(); x.ellipse(u + S / 2, v + S / 2, 52, 42, 0, 0, 7); x.stroke(); x.setLineDash([]); x.globalAlpha = 1; } map.needsUpdate = true; };
  p.each(() => {
    const { menu } = store.get(); if (menu !== seen) { seen = menu; for (let i = menu.length; i < MAX_MENU; i++) cell(i); todo = menu.map((_, i) => i); }
    if (!todo.length || w.focus) return; const i = todo.shift()!; const d = menu[i]; if (!d) return; const img = new Image(); img.onload = () => { if (live && store.get().menu === menu) cell(i, img); }; img.src = platePicture(w.stage.renderer, d, S);
  });
}
