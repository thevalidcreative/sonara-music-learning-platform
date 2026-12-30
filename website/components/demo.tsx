'use client';
import { useEffect, useState } from 'react';
const W = 84, N = 15, X = (i: number) => i * W + W / 2, C = 7;
type F = { say: string; sub: string; next?: number; heard?: number; good?: number; tip: number; tone: string };
const FRAMES: F[] = [
  { say: 'Play C', sub: 'Thumb on the white key left of the two black keys.', next: C, tip: -1, tone: 'text-soft' },
  { say: 'Yes, that’s C', sub: 'Right on the beat.', good: C, tip: 0, tone: 'text-ok' },
  { say: 'Play E', sub: 'Skip a key and use your middle finger.', next: C + 2, tip: -1, tone: 'text-soft' },
  { say: 'That was F', sub: 'The next note is E, one key to the left. Try finger 3.', next: C + 2, heard: C + 3, tip: 3, tone: 'text-heard' },
  { say: 'Yes, that’s E', sub: 'Keep that hand shape.', good: C + 2, tip: 2, tone: 'text-ok' },
];
/* Fingertip, two joints and knuckle for each finger of the right hand, resting on C to G. */
const HAND = [0, 1, 2, 3, 4].map(i => { const x = X(C + i), kx = X(C + 1) - 6 + i * 46, ky = [452, 372, 356, 364, 392][i], ty = [306, 226, 204, 218, 262][i]; return [[x, ty], [x + (kx - x) * .28, ty + (ky - ty) * .3], [x + (kx - x) * .62, ty + (ky - ty) * .62], [kx, ky]]; });
const WRIST = [X(C + 2) + 44, 560], path = (p: number[][]) => 'M' + p.map(q => q.join(' ')).join('L');
export function Demo() {
  const [i, set] = useState(3), [on, setOn] = useState(false), f = FRAMES[i];
  useEffect(() => setOn(!matchMedia('(prefers-reduced-motion: reduce)').matches), []);
  useEffect(() => { if (!on) return; const t = setTimeout(() => set((i + 1) % FRAMES.length), i === 3 ? 3600 : 2100); return () => clearTimeout(t); }, [i, on]);
  const fill = (k: number, d: string) => k === f.heard ? '#6cb6ff' : k === f.good ? '#8fd3a8' : k === f.next ? '#9b7bff' : d;
  return <figure className="overflow-hidden border-y border-rule bg-[#1a1a20]"><div className="wrap flex min-h-[104px] flex-wrap items-center justify-between gap-x-8 gap-y-2 py-4"><div aria-hidden><p className={`text-[26px] font-semibold leading-tight tracking-tight ${f.tone}`}>{f.say}</p><p className="text-mute">{f.sub}</p></div><div className="flex items-center gap-5 text-[15px] text-mute"><span className="flex items-center gap-2"><i className="size-3 rounded-sm bg-play"/>To play</span><span className="flex items-center gap-2"><i className="size-3 rounded-sm bg-heard"/>Heard</span><button className="min-h-11 underline underline-offset-4 hover:text-soft" onClick={() => setOn(!on)}>{on ? 'Pause' : 'Play'} illustration</button></div></div>
    <svg viewBox={`0 0 ${N * W} 560`} className="relative left-1/2 block h-[340px] w-auto max-w-none -translate-x-[62%] sm:h-[420px] sm:-translate-x-1/2 xl:h-auto xl:w-full" role="img" aria-label="Illustration: a right hand plays F on a keyboard where E was expected. SONARA marks E as the note to play and F as the note it heard.">
      <rect width={N * W} height="560" fill="#1a1a20"/>{Array.from({ length: N }, (_, k) => <g key={k}><path d={`M${k * W + 1} 0h${W - 2}v352q0 9-9 9h${-(W - 20)}q-9 0-9-9z`} fill={fill(k, '#efedf3')}/><path d={`M${k * W + 1} 346h${W - 2}v6q0 9-9 9h${-(W - 20)}q-9 0-9-9z`} fill="#0002"/></g>)}{Array.from({ length: N - 1 }, (_, k) => [0, 1, 3, 4, 5].includes(k % 7) && <g key={k}><rect x={(k + 1) * W - 24} width="48" height="196" rx="5" fill="#101014"/><rect x={(k + 1) * W - 18} width="36" height="180" rx="4" fill="#26262e"/></g>)}
      <g className="hand"><path d={`M${WRIST[0]} 520L${WRIST[0] + 60} 700`} stroke="#2c2a36" strokeWidth="190"/><path d={path([[HAND[1][3][0], 408], [HAND[4][3][0] - 6, 424], [WRIST[0] + 12, 540], [WRIST[0] - 30, 520]]) + 'z'} stroke="#a77f6c" strokeWidth="76" style={{ fill: '#a77f6c' }}/>{HAND.map((p, k) => <g key={k} style={{ transform: f.tip === k ? 'translateY(7px)' : 'translateY(-3px)' }}><path d={path(k ? [...p, [p[3][0], 420]] : [...p, [WRIST[0] - 34, 500]])} stroke={['#9d7563', '#ad8571', '#b38b77', '#ad8571', '#a47c69'][k]} strokeWidth={k === 0 ? 50 : k === 4 ? 38 : 45}/><path d={`M${p[0][0] - 9} ${p[0][1] - 9}q9-9 18 0v13h-18z`} style={{ fill: '#dcbfb2' }}/>
        <path d={path([...p, WRIST])} stroke="#fff" strokeOpacity=".85" strokeWidth="2.5"/>{p.map((q, j) => <circle key={j} cx={q[0]} cy={q[1]} r={j ? 5 : 8} fill={j ? '#fff' : '#9b7bff'} stroke="#fff" strokeWidth="2"/>)}</g>)}</g></svg>
    <figcaption className="wrap py-3 text-[15px] text-mute">Illustration of a lesson in Guided mode, not a recording.</figcaption></figure>;
}
