import type { ReactNode } from 'react';
import wearAt from '../data/clothes-thumbs.json';
import { sheetStyle } from './deco/common';

/** Small pictures cut out of the big sheets: things for the home, and things to wear. */
export const ItemThumb = ({ id }: { id: string }): ReactNode => <i className="thumb" aria-hidden="true" style={sheetStyle(id)} />;
export const WearThumb = ({ id }: { id: string }): ReactNode => { const n = (wearAt as Record<string, number>)[id] ?? 0; return <i className="thumb" aria-hidden="true" style={{ backgroundImage: `url(${new URL('doll/clothes.webp', document.baseURI).href})`, backgroundSize: '1000% 500%', backgroundPosition: `${n % 10 / 9 * 100}% ${Math.floor(n / 10) / 4 * 100}%`, backgroundRepeat: 'no-repeat' }} />; };
