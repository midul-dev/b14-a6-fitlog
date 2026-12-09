<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# FitLog (`b14-a6-fitlog`) — Agent Guide

FitLog is a dark-themed workout library and personal workout planner built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **DaisyUI v5**, **Better Auth** (MongoDB adapter + Google OAuth + Email/Password), and **React Toastify**.

> **Note:** `CLAUDE.md` references `@AGENTS.md`, so keep this file up to date as the single source of truth for coding agents. Always preserve the `nextjs-agent-rules` block above.

## Commands

Run from the repository root (`e:\Projects\B14\b14-a6-fitlog`):

- `npm run dev` — Start the Next.js development server (`http://localhost:3000`)
- `npm run build` — Build for production (run before finishing significant changes)
- `npm start` — Run the production server
- `npm run lint` — Run ESLint (`eslint-config-next/core-web-vitals` + `eslint-config-next/typescript`)

## Tech Stack & Config

- **Next.js**: `16.3.6` (App Router; dynamic route `params` are `Promise<...>` and must be `await`ed). Check `node_modules/next/dist/docs/` before modifying Next.js APIs.
- **React**: `19.2.8`
- **TypeScript**: `strict: true` (`tsconfig.json`), path alias `@/*` -> `./src/*`.
- **Styling**: `src/app/globals.css` imports Tailwind v4 (`@import "tailwindcss";`) and DaisyUI v5 (`@plugin "daisyui";`). Root `<html>` in `src/app/layout.tsx` sets `data-theme="dark"` and loads `Geist` + `Geist_Mono` fonts.
- **Images**: `next.config.ts` allows all remote HTTPS images (`hostname: "**"`). Local images (`logo.png`, `banner.png`) live in `src/assets/`.
- **Toasts**: `react-toastify` v11 with `<ToastContainer />` mounted in `src/app/layout.tsx`. Existing toasts use `theme: "dark"`, `position: "top-right"`, `transition: Bounce`.

## Architecture & Directory Map

```text
src/
├── app/
│   ├── globals.css                 # Tailwind v4 + DaisyUI v5 entry
│   ├── layout.tsx                  # RootLayout: DataProvider, Navbar, <main>, Footer, ToastContainer
│   ├── page.tsx                    # "/" -> <Hero /> + <Fitness />
│   ├── loading.tsx                 # "/" loading skeleton
│   ├── not-found.tsx               # Custom 404 page
│   ├── exercise/[fitnessId]/
│   │   ├── page.tsx                # Async server page fetching single workout by fitnessId
│   │   └── loading.tsx             # Detail page loading skeleton
│   ├── my-plan/
│   │   ├── page.tsx                # Client page ("use client"): Today's Plan & Saved tabs, search, sort, stats
│   │   └── loading.tsx             # My Plan loading skeleton
│   ├── workouts/
│   │   └── page.tsx                # Placeholder route currently returning <div>null</div>
│   ├── (auth)/
│   │   ├── _components/
│   │   │   └── AuthForm.tsx        # Shared client auth form (email/password + Google OAuth)
│   │   ├── sign-in/page.tsx        # "/sign-in" page
│   │   └── sign-up/page.tsx        # "/sign-up" page
│   ├── api/auth/[...all]/route.ts  # Better Auth Next.js route handler (GET, POST)
│   └── copmponents/                # NOTE: Intentional/existing spelling ("copmponents", not "components")
│       ├── Navbar.tsx              # Client component: active link styling, Plan/Saved counts, auth controls, mobile dropdown
│       ├── Hero.tsx                # Server component: banner hero CTA linking to #cards
│       ├── Fitness.tsx             # Async server component: fetches all workouts and renders FitnessCard grid
│       ├── FitnessCard.tsx         # Server component: card linking to /exercise/[id]
│       ├── AddToTodaysPlan.tsx     # Client component: adds workout to todaysPlan (max 5)
│       ├── SavedPlanButton.tsx     # Client component: adds workout to savedPlan
│       ├── WorkoutRow.tsx          # Row component used in my-plan/page.tsx
│       └── Footer.tsx              # Server component: FitLog footer
├── assets/
│   ├── banner.png
│   └── logo.png
├── context/
│   └── FitDataContext.tsx          # Client Context: savedPlan, todaysPlan, isDone state
├── lib/
│   ├── auth.ts                     # Better Auth server instance (MongoDB adapter, email/password, Google)
│   ├── auth-client.ts              # Better Auth React client (signIn, signUp, useSession, signOut)
│   └── fitnessData.tsx             # getFitnessData() -> fetches https://api.api-store.workers.dev/api/fitlog
└── types/
    └── dataType.tsx                # IData interface
```

