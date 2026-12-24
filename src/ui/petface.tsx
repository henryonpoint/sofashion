import type { ReactNode } from 'react';
import { KINDS, splitWear, type Pet } from '../game/pets';

/** A small drawn portrait in the pet's own colours, for buttons. */
export function PetFace({ pet, size = 56 }: { pet: Pick<Pet, 'kind' | 'col' | 'ear' | 'wear'>; size?: number }): ReactNode {
  const c = KINDS[pet.kind].coats[pet.col]!; const cat = pet.kind === 'cat'; const spot = c.patch ? c.b! : c.points ? c.c! : null; const ear = c.points || c.earc ? c.c! : c.patch?.[0] && cat ? c.b! : c.a; const muz = c.muzzle || c.blaze ? c.light : c.a; const neck = pet.wear.map(splitWear).find((x) => x?.[0].at === 'neck'); const eye = c.eye; const up = cat ? pet.ear !== 1 : pet.ear > 0;
  return <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
    {cat ? (up ? <><path d="M12 27 13 7l15 9zM52 27 51 7 36 16z" fill={ear} /><path d="m16.500 20 .5-7 6 4zM47.500 20l-.5-7-6 4z" fill="#ffb0ae" /></> : <path d="M11 24c0-9 7-13 15-9l-7 11zM53 24c0-9-7-13-15-9l7 11z" fill={ear} />) : null}
    <ellipse cx="32" cy="34" rx="23" ry="20" fill={c.a} />
    {spot && !c.points && <path d="M33 14.200c10 0 19 6 21.500 15-5 7-16 6-20 0-2-4-2-10-1.500-15z" fill={spot} />}{cat && c.patch && <path d="M30 14.200c-9 .3-17 5-20 13 4 5 12 4 16-1 2.500-3.500 3.500-8 4-12z" fill={c.c} />}{c.points && <ellipse cx="32" cy="40" rx="13" ry="11" fill={spot!} opacity=".55" />}{c.saddle && <path d="M32 14c12 0 21 8 22.500 17C46 26 40 24 32 24s-14 2-22.500 7C11 22 20 14 32 14z" fill={c.b} />}
    {c.stripe === 1 && <path d="M32 15v8M25 16l1.500 6M39 16l-1.500 6M10 33l7 1M54 33l-7 1M11 40l6-1M53 40l-6-1" stroke={c.c} strokeWidth="3" strokeLinecap="round" />}{c.blaze && <path d="M32 15c-3 0-3 12-7 20h14c-4-8-4-20-7-20z" fill={c.light} />}
    {!cat && (up ? <path d="M11 26 12 6l15 10zM53 26 52 6 37 16z" fill={ear} /> : <path d="M17 17C5 14 3 32 8 42c4 6 9 3 9-5zM47 17c12-3 14 15 9 25-4 6-9 3-9-5z" fill={ear} />)}
    <ellipse cx="32" cy="43" rx="11" ry="8.500" fill={muz} />
    {[21.500, 42.500].map((x) => <g key={x}><circle cx={x} cy="34" r="5.600" fill="#33244a" /><circle cx={x} cy="35" r="3.900" fill={eye} /><circle cx={x} cy="34.500" r="2.500" fill="#33244a" /><circle cx={x - 1.700} cy="32" r="1.800" fill="#fff" /></g>)}
    <ellipse cx="32" cy="39.500" rx={cat ? 2.400 : 3.800} ry={cat ? 1.700 : 2.600} fill={c.nose} /><path d="M27 43.500c1 3 4.300 3 5 0 .7 3 4 3 5 0" fill="none" stroke="#4b323a" strokeWidth="1.800" strokeLinecap="round" />
    {neck && <><path d="M16 51c9 7 23 7 32 0l1.500 4.500c-10 8-25 8-35 0z" fill={neck[0].cols[neck[1]]![0]} />{neck[0].id === 'collar' ? <circle cx="32" cy="59" r="3.500" fill="#ffc94d" /> : <path d="M23 56h18l-9 8z" fill={neck[0].cols[neck[1]]![0]} />}</>}
  </svg>;
}
const swatch: Record<string, string> = {};
/** Both colours of a coat in one round button. */
export function coatDot(kind: Pet['kind'], i: number): string { return swatch[`${kind}${i}`] ??= ((c) => c.patch && kind === 'cat' ? `conic-gradient(${c.a} 0 34%,${c.b} 0 67%,${c.c} 0)` : c.stripe === 1 ? `repeating-linear-gradient(115deg,${c.a} 0 8px,${c.c} 8px 12px)` : c.patch ? `radial-gradient(circle at 68% 32%,${c.b} 0 34%,${c.a} 36%)` : c.saddle ? `linear-gradient(${c.b} 52%,${c.a} 0)` : c.points ? `radial-gradient(circle at 50% 60%,${c.c} 0 28%,${c.a} 46%)` : c.blaze || (c.belly ?? 0) >= 1 ? `linear-gradient(${c.a} 58%,${c.light} 0)` : c.a)(KINDS[kind].coats[i]!); }
export const COAT_NAMES: Record<string, string> = { calico: 'Calico', tuxedo: 'Tuxedo', tabby: 'Tabby', grey: 'Gray', cream: 'Cream', black: 'Black', silver: 'Silver', golden: 'Golden', spots: 'Spots', tan: 'Black and tan', white: 'White', fox: 'Fox red' };
