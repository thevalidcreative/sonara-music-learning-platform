import { DRUM_NAME, barBeats, type Drum, type Ev, type Exercise } from './exercise';
import { drumMatches, evaluate, windowFor, type Played, type Report } from './evaluate';
import { noteName, pc, isBlack, type Notation } from './theory';
export type PMode = 'guided' | 'challenge' | 'assessment';
export type Phase = 'ready' | 'countin' | 'running' | 'paused' | 'done';
export type Mark = 'hit' | 'wrong' | 'missed' | 'partial';
export type CoachEvent =
  | { k: 'wrong'; want: string; got: string; dir: string; finger: number | null; octave: boolean; idx: number }
  | { k: 'right'; note: string; streak: number } | { k: 'early' | 'late'; ms: number } | { k: 'missed'; want: string } | { k: 'struggle'; want: string } | { k: 'partial'; missing: string } | { k: 'start'; mode: PMode; want: string } | { k: 'done'; score: number };
export interface PState { phase: Phase; idx: number; got: number[]; gotDrums: Drum[]; marks: Record<number, Mark>; hits: number; wrong: number; missed: number; lastDev: number | null; struggle: boolean; heard: Played[]; report: Report | null }

/** Runs one take. Clock-driven from outside, so it behaves the same in the app and in tests. */
export class Practice {
  st: PState; start = 0; bpm: number; private spb: number; private errs = 0; private advAt = -9; private run = 0; private missRow = 0; private gaps: number[]; private firstWrong = new Set<number>(); private prevNotes: number[] = []; private began = 0;
  constructor(public ex: Exercise, public mode: PMode, bpm: number, public notation: Notation, private onCoach: (e: CoachEvent) => void = () => {}, private changed: () => void = () => {}) {
    this.bpm = bpm; this.spb = 60 / bpm; this.st = Practice.blank(); const e = ex.events;
    this.gaps = e.map((x, i) => Math.min(i ? x.t - e[i - 1].t : 9, i < e.length - 1 ? e[i + 1].t - x.t : 9) * this.spb);
  }
  static blank = (): PState => ({ phase: 'ready', idx: 0, got: [], gotDrums: [], marks: {}, hits: 0, wrong: 0, missed: 0, lastDev: null, struggle: false, heard: [], report: null });
  get drums() { return this.ex.instr === 'drums'; }
  name(e: Ev) { return e.drums ? e.drums.map(d => DRUM_NAME[d].toLowerCase()).join(' and ') : e.notes.map(n => noteName(n, this.notation)).join(' ' ); }
  private up(p: Partial<PState>) { this.st = { ...this.st, ...p }; this.changed(); }
  begin(t: number, startAt: number) { this.began = t; this.start = startAt; this.up({ ...Practice.blank(), phase: this.mode === 'guided' ? 'running' : 'countin' }); this.onCoach({ k: 'start', mode: this.mode, want: this.name(this.ex.events[0]) }); }
  resume() { if (this.st.phase === 'paused') this.up({ phase: 'running', struggle: false }); this.errs = 0; }
  /** Beat position for drawing. */
  beat(t: number) { return this.mode === 'guided' ? this.ex.events[Math.min(this.st.idx, this.ex.events.length - 1)].t : (t - this.start) / this.spb; }

