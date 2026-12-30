import { mergeHands, parseDrums, parseNotes, repeat, type Drum, type Ev, type Exercise, type Instrument, type Skill } from '../core/exercise';
export type Level = 1 | 2 | 3;
export const LEVELS = ['', 'Beginner', 'Intermediate', 'Advanced'];
export interface Quiz { q: string; a: string[]; c: number; why: string }
export interface Lesson { id: string; instr: Instrument; level: Level; title: string; goal: string; body: string[]; show: number[]; ex: Exercise[]; quiz: Quiz[]; skill: Skill; pass: number }
type NO = { l?: string; tip?: string; bar?: number; ev?: Ev[]; swing?: boolean };
type DO = { st?: string; per?: number; tip?: string; rep?: number; bar?: number; swing?: boolean };
export type Raw = { title: string; bpm: number; bar: number; events: Ev[]; tip?: string; swing?: boolean };
/** Pitched exercise. `l` is the left hand, in the same note language. */
export const N = (title: string, bpm: number, r: string, o: NO = {}): Raw => ({ title, bpm, bar: o.bar ?? 4, events: o.ev ?? mergeHands(parseNotes(r, 'R'), o.l ? parseNotes(o.l, 'L') : []), tip: o.tip, swing: o.swing });
export const S = (title: string, bpm: number, ev: Ev[], tip?: string): Raw => ({ title, bpm, bar: 4, events: ev, tip });
/** Drum exercise from a grid; repeats twice unless told otherwise. */
export const D = (title: string, bpm: number, g: Partial<Record<Drum, string>>, o: DO = {}): Raw => {
  const per = o.per ?? 4, ev = parseDrums(g, per, o.st), len = Math.max(...Object.values(g).map(s => s!.replace(/[\s|]/g, '').length)) / per;
  return { title, bpm, bar: o.bar ?? 4, events: repeat(ev, o.rep ?? 2, len), tip: o.tip, swing: o.swing };
};
export const Q = (q: string, a: string, wrong: string[], why: string): Quiz => { const c = q.length % (wrong.length + 1), x = [...wrong]; x.splice(c, 0, a); return { q, a: x, c, why }; };
export const track = (instr: Instrument, prefix: string) => {
  const list: Lesson[] = [];
  const add = (level: Level, title: string, goal: string, body: string[], ex: Raw[], quiz: Quiz[], skill: Skill = 'notes', show: string = '') => {
    const id = `${prefix}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
    list.push({ id, instr, level, title, goal, body, show: show ? show.split(' ').flatMap(n => parseNotes(n)[0].notes) : [], skill, pass: 60 + level * 5, quiz,
      ex: ex.map((e, i) => ({ id: `${id}/${i}`, instr, skill, ...e })) });
  };
  return { list, add };
};
