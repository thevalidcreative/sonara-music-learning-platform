/** Camera geometry: keyboard mapping, automatic keybed search, press and strike estimation. DOM-free and testable. */
import { isBlack, pc } from './theory';
import type { Drum } from './exercise';

export interface Pt { x: number; y: number }
export type H = number[];
/** Homography taking the four source points to the four destination points. */
export function homography(src: Pt[], dst: Pt[]): H | null {
  const A: number[][] = [];
  for (let i = 0; i < 4; i++) { const { x, y } = src[i], { x: u, y: v } = dst[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]); }
  for (let c = 0; c < 8; c++) {
    let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    if (Math.abs(A[p][c]) < 1e-10) return null; [A[c], A[p]] = [A[p], A[c]];
    for (let r = 0; r < 8; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 9; k++) A[r][k] -= f * A[c][k]; }
  }
  return [...A.map((r, i) => r[8] / r[i]), 1];
}
export const apply = (h: H, p: Pt): Pt => { const w = h[6] * p.x + h[7] * p.y + h[8]; return { x: (h[0] * p.x + h[1] * p.y + h[2]) / w, y: (h[3] * p.x + h[4] * p.y + h[5]) / w }; };
const UNIT: Pt[] = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }];

/** corners: back-left, back-right, front-right, front-left of the visible keybed, in 0..1 image coordinates, as the player sees it. */
export interface KeyCal { corners: Pt[]; first: number; last: number }
export class KeyMap {
  whites: number[] = []; private fwd: H; private inv: H; ok: boolean;
  constructor(public cal: KeyCal) {
    for (let m = cal.first; m <= cal.last; m++) if (!isBlack(m)) this.whites.push(m);
    const f = homography(cal.corners, UNIT), i = homography(UNIT, cal.corners);
    this.ok = !!f && !!i && this.whites.length > 1; this.fwd = f ?? [1,0,0,0,1,0,0,0,1]; this.inv = i ?? this.fwd;
  }
  toKeys(p: Pt) { return apply(this.fwd, p); }
  toImage(p: Pt) { return apply(this.inv, p); }
  /** Which key lies under an image point. */
  keyAt(p: Pt): number | null {
    const k = this.toKeys(p); if (!(k.x >= 0 && k.x < 1 && k.y > -.05 && k.y < 1.12)) return null;
    const w = k.x * this.whites.length, i = Math.floor(w), f = w - i, m = this.whites[i];
    if (k.y < .64) {
      const c = this.blackCentre(m), pv = i ? this.blackCentre(this.whites[i - 1]) - 1 : 9;
      if (isBlack(m + 1) && m + 1 <= this.cal.last && Math.abs(f - c) < .29) return m + 1;
      if (i && isBlack(m - 1) && Math.abs(f - pv) < .29) return m - 1;
    }
    return m;
  }
  /** Black keys sit slightly off the crack between white keys. */
  private blackCentre(w: number) { return ({ 0: .92, 2: 1.08, 5: .88, 7: 1, 9: 1.12 } as Record<number, number>)[pc(w)] ?? 1; }
  outline(m: number): Pt[] {
    const n = this.whites.length;
    if (!isBlack(m)) { const i = this.whites.indexOf(m); return [[i, 0], [i + 1, 0], [i + 1, 1], [i, 1]].map(([x, y]) => this.toImage({ x: x / n, y })); }
    const c = this.whites.indexOf(m - 1) + this.blackCentre(m - 1); return [[c - .28, 0], [c + .28, 0], [c + .28, .62], [c - .28, .62]].map(([x, y]) => this.toImage({ x: x / n, y }));
  }
}

export interface AutoKeys { corners: Pt[]; firstPc: number; whites: number; confidence: number; reason?: string }
/**
 * Look for a keybed in a greyscale frame: a band of rows with many regularly spaced dark bars on a light ground,
 * then read the 2-3 grouping of the black keys to find which key is C. Needs a roughly level, front-on or overhead view.
 */
