import { ALL, LESSONS, SONGS, songExercise, instrInfo } from '../src/data/index';
import { totalBeats, fretPath } from '../src/core/exercise';
let bad = 0; const F = (s: string) => { bad++; console.log('  FAIL', s); };
const ids = new Set<string>();
for (const l of ALL) { if (ids.has(l.id)) F('dup ' + l.id); ids.add(l.id); if (!l.ex.length || !l.quiz.length || !l.body.length) F('empty ' + l.id);
  for (const q of l.quiz) if (!q.a[q.c]) F('quiz ' + l.id);
  for (const e of l.ex) { if (!e.events.length) F('no events ' + e.id); 
    const [lo, hi] = instrInfo(l.instr).range; if (l.instr !== 'drums') for (const n of e.events.flatMap(x => x.notes)) if (n < lo || n > hi) F(`${e.id} range ${n}`);
    if (l.instr === 'bass' || l.instr === 'lead') if (fretPath(e.events, l.instr).flat().some(p => !p)) F('unplayable ' + e.id); } }
for (const s of SONGS) { const ls = Object.entries(s.parts).map(([k, v]) => [k, Math.max(...v!.map(e => e.t + e.d))]); console.log('  ', s.title, JSON.stringify(ls)); songExercise(s, 'melody', 'bass'); }
console.log(Object.entries(LESSONS).map(([k, v]) => `${k}:${v.length}`).join(' '), 'exercises', ALL.reduce((a, l) => a + l.ex.length, 0)); if (bad) process.exitCode = 1;
