export type Notation = 'letters' | 'solfege';
export const SHARPS = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
export const FLATS = ['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
export const SOLFEGE = ['Do','Do#','Re','Re#','Mi','Fa','Fa#','Sol','Sol#','La','La#','Ti'];
const LETTER: Record<string, number> = { C:0, D:2, E:4, F:5, G:7, A:9, B:11 };

export const pc = (m: number) => ((m % 12) + 12) % 12;
export const octave = (m: number) => Math.floor(m / 12) - 1;
export const isBlack = (m: number) => [1,3,6,8,10].includes(pc(m));
export const midiToFreq = (m: number) => 440 * 2 ** ((m - 69) / 12);
export const freqToMidi = (f: number) => 69 + 12 * Math.log2(f / 440);
export const freqToNote = (f: number) => { const x = freqToMidi(f), midi = Math.round(x); return { midi, cents: Math.round((x - midi) * 100), freq: f }; };

/** "C#4", "Bb3", "F##2" → MIDI number, or null when it is not a note. */
export function noteToMidi(s: string): number | null {
  const m = /^([A-Ga-g])([#b]{0,2})(-?\d)$/.exec(s.trim());
  if (!m) return null;
  let v = LETTER[m[1].toUpperCase()];
  for (const c of m[2]) v += c === '#' ? 1 : -1;
  return v + (Number(m[3]) + 1) * 12;
}
export const pcName = (p: number, n: Notation = 'letters', flats = false) =>
  n === 'solfege' ? SOLFEGE[pc(p)] : (flats ? FLATS : SHARPS)[pc(p)];
export const noteName = (m: number, n: Notation = 'letters', flats = false) => pcName(m, n, flats) + octave(m);

export const INTERVALS = ['Unison','Minor 2nd','Major 2nd','Minor 3rd','Major 3rd','Perfect 4th','Tritone','Perfect 5th','Minor 6th','Major 6th','Minor 7th','Major 7th','Octave'];

export interface ChordType { sym: string; name: string; iv: number[] }
export const CHORDS: ChordType[] = [
  { sym:'', name:'major', iv:[0,4,7] }, { sym:'m', name:'minor', iv:[0,3,7] },
  { sym:'dim', name:'diminished', iv:[0,3,6] }, { sym:'aug', name:'augmented', iv:[0,4,8] },
  { sym:'sus2', name:'suspended 2nd', iv:[0,2,7] }, { sym:'sus4', name:'suspended 4th', iv:[0,5,7] },
  { sym:'7', name:'dominant 7th', iv:[0,4,7,10] }, { sym:'maj7', name:'major 7th', iv:[0,4,7,11] },
  { sym:'m7', name:'minor 7th', iv:[0,3,7,10] }, { sym:'m(maj7)', name:'minor-major 7th', iv:[0,3,7,11] },
  { sym:'m7b5', name:'half-diminished', iv:[0,3,6,10] }, { sym:'dim7', name:'diminished 7th', iv:[0,3,6,9] },
  { sym:'6', name:'major 6th', iv:[0,4,7,9] }, { sym:'m6', name:'minor 6th', iv:[0,3,7,9] },
  { sym:'add9', name:'added 9th', iv:[0,2,4,7] }, { sym:'9', name:'dominant 9th', iv:[0,2,4,7,10] },
  { sym:'maj9', name:'major 9th', iv:[0,2,4,7,11] }, { sym:'m9', name:'minor 9th', iv:[0,2,3,7,10] },
  { sym:'7#9', name:'dominant 7 sharp 9', iv:[0,3,4,7,10] }, { sym:'7b9', name:'dominant 7 flat 9', iv:[0,1,4,7,10] },
  { sym:'13', name:'dominant 13th', iv:[0,2,4,7,9,10] }, { sym:'5', name:'power chord', iv:[0,7] },
];
export interface ChordMatch { name: string; root: number; type: ChordType; bass: number; missing: number[]; exact: boolean }
export function identifyChord(midis: number[]): ChordMatch[] {
  if (!midis.length) return [];
  const bass = pc(Math.min(...midis)), set = [...new Set(midis.map(pc))];
  if (set.length < 2) return [];
  const out: (ChordMatch & { score: number })[] = [];
  for (let r = 0; r < 12; r++) for (const type of CHORDS) {
    const want = type.iv.map(i => pc(i + r));
    if (set.some(p => !want.includes(p))) continue;
    const missing = want.filter(p => !set.includes(p));
    // Only the fifth may be left out of a chord and still be named.
    if (missing.length > 1 || (missing.length === 1 && (type.iv.length < 4 || missing[0] !== pc(r + 7)))) continue;
    const name = SHARPS[r] + type.sym + (bass !== r ? '/' + SHARPS[bass] : '');
    out.push({ name, root: r, type, bass, missing, exact: !missing.length, score: missing.length * 3 + (bass !== r ? 1 : 0) + type.iv.length * .1 });
  }
  return out.sort((a, b) => a.score - b.score).map(({ score, ...x }) => x);
}

export const SCALES: Record<string, number[]> = {
  'Major': [0,2,4,5,7,9,11], 'Natural minor': [0,2,3,5,7,8,10], 'Harmonic minor': [0,2,3,5,7,8,11], 'Melodic minor': [0,2,3,5,7,9,11],
  'Major pentatonic': [0,2,4,7,9], 'Minor pentatonic': [0,3,5,7,10], 'Blues': [0,3,5,6,7,10],
  'Dorian': [0,2,3,5,7,9,10], 'Phrygian': [0,1,3,5,7,8,10], 'Lydian': [0,2,4,6,7,9,11], 'Mixolydian': [0,2,4,5,7,9,10], 'Locrian': [0,1,3,5,6,8,10],
  'Whole tone': [0,2,4,6,8,10], 'Diminished (whole-half)': [0,2,3,5,6,8,9,11],
};
export function findScales(midis: number[]) {
  const set = [...new Set(midis.map(pc))];
  if (set.length < 3) return [];
  const out: { root: number; name: string; extra: number; tonic: boolean }[] = [];
  const first = pc(midis[0]);
  for (const [name, iv] of Object.entries(SCALES)) for (let r = 0; r < 12; r++) {
    const s = iv.map(i => pc(i + r));
    if (set.every(p => s.includes(p))) out.push({ root: r, name, extra: s.length - set.length, tonic: r === first });
  }
  return out.sort((a, b) => a.extra - b.extra || Number(b.tonic) - Number(a.tonic)).slice(0, 14);
}

const KS_MAJ = [6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88];
const KS_MIN = [6.33,2.68,3.52,5.38,2.6,3.53,2.54,4.75,3.98,2.69,3.34,3.17];
const corr = (a: number[], b: number[]) => {
  const ma = a.reduce((x, y) => x + y, 0) / a.length, mb = b.reduce((x, y) => x + y, 0) / b.length;
  let n = 0, da = 0, db = 0;
  a.forEach((x, i) => { n += (x - ma) * (b[i] - mb); da += (x - ma) ** 2; db += (b[i] - mb) ** 2; });
  return da && db ? n / Math.sqrt(da * db) : 0;
};
/** Krumhansl–Schmuckler key finding. `r` is the correlation; `margin` is the lead over the runner-up. */
export function detectKey(chroma: number[]) {
  const all: { root: number; mode: 'major' | 'minor'; r: number }[] = [];
  for (let k = 0; k < 12; k++) {
    const rot = chroma.map((_, i) => chroma[(i + k) % 12]);
    all.push({ root: k, mode: 'major', r: corr(rot, KS_MAJ) }, { root: k, mode: 'minor', r: corr(rot, KS_MIN) });
  }
  all.sort((a, b) => b.r - a.r);
  return { best: all[0], second: all[1], margin: all[0].r - all[1].r };
}

const TRIAD_T: { root: number; min: boolean; v: number[] }[] = [];
for (let r = 0; r < 12; r++) for (const min of [false, true]) {
  const v = Array(12).fill(0); v[r] = 1; v[(r + (min ? 3 : 4)) % 12] = .9; v[(r + 7) % 12] = .9; TRIAD_T.push({ root: r, min, v });
}
export function chromaToTriad(c: number[]) {
  const s = TRIAD_T.map(t => ({ ...t, r: corr(c, t.v) })).sort((a, b) => b.r - a.r);
  return { name: SHARPS[s[0].root] + (s[0].min ? 'm' : ''), root: s[0].root, min: s[0].min, r: s[0].r, margin: s[0].r - s[1].r };
}
