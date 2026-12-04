import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

const rawApiUrl = import.meta.env.VITE_API_URL;
if (rawApiUrl) {
  const cleanBase = rawApiUrl.replace(/\/api\/listings\/?$/, '').replace(/\/$/, '');
  const originalFetch = window.fetch.bind(window);
  window.fetch = (url, options) => {
    const nextUrl =
      typeof url === 'string' && url.startsWith('http://localhost:5000')
        ? url.replace('http://localhost:5000', cleanBase)
        : url;
    return originalFetch(nextUrl, options);
  };
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);