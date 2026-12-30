/** Offline analysis of a decoded recording. Everything returned is an estimate and carries its own strength where one exists. */
import { FFT, polyphonic, chromaOf, drumFeature, classifyDrum } from './dsp';
import { chromaToTriad, detectKey } from './theory';
import type { Drum } from './exercise';
export interface AudioAnalysis {
  dur: number; tempo: number; tempoStrength: number; beats: number[]; key: { root: number; mode: 'major' | 'minor'; r: number; margin: number };
  chords: { t: number; d: number; name: string; r: number }[]; melody: SNote[]; bass: SNote[]; drums: { t: number; drum: Drum; conf: string }[];
}
export interface SNote { t: number; d: number; midi: number; sure: number }
export function mono(chs: Float32Array[], sr: number, target = 22050): { x: Float32Array; sr: number } {
  const k = Math.max(1, Math.round(sr / target)), n = Math.floor(chs[0].length / k), x = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (const c of chs) for (let j = 0; j < k; j++) s += c[i * k + j]; x[i] = s / (k * chs.length); }
  return { x, sr: sr / k };
}
const med = (a: number[]) => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
export function onsetEnvelope(x: Float32Array, hop = 256) {
  const f = new FFT(1024), m = new Float32Array(512), p = new Float32Array(512), n = Math.max(1, Math.floor((x.length - 1024) / hop)), e = new Float32Array(n);
  for (let i = 0; i < n; i++) { f.mag(x, i * hop, 1024, m); let s = 0; for (let b = 1; b < 512; b++) { const v = Math.log1p(m[b] * 500), d = v - p[b]; if (d > 0 && i) s += d; p[b] = v; } e[i] = s; }
  const o = new Float32Array(n), w = 40; let sum = 0; for (let i = 0; i < n; i++) { sum += e[i]; if (i >= w) sum -= e[i - w]; o[i] = Math.max(0, e[i] - sum / Math.min(i + 1, w)); } return o;
}
/** Autocorrelation tempo with a mild preference for 70–160 BPM, then a dynamic-programming beat track. */
export function tempoAndBeats(env: Float32Array, fps: number) {
  const lo = Math.floor(fps * 60 / 210), hi = Math.ceil(fps * 60 / 50); let best = 0, bl = lo; const ac = new Float32Array(hi + 2); let e0 = 0; for (const v of env) e0 += v * v;
  for (let l = lo; l <= hi; l++) { let s = 0; for (let i = l; i < env.length; i++) s += env[i] * env[i - l]; ac[l] = s / (e0 || 1); }
  for (let l = lo; l <= hi; l++) { const bpm = 60 * fps / l, w = Math.exp(-.5 * (Math.log2(bpm / 110) / .75) ** 2), s = (ac[l] + .5 * (ac[Math.min(hi, l * 2)] ?? 0)) * w; if (s > best) { best = s; bl = l; } }
  const a = ac[bl - 1], b = ac[bl], c = ac[bl + 1], den = a - 2 * b + c, per = bl > lo && bl < hi && den ? bl + .5 * (a - c) / den : bl;
  const n = env.length, D = new Float32Array(n), P = new Int32Array(n).fill(-1), sd = Math.sqrt(e0 / n) || 1;
  for (let i = 0; i < n; i++) { let m = 0, mi = -1; for (let j = Math.max(0, Math.round(i - per * 2)); j <= i - per / 2; j++) { const s = D[j] - 100 * Math.log((i - j) / per) ** 2; if (s > m) { m = s; mi = j; } } D[i] = env[i] / sd + m; P[i] = mi; }
  let i = 0, m = -1; for (let j = Math.max(0, n - Math.ceil(per * 1.5)); j < n; j++) if (D[j] > m) { m = D[j]; i = j; }
  const beats: number[] = []; while (i >= 0) { beats.unshift(i / fps); i = P[i]; }
  return { tempo: 60 * fps / per, strength: Math.min(1, ac[bl]), beats };
}
function line(fr: (number | null)[], str: number[], ft: number): SNote[] {
  const s = fr.map((_, i) => { const w = fr.slice(Math.max(0, i - 2), i + 3).filter(v => v != null) as number[]; return w.length >= 3 ? med(w) : null; }), out: SNote[] = [];
  for (let i = 0; i < s.length;) { if (s[i] == null) { i++; continue; } let j = i, q = 0; while (j < s.length && s[j] === s[i]) q += str[j++]; if ((j - i) * ft >= .1) out.push({ t: i * ft, d: (j - i) * ft, midi: s[i]!, sure: Math.min(1, q / (j - i)) }); i = j; } return out;
}
export function analyse(chs: Float32Array[], rate: number, progress: (p: number, what: string) => void = () => {}): AudioAnalysis {
  const { x, sr } = mono(chs, rate), dur = x.length / sr, hop = 256; progress(.05, 'Finding the beat');
  const env = onsetEnvelope(x, hop), fps = sr / hop, { tempo, strength, beats } = tempoAndBeats(env, fps); progress(.25, 'Reading harmony');
  const N = 4096, H = 1024, f = new FFT(N), m = new Float32Array(N / 2), nf = Math.max(1, Math.floor((x.length - N) / H)), ft = H / sr, chroma: number[][] = [], mel: (number | null)[] = [], ms: number[] = [], bas: (number | null)[] = [], bs: number[] = [];
  for (let i = 0; i < nf; i++) {
    f.mag(x, i * H, N, m); chroma.push(chromaOf(m, sr, N)); let pk = 0; for (const v of m) if (v > pk) pk = v; const fl = Math.max(.002, pk * .06);
    const p = pk > .004 ? polyphonic(m, sr, N, 55, 88, 3, fl) : [], top = p.filter(q => q.sal > .45).sort((a, b) => b.midi - a.midi)[0]; mel.push(top?.midi ?? null); ms.push(top ? top.sal * (top.conf === 'uncertain' ? .5 : 1) : 0);
    const b = pk > .004 ? polyphonic(m, sr, N, 28, 52, 1, fl)[0] : undefined; bas.push(b?.midi ?? null); bs.push(b ? .7 : 0);
    if (i % 40 === 0) progress(.25 + .55 * i / nf, 'Transcribing melody and bass');
  }
  const tot = Array(12).fill(0); chroma.forEach(c => c.forEach((v, i) => tot[i] += v)); const k = detectKey(tot), chords: AudioAnalysis['chords'] = [];
  const grid = beats.length > 3 ? beats : Array.from({ length: Math.floor(dur * 2) }, (_, i) => i / 2);
  for (let i = 0; i + 2 < grid.length + 2; i += 2) { const a = grid[i], b = grid[i + 2] ?? dur; if (a == null) break; const c = Array(12).fill(0); for (let j = Math.floor(a / ft); j < b / ft && j < nf; j++) chroma[j].forEach((v, q) => c[q] += v); if (!c.some(v => v > 0)) continue; const t = chromaToTriad(c), l = chords[chords.length - 1]; if (l && l.name === t.name) { l.d = b - l.t; l.r = Math.max(l.r, t.r); } else chords.push({ t: a, d: b - a, name: t.name, r: t.r }); }
  progress(.85, 'Marking drum hits'); const drums: AudioAnalysis['drums'] = [], thr = med(Array.from(env)) * 2 + Math.max(...env.slice(0, 1e5)) * .16, fd = new FFT(2048), md = new Float32Array(1024);
  for (let i = 2; i < env.length - 2; i++) if (env[i] > thr && env[i] >= env[i - 1] && env[i] > env[i + 1] && (!drums.length || i / fps - drums[drums.length - 1].t > .07)) { const at = i * hop + 512, r = classifyDrum(drumFeature(fd.mag(x, at, 900, md), sr, 2048)); r.drums.forEach(d => drums.push({ t: at / sr, drum: d, conf: r.conf })); }
  progress(1, 'Done');
  return { dur, tempo: Math.round(tempo * 10) / 10, tempoStrength: strength, beats, key: { ...k.best, margin: k.margin }, chords, melody: line(mel, ms, ft), bass: line(bas, bs, ft), drums };
}
/**
 * Harmonic–percussive source separation (median filtering of the spectrogram, soft masks).
 * A genuine separation of sustained from struck sound; it does not isolate individual instruments.
 */
