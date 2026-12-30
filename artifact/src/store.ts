import { useSyncExternalStore } from 'react';
import { Cell } from './core/bus';
import type { Instrument, Skill } from './core/exercise';
import type { Report } from './core/evaluate';
import type { Notation } from './core/theory';
import type { DrumProfile } from './core/dsp';
import type { KeyCal, Zone } from './core/vision';
import { LESSONS, lessonById, type Level, type Lesson } from './data';

export type Style = 'patient' | 'professional' | 'challenging';
export type PMode = 'guided' | 'challenge' | 'assessment';
export interface Session { id: string; at: number; instr: Instrument; ex: string; lesson?: string; title: string; mode: PMode; skill: Skill; bpm: number; full: number; sec: number; src: string; scores: Report['scores']; miss: { want: string; got: string; n: number }[]; dev: number | null; sd: number | null }
export interface EarStat { right: number; total: number }
export interface Saved {
  v: 1; onboarded: boolean; obStep: number; name: string; instr: Instrument; level: Level; style: Style; goalMin: number; notation: Notation; created: number; updated: number;
  done: Record<string, { at: number; best: number }>; opened: Record<string, number>; sessions: Session[]; days: Record<string, number>; ear: Record<string, EarStat>; placement?: { at: number; score: number; of: number }; start?: string;
  headphones: boolean; latency: number | null; sens: number; floorDb: number | null; micId: string; camId: string; camView: 'normal' | 'rotate' | 'mirror'; swapHands: boolean; overlay: boolean;
  keyCal: KeyCal | null; zones: Zone[] | null; kit: DrumProfile; autoCoach: boolean; voice: boolean; wantMic: boolean; wantCam: boolean;
  chat: { role: 'user' | 'assistant'; content: string }[]; custom: CustomEx[]; volume: number;
}
export interface CustomEx { id: string; title: string; instr: Instrument; bpm: number; notes?: string; grid?: Record<string, string>; tip?: string; at: number }
export const fresh = (): Saved => ({ v: 1, onboarded: false, obStep: 0, name: '', instr: 'keyboard', level: 1, style: 'patient', goalMin: 15, notation: 'letters', created: Date.now(), updated: 0, done: {}, opened: {}, sessions: [], days: {}, ear: {}, headphones: false, latency: null, sens: .5, floorDb: null, micId: '', camId: '', camView: 'normal', swapHands: false, overlay: true, keyCal: null, zones: null, kit: {}, autoCoach: false, voice: false, wantMic: false, wantCam: false, chat: [], custom: [], volume: .8 });
const KEY = 'sonara.v1';
export type Persist = 'account' | 'browser' | 'session';
export const persist = new Cell<Persist>('session');
const load = (): Saved => { try { const s = localStorage.getItem(KEY); localStorage.setItem(KEY + '.probe', '1'); persist.v = 'browser'; if (s) return { ...fresh(), ...JSON.parse(s) }; } catch { /* storage blocked: session only */ } return fresh(); };
export const store = new Cell<Saved>(load());
let timer = 0, cloud: { set: (s: Saved) => Promise<void> } | null = null, cloudTimer = 0;
const write = () => { try { localStorage.setItem(KEY, JSON.stringify(store.v)); } catch { if (persist.v === 'browser') persist.set('session'); } };
export function patch(p: Partial<Saved> | ((s: Saved) => Partial<Saved>)) {
  store.set(s => ({ ...s, ...(typeof p === 'function' ? p(s) : p), updated: Date.now() }));
  clearTimeout(timer); timer = window.setTimeout(write, 150);
  if (cloud) { clearTimeout(cloudTimer); cloudTimer = window.setTimeout(pushCloud, 2500); }
}
/** Write now, before something that may reload the page (a permission grant does). */
export const flush = () => { clearTimeout(timer); write(); };
window.addEventListener('pagehide', flush);
/** Combine two copies without losing practice from either. */
export function merge(a: Saved, b: Saved): Saved {
  const n = a.updated >= b.updated ? a : b, o = n === a ? b : a, done = { ...o.done };
  for (const [k, v] of Object.entries(n.done)) done[k] = done[k] ? { at: Math.min(v.at, done[k].at), best: Math.max(v.best, done[k].best) } : v;
  const days = { ...o.days }; for (const [k, v] of Object.entries(n.days)) days[k] = Math.max(v, days[k] ?? 0);
  const ids = new Map([...o.sessions, ...n.sessions].map(s => [s.id, s]));
  const ear = { ...o.ear }; for (const [k, v] of Object.entries(n.ear)) if (!ear[k] || v.total >= ear[k].total) ear[k] = v;
  return { ...o, ...n, done, days, ear, sessions: [...ids.values()].sort((x, y) => x.at - y.at).slice(-400), onboarded: a.onboarded || b.onboarded };
}
let busy = false, dirty = false;
async function pushCloud() { if (!cloud) return; if (busy) { dirty = true; return; } busy = true; try { await cloud.set(store.v); persist.set('account'); } catch { persist.set('browser'); } busy = false; if (dirty) { dirty = false; pushCloud(); } }
/** Per-viewer private document in the artifact database, when the viewer has one. */
export async function connectCloud() {
  try {
    const c = (window as any).claude; if (!c?.use) return;
    const [db, user] = await Promise.all([c.use('db'), c.use('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    const ref = db.doc(`data/users/${id}/progress`), snap = await ref.get();
    // A cached "nothing there" is not proof that nothing is stored; stay on browser storage in that case.
    if (!snap.exists && snap.metadata?.fromCache) return;
    if (snap.exists) { const raw = snap.data(); const s = raw?.json ? JSON.parse(raw.json) as Saved : null; if (s?.v === 1) { store.set(merge(store.v, { ...fresh(), ...s })); write(); } }
    cloud = { set: s => ref.set({ json: JSON.stringify({ ...s, chat: s.chat.slice(-20) }), at: Date.now() }) }; persist.set('account'); if (store.v.updated) pushCloud();
  } catch { /* the browser copy is still being kept */ }
}
export function importSaved(text: string) { const s = JSON.parse(text); if (s?.v !== 1 || !Array.isArray(s.sessions)) throw new Error('That file is not a SONARA export.'); store.set(merge(store.v, { ...fresh(), ...s })); patch({}); }
export const resetAll = () => { store.set(fresh()); patch({}); flush(); };
export const useCell = <T,>(c: Cell<T>) => useSyncExternalStore(c.sub, c.get);
export const useStore = () => useCell(store);

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const addPractice = (sec: number) => { if (sec > 0) patch(s => ({ days: { ...s.days, [dayKey()]: (s.days[dayKey()] ?? 0) + sec } })); };
export function streak(days: Record<string, number>) { const d = new Date(); let n = 0; if (!(days[dayKey(d)] > 0)) d.setDate(d.getDate() - 1); while (days[dayKey(d)] > 0) { n++; d.setDate(d.getDate() - 1); } return n; }
export const recordSession = (x: Session) => patch(s => ({ sessions: [...s.sessions, x].slice(-400) }));

export const SKILL_NAME: Record<Skill, string> = { notes: 'Note finding', scales: 'Scales', chords: 'Chords', melody: 'Melody', rhythm: 'Rhythm', technique: 'Technique', coordination: 'Coordination', groove: 'Groove', improvisation: 'Improvisation' };
const avg = (a: number[]) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
/** Averages from recorded sessions only; a skill with no attempts has no score. */
export function skills(s: Saved, instr = s.instr) {
  const by = new Map<Skill, number[]>(); s.sessions.filter(x => x.instr === instr).slice(-60).forEach(x => by.set(x.skill, [...(by.get(x.skill) ?? []), x.scores.overall]));
  return [...by].map(([skill, a]) => ({ skill, avg: Math.round(avg(a.slice(-8))!), n: a.length })).sort((a, b) => a.avg - b.avg);
}
export function mistakes(s: Saved, instr = s.instr) { const m = new Map<string, { want: string; got: string; n: number }>(); s.sessions.filter(x => x.instr === instr).slice(-25).forEach(x => x.miss.forEach(k => { const id = k.want + '>' + k.got, o = m.get(id) ?? { ...k, n: 0 }; o.n += k.n; m.set(id, o); })); return [...m.values()].filter(x => x.n > 1).sort((a, b) => b.n - a.n).slice(0, 6); }
export interface Rec { lesson: Lesson; why: string }
/** Recommend from what was actually played: repair a weak lesson first, then move forward. */
export function recommend(s: Saved, instr = s.instr): Rec[] {
  const list = LESSONS[instr], out: Rec[] = [], add = (l: Lesson | undefined, why: string) => { if (l && !out.some(o => o.lesson.id === l.id)) out.push({ lesson: l, why }); };
  const last = new Map<string, Session>(); s.sessions.filter(x => x.instr === instr && x.lesson).forEach(x => last.set(x.lesson!, x));
  const weak = [...last.values()].filter(x => x.scores.overall < 60 && Date.now() - x.at < 14 * 864e5).sort((a, b) => b.at - a.at)[0];
  const startIx = Math.max(0, list.findIndex(l => s.start ? l.id === s.start : l.level >= s.level)), next = list.slice(startIx).find(l => !s.done[l.id]) ?? list.find(l => !s.done[l.id]);
  add(next, s.sessions.some(x => x.instr === instr) ? 'Next on your path' : 'Your starting point');
  if (weak) add(lessonById(weak.lesson!), `Your last take scored ${weak.scores.overall}%`);
  const sk = skills(s, instr)[0]; if (sk && sk.avg < 80) add(list.find(l => l.skill === sk.skill && !s.done[l.id] && l.level <= s.level + 1), `${SKILL_NAME[sk.skill]} averages ${sk.avg}%, your lowest skill`);
  if (next) add(list.slice(list.indexOf(next) + 1).find(l => !s.done[l.id]), 'Coming up after that'); return out.slice(0, 3);
}
