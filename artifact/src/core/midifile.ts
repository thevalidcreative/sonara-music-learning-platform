import type { Drum, Ev } from './exercise';
export interface MidiTrack { name: string; channel: number; program: number; drums: boolean; notes: { t: number; d: number; midi: number; vel: number }[] }
export interface MidiSong { bpm: number; bar: number; tracks: MidiTrack[]; beats: number }
const GM: Record<number, Drum> = { 35:'kick',36:'kick',37:'snare',38:'snare',39:'snare',40:'snare',41:'floor',43:'floor',45:'tom2',47:'tom2',48:'tom1',50:'tom1',42:'hhc',44:'hhc',46:'hho',49:'crash',57:'crash',55:'crash',52:'crash',51:'ride',53:'ride',59:'ride' };
export const gmDrum = (n: number) => GM[n];
/** Standard MIDI File reader (formats 0 and 1). Times are returned in quarter-note beats. */
export function parseMidi(buf: ArrayBuffer): MidiSong {
  const v = new DataView(buf); let p = 0; const str = (n: number) => { let s = ''; for (let i = 0; i < n; i++) s += String.fromCharCode(v.getUint8(p++)); return s; };
  if (v.byteLength < 14 || str(4) !== 'MThd') throw new Error('This is not a MIDI file.');
  const hl = v.getUint32(p); p += 4; const s0 = p; p += 2; const nt = v.getUint16(p); p += 2; const div = v.getUint16(p); p = s0 + hl;
  if (div & 0x8000) throw new Error('SMPTE-timed MIDI files are not supported.');
  let bpm = 120, bar = 4, gotTempo = false; const tracks: MidiTrack[] = [];
  for (let k = 0; k < nt && p + 8 <= v.byteLength; k++) {
    const id = str(4), len = v.getUint32(p); p += 4; const end = Math.min(p + len, v.byteLength); if (id !== 'MTrk') { p = end; continue; }
    let t = 0, run = 0, name = ''; const prog = Array(16).fill(0), on = new Map<number, { t: number; vel: number }>(), by = new Map<number, MidiTrack>();
    const vlq = () => { let x = 0, b; do { b = v.getUint8(p++); x = (x << 7) | (b & 127); } while (b & 128); return x; };
    const close = (ch: number, n: number) => { const o = on.get(ch * 128 + n); if (!o) return; on.delete(ch * 128 + n); if (!by.has(ch)) by.set(ch, { name: '', channel: ch, program: prog[ch], drums: ch === 9, notes: [] }); by.get(ch)!.notes.push({ t: o.t / div, d: Math.max(.05, (t - o.t) / div), midi: n, vel: o.vel }); };
    while (p < end) {
      t += vlq(); let st = v.getUint8(p); if (st & 128) p++; else st = run;
      if (st === 0xff) { const ty = v.getUint8(p++), l = vlq(); if (ty === 0x51 && !gotTempo) { bpm = 6e7 / ((v.getUint8(p) << 16) | (v.getUint8(p + 1) << 8) | v.getUint8(p + 2)); gotTempo = true; } else if (ty === 0x58) bar = v.getUint8(p) * 4 / 2 ** v.getUint8(p + 1); else if (ty === 3) { const q = p; name = str(l); p = q; } p += l; continue; }
      if (st === 0xf0 || st === 0xf7) { p += vlq(); continue; }
      run = st; const ty = st >> 4, ch = st & 15, a = v.getUint8(p++), b = ty === 12 || ty === 13 ? 0 : v.getUint8(p++);
      if (ty === 9 && b) { close(ch, a); on.set(ch * 128 + a, { t, vel: b / 127 }); } else if (ty === 8 || ty === 9) close(ch, a); else if (ty === 12) prog[ch] = a;
    }
    p = end; for (const x of by.values()) { x.name = name || (x.drums ? 'Drums' : `Channel ${x.channel + 1}`); x.notes.sort((a, b) => a.t - b.t || a.midi - b.midi); tracks.push(x); }
  }
  if (!tracks.length) throw new Error('No notes were found in this MIDI file.');
  return { bpm: Math.round(bpm * 10) / 10, bar, tracks, beats: Math.max(...tracks.flatMap(t => t.notes.map(n => n.t + n.d))) };
}
/** Group simultaneous notes into events, snapping to a sixteenth-triplet grid. */
export function trackToEvents(tr: { drums: boolean; notes: { t: number; d: number; midi: number }[] }): Ev[] {
  const q = (x: number) => Math.round(x * 12) / 12, m = new Map<number, Ev>();
  for (const n of tr.notes) { const t = q(n.t), e = m.get(t) ?? { t, d: 0, notes: [], ...(tr.drums ? { drums: [] as Drum[] } : {}) }; if (tr.drums) { const d = GM[n.midi]; if (!d) continue; if (!e.drums!.includes(d)) e.drums!.push(d); } else if (!e.notes.includes(n.midi)) e.notes.push(n.midi); e.d = Math.max(e.d, q(n.d) || .25); m.set(t, e); }
  return [...m.values()].sort((a, b) => a.t - b.t);
}