export function hpss(x: Float32Array, progress: (p: number) => void = () => {}) {
  const N = 2048, H = 512, B = N / 2 + 1, nf = Math.floor((x.length - N) / H) + 1, f = new FFT(N), R = 8, win = new Float32Array(N); for (let i = 0; i < N; i++) win[i] = .5 - .5 * Math.cos(2 * Math.PI * i / N);
  const h = new Float32Array(x.length), p = new Float32Array(x.length), mags: Float32Array[] = [], buf: number[] = Array(R * 2 + 1).fill(0);
  const load = (i: number) => { for (let j = 0; j < N; j++) { f.re[j] = x[i * H + j] * win[j]; f.im[j] = 0; } f.run(); };
  for (let i = 0; i < nf; i++) { load(i); const m = new Float32Array(B); for (let b = 0; b < B; b++) m[b] = Math.hypot(f.re[b], f.im[b]); mags.push(m); }
  const mid = (a: number[]) => { a.sort((q, w) => q - w); return a[R]; };
  for (let i = 0; i < nf; i++) {
    load(i); const re = Float64Array.from(f.re), im = Float64Array.from(f.im), mask = new Float32Array(B);
    for (let b = 0; b < B; b++) { for (let k = -R; k <= R; k++) buf[k + R] = mags[Math.max(0, Math.min(nf - 1, i + k))][b]; const hh = mid(buf); for (let k = -R; k <= R; k++) buf[k + R] = mags[i][Math.max(0, Math.min(B - 1, b + k))]; const pp = mid(buf); mask[b] = hh * hh / (hh * hh + pp * pp + 1e-12); }
    for (const [out, inv] of [[h, false], [p, true]] as const) {
      for (let b = 0; b < N; b++) { const q = mask[b < B ? b : N - b], g = inv ? 1 - q : q; f.re[b] = re[b] * g; f.im[b] = -im[b] * g; } f.run(); // conjugate → forward FFT = inverse
      for (let j = 0; j < N; j++) out[i * H + j] += f.re[j] / N * win[j] / 1.5;
    }
    if (i % 60 === 0) progress(i / nf);
  }
  return { harmonic: h, percussive: p };
}
export function wav(x: Float32Array, sr: number): Blob {
  const b = new ArrayBuffer(44 + x.length * 2), v = new DataView(b), s = (o: number, t: string) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  s(0, 'RIFF'); v.setUint32(4, 36 + x.length * 2, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, x.length * 2, true);
  for (let i = 0; i < x.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i])) * 32767, true); return new Blob([b], { type: 'audio/wav' });
}
