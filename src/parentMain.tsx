import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { ParentSimulatorApp } from './apps/ParentSimulatorApp';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ParentSimulatorApp />
  </StrictMode>
);
