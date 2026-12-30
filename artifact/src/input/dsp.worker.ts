import { Analyser, type DspOut } from '../core/dsp';
let a: Analyser | null = null, cal: number[] | null = null;
self.onmessage = (e: MessageEvent) => {
  const m = e.data;
  if (m.type === 'cfg') { a ??= new Analyser(m.sr); if (a.mode !== m.mode) a.reset(); Object.assign(a, { mode: m.mode, lo: m.lo, hi: m.hi, sens: m.sens, floorDb: m.floorDb, profile: m.profile }); }
  else if (m.type === 'cal') { cal = []; setTimeout(() => { const s = (cal ?? []).sort((x, y) => x - y); cal = null; (self as any).postMessage([{ type: 'floor', db: s.length ? s[Math.floor(s.length * .8)] : -60 }]); }, m.ms); }
  else if (m.type === 'x' && a) { const out: DspOut[] = a.push(m.x, m.t); if (cal) for (const o of out) if (o.type === 'frame') cal.push(o.db); if (out.length) (self as any).postMessage(out); }
};
