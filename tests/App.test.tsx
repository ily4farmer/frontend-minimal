import { act, cleanup, render, screen } from '@testing-library/react';
import { createBrowserHistory } from 'history';
import { afterEach, expect, it } from 'vitest';
import { App } from '@/app/App';

afterEach(() => {
  cleanup();
  window.history.replaceState(null, '', '/');
});

it('renders the neutral home and handles navigation under the supplied basename', () => {
  const baseURL = '/parent/minimal';
  window.history.replaceState(null, '', baseURL);
  const history = createBrowserHistory();

  render(<App baseURL={baseURL} history={history} />);

  expect(screen.getByRole('heading', { name: 'Шаблон микрофронтенда' })).toBeDefined();
  expect(screen.queryByRole('form')).toBeNull();

  act(() => history.push(`${baseURL}/unknown`));

  expect(screen.getByText('Страница не найдена')).toBeDefined();
  expect(screen.getByRole('link', { name: 'Вернуться на главную' }).getAttribute('href')).toBe(
    baseURL,
  );
});
