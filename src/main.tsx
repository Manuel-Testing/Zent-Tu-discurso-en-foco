import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {ErrorBoundary} from './components/ErrorBoundary';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);

// PWA offline: registra el Service Worker solo en producción (en desarrollo
// interferiría con el HMR de Vite). jsdom y navegadores sin SW lo ignoran.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {
      // Sin Service Worker la app sigue funcionando online igual que siempre.
    });
  });
}
