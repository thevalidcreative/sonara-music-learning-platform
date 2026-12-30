import { noteToMidi, SCALES } from './theory';

export type Instrument = 'keyboard' | 'drums' | 'bass' | 'lead';
export type Drum = 'kick' | 'snare' | 'hhc' | 'hho' | 'ride' | 'crash' | 'tom1' | 'tom2' | 'floor';
export const DRUMS: Drum[] = ['crash','ride','hho','hhc','tom1','tom2','snare','floor','kick'];
export const DRUM_NAME: Record<Drum, string> = { kick:'Kick', snare:'Snare', hhc:'Hi-hat', hho:'Open hat', ride:'Ride', crash:'Crash', tom1:'High tom', tom2:'Mid tom', floor:'Floor tom' };

/** One moment in an exercise. Times and durations are in quarter-note beats. */
export interface Ev { t: number; d: number; notes: number[]; fingers?: (number | null)[]; hands?: ('R' | 'L')[]; drums?: Drum[]; stick?: 'R' | 'L'; accent?: boolean; ghost?: boolean }
export interface Exercise { id: string; title: string; instr: Instrument; bpm: number; bar: number; events: Ev[]; tip?: string; skill?: Skill; swing?: boolean }
export type Skill = 'notes' | 'scales' | 'chords' | 'melody' | 'rhythm' | 'technique' | 'coordination' | 'groove' | 'improvisation';

/**
 * Note language: "C4 D4/2 [C4 E4 G4]:2 r:1"
 *   /n = finger, :n = length in beats (default 1), [ ] = chord, r = rest, | = ignored barline.
 */
export function parseNotes(src: string, hand: 'R' | 'L' = 'R'): Ev[] {
  const out: Ev[] = []; let t = 0;
  for (const tok of src.match(/\[[^\]]*\][^\s|]*|[^\s|]+/g) ?? []) {
    const chord = tok.startsWith('[');
    const body = chord ? tok.slice(1, tok.indexOf(']')) : tok.split(':')[0];
    const tail = chord ? tok.slice(tok.indexOf(']') + 1) : tok.slice(body.length);
    const d = tail.startsWith(':') ? Number(tail.slice(1)) : 1;
    if (!(d > 0 && d <= 32)) throw new Error(`Bad length in "${tok}"`);
    if (body !== 'r') {
      const notes: number[] = [], fingers: (number | null)[] = [];
      for (const n of body.split(/\s+/).filter(Boolean)) {
        const [name, f] = n.split('/'); const m = noteToMidi(name);
        if (m == null) throw new Error(`"${n}" is not a note`);
        notes.push(m); fingers.push(f ? Number(f) : null);
      }
      if (notes.length) out.push({ t, d, notes, fingers, hands: notes.map(() => hand) });
    }
    t = +(t + d).toFixed(4);
  }
  return out;
}
export function mergeHands(r: Ev[], l: Ev[]): Ev[] {
  const map = new Map<number, Ev>();
  for (const e of [...r, ...l]) {
    const k = Math.round(e.t * 480), x = map.get(k);
    if (!x) map.set(k, { ...e, notes: [...e.notes], fingers: [...(e.fingers ?? [])], hands: [...(e.hands ?? [])] });
    else { x.notes.push(...e.notes); x.fingers!.push(...(e.fingers ?? [])); x.hands!.push(...(e.hands ?? [])); x.d = Math.max(x.d, e.d); }
  }
  return [...map.values()].sort((a, b) => a.t - b.t);
}
/**
 * Drum grid: one string per voice. x = hit, X = accent, o = ghost, - = rest. Spaces and | are ignored.
 * `per` is grid steps per beat (4 = sixteenths, 3 = triplets).
 */
