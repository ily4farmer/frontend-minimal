export const RouteId = {
  main: 'main',
  register: 'register',
  notFound: 'notFound',
} as const;

export type RouteIdKeys = keyof typeof RouteId;

export const RouteUrl: Record<RouteIdKeys, string> = {
  [RouteId.main]: '/',
  [RouteId.register]: 'register',
  [RouteId.notFound]: '*',
};
