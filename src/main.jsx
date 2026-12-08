import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

// Vendor CSS (needed globally: Bootstrap components render in portals on <body>)
import 'bootstrap/dist/css/bootstrap.rtl.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'leaflet/dist/leaflet.css';

// App CSS: tailwind first, then the shell, then each section scoped to its own wrapper
import './styles/tailwind.css';
import './styles/shell.css';
import './styles/depi.css';
import './styles/explore.css';
import './styles/slots.css';
import './styles/split.css';
import './styles/owner.css';
import './styles/theme.css';

import App from './App.jsx';
import { initTheme } from './theme.js';

// الثيم بيتقرأ ويتطبق قبل أول رسم
initTheme();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
