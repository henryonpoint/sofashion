import type { ReactNode } from 'react';
import wearAt from '../data/clothes-thumbs.json';
import thumbs from '../data/item-thumbs.json';

/** Small pictures cut out of the big sheets: things for the home, and things to wear. */
function cell(url: string, n: number, C: number, R: number): ReactNode { return <i className="thumb" aria-hidden="true" style={{ backgroundImage: `url(${new URL(url, document.baseURI).href})`, backgroundSize: `${C * 100}% ${R * 100}%`, backgroundPosition: `${n % C / (C - 1) * 100}% ${Math.floor(n / C) / Math.max(1, R - 1) * 100}%`, backgroundRepeat: 'no-repeat' }} />; }
export const ItemThumb = ({ id }: { id: string }): ReactNode => cell('items.webp', (thumbs.at as Record<string, number>)[id] ?? 0, thumbs.cols, thumbs.rows);
export const WearThumb = ({ id }: { id: string }): ReactNode => cell('doll/clothes.webp', (wearAt as Record<string, number>)[id] ?? 0, 10, 5);
