import { Bus, Cell } from '../core/bus';
import { gmDrum } from '../core/midifile';
import * as A from './audio';
export type MidiS = 'idle' | 'on' | 'nodevice' | 'blocked' | 'unsupported';
export const midiState = new Cell<{ s: MidiS; names: string[]; msg?: string }>({ s: 'idle', names: [] });
export const midiEvents = new Bus<{ type: 'on' | 'off'; midi: number; vel: number; ch: number; t: number }>();
export const sustain = new Cell(false); export const held = new Cell<ReadonlySet<number>>(new Set());
export { gmDrum };
export async function startMidi() {
  const nav = navigator as any; if (!nav.requestMIDIAccess) { midiState.set({ s: 'unsupported', names: [], msg: 'This browser has no Web MIDI. Chrome and Edge do; Safari does not. Use the microphone, or play your keyboard through its speaker.' }); return; }
  await A.wake();
  try {
    const acc = await nav.requestMIDIAccess({ sysex: false }), bind = () => { const ins = [...acc.inputs.values()] as any[]; ins.forEach(i => { i.onmidimessage = onMsg; }); midiState.set(ins.length ? { s: 'on', names: ins.map(i => i.name ?? 'MIDI device') } : { s: 'nodevice', names: [], msg: 'MIDI is allowed, but no device is connected. Plug one in and it appears here.' }); };
    acc.onstatechange = bind; bind();
  } catch (e: any) { midiState.set({ s: 'blocked', names: [], msg: 'MIDI is blocked for artifacts by the page that hosts them, so SONARA cannot reach your device here. Play through your keyboard speaker and use the microphone; note and chord detection both work that way.' }); }
}
function onMsg(e: any) {
  const [st, a, b = 0] = e.data as Uint8Array, ty = st >> 4, ch = (st & 15) + 1, t = A.now() - Math.max(0, performance.now() - e.timeStamp) / 1000;
  if (ty === 9 && b) { held.set(new Set([...held.v, a])); midiEvents.emit({ type: 'on', midi: a, vel: b / 127, ch, t }); } else if (ty === 8 || ty === 9) { const h = new Set(held.v); h.delete(a); held.set(h); midiEvents.emit({ type: 'off', midi: a, vel: 0, ch, t }); } else if (ty === 11 && a === 64) sustain.set(b >= 64);
}
