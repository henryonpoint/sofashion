import type { ReactNode } from 'react';
import { sheetStyle } from './deco/common';
import { wearStyle } from './Wear';

/** Small pictures cut out of the big sheets: things for the home, and things to wear. */
export const ItemThumb = ({ id }: { id: string }): ReactNode => <i className="thumb" aria-hidden="true" style={sheetStyle(id)} />;
export const WearThumb = ({ id }: { id: string }): ReactNode => <i className="thumb" aria-hidden="true" style={wearStyle(id)} />;
