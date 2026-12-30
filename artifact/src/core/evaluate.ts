import type { Drum, Exercise } from './exercise';
import { noteName, pc, type Notation } from './theory';

export type Confidence = 'confirmed' | 'estimated' | 'uncertain';
export type Source = 'midi' | 'mic' | 'camera' | 'screen';
/** Something the learner did, as reported by an input engine. `t` is seconds on the audio clock, latency already removed. */
export interface Played { t: number; midi?: number; drum?: Drum; conf: Confidence; src: Source; cents?: number; vel?: number; hand?: 'R' | 'L' }

export type Outcome = 'hit' | 'wrong' | 'missed';
export interface NoteResult { ev: number; want: number | Drum; got?: number | Drum; outcome: Outcome; dev?: number; cents?: number; octaveOnly?: boolean; conf?: Confidence }
export interface Scores { notes: number; pitch: number | null; timing: number | null; rhythm: number | null; completion: number; overall: number }
export interface Report {
  scores: Scores; results: NoteResult[]; extras: Played[]; hits: number; expected: number; meanDev: number | null; sdDev: number | null;
  early: number; late: number; tol: number; mistakes: { want: string; got: string; n: number }[]; explain: string[]; stickErrors: number | null; tempo: number | null;
}
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const pct = (x: number) => Math.round(clamp(x) * 100);
const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
const sd = (a: number[]) => { const m = mean(a); return Math.sqrt(mean(a.map(x => (x - m) ** 2))); };

/** Half-width of the window in which a note counts as an attempt at an event. */
export const windowFor = (gapSec: number) => Math.max(.07, Math.min(.3, gapSec * .48));

/** Hi-hats and cymbals sound alike to a microphone, as do the toms: treat a family match as the right drum. */
const FAMILY: Record<Drum, string> = { kick:'k', snare:'s', hhc:'h', hho:'h', ride:'h', crash:'h', tom1:'t', tom2:'t', floor:'t' };
export const drumMatches = (want: Drum, p: Played) => p.drum === want || (p.src !== 'screen' && p.src !== 'midi' && !!p.drum && FAMILY[p.drum] === FAMILY[want]);

/**
 * Compare a timed performance with the exercise. `start` is the clock time of beat 0.
 * Every number here derives from `played`; with nothing played the result is zero, not a guess.
 */
