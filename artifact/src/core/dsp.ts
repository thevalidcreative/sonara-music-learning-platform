/** Signal processing. Pure functions and one streaming class; no DOM, so it runs in a worker and in Node tests. */
import type { Drum } from './exercise';
import type { Confidence } from './evaluate';

export class FFT {
  private cos: Float64Array; private sin: Float64Array; private rev: Uint32Array;
  re: Float64Array; im: Float64Array;
  constructor(public n: number) {
    const bits = Math.log2(n);
    this.cos = new Float64Array(n / 2); this.sin = new Float64Array(n / 2); this.rev = new Uint32Array(n);
    this.re = new Float64Array(n); this.im = new Float64Array(n);
    for (let i = 0; i < n / 2; i++) { this.cos[i] = Math.cos(2 * Math.PI * i / n); this.sin[i] = Math.sin(2 * Math.PI * i / n); }
    for (let i = 0; i < n; i++) { let r = 0; for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b); this.rev[i] = r >>> 0; }
  }
  /** In place on re/im. */
  run() {
    const { n, re, im, rev, cos, sin } = this;
    for (let i = 0; i < n; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let s = 2; s <= n; s <<= 1) {
      const h = s >> 1, step = n / s;
      for (let i = 0; i < n; i += s) for (let j = 0, k = 0; j < h; j++, k += step) {
        const a = i + j, b = a + h, tr = re[b] * cos[k] + im[b] * sin[k], ti = im[b] * cos[k] - re[b] * sin[k];
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
      }
    }
  }
  /** Hann-windowed magnitude spectrum of x (zero-padded), scaled so a unit sine reads about 1. */
  mag(x: Float32Array, off: number, len: number, out: Float32Array) {
    const { re, im, n } = this; re.fill(0); im.fill(0);
    for (let i = 0; i < len; i++) re[i] = (x[off + i] || 0) * (.5 - .5 * Math.cos(2 * Math.PI * i / len));
    this.run();
    const k = 4 / len; for (let i = 0; i < n / 2; i++) out[i] = Math.hypot(re[i], im[i]) * k;
    return out;
  }
}

/** YIN fundamental-frequency estimate. Returns clarity 0..1, or null for no pitch. */
export function yin(x: Float32Array, sr: number, fmin: number, fmax: number, thresh = .15): { freq: number; clarity: number } | null {
  const maxTau = Math.min(Math.floor(sr / fmin) + 2, x.length >> 1), minTau = Math.max(2, Math.floor(sr / fmax)), W = x.length - maxTau;
  const d = new Float32Array(maxTau + 1); let run = 0; d[0] = 1;
  for (let tau = 1; tau <= maxTau; tau++) {
    let s = 0; for (let i = 0; i < W; i++) { const v = x[i] - x[i + tau]; s += v * v; }
    run += s; d[tau] = run ? s * tau / run : 1;
  }
  let tau = -1;
  for (let i = minTau; i < maxTau; i++) if (d[i] < thresh) { while (i + 1 < maxTau && d[i + 1] < d[i]) i++; tau = i; break; }
  if (tau < 0) { let b = 1; for (let i = minTau; i < maxTau; i++) if (d[i] < b) { b = d[i]; tau = i; } if (b > .35) return null; }
  // Sympathetic strings and body resonance can tip the choice to a period three times too long.
  for (const k of [3]) { const q = Math.round(tau / k); if (q <= minTau + 1) continue; let j = q; for (let i = Math.max(minTau, q - 3 - Math.round(q * .015)); i <= q + 3 + q * .015; i++) if (d[i] < d[j]) j = i; if (d[j] < .28 && d[j] <= d[j - 1] && d[j] <= d[j + 1]) { tau = j; break; } }
  const a = d[tau - 1], b = d[tau], c = d[Math.min(maxTau, tau + 1)], den = a - 2 * b + c;
  return { freq: sr / (tau + (den ? .5 * (a - c) / den : 0)), clarity: Math.max(0, 1 - b) };
}
export const decimate = (x: Float32Array, k: number) => {
  if (k === 1) return x; const o = new Float32Array(Math.floor(x.length / k));
  for (let i = 0; i < o.length; i++) { let s = 0; for (let j = 0; j < k; j++) s += x[i * k + j]; o[i] = s / k; } return o;
};

