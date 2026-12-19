// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { createBrowserHistory } from 'history';
import { afterEach, expect, test } from 'vitest';
import { App } from '@/app/App';

const originalUrl = window.location.href;
const originalState = window.history.state;

afterEach(() => {
  cleanup();
  window.history.replaceState(originalState, '', originalUrl);
});

test('открывает стартовую страницу по полному пути микрофронтенда', () => {
  window.history.replaceState(null, '', '/workspace/minimal/');
  const history = createBrowserHistory();

  render(<App baseURL="/workspace/minimal" history={history} />);

  expect(
    screen.getByRole('heading', { level: 1, name: 'Стартовая страница' }).closest('main'),
  ).not.toBeNull();
});
