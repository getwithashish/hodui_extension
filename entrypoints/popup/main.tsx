import React from 'react';

import ReactDOM from 'react-dom/client';
import App from '@/entrypoints/popup/App.tsx';
import { ThemeProvider } from '#imports';
import '@/entrypoints/popup/style.css';
import "@/assets/tailwind.css";

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <App />
    </ThemeProvider>

  </React.StrictMode>,
);
