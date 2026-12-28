/** One picture for each style of clothes (WEAR_STYLES in game/closet.ts). */
const pics: Record<string, string> = {
  's-french': '<path d="M3 15C3 8 11 5 19 6c7 1 11 5 10 9-1 5-7 6-13 6S3 20 3 15z" fill="#d8344a"/><path d="M17 6.500 18.500 3" stroke="#d8344a" stroke-width="2.600" stroke-linecap="round"/><path d="M7 19c5 3 13 3 19-1v4c-6 4-14 4-19 1z" fill="#8f1f35"/><path d="M8 13c2-3 6-4 9-4" stroke="#ff8a96" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M9 28h14" stroke="#274a8f" stroke-width="2.400" stroke-linecap="round"/>',
  's-street': '<path d="M4 13c4 1 6-1 8-4l5 5c3 3 11 2 11 8v2H4z" fill="#ff7f50"/><path d="M4 23h24v3a1.500 1.500 0 0 1-1.500 1.500h-21A1.500 1.500 0 0 1 4 26z" fill="#4b2a63"/><path d="m13 12 2-2M16 15l2-2" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
  's-chic': '<path d="M3 13c4-3 9-3 13 0 4-3 9-3 13 0-1 7-4 9-7 9s-5-3-6-6c-1 3-3 6-6 6s-6-2-7-9z" fill="#33283d"/><path d="m7 15 3-1M19.500 15l3-1" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
  's-minimal': '<circle cx="16" cy="16" r="11" fill="#d8c6ac"/><path d="M16 5a11 11 0 0 1 0 22z" fill="#8a7a66"/>',
  's-evening': '<path d="M8 5h16c1 8-2 13-8 13S7 13 8 5z" fill="#e2a83c"/><path d="M9 9h14c0 5-3 7-7 7s-7-2-7-7z" fill="#ffe7a8"/><path d="M16 17v8M10 27h12" stroke="#c98a22" stroke-width="3" stroke-linecap="round"/>',
  's-rocker': '<path d="M19 2 6 18h8l-3 12 15-17h-9z" fill="#33283d"/><path d="m18 7-8 9h7l-2 8 7-9h-7z" fill="#ff4d6d"/>',
  's-preppy': '<path d="M5 6h22v9c0 7-5 11-11 13C10 26 5 22 5 15z" fill="#1f4a7c"/><path d="M16 6h11v9H16v13C10 26 5 22 5 15h11z" fill="#c8333f"/><path d="M16 6v22M5 15h22" stroke="#ffe7a8" stroke-width="2"/>',
  's-romantic': '<path d="M16 17v12M16 25c-4 0-6-2-6-5 4 0 6 2 6 5z" stroke="#3da36c" stroke-width="2.400" fill="#4fb879"/><circle cx="16" cy="11" r="8" fill="#e2497a"/><path d="M12 11c0-5 8-5 8 0s-6 4-5 0c1-2 3-1 2.500.5" stroke="#ffc4dc" stroke-width="2" fill="none" stroke-linecap="round"/>',
  's-boho': '<path d="M23 3C11 6 7 15 8 24c9 0 17-8 15-21z" fill="#d4693a"/><path d="M20 8C14 13 9 20 6 29" stroke="#7a3d1f" stroke-width="2.200" stroke-linecap="round" fill="none"/><path d="m14 15-1-4M12 19l5 0" stroke="#7a3d1f" stroke-width="1.800" stroke-linecap="round"/>',
  's-party': '<circle cx="16" cy="17" r="11" fill="#9a72e8"/><path d="M16 2v4M5 17h22M7 11h18M7 23h18M16 6c-6 6-6 16 0 22M16 6c6 6 6 16 0 22" stroke="#e4d6ff" stroke-width="1.600" fill="none"/>',
  's-cozy': '<path d="M5 12h17v9a6 6 0 0 1-6 6h-5a6 6 0 0 1-6-6z" fill="#ff8f6b"/><path d="M22 14h2a4 4 0 0 1 0 8h-2" stroke="#ff8f6b" stroke-width="2.800" fill="none"/><path d="M5 16h17v3H5z" fill="#fff1dc"/><path d="M10 9c-2-2 2-3 0-5M17 9c-2-2 2-3 0-5" stroke="#b9a3c9" stroke-width="2" fill="none" stroke-linecap="round"/>',
  's-classic': '<path d="M11 5h10l-2 4 3 14-6 6-6-6 3-14z" fill="#274a8f"/><path d="M11 5h10l-2 4h-6z" fill="#5a8be0"/><path d="m12 15 7 4M11 20l7 4" stroke="#fff" stroke-width="2"/>',
  's-sporty': '<circle cx="16" cy="16" r="11.500" fill="#c9e24f"/><path d="M7 9c6 4 6 10 0 14M25 9c-6 4-6 10 0 14" stroke="#fff" stroke-width="2.400" fill="none"/>',
  's-beach': '<circle cx="16" cy="13" r="7" fill="#ffc83d"/><path d="M16 2v2M6 6l1.500 1.500M26 6l-1.500 1.500M4 14h2M26 14h2" stroke="#ffc83d" stroke-width="2.400" stroke-linecap="round"/><path d="M2 22c4-4 7 2 11-1s7 2 10-1 5 0 7 1v9H2z" fill="#4ab8d8"/>',
  's-sweet': '<path d="M15 12 5 6v15l10-6zM17 12l10-6v15l-10-6z" fill="#ff8fb8"/><path d="m14 15-4 13 5-3M18 15l4 13-5-3" fill="#ff5a92"/><circle cx="16" cy="13.500" r="3.500" fill="#ff5a92"/>',
  's-italian': '<path d="M5 18C5 11 11 6 18 7c2 .3 4-.8 6-.6 1 2-.2 3.800.2 6C25.500 20 20 27 12.500 26.500c-2-.1-4 1.200-6 .6C5.600 25 5.800 23 5.600 21.500z" fill="#ffd93b"/><path d="M10 13c2-2.500 5-3.500 7.500-3" stroke="#fff6b8" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M22 8c1-4 4-6 8-5-1 4-4 6-8 5z" fill="#5fae5a"/>',
};
export default pics;