export function evaluate(ex: Exercise, played: Played[], start: number, bpm = ex.bpm, notation: Notation = 'letters'): Report {
  const spb = 60 / bpm, evs = ex.events, drums = ex.instr === 'drums';
  const used = new Set<number>(), results: NoteResult[] = [], P = [...played].sort((a, b) => a.t - b.t);
  const gaps = evs.map((e, i) => Math.min(i ? e.t - evs[i - 1].t : 9, i < evs.length - 1 ? evs[i + 1].t - e.t : 9) * spb);
  let stick = 0, stickSeen = 0;

  // Pass 1: exact matches, closest in time first, so one wrong note does not shift everything after it.
  type Cand = { ev: number; ni: number; p: number; dev: number; oct: boolean };
  const cands: Cand[] = [];
  evs.forEach((e, ev) => {
    const at = start + e.t * spb, w = windowFor(gaps[ev]);
    const wants: (number | Drum)[] = drums ? e.drums! : e.notes;
    P.forEach((p, pi) => {
      const dev = p.t - at; if (Math.abs(dev) > w) return;
      wants.forEach((want, ni) => {
        if (drums) { if (drumMatches(want as Drum, p)) cands.push({ ev, ni, p: pi, dev, oct: false }); }
        else if (p.midi === want) cands.push({ ev, ni, p: pi, dev, oct: false });
        else if (p.src === 'mic' && p.midi != null && pc(p.midi) === pc(want as number)) cands.push({ ev, ni, p: pi, dev, oct: true });
      });
    });
  });
  cands.sort((a, b) => Number(a.oct) - Number(b.oct) || Math.abs(a.dev) - Math.abs(b.dev));
  const got = new Map<string, Cand>();
  for (const c of cands) { const k = c.ev + ':' + c.ni; if (got.has(k) || used.has(c.p)) continue; got.set(k, c); used.add(c.p); }

  // Pass 2: what is left near an unmatched note is a wrong note; otherwise the note was missed.
  evs.forEach((e, ev) => {
    const at = start + e.t * spb, w = windowFor(gaps[ev]);
    const wants: (number | Drum)[] = drums ? e.drums! : e.notes;
    wants.forEach((want, ni) => {
      const c = got.get(ev + ':' + ni);
      if (c) { const p = P[c.p];
        if (e.stick && p.hand) { stickSeen++; if (p.hand !== e.stick) stick++; }
        results.push({ ev, want, got: drums ? p.drum : p.midi, outcome: 'hit', dev: c.dev, cents: p.cents, octaveOnly: c.oct, conf: p.conf }); return; }
      // A single acoustic onset can carry two drums (kick + hat). If one was heard, do not claim the other was missed.
      if (drums && wants.some((_, j) => j !== ni && got.has(ev + ':' + j) && P[got.get(ev + ':' + j)!.p].src === 'mic')) return;
      let bi = -1, bd = w;
      P.forEach((p, pi) => { if (!used.has(pi) && p.conf !== 'uncertain' && Math.abs(p.t - at) < bd) { bd = Math.abs(p.t - at); bi = pi; } });
      if (bi >= 0) { used.add(bi); results.push({ ev, want, got: drums ? P[bi].drum : P[bi].midi, outcome: 'wrong', dev: P[bi].t - at, conf: P[bi].conf }); }
      else results.push({ ev, want, outcome: 'missed' });
    });
  });

  const extras = P.filter((p, i) => !used.has(i) && p.conf !== 'uncertain' && p.t > start - spb * .6);
  const hit = results.filter(r => r.outcome === 'hit'), wrong = results.filter(r => r.outcome === 'wrong');
  const devs = hit.map(r => r.dev!), minGap = Math.min(.5, ...gaps), tol = Math.max(.06, Math.min(.16, minGap * .4));
  const grace = .025, total = results.length || 1;
  const notes = hit.length / (total + extras.length * .5);
  const pitch = hit.length + wrong.length ? hit.length / (hit.length + wrong.length) : null;
  const timing = devs.length ? mean(devs.map(d => clamp(1 - Math.max(0, Math.abs(d) - grace) / tol))) : null;
  const rhythm = devs.length >= 4 ? clamp(1 - Math.max(0, sd(devs) - .012) / tol) : null;
  const completion = (hit.length + wrong.length) / total;
  const parts: [number, number | null][] = [[.45, notes], [.25, timing], [.15, rhythm], [.15, completion]];
  const live = parts.filter(p => p[1] != null), wsum = live.reduce((a, p) => a + p[0], 0);
  const overall = hit.length ? live.reduce((a, p) => a + p[0] * p[1]!, 0) / wsum : 0;

  const nm = (x: number | Drum | undefined) => x == null ? 'nothing' : typeof x === 'number' ? noteName(x, notation) : x;
  const tally = new Map<string, { want: string; got: string; n: number }>();
  results.filter(r => r.outcome !== 'hit').forEach(r => { const k = nm(r.want) + '>' + nm(r.got), x = tally.get(k) ?? { want: nm(r.want), got: nm(r.got), n: 0 }; x.n++; tally.set(k, x); });

  const meanDev = devs.length ? mean(devs) : null, sdDev = devs.length > 1 ? sd(devs) : null, thr = .035;
  // Tempo actually played: slope of hit time against beat.
  let tempo: number | null = null;
  if (hit.length >= 4) {
    const xs = hit.map(r => evs[r.ev].t), ys = hit.map(r => start + evs[r.ev].t * spb + r.dev!), mx = mean(xs), my = mean(ys);
    const den = xs.reduce((a, x) => a + (x - mx) ** 2, 0), sl = den ? xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / den : 0;
    if (sl > 0) tempo = 60 / sl;
  }
  const early = devs.filter(d => d < -thr).length, late = devs.filter(d => d > thr).length;
  const explain = [
    `Notes ${pct(notes)}%: ${hit.length} of ${results.length} correct` + (extras.length ? `, with ${extras.length} extra (each extra counts half a note against you).` : '.'),
    timing == null ? 'Timing: not scored, because no correct notes were heard.' : `Timing ${pct(timing)}%: full marks within ${grace * 1000} ms of the beat, falling to zero at ${Math.round((tol + grace) * 1000)} ms. Your average was ${Math.abs(Math.round(meanDev! * 1000))} ms ${meanDev! < 0 ? 'early' : 'late'}.`,
    rhythm == null ? 'Consistency: needs at least four correct notes.' : `Consistency ${pct(rhythm)}%: your notes varied by ±${Math.round(sdDev! * 1000)} ms around your own average.`,
    `Completion ${pct(completion)}%: ${hit.length + wrong.length} of ${results.length} notes attempted.`,
    'Overall = notes 45%, timing 25%, consistency 15%, completion 15%.',
  ];
  return {
    scores: { notes: pct(notes), pitch: pitch == null ? null : pct(pitch), timing: timing == null ? null : pct(timing), rhythm: rhythm == null ? null : pct(rhythm), completion: pct(completion), overall: pct(overall) },
    results, extras, hits: hit.length, expected: results.length, meanDev, sdDev, early, late, tol,
    mistakes: [...tally.values()].sort((a, b) => b.n - a.n), explain, stickErrors: stickSeen ? stick : null, tempo,
  };
}
