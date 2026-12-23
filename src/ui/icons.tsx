import type { ReactNode } from 'react';

const I = ({ children }: { children: ReactNode }): ReactNode => <svg viewBox="0 0 32 32" aria-hidden="true">{children}</svg>;
const ln = { fill: 'none', stroke: 'currentColor', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
export const icons: Record<string, ReactNode> = {
  hair: <I><path {...ln} d="M7 26V14a9 9 0 0 1 18 0v12" /><path {...ln} d="M12 16c4 0 7-2 8-5 1 3 3 4 5 4M7 26c3 0 4-2 4-4M25 26c-3 0-4-2-4-4" /></I>,
  face: <I><circle {...ln} cx="16" cy="16" r="11" /><path {...ln} d="M12 14v1M20 14v1M12 20c2 2.4 6 2.4 8 0" /></I>,
  makeup: <I><path {...ln} d="M12 15v12h8V15zM13.5 15V8l5-3v10" /></I>,
  nails: <I><path {...ln} d="M11 27V13c0-5 2-8 5-8s5 3 5 8v14" /><path {...ln} d="M13.5 14c0-4 1-6 2.5-6s2.5 2 2.5 6c-1.5 1-3.5 1-5 0z" /></I>,
  clothes: <I><path {...ln} d="M12 5 7 9l3 5 2-1-3 14h14l-3-14 2 1 3-5-5-4c-1 3-7 3-8 0z" /></I>,
  shoes: <I><path {...ln} d="M5 12v11h22c0-5-4-5-7-6l-5-6-3 3-4-1zM5 23v3h22v-3M16 17l2-2M19 19l2-2" /></I>,
  extras: <I><path {...ln} d="M7 13h18l2 13H5zM11 13c0-8 10-8 10 0" /><path fill="currentColor" d="M16 23c-3-2-4-4-2.5-5 1-.6 2 0 2.5 1 .5-1 1.5-1.6 2.5-1C20 19 19 21 16 23z" /></I>,
  undo: <I><path {...ln} d="M11 7 5 13l6 6M6 13h12a7 7 0 0 1 0 14h-5" /></I>,
  redo: <I><path {...ln} d="m21 7 6 6-6 6M26 13H14a7 7 0 0 0 0 14h5" /></I>,
  dice: <I><rect {...ln} x="6" y="6" width="20" height="20" rx="6" /><g fill="currentColor"><circle cx="12" cy="12" r="2" /><circle cx="20" cy="20" r="2" /><circle cx="16" cy="16" r="2" /><circle cx="20" cy="12" r="2" /><circle cx="12" cy="20" r="2" /></g></I>,
  sound: <I><path {...ln} d="M6 13v6h4l6 5V8l-6 5zM21 12c2 2 2 6 0 8M24.5 8.5c4 4 4 11 0 15" /></I>,
  mute: <I><path {...ln} d="M6 13v6h4l6 5V8l-6 5zM21 13l6 6M27 13l-6 6" /></I>,
};
