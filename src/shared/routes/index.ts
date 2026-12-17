export const RouteId = {
  main: 'main',
  notFound: 'notFound',
} as const;

export type RouteIdKeys = keyof typeof RouteId;

export const RouteUrl: Record<RouteIdKeys, string> = {
  [RouteId.main]: '/',
  [RouteId.notFound]: '*',
};
