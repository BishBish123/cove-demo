import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { ChildSimulatorApp } from './apps/ChildSimulatorApp';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ChildSimulatorApp />
  </StrictMode>
);
