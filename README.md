# Habit Tracker PWA

A mobile-first Progressive Web App for building and tracking daily habits. Built with Next.js, React, TypeScript, and Tailwind CSS. All data is persisted locally via `localStorage`.

---

## Project Overview

Habit Tracker lets you:
- Sign up / log in / log out (local auth, no server)
- Create, edit, and delete daily habits
- Mark habits complete for today and unmark them
- View a live current streak per habit
- Install the app to your home screen (PWA)
- Load the app shell offline after the first visit

---

## Setup Instructions

```bash
# 1. Clone or extract the project
cd habit-tracker

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

App runs at `http://localhost:3000`.

---

## Run Instructions

| Command | Description |
|---|---|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run start` | Start production server |

---

## Test Instructions

```bash
# Unit tests + coverage report (src/lib files)
npm run test:unit

# Integration / component tests
npm run test:integration

# End-to-end tests (requires dev server running on port 3000)
npm run test:e2e

# Run all tests sequentially
npm run test
```

Coverage report is generated in `coverage/` after `test:unit`. Minimum threshold: **80% line coverage** for `src/lib`.

---

## Local Persistence Structure

All data is stored in `localStorage` under three keys:

### `habit-tracker-users`
JSON array of registered users:
```json
[{ "id": "abc123", "email": "you@example.com", "password": "secret", "createdAt": "2024-06-15T00:00:00.000Z" }]
```

### `habit-tracker-session`
The active session, or `null` when logged out:
```json
{ "userId": "abc123", "email": "you@example.com" }
```

### `habit-tracker-habits`
JSON array of all habits across all users:
```json
[{ "id": "h1", "userId": "abc123", "name": "Drink Water", "description": "", "frequency": "daily", "createdAt": "2024-06-15T00:00:00.000Z", "completions": ["2024-06-15"] }]
```

Each user only sees habits where `habit.userId === session.userId`.

---

## PWA Support

- **`public/manifest.json`** — declares the app name, icons, colors, and `display: standalone` so it installs like a native app.
- **`public/sw.js`** — a cache-first service worker that caches the app shell on install and serves it offline. It uses a stale-while-revalidate strategy: cached content is served immediately, then updated in the background.
- **`src/components/shared/ServiceWorkerRegistrar.tsx`** — a client component that registers `sw.js` on mount via `navigator.serviceWorker.register`.
- **Icons** — `public/icons/icon-192.png` and `public/icons/icon-512.png` for home screen installation.

---

## Trade-offs & Limitations

- **No password hashing** — passwords are stored in plaintext in `localStorage`. Acceptable for a local-only app with no server, but not production-safe.
- **No real authentication** — auth is entirely local and deterministic. Any user with access to the browser's DevTools can inspect or modify data.
- **Daily frequency only** — the spec requires only `frequency: 'daily'`. Weekly or custom frequencies are not implemented.
- **No cloud sync** — data lives only in the browser. Clearing site data loses everything.
- **Offline support is app-shell only** — the service worker caches routes and static assets. Dynamic data (habits) still comes from `localStorage`, which persists offline by nature.

---

## Test File Map

| Test File | What It Verifies |
|---|---|
| `tests/unit/slug.test.ts` | `getHabitSlug()` — lowercase, hyphenation, space collapsing, special character removal |
| `tests/unit/validators.test.ts` | `validateHabitName()` — empty input, length limit, trimmed output |
| `tests/unit/streaks.test.ts` | `calculateCurrentStreak()` — empty, today not done, consecutive days, duplicates, broken streak |
| `tests/unit/habits.test.ts` | `toggleHabitCompletion()` — add date, remove date, immutability, no duplicates |
| `tests/integration/auth-flow.test.tsx` | Signup form creates session, duplicate email error, login stores session, invalid credentials error |
| `tests/integration/habit-form.test.tsx` | Validation error on empty name, create habit renders card, edit preserves immutable fields, delete requires confirmation, toggle updates streak |
| `tests/e2e/app.spec.ts` | Full user flows: splash redirect, auth guard, signup, login (user isolation), create habit, complete habit, persistence after reload, logout, offline shell |
