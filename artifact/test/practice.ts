import { Practice, type CoachEvent } from '../src/core/practice';
import { say } from '../src/core/coach';
import { parseNotes, scaleRun, parseDrums } from '../src/core/exercise';
import type { Played } from '../src/core/evaluate';
let bad = 0; const T = (n: string, c: boolean, x: any = '') => { if (!c) bad++; console.log(c ? '  pass' : '  FAIL', n, x); };
const ex = { id: 'x', title: '', instr: 'keyboard' as const, bpm: 120, bar: 4, events: scaleRun('C4', 'Major', 1, 1, [1,2,3,1,2,3,4,5], 'R', false) };
const p = (t: number, midi: number, o: Partial<Played> = {}): Played => ({ t, midi, conf: 'confirmed', src: 'midi', ...o });
{ const ev: CoachEvent[] = [], P = new Practice(ex, 'guided', 60, 'letters', e => ev.push(e)); P.begin(0, 0); P.hear(p(1, 60)); P.hear(p(2, 62)); P.hear(p(3, 65)); const w = ev.find(e => e.k === 'wrong') as any; T('spec example: wrong E', w.want === 'E4' && w.got === 'F4' && w.finger === 3, say(w, 'patient')!.text); T('does not advance on a wrong note', P.st.idx === 2);
  [64, 65, 67, 69, 71, 72].forEach((m, i) => P.hear(p(4 + i, m))); T('guided finishes with first-try score', P.st.phase === 'done' && P.st.report!.scores.notes === 88, P.st.report!.scores.overall); }
{ const P = new Practice(ex, 'guided', 60, 'letters'); P.begin(0, 0); for (let i = 0; i < 4; i++) P.hear(p(1 + i, 66)); T('pauses after repeated errors', P.st.phase === 'paused' && P.st.struggle); P.resume(); P.hear(p(9, 60)); T('resumes', P.st.idx === 1); }
{ const c = { ...ex, events: parseNotes('[C4 E4 G4]:2 [F4 A4 C5]:2') }, ev: any[] = [], P = new Practice(c, 'guided', 60, 'letters', e => ev.push(e)); P.begin(0, 0); P.hear(p(1, 60, { src: 'mic' })); P.hear(p(1, 64, { src: 'mic' })); T('mic chord waits for third note', P.st.idx === 0); P.tick(2); T('then accepts, naming the unheard note', P.st.idx === 1 && ev.some(e => e.k === 'partial' && e.missing === 'G4')); }
{ const P = new Practice(ex, 'assessment', 120, 'letters'); P.begin(0, 2); for (let t = 0; t < 7; t += .02) { ex.events.forEach((e, i) => { const at = 2 + e.t * .5 + .01; if (i !== 4 && at >= t && at < t + .02) P.hear(p(at, e.notes[0])); }); P.tick(t); } T('assessment ends itself, one miss', P.st.phase === 'done' && P.st.report!.hits === 7 && P.st.report!.results.filter(r => r.outcome === 'missed').length === 1, P.st.report!.scores); }
{ const P = new Practice(ex, 'challenge', 120, 'letters'); P.begin(0, 1); P.hear(p(1, 60)); for (let t = 1; t < 9; t += .05) P.tick(t); T('challenge pauses after six misses', P.st.struggle); }
{ const d = { ...ex, instr: 'drums' as const, events: parseDrums({ hhc: 'x-x-x-x-x-x-x-x-', snare: '----x-------x---', kick: 'x-------x-------' }) }, P = new Practice(d, 'guided', 60, 'letters'); P.begin(0, 0); d.events.forEach((e, i) => P.hear({ t: 1 + i, drum: e.drums!.includes('kick') ? 'kick' : e.drums![0], conf: 'estimated', src: 'mic' })); T('guided drums by mic', P.st.phase === 'done' && P.st.report!.scores.overall === 100); }
if (bad) process.exitCode = 1;
