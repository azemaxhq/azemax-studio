# Azemax Studio developer documentation

Start with the [README](../readme.md) for setup, verification, and hosting.

| Topic | Reference |
| --- | --- |
| Public site | `src/components/Landing`, `src/components/Public`, `src/components/Legal`, and `scripts/prerender.mjs` |
| Browser and API entry points | `src/main.tsx`, `src/App.tsx`, and `server/index.cjs` |
| Authentication and account state | [Authentication](AUTHENTICATION.md) |
| Backend routes and services | [Server](SERVER.md) |
| Frontend services and editor components | [Services](SERVICES.md), [Components](COMPONENTS.md), and [Context](CONTEXT.md) |

Studio uses Monaco for editing and React contexts for project and terminal state. Hosted file execution goes through Wandbox. The hosted beta uses Firebase sign-in and exposes sandboxed file runs without a general-purpose shell. See the public [Studio documentation](https://studio.azemax.com/docs) for supported workflows and limits.
