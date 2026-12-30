import { Analyser } from '../src/core/dsp';
import { evaluate, type Played } from '../src/core/evaluate';
import { parseNotes, parseDrums, scaleRun } from '../src/core/exercise';
import { identifyChord, noteName, detectKey, midiToFreq, noteToMidi } from '../src/core/theory';
let ok = 0, bad = 0; const T = (n: string, c: boolean, x: any = '') => { c ? ok++ : bad++; console.log(c ? '  pass' : '  FAIL', n, x); };
const SR = 48000;
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647 - .5; })();
/** Plucked/struck string: inharmonic partials with their own decay and an attack transient. */
function tone(buf: Float32Array, at: number, midi: number, dur: number, amp = .25, bright = 1) {
  const f = midiToFreq(midi), s0 = Math.round(at * SR), n = Math.round(dur * SR);
  for (let h = 1; h < 14; h++) { const g = f * h * Math.sqrt(1 + .0003 * h * h); if (g > 16000) break; const a = amp / h ** (1.3 / bright), ph = rnd() * 6;
    for (let i = 0; i < n && s0 + i < buf.length; i++) { const t = i / SR; buf[s0 + i] += a * Math.sin(2 * Math.PI * g * t + ph) * Math.exp(-t * (1.2 + h * .6)) * Math.min(1, t / .004) * Math.min(1, (dur - t) / .03); } }
  for (let i = 0; i < 300; i++) if (s0 + i < buf.length) buf[s0 + i] += rnd() * amp * .3 * (1 - i / 300);
}
const noise = (b: Float32Array, a = .0008) => { for (let i = 0; i < b.length; i++) b[i] += rnd() * a; };
function run(b: Float32Array, set: (a: Analyser) => void) { const a = new Analyser(SR); a.floorDb = -68; set(a); const o: any[] = []; for (let i = 0; i < b.length; i += 1024) o.push(...a.push(b.slice(i, i + 1024), i / SR)); return o; }

for (const [label, lo, hi, seq] of [['bass', 28, 60, 'E1 G1 A1 B1 D2 E2 G2 C3'], ['lead', 40, 88, 'E2 A2 D3 G3 B3 E4 A4 E5'], ['keyboard melody', 36, 96, 'C4 D4 E4 F4 G4 A4 B4 C5']] as const) {
  const m = seq.split(' ').map(s => noteToMidi(s)!), b = new Float32Array(SR * (m.length * .5 + 1)); m.forEach((x, i) => tone(b, .3 + i * .5, x, .48)); noise(b);
  const got = run(b, a => { a.mode = 'mono'; a.lo = lo; a.hi = hi; }).filter(e => e.type === 'note');
  T(`mono ${label} pitches`, got.map(g => g.midi).join() === m.join(), got.map(g => noteName(g.midi)).join(' '));
  const errs = got.map((g, i) => Math.round((g.t - (.3 + i * .5)) * 1000)); T(`mono ${label} onset error <25ms`, errs.every(e => Math.abs(e) < 25), errs.join(' '));
}
{ const chords = ['C4 E4 G4', 'A3 C4 E4', 'F3 A3 C4', 'G3 B3 D4 F4', 'C3 G3 E4', 'D4 F#4 A4', 'C4 E4 G4 B4']; const b = new Float32Array(SR * (chords.length * 1 + 1));
  chords.forEach((c, i) => c.split(' ').forEach(n => tone(b, .3 + i, noteToMidi(n)!, .9, .12 + Math.abs(rnd()) * .1))); noise(b);
  const ev = run(b, a => { a.mode = 'poly'; }).filter(e => e.type === 'note'); let tp = 0, fp = 0, fn = 0;
  chords.forEach((c, i) => { const w = c.split(' ').map(n => noteToMidi(n)!), g = ev.filter(e => Math.abs(e.t - .3 - i) < .15 && e.conf !== 'uncertain').map(e => e.midi);
    tp += w.filter(x => g.includes(x)).length; fn += w.filter(x => !g.includes(x)).length; fp += g.filter(x => !w.includes(x)).length; console.log('     ', c, '→', ev.filter(e => Math.abs(e.t - .3 - i) < .15).map(e => noteName(e.midi) + ':' + e.conf[0]).join(' ')); });
  T('poly chords precision/recall > .85', tp / (tp + fp) > .85 && tp / (tp + fn) > .85, { tp, fp, fn }); }
{ const m = 'C4 D4 E4 F4 G4 A4 B4 C5'.split(' ').map(s => noteToMidi(s)!), b = new Float32Array(SR * 5); m.forEach((x, i) => tone(b, .3 + i * .5, x, .7)); noise(b);
  const g = run(b, a => { a.mode = 'poly'; }).filter(e => e.type === 'note' && e.conf === 'confirmed'); T('poly mode on single legato notes', m.every((x, i) => g.some(e => e.midi === x && Math.abs(e.t - .3 - i * .5) < .05)), g.map(e => noteName(e.midi)).join(' ')); T('  few false confirmed', g.length <= m.length + 1, g.length); }
{ const b = new Float32Array(SR * 5); const hits: [number, string][] = [];
  for (let i = 0; i < 16; i++) { const t = .3 + i * .25, k = i % 4 === 0 ? 'kick' : i % 4 === 2 ? 'snare' : 'hhc'; hits.push([t, k]); const s = Math.round(t * SR); let lp = 0;
    for (let j = 0; j < SR * .2; j++) { const x = j / SR, n = rnd() * 2; const hpn = n - lp; lp += .5 * (n - lp); let v = 0; if (k === 'kick') v = .8 * Math.sin(2 * Math.PI * (50 * x + 4 * (1 - Math.exp(-x * 30)))) * Math.exp(-x * 14); if (k === 'snare') v = .4 * Math.sin(2 * Math.PI * 200 * x) * Math.exp(-x * 22) + .35 * n * Math.exp(-x * 20); if (k === 'hhc') v = .3 * hpn * Math.exp(-x * 45); if (s + j < b.length) b[s + j] += v; } } noise(b);
  const g = run(b, a => { a.mode = 'drum'; }).filter(e => e.type === 'drum'); T('drum onsets found', g.length === 16, g.length); T('drum voices', hits.every(([t, k]) => g.some(e => Math.abs(e.t - t) < .02 && e.drums.includes(k))), g.map(e => e.drums.join('+')).join(' ')); }
{ const b = new Float32Array(SR * 3); noise(b, .002); T('silence yields no notes', run(b, a => { a.mode = 'mono'; a.floorDb = -65; }).filter(e => e.type === 'note').length + run(b, a => { a.mode = 'poly'; a.floorDb = -65; }).filter(e => e.type === 'note').length === 0); }