## Data & State Flow

- **Authentication**:
  - Server config in `src/lib/auth.ts` uses `betterAuth` with `@better-auth/mongo-adapter` (`MONGODB_URI` or `mongodb://localhost:27017/database`), `emailAndPassword`, and `socialProviders.google` (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`).
  - Client hooks/actions in `src/lib/auth-client.ts` export `signIn`, `signUp`, `useSession`, and `signOut`.
  - Route handler at `src/app/api/auth/[...all]/route.ts` mounts `toNextJsHandler(auth)`.

- **API Endpoints**:
  - List all workouts: `GET https://api.api-store.workers.dev/api/fitlog` (`src/lib/fitnessData.tsx`)
  - Single workout: `GET https://api.api-store.workers.dev/api/fitlog/${fitnessId}` (`src/app/exercise/[fitnessId]/page.tsx`) — calls `notFound()` when `!response.ok`.
  - *(Note: `README.md` still references `api.abcz.workers.dev`, while the live app code uses `api.api-store.workers.dev`.)*
- **Workout Type (`IData` in `src/types/dataType.tsx`)**:
  `id: number`, `name: string`, `image: string`, `muscleGroups: string[]`, `equipment: string`, `difficulty: string`, `duration: number`, `caloriesBurned: number`, `sets: number`, `reps: string`, `rating: number`, `description: string`, `instructions: string[]`.
- **Client State (`FitDataContext` in `src/context/FitDataContext.tsx`)**:
  Provides `{ savedPlan, setSavedPlan, todaysPlan, setTodaysPlan, isDone, setIsDone }`. State is currently in-memory `useState` (not yet persisted to `localStorage`).

## UI & Design System

- **Palette**:
  - Page background: `#0B0C0E`
  - Card / panel background: `#15171C` (nested panel `#171A20`, secondary `#111214` / `#111318`)
  - Borders: `#272B31`, `#25272A`, `#25282D`, `#1D1F23`, `#30343A`
  - Primary accent: `#C2F800` (neon lime, paired with black text on primary buttons and muscle-group pills)
  - Muted / secondary text: `#7D838D`, `#8B919A`, `#646A73`, `text-gray-300` / `text-gray-400`
- **Typography**: Bold uppercase headings (`font-black uppercase tracking-tight`), compact pill badges, and responsive breakpoints (`sm:`, `md:`, `lg:`).

## Important Codebase Quirks & Gotchas

Keep these in mind when modifying or debugging existing features:

1. **Folder spelling**: Components live in `src/app/copmponents/`. Keep imports pointing there unless you intentionally rename the folder and update all imports.
2. **WorkoutRow client boundary**: `src/app/copmponents/WorkoutRow.tsx` uses `useContext` without a `"use client";` directive at the top (it currently works because it is only imported by `"use client"` `src/app/my-plan/page.tsx`). Add `"use client";` if importing it elsewhere.
3. **Completion state (`isDone`)**: `FitDataContext` stores a single `boolean` `isDone` rather than a list/set of completed workout IDs, so marking one workout done disables the button across rows.
4. **Today's Plan 5-item cap**: `AddToTodaysPlan.tsx` enforces `todaysPlan.length >= 5`, whereas `handleAddToPlan` in `WorkoutRow.tsx` (moving from Saved to Today's Plan) currently only checks for duplicates.
5. **Hero scroll target**: `Hero.tsx` links to `#cards`, while `FitnessCard.tsx` currently places `id="cards"` on each card rather than on the library section container.
6. **Loading skeletons**: `src/app/exercise/[fitnessId]/loading.tsx` includes its own `<nav>` and `<footer>` skeletons inside `RootLayout` (whereas `src/app/loading.tsx` and `src/app/my-plan/loading.tsx` omit them).
7. **Lint / Build hygiene**: Verify changes with `npm run lint` and `npm run build`.