export function findKeyboard(g: Uint8ClampedArray | Uint8Array, w: number, h: number): AutoKeys | { reason: string } {
  type Bar = { c: number; w: number };
  const bars = (y: number): { bars: Bar[]; lo: number; hi: number } => {
    const row = g.subarray(y * w, y * w + w), s = Array.from(row).sort((a, b) => a - b), lo = s[Math.floor(w * .06)], hi = s[Math.floor(w * .9)], th = (lo + hi) / 2, out: Bar[] = [];
    if (hi - lo < 55) return { bars: [], lo, hi };
    for (let x = 0; x < w;) { if (row[x] < th) { const a = x; while (x < w && row[x] < th) x++; if (a > 0 && x < w) out.push({ c: (a + x - 1) / 2, w: x - a }); } else x++; }
    const mw = out.map(b => b.w).sort((a, b) => a - b)[out.length >> 1] ?? 0;
    return { bars: out.filter(b => b.w > mw * .5 && b.w < mw * 1.8), lo, hi };
  };
  const rows = Array.from({ length: h }, (_, y) => ({ y, ...bars(y) })), regular = (r: { bars: Bar[] }) => {
    if (r.bars.length < 5) return false; const d = r.bars.slice(1).map((b, i) => b.c - r.bars[i].c).sort((a, b) => a - b), m = d[d.length >> 2];
    return d.filter(x => (x > m * .7 && x < m * 1.35) || (x > m * 1.45 && x < m * 2.3)).length >= d.length * .8;
  };
  let best = { a: 0, b: 0 }, a = -1, miss = 0;
  rows.forEach((r, y) => { if (regular(r)) { if (a < 0) a = y; miss = 0; if (y - a > best.b - best.a) best = { a, b: y }; } else if (a >= 0 && ++miss > 2) a = -1; });
  if (best.b - best.a < h * .03) return { reason: 'No row of black keys stood out. Raise the camera, light the keys evenly and keep the keyboard level in the frame.' };
  const mid = rows.slice(best.a, best.b + 1).filter(regular).sort((p, q) => q.bars.length - p.bars.length), ref = mid[Math.floor(mid.length / 3)].bars;
  const d = ref.slice(1).map((b, i) => b.c - ref[i].c), sm = [...d].sort((x, y) => x - y), unit = sm.slice(0, Math.max(1, Math.floor(sm.length * .55))).reduce((x, y) => x + y, 0) / Math.max(1, Math.floor(sm.length * .55));
  // Large gaps separate groups: ...C# D# | F# G# A# | C#...
  const big = d.map(x => x > unit * 1.38), names = [1, 3, 6, 8, 10], gapAfter = [false, true, false, false, true];
  let off = 0, sc = -1; for (let o = 0; o < 5; o++) { const s = big.filter((b, i) => b === gapAfter[(i + o) % 5]).length / big.length; if (s > sc) { sc = s; off = o; } }
  // White-key width from black keys of known position, by least squares.
  const pos = (i: number) => { const k = (i + off), o = Math.floor(k / 5); return o * 7 + [1, 2, 4, 5, 6][k % 5]; };
  const xs = ref.map((_, i) => pos(i)), ys = ref.map(b => b.c), mx = xs.reduce((p, q) => p + q, 0) / xs.length, my = ys.reduce((p, q) => p + q, 0) / ys.length;
  const ww = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / xs.reduce((s, x) => s + (x - mx) ** 2, 0), x0 = my - ww * mx;
  const thr = (rows[best.a].lo + rows[best.a].hi) / 2; let bot = best.b;
  for (let y = best.b + 1; y < h; y++) { let br = 0; for (let x = Math.floor(ref[0].c); x < ref[ref.length - 1].c; x++) if (g[y * w + x] > thr) br++; if (br > (ref[ref.length - 1].c - ref[0].c) * .72) bot = y; else if (y - bot > 3) break; }
  const lit = (x: number) => { if (x < 0 || x >= w) return false; let n = 0, t = 0; for (let y = best.b + 2; y < bot; y += 2) { t++; if (g[y * w + Math.round(x)] > thr) n++; } return t ? n / t > .6 : false; };
  let l = pos(0) - 1, r = pos(ref.length - 1); while (lit(x0 + (l - .5) * ww)) l--; while (lit(x0 + (r + 1.5) * ww) && x0 + (r + 2) * ww <= w + ww * .1) r++;
  const L = Math.max(0, (x0 + l * ww) / w), R = Math.min(1, (x0 + (r + 1) * ww) / w), depthOk = bot - best.a > (best.b - best.a) * 1.15;
  const conf = Math.max(0, Math.min(1, sc * (depthOk ? 1 : .6) * Math.min(1, ref.length / 7)));
  return { corners: [{ x: L, y: best.a / h }, { x: R, y: best.a / h }, { x: R, y: bot / h }, { x: L, y: bot / h }], firstPc: [0, 2, 4, 5, 7, 9, 11][((l % 7) + 7) % 7], whites: r - l + 1, confidence: conf };
}

