import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/index.css';
import '@suppenstudios/ui/tokens.css';
import '@suppenstudios/ui/primitives.css';
import '@suppenstudios/ui/overlay.css';
import '@suppenstudios/ui/feedback.css';
import '@suppenstudios/ui/layout.css';
import '@suppenstudios/ui/themes/cinema-dark.css';
import '@suppenstudios/ui/themes/editorial-riso/fonts.css';
import App from './App.js';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
