import { createRoot } from 'react-dom/client';
import '@fontsource/pinyon-script/latin-400.css';
import '@fontsource/great-vibes/latin-400.css';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource/cormorant-garamond/latin-500-italic.css';
import '@fontsource/jost/latin-400.css';
import '@fontsource/jost/latin-500.css';
import '@fontsource/jost/latin-600.css';
import '@fontsource/amita/devanagari-400.css';
import '@fontsource/amita/devanagari-700.css';
import App from './App.jsx';
import './card.css';
import './styles.css';

createRoot(document.getElementById('root')).render(<App />);

/* test hook: ?audiotest renders the music offline so it can be checked without speakers */
if (new URLSearchParams(window.location.search).has('audiotest')) import('./lib/sound.js').then(m => { window.__skAudio = m; });