export interface Hand { side: 'L' | 'R'; pts: Pt[]; score: number }
export const TIPS = [4, 8, 12, 16, 20];
export interface Tip { side: 'L' | 'R'; finger: number; p: Pt; key: number | null; vy: number }
export interface Press { t: number; key: number; finger: number; side: 'L' | 'R'; strength: number }

/** Follows fingertips relative to their knuckles, so moving the whole hand is not mistaken for a key press. */
export class FingerTracker {
  private hist = new Map<string, { t: number; y: number; key: number | null }[]>(); private lastPress = new Map<string, number>(); tips: Tip[] = [];
  update(hands: Hand[], t: number, map: KeyMap | null): Press[] {
    this.tips = []; const out: Press[] = [], seen = new Set<string>();
    for (const h of hands) {
      const size = Math.hypot(h.pts[0].x - h.pts[9].x, h.pts[0].y - h.pts[9].y) || .1;
      TIPS.forEach((ti, f) => {
        const id = h.side + f, p = h.pts[ti], base = h.pts[[2, 5, 9, 13, 17][f]], y = (p.y - base.y) / size, key = map?.ok ? map.keyAt(p) : null; seen.add(id);
        const a = this.hist.get(id) ?? []; a.push({ t, y, key }); while (a.length > 10) a.shift(); this.hist.set(id, a);
        const n = a.length, v = n > 1 ? (a[n - 1].y - a[n - 2].y) / Math.max(.008, a[n - 1].t - a[n - 2].t) : 0, v1 = n > 2 ? (a[n - 2].y - a[n - 3].y) / Math.max(.008, a[n - 2].t - a[n - 3].t) : 0;
        this.tips.push({ side: h.side, finger: f + 1, p, key, vy: v });
        const drop = n > 3 ? a[n - 1].y - Math.min(...a.slice(-5).map(q => q.y)) : 0;
        if (key != null && v1 > 1.3 && v < v1 * .45 && drop > .09 && t - (this.lastPress.get(id) ?? -1) > .14) { this.lastPress.set(id, t); out.push({ t, key, finger: f + 1, side: h.side, strength: drop }); }
      });
    }
    for (const k of this.hist.keys()) if (!seen.has(k)) this.hist.delete(k);
    return out;
  }
  /** The finger that moved down most in the window around an audio onset, for joining sound with sight. */
  likelyPress(t: number, win = .16): Press | null {
    let b: Press | null = null;
    for (const [id, a] of this.hist) { const s = a.filter(q => Math.abs(q.t - t) < win); if (s.length < 2) continue; let drop = 0; for (let i = 1; i < s.length; i++) drop = Math.max(drop, s[i].y - Math.min(...s.slice(0, i).map(q => q.y)));
      const key = s[s.length - 1].key; if (key != null && drop > .05 && (!b || drop > b.strength)) b = { t, key, finger: Number(id[1]) + 1, side: id[0] as 'L' | 'R', strength: drop }; }
    return b;
  }
}

