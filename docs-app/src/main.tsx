import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './styles/site-tokens.css';
import 'silica-ui/tokens.css';
import { registerAll } from './components/silicaBindings';
import App from './App';
import { ThemeProvider } from './context/ThemeContext';
import './styles/global.css';

registerAll();

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Root mount element #root not found.');
}

createRoot(rootEl).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>
);
