import { sfx } from '../audio/sfx';
import { calm } from '../view/calm';
import './fly.css';

/** The plane between home and France, over the closed curtain, while the place at the other end loads. Tap to hurry. Ends by itself. */
export function flight(host: HTMLElement, out: boolean): { done: Promise<void>; end: () => void } {
  const d = document.createElement('div'); d.className = `flight${out ? '' : ' back'}${calm() ? ' calm' : ''}`; d.setAttribute('role', 'img'); d.setAttribute('aria-label', out ? 'Flying to France' : 'Flying home');
  const cloud = (x: number, y: number, s: number, secs: number): string => `<g class="fl-cloud" style="animation-duration:${secs}s;animation-delay:${-secs * x / 400}s"><g transform="translate(0 ${y}) scale(${s})" fill="#fff"><circle cx="0" cy="0" r="16"/><circle cx="20" cy="-8" r="20"/><circle cx="42" cy="0" r="15"/><rect x="-14" y="-2" width="70" height="17" rx="8.500"/></g></g>`;
  // As tall as the screen is: the land stays at the bottom, the plane in the middle.
  const h = Math.round(Math.min(900, Math.max(180, 400 * host.clientHeight / Math.max(1, host.clientWidth)))); const top = 300 - h; const up = Math.round(top / 2);
  d.innerHTML = `<svg viewBox="0 ${top} 400 ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="fl-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc4f4"/><stop offset=".62" stop-color="#ffd9e6"/><stop offset="1" stop-color="#fff1d6"/></linearGradient></defs><rect y="${top}" width="400" height="${h}" fill="url(#fl-sky)"/><circle cx="318" cy="${Math.round(top + h * 0.2)}" r="24" fill="#fff3bf"/>
    <g class="fl-land"><path d="M-20 300c40-34 110-34 150 0z" fill="#b8dc98"/><path d="M250 300c40-40 130-40 180 0z" fill="#a4cf8b"/>${out
      ? '<path d="M322 262h16l-4-22-4-34-4 34z" fill="#a87f62"/><path d="M318 264h24v5h-24z" fill="#7d5b48"/><path d="M276 274h22v-12h-22zM272 258h30v5h-30z" fill="#f0e0c0"/>'
      : '<g fill="#d9c4ee"><path d="M296 268v-40h14v40zM314 268v-54h16v54zM334 268v-32h13v32z"/></g>'}</g>
    ${cloud(40, Math.round(top + h * 0.3), 0.8, 9)}${cloud(260, 150 + up, 1.05, 6)}${cloud(150, Math.round(300 - h * 0.27), 1.2, 4)}
    <g transform="translate(0 ${up})"><g class="fl-plane"><path class="fl-trail" d="M-150 4H-58" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-dasharray="3 11"/><path d="M-46-22l14 22h16l-14-22z" fill="#ff5a92"/><path d="M-50 0c4-12 30-15 58-15 26 0 42 7 44 14s-18 13-44 13c-30 0-54-2-58-12z" fill="#fff"/><path d="M-49 4c10 7 32 8 57 8 24 0 40-5 44-11-6 0-90 5-101 3z" fill="#ffd3e4"/><path d="M36-10c8 2 13 5 15 8H37z" fill="#5b7f98"/><g fill="#7cc4f4"><circle cx="-22" cy="-4" r="3.400"/><circle cx="-10" cy="-4.500" r="3.400"/><circle cx="2" cy="-5" r="3.400"/><circle cx="14" cy="-5" r="3.400"/><circle cx="26" cy="-4.500" r="3.400"/></g><path d="M-6 5l-22 26h13L16 6z" fill="#ff7fab"/></g></g></svg>`;
  host.append(d); sfx.whoosh(); let end = (): void => {}; const done = new Promise<void>((r) => { const t = setTimeout(r, calm() ? 1100 : 2300); end = () => { clearTimeout(t); r(); }; d.onpointerdown = (e) => { e.stopPropagation(); end(); }; });
  return { done, end: () => { end(); d.classList.add('gone'); setTimeout(() => d.remove(), 260); } };
}
