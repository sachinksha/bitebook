import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './App.css';
import BiteBook from './App';
import { AuthProvider } from './context/AuthProvider';
import ThemeProvider from './context/ThemeProvider';
import { Analytics } from '@vercel/analytics/react';


const rootElement = document.getElementById('root');
if (rootElement == null) {
  throw new Error('Root element #root not found in DOM');
}

createRoot(rootElement).render(
  <StrictMode>
    <AuthProvider>
      <ThemeProvider>
        <BiteBook />
          <Analytics />
      </ThemeProvider>
    </AuthProvider>
  </StrictMode>,
);
