import type { CoachEvent, PMode } from './practice';
import type { Report } from './evaluate';
export type Style = 'patient' | 'professional' | 'challenging';
export interface Line { text: string; tone: 'good' | 'fix' | 'info' }
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
/** Immediate spoken-style feedback written from detection events. No AI and no guessing. */
export function say(e: CoachEvent, style: Style, last?: string): Line | null {
  const S = <T,>(p: T, r: T, c: T) => style === 'patient' ? p : style === 'professional' ? r : c;
  switch (e.k) {
    case 'start': return { tone: 'info', text: e.mode === 'guided' ? S(`Take your time. The first note is ${e.want}. I'll wait for you.`, `Start on ${e.want}.`, `Start on ${e.want}. Aim for no mistakes.`) : e.mode === 'challenge' ? S('Listen to the count, then come in. Keep going if you slip.', 'Count-in, then play. Keep the tempo.', 'No notes on screen. Prove you know it.') : 'Assessment. I will stay quiet until the end.' };
    case 'wrong': { const f = e.finger ? ` Try finger ${e.finger}.` : '', d = e.dir ? ` It is ${e.dir}.` : '';
      if (e.octave) return { tone: 'fix', text: `Right letter, wrong octave: play ${e.want}, ${e.dir}.` };
      return { tone: 'fix', text: S(`Good attempt. That was ${e.got}; the next one is ${e.want}.${d}${f}`, `${e.got} played, ${e.want} expected.${d}${f}`, `${cap(e.got)} is wrong. ${cap(e.want)}.${d} Again.`) }; }
    case 'partial': return { tone: 'info', text: `Chord accepted. I could not clearly hear ${e.missing}, so check that finger.` };
    case 'right': if (e.streak === 5) return { tone: 'good', text: S('Lovely, five in a row.', 'Five clean.', 'Five. Keep it up.') }; if (e.streak && e.streak % 12 === 0) return { tone: 'good', text: `${e.streak} in a row without a slip.` }; return last && /attempt|expected|wrong|octave|early|late|Missed/.test(last) ? { tone: 'good', text: S(`Yes, that's ${e.note}.`, `${cap(e.note)}. Correct.`, `${cap(e.note)}. Next.`) } : null;
    case 'early': return { tone: 'fix', text: S(`A little early, by ${e.ms} ms. Wait for the beat to come to you.`, `${e.ms} ms early.`, `Rushing: ${e.ms} ms.`) };
    case 'late': return { tone: 'fix', text: S(`Slightly late, by ${e.ms} ms. Prepare the next move sooner.`, `${e.ms} ms late.`, `Dragging: ${e.ms} ms.`) };
    case 'missed': return { tone: 'fix', text: S(`Missed ${e.want}. Rejoin on the next beat.`, `Missed ${e.want}.`, `Missed ${e.want}. Stay in.`) };
    case 'struggle': return { tone: 'info', text: S(`Let's pause. ${cap(e.want)} is the tricky spot, and that is normal. Choose how to continue.`, `Stopping at ${e.want}. Choose a slower tempo or watch the demonstration.`, `${cap(e.want)} keeps breaking. Slow it down and earn it back.`) };
    case 'done': return null;
  }
}
/** A short verdict on a finished take, built only from its measurements. */
export function verdict(r: Report, mode: PMode, style: Style, drums: boolean): string[] {
  const o: string[] = [], s = r.scores; if (!r.hits && !r.mistakes.length && !r.extras.length) return ['I did not hear any notes, so there is nothing to score. Check the input meter, then try again.'];
  o.push(s.overall >= 90 ? (style === 'challenging' ? 'Clean. Raise the tempo.' : 'Excellent take.') : s.overall >= 70 ? 'Solid work, with a clear thing to fix.' : style === 'patient' ? 'A good start. We will build it up slowly.' : 'Not there yet. Reduce the tempo and repeat.');
  const m = r.mistakes[0]; if (m) o.push(m.got === 'nothing' ? `Most often missed: ${m.want}${m.n > 1 ? `, ${m.n} times` : ''}.` : `Most common slip: ${m.got} in place of ${m.want}${m.n > 1 ? `, ${m.n} times` : ''}.`);
  if (r.meanDev != null && s.timing != null && s.timing < 85) { const ms = Math.round(r.meanDev * 1000); if (Math.abs(ms) > 25) o.push((s.rhythm ?? 0) > 80 ? `You are steady but consistently ${Math.abs(ms)} ms ${ms < 0 ? 'early' : 'late'}. If that surprises you, run the latency test in Setup.` : `You tend to play ${ms < 0 ? 'ahead of' : 'behind'} the beat, by ${Math.abs(ms)} ms on average, and it varies. Try the metronome 20% slower.`); else o.push('Your timing averages out on the beat but wanders either side. Slow down and subdivide.'); }
  if (r.extras.length > 2) o.push(`${r.extras.length} extra ${drums ? 'strikes' : 'notes'} came through. Lift cleanly between ${drums ? 'hits' : 'notes'}.`);
  if (r.stickErrors) o.push(`The camera saw ${r.stickErrors} stroke${r.stickErrors > 1 ? 's' : ''} from the other hand than the sticking asks for.`); return o;
}
