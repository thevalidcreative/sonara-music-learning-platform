import type { HandLandmarker } from '@mediapipe/tasks-vision';
import { Bus, Cell } from '../core/bus';
import { FingerTracker, KeyMap, StickTracker, findKeyboard, posture, visibility, type Hand, type Press, type Pt, type Strike } from '../core/vision';
import type { Instrument } from '../core/exercise';
import { flush, patch, store } from '../store';
import * as A from './audio';
import { explain, type DevState } from './mic';

export const camState = new Cell<{ s: DevState; msg?: string; label?: string }>({ s: 'off' });
export const visionState = new Cell<{ s: 'idle' | 'loading' | 'ready' | 'failed'; pct?: number; msg?: string; fps?: number }>({ s: 'idle' });
export const paused = new Cell(false);
export interface Seen { hands: Hand[]; tips: FingerTracker['tips']; sticks: StickTracker['tips']; view: { ok: boolean; msg: string }; hints: string[]; bright: number }
export const seen = new Cell<Seen | null>(null);
export const presses = new Bus<Press>(); export const strikes = new Bus<Strike>();
export const video = Object.assign(document.createElement('video'), { muted: true, playsInline: true, autoplay: true });
let stream: MediaStream | null = null, lm: HandLandmarker | null = null, loading: Promise<boolean> | null = null, raf = 0, last = 0, cost = 30, instr: Instrument = 'keyboard', map: KeyMap | null = null, mapSrc: unknown = null, swapVotes = 0, n = 0, bright = 128;
export const fingers = new FingerTracker(); const sticks = new StickTracker(); const small = document.createElement('canvas');
export const setCamInstrument = (i: Instrument) => { instr = i; };
export function keyMap() { const c = store.v.keyCal; if (c !== mapSrc) { mapSrc = c; map = c ? new KeyMap(c) : null; } return map; }
/** Convert a raw camera coordinate to the player's own view of the instrument. */
export const orient = (p: Pt): Pt => store.v.camView === 'rotate' ? { x: 1 - p.x, y: 1 - p.y } : store.v.camView === 'mirror' ? { x: 1 - p.x, y: p.y } : p;
export function paint(g: CanvasRenderingContext2D, w: number, h: number) { g.save(); const v = store.v.camView; if (v !== 'normal') { g.translate(w, v === 'rotate' ? h : 0); g.scale(-1, v === 'rotate' ? -1 : 1); } g.drawImage(video, 0, 0, w, h); g.restore(); }

export async function startCam(id = store.v.camId) {
  if (!navigator.mediaDevices?.getUserMedia) { camState.set({ s: 'unavailable', msg: 'This view gives the page no camera. Open SONARA in a desktop browser. Everything except hand tracking works without it.' }); return false; }
  camState.set({ s: 'asking' }); patch({ wantCam: true }); flush(); try { sessionStorage.setItem('sonara.wantCam', String(Date.now())); } catch { /* no resume prompt after a reload */ } A.wake();
  try {
    stopTracks(); stream = await navigator.mediaDevices.getUserMedia({ video: { ...(id ? { deviceId: { ideal: id } } : { facingMode: 'user' }), width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } } });
    const t = stream.getVideoTracks()[0]; t.onended = () => { stopCam(); camState.set({ s: 'error', msg: 'The camera was disconnected.' }); };
    video.srcObject = stream; await video.play().catch(() => {}); paused.set(false); try { sessionStorage.removeItem('sonara.wantCam'); } catch { /* storage blocked */ } camState.set({ s: 'on', label: t.label }); loadVision(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); return true;
  } catch (e) { stopTracks(); camState.set(explain(e, 'camera')); return false; }
}
function stopTracks() { stream?.getTracks().forEach(t => { t.onended = null; t.stop(); }); stream = null; video.srcObject = null; }
export function stopCam() { cancelAnimationFrame(raf); stopTracks(); seen.set(null); patch({ wantCam: false }); camState.set({ s: 'off' }); }

