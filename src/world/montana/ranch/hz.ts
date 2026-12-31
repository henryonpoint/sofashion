/** How high a note of the piano is. */
export const hz = (note: number): number => 440 * 2 ** ((note - 69) / 12);