export interface PolyNote { midi: number; sal: number; conf: Confidence }
/**
 * Polyphonic estimate: harmonic-sum salience with iterative cancellation.
 * Takes the strongest pitch, removes its harmonics from the spectrum, repeats.
 */
export function polyphonic(mag: Float32Array, sr: number, n: number, lo = 36, hi = 96, max = 6, floor = .0008): PolyNote[] {
  const S = Float32Array.from(mag), bin = sr / n, found: { midi: number; sal: number }[] = [], H = 9;
  const peak = (f: number, rel = .022) => {
    const c = f / bin, w = Math.max(1.2, c * rel); let m = 0, at = Math.round(c);
    for (let i = Math.max(1, Math.floor(c - w)); i <= Math.ceil(c + w) && i < S.length; i++) if (S[i] > m) { m = S[i]; at = i; }
    return { m, at };
  };
  const orig = (f: number) => { const c = f / bin; let m = 0; for (let i = Math.max(1, Math.floor(c * .985)); i <= Math.ceil(c * 1.018) && i + 1 < mag.length; i++) if (mag[i] > m && mag[i] >= mag[i - 1] && mag[i] >= mag[i + 1]) m = mag[i]; return m; };
  let first = 0;
  for (let it = 0; it < max; it++) {
    let best = -1, bs = 0, b1 = 0;
    for (let m = lo; m <= hi; m++) {
      const f = 440 * 2 ** ((m - 69) / 12), p1 = peak(f); if (p1.m < floor) continue;
      // The peak must belong to this semitone, not to a neighbour's skirt.
      const pf = refine(S, p1.at) * bin; if (Math.abs(12 * Math.log2(pf / f)) > .5) continue;
      if (!(S[p1.at] >= S[p1.at - 1] && S[p1.at] >= (S[p1.at + 1] ?? 0))) continue;
      // Mains hum and room rumble are lone low tones; a real low string always brings overtones.
      if (f < 230 && Math.max(orig(f * 2), orig(f * 3), orig(f * 5)) < p1.m * .3) continue;
      let s = Math.sqrt(p1.m), odd = 0;
      for (let h = 2; h <= H; h++) { if (f * h > sr * .45) break; const p = peak(f * h * Math.sqrt(1 + .0003 * h * h)).m; if (p > floor * .5) { s += Math.sqrt(Math.min(p, p1.m * 4)) / (h * .9 + .4); if (h % 2) odd++; } }
      if (s > bs) { bs = s; best = m; b1 = p1.m; }
    }
    if (best < 0) break; if (!it) first = bs; if (bs < first * .28) break;
    found.push({ midi: best, sal: bs / first });
    const f = 440 * 2 ** ((best - 69) / 12); let env = b1;
    for (let h = 1; h <= 14; h++) {
      const g = f * h * Math.sqrt(1 + .0003 * h * h); if (g > sr * .45) break;
      const p = peak(g); if (h > 1) env = Math.min(env * 1.05, Math.max(p.m, env * .35));
      const take = h === 1 ? p.m : Math.min(p.m, env * .85);
      const keep = p.m ? Math.max(0, 1 - take / p.m) : 0;
      for (let i = Math.max(0, p.at - 4); i <= p.at + 4 && i < S.length; i++) S[i] *= h === 1 ? .03 : keep;
    }
  }
  return found.map(x => {
    // A quiet note an octave, twelfth or double octave above a louder one may be only its overtone.
    const ghost = found.some(y => y !== x && y.sal > x.sal && [12, 19, 24, 28, 31].includes(x.midi - y.midi));
    const conf: Confidence = ghost ? (x.sal > .6 ? 'estimated' : 'uncertain') : x.sal > .5 ? 'confirmed' : x.sal > .36 ? 'estimated' : 'uncertain';
    return { ...x, conf };
  });
}
function refine(S: Float32Array, i: number) { const a = S[i - 1] || 0, b = S[i], c = S[i + 1] || 0, d = a - 2 * b + c; return d ? i + .5 * (a - c) / d : i; }

export function chromaOf(mag: Float32Array, sr: number, n: number, lo = 60, hi = 2000): number[] {
  const c = Array(12).fill(0), bin = sr / n;
  for (let i = Math.ceil(lo / bin); i < Math.min(mag.length - 1, hi / bin); i++) {
    if (mag[i] < mag[i - 1] || mag[i] < mag[i + 1]) continue;
    const m = 69 + 12 * Math.log2(refine(mag, i) * bin / 440); c[((Math.round(m) % 12) + 12) % 12] += Math.sqrt(mag[i]);
  }
  const mx = Math.max(...c, 1e-9); return c.map(x => x / mx);
}

