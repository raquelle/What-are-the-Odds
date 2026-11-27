# 🎲 What Are the Odds?

A mobile-first web app for the party game **What Are the Odds?** Play on one phone (pass-and-play) or two phones (real-time rooms).

## How the game works

1. Pick a **challenge**.
2. The challenger asks: "What are the odds you'd do this?" The challenged player names a number **N** (2 to 1,000,000), meaning "1 in N".
3. Both players secretly pick a number from 1 to N.
4. Both numbers are revealed at once. If they match, the challenged player does the challenge. Otherwise they're safe!

## Run it locally

Requirements: **Node.js 20+** and npm.

```bash
npm install
npm run dev
```

Open http://localhost:5173. The dev server also prints a **Network** URL (e.g. `http://192.168.1.23:5173`). Open that on your phone while it's on the same Wi-Fi to test on a real device.

## Scripts

| Command              | What it does                         |
| -------------------- | ------------------------------------ |
| `npm run dev`        | Start the dev server with hot reload |
| `npm test`           | Run unit tests once (Vitest)         |
| `npm run test:watch` | Run tests in watch mode              |
| `npm run typecheck`  | Type-check with TypeScript           |
| `npm run build`      | Type-check and build to `dist/`      |
| `npm run preview`    | Serve the production build locally   |

## Environment variables

Two-phone mode uses Firebase. Copy `.env.example` to `.env.local` and fill in the values. Step-by-step setup instructions will come with the two-phone phase. `.env.local` is git-ignored, so never commit real keys.

## Routes

| Path          | Screen                                   |
| ------------- | ---------------------------------------- |
| `/`           | Landing: "How are you playing?"          |
| `/play/local` | Pass-and-play on one phone               |
| `/room/:code` | Two-phone game room                      |
| `/join/:code` | Join a two-phone room by link or QR code |

`vercel.json` rewrites every path to `index.html`, so deep links like `/join/ABCD` work when the app is hosted as a static single-page app.

## Project structure

```
src/
  App.tsx            routes
  components/        shared UI (layout, and later cards, pickers, reveal…)
  pages/             one component per route
  lib/               pure TypeScript logic + Vitest tests
  styles/global.css  theme and base styles
```
