/** Pictures for the flower shop, the book shop, the sewing loft and the show rooms. */
const P = (d: string, c: string, w = 3): string => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const pics: Record<string, string> = {
  't-book': `<path d="M16 9C12 5.500 7 5.500 3 7v18c4-1.500 9-1.500 13 2 4-3.500 9-3.500 13-2V7c-4-1.500-9-1.500-13 2z" fill="#8c2f3f"/><path d="M16 9.500C12.500 7 8.500 7 5 8v15c3.500-1 7.500-.8 11 1.800 3.500-2.600 7.500-2.800 11-1.800V8c-3.500-1-7.500-1-11 1.500z" fill="#fff6e4"/>${P('M16 9.500V25', '#d8c4a0', 1.6)}${P('M8 12c2-.4 3.500-.2 5 .6M8 16c2-.4 3.500-.2 5 .6', '#d8c4a0', 1.6)}<path d="m22 11 1.300 2.700 3 .4-2.200 2.100.5 3L22 17.800l-2.600 1.400.5-3-2.200-2.100 3-.4z" fill="#f0b43e"/>`,
  't-note': `<rect x="6" y="4" width="20" height="25" rx="3" fill="#b98456"/><rect x="8.500" y="7.500" width="15" height="19" rx="1.500" fill="#fffaf2"/><rect x="12" y="2.500" width="8" height="5" rx="2" fill="#7f8a94"/><circle cx="12.500" cy="13" r="2.300" fill="#ff8fb8"/><circle cx="12.500" cy="20.500" r="2.300" fill="#ffc62e"/>${P('M17 13h4M17 20.500h4', '#8fb59a', 2)}`,
  't-drops': `<path d="M12 4c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12z" fill="#5fb8ee"/><path d="M23 14c2.700 4 4 6 4 8a4 4 0 0 1-8 0c0-2 1.300-4 4-8z" fill="#8fd4f7"/>${P('M9 16c0 2 1 3 2.500 3.500', '#fff', 1.800)}`,
  't-vase': `<circle cx="10" cy="8" r="4" fill="#ff8fb8"/><circle cx="21" cy="7" r="4" fill="#ffc62e"/><circle cx="16" cy="11" r="4" fill="#b48cf0"/>${P('M11 12l4 6M21 11l-4 7', '#5f9a6b', 2)}<path d="M10 16h12c0 3-2 3-2 5s3 3 3 6-2 3-3 3h-8c-1 0-3 0-3-3s3-4 3-6-2-2-2-5z" fill="#6fc2b4"/>${P('M12 25h8', '#eefaf5', 1.800)}`,
};
export default pics;
