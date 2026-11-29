import { createRoot } from 'react-dom/client';
import { App, ErrorBoundary } from './App';
import { AppProvider } from './store';
import './styles.css';
import './lightweight.css';
import './liquid-navigation.css';
import './premium-refinements.css';

const root=document.getElementById('root');
if(!root)throw Error('Evola root is missing');
createRoot(root).render(<ErrorBoundary><AppProvider><App/></AppProvider></ErrorBoundary>);
