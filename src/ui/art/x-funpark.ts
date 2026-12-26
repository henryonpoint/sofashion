/** Pictures of the amusement park. */
const line = (d: string, c: string, w = 3): string => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`; const dot = (x: number, y: number, r: number, c: string): string => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const STAR = (x: number, y: number, k: number, c: string): string => `<path transform="translate(${x} ${y}) scale(${k})" d="M0-5 1.500-1.600 5-1.300 2.300 1 3.100 4.500 0 2.600-3.100 4.500-2.300 1-5-1.300-1.500-1.600z" fill="${c}"/>`;
const spokes = [0, 45, 90, 135].map((a) => `<path d="M4 15h24" transform="rotate(${a} 16 15)" stroke="#cdb1ff" stroke-width="1.500"/>`).join('');
const pics: Record<string, string> = {
  'fp-wheel': `${line('M16 15 9 30M16 15l7 15', '#6b3f7d', 2.500)}<circle cx="16" cy="15" r="11" fill="none" stroke="#ff5f93" stroke-width="2.500"/>${spokes}${[[16, 4, '#ffcf5c'], [27, 15, '#6fc7e8'], [16, 26, '#9be8cc'], [5, 15, '#ff9fc0'], [24, 7, '#cdb1ff'], [8, 7, '#6fc7e8'], [24, 23, '#ffcf5c'], [8, 23, '#cdb1ff']].map(([x, y, c]) => dot(+x!, +y!, 3, String(c))).join('')}${dot(16, 15, 3, '#ffcf5c')}`,
  'fp-coaster': `${line('M2 27C7 27 7 7 12 7s5 18 10 18 4-6 8-6', '#ff5f93', 3.500)}${line('M8 18v11M16 20v9M24 25v4', '#cdb1ff', 2)}<rect x="9" y="1" width="9" height="5.500" rx="2" transform="rotate(12 13 4)" fill="#ffcf5c"/>`,
  'fp-horse': `<path d="M15.500 1h2v30h-2z" fill="#ffcf5c"/><path d="M4 20c1-6 6-6 12-6 3 0 4-3 5-7l2-2 1 3c3 1 5 3 5 5l-2 2-4-1c0 5-2 8-5 9l3 5-2 1-5-5h-5l-4 5-2-1 3-6c-2 0-3-1-4-3z" fill="#fff" stroke="#8a6fb0" stroke-width="1.200"/><path d="M21 6c-3 2-4 6-6 8l3 1c3-2 4-5 4-8z" fill="#ff9fc0"/><path d="M11 13h6v5c-3 1-5 1-6-1z" fill="#ff5f93"/>${dot(24.500, 9.500, 0.900, '#3b2350')}`,
  'fp-swing': `<path d="M4 9 16 2l12 7z" fill="#ff5f93"/><path d="M14.500 9h3v21h-3z" fill="#cdb1ff"/>${line('M6 9 2 20M26 9l4 11M10 9l-2 9M22 9l2 9', '#9a86b8', 1.300)}<rect x="0" y="19.500" width="6" height="3" rx="1.500" fill="#ffb52e"/><rect x="26" y="19.500" width="6" height="3" rx="1.500" fill="#ffb52e"/><rect x="5.500" y="17.500" width="5" height="2.500" rx="1.200" fill="#6fc7e8"/><rect x="21.500" y="17.500" width="5" height="2.500" rx="1.200" fill="#6fc7e8"/>`,
  'fp-bumper': `${line('M23 14V3', '#9a86b8', 2)}${dot(23, 3, 2, '#ffcf5c')}<path d="M4 21c0-6 4-9 9-9l2 4h5v-6h5l2 11z" fill="#ff5f93"/><rect x="1" y="19" width="30" height="8" rx="4" fill="#574a6b"/><path d="M4 21.500h24" stroke="#fff" stroke-width="1.500"/>${STAR(9, 17, 0.6, '#ffcf5c')}`,
  'fp-flume': `<path d="M2 26c3-4 6-4 9 0s6 4 9 0 6-4 10-1v6H2z" fill="#6fc7e8"/><path d="M5 11 25 20c2 1 2 4 0 6-8 1-17-3-21-8-2-3-1-6 1-7z" fill="#c98a5e"/><path d="M5 11c4-1 18 5 20 9-5 1-18-4-20-9z" fill="#f0c491"/>${dot(12, 9, 3.500, '#ffc9a8')}${dot(27, 12, 2, '#a8e6fa')}${dot(23, 7, 1.500, '#a8e6fa')}`,
  'fp-ring': `<rect x="14" y="8" width="4" height="18" rx="2" fill="#6fc7e8"/>${dot(16, 7, 3, '#ff5f93')}<rect x="7" y="25" width="18" height="4" rx="2" fill="#cdb1ff"/><ellipse cx="16" cy="19" rx="9" ry="4" fill="none" stroke="#ffb52e" stroke-width="3"/>`,
  'fp-hammer': `<g transform="rotate(40 16 16)"><rect x="14.500" y="12" width="3" height="19" rx="1.500" fill="#a86a45"/><rect x="6" y="3" width="20" height="10" rx="3" fill="#ff5f93"/><path d="M9 3h2v10H9zM21 3h2v10h-2z" fill="#ffcf5c"/></g>`,
  'fp-jet': `<path d="M2 21h9l5-4v8l-5-1H8l-1 6H3z" fill="#ff8f5c"/>${line('M18 19c4-3 7-4 11-4M18 21h12M18 23c4 2 7 3 10 3', '#5fb9ec', 2.200)}${dot(24, 8, 4, '#ffcf5c')}${dot(24, 8, 1.700, '#ff5f93')}`,
  'fp-glitter': `${STAR(14, 13, 2.100, '#ffb52e')}${STAR(25, 24, 1, '#ff5f93')}${STAR(7, 26, 0.800, '#9a72e8')}${dot(26, 7, 1.700, '#6fc7e8')}`,
  'fp-juggle': `${line('M7 25C5 14 10 5 16 5s11 9 9 20', '#d9c9ea', 1.500)}${dot(7, 22, 4, '#ff5f93')}${dot(16, 6, 4, '#ffb52e')}${dot(25, 22, 4, '#5fb9ec')}`,
  'fp-hands': `${dot(16, 18, 6, '#ffc9a8')}<path d="M10 17c0-8 12-8 12 0-3-2-9-2-12 0z" fill="#6b4632"/><path d="M8 32c0-10 16-10 16 0z" fill="#ff5f93"/>${line('M9 27 5 11M23 27l4-16', '#ff5f93', 4)}${dot(4.500, 8, 3, '#ffc9a8')}${dot(27.500, 8, 3, '#ffc9a8')}`,
  'fp-view': `<path d="M2 16c6-10 22-10 28 0-6 10-22 10-28 0z" fill="#fff" stroke="#6b3f7d" stroke-width="2.200"/>${dot(16, 16, 5.500, '#8f7be8')}${dot(16, 16, 2.500, '#3b2350')}${dot(18, 14, 1.200, '#fff')}`,
  'fp-splash': `<path d="M3 27C5 20 4 14 7 9c3 5 3 9 5 12 0-7 1-13 4-18 3 5 4 11 4 18 2-3 2-7 5-12 3 5 2 11 4 18z" fill="#5fb9ec"/><path d="M8 27c2-3 3-6 4-6 2 1 2 1 4-3 2 4 2 4 4 3 1 0 2 3 4 6z" fill="#c9f0ff"/>`,
  'fp-top': `<circle cx="16" cy="21" r="10" fill="none" stroke="#cdb1ff" stroke-width="2.500"/>${dot(16, 21, 2, '#cdb1ff')}<rect x="9.500" y="2" width="13" height="13" rx="6.500" fill="#ff5f93"/><path d="M13.200 5.500h2v6h-2zM16.800 5.500h2v6h-2z" fill="#fff"/>`,
  'fp-boom': `${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<g transform="rotate(${a} 16 16)"><path d="M16 10V5" stroke="${a % 90 ? '#ffb52e' : '#ff5f93'}" stroke-width="2.500" stroke-linecap="round"/><circle cx="16" cy="2.200" r="1.400" fill="#8f7be8"/></g>`).join('')}${STAR(16, 16, 0.900, '#ffcf5c')}`,
  'fp-left': line('M20 6 10 16l10 10', '#6b3f7d', 5), 'fp-right': line('m12 6 10 10-10 10', '#6b3f7d', 5),
  'fp-hoop': `<circle cx="16" cy="19" r="9" fill="none" stroke="#ffb52e" stroke-width="4"/>${line('M16 2v7', '#3f8f9a', 3)}${STAR(25, 8, 0.900, '#ff5f93')}`,
  'fp-slow': line('M25 6 16 16l9 10M14 6 5 16l9 10', '#8f7be8', 4), 'fp-fast': line('m7 6 9 10-9 10M18 6l9 10-9 10', '#ff5f93', 4),
  'fp-horn': `<path d="M4 13h6l12-8v22l-12-8H4z" fill="#ffb52e"/>${line('M26 11c2 3 2 7 0 10', '#ff5f93', 2.800)}<path d="M8 19h5l1 8h-5z" fill="#6b3f7d"/>`,
  'fp-off': `${line('M14 5H6v22h8', '#8f7be8', 3.500)}${line('M12 16h15M21 9l7 7-7 7', '#ff5f93', 3.500)}`,
  'fp-dye': `${dot(11, 12, 7, '#ff9fc0')}${dot(21, 12, 7, '#8fd6f5')}${dot(16, 20.500, 7, '#e0c2ff')}`,
  'fp-twirl': `${line('M26 16a10 10 0 1 1-4-8', '#ff5f93', 3.500)}<path d="m20 2 7 6-8 3z" fill="#ff5f93"/>${dot(16, 16, 3, '#ffb3d4')}`,
  'fp-none': `<circle cx="16" cy="16" r="11" fill="none" stroke="#b7a6c9" stroke-width="3"/>${line('M8.500 23.500l15-15', '#b7a6c9', 3)}`,
  'fp-gem': '<path d="M8 5h16l6 8-14 15L2 13z" fill="#7fdcff"/><path d="M8 5l4 8 4-8 4 8 4-8M2 13h28M12 13l4 15 4-15" stroke="#fff" stroke-width="1.300" fill="none"/>',
  'fp-bow': `${line('M4 25a12 12 0 0 1 24 0', '#ff5f93', 4)}${line('M8 25a8 8 0 0 1 16 0', '#ffcf5c', 4)}${line('M12 25a4 4 0 0 1 8 0', '#6fc7e8', 4)}`,
  'fp-flower': `${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="16" cy="8" rx="5" ry="6.500" transform="rotate(${a} 16 16)" fill="#ff9fc0"/>`).join('')}${dot(16, 16, 4, '#ffcf5c')}`,
  'fp-gold': `${[[8, 10, 2.500], [16, 6, 1.700], [23, 12, 3], [13, 17, 2], [20, 21, 2.300], [8, 23, 1.800], [26, 25, 1.500], [14, 27, 1.600]].map(([x, y, r]) => dot(x!, y!, r!, '#f0a92e')).join('')}`,
  'fp-fly': `<path d="M15 16C10 4 2 5 3 12c0 4 5 5 12 4zM17 16C22 4 30 5 29 12c0 4-5 5-12 4z" fill="#9a72e8"/><path d="M15 17c-7 0-10 4-8 8 3 3 7-1 8-8zM17 17c7 0 10 4 8 8-3 3-7-1-8-8z" fill="#cdb1ff"/>${line('M16 10v14', '#574a6b', 2.500)}`,
};
export default pics;
