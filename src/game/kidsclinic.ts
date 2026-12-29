import data from '../data/kidsclinic.json';
import { offer, TOOLS, type Tool, type Trouble, type Visit } from './clinic';

/** Children who come to the kids' doctor, always with a grown-up. The treatments are those of the exam room and a few that are only for them. */
export const VISITS = data.troubles as Trouble[];
export const KID_TOOLS: Record<string, string> = { ...TOOLS, ...data.tools };
/** None of the last few comes again. */
const REST = 5;
export function nextKid(past: readonly string[], roll: () => number = Math.random): Visit { const l = VISITS.filter((t) => !past.slice(-REST).includes(t.id)); return { trouble: l[Math.min(l.length - 1, Math.floor(roll() * l.length))]!, kind: 'kid', known: false }; }
/** Three things to choose from, all of them right for a child. */
export const kidOffer = (step: string, roll: () => number = Math.random): Tool[] => offer(step, roll, data.offers);
