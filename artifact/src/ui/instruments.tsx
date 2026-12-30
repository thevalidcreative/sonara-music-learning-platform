import { useEffect, useMemo, useRef } from 'react';
import { isBlack, noteName, octave, pc, pcName, type Notation } from '../core/theory';
import { DRUM_NAME, TUNING, type Drum, type Instrument } from '../core/exercise';
import * as A from '../input/audio';
import { screenDrum, screenNote } from '../input/hub';
import { Cell } from '../core/bus';
import { useCell } from '../store';

/** Position of each key as fractions of the keyboard's width; shared by the piano and the falling notes. */
export function layout(lo: number, hi: number) { const w: number[] = []; for (let m = lo; m <= hi; m++) if (!isBlack(m)) w.push(m); const n = w.length, off: Record<number, number> = { 1: -.08, 3: .08, 6: -.12, 8: 0, 10: .12 }; return { n, whites: w, at: (m: number) => isBlack(m) ? { x: (w.indexOf(m - 1) + 1 + off[pc(m)] - .3) / n, w: .6 / n } : { x: w.indexOf(m) / n, w: 1 / n } }; }
export function rangeFor(notes: number[], minWhites = 14): [number, number] { let lo = Math.min(...notes, 60), hi = Math.max(...notes, 60); if (!notes.length) return [48, 83]; if (notes.length) { lo = Math.min(...notes); hi = Math.max(...notes); } while (![0, 5].includes(pc(lo))) lo--; while (![11, 4].includes(pc(hi))) hi++; while (layout(lo, hi).n < minWhites) { if (hi < 96 && (hi - 72 < 60 - lo)) { hi++; while (![11, 4].includes(pc(hi))) hi++; } else { lo--; while (![0, 5].includes(pc(lo))) lo--; } } return [lo, hi]; }
export type KeyMark = 'next' | 'on' | 'hit' | 'wrong' | 'dim';
/** Notes being pressed on screen, for lighting keys. */
export const pressed = new Cell<ReadonlySet<number>>(new Set());
const press = (m: number, on: boolean) => { const s = new Set(pressed.v); on ? s.add(m) : s.delete(m); pressed.set(s); };
const down = new Map<number, number>();
export async function hitKey(m: number, vel = .8, instr: Instrument = 'keyboard') { press(m, true); if (!A.context() || A.context()!.state !== 'running') await A.wake(); screenNote(m, vel); A.noteOn(m, vel, instr); }
export function liftKey(m: number, instr: Instrument = 'keyboard') { press(m, false); A.noteOff(m, instr); }
const KEYS = 'awsedftgyhujkolp;';
export interface PianoP { lo: number; hi: number; marks?: Record<number, KeyMark>; fingers?: Record<number, number | null>; names?: 'all' | 'c' | 'marked' | 'none'; notation?: Notation; onNote?: (m: number) => void; typing?: boolean; height?: number | string; base?: number }
export function Piano({ lo, hi, marks = {}, fingers = {}, names = 'c', notation = 'letters', onNote, typing = true, height = 170, base = 60 }: PianoP) {
  const L = useMemo(() => layout(lo, hi), [lo, hi]), on = useCell(pressed), ref = useRef<HTMLDivElement>(null), cb = useRef(onNote); cb.current = onNote;
  const start = (m: number, v: number) => { hitKey(m, v); cb.current?.(m); };
  useEffect(() => { if (!typing) return; const held = new Map<string, number>(); let oct = 0;
    const kd = (e: KeyboardEvent) => { const t = e.target as HTMLElement; if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return; const k = e.key.toLowerCase(); if (k === 'z' || k === 'x') { oct = Math.max(-2, Math.min(2, oct + (k === 'z' ? -1 : 1))); return; } const i = KEYS.indexOf(k); if (i < 0) return; e.preventDefault(); const m = base + oct * 12 + i; held.set(k, m); start(m, .8); }, ku = (e: KeyboardEvent) => { const m = held.get(e.key.toLowerCase()); if (m != null) { held.delete(e.key.toLowerCase()); liftKey(m); } }, blur = () => { held.forEach(m => liftKey(m)); held.clear(); };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku); window.addEventListener('blur', blur); return () => { blur(); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); window.removeEventListener('blur', blur); }; }, [typing, base]);
  const find = (x: number, y: number) => { const el = document.elementFromPoint(x, y)?.closest('[data-m]') as HTMLElement | null; return el && ref.current?.contains(el) ? Number(el.dataset.m) : null; };
  const mv = (e: React.PointerEvent) => { if (!down.has(e.pointerId)) return; const m = find(e.clientX, e.clientY), o = down.get(e.pointerId)!; if (m != null && m !== o) { liftKey(o); down.set(e.pointerId, m); start(m, .75); } };
  const up = (e: React.PointerEvent) => { const o = down.get(e.pointerId); if (o != null) { down.delete(e.pointerId); liftKey(o); } };
  const key = (m: number) => { const p = L.at(m), k = on.has(m) ? 'press' : '', mk = marks[m] ?? '', show = names === 'all' || (names === 'marked' && mk) || (names !== 'none' && pc(m) === 0 && !isBlack(m)); return <button key={m} data-m={m} tabIndex={-1} className={`${isBlack(m) ? 'bk' : 'wk'} ${mk} ${k}`} style={{ left: `${p.x * 100}%`, width: `${p.w * 100}%` }} aria-label={noteName(m)}><span>{fingers[m] ? <b>{fingers[m]}</b> : null}{show && <small>{pcName(m, notation)}{pc(m) === 0 ? <sub>{octave(m)}</sub> : null}</small>}</span></button>; };
  const all = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  return <div className="piano" ref={ref} style={{ height }} role="group" aria-label="Piano keyboard" onPointerDown={e => { const m = find(e.clientX, e.clientY); if (m == null) return; e.preventDefault(); (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId); const r = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement).closest('[data-m]')!.getBoundingClientRect(); down.set(e.pointerId, m); start(m, .45 + .5 * Math.min(1, (e.clientY - r.top) / r.height)); }} onPointerMove={mv} onPointerUp={up} onPointerCancel={up} onContextMenu={e => e.preventDefault()}>{all.filter(m => !isBlack(m)).map(key)}{all.filter(isBlack).map(key)}</div>;
}

