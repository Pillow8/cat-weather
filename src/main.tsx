import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/app.css';
import { App } from './App';

// Kick off lazy 3D chunk loading immediately in parallel with React mount (outside SW SHELL_ASSETS).
if (typeof window !== 'undefined') {
  const preview = new URLSearchParams(window.location.search).get('preview');
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  if (preview !== 'showcase' && !reducedMotion) {
    void import('./components/pet3d/PetStage3D').catch(() => {});
  }
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((registration) => {
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') {
            void registration.update().catch(() => {});
          }
        });
      })
      .catch(() => {
        // Service worker registration failure should never block weather UI.
      });
  });
}
