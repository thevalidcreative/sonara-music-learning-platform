import * as Tone from 'tone';
import { Bus, Cell } from '../core/bus';
import type { Drum, Ev, Exercise, Instrument } from '../core/exercise';
import { midiToFreq } from '../core/theory';
import { store } from '../store';

let ctx: AudioContext | null = null, master: GainNode, samplers: Partial<Record<'keyboard' | 'bass' | 'lead', Tone.Sampler>> = {}, kit: Partial<Record<Drum, AudioBuffer>> = {}, clickBuf: Record<string, AudioBuffer> = {};
/** Clock time until which the app itself is making sound; the microphone ignores itself before then. */
export let busyUntil = 0;
const live = new Set<AudioBufferSourceNode>();
export const now = () => ctx?.currentTime ?? 0;
export const context = () => ctx;
/** Must run inside a click or key press the first time. */
export async function wake(): Promise<AudioContext> {
  if (!ctx) {
    ctx = new AudioContext({ latencyHint: 'interactive' }); Tone.setContext(new Tone.Context({ context: ctx } as any));
    master = ctx.createGain(); master.gain.value = store.v.volume; const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -8; lim.ratio.value = 6; master.connect(lim).connect(ctx.destination);
    store.sub(() => { master.gain.value = store.v.volume; });
  }
  if (ctx.state !== 'running') await ctx.resume().catch(() => {}); return ctx;
}
/** Struck- or plucked-string tone: stretched partials, each with its own decay. */
function renderString(c: AudioContext, midi: number, kind: 'keyboard' | 'bass' | 'lead') {
  const sr = 32000, f = midiToFreq(midi), dur = Math.max(1.4, Math.min(4.5, 5.2 - (midi - 30) * .045)), n = Math.floor(sr * dur), b = c.createBuffer(1, n, sr), x = b.getChannelData(0), k = kind === 'keyboard' ? { tilt: 1.25, B: .0004, pl: .12, d0: .9 } : kind === 'bass' ? { tilt: 1.35, B: .0001, pl: .22, d0: 1 } : { tilt: 1.05, B: .00008, pl: .16, d0: 1.1 };
  for (let h = 1; h <= 22; h++) { const g = f * h * Math.sqrt(1 + k.B * h * h); if (g > sr * .45) break; const a = Math.abs(Math.sin(Math.PI * h * k.pl)) / h ** k.tilt * 1.6, dec = k.d0 * (.7 + (midi - 30) * .022) + h * .42, w = 2 * Math.PI * g / sr, w2 = w * 1.0007;
    // Decaying sines by recurrence, y[n] = 2r·cos(w)·y[n-1] − r²·y[n-2]: exact, and far cheaper than calling sin and exp per sample.
    for (const [v, g2] of [[w, .7], [w2, .3]]) { const r = Math.exp(-dec / sr), c1 = 2 * r * Math.cos(v), c2 = r * r; let y1 = 0, y0 = a * g2 * r * Math.sin(v); const end = Math.min(n, Math.ceil(9 / dec * sr)); for (let i = 1; i < end; i++) { x[i] += y0; const y = c1 * y0 - c2 * y1; y1 = y0; y0 = y; } } }
  let p = 0; for (let i = 0; i < n; i++) { x[i] *= Math.min(1, i / (sr * .002)) * Math.min(1, (n - i) / (sr * .08)); if (kind === 'keyboard' && i < 900) x[i] += (Math.random() - .5) * .08 * (1 - i / 900); p = Math.max(p, Math.abs(x[i])); } for (let i = 0; i < n; i++) x[i] *= .7 / p; return b;
}
function sampler(kind: 'keyboard' | 'bass' | 'lead') {
  if (!samplers[kind]) {
    const [lo, hi, st] = kind === 'keyboard' ? [27, 99, 6] : kind === 'bass' ? [28, 64, 5] : [40, 88, 5], urls: Record<number, AudioBuffer> = {}; for (let m = lo; m <= hi; m += st) urls[m] = renderString(ctx!, m, kind);
    const s = new Tone.Sampler({ urls: urls as any, release: kind === 'keyboard' ? .25 : .12, attack: 0 }); s.connect(master as any); samplers[kind] = s;
  } return samplers[kind]!;
}
function renderDrum(c: AudioContext, d: Drum) {
  const sr = c.sampleRate, L: Record<Drum, number> = { kick: .45, snare: .35, hhc: .09, hho: .55, ride: 1.6, crash: 2.2, tom1: .5, tom2: .6, floor: .8 }, n = Math.floor(sr * L[d]), b = c.createBuffer(1, n, sr), x = b.getChannelData(0); let hp = 0, lp = 0, ph = 0;
  const metal = [2.03, 3.07, 4.21, 5.43, 6.79, 8.21].map(m => m * 540);
  for (let i = 0; i < n; i++) {
    const t = i / sr, w = Math.random() * 2 - 1; lp += .55 * (w - lp); hp = w - lp; let v = 0;
    if (d === 'kick') { ph += 2 * Math.PI * (48 + 130 * Math.exp(-t * 38)) / sr; v = Math.sin(ph) * Math.exp(-t * 9) + w * .25 * Math.exp(-t * 180); }
    else if (d === 'snare') v = (Math.sin(2 * Math.PI * 186 * t) * .5 + Math.sin(2 * Math.PI * 331 * t) * .25) * Math.exp(-t * 24) + (w * .45 + hp * .35) * Math.exp(-t * 17);
    else if (d.startsWith('hh') || d === 'ride' || d === 'crash') { const m = metal.reduce((s, f) => s + Math.sign(Math.sin(2 * Math.PI * f * t)), 0) / 6, k = d === 'hhc' ? 55 : d === 'hho' ? 7 : d === 'ride' ? 3.2 : 2.1; v = (hp * (d === 'ride' ? .25 : .65) + (m - lp * .2) * (d === 'ride' ? .22 : .16)) * Math.exp(-t * k) + (d === 'ride' ? .28 * Math.sin(2 * Math.PI * 3150 * t) * Math.exp(-t * 9) : 0) + (d === 'crash' ? hp * .4 * Math.exp(-t * 9) : 0); }
    else { const f = { tom1: 165, tom2: 125, floor: 84 }[d as 'tom1']; ph += 2 * Math.PI * (f + f * .5 * Math.exp(-t * 26)) / sr; v = Math.sin(ph) * Math.exp(-t * (d === 'floor' ? 5.5 : 8)) + w * .16 * Math.exp(-t * 70); }
    x[i] = v * .8 * Math.min(1, (n - i) / 400);
  } return b;
}
function buf(b: AudioBuffer, at: number, g: number) { const s = ctx!.createBufferSource(), a = ctx!.createGain(); s.buffer = b; a.gain.value = g; s.connect(a).connect(master); s.start(at); live.add(s); s.onended = () => live.delete(s); }
export function playDrum(d: Drum, at = 0, vel = .8, mark = true) { if (!ctx) return; kit[d] ??= renderDrum(ctx, d); const t = Math.max(at, ctx.currentTime); buf(kit[d]!, t, vel); if (mark) busyUntil = Math.max(busyUntil, t + .12); }
export function playNote(midi: number, dur = .6, at = 0, vel = .75, instr: Instrument = 'keyboard', mark = true) { if (!ctx) return; const k = instr === 'drums' ? 'keyboard' : instr, t = Math.max(at, ctx.currentTime + .001); sampler(k).triggerAttackRelease(midiToFreq(midi), Math.max(.08, dur), t, vel); if (mark) busyUntil = Math.max(busyUntil, t + dur + .15); }
export function noteOn(midi: number, vel = .8, instr: Instrument = 'keyboard') { if (ctx) sampler(instr === 'drums' ? 'keyboard' : instr).triggerAttack(midiToFreq(midi), undefined, vel); }
export function noteOff(midi: number, instr: Instrument = 'keyboard') { if (ctx) sampler(instr === 'drums' ? 'keyboard' : instr).triggerRelease(midiToFreq(midi)); }
export function preload(i: Instrument) { if (!ctx) return; if (i === 'drums') (['kick','snare','hhc','hho','ride','crash','tom1','tom2','floor'] as Drum[]).forEach(d => { kit[d] ??= renderDrum(ctx!, d); }); else sampler(i); }
export function click(at: number, accent: boolean, g = .5) {
  if (!ctx) return; const k = String(accent); if (!clickBuf[k]) { const n = Math.floor(ctx.sampleRate * .03), b = ctx.createBuffer(1, n, ctx.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.sin(2 * Math.PI * (accent ? 1760 : 1175) * i / ctx.sampleRate) * Math.exp(-i / ctx.sampleRate * 160); clickBuf[k] = b; }
  buf(clickBuf[k], Math.max(at, ctx.currentTime), g); }
export function silence() { for (const s of live) try { s.stop(); } catch { /* already ended */ } live.clear(); Object.values(samplers).forEach(s => s?.releaseAll()); busyUntil = now(); }
export const outLatency = () => ctx ? ((ctx as any).outputLatency || ctx.baseLatency || 0) : 0;

export const eventSound = (e: Ev, at: number, spb: number, instr: Instrument, vel = .7) => { if (e.drums) e.drums.forEach(d => playDrum(d, at, e.accent ? 1 : e.ghost ? .25 : vel)); else e.notes.forEach(m => playNote(m, e.d * spb * .92, at, vel, instr)); };

/** Look-ahead scheduler. `tick` receives each beat with its exact clock time; events are sounded if given. */
export class Transport {
  playing = new Cell(false); private timer = 0; private idx = 0; private beat = 0; start = 0; bpm = 80; onBeat = new Bus<{ beat: number; at: number }>(); private opt: Opt = {};
  async play(bpm: number, opt: Opt = {}) {
    this.stop(); await wake(); this.bpm = bpm; this.opt = opt; const lead = (opt.countIn ?? 0) * 60 / bpm; this.start = now() + .12 + lead; this.beat = -(opt.countIn ?? 0); this.idx = 0; this.playing.set(true); this.timer = window.setInterval(() => this.pump(), 25); this.pump(); return this.start;
  }
  setBpm(b: number) { if (this.playing.v) { const pos = this.pos(); this.start = now() - pos * 60 / b; } this.bpm = b; }
  pos() { return (now() - this.start) * this.bpm / 60; }
  stop() { clearInterval(this.timer); if (this.playing.v) { this.playing.set(false); if (this.opt.events) silence(); } }
  private pump() {
    const spb = 60 / this.bpm, hor = now() + .11, o = this.opt, sub = o.sub ?? 1;
    for (;;) { const at = this.start + this.beat * spb; if (at > hor) break; const whole = Math.abs(this.beat - Math.round(this.beat)) < 1e-6, b = Math.round(this.beat);
      if (o.len != null && this.beat >= o.len && !o.loop) break;
      const c = typeof o.click === 'function' ? o.click(b) : o.click; if (c) click(at, whole && ((b % (o.bar ?? 4)) + (o.bar ?? 4)) % (o.bar ?? 4) === 0, whole ? .5 : .2); if (whole) this.onBeat.emit({ beat: b, at }); this.beat = +(this.beat + 1 / sub).toFixed(5); }
    if (o.events) while (this.idx < o.events.length * (o.loop ? 1e6 : 1)) { const n = o.events.length; if (!n) break; const rep = Math.floor(this.idx / n), e = o.events[this.idx % n], at = this.start + (e.t + rep * (o.len ?? 0)) * spb; if (at > hor) break; if (at > now() - .05) eventSound(e, at, spb, o.instr ?? 'keyboard', o.vel); this.idx++; }
    if (o.len != null && !o.loop && now() > this.start + o.len * spb + .15) { this.stop(); o.done?.(); }
  }
}
interface Opt { countIn?: number; bar?: number; sub?: number; click?: boolean | ((beat: number) => boolean); events?: Ev[]; instr?: Instrument; len?: number; loop?: boolean; vel?: number; done?: () => void }
export const demo = new Transport();
export const playExercise = (e: Exercise, bpm = e.bpm, done?: () => void) => demo.play(bpm, { events: e.events, instr: e.instr, bar: e.bar, len: e.events.reduce((m, x) => Math.max(m, x.t + x.d), 0), click: e.instr === 'drums', countIn: 0, done });
