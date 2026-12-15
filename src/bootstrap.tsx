import { createRoot } from 'react-dom/client';
import { App } from './app/App';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Не найден элемент #root');

const baseURL = /^\/auth(?:\/|$)/i.test(location.pathname) ? '/auth' : '/';
createRoot(rootElement).render(<App baseURL={baseURL} />);
