/** Her work at the hospital. Everyone she looks after feels better, so patients are only ever counted, never lost. */
export interface Title { id: string; name: string; icon: string; need: number }
export const TITLES: readonly Title[] = [
  { id: 'new', name: 'New doctor', icon: 'hp-new', need: 0 },
  { id: 'doctor', name: 'Doctor', icon: 'hp-doctor', need: 5 },
  { id: 'senior', name: 'Senior doctor', icon: 'hp-senior', need: 14 },
  { id: 'chief', name: 'Chief doctor', icon: 'hp-chief', need: 28 },
];
/** How far she has come, 0 to 3. Free Play opens everything. */
export const rankOf = (patients: number, free = false): number => (free ? TITLES.length - 1 : TITLES.reduce((n, t, i) => (patients >= t.need ? i : n), 0));
/** The title she gets when the last patient took her from `before` to `after`, if any. */
export const raised = (before: number, after: number): Title | null => { const l = rankOf(after); return l > rankOf(before) ? TITLES[l]! : null; };
