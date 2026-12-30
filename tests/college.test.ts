import { describe, expect, it } from 'vitest';
import { MAJORS } from '../src/game/campus';
import { CLASS_IDS, CLASSES, CLASS_NAME, fitWorks, ROOM_OF } from '../src/game/works';
import colors from '../src/data/colors-college.json';

describe('college life', () => {
  it('has two classes for every major, next to each other as they hang in the hall', () => { MAJORS.forEach((m, i) => { for (const id of CLASS_IDS.slice(i * 2, i * 2 + 2)) expect(CLASSES[id], id).toBe(m); }); for (const id of CLASS_IDS) { expect(ROOM_OF[id]).toBeTruthy(); expect(CLASS_NAME[id].split(' ').length).toBeLessThan(4); } });
  it('has a diploma for every major and one for all', () => { expect(colors['college-major']).toHaveLength(MAJORS.length + 1); });
  it('keeps only real pictures', () => { const pic = 'data:image/jpeg;base64,AAAA'; expect(fitWorks({ clay: pic, nothing: pic, dye: 'http://x.y/z' })).toEqual({ clay: pic }); expect(fitWorks(null)).toEqual({}); });
});