export function parseDrums(grid: Partial<Record<Drum, string>>, per = 4, sticking = ''): Ev[] {
  const rows = Object.entries(grid).map(([k, s]) => [k as Drum, s!.replace(/[\s|]/g, '')] as const);
  const len = Math.max(...rows.map(r => r[1].length)), sticks = sticking.replace(/[\s|]/g, ''); let si = 0;
  const odd = rows.find(r => r[1].length !== len); if (odd) throw new Error(`Drum row "${odd[0]}" has ${odd[1].length} steps, not ${len}`);
  const out: Ev[] = [];
  for (let i = 0; i < len; i++) {
    const on = rows.filter(([, s]) => s[i] && s[i] !== '-');
    if (!on.length) continue;
    const c = on.map(([, s]) => s[i]);
    out.push({ t: +(i / per).toFixed(4), d: 1 / per, notes: [], drums: on.map(r => r[0]), accent: c.includes('X'), ghost: c.every(x => x === 'o'),
      stick: sticks ? (sticks[si++ % sticks.length] as 'R' | 'L') : undefined });
  }
  return out;
}
export const totalBeats = (e: Exercise) => e.events.reduce((m, x) => Math.max(m, x.t + x.d), 0);
/** Length rounded up to whole bars. */
export const barBeats = (e: Exercise) => Math.max(e.bar, Math.ceil(totalBeats(e) / e.bar - .01) * e.bar);
export const repeat = (evs: Ev[], times: number, beats: number): Ev[] =>
  Array.from({ length: times }, (_, i) => evs.map(e => ({ ...e, t: +(e.t + i * beats).toFixed(4) }))).flat();
export function sliceExercise(e: Exercise, from: number, to: number): Exercise {
  return { ...e, id: `${e.id}@${from}-${to}`, events: e.events.filter(x => x.t >= from - 1e-6 && x.t < to - 1e-6).map(x => ({ ...x, t: +(x.t - from).toFixed(4) })) };
}
export const transpose = (evs: Ev[], n: number): Ev[] => evs.map(e => ({ ...e, notes: e.notes.map(m => m + n), fingers: undefined }));

/** Scale up and back down, `d` beats per note, with optional fingering for the way up. */
export function scaleRun(root: string | number, type: string, d = 1, oct = 1, fingers?: number[], hand: 'R' | 'L' = 'R', down = true): Ev[] {
  const base = typeof root === 'number' ? root : noteToMidi(root)!, iv = SCALES[type];
  const up: number[] = [];
  for (let o = 0; o < oct; o++) iv.forEach(i => up.push(base + o * 12 + i));
  up.push(base + 12 * oct);
  const seq = down ? [...up, ...up.slice(0, -1).reverse()] : up;
  const f = fingers && (down ? [...fingers, ...fingers.slice(0, -1).reverse()] : fingers);
  return seq.map((m, i) => ({ t: i * d, d, notes: [m], fingers: [f?.[i] ?? null], hands: [hand] }));
}

/** Pick playable string/fret positions: stays near the previous fret, prefers low positions. */
export const TUNING = { bass: [28, 33, 38, 43], lead: [40, 45, 50, 55, 59, 64] } as const;
export function fretFor(midi: number, instr: 'bass' | 'lead', prev = 2): { string: number; fret: number } | null {
  let best: { string: number; fret: number } | null = null, cost = 1e9;
  TUNING[instr].forEach((open, string) => {
    const fret = midi - open; if (fret < 0 || fret > 21) return;
    const c = Math.abs(fret - prev) + fret * .15 + (fret === 0 && prev > 4 ? 3 : 0);
    if (c < cost) { cost = c; best = { string, fret }; }
  });
  return best;
}
export function fretPath(evs: Ev[], instr: 'bass' | 'lead') {
  let prev = 2;
  return evs.map(e => {
    const used = new Set<number>();
    return e.notes.map(m => {
      let p = fretFor(m, instr, prev);
      if (p && used.has(p.string)) p = TUNING[instr].map((o, s) => ({ string: s, fret: m - o })).filter(x => x.fret >= 0 && x.fret <= 21 && !used.has(x.string)).sort((a, b) => Math.abs(a.fret - prev) - Math.abs(b.fret - prev))[0] ?? p;
      if (p) { used.add(p.string); if (p.fret) prev = p.fret; }
      return p;
    });
  });
}
