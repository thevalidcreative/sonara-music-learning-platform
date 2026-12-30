import { useEffect, useMemo, useRef, useState, useReducer } from 'react';
import { ArrowLeft, Eye, Play, RotateCcw, Square, Volume2, VolumeX, MessageCircle } from 'lucide-react';
import { Practice, type CoachEvent, type PMode } from '../core/practice';
import { say, verdict, type Line } from '../core/coach';
import { DRUMS, barBeats, fretPath, sliceExercise, type Drum, type Exercise } from '../core/exercise';
import { DRUM_NAME } from '../core/exercise';
import * as A from '../input/audio';
import { played, setInstrument } from '../input/hub';
import { configure, micFrame, micMode, micState } from '../input/mic';
import { camState } from '../input/camera';
import { noteName } from '../core/theory';
import { addPractice, patch, recordSession, store, useCell, useStore } from '../store';
import { focus, speak } from '../instructor';
import { go, lessonOf, practise, resolve, target } from '../nav';
import { ALL } from '../data';
import { Fretboard, Kit, Piano, rangeFor, type FretMark, type KeyMark } from '../ui/instruments';
import { Highway, Staff } from '../ui/highway';
import { CameraView, Inputs } from '../ui/camera';
import { Ring, Seg, Tempo, useFrame } from '../ui/bits';
import { Chat } from './instructor';

/** Playable instrument with the current notes marked. */
export function Stage({ ex, active, state = 'next', hide = false, run, road = true, height }: { ex: Exercise; active: number | null; state?: KeyMark; hide?: boolean; run?: Practice | null; road?: boolean; height?: number }) {
  const s = useStore(), all = useMemo(() => ex.events.flatMap(e => e.notes), [ex]), [lo, hi] = useMemo(() => rangeFor(all, innerWidth < 640 ? 10 : 15), [all]), ev = active != null && !hide ? ex.events[active] : undefined;
  const pos = () => A.demo.playing.v ? A.demo.pos() : null, hw = road ? <Highway ex={ex} run={run ?? null} demoPos={pos} lo={lo} hi={hi} notation={s.notation} hide={hide}/> : null;
  if (ex.instr === 'drums') return <div className="stage drumsS">{hw}<Kit marks={Object.fromEntries((ev?.drums ?? []).map(d => [d, state]))}/></div>;
  if (ex.instr === 'keyboard') return <div className="stage keysS">{hw}<Piano lo={lo} hi={hi} height={height ?? 'clamp(110px,24vh,190px)'} marks={Object.fromEntries((ev?.notes ?? []).map((m, i) => [m, run?.st.got.includes(m) ? 'hit' : state]))} fingers={Object.fromEntries((ev?.notes ?? []).map((m, i) => [m, ev?.fingers?.[i] ?? null]))} notation={s.notation} base={Math.min(72, Math.max(48, Math.floor((Math.min(...all) + 5) / 12) * 12))}/></div>;
  const path = fretPath(ex.events, ex.instr), mk: FretMark[] = active != null && !hide ? (path[active] ?? []).flatMap(p => p ? [{ ...p, k: state }] : []) : [];
  return <div className="stage">{hw}<Fretboard instr={ex.instr} marks={mk} notation={s.notation}/></div>;
}
/** Index of the event sounding in the demonstration. */
export function useDemoIndex(ex: Exercise) { const on = useCell(A.demo.playing), [i, set] = useState<number | null>(null); useFrame(() => { const p = A.demo.pos(); let k = -1; ex.events.forEach((e, j) => { if (e.t <= p + .02) k = j; }); set(k < 0 ? null : k); }, on); return on ? i : null; }

