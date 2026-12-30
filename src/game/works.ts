/** What came out of each class at the university: one small picture per class, the newest. They hang in the Old Hall. */
export const CLASSES = { drape: 'fashion', dye: 'fashion', card: 'interiors', sunroom: 'interiors', marble: 'art', clay: 'art', pitch: 'business', lemon: 'business', foam: 'science', light: 'science', compose: 'music', conduct: 'music' } as const;
export type ClassId = keyof typeof CLASSES;
export const CLASS_IDS = Object.keys(CLASSES) as ClassId[];
export type Works = Partial<Record<ClassId, string>>;
/** Where each class is taught. */
export const ROOM_OF: Record<ClassId, string> = { drape: 'co-studio', dye: 'co-studio', card: 'co-studio', sunroom: 'co-studio', marble: 'co-studio', clay: 'co-studio', pitch: 'co-lecture', lemon: 'college', foam: 'co-lab', light: 'co-lab', compose: 'co-music', conduct: 'co-music' };
export const CLASS_NAME: Record<ClassId, string> = { drape: 'Draping', dye: 'Dyeing', card: 'Model room', sunroom: 'Daylight', marble: 'Marbling', clay: 'Pottery', pitch: 'Pitching', lemon: 'Lemonade stall', foam: 'Foam', light: 'Light', compose: 'Composing', conduct: 'Conducting' };
export const fitWorks = (v: unknown): Works => { const r = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>; const o: Works = {}; for (const id of CLASS_IDS) { const u = r[id]; if (typeof u === 'string' && u.startsWith('data:image/') && u.length < 40000) o[id] = u; } return o; };
/** Every degree has its own kind of diploma: a classic frame, one with a tassel, and a round one with a laurel. */
export const diplomaFor = (had: number): string => ['college-diploma', 'own-diploma-2', 'own-diploma-3'][had % 3]!;
