import React from 'react';
import ReactDOM from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/theme.css';
import './styles/orb.css';
import './styles/landing.css';
import './styles/app.css';
import App from './App';
import { applyPreferences, readCachedPreferences } from './lib/preferences';

// Apply the last used appearance before the first paint to avoid a theme flash.
applyPreferences(readCachedPreferences());

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
