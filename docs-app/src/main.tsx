import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './styles/site-tokens.css';
import 'silica-ui/all.css';
import './theme';
import App from './App';
import './styles/global.css';

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Root mount element #root not found.');
}

const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

const { pathname, search, hash } = window.location;
// Search filters and legacy fragments can change the initial route markup.
const hasStaticLocation = rootEl.dataset.prerendered === pathname &&
  !search && (!hash || rootEl.contains(document.getElementById(hash.slice(1))));
if (hasStaticLocation) hydrateRoot(rootEl, app);
else createRoot(rootEl).render(app);
