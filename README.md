# Avito Frontend Auth

## Local development

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open `http://127.0.0.1:3002`. The standalone router supports `/`,
`/register`, `/auth`, and `/auth/register`. See [the ENV example](.env.example)
for `FRONTEND_PORT` and `BACKEND_DOMAIN`. Dev and preview forward `/api/*`
to the backend and strip the `/api` prefix.

```bash
pnpm build
pnpm preview
```

## Micro-frontends

Each application exports its React `App` as a default export through `src/exposes`.
The parent loads `remoteEntry.js` using `FederatedComponent` and renders the
remote component in the existing React tree. Only the standalone bootstrap
creates a React root. There is no separate mount/update/unmount protocol.

Each app owns `AppRoutes` and `CustomRouter`. A top-level standalone app creates
one browser history via `AppHistoryService.getHistory()` from the `history`
package. A routed remote receives that same instance and its full `baseURL`
through props. The history notifies all router subscribers on push, replace and
browser Back/Forward. The parent matches a route such as `auth/*`; the child
matches its own routes relative to its basename. Do not create another history
inside a routed remote. When nesting remotes, extend the parent's baseURL and
pass the same history instance again.

React and React DOM are shared as compatible singletons. **React Router must
not be shared**: each build needs its own context so its `Router` can be rendered
inside another app's React tree. Consequently this integration uses declarative
`Routes`/`Route`, not Data Router loaders/actions. It is React-specific; a future
Vue integration would require a separate rendering adapter. The low-level
module loader itself is framework-neutral.

### Connect a remote

Use a trusted browser-accessible URL from public ENV. For example, in the host:

```dotenv
PUBLIC_AUTH_REMOTE_URL=http://127.0.0.1:3002/remoteEntry.js
```

```tsx
<Route
  path="auth/*"
  element={
    <FederatedComponent
      remoteUrl={AUTH_REMOTE_URL}
      scope="auth"
      module="./AuthApp"
      props={{ baseURL: joinBaseURL(baseURL, 'auth'), history }}
    />
  }
/>
```

`baseURL` and `history` belong to the parent App, not to the loader.
For a non-routed React component, no navigation props are required.
Use a unique container name in the remote's Module Federation configuration,
`filename: 'remoteEntry.js'`, and expose its App file. For example:

```ts
// src/exposes/AuthApp.ts
import { App } from '../app/App';

export default App;
```

The main `frontend` can also be exposed as `host` → `./FrontendApp`.
`frontend-auth` exposes `auth` → `./AuthApp`. Its optional `onSuccess` prop is
reserved for future server-backed authentication; guards are not activated yet.

### Deployment

Publish the complete remote build, including `remoteEntry.js`, chunks, CSS and
fonts. Serve the entry as JavaScript (not SPA fallback HTML) and revalidate it
on deployments; keep referenced hashed chunks available during rollout. Configure
SPA fallback for document routes. Use a same-origin or HTTPS remote URL when the
host uses HTTPS. Both Docker images use port 3000 internally; publish separate
addresses or reverse-proxy paths. Pass the public Auth URL to the host build as
`--build-arg PUBLIC_AUTH_REMOTE_URL=…`. No server-side code changes are required
for this client refactor; actual reverse-proxy paths must be configured separately.

### Loader behavior

The loader uses the low-level container `init/get` API and caches script,
container initialization and module promises. A script URL is reserved for its
configured scope. A wrong scope after script execution requires fixing the
configuration and reloading the document. Network failures can be retried.
`FederatedComponent` handles loading, errors, Suspense and default-export rendering.
The current public contract expects a function or class React component.

## Code checks

```bash
pnpm lint
pnpm exec tsc --noEmit
pnpm build
```

`pnpm lint` checks Biome without changing files.

The browser scenarios in the adjacent `frontend` repository check standalone
Auth navigation and build the nested fixture under `tests/federation`.

## Project structure

- `src/app` contains routes, providers, and app styles.
- `src/components/FederatedComponent` loads and renders remote Apps.
- `src/exposes` contains the public Auth entry point.
- `src/pages` contains application pages. Import each page through its own `index.ts`.
- `src/shared` contains the HTTP client, routes, configuration, and reusable UI.

## Learn more

- [Rsbuild documentation](https://rsbuild.rs)
- [Rsbuild GitHub repository](https://github.com/web-infra-dev/rsbuild)