  hear(p: Played) { const s = this.st; if (s.phase !== 'running' && s.phase !== 'countin') return; if (this.mode === 'guided') this.guided(p); else this.timed(p); }
  private guided(p: Played) {
    const ev = this.ex.events[this.st.idx]; if (!ev || p.t < this.began) return;
    this.st.heard.push(p);
    if (this.drums) {
      const hit = ev.drums!.find(d => !this.st.gotDrums.includes(d) && drumMatches(d, p));
      if (hit) { const got = [...this.st.gotDrums, hit]; if (got.length === ev.drums!.length || p.src === 'mic') this.advance(p.t); else this.up({ gotDrums: got }); }
      else if (p.conf !== 'uncertain' && p.t - this.advAt > .12 && !ev.drums!.some(d => drumMatches(d, p))) this.miss(DRUM_NAME[p.drum!].toLowerCase(), '', false, null);
      return;
    }
    const m = p.midi; if (m == null) return; const mic = p.src === 'mic', oct = ev.notes.find(n => pc(n) === pc(m)), exact = ev.notes.includes(m) ? m : mic ? oct : undefined;
    if (exact != null) {
      const got = this.st.got.includes(exact) ? this.st.got : [...this.st.got, exact], need = ev.notes.length;
      // A microphone rarely resolves every note of a thick chord; allow one unheard note from three up, two from five.
      const slack = mic ? (need >= 5 ? 2 : need >= 3 ? 1 : 0) : 0;
      if (got.length >= need) this.advance(p.t); else if (got.length >= need - slack) { this.up({ got }); const i = this.st.idx; this.pendingChord = { i, at: p.t + .45, missing: ev.notes.filter(n => !got.includes(n)) }; } else this.up({ got });
      return;
    }
    if (p.conf === 'uncertain' || (mic && p.conf !== 'confirmed') || p.t - this.advAt < .1 || (mic && this.prevNotes.some(n => pc(n) === pc(m)) && p.t - this.advAt < .6)) return;
    const near = ev.notes.reduce((a, b) => Math.abs(b - m) < Math.abs(a - m) ? b : a), fi = ev.fingers?.[ev.notes.indexOf(near)] ?? null, d = near - m;
    this.miss(noteName(m, this.notation), pc(near) === pc(m) ? `an octave ${d > 0 ? 'higher' : 'lower'}` : Math.abs(d) > 7 ? `further ${d > 0 ? 'up' : 'down'}` : `${Math.abs(d)} half step${Math.abs(d) > 1 ? 's' : ''} ${d > 0 ? 'higher' : 'lower'}${this.ex.instr === 'keyboard' ? `, a ${isBlack(near) ? 'black' : 'white'} key` : ''}`, pc(near) === pc(m), fi);
  }
  private pendingChord: { i: number; at: number; missing: number[] } | null = null;
  private miss(got: string, dir: string, octave: boolean, finger: number | null) {
    this.errs++; this.run = 0; this.firstWrong.add(this.st.idx); this.up({ wrong: this.st.wrong + 1, marks: { ...this.st.marks, [this.st.idx]: 'wrong' } }); const want = this.name(this.ex.events[this.st.idx]); this.note(want, got);
    if (this.errs >= 4) { this.up({ phase: 'paused', struggle: true }); this.onCoach({ k: 'struggle', want }); } else this.onCoach({ k: 'wrong', want, got, dir, finger, octave, idx: this.st.idx });
  }
  private advance(t: number, partial = false) {
    const i = this.st.idx, ev = this.ex.events[i], first = !this.firstWrong.has(i); this.prevNotes = ev.notes; this.advAt = t; this.errs = 0; this.run = first ? this.run + 1 : 0; this.pendingChord = null;
    this.up({ idx: i + 1, got: [], gotDrums: [], hits: this.st.hits + (first ? 1 : 0), marks: { ...this.st.marks, [i]: partial ? 'partial' : first ? 'hit' : 'wrong' } });
    if (i + 1 >= this.ex.events.length) this.finish(); else if (!partial) this.onCoach({ k: 'right', note: this.name(ev), streak: this.run });
  }
  private timed(p: Played) {
    if (p.t < this.start - .3) return; this.st.heard.push(p); if (p.conf === 'uncertain') return;
    let bi = -1, bd = 9; this.ex.events.forEach((e, i) => { if (this.st.marks[i] === 'hit') return; const d = p.t - (this.start + e.t * this.spb); if (Math.abs(d) > windowFor(this.gaps[i]) || Math.abs(d) > Math.abs(bd)) return; const ok = e.drums ? e.drums.some(x => drumMatches(x, p)) : e.notes.some(n => n === p.midi || (p.src === 'mic' && pc(n) === pc(p.midi!))); if (ok) { bi = i; bd = d; } });
    if (bi >= 0) { this.missRow = 0; this.run++; this.up({ lastDev: bd, hits: this.st.hits + 1, marks: { ...this.st.marks, [bi]: 'hit' } }); if (this.mode === 'challenge') { const ms = Math.round(bd * 1000); this.onCoach(Math.abs(ms) > 60 ? { k: ms < 0 ? 'early' : 'late', ms: Math.abs(ms) } : { k: 'right', note: this.name(this.ex.events[bi]), streak: this.run }); } return; }
    const ni = this.ex.events.findIndex((e, i) => !this.st.marks[i] && Math.abs(p.t - (this.start + e.t * this.spb)) < windowFor(this.gaps[i]));
    if (ni >= 0 && (p.src !== 'mic' || p.conf === 'confirmed' || this.drums)) { const ev = this.ex.events[ni]; this.run = 0; this.up({ wrong: this.st.wrong + 1, marks: { ...this.st.marks, [ni]: 'wrong' } }); if (this.mode === 'challenge') this.onCoach({ k: 'wrong', want: this.name(ev), got: p.drum ? DRUM_NAME[p.drum].toLowerCase() : noteName(p.midi!, this.notation), dir: '', finger: null, octave: false, idx: ni }); }
  }
  /** Call often with the current clock. `lag` is how late input may still arrive. */
  tick(t: number, lag = .3) {
    const s = this.st; if (this.mode === 'guided') { if (this.pendingChord && s.phase === 'running' && this.pendingChord.i === s.idx && t - .15 > this.pendingChord.at) { const miss = this.pendingChord.missing.map(n => noteName(n, this.notation)).join(' and '); this.onCoach({ k: 'partial', missing: miss }); this.advance(t, true); } return; }
    if (s.phase === 'countin' && t >= this.start) this.up({ phase: 'running' });
    if (this.st.phase !== 'running') return; const marks = { ...this.st.marks }; let miss = 0, name = '';
    this.ex.events.forEach((e, i) => { if (!marks[i] && t - lag > this.start + e.t * this.spb + windowFor(this.gaps[i])) { marks[i] = 'missed'; miss++; name = this.name(e); } });
    if (miss) { this.missRow += miss; this.run = 0; this.up({ marks, missed: this.st.missed + miss }); if (this.mode === 'challenge') { if (this.missRow >= 6 && this.st.heard.length) { this.up({ phase: 'paused', struggle: true }); this.onCoach({ k: 'struggle', want: name }); return; } this.onCoach({ k: 'missed', want: name }); } }
    if (t - lag > this.start + barBeats(this.ex) * this.spb) this.finish();
  }
  finish() {
    const s = this.st; if (s.phase === 'done') return; const report = this.mode === 'guided' ? this.guidedReport() : evaluate(this.ex, s.heard, this.start, this.bpm, this.notation); this.up({ phase: 'done', report }); this.onCoach({ k: 'done', score: report.scores.overall });
  }
  private guidedReport(): Report {
    const n = this.ex.events.length, done = this.st.idx, clean = this.st.hits, r = evaluate({ ...this.ex, events: [] }, [], 0, this.bpm), notes = Math.round(clean / n * 100), completion = Math.round(done / n * 100), overall = Math.round(notes * .7 + completion * .3);
    const partial = Object.values(this.st.marks).filter(m => m === 'partial').length;
    return { ...r, scores: { notes, pitch: this.st.hits + this.st.wrong ? Math.round(this.st.hits / (this.st.hits + this.st.wrong) * 100) : null, timing: null, rhythm: null, completion, overall }, hits: clean, expected: n, explain: [`Notes ${notes}%: ${clean} of ${n} steps right first time${partial ? ` (${partial} chord${partial > 1 ? 's' : ''} accepted with one note not clearly heard)` : ''}.`, `Completion ${completion}%: ${done} of ${n} steps finished.`, 'Timing is not scored in Guided mode, because it waits for you.', 'Overall = notes 70%, completion 30%.'], mistakes: this.tally() };
  }
  private tallyMap = new Map<string, { want: string; got: string; n: number }>();
  note(want: string, got: string) { const k = want + '>' + got, x = this.tallyMap.get(k) ?? { want, got, n: 0 }; x.n++; this.tallyMap.set(k, x); }
  private tally() { return [...this.tallyMap.values()].sort((a, b) => b.n - a.n); }
}
