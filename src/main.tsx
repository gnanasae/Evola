import { createRoot } from 'react-dom/client';
import { App, ErrorBoundary } from './App';
import { AppLock } from './AppLock';
import { AppProvider } from './store';
import './styles.css';
import './lightweight.css';
import './liquid-navigation.css';
import './premium-refinements.css';
import './home-overview-alignment.css';
import './navigation-transition.css';
import './settings-redesign.css';
import './app-lock-redesign.css';
import { waitForStartupFont } from './startup-font.js';

const root=document.getElementById('root');
if(!root)throw Error('Evola root is missing');
const appRoot=createRoot(root);
// Avoid displaying fallback text and then visibly replacing it on cold launches.
void waitForStartupFont(document.fonts).then(()=>appRoot.render(<ErrorBoundary><AppLock><AppProvider><App/></AppProvider></AppLock></ErrorBoundary>));