async function bytes(url: string, on: (got: number) => void) { const r = await fetch(url); if (!r.ok || !r.body) throw new Error(`${url}: ${r.status}`); const rd = r.body.getReader(), parts: Uint8Array[] = []; let got = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); on(got += value.length); } const o = new Uint8Array(got); let p = 0; for (const x of parts) { o.set(x, p); p += x.length; } return o; }
/** Hand model and runtime ship with the app, so nothing about your video leaves the page. */
export function loadVision(): Promise<boolean> {
  if (lm) return Promise.resolve(true);
  return loading ??= (async () => {
    try {
      visionState.set({ s: 'loading', pct: 0 }); const total = 7819105 + 13793926; let a = 0, b = 0; const up = () => visionState.set({ s: 'loading', pct: Math.min(99, Math.round((a + b) / total * 100)) });
      const [{ HandLandmarker }, model, wasm] = await Promise.all([import('@mediapipe/tasks-vision'), bytes('vision/hand_landmarker.task', x => { a = x; up(); }), bytes('vision/vision_wasm_internal.wasm', x => { b = x; up(); })]);
      const fs = { wasmLoaderPath: 'vision/vision_wasm_internal.js', wasmBinaryPath: URL.createObjectURL(new Blob([wasm as BlobPart], { type: 'application/wasm' })) };
      const make = (delegate: 'GPU' | 'CPU') => HandLandmarker.createFromOptions(fs, { baseOptions: { modelAssetBuffer: model, delegate }, runningMode: 'VIDEO', numHands: 2, minHandDetectionConfidence: .5, minTrackingConfidence: .5 });
      remake = () => make('CPU'); try { lm = await make('GPU'); } catch { lm = await make('CPU'); onCpu = true; } visionState.set({ s: 'ready' }); return true;
    } catch (e: any) { loading = null; visionState.set({ s: 'failed', msg: `Hand tracking could not load (${e?.message ?? e}). The camera preview still works, and the microphone does the scoring.` }); return false; }
  })();
}
/** Run the detector on any image source; used by the self-test as well as the live loop. */
export const detect = (s: HTMLVideoElement | HTMLCanvasElement, ms: number) => lm?.detectForVideo(s, ms);
let frames = 0, fpsAt = 0, slow = 0, onCpu = false, remake: null | (() => Promise<HandLandmarker>) = null;
function loop(ts: number) {
  raf = requestAnimationFrame(loop); if (paused.v || video.readyState < 2 || !lm) return;
  // Leave the main thread at least as much time as detection takes.
  if (ts - last < Math.max(33, cost * 2)) return; last = ts; const t0 = performance.now(), r = detect(video, ts); cost = cost * .9 + (performance.now() - t0) * .1; if (!r) return;
  // Software-rendered graphics can be slower than the processor: after several slow frames, switch once.
  if (!onCpu && performance.now() - t0 > 160 && ++slow > 5) { onCpu = true; const old = lm; lm = null; remake?.().then(m => { lm = m; old.close(); cost = 30; }).catch(() => { lm = old; }); return; }
  if (++n % 15 === 1) { small.width = 32; small.height = 18; const g = small.getContext('2d', { willReadFrequently: true })!; g.drawImage(video, 0, 0, 32, 18); const d = g.getImageData(0, 0, 32, 18).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2]; bright = s / (d.length / 4 * 3); }
  const hands: Hand[] = r.landmarks.map((p, i) => ({ side: r.handedness[i]?.[0]?.categoryName === 'Left' ? 'L' as const : 'R' as const, pts: p.map(orient), score: r.handedness[i]?.[0]?.score ?? 0 }));
  if (hands.length === 2) { // In the player's view the left hand is nearly always on the left: let that settle the labels.
    const [a, b] = hands; if (a.side === b.side) { const l = a.pts[0].x < b.pts[0].x; a.side = l ? 'L' : 'R'; b.side = l ? 'R' : 'L'; } else { const L = a.side === 'L' ? a : b, R = L === a ? b : a; swapVotes = Math.max(-30, Math.min(30, swapVotes + (L.pts[0].x > R.pts[0].x ? 1 : -1))); if (swapVotes > 0) { L.side = 'R'; R.side = 'L'; } }
  } else if (hands.length && swapVotes > 0) hands[0].side = hands[0].side === 'L' ? 'R' : 'L';
  if (store.v.swapHands) hands.forEach(h => { h.side = h.side === 'L' ? 'R' : 'L'; });
  const t = A.now() - cost / 1000, asp = video.videoWidth / (video.videoHeight || 1);
  if (instr === 'keyboard') fingers.update(hands, t, keyMap()).forEach(p => presses.emit(p)); else if (instr === 'drums') { sticks.aspect = asp; sticks.update(hands, t, store.v.zones ?? []).forEach(s => strikes.emit(s)); }
  frames++; if (ts - fpsAt > 1000) { visionState.set({ s: 'ready', fps: Math.round(frames * 1000 / (ts - fpsAt)) }); frames = 0; fpsAt = ts; }
  seen.set({ hands, tips: instr === 'keyboard' ? fingers.tips : [], sticks: instr === 'drums' ? sticks.tips : [], view: visibility(hands, bright), hints: n % 3 ? seen.v?.hints ?? [] : hands.flatMap(h => posture(h, asp)), bright });
}
export function autoFind() {
  const w = 480, h = Math.round(w * (video.videoHeight || 9) / (video.videoWidth || 16)), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!; paint(g, w, h);
  const d = g.getImageData(0, 0, w, h).data, y = new Uint8ClampedArray(w * h); for (let i = 0; i < y.length; i++) y[i] = .3 * d[i * 4] + .59 * d[i * 4 + 1] + .11 * d[i * 4 + 2]; return findKeyboard(y, w, h);
}
