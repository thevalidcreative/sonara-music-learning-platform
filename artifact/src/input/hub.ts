/** Joins microphone, camera, MIDI and on-screen playing into one stream of performance events with honest confidence. */
import { Bus } from '../core/bus';
import type { Drum, Instrument } from '../core/exercise';
import type { Played } from '../core/evaluate';
import { pc } from '../core/theory';
import * as A from './audio';
import { micEvents, latency, micState } from './mic';
import { fingers, presses, strikes, camState, keyMap } from './camera';
import type { Strike } from '../core/vision';
import { gmDrum, midiEvents } from './midi';
import { store } from '../store';

export const played = new Bus<Played & { finger?: number }>();
export const released = new Bus<{ midi: number }>();
let instr: Instrument = 'keyboard', recent: Strike[] = [];
export const setInstrument = (i: Instrument) => { instr = i; };
/** Is the app itself sounding at this moment, on speakers the microphone can hear? */
const own = (t: number) => !store.v.headphones && t < A.busyUntil;
export const screenNote = (midi: number, vel = .8) => played.emit({ t: A.now() - A.outLatency(), midi, conf: 'confirmed', src: 'screen', vel });
export const screenDrum = (drum: Drum, vel = .8) => played.emit({ t: A.now() - A.outLatency(), drum, conf: 'confirmed', src: 'screen', vel });
midiEvents.on(e => { if (e.type === 'off') { released.emit({ midi: e.midi }); return; } const t = e.t - A.outLatency(); if (instr === 'drums') { const d = gmDrum(e.midi); if (d) played.emit({ t, drum: d, conf: 'confirmed', src: 'midi', vel: e.vel }); } else played.emit({ t, midi: e.midi, conf: 'confirmed', src: 'midi', vel: e.vel }); });
micEvents.on(o => {
  if (o.type === 'off') { released.emit({ midi: o.midi }); return; } if (o.type !== 'note' && o.type !== 'drum') return; if (own(o.t)) return; const t = o.t - latency();
  if (o.type === 'note') {
    if (instr === 'drums') return; let conf = o.conf, finger: number | undefined;
    if (instr === 'keyboard' && camState.v.s === 'on' && keyMap()) { const p = fingers.likelyPress(o.t - .02); if (p && pc(p.key) === pc(o.midi)) { finger = p.finger; if (conf === 'estimated') conf = 'confirmed'; else if (conf === 'uncertain' && p.key === o.midi) conf = 'estimated'; } }
    played.emit({ t, midi: o.midi, cents: o.cents, conf, src: 'mic', finger });
  } else {
    if (instr !== 'drums') return; recent = recent.filter(s => o.t - s.t < .5); const near = recent.filter(s => Math.abs(s.t - o.t) < .11), low = o.drums.includes('kick');
    // Sound gives the time; the camera, when it saw a stick land then, gives the hand and the drum.
    if (near.length && !low) near.forEach(s => played.emit({ t, drum: s.drum ?? o.drums[0], hand: s.side, conf: s.drum ? 'confirmed' : o.conf, src: 'mic' })); else o.drums.forEach(d => played.emit({ t, drum: d, conf: o.conf, src: 'mic', hand: near[0]?.side }));
  }
});
strikes.on(s => { if (instr !== 'drums') return; recent.push(s); if (micState.v.s !== 'on' && s.drum) played.emit({ t: s.t - A.outLatency(), drum: s.drum, hand: s.side, conf: 'estimated', src: 'camera' }); });
presses.on(p => { if (instr === 'keyboard' && micState.v.s !== 'on') played.emit({ t: p.t - A.outLatency(), midi: p.key, conf: 'estimated', src: 'camera', hand: p.side, finger: p.finger }); });
