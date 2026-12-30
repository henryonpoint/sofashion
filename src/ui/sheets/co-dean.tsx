import type { ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { MAJORS, YEARS, yearOf, type Major } from '../../game/campus';
import { CLASSES, CLASS_IDS, CLASS_NAME, ROOM_OF } from '../../game/works';
import { store, useSave } from '../../store';
import { bigDay } from '../../world/college/grad';
import { Pic, type SheetProps } from '../App';
import './co-dean.css';

const NAME: Record<Major, string> = { fashion: 'Fashion', interiors: 'Interiors', art: 'Art', business: 'Business', science: 'Science', music: 'Music' };
const PIC: Record<Major, string> = { fashion: 'co-drape', interiors: 'co-card', art: 'co-studio', business: 'co-pitch', science: 'co-lab', music: 'co-music' };
/** The dean's desk: she picks what she studies, sees where its classes are and how far she has come. */
export default function Dean({ w, close }: SheetProps): ReactNode {
  const { uni, free } = useSave(); const year = yearOf(uni.credits, free); const next = YEARS[year + 1]; const from = YEARS[year]!.need; const done = year >= YEARS.length - 1;
  const pick = (m: Major): void => { if (uni.major === m) return; sfx.sparkle(); store.set({ uni: { ...store.get().uni, major: m } }); };
  const go = (room: string): void => { if (room === 'college') { close(); return; } sfx.pop(); close(); void w.go(`${room}.start`); };
  const big = (): void => { if (bigDay.on) return; bigDay.on = true; sfx.star(); close(); void w.go('co-lecture.start'); };
  return <><h2>{uni.major ? NAME[uni.major] : 'Pick your major'}</h2>
    <div className="cod-year">{done ? <button className="done cod-big" onClick={big}><Pic n="co-cap" />Graduate</button> : <><Pic n="co-leaf" /><b>{YEARS[year]!.name}</b></>}<span aria-hidden="true">{next ? Array.from({ length: next.need - from }, (_, i) => <i key={i} className={i < uni.credits - from ? 'on' : ''} />) : null}</span></div>
    <div className="cod">{MAJORS.map((m) => <button key={m} aria-pressed={uni.major === m} onClick={() => pick(m)}><Pic n={PIC[m]} /><em>{NAME[m]}</em>{uni.grads.includes(m) && <s><Pic n="co-cap" /></s>}</button>)}</div>
    {uni.major && <div className="cod-class">{CLASS_IDS.filter((id) => CLASSES[id] === uni.major).map((id) => <button key={id} onClick={() => go(ROOM_OF[id])}><Pic n={`co-${id}`} /><em>{CLASS_NAME[id]}</em></button>)}</div>}
  </>;
}
