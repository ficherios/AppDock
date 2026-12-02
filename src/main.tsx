import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { handleAuthCallback } from '@netlify/identity';
import App from './App';
import './styles.css';

async function startApp() {
  try {
    const result = await handleAuthCallback();

    if (result?.type === 'recovery') {
      window.location.hash = '#/reset-password';
    }
  } catch (error) {
    console.error('Ошибка подтверждения:', error);
  }

  createRoot(document.getElementById('root')!).render(
    <HashRouter>
      <App />
    </HashRouter>
  );
}


void startApp();
