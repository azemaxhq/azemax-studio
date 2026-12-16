<p align="center">
  <img src="public/img/azemax-mark-128.png" alt="Azemax Studio logo" width="120" />
</p>

# Azemax Studio

Azemax Studio is a browser-based AI code editor. It combines Monaco editing, an AI assistant that can work across project files, and hosted runs for supported languages in a signed-in workspace. [Open Azemax Studio](https://studio.azemax.com/).

[Quick start](#quick-start) · [Testing and quality](#testing-and-quality) · [Production hosting](#production-hosting) · [Documentation](#documentation)

![Azemax Studio workspace showing the editor, file explorer, and AI assistant](public/img/studio-workspace-preview.webp)

## Quick start

Use Node.js 22.5 or later in the 22.x line and npm. The repository pins Node 22 in `.nvmrc` and declares `>=22.5.0 <25` in `package.json`. Local workspace sign-in requires a Firebase project with a registered web app. Enable Email/Password and Google sign-in for the flows you want to test and add `localhost` to Firebase Authorized domains.

```bash
git clone https://github.com/azemaxhq/azemax-studio.git
cd azemax-studio
npm ci
cp -n .env.example .env
```

Fill in `.env` using the web app settings and Firebase Admin credentials from the same Firebase project. Use the private-key format shown in [`.env.example`](.env.example).

```dotenv
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_CLIENT_EMAIL=your-service-account-email
FIREBASE_PRIVATE_KEY="your-service-account-private-key"
VITE_FIREBASE_PROJECT_ID=your-firebase-project-id
VITE_FIREBASE_API_KEY=your-firebase-web-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-firebase-project-id.firebaseapp.com
VITE_FIREBASE_APP_ID=your-firebase-web-app-id
VITE_API_URL=/api
```

For Azemax Default AI, configure a server-side provider key such as `NVIDIA_API_KEY` in `.env`. Studio also supports bring-your-own-key providers through workspace settings. Keep `.env` out of version control and put only public values in `VITE_` variables, which Vite embeds in the browser bundle.

```bash
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` to the backend on port `3001`. To run the services separately, start `npm run server` in one terminal and `npm run client` in another. The client waits for the backend health endpoint before starting.

The public pages are available without Firebase credentials. Workspace and protected API access require a verified Firebase account. See the [authentication guide](docs/AUTHENTICATION.md).

## Testing and quality

Run these commands from the repository root.

| Command | Purpose |
| --- | --- |
| `npm run typecheck` | Check TypeScript project references |
| `npm run lint` | Run ESLint |
| `npm test` | Run Vitest unit and integration tests |
| `npm run build` | Build the frontend and prerender public pages and private shells into `dist/` |
| `npm run check:seo` | Verify the generated HTML, metadata, and sitemap after building |
| `npm run preview:static` | Serve the generated site locally |
| `npm run test:e2e` | Run Playwright landing and editor tests |
| `npm run test:e2e:auth` | Run isolated Playwright authentication checks |

For local static verification, supply `INDEXNOW_API_KEY` in the build environment.

```bash
INDEXNOW_API_KEY=local-build-check npm run build
npm run check:seo
npm run preview:static
```

The build writes the supplied value to `public/indexnow-key.txt` and copies it into `dist/`. Use the placeholder only for local previews.

Install Chromium with `npx playwright install chromium` before running Playwright. Signed-in editor specs require real Firebase configuration and a verified test account. See [Authenticated E2E](docs/AUTHENTICATION.md#authenticated-e2e-manual-requires-live-credentials).

## Production hosting

The Vercel project for `studio.azemax.com` uses [`vercel.json`](vercel.json) to build with `npm run build`, serve `dist/`, and configure company redirects and workspace rewrites. The company site has a separate build root. Use Node 22 and install dependencies with `npm ci`. Set the Firebase web configuration, an IndexNow verification key, and `VITE_API_URL` pointing to the backend URL ending in `/api`.

The API runs separately using the [Render configuration](render.yaml). Configure Firebase Admin credentials and any default AI provider keys on the API service. Add the Studio origin to the backend CORS allowlist and the Studio host to Firebase Authorized domains. Hosted file execution uses Wandbox. The integrated shell is available for local development.

## Documentation

| Guide | Where to start |
| --- | --- |
| Using the editor, AI providers, and code execution | [Studio documentation](https://studio.azemax.com/docs) |
| Repository architecture and source entry points | [Developer documentation](docs/DOCUMENTATION.md) |
| Firebase setup, account state, and signed-in tests | [Authentication](docs/AUTHENTICATION.md) |
| API routes, backend services, and WebSocket handling | [Server](docs/SERVER.md) |
| Frontend utilities and components | [Services](docs/SERVICES.md) and [Components](docs/COMPONENTS.md) |

For pull requests and bug reports, see [Contributing](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md). Report vulnerabilities through [SECURITY.md](SECURITY.md).

## License

Azemax Studio is licensed under the [Apache License 2.0](LICENSE). See [NOTICE](NOTICE) for third-party attribution and trademark terms. The Azemax name and logo are excluded from the software license grant.