/** Eight log-band shares describing the attack of a drum hit. */
export const DRUM_BANDS = [30, 90, 160, 300, 700, 2000, 5000, 9000, 16000];
export function drumFeature(mag: Float32Array, sr: number, n: number): number[] {
  const bin = sr / n, e = Array(8).fill(1e-9);
  for (let b = 0; b < 8; b++) for (let i = Math.ceil(DRUM_BANDS[b] / bin); i < DRUM_BANDS[b + 1] / bin && i < mag.length; i++) e[b] += mag[i] * mag[i];
  const s = e.reduce((x, y) => x + y, 0); return e.map(x => Math.sqrt(x / s));
}
export type DrumProfile = Partial<Record<Drum, number[]>>;
export function classifyDrum(f: number[], prof?: DrumProfile): { drums: Drum[]; conf: Confidence } {
  const ents = prof ? (Object.entries(prof) as [Drum, number[]][]).filter(e => e[1]?.length === 8) : [];
  if (ents.length >= 2) {
    const d = ents.map(([k, v]) => ({ k, d: Math.sqrt(v.reduce((s, x, i) => s + (x - f[i]) ** 2, 0)) })).sort((a, b) => a.d - b.d);
    return { drums: [d[0].k], conf: d[0].d < .3 && d[1].d - d[0].d > .08 ? 'estimated' : 'uncertain' };
  }
  const low = Math.hypot(f[0], f[1]), mid = Math.hypot(f[2], f[3]), high = Math.hypot(f[5], f[6], f[7]);
  if (low > .8) return { drums: high > .3 ? ['kick', 'hhc'] : ['kick'], conf: 'estimated' };
  if (high > .88 && low < .25) return { drums: ['hhc'], conf: 'estimated' };
  if (mid > .75 && high < .3) return { drums: ['tom1'], conf: 'uncertain' };
  return { drums: ['snare'], conf: high > .3 && mid > .25 ? 'estimated' : 'uncertain' };
}

export type Mode = 'mono' | 'poly' | 'drum';
export type DspOut =
  | { type: 'frame'; t: number; db: number; floor: number; clip: boolean; pitch: { midi: number; cents: number; freq: number; clarity: number } | null; notes: PolyNote[]; chroma: number[] | null }
  | { type: 'onset'; t: number; strength: number }
  | { type: 'note'; t: number; midi: number; cents: number; conf: Confidence }
  | { type: 'off'; t: number; midi: number; dur: number }
  | { type: 'drum'; t: number; drums: Drum[]; conf: Confidence; feature: number[]; db: number };

/** Streaming analyser: feed blocks of samples with their clock time, get events out. */
export class Analyser {
  private ring: Float32Array; private filled = 0; private hop = 512; private carry = new Float32Array(0); private carryT = 0;
  private fo = new FFT(1024); private fp = new FFT(8192); private fd = new FFT(2048);
  private mo = new Float32Array(512); private prev = new Float32Array(512); private mp = new Float32Array(4096); private before = new Float32Array(4096); private md = new Float32Array(1024);
  private flux: number[] = []; private dbs: number[] = []; private lastFlux = 0; private lastOnset = -1; private pend: { t: number; due: number; stage: number }[] = [];
  private cur: { midi: number; t: number } | null = null; private cand = { midi: -1, n: 0, t: 0 }; private quiet = 0; private attack = -1; private attackPitch: number[] = [];
  private active = new Map<number, number>(); private frameN = 0; private lastPoly: PolyNote[] = []; private lastChroma: number[] | null = null;
  mode: Mode = 'mono'; lo = 36; hi = 96; sens = .5; floorDb = -60; profile?: DrumProfile; private seen = 0;
  constructor(public sr: number) { this.ring = new Float32Array(16384); }
  reset() { this.cur = null; this.active.clear(); this.pend = []; this.lastPoly = []; }

