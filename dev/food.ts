// Draws ingredients, cut pieces and dishes on contact sheets for tools/food-sheet.cjs. Not part of the game.
import * as THREE from 'three';
import { INGREDIENTS, RECIPES } from '../src/game/pantry';
import type { Part } from '../src/game/types';
import { dish, piece, whole } from '../src/view/food-parts';
import { setLight, toyMade, world } from '../src/view/material';
import { buildParts } from '../src/view/shapes';
import { art } from '../src/ui/art';

const c = document.createElement('canvas'); const r = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: true, preserveDrawingBuffer: true }); r.outputColorSpace = THREE.LinearSRGBColorSpace; setLight('day', true); world.uHero.value.w = 0;
const cam = new THREE.PerspectiveCamera(20, 1, 0.02, 20); const scene = new THREE.Scene();
/** Every ingredient with every cut the recipes use, and what is made on the way. */
const cuts = new Map<string, [string, string]>(); for (const x of RECIPES) for (const s of x.steps) { for (const o of s.of ?? []) { const k = s.do === 'chop' ? s.cut! : ''; if (k || !['flour'].includes(o)) cuts.set(`${o} ${k}`, [o, k]); } if (s.wrap) cuts.set(`${s.wrap} `, [s.wrap, '']); if (s.shape === 'nest') cuts.set('nest ', ['nest', '']); }
type Job = { key: string; make: () => Part[]; big: number };
const jobs = (kind: string, k: number, ids?: string[]): Job[] => {
  const l: Job[] = kind === 'whole' ? INGREDIENTS.map((i) => ({ key: i.id, make: () => whole(i.id), big: 0 })) : kind === 'dish' ? RECIPES.map((i) => ({ key: i.id, make: () => dish(i.id), big: 0 })) : [...cuts].sort((a, b) => a[0].localeCompare(b[0])).map(([key, [id, cut]]) => ({ key, make: () => piece(id, cut || undefined, k), big: 0 }));
  return ids ? l.filter((j) => ids.includes(j.key.split(' ')[0]!)) : l;
};
const tris = (l: Part[]): number => { let n = 0; for (const g of buildParts(l, [], false).values()) { n += g.attributes.position!.count / 3; g.dispose(); } return n; };
function shot(l: Part[], N: number, up: number, turn: number, back: string): void {
  scene.clear(); const o = new THREE.Group(); for (const g of buildParts(l, [], false).values()) o.add(new THREE.Mesh(g, toyMade)); scene.add(o); const b = new THREE.Box3().setFromObject(o); const s = b.getBoundingSphere(new THREE.Sphere());
  const a = up * Math.PI / 180; const t = turn * Math.PI / 180; const d = s.radius * (up > 35 ? 0.86 : 1.02) / Math.sin(10 * Math.PI / 180); cam.position.set(s.center.x + Math.sin(t) * Math.cos(a) * d, s.center.y + Math.sin(a) * d, s.center.z + Math.cos(t) * Math.cos(a) * d); cam.lookAt(s.center); r.setSize(N * 2, N * 2, false); r.setClearColor(back, 1); r.render(scene, cam); o.traverse((m) => (m as THREE.Mesh).geometry?.dispose());
}
Object.assign(window, {
  sheet(kind: string, N: number, C: number, k: number, ids?: string[], back = '#f3e4da', up = kind === 'dish' ? 42 : 24, turn = 0): { url: string; heavy: string[] } {
    const l = jobs(kind, k, ids); const out = document.createElement('canvas'); out.width = N * C; out.height = N * Math.ceil(l.length / C); const x = out.getContext('2d')!; x.imageSmoothingQuality = 'high'; x.font = '11px sans-serif'; const heavy: string[] = []; const most = kind === 'whole' ? 900 : kind === 'dish' ? 4500 : 120;
    l.forEach((j, i) => { const X = i % C * N; const Y = Math.floor(i / C) * N; try { const p = j.make(); const t = tris(p); if (t > most) heavy.push(`${j.key} ${t}`); shot(p, N, up, turn, back); x.drawImage(c, X, Y, N, N); x.fillStyle = '#54306b'; x.fillText(N > 90 ? `${j.key} ${t}` : '', X + 3, Y + N - 4); } catch (e) { console.error(j.key, (e as Error).message); } }); return { url: out.toDataURL('image/png'), heavy };
  },
  pics(pre: string, N: number, ids?: string[]): number { const l = (pre === 'i' ? INGREDIENTS : RECIPES).filter((x) => !ids || ids.includes(x.id)); document.body.style.cssText = 'margin:0;background:#fff6f2;display:flex;flex-wrap:wrap;font:10px sans-serif'; document.body.innerHTML = l.map((x) => `<div style="width:${N + 14}px;text-align:center;padding:4px 0"><div style="width:${N}px;height:${N}px;margin:auto">${art[`${pre}-${x.id}`] ?? ''}</div>${N > 40 ? x.id : ''}</div>`).join(''); return l.length; },
  sizes: () => ({ whole: jobs('whole', 0).map((j) => tris(j.make())), dish: jobs('dish', 0).map((j) => tris(j.make())), piece: jobs('piece', 0).map((j) => tris(j.make())) }),
  ready: true,
});