const ex = { id: 'x', title: '', instr: 'keyboard' as const, bpm: 60, bar: 4, events: parseNotes('C4 D4 E4 F4') };
const P = (t: number, midi: number, c = 'confirmed'): Played => ({ t, midi, conf: c as any, src: 'midi' });
let r = evaluate(ex, [P(10, 60), P(11, 62), P(12, 64), P(13, 65)], 10); T('perfect = 100', r.scores.overall === 100, r.scores);
r = evaluate(ex, [], 10); T('nothing played = 0, timing null', r.scores.overall === 0 && r.scores.timing === null);
r = evaluate(ex, [P(10, 60), P(11, 62), P(12, 65), P(13, 65)], 10); T('wrong note named', r.mistakes[0].want === 'E4' && r.mistakes[0].got === 'F4', r.scores);
r = evaluate(ex, [P(10.12, 60), P(11.12, 62), P(12.12, 64), P(13.12, 65)], 10); T('late playing: timing falls, rhythm stays', r.scores.timing! < 60 && r.scores.rhythm === 100 && r.late === 4, r.scores);
r = evaluate(ex, [P(10, 60), P(12, 64), P(13, 65), P(13.4, 71)], 10); T('miss + extra', r.results.filter(x => x.outcome === 'missed').length === 1 && r.extras.length === 1);
const dx = { id: 'd', title: '', instr: 'drums' as const, bpm: 120, bar: 4, events: parseDrums({ hhc: 'x-x-x-x-x-x-x-x-', snare: '----x-------x---', kick: 'x-------x-------' }) };
r = evaluate(dx, dx.events.flatMap(e => e.drums!.map(d => ({ t: 5 + e.t * .5, drum: d, conf: 'confirmed' as const, src: 'screen' as const }))), 5); T('groove = 100', r.scores.overall === 100, r.expected);
r = evaluate({ ...dx, events: parseDrums({ snare: 'xxxx' }, 4, 'RLRL') }, [0, 1, 2, 3].map(i => ({ t: 5 + i * .125, drum: 'snare' as const, conf: 'confirmed' as const, src: 'camera' as const, hand: 'R' as const })), 5); T('sticking errors counted', r.stickErrors === 2);
T('chords', identifyChord([60, 64, 67])[0].name === 'C' && identifyChord([64, 67, 72])[0].name === 'C/E' && identifyChord([57, 60, 64, 67])[0].name === 'Am7', identifyChord([57, 60, 64, 67]).map(c => c.name));
{ const c = Array(12).fill(0); scaleRun('G4', 'Major', 1).forEach((e, i) => c[e.notes[0] % 12] += [0, 7, 14].includes(i) ? 3 : 1); T('key of G', detectKey(c).best.root === 7); }
console.log(`${ok} passed, ${bad} failed`); if (bad) process.exitCode = 1;
