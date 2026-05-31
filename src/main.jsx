/**
 * main.jsx — Application Entry Point
 *
 * REACT 19 CHANGE: createRoot API is unchanged but React 19 ships
 * with improved hydration, better error messages, and automatic
 * batching is now ON by default (was opt-in in React 18 via createRoot).
 *
 * StrictMode is intentionally kept — in React 19 it double-invokes
 * effects in development to surface bugs, same as React 18.
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
