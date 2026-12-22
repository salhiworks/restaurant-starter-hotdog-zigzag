/// <reference types="@profitstudio/restaurant-engine/vite-env" />
/// <reference types="vite/client" />
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Besley is a Clarendon, the letter of old shop boards and shipping crates, at its heaviest for names and
// headings. Chivo sets everything that is read. Both are OFL and served from this website.
import '@fontsource-variable/besley/index.css';
import '@fontsource-variable/chivo/index.css';
import { App } from './App';
import './styles.css';

createRoot(document.getElementById('root') as HTMLElement).render(<StrictMode><App /></StrictMode>);