export interface Zone { drum: Drum; x: number; y: number; r: number }
export interface Strike { t: number; side: 'L' | 'R'; drum: Drum | null; at: Pt; speed: number }
/** Estimates stick tips from the grip and reports a strike when a falling tip stops or rebounds. */
export class StickTracker {
  private hist: Record<'L' | 'R', { t: number; p: Pt }[]> = { L: [], R: [] }; private last = { L: -1, R: -1 }; tips: { side: 'L' | 'R'; p: Pt; speed: number }[] = [];
  length = 2.2; aspect = 16 / 9;
  tip(h: Hand): Pt {
    // The stick leaves the fist on the thumb side; extend the pinky-to-index knuckle line from the grip.
    const g = { x: (h.pts[4].x + h.pts[6].x) / 2, y: (h.pts[4].y + h.pts[6].y) / 2 }, dx = (h.pts[5].x - h.pts[17].x) * this.aspect, dy = h.pts[5].y - h.pts[17].y, n = Math.hypot(dx, dy) || 1;
    const size = Math.hypot((h.pts[0].x - h.pts[9].x) * this.aspect, h.pts[0].y - h.pts[9].y); return { x: g.x + dx / n * size * this.length / this.aspect, y: g.y + dy / n * size * this.length };
  }
  update(hands: Hand[], t: number, zones: Zone[]): Strike[] {
    const out: Strike[] = []; this.tips = [];
    for (const h of hands) {
      const a = this.hist[h.side], p = this.tip(h); a.push({ t, p }); while (a.length > 12) a.shift(); const n = a.length;
      const v = (i: number) => (a[i].p.y - a[i - 1].p.y) / Math.max(.008, a[i].t - a[i - 1].t), v0 = n > 1 ? v(n - 1) : 0, v1 = n > 2 ? v(n - 2) : 0;
      this.tips.push({ side: h.side, p, speed: Math.abs(v0) });
      const peak = Math.max(0, ...[1, 2, 3, 4].map(k => (n - 1 - k > 0 ? v(n - 1 - k) : 0)));
      if (n > 2 && peak > .55 && v1 > 0 && v0 < peak * .2 && t - this.last[h.side] > .09) { this.last[h.side] = t; out.push({ t: a[n - 2].t, side: h.side, drum: nearestZone(a[n - 2].p, zones, this.aspect), at: a[n - 2].p, speed: peak }); }
    }
    return out;
  }
}
export function nearestZone(p: Pt, z: Zone[], aspect = 16 / 9): Drum | null {
  let b: Zone | null = null, bd = 1.7; for (const q of z) { const d = Math.hypot((p.x - q.x) * aspect, p.y - q.y) / q.r; if (d < bd) { bd = d; b = q; } } return b?.drum ?? null;
}

/** Plain observations about hand shape. Angles are in the image plane only, so these are hints, not verdicts. */
export function posture(h: Hand, aspect: number): string[] {
  const P = h.pts.map(p => ({ x: p.x * aspect, y: p.y })), out: string[] = [], ang = (a: Pt, b: Pt, c: Pt) => { const u = Math.atan2(a.y - b.y, a.x - b.x) - Math.atan2(c.y - b.y, c.x - b.x); const d = Math.abs(u) * 180 / Math.PI; return d > 180 ? 360 - d : d; };
  const curl = [[5, 6, 8], [9, 10, 12], [13, 14, 16]].map(([a, b, c]) => ang(P[a], P[b], P[c])), avg = curl.reduce((x, y) => x + y, 0) / 3, who = h.side === 'R' ? 'Right' : 'Left';
  if (avg > 172) out.push(`${who} fingers look very straight. Curve them as if holding a ball.`);
  const spread = Math.hypot(P[8].x - P[20].x, P[8].y - P[20].y) / (Math.hypot(P[5].x - P[17].x, P[5].y - P[17].y) || 1); if (spread < .7) out.push(`${who} fingers look bunched together. Let each one rest over its own key or fret.`);
  return out;
}
export function visibility(hands: Hand[], bright: number): { ok: boolean; msg: string } {
  if (bright < 45) return { ok: false, msg: 'The picture is too dark to track fingers. Add light from the front or side.' };
  if (!hands.length) return { ok: false, msg: 'No hands in view. Move the camera until both hands and the instrument fit.' };
  if (hands.some(h => h.pts.filter(p => p.x < .01 || p.x > .99 || p.y < .01 || p.y > .99).length > 3)) return { ok: false, msg: 'A hand is cut off at the edge. Move the camera back or centre your hands.' };
  const s = Math.max(...hands.map(h => Math.hypot(h.pts[0].x - h.pts[12].x, h.pts[0].y - h.pts[12].y))); if (s < .09) return { ok: false, msg: 'Your hands are small in the frame. Move the camera closer.' };
  return { ok: true, msg: `${hands.length === 2 ? 'Both hands' : 'One hand'} clearly visible.` };
}
