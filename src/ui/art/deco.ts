const S = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';
/** Pictures for the decorating panel. */
const pics: Record<string, string> = {
  'd-saved': '<path d="M16 28C4 19 3 13 4.500 9.500 7 4 13.500 5 16 9.500 18.500 5 25 4 27.500 9.500 29 13 28 19 16 28z" fill="#ff5a92"/>',
  'd-heart': `<path d="M16 26C5.500 18.500 4.500 13.500 6 10.300c2-4.300 7.800-3.500 10 .7 2.200-4.200 8-5 10-.7 1.500 3.200.5 8.200-10 15.700z" fill="#fff" stroke="#c79bb8" stroke-width="2.600" stroke-linejoin="round"/>`,
  'd-sofa': '<rect x="5" y="7" width="22" height="13" rx="5" fill="#ff8fb8"/><rect x="2" y="13" width="7" height="12" rx="3.500" fill="#ff5a92"/><rect x="23" y="13" width="7" height="12" rx="3.500" fill="#ff5a92"/><rect x="7" y="16" width="18" height="8" rx="3" fill="#ffb3d1"/><path d="M7 25v3M25 25v3" stroke="#a86a45" stroke-width="3" stroke-linecap="round"/>',
  'd-store': '<rect x="4" y="5" width="24" height="21" rx="3" fill="#e8b582"/><path d="M7 8.500h18v6H7zM7 17h18v6H7z" fill="#f6d2a4"/><path d="M14.500 11.500h3M14.500 20h3" stroke="#a86a45" stroke-width="2.600" stroke-linecap="round"/><path d="M8 26v3M24 26v3" stroke="#a86a45" stroke-width="3" stroke-linecap="round"/>',
  'd-holiday': '<path d="m16 3 7 9h-4l6 8h-5l5 6H7l5-6H7l6-8H9z" fill="#3fa37c"/><path d="M14 26h4v4h-4z" fill="#a86a45"/><circle cx="16" cy="4.500" r="2.600" fill="#ffc94d"/><circle cx="13" cy="17" r="1.800" fill="#ff5a92"/><circle cx="18.500" cy="21.500" r="1.800" fill="#ffc94d"/>',
  'd-swap': `<path d="M5 12h19M19 6l6 6-6 6" ${S} stroke="#5a9bf0" stroke-width="3.400"/><path d="M27 21H8M13 15.500 7 21l6 6" ${S} stroke="#ff5a92" stroke-width="3.400"/>`,
  'd-more': '<circle cx="7" cy="16" r="3.300" fill="#9a72e8"/><circle cx="16" cy="16" r="3.300" fill="#9a72e8"/><circle cx="25" cy="16" r="3.300" fill="#9a72e8"/>',
  'd-send': '<path d="M5 5h13v23H5z" fill="#ffe3ee"/><path d="M8 8h10v20H8z" fill="#cdb1ff"/><circle cx="15" cy="18" r="1.500" fill="#54306b"/>' + `<path d="M17 18h11M24 13l5 5-5 5" ${S} stroke="#ff5a92" stroke-width="3.200"/>`,
  'd-with': '<rect x="3" y="13" width="17" height="11" rx="4" fill="#ff8fb8"/><path d="M6 24v3M17 24v3" stroke="#a86a45" stroke-width="2.600" stroke-linecap="round"/><path d="M22 6h6l2 7H20z" fill="#ffd45e"/><path d="M25 13v14M21.500 28h7" stroke="#a86a45" stroke-width="2.600" stroke-linecap="round"/>',
  'd-like': '<rect x="4" y="4" width="11" height="11" rx="3" fill="#ff8fb8"/><rect x="17" y="4" width="11" height="11" rx="3" fill="#ffb3d1"/><rect x="4" y="17" width="11" height="11" rx="3" fill="#ffb3d1"/><rect x="17" y="17" width="11" height="11" rx="3" fill="#ff8fb8"/>',
  'd-brush': '<path d="M5 4h17v8H5z" fill="#ff5a92"/><path d="M22 8h5v7H15v5" fill="none" stroke="#9a72e8" stroke-width="2.800" stroke-linejoin="round"/><path d="M12.500 19h5v10h-5z" fill="#ffc94d"/>',
  'd-back': `<path d="M20 6 10 16l10 10" ${S} stroke="#54306b" stroke-width="3.800"/>`,
  'd-photo': '<path d="M6 3h20v26H6z" fill="#fff"/><path d="M8.500 10h15v16.500h-15z" fill="#bfe6ff"/><path d="M8.500 21h15v5.500h-15z" fill="#e8b582"/><path d="M11 16.500h10v6H11z" fill="#ff8fb8"/><path d="M9 6.500h14" stroke="#ff5a92" stroke-width="3"/>' + '<path d="M6 3h20v26H6z" fill="none" stroke="#cdb1ff" stroke-width="2"/>',
};
export default pics;
