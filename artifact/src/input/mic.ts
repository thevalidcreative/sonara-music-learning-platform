import workerSrc from 'inline-worker:./dsp.worker.ts';
import { Bus, Cell } from '../core/bus';
import type { DspOut, Mode } from '../core/dsp';
import type { Instrument } from '../core/exercise';
import { instrInfo } from '../data';
import { flush, patch, store } from '../store';
import * as A from './audio';

export type DevState = 'off' | 'asking' | 'on' | 'denied' | 'missing' | 'unavailable' | 'error';
export const micState = new Cell<{ s: DevState; msg?: string; label?: string }>({ s: 'off' });
export const micFrame = new Cell<Extract<DspOut, { type: 'frame' }> | null>(null);
export const micEvents = new Bus<DspOut>();
let stream: MediaStream | null = null, worker: Worker | null = null, node: AudioNode | null = null, src: MediaStreamAudioSourceNode | null = null, floorCb: ((db: number) => void) | null = null, mode: Mode = 'mono', instr: Instrument = 'keyboard';
const WORKLET = `registerProcessor('tap',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(1024);this.n=0}process(i){const c=i[0][0];if(c){if(!this.n)this.t=currentTime;this.b.set(c,this.n);this.n+=c.length;if(this.n>=1024){this.port.postMessage({x:this.b,t:this.t});this.b=new Float32Array(1024);this.n=0}}return true}})`;
/** Turn a getUserMedia failure into something a person can act on. */
export function explain(e: any, what: string): { s: DevState; msg: string } {
  if (e?.name === 'NotFoundError' || e?.name === 'OverconstrainedError') return { s: 'missing', msg: `No ${what} was found. Connect one, or choose a different device.` };
  if (e?.name === 'NotReadableError') return { s: 'error', msg: `Another app is using the ${what}. Close it and try again.` };
  if (e?.name === 'NotAllowedError') return { s: 'denied', msg: `The ${what} is not allowed here. If you just approved it, the page reloads once and you can switch it on again. Otherwise allow it from the icon in the address bar. Claude's mobile apps, and some views, do not offer the ${what} at all: open SONARA in a desktop or mobile browser.` };
  return { s: 'error', msg: `The ${what} could not start: ${e?.message ?? 'unknown reason'}.` };
}
export async function startMic(id = store.v.micId) {
  if (!navigator.mediaDevices?.getUserMedia) { micState.set({ s: 'unavailable', msg: 'This view gives the page no microphone. Open SONARA in a desktop browser, or play the on-screen instrument.' }); return false; }
  micState.set({ s: 'asking' }); patch({ wantMic: true }); flush(); try { sessionStorage.setItem('sonara.wantMic', String(Date.now())); } catch { /* no resume prompt after a reload */ }
  try {
    const ctx = await A.wake(); stopTracks();
    stream = await navigator.mediaDevices.getUserMedia({ audio: { ...(id ? { deviceId: { ideal: id } } : {}), echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } });
    const track = stream.getAudioTracks()[0]; track.onended = () => { stopMic(); micState.set({ s: 'error', msg: 'The microphone was disconnected.' }); };
    worker ??= new Worker(URL.createObjectURL(new Blob([workerSrc], { type: 'text/javascript' })));
    worker.onmessage = (e: MessageEvent<any[]>) => { for (const o of e.data) { if (o.type === 'floor') { floorCb?.(o.db); floorCb = null; } else { if (o.type === 'frame') micFrame.set(o); micEvents.emit(o); } } };
    configure(); src = ctx.createMediaStreamSource(stream);
    const send = (x: Float32Array, t: number) => worker?.postMessage({ type: 'x', x, t }, [x.buffer as ArrayBuffer]);
    try {
      await ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([WORKLET], { type: 'text/javascript' }))); const w = new AudioWorkletNode(ctx, 'tap', { numberOfOutputs: 0 }); w.port.onmessage = e => send(e.data.x, e.data.t); node = w; src.connect(w);
    } catch { // worklets blocked: the older node works everywhere, on the main thread
      const p = ctx.createScriptProcessor(1024, 1, 1); p.onaudioprocess = e => send(new Float32Array(e.inputBuffer.getChannelData(0)), e.playbackTime - 1024 / ctx.sampleRate); node = p; src.connect(p); p.connect(ctx.destination);
    }
    try { sessionStorage.removeItem('sonara.wantMic'); } catch { /* storage blocked */ } micState.set({ s: 'on', label: track.label }); return true;
  } catch (e) { stopTracks(); micState.set(explain(e, 'microphone')); return false; }
}
function stopTracks() { stream?.getTracks().forEach(t => { t.onended = null; t.stop(); }); stream = null; try { src?.disconnect(); node?.disconnect(); } catch { /* not connected */ } src = node = null; }
export function stopMic() { stopTracks(); micFrame.set(null); patch({ wantMic: false }); micState.set({ s: 'off' }); }
export function configure(m: Mode = mode, i: Instrument = instr) { mode = m; instr = i; const [lo, hi] = m === 'drum' ? [36, 96] : instrInfo(i === 'drums' ? 'keyboard' : i).range, s = store.v; worker?.postMessage({ type: 'cfg', sr: A.context()?.sampleRate ?? 48000, mode, lo, hi, sens: s.sens, floorDb: s.floorDb ?? -62, profile: s.kit }); }
export const micMode = (i: Instrument, chords: boolean): Mode => i === 'drums' ? 'drum' : i === 'keyboard' && chords ? 'poly' : 'mono';
export function calibrateNoise(): Promise<number> { return new Promise(r => { floorCb = db => { patch({ floorDb: Math.max(-90, Math.min(-25, db)) }); configure(); r(db); }; worker?.postMessage({ type: 'cal', ms: 2500 }); }); }
/** Play clicks through the speaker and time their return through the microphone. */
export async function calibrateLatency(): Promise<{ ms: number; n: number } | null> {
  const ctx = await A.wake(), keep = mode, on: number[] = [], due: number[] = []; configure('drum'); const off = micEvents.on(o => { if (o.type === 'onset') on.push(o.t); });
  for (let i = 0; i < 8; i++) { const t = ctx.currentTime + .4 + i * .45; due.push(t); A.click(t, true, 1); } await new Promise(r => setTimeout(r, 4600)); off(); configure(keep);
  const d = due.map(t => on.map(o => o - t).filter(x => x > -.005 && x < .4)[0]).filter(x => x != null).sort((a, b) => a - b); if (d.length < 5) return null; const m = d[d.length >> 1]; if (d.filter(x => Math.abs(x - m) < .02).length < 5) return null; patch({ latency: m }); return { ms: Math.round(m * 1000), n: d.length };
}
export const latency = () => store.v.latency ?? A.outLatency() + .02;
export async function devices(kind: 'audioinput' | 'videoinput') { try { return (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === kind && d.deviceId).map((d, i) => ({ id: d.deviceId, label: d.label || `${kind === 'audioinput' ? 'Microphone' : 'Camera'} ${i + 1}` })); } catch { return []; } }
