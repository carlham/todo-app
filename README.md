# TODO app with Claude integration

npm-workspaces monorepo:

- `client/` — React + TypeScript, built with Vite
- `server/` — Express + TypeScript API, using Mongoose for MongoDB
- `shared/` — TypeScript types shared between client and server

## Prerequisites

- Node.js 20+
- A locally running MongoDB instance

## Setup

```bash
npm install
cp server/.env.example server/.env
```

Edit `server/.env` if your MongoDB URI or port differ from the defaults.

## Development

Runs the API (port 4000) and the client (port 5173, proxying `/api` to the server) together:

```bash
npm run dev
```

## Build

```bash
npm run build
```

Builds `shared`, then `server`, then `client` in order.

## Project layout

```
app/
  client/   Vite + React + TS frontend
  server/   Express + TS + Mongoose API
  shared/   Shared TS types (Item, CreateItemInput, ...)
```