export function PracticeScreen() {
  const t = useCell(target), ex = useMemo(() => resolve(t), [t]);
  if (!ex) return <div className="page empty"><h1>Choose something to play</h1><p>Pick a lesson or a song, and it opens here.</p><div className="row"><button className="pri" onClick={() => go('learn')}>Browse lessons</button><button onClick={() => go('songs')}>Open the song studio</button></div></div>;
  return <Player key={JSON.stringify(t)} base={ex}/>;
}
function Player({ base }: { base: Exercise }) {
  const s = useStore(), t = target.v!, lesson = lessonOf(t), [ex, setEx] = useState(base), [mode, setMode] = useState<PMode>(t.mode ?? 'guided'), [bpm, setBpm] = useState(t.bpm ?? base.bpm), [run, setRun] = useState<Practice | null>(null), [, bump] = useReducer(x => x + 1, 0), [line, setLine] = useState<Line>({ tone: 'info', text: base.tip ?? 'Watch it once, then play it.' }), [sound, setSound] = useState(true), [chat, setChat] = useState(false), [beat, setBeat] = useState<number | null>(null), [notes, setNotes] = useState(false);
  const ref = useRef<Practice | null>(null), tr = useMemo(() => new A.Transport(), []), last = useRef(''), t0 = useRef(0), saved = useRef(false), mic = useCell(micState), cam = useCell(camState), demo = useCell(A.demo.playing), di = useDemoIndex(ex);
  const st = run?.st, phase = st?.phase ?? 'ready', active = demo ? di : run && phase !== 'done' ? (mode === 'guided' ? st!.idx : null) : 0, chords = ex.events.some(e => e.notes.length > 1);
  useEffect(() => { setInstrument(ex.instr); configure(micMode(ex.instr, chords), ex.instr); focus.set({ lesson, ex, song: t.song ? base.title : undefined }); if (A.context()) A.preload(ex.instr); }, [ex, mic.s]);
  useEffect(() => { const a = played.on(p => ref.current?.hear(p)), b = tr.onBeat.on(({ beat, at }) => setTimeout(() => setBeat(beat), Math.max(0, (at - A.now()) * 1000))); return () => { a(); b(); tr.stop(); A.demo.stop(); leave(); }; }, []);
  const leave = () => { if (t0.current) { addPractice(Math.min(1800, (Date.now() - t0.current) / 1000)); t0.current = 0; } };
  useFrame(() => { const p = ref.current; if (p && ['running', 'countin'].includes(p.st.phase)) p.tick(A.now(), mic.s === 'on' ? .45 : .12); }, phase === 'running' || phase === 'countin');
  const coach = (e: CoachEvent) => { const l = say(e, store.v.style, last.current); if (l) { last.current = l.text; setLine(l); if (store.v.voice && l.tone !== 'good') speak(l.text); } };
  const start = async (e = ex, b = bpm, m = mode) => {
    A.demo.stop(); tr.stop(); leave(); await A.wake(); A.preload(e.instr); saved.current = false; const p = new Practice(e, m, b, store.v.notation, coach, bump); ref.current = p; t0.current = Date.now(); last.current = '';
    const open = micState.v.s === 'on' && !store.v.headphones; // speakers would feed the click back into the microphone
    const at = m === 'guided' ? 0 : await tr.play(b, { countIn: e.bar, bar: e.bar, click: sound ? (open ? k => k < 0 : true) : false, len: barBeats(e) }); p.begin(A.now(), at); setRun(p);
  };
  const stop = () => { tr.stop(); A.demo.stop(); leave(); ref.current = null; setRun(null); setBeat(null); setLine({ tone: 'info', text: base.tip ?? 'Ready when you are.' }); };
  const show = () => { tr.stop(); leave(); ref.current = null; setRun(null); A.playExercise(ex, bpm); };
  useEffect(() => { if (phase === 'paused') { tr.stop(); leave(); } if (phase !== 'done' || saved.current || !st?.report) return; saved.current = true; tr.stop(); const r = st.report, src = [...new Set(st.heard.map(p => p.src))].join('+') || 'none', heard = st.heard.length > 0, sec = (Date.now() - t0.current) / 1000; leave(); focus.set({ ...focus.v, report: { r, mode, bpm, src } });
    // A take with no input is not a performance, so it is shown but never recorded.
    if (heard) { recordSession({ id: Date.now().toString(36), at: Date.now(), instr: ex.instr, ex: base.id, lesson: t.lesson, title: ex.title, mode, skill: ex.skill ?? 'notes', bpm, full: base.bpm, sec, src, scores: r.scores, miss: r.mistakes.slice(0, 8), dev: r.meanDev, sd: r.sdDev }); if (lesson && mode === 'assessment' && ex === base && bpm >= base.bpm * .95 && r.scores.overall >= lesson.pass) patch(q => ({ done: { ...q.done, [lesson.id]: { at: q.done[lesson.id]?.at ?? Date.now(), best: Math.max(r.scores.overall, q.done[lesson.id]?.best ?? 0) } } })); }
    const v = verdict(r, mode, store.v.style, ex.instr === 'drums'); setLine({ tone: r.scores.overall >= 80 ? 'good' : 'info', text: v.join(' ') }); if (store.v.voice) speak(v.join(' ')); }, [phase]);
  const trouble = () => { const i = ref.current?.st.idx ?? 0, k = mode === 'guided' ? i : Object.entries(st?.marks ?? {}).filter(([, m]) => m === 'missed').map(([x]) => Number(x)).at(-1) ?? 0, a = Math.floor(ex.events[Math.min(k, ex.events.length - 1)].t / ex.bar) * ex.bar; const e = sliceExercise(ex, a, a + ex.bar); if (e.events.length) { setEx(e); setBpm(Math.max(40, Math.round(bpm * .75))); setMode('guided'); start(e, Math.max(40, Math.round(bpm * .75)), 'guided'); } };
  const heard = st?.heard.at(-1), nextTxt = run && mode === 'guided' && phase === 'running' && st!.idx < ex.events.length ? run.name(ex.events[st!.idx]) : null, total = ex.events.length, prog = run ? (mode === 'guided' ? st!.idx : Object.keys(st!.marks).length) / total : 0, attempted = st ? (mode === 'guided' ? st.idx : st.hits + st.wrong + st.missed) : 0, livePct = attempted ? Math.round(st!.hits / attempted * 100) : null;
  return <div className={`practice ${chat ? 'chatting' : ''}`}>
    <header><button className="ghost icon" aria-label="Back" onClick={() => go(lesson ? 'lesson-' + lesson.id : t.song ? 'songs' : 'home')}><ArrowLeft size={20}/></button><div className="ttl"><h1>{ex.title}</h1><p>{lesson?.title ?? (t.song ? 'Song studio' : 'Practice')}{ex !== base && <> · one bar, slowed <button className="link" onClick={() => { stop(); setEx(base); setBpm(base.bpm); }}>back to the full exercise</button></>}</p></div>
      <Seg label="Practice mode" value={mode} set={m => { stop(); setMode(m); }} opts={[['guided', 'Guided'], ['challenge', 'Challenge'], ['assessment', 'Assessment']]}/><Tempo id="bpm" v={bpm} set={n => { setBpm(n); if (run && mode !== 'guided') stop(); }}/><button className="ghost icon" aria-pressed={sound} aria-label={sound ? 'Metronome sound on' : 'Metronome sound off'} onClick={() => setSound(!sound)}>{sound ? <Volume2 size={19}/> : <VolumeX size={19}/>}</button></header>
    <div className="prog"><i style={{ width: `${prog * 100}%` }}/></div>
    <section className="arena">{phase === 'done' && st?.report ? <ReportCard p={run!} onAgain={() => start()} onSlow={() => { const b = Math.max(40, Math.round(bpm * .8)); setBpm(b); start(ex, b); }} base={base} next={() => { const i = lesson?.ex.findIndex(e => e.id === base.id) ?? -1; if (lesson && mode === 'guided') practise({ ...t, mode: 'assessment', bpm: undefined }); else if (lesson && i >= 0 && i < lesson.ex.length - 1) practise({ ex: lesson.ex[i + 1].id, lesson: lesson.id }); else if (lesson) { const n = ALL[ALL.indexOf(lesson) + 1]; go(n && n.instr === lesson.instr ? 'lesson-' + n.id : 'learn'); } else go('songs'); }}/> :
      <>{notes ? <div className="notewrap"><Staff ex={ex} notation={s.notation} at={active ?? undefined}/></div> : null}<Stage ex={ex} active={active} hide={mode === 'challenge' && !!run && !demo} run={run} road={!notes}/></>}
      {phase === 'countin' && beat != null && beat < 0 && <div className="count" key={beat}>{ex.bar + beat + 1}</div>}
      {phase === 'paused' && <div className="pausebox" role="dialog" aria-label="Paused"><h2>Let's make this easier</h2><p>{line.text}</p><div className="row"><button className="pri" onClick={trouble}>Just this bar, slower</button><button onClick={show}><Eye size={17}/>Show me</button><button onClick={() => { const b = Math.max(40, Math.round(bpm * .75)); setBpm(b); start(ex, b); }}>Restart at {Math.max(40, Math.round(bpm * .75))} BPM</button>{mode === 'guided' && <button className="ghost" onClick={() => { t0.current = Date.now(); run!.resume(); }}>Keep trying</button>}</div></div>}</section>
    <aside><div className={`coach ${line.tone}`} role="status" aria-live="polite">{nextTxt && <p className="nxt">Play <b>{nextTxt}</b></p>}<p>{line.text}</p></div>
      <div className="nums"><div><b>{livePct ?? '–'}{livePct != null && <small>%</small>}</b><span>so far</span></div><div><b className="blue">{heard ? heard.midi != null ? noteName(heard.midi, s.notation) : DRUM_NAME[heard.drum!] : '–'}</b><span>{heard ? `heard, ${heard.conf}` : 'last heard'}</span></div><div><b>{st?.lastDev != null ? `${st.lastDev > 0 ? '+' : ''}${Math.round(st.lastDev * 1000)}` : '–'}</b><span>ms from beat</span></div></div>
      <Inputs instr={ex.instr}/>{mic.s !== 'on' && mic.msg && <p className="note">{mic.msg}</p>}{(cam.s === 'on' || cam.msg) && <CameraView instr={ex.instr} target={active != null ? ex.events[active]?.notes ?? [] : []}/>}
      {chat && <div className="chatbox"><Chat compact/></div>}</aside>
    <footer>{run && phase !== 'done' ? <button className="pri big" onClick={stop}><Square size={18}/>Stop</button> : <button className="pri big" onClick={() => start()}>{phase === 'done' ? <RotateCcw size={18}/> : <Play size={18}/>}{phase === 'done' ? 'Play again' : mode === 'guided' ? 'Start' : 'Count me in'}</button>}<button onClick={() => demo ? A.demo.stop() : show()}>{demo ? <><Square size={16}/>Stop demo</> : <><Eye size={17}/>Show me</>}</button><button aria-pressed={notes} onClick={() => setNotes(!notes)}>{notes ? 'Note road' : 'Notation'}</button><Beats bar={ex.bar} beat={phase === 'ready' || mode === 'guided' ? null : beat}/><button aria-pressed={chat} onClick={() => setChat(!chat)}><MessageCircle size={17}/>Ask</button></footer>
  </div>;
}
export const Beats = ({ bar, beat }: { bar: number; beat: number | null }) => <span className="beats" aria-hidden>{Array.from({ length: bar }, (_, i) => <i key={i} className={beat != null && ((beat % bar) + bar) % bar === i ? 'on' : ''}/>)}</span>;
function ReportCard({ p, onAgain, onSlow, next, base }: { p: Practice; onAgain: () => void; onSlow: () => void; next: () => void; base: Exercise }) {
  const s = useStore(), r = p.st.report!, sc = r.scores, lesson = lessonOf(target.v), heard = p.st.heard.length > 0, passed = lesson && p.mode === 'assessment' && sc.overall >= lesson.pass && p.bpm >= base.bpm * .95, bars: [string, number | null][] = [['Notes', sc.notes], ['Pitch', sc.pitch], ['Timing', sc.timing], ['Consistency', sc.rhythm], ['Completion', sc.completion]];
  if (!heard) return <div className="report"><h2>Nothing was heard</h2><p>There is no score for this take. Turn on the microphone, connect MIDI, or play the on-screen instrument, and check that the level meter moves.</p><div className="row"><button className="pri" onClick={onAgain}>Try again</button><button onClick={() => go('setup')}>Check setup</button></div></div>;
  return <div className="report"><div className="rtop"><Ring v={sc.overall / 100} size={132}><span className="huge">{sc.overall}</span></Ring><div><h2>{passed ? 'Lesson passed' : sc.overall >= 85 ? 'Strong take' : sc.overall >= 65 ? 'Getting there' : 'Keep building'}</h2>{verdict(r, p.mode, s.style, p.drums).slice(1).map(v => <p key={v}>{v}</p>)}{lesson && p.mode === 'assessment' && !passed && <p className="mute">{sc.overall >= lesson.pass ? `Pass at the full ${base.bpm} BPM to complete the lesson.` : `${lesson.pass}% passes this lesson.`}</p>}</div></div>
    <div className="bars">{bars.map(([k, v]) => <div key={k}><span>{k}</span><i><b style={{ width: `${v ?? 0}%` }}/></i><em>{v == null ? 'not scored' : `${v}%`}</em></div>)}</div>
    {r.results.length > 0 && p.mode !== 'guided' && <Strip p={p}/>}<details><summary>How this was scored</summary>{r.explain.map(x => <p key={x}>{x}</p>)}<p>Input: {[...new Set(p.st.heard.map(h => h.src))].join(', ')}. {p.st.heard.filter(h => h.conf === 'confirmed').length} confirmed, {p.st.heard.filter(h => h.conf === 'estimated').length} estimated and {p.st.heard.filter(h => h.conf === 'uncertain').length} uncertain detections. Uncertain ones never count against you.</p></details>
    <div className="row"><button className="pri" onClick={next}>{lesson ? (p.mode === 'guided' ? 'Take the assessment' : 'Next') : 'Back to songs'}</button><button onClick={onAgain}>Again</button>{p.mode !== 'guided' && <button onClick={onSlow}>20% slower</button>}</div></div>;
}
/** Where every note landed against the beat. */
function Strip({ p }: { p: Practice }) { const r = p.st.report!, lim = (r.tol + .025) * 1000; return <figure className="strip"><figcaption>Each note against the beat <small>early above, late below, range ±{Math.round(lim)} ms</small></figcaption><div><hr/>{r.results.slice(0, 96).map((n, i) => { const d = (n.dev ?? 0) * 1000; return <i key={i} className={n.outcome} title={`${typeof n.want === 'number' ? noteName(n.want) : n.want}: ${n.outcome}${n.dev != null ? `, ${Math.round(d)} ms` : ''}`} style={{ top: `${50 + Math.max(-48, Math.min(48, d / lim * 48))}%`, left: `${(i + .5) / Math.min(96, r.results.length) * 100}%` }}/>; })}</div></figure>; }
