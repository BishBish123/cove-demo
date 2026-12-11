import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { LauncherApp } from './apps/LauncherApp';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LauncherApp />
  </StrictMode>
);
