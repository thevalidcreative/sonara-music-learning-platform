import { Component, useEffect, useState, type ReactNode } from 'react';
import { BookOpen, ChartLine, House, Mic, MicOff, Camera, CameraOff, Music, Settings2, Wrench, MessageCircle, X, Ellipsis } from 'lucide-react';
import { go, route } from './nav';
import { store, useCell, useStore } from './store';
import { Logo } from './ui/bits';
import { micState, startMic, stopMic } from './input/mic';
import { camState, startCam, stopCam } from './input/camera';
import { Home, Learn, LessonScreen } from './screens/learn';
import { PracticeScreen } from './screens/practice';
import { InstructorScreen } from './screens/instructor';
import { Songs } from './screens/songs';
import { Tools } from './screens/tools';
import { Progress } from './screens/progress';
import { Setup } from './screens/setup';
import { Onboarding } from './screens/onboarding';
const NAV = [['home', 'Home', House], ['learn', 'Learn', BookOpen], ['songs', 'Songs', Music], ['instructor', 'Instructor', MessageCircle], ['tools', 'Tools', Wrench], ['progress', 'Progress', ChartLine], ['setup', 'Setup', Settings2]] as const;
export const SITE = 'https://sonara.thevalidcreative.com';
class Guard extends Component<{ children: ReactNode; k: string }, { e: Error | null }> { state = { e: null as Error | null }; static getDerivedStateFromError(e: Error) { return { e }; } componentDidUpdate(p: { k: string }) { if (p.k !== this.props.k && this.state.e) this.setState({ e: null }); } render() { return this.state.e ? <div className="page empty"><h1>This screen stopped working</h1><p>Your progress is safe. {this.state.e.message}</p><button className="pri" onClick={() => this.setState({ e: null })}>Try again</button></div> : this.props.children; } }
/** Allowing access reloads the page, so offer to pick up where the person left off. */
function Resume() { const age = (k: string) => { try { return Date.now() - Number(sessionStorage.getItem('sonara.' + k) ?? 0) < 9e4; } catch { return false; } }, [w, set] = useState(() => ({ mic: age('wantMic'), cam: age('wantCam') })), m = useCell(micState), c = useCell(camState); const mic = w.mic && m.s === 'off', cam = w.cam && c.s === 'off'; if (!mic && !cam) return null; const what = mic && cam ? 'microphone and camera' : mic ? 'microphone' : 'camera'; return <div className="toast" role="status"><span>The page reloaded after your permission.</span><button className="pri" onClick={async () => { set({ mic: false, cam: false }); if (mic) await startMic(); if (cam) await startCam(); }}>Turn on {what}</button><button className="ghost icon" aria-label="Dismiss" onClick={() => set({ mic: false, cam: false })}><X size={17}/></button></div>; }
function Live() { const m = useCell(micState), c = useCell(camState); return <div className="live2">{m.s === 'on' && <button onClick={stopMic} aria-label="Microphone on. Turn off"><Mic size={17}/><i/></button>}{c.s === 'on' && <button onClick={stopCam} aria-label="Camera on. Turn off"><Camera size={17}/><i/></button>}</div>; }
export function App() {
  const s = useStore(), r = useCell(route), [more, setMore] = useState(false), full = r === 'practice'; useEffect(() => setMore(false), [r]);
  if (!s.onboarded) return <Guard k="ob"><Resume/><Onboarding/></Guard>;
  const at = r.startsWith('lesson-') ? 'learn' : r, body = r.startsWith('lesson-') ? <LessonScreen key={r} id={r.slice(7)}/> : r === 'learn' ? <Learn/> : r === 'songs' ? <Songs/> : r === 'instructor' ? <InstructorScreen/> : r === 'tools' ? <Tools/> : r === 'progress' ? <Progress/> : r === 'setup' ? <Setup/> : r === 'practice' ? <PracticeScreen/> : <Home/>;
  return <div className={`app ${full ? 'full' : ''}`}><Resume/>{!full && <nav className="side" aria-label="Main"><a className="brand" href="#home" onClick={e => { e.preventDefault(); go('home'); }}><Logo/><span>SONARA</span></a>{NAV.map(([id, n, I], i) => <button key={id} className={i > 3 ? 'xtra' : ''} aria-current={at === id ? 'page' : undefined} onClick={() => go(id)}><I size={20}/><span>{n}</span></button>)}<button className="moreb" aria-expanded={more} onClick={() => setMore(!more)}><Ellipsis size={20}/><span>More</span></button><Live/><a className="site" href={SITE} target="_blank" rel="noopener noreferrer">Official website</a></nav>}{more && !full && <div className="sheet">{NAV.slice(4).map(([id, n, I]) => <button key={id} onClick={() => go(id)}><I size={20}/>{n}</button>)}<a href={SITE} target="_blank" rel="noopener noreferrer">Official website</a></div>}<main><Guard k={r}>{body}</Guard></main></div>;
}
void store; void MicOff; void CameraOff;
