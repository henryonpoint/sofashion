/** Pictures for the rooms behind and above the shops: the café roof, the bakery kitchen, the pet garden and the spa. */
const A: Record<string, string> = {
  's-stairs': '<path d="M4 28v-6h6v-6h6v-6h6V4h6v24z" fill="#c98a57"/><path d="M4 22h6v2H4zM10 16h6v2h-6zM16 10h6v2h-6zM22 4h6v2h-6z" fill="#ffd9a8"/><path d="M5 13 12 5m0 0H7m5 0v5" stroke="#ff5a92" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  's-stairsdown': '<path d="M4 4h6v6h6v6h6v6h6v6H4z" fill="#c98a57"/><path d="M4 4h6v2H4zM10 10h6v2h-6zM16 16h6v2h-6zM22 22h6v2h-6z" fill="#ffd9a8"/><path d="m18 5 8 8m0 0V8m0 5h-5" stroke="#ff5a92" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  's-latteheart': '<path d="M26 12h2a4 4 0 0 1 0 8h-3" stroke="#e8d9cf" stroke-width="2.600" fill="none"/><circle cx="15" cy="16" r="13" fill="#fff4ea"/><circle cx="15" cy="16" r="10.500" fill="#a8683f"/><path d="M15 23C8 18 7.500 14 9.500 12s4.500-1 5.500 1.500c1-2.500 3.500-3.500 5.500-1.500S22 18 15 23z" fill="#fff6e8"/><path d="M12 14c1 2 2 3 3 5 1-2 2-3 3-5" stroke="#a8683f" stroke-width="1.200" fill="none"/>',
  's-pitcher': '<path d="M8 8h15l-2 7c4 5 3 13-2 13h-7c-5 0-6-8-2-13L4 9z" fill="#d8d2dc"/><path d="M9 10h12l-1 3h-9z" fill="#fff6e8"/><path d="M22 13c7-1 7 10 0 10" stroke="#b8b0c0" stroke-width="2.600" fill="none"/>',
  's-marsh': '<path d="M5 28 18 14" stroke="#9a5f3f" stroke-width="2.600" stroke-linecap="round"/><rect x="13" y="5" width="13" height="12" rx="4" fill="#fff4ea" transform="rotate(45 19.500 11)"/><path d="m16 10 5-5 4 4-1.500 1.500c-1-2-3-1-4 0s-2 1.500-3.500-.5z" fill="#e0a566"/>',
  's-mic': '<circle cx="21" cy="10" r="7" fill="#b9b0c8"/><path d="m16 7 9 9M19 4l9 9" stroke="#8d83a2" stroke-width="1.400"/><path d="m14 13 5 5L7 28c-2 1-4-1-3-3z" fill="#5a3f6b"/><path d="m14 13 5 5-2 2-5-5z" fill="#ffc94d"/>',
  's-stir': '<path d="M23 3 12 20" stroke="#c98a57" stroke-width="3" stroke-linecap="round"/><path d="M4 22c4-5 8 5 12 0s8 5 12 0M7 28c3-3 6 3 9 0s6 3 9 0" stroke="#a8683f" stroke-width="2.400" stroke-linecap="round" fill="none"/>',
  's-fold1': '<path d="M5 22C8 6 14 28 17 14s7-6 10-2" stroke="#ff5a92" stroke-width="3" stroke-linecap="round" fill="none"/>',
  's-fold2': '<path d="M16 3v26" stroke="#b9a3cc" stroke-width="1.600" stroke-dasharray="3 3"/><path d="M12 8c-9-3-10 6-4 8-6 1-3 10 4 8M20 8c9-3 10 6 4 8 6 1 3 10-4 8" stroke="#ff5a92" stroke-width="2.800" stroke-linecap="round" fill="none"/>',
  's-fold6': '<g fill="#ff5a92">' + [0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="16" cy="8" rx="3.600" ry="5.500" transform="rotate(${a} 16 16)"/>`).join('') + '</g><circle cx="16" cy="16" r="3" fill="#ffc94d"/>',
  's-fresh': '<path d="M25 12A10 10 0 1 0 26 18" stroke="#5b3a7a" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M26 5v8h-8" stroke="#5b3a7a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
};
export default A;
