# MERN + TypeScript workspace

npm-workspaces monorepo. Three packages: `client/` (Vite + React 19 + TS), `server/`
(Express + TS + Mongoose), `shared/` (TS types imported by both as `@mern-ts-app/shared`).

## Commands

- `npm run dev` — runs client + server together (root, uses `concurrently`)
- `npm run dev -w server` / `npm run dev -w client` — run just one side
- `npm run build` — builds `shared` → `server` → `client`, in that order (order matters:
  server and client import `shared`'s compiled `dist/`, not its `src/`)
- `npm run build -w <workspace>` — build a single workspace
- `npm run lint` — client + server lint

## Architecture notes

- Every workspace is ESM (`"type": "module"`). Relative imports inside `server/` and
  `shared/` use explicit `.js` extensions even though the source files are `.ts`
  (e.g. `import { itemRouter } from "./routes/itemRoutes.js"`) — this is required by
  Node's ESM resolution, not a typo.
- `server/src/` compiles to `server/dist/` via `tsc`. `dist/` is a build artifact,
  gitignored, and is never hand-edited. `npm run dev` (`tsx watch`) compiles in memory
  and never touches `dist/`; only `npm run build` writes it.
- `client/` proxies `/api/*` to `http://localhost:4000` in dev (see `client/vite.config.ts`).
- `shared/` is a real compiled package, not a path alias — if you edit
  `shared/src/types.ts`, run `npm run build -w shared` afterward so `server`/`client`
  pick up the change (their dev watchers do not rebuild `shared` for you).
- Server env vars live in `server/.env` (see `server/.env.example`): `PORT`, `MONGO_URI`.

## Conventions

- Backend resources follow one pattern end to end, modeled by `Item`:
  `shared/src/types.ts` (interface + `Create<X>Input`) → `server/src/models/<X>.ts`
  (Mongoose schema) → `server/src/controllers/<x>Controller.ts` → `server/src/routes/<x>Routes.ts`
  → registered in `server/src/app.ts`. New resources should follow this same split rather
  than inlining logic into routes.
- No comments unless they explain a non-obvious *why* (e.g. the ESM `.js`-extension note
  above). Don't add comments that restate what the code does.
- Don't add validation, error handling, or config options for cases that can't occur yet —
  match the existing controllers' level of defensiveness (basic required-field checks,
  centralized error middleware in `app.ts`) rather than adding more per new route.

## Verifying backend changes

There's no test suite yet. To confirm a server change actually works, start the dev
server and hit the relevant endpoint(s) with curl (`GET /api/health` is a good smoke
test), rather than relying on `tsc` passing alone. The `api-smoke-test` subagent
(`.claude/agents/api-smoke-test.md`) automates this.
