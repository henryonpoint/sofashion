import type { ReactNode } from 'react';
import { palettes, type Look } from '../game/look';

/** Hair behind and in front of a small flat portrait, one pair for each hairstyle in creator.json. */
const BACK = [
  '<path d="M9 28c-3 7-3 15-1 22h6c-1-7 0-14 2-20zM51 28c3 7 3 15 1 22h-6c1-7 0-14-2-20z"/>', '<path d="M9 26c-2 10-2 18-2 28h46c0-10 0-18-2-28z"/>', '<path d="M8 25c-3 8-2 15 2 20h40c4-5 5-12 2-20z"/>', '',
  '<path d="M37 9c12-9 20 2 16 13-1 4 0 9 3 12-9 1-13-7-12-14z"/>', '<circle cx="14" cy="12" r="8"/><circle cx="46" cy="12" r="8"/>', '<circle cx="30" cy="6" r="6"/><path d="M9 26c-2 10-2 17-1 26h44c1-9 1-16-1-26z"/>', '<circle cx="9" cy="17" r="11"/><circle cx="51" cy="17" r="11"/>',
  '<circle cx="30" cy="5" r="8.500"/>', '<path d="M12 18C2 18 1 30 5 42c5-2 9-8 9-15zM48 18c10 0 11 12 7 24-5-2-9-8-9-15z"/>', '<path d="M46 26c8 8 5 17-1 26h-7c5-8 5-15 2-22z"/>', '<circle cx="30" cy="22" r="24"/>',
];
const FRINGE = ['<path d="M11 27C9 7 51 5 49 27 44 24 39 19 36 14 31 21 21 24 11 27z"/>', '<path d="M11 27C9 6 51 6 49 27c-3-1-4-3-5-5-9 2-19 2-28 0-1 2-2 4-5 5z"/>', '<path d="M11 29C8 6 52 6 49 29c-5-3-12-8-19-15-7 7-14 12-19 15z"/>', '<path d="M11 26C10 6 50 6 49 26 44 16 38 14 30 14s-14 2-19 12z"/>'];
/** A quick flat portrait drawn from someone's look. */
export function Avatar({ look, shirt = '#ff8fb8', size = 56 }: { look: Partial<Look> & Record<string, number>; shirt?: string; size?: number }): ReactNode {
  const skin = palettes.skin[look.skin ?? 0]!; const hair = palettes.hair[look.hairCol ?? 3]!; const eye = palettes.eye[look.eyeCol ?? 0]!; const curly = (look.tex ?? 0) > 1;
  const w = (d: string): ReactNode => <g fill={hair} stroke={curly ? hair : 'none'} strokeWidth={curly ? 3 : 0} strokeDasharray="1 4" strokeLinecap="round" dangerouslySetInnerHTML={{ __html: d }} />;
  return <svg className="ava" viewBox="-2 -4 64 64" width={size} height={size} aria-hidden="true">
    {w(BACK[look.hair ?? 0] ?? '')}<path d="M12 60c0-9 8-13 18-13s18 4 18 13z" fill={shirt} /><path d="M25 42h10v7c-2 3-8 3-10 0z" fill={skin} /><path d="M25 45c3 2 7 2 10 0v2c-3 3-7 3-10 0z" fill="#00000018" />
    <circle cx="11" cy="31" r="4" fill={skin} /><circle cx="49" cy="31" r="4" fill={skin} /><path d="M11 26c0-24 38-24 38 0 0 13-8 20-19 20S11 39 11 26z" fill={skin} />
    <g fill="#f0607a" opacity=".32"><circle cx="17" cy="36" r="4" /><circle cx="43" cy="36" r="4" /></g>
    <g fill="#2e1c33"><ellipse cx="21.500" cy="29.500" rx="3.300" ry="4.200" /><ellipse cx="38.500" cy="29.500" rx="3.300" ry="4.200" /></g><g fill={eye}><circle cx="21.500" cy="31" r="1.900" /><circle cx="38.500" cy="31" r="1.900" /></g><g fill="#fff"><circle cx="20.500" cy="28" r="1.200" /><circle cx="37.500" cy="28" r="1.200" /></g>
    {!!look.freckles && <g fill="#8a4a2c" opacity=".45"><circle cx="26" cy="35" r=".8" /><circle cx="30" cy="34" r=".8" /><circle cx="34" cy="35" r=".8" /></g>}
    <path d="M24 38.500c3.500 4 8.500 4 12 0" fill="none" stroke="#a8384f" strokeWidth="2" strokeLinecap="round" />{w(FRINGE[look.fringe ?? 0]!)}
  </svg>;
}
