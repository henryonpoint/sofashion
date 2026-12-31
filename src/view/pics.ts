/** The big sheets of small pictures carry their content in their name once built (see vite.config.ts), so a list of places and the sheet it belongs to can never come from two different updates. */
declare const __PICS__: Record<string, string> | undefined;
const NAMES: Record<string, string> = typeof __PICS__ === 'undefined' ? {} : __PICS__;
export const picUrl = (file: string): string => new URL(NAMES[file] ?? file, document.baseURI).href;