  push(x: Float32Array, t: number): DspOut[] {
    const out: DspOut[] = [], buf = new Float32Array(this.carry.length + x.length);
    if (!this.carry.length) this.carryT = t;
    buf.set(this.carry); buf.set(x, this.carry.length); let o = 0;
    // Clock of the first sample in buf, derived from the newest block so drift cannot build up.
    const t0 = t - this.carry.length / this.sr;
    for (; o + this.hop <= buf.length; o += this.hop) this.step(buf.subarray(o, o + this.hop), t0 + (o + this.hop) / this.sr, out);
    this.carry = buf.slice(o); return out;
  }
  private tail(n: number) { return this.ring.subarray(this.ring.length - n); }
  private step(h: Float32Array, tEnd: number, out: DspOut[]) {
    this.ring.copyWithin(0, h.length); this.ring.set(h, this.ring.length - h.length); this.seen += h.length;
    let s = 0, pk = 0; for (const v of h) { s += v * v; const a = Math.abs(v); if (a > pk) pk = a; }
    const db = 10 * Math.log10(s / h.length + 1e-10), gate = this.floorDb + 14 - this.sens * 10, loud = db > gate;

    // Onset: half-wave-rectified log-spectral flux against a local median.
    this.fo.mag(this.tail(1024), 0, 1024, this.mo); let fl = 0;
    for (let i = 1; i < 512; i++) { const v = Math.log1p(this.mo[i] * 800), d = v - this.prev[i]; if (d > 0) fl += d; this.prev[i] = v; }
    this.flux.push(fl); if (this.flux.length > 24) this.flux.shift();
    const med = [...this.flux].sort((a, b) => a - b)[this.flux.length >> 1], thr = med * (2.1 - this.sens * .8) + (16 - this.sens * 12);
    const gap = this.mode === 'drum' ? .05 : .07;
    // A noisy decay (snare wires, cymbals) flutters in the spectrum but does not get louder; a new hit does.
    const rise = db - (this.dbs.length ? this.dbs.reduce((a, b) => a + b, 0) / this.dbs.length : -100); this.dbs.push(db); if (this.dbs.length > 4) this.dbs.shift();
    if (loud && fl > thr && (this.mode !== 'drum' || rise > 3.5) && fl > this.lastFlux * .9 && tEnd - this.lastOnset > gap) {
      const t = tEnd - this.attackAge(); this.lastOnset = tEnd;
      out.push({ type: 'onset', t, strength: fl / (thr || 1) });
      if (this.mode === 'drum') this.pend.push({ t, due: tEnd + .028, stage: 0 });
      else if (this.mode === 'poly') { this.before.set(this.fp.mag(this.tail(12288), 0, 8192, this.mp)); this.pend.push({ t, due: tEnd + .125, stage: 0 }); }
      else { this.attack = t; this.attackPitch = []; }
    }
    this.lastFlux = fl;
    for (const p of this.pend.filter(p => tEnd >= p.due)) this.resolve(p, tEnd, db, out);
    this.pend = this.pend.filter(p => tEnd < p.due);

    let pitch: Extract<DspOut, { type: 'frame' }>['pitch'] = null;
    if (this.mode === 'mono') pitch = this.mono(tEnd, loud, out);
    else if (this.mode === 'poly' && ++this.frameN % 4 === 0) this.sustain(tEnd, loud, out);
    if (this.mode !== 'poly' ? this.frameN++ % 3 === 0 : this.frameN % 4 === 0)
      out.push({ type: 'frame', t: tEnd, db, floor: this.floorDb, clip: pk > .985, pitch, notes: this.lastPoly, chroma: this.lastChroma });
  }
  /** How long ago, within the last ~23 ms, the energy actually jumped. */
  private attackAge() {
    const x = this.tail(1536), k = 64, e: number[] = []; for (let i = 0; i < x.length; i += k) { let s = 0; for (let j = 0; j < k; j++) s += x[i + j] ** 2; e.push(s); }
    let b = e.length - 1, bv = 0; for (let i = 4; i < e.length; i++) { const pre = (e[i - 1] + e[i - 2] + e[i - 3] + e[i - 4]) / 4, d = e[i] - pre * 1.5; if (d > bv) { bv = d; b = i; } }
    // Walk back to the foot of the rise.
    while (b > 1 && e[b - 1] > bv * .15 && e[b - 1] < e[b]) b--;
    return (e.length - b) * k / this.sr;
  }
  private mono(tEnd: number, loud: boolean, out: DspOut[]) {
    const low = this.lo < 45, k = low ? 4 : 2, len = low ? 4096 : 2048;
    const p = loud ? yin(decimate(this.tail(len), k), this.sr / k, 440 * 2 ** ((this.lo - 70) / 12), 440 * 2 ** ((this.hi - 68) / 12)) : null;
    if (!p || p.clarity < .7) {
      if (++this.quiet > 6 && this.cur) { out.push({ type: 'off', t: tEnd, midi: this.cur.midi, dur: tEnd - this.cur.t }); this.cur = null; }
      this.cand.n = 0; if (this.attack > 0 && tEnd - this.attack > .25) this.attack = -1; return null;
    }
    this.quiet = 0;
    const x = 69 + 12 * Math.log2(p.freq / 440), midi = Math.round(x), cents = Math.round((x - midi) * 100), age = tEnd - this.attack;
    if (this.attack > 0) {
      // Wait until the analysis window holds mostly the new note.
      if (age > len / this.sr * .75) this.attackPitch.push(x);
      if (this.attackPitch.length >= 3) {
        const s = [...this.attackPitch].sort((a, b) => a - b), m = s[1], r = Math.round(m), agree = s[2] - s[0] < .6;
        if (agree || this.attackPitch.length > 6) {
          if (this.cur) out.push({ type: 'off', t: this.attack, midi: this.cur.midi, dur: this.attack - this.cur.t });
          this.cur = { midi: r, t: this.attack };
          out.push({ type: 'note', t: this.attack, midi: r, cents: Math.round((m - r) * 100), conf: agree && p.clarity > .88 ? 'confirmed' : agree ? 'estimated' : 'uncertain' });
          this.attack = -1; this.cand.n = 0;
        } else this.attackPitch.shift();
      }
    } else if (!this.cur || Math.abs(x - this.cur.midi) > .7) {
      // Pitch moved without a new attack: hammer-on, slide, legato.
      if (this.cand.midi === midi && Math.abs(cents) < 40) this.cand.n++; else this.cand = { midi, n: 1, t: tEnd };
      if (this.cand.n >= 5) {
        if (this.cur) out.push({ type: 'off', t: this.cand.t, midi: this.cur.midi, dur: this.cand.t - this.cur.t });
        const late = len / this.sr * .5; this.cur = { midi, t: this.cand.t - late }; this.cand.n = 0;
        out.push({ type: 'note', t: this.cur.t, midi, cents, conf: 'estimated' });
      }
    } else this.cand.n = 0;
    return { midi, cents, freq: p.freq, clarity: p.clarity };
  }
  private sustain(tEnd: number, loud: boolean, out: DspOut[]) {
    if (!loud) { this.lastPoly = []; this.lastChroma = null; }
    else { this.fp.mag(this.tail(8192), 0, 8192, this.mp); this.lastPoly = polyphonic(this.mp, this.sr, 8192, this.lo, this.hi); this.lastChroma = chromaOf(this.mp, this.sr, 8192); }
    for (const [m, t] of this.active) if (tEnd - t > .3 && !this.lastPoly.some(n => n.midi === m)) { this.active.delete(m); out.push({ type: 'off', t: tEnd, midi: m, dur: tEnd - t }); }
  }
  private resolve(p: { t: number }, tEnd: number, db: number, out: DspOut[]) {
    if (this.mode === 'drum') {
      const n = Math.min(2048, Math.round((tEnd - p.t) * this.sr) + 128);
      const f = drumFeature(this.fd.mag(this.tail(n), 0, n, this.md), this.sr, 2048);
      out.push({ type: 'drum', t: p.t, ...classifyDrum(f, this.profile), feature: f, db }); return;
    }
    // Compare with the sound just before the attack so ringing notes are not reported as new.
    const len = Math.min(8192, Math.round((tEnd - p.t) * this.sr));
    const now = this.fp.mag(this.tail(len), 0, len, new Float32Array(4096)), diff = new Float32Array(4096);
    for (let i = 0; i < 4096; i++) diff[i] = Math.max(0, now[i] - this.before[i] * .8);
    for (const n of polyphonic(diff, this.sr, 8192, this.lo, this.hi)) {
      this.active.set(n.midi, p.t);
      out.push({ type: 'note', t: p.t, midi: n.midi, cents: 0, conf: n.conf });
    }
  }
}
