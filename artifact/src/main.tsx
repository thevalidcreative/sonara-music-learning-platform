import { createRoot } from 'react-dom/client';
import { App } from './App';
import { connectCloud } from './store';
import { connectAI } from './instructor';
createRoot(document.getElementById('app')!).render(<App/>);
connectAI(); connectCloud();
