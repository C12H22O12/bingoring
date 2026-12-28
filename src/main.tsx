import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import { router } from './app/router';
import { toast } from './components/Toast';
import { t } from './locales';
import { registerOffline } from './platform/offline';
import { loadStore, setSaveErrorHandler } from './platform/store';
import './styles/index.css';

setSaveErrorHandler(() => toast(t('store.failed')));
await loadStore();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);

if (import.meta.env.PROD) registerOffline();
