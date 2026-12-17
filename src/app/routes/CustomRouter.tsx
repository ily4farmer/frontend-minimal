import type { BrowserHistory } from 'history';
import { type ReactNode, useLayoutEffect, useState } from 'react';
import { Router } from 'react-router';

interface CustomRouterProps {
  basename: string;
  children: ReactNode;
  history: BrowserHistory;
}

export const CustomRouter = ({ basename, children, history }: CustomRouterProps) => {
  const [state, setState] = useState(() => ({
    action: history.action,
    location: history.location,
  }));

  useLayoutEffect(() => {
    const unlisten = history.listen(setState);
    // Capture a navigation that may have occurred before subscription.
    setState({ action: history.action, location: history.location });
    return unlisten;
  }, [history]);

  return (
    <Router
      basename={basename}
      location={state.location}
      navigationType={state.action}
      navigator={history}
    >
      {children}
    </Router>
  );
};