export const flash = new Cell<{ d: Drum; n: number } | null>(null); let fn = 0;
export async function hitDrum(d: Drum, vel = .85) { flash.set({ d, n: ++fn }); if (!A.context() || A.context()!.state !== 'running') await A.wake(); screenDrum(d, vel); A.playDrum(d, 0, vel, false); }
const DK: Record<string, Drum> = { ' ': 'kick', b: 'kick', s: 'snare', d: 'snare', j: 'hhc', h: 'hhc', k: 'hho', l: 'ride', u: 'crash', t: 'tom1', y: 'tom2', g: 'floor' };
const PADS: { d: Drum; x: number; y: number; rx: number; ry: number; key: string }[] = [
  { d: 'crash', x: 118, y: 58, rx: 84, ry: 30, key: 'U' }, { d: 'ride', x: 560, y: 80, rx: 98, ry: 34, key: 'L' }, { d: 'hho', x: 66, y: 142, rx: 60, ry: 17, key: 'K' }, { d: 'hhc', x: 74, y: 184, rx: 70, ry: 24, key: 'J' }, { d: 'tom1', x: 262, y: 104, rx: 62, ry: 38, key: 'T' }, { d: 'tom2', x: 404, y: 104, rx: 66, ry: 40, key: 'Y' }, { d: 'snare', x: 208, y: 226, rx: 74, ry: 40, key: 'S' }, { d: 'floor', x: 506, y: 222, rx: 84, ry: 46, key: 'G' }, { d: 'kick', x: 344, y: 236, rx: 66, ry: 62, key: 'Space' }];
