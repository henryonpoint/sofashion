/** The wildlife album of Bison valley: one picture of every animal, and of the great fall. */
export const WILD = ['bison', 'calf', 'elk', 'prong', 'moose', 'bear', 'wolf', 'fox', 'otter', 'eagle', 'blue', 'fall'] as const;
export type WildId = (typeof WILD)[number]; export type WildAlbum = Partial<Record<WildId, string>>;
export const fitWild = (v: unknown): WildAlbum => { const r = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>; const o: WildAlbum = {}; for (const id of WILD) { const u = r[id]; if (typeof u === 'string' && u.startsWith('data:image/') && u.length < 60000) o[id] = u; } return o; };
