import { type BrowserHistory, createBrowserHistory } from 'history';

let standaloneHistory: BrowserHistory | undefined;

export const getStandaloneHistory = () => {
  standaloneHistory ??= createBrowserHistory();
  return standaloneHistory;
};
