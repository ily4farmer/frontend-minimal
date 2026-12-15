import { createBrowserHistory } from 'history';

export class AppHistoryService {
  private static baseUrl: string = '/';

  private static history = createBrowserHistory({ window });

  public static getHistory() {
    return this.history;
  }

  public static normalizeBaseUrl() {
    return `${this.baseUrl.replace(/\/+$/, '')}`;
  }

  public static historyPush(url: string) {
    return `${this.normalizeBaseUrl()}/${url.replace(/^\/+/, '')}`;
  }
}
