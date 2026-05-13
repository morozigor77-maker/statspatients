# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # start dev server (Vite)
npm run build      # tsc -b && vite build
npm run lint       # eslint
npm run preview    # preview production build
```

No test suite is configured.

## Environment

Copy `.env.example` (if present) or create `.env` with these required variables:

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

## Architecture

**Stack:** React 19 + TypeScript + Vite, Firebase (Auth + Firestore), Tailwind CSS (dark stone palette), shadcn/ui components, react-router-dom v7.

**Path alias:** `@/` resolves to `src/`.

### Data layer

- `src/lib/firebase.ts` — initializes Firebase app, exports `auth` and `db`.
- `src/lib/firestore.ts` — all Firestore CRUD as plain async functions (no reactivity). Firestore collections: `users`, `units`, `reports`.
- `src/hooks/useReports.ts`, `src/hooks/useUnits.ts` — React hooks that wrap the firestore functions and manage loading state. These are the primary way pages consume data.

### Auth & access control

- `src/context/AuthContext.tsx` — wraps the entire app. Tracks two user objects: `user` (Firebase `User`) and `appUser` (the matching doc from Firestore `users/{uid}`). Login is Google OAuth popup only.
- `src/router/PrivateRoute.tsx` — three-stage guard: redirects to `/login` if not authenticated, shows an "access denied" message if authenticated but no Firestore user doc exists (admin must pre-register), and optionally redirects to `/reports` if the user's role is not in `allowedRoles`.

**Roles** (`src/types/index.ts`): `admin`, `observer`, `representative`. Representatives are scoped to a single `unitId` and see only their unit's reports. Observers and admins see all. Only admins see `/dashboard`, `/analytics`, and `/admin`.

### Routing (`src/App.tsx`)

`/login` is public. All other routes are nested inside a `<PrivateRoute> → <Layout>` wrapper:

| Route | Access |
|---|---|
| `/dashboard` | admin, observer |
| `/reports` | all roles |
| `/reports/:id` | all roles |
| `/analytics` | admin, observer |
| `/admin` | admin |

Anything else redirects to `/login`.

### UI conventions

- Dark theme throughout using Tailwind `stone-*` palette (`stone-950` background, `stone-900` cards, `stone-100` primary text, `stone-400` secondary text).
- shadcn/ui primitives live in `src/components/ui/`. New UI components should use these or extend them.
- UI text is in Ukrainian.
- `ReportForm` is rendered as a full-screen modal overlay (fixed inset-0) rather than a separate route.
