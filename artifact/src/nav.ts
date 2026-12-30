import { Cell } from './core/bus';
import type { Exercise } from './core/exercise';
import { sliceExercise } from './core/exercise';
import { SONGS, exerciseById, lessonById, songExercise, type PartId, type Song } from './data';
import { store, flush, type PMode } from './store';
import { toExercise } from './instructor';
import type { Instrument } from './core/exercise';
export const route = new Cell(location.hash.slice(1) || 'home');
export const go = (r: string) => { if (route.v === r) return; flush(); route.set(r); try { history.pushState(null, '', '#' + r); } catch { location.hash = r; } document.querySelector('main')?.scrollTo(0, 0); };
for (const e of ['hashchange', 'popstate']) window.addEventListener(e, () => route.set(location.hash.slice(1) || 'home'));
/** What the practice screen is working on. Survives the reload that a permission grant causes. */
export interface Target { ex: string; lesson?: string; mode?: PMode; from?: number; to?: number; song?: { id: string; part: PartId; instr: Instrument }; bpm?: number }
export const songs = new Cell<Song[]>(SONGS);
const T = 'sonara.target';
const load = (): Target | null => { try { return JSON.parse(sessionStorage.getItem(T) ?? 'null'); } catch { return null; } };
export const target = new Cell<Target | null>(load());
export function practise(t: Target) { target.set(t); try { sessionStorage.setItem(T, JSON.stringify(t)); } catch { /* kept in memory */ } go('practice'); }
export function resolve(t: Target | null): Exercise | null {
  if (!t) return null; let e: Exercise | undefined;
  try { if (t.song) { const s = songs.v.find(x => x.id === t.song!.id); if (s) e = songExercise(s, t.song.part, t.song.instr); } else if (t.ex.startsWith('custom:')) { const c = store.v.custom.find(x => 'custom:' + x.id === t.ex); if (c) e = toExercise(c); } else e = exerciseById(t.ex); } catch { return null; }
  if (!e || !e.events.length) return null; return t.from != null && t.to != null ? sliceExercise(e, t.from, t.to) : e;
}
export const lessonOf = (t: Target | null) => t?.lesson ? lessonById(t.lesson) : undefined;
