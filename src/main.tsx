import React from 'react';
import ReactDOM from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import { captureEarlyInstallPrompt } from './hooks/usePWAInstall';
import './styles.css';

// Capture beforeinstallprompt before React mounts so the install action is never missed.
captureEarlyInstallPrompt();

// Workbox service worker with auto-update: precaches the app shell so the
// calculator works offline from the homescreen.
if ('serviceWorker' in navigator) {
  registerSW({
    immediate: true,
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      // Check for updates hourly while the app stays open on a job site.
      window.setInterval(() => {
        registration.update().catch(() => {
          // Ignore transient offline update check errors.
        });
      }, 60 * 60 * 1000);
    },
    onRegisterError(error) {
      console.warn('Service worker registration failed:', error);
    },
  });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
