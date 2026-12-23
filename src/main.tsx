import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import { isEnPathname, isZhPathname } from './core/i18n/i18nService.ts';
import { triggerSafeReloadOnce } from './core/ui/ErrorBoundary.tsx';
import { installErrorReporter } from './core/utils/errorReporter.ts';
import { runStorageMigrations } from './core/utils/storageSchema.ts';
import './index.css';

installErrorReporter();

window.addEventListener('vite:preloadError', (event) => {
  if (triggerSafeReloadOnce()) {
    event.preventDefault();
  }
});

runStorageMigrations();

const routerBasename = isZhPathname() ? '/zh' : isEnPathname() ? '/en' : '/';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={routerBasename}>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