export function Kit({ marks = {}, onHit, typing = true, keys = true }: { marks?: Partial<Record<Drum, KeyMark>>; onHit?: (d: Drum) => void; typing?: boolean; keys?: boolean }) {
  const f = useCell(flash), cb = useRef(onHit); cb.current = onHit; const go = (d: Drum, v?: number) => { hitDrum(d, v); cb.current?.(d); };
  useEffect(() => { if (!typing) return; const kd = (e: KeyboardEvent) => { const t = e.target as HTMLElement; if (e.repeat || e.metaKey || e.ctrlKey || /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return; const d = DK[e.key.toLowerCase()]; if (d) { e.preventDefault(); go(d); } }; window.addEventListener('keydown', kd); return () => window.removeEventListener('keydown', kd); }, [typing]);
  return <svg className="kit" viewBox="-4 18 670 286" role="group" aria-label="Drum kit">{PADS.map(p => { const cym = ['crash', 'ride', 'hhc', 'hho'].includes(p.d), k = p.d === 'kick', depth = cym ? 4 : k ? 0 : p.d === 'floor' ? 46 : 30; return <g key={p.d} role="button" aria-label={DRUM_NAME[p.d]} className={`pad ${cym ? 'cym' : 'drum'} ${marks[p.d] ?? ''}`} onPointerDown={e => { e.preventDefault(); go(p.d, .85); }}>
    {!cym && !k && <path className="shell" d={`M${p.x - p.rx} ${p.y}v${depth}a${p.rx} ${p.ry} 0 0 0 ${p.rx * 2} 0v${-depth}z`}/>}{k && <ellipse className="shell" cx={p.x} cy={p.y} rx={p.rx + 7} ry={p.ry + 6}/>}{p.d === 'hho' && <path d={`M${p.x} ${p.y - 24}V${p.y + 150}`} className="stand"/>}
    <ellipse className="head" cx={p.x} cy={p.y} rx={p.rx} ry={p.ry}/>{cym && <><ellipse className="groove" cx={p.x} cy={p.y} rx={p.rx * .7} ry={p.ry * .68}/><ellipse className="bell" cx={p.x} cy={p.y - 1} rx={p.rx * .2} ry={p.ry * .28}/></>}{!cym && <ellipse className="groove" cx={p.x} cy={p.y} rx={p.rx * .55} ry={p.ry * .52}/>}
    {f?.d === p.d && <ellipse key={f.n} className="flash" cx={p.x} cy={p.y} rx={p.rx} ry={p.ry}/>}<text x={p.x} y={p.y + (cym ? p.ry + 15 : k ? 0 : 5)}>{DRUM_NAME[p.d]}</text>{keys && <text className="k" x={p.x} y={p.y + (cym ? p.ry + 28 : k ? 16 : 20)}>{p.key}</text>}</g>; })}</svg>;
}

export interface FretMark { string: number; fret: number; k: KeyMark; label?: string }
export function Fretboard({ instr, marks = [], notation = 'letters', onNote, names = false, frets = 12 }: { instr: 'bass' | 'lead'; marks?: FretMark[]; notation?: Notation; onNote?: (m: number) => void; names?: boolean; frets?: number }) {
  const T = TUNING[instr], n = T.length, max = Math.max(frets, ...marks.map(m => m.fret + 1)), W = 900, top = 16, gap = instr === 'bass' ? 34 : 25, H = top * 2 + gap * (n - 1) + 20, x0 = 46, fx = (f: number) => f <= 0 ? x0 : x0 + (W - x0 - 8) * (1 - 2 ** (-f / 14)) / (1 - 2 ** (-max / 14)), mid = (f: number) => f === 0 ? x0 - 22 : (fx(f - 1) + fx(f)) / 2, y = (s: number) => top + (n - 1 - s) * gap;
  const play = async (m: number) => { await A.wake(); screenNote(m); A.playNote(m, .9, 0, .8, instr, false); onNote?.(m); };
  return <div className="scrollx"><svg className="frets" viewBox={`0 0 ${W} ${H}`} role="group" aria-label={instr === 'bass' ? 'Bass fretboard' : 'Guitar fretboard'}><rect className="board" x={x0} y={top - 10} width={W - x0 - 8} height={gap * (n - 1) + 20} rx="3"/>
    {[3, 5, 7, 9, 12, 15, 17, 19].filter(f => f <= max).map(f => f === 12 ? <g key={f}><circle className="inlay" cx={mid(f)} cy={y(n - 1) + gap * .9} r="5"/><circle className="inlay" cx={mid(f)} cy={y(0) - gap * .9} r="5"/></g> : <circle key={f} className="inlay" cx={mid(f)} cy={(y(0) + y(n - 1)) / 2} r="5"/>)}{Array.from({ length: max + 1 }, (_, f) => <line key={f} className={f ? 'fret' : 'nut'} x1={fx(f)} x2={fx(f)} y1={top - 10} y2={top + gap * (n - 1) + 10}/>)}
    {T.map((_, s) => <line key={s} className="string" x1={x0 - 38} x2={W - 8} y1={y(s)} y2={y(s)} strokeWidth={(instr === 'bass' ? 4.4 : 3) - s * (instr === 'bass' ? .8 : .42)}/>)}{T.map((o, s) => Array.from({ length: max + 1 }, (_, f) => <g key={s + '-' + f} className="spot" onPointerDown={e => { e.preventDefault(); play(o + f); }}><rect x={f ? fx(f - 1) : 0} y={y(s) - gap / 2} width={f ? fx(f) - fx(f - 1) : x0} height={gap}/>{names && <text x={mid(f)} y={y(s) + 4}>{pcName(o + f, notation)}</text>}</g>))}
    {marks.map((m, i) => <g key={i} className={`fm ${m.k}`}><circle cx={mid(m.fret)} cy={y(m.string)} r={gap * .46}/><text x={mid(m.fret)} y={y(m.string) + 5}>{m.label ?? pcName(T[m.string] + m.fret, notation)}</text></g>)}{Array.from({ length: max }, (_, i) => i + 1).filter(f => [3, 5, 7, 9, 12, 15].includes(f)).map(f => <text key={f} className="num" x={mid(f)} y={H - 1}>{f}</text>)}</svg></div>;
}
