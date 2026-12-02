# ArenaLog — Gym, Basketball & Football training tracker

ArenaLog is a training log for athletes who play more than one sport. Browse a library of
**130 drills** (gym exercises, basketball and football drills), build your own **training plans**,
run a plan as a **live session** and log what you really did — sets × kg, shots made / attempted,
reps or minutes. ArenaLog detects **personal records**, shows your progress on a **dashboard**
and keeps working **offline** as an installable PWA.

**Live:** _add the GitHub Pages URL here after deploying_

---

## Features

| Area | What it does |
| --- | --- |
| Drill library (primary entity) | 130 drills, server-side search (debounced), 6 filters (sport, skill, equipment, difficulty, intensity, players), sorting by 5 fields + order, pagination with page size 6/12/24/48 — all in the URL |
| Drill details | 12 fields, instructions and tips, favorite button, "add to plan", your personal progress chart for this drill |
| Training plans (CRUD entity) | Create, read, update, delete plans; add drills from the API, set targets, reorder; validation + loading/error/success feedback |
| **Business feature** — training session | Run a plan: log a result per drill, skip drills, add/remove sets. Finishing saves the session **and** updates the plan (times completed, last date) in one batch, calculates totals and calories and detects **new personal records** |
| Games | Log basketball/football games with score, outcome and personal stats |
| Dashboard | 7 statistics + 3 breakdowns (minutes by sport, sessions per week, most trained skills), filter by period and sport, click a bar to open the matching history or drills |
| Profile | Account info, settings (name, body weight, weekly goal), favorites, personal records, recent activity |
| Auth | Firebase email/password: signup (email check, password rules, confirmation), login, logout, session kept after refresh, protected routes |
| PWA | Manifest, service worker, cached app shell, network-first data caching, offline page, online/offline indicator, "update available" banner |

## Run it locally

1. Create a Firebase project (see [Firebase setup](#firebase-setup)).
2. Copy `.env.example` to `.env.local` and fill in the values.
3. Commands:

```sh
npm install
npm run dev        # development server (no service worker in dev mode)
npm test           # 35 tests (Vitest + Testing Library)
npm run build      # production build in dist/ (also creates dist/sw.js)
npm run preview    # serve dist/ on http://127.0.0.1:4173 — test the PWA here
```

### Environment variables

| Name | Where to find it |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | Firebase console → Project settings → Your apps → Web app |
| `VITE_FIREBASE_AUTH_DOMAIN` | same place (`<project>.firebaseapp.com`) |
| `VITE_FIREBASE_PROJECT_ID` | same place |
| `VITE_FIREBASE_STORAGE_BUCKET` | same place |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | same place |
| `VITE_FIREBASE_APP_ID` | same place |

For deployment, the same six names are stored as **GitHub repository secrets**
(Settings → Secrets and variables → Actions); the workflow passes them to `npm run build`.

### Firebase setup

1. **Authentication** → Sign-in method → enable **Email/Password**.
2. **Authentication** → Settings → Authorized domains → add `<your-name>.github.io`.
3. **Firestore Database** → Create database (production mode).
4. **Firestore** → Rules → paste the contents of [`firestore.rules`](firestore.rules) → Publish
   (or `firebase deploy --only firestore:rules` with the Firebase CLI).

### Deploy (GitHub Pages)

1. Push to a GitHub repository, add the six secrets.
2. Settings → Pages → Source: **GitHub Actions**.
3. Every push to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml): tests → build → deploy.

---

## Architecture

```text
src/
  App.jsx                 routes (nested routes, layouts, lazy pages, protected routes)
  main.jsx                entry point
  firebase.js             Firebase app, Auth, Firestore (with offline cache)
  sw.js                   service worker (copied to dist/sw.js by vite.config.js)
  app/store.js            THE REDUX STORE (configureStore with 6 slices)
  features/               REDUX LOGIC — one folder per slice (reducers, thunks, selectors)
    auth/authSlice.js       logged-in user; signUp / logIn / logOut thunks
    profile/profileSlice.js profile + favorites (Firestore), guest favorites (device); toggleFavorite thunk
    plans/plansSlice.js     plans (Firestore); create / update / delete / addDrillToPlan thunks
    sessions/sessionsSlice.js sessions; finishTraining (business operation), logGame, deleteSession;
                            selectRecords (memoized with createSelector)
    network/networkSlice.js online / offline
    toasts/toastsSlice.js   feedback messages; notify thunk
    sharedActions.js        userDataCleared (all personal slices reset on logout)
  hooks/                  CUSTOM HOOKS — the only place that uses useSelector / useDispatch
    useFirebaseSync.js      Firebase Auth + live Firestore listeners -> Redux (mounted once)
    useAuth.js, useToast.js, useUserData.js   read the store, dispatch the thunks
    useDebounce.js          debounce hook
    useFetch.js             data-fetching hook: data / loading / error / refetch, stale-answer guard
    useDrills.js            useDrillList, useDrill, useDrillsByIds (built on useFetch)
    useDrillFilters.js      search + filters + sort + paging <-> URL (useSearchParams)
    useFavorites.js         favorites (guest: device, user: Firestore)
    usePlans.js             plan CRUD
    useTrainingSession.js   the business feature (live session, draft, finish)
    useSessions.js          history, personal records, games
    useDashboard.js         dashboard statistics
    useOnlineStatus.js, useServiceWorker.js, useDocumentTitle.js
  services/               API + STORAGE (no React inside)
    fakeServer.js           the fake REST backend for drills
    drillsApi.js            client functions for the drills API + data model
    requestCache.js         in-memory cache + de-duplication of requests
    authService.js          Firebase Authentication
    profileService.js, plansService.js, sessionsService.js   Firestore (+ data models)
    localStore.js           the only file that uses localStorage
    drillOptions.js         filter values
  logic/                  PURE FUNCTIONS (easy to test)
    training.js             results, scores, totals, calories, personal records
    stats.js                dashboard numbers
    validation.js           form validation rules
    format.js               dates and numbers
  components/             reusable UI (cards, forms, spinner, errors, charts, dialogs…)
  layouts/                RootLayout (whole app), AccountLayout (private area with tabs)
  pages/                  one file per page
  styles/styles.css       all styles (CSS variables, responsive)
```

**Rule of the project:** pages and components only render and react to the user. They get
data and actions from hooks; hooks call services; services talk to the API, Firestore or
localStorage. Business rules live in `logic/` as pure functions.

### Routes

| Path | Page | Access |
| --- | --- | --- |
| `/` | Home | public |
| `/about` | About | public (lazy) |
| `/login`, `/signup` | Login, Signup | public (lazy) |
| `/drills` | Items list | public |
| `/drills/:drillId` | Item details (dynamic route) | public (lazy) |
| `/dashboard` | Dashboard | **private** |
| `/plans`, `/plans/new`, `/plans/:planId/edit` | Secondary entity management | **private** |
| `/train/:planId` | Live training session (business feature) | **private** |
| `/history`, `/history/new-game`, `/history/:sessionId` | History, log a game, session result | **private** |
| `/profile` | Profile / favorites / records | **private** |
| `/offline` | Offline page | public |
| `*` | Not found (404) | public |

Private routes are wrapped in `<ProtectedRoute>` (redirects guests to `/login` and remembers
the page they wanted) and share `AccountLayout`. `RootLayout` has the `<Suspense>` boundary
for the 14 lazy pages. `HashRouter` is used because GitHub Pages cannot serve `index.html` for
deep links like `/drills/5`.

### State management: Redux Toolkit + Firebase

How data flows:

```text
Firebase Auth ──watchUser──▶ useFirebaseSync ──dispatch(userChanged)──────────▶ auth slice
Firestore ──onSnapshot──────▶ useFirebaseSync ──dispatch(plansReceived, …)────▶ profile / plans / sessions slices
Page ─▶ hook (usePlans…) ─▶ dispatch(createPlan thunk) ─▶ service ─▶ Firestore ─▶ listener ─▶ slice ─▶ page re-renders
```

Writes never change the slice by hand: the thunk writes to Firestore and the live listener
puts the new data into the store. So there is exactly one copy of every plan/session in Redux,
it also updates when the data changes in another tab, and offline changes appear at once
(Firestore's local cache fires the listener immediately).

| State | Where | Why |
| --- | --- | --- |
| Logged-in user | Redux `auth` | needed everywhere (nav bar, protected routes, thunks) |
| Profile, favorites, plans, sessions | Redux `profile`, `plans`, `sessions` (filled by Firestore listeners) | shared by many pages, one source of truth |
| Guest favorites | Redux `profile.guestFavorites` + `localStore` | shared, kept on the device |
| Online / offline | Redux `network` | nav bar, banner, refetch on reconnect |
| Toasts | Redux `toasts` | any page can show feedback |
| Drill pages | `useFetch` + `requestCache` | server data, cached per query |
| Search, filters, sort, page | the URL (`useSearchParams`) | refresh / Back / shared links keep them |
| Live session draft | local `useState` in `useTrainingSession` + `localStore` | only the session screen needs it until it is saved |
| Form values, typed search text, dashboard range, mobile menu, dialogs | local `useState` | belongs to one component |

---

## API documentation

### Drills — fake REST API (`src/services/fakeServer.js`)

The database is [`public/api/drills.json`](public/api/drills.json) (generated by
`npm run generate:data`). Every call returns a Promise after 250–900 ms and fails randomly
3% of the time, like a real network.

| Request | Answer |
| --- | --- |
| `GET /drills?…` | `{ data: Drill[], meta: { total, page, limit, totalPages }, fromCache }` |
| `GET /drills/:id` | `{ data: Drill, fromCache }` — or `ApiError` with `status: 404` |

Query parameters of `GET /drills`:

| Param | Values | Default |
| --- | --- | --- |
| `q` | text, searched in name, skill and equipment (case-insensitive) | — |
| `sport` | `Gym`, `Basketball`, `Football` | all |
| `skill` | e.g. `Chest`, `Shooting`, `Goalkeeping` | all |
| `equipment` | e.g. `Barbell`, `Ball & hoop`, `Cones` | all |
| `difficulty` | `Beginner`, `Intermediate`, `Advanced` | all |
| `intensity` | `Low`, `Medium`, `High` | all |
| `players` | `Solo`, `Partner`, `Team` | all |
| `ids` | comma-separated ids, e.g. `1,5,9` | — |
| `sort` | `name`, `popularity`, `rating`, `duration`, `difficulty` | `name` |
| `order` | `asc`, `desc` | `asc` |
| `page` | 1, 2, … (too big → last page) | `1` |
| `limit` | 1–48 | `12` |

Errors: `ApiError { message, status }` — `0` offline (no saved copy), `404` not found, `500` server error.

### Data models

```js
Drill   { id, name, sport, skill, equipment, difficulty, intensity, players,
          metric: "strength" | "accuracy" | "reps" | "time", durationMin, met,
          target, popularity, rating, description, instructions[], tips[] }

// Firestore: users/{uid}
Profile { name, email, createdAt, bodyweightKg, weeklyGoal, favorites: number[] }

// Firestore: users/{uid}/plans/{planId}
Plan    { name, goal, day, notes, items: PlanItem[], timesCompleted, lastCompletedAt, createdAt, updatedAt }
PlanItem{ drillId, name, sport, skill, metric, met, target }

// Firestore: users/{uid}/sessions/{sessionId}
Session { type: "training" | "game", title, date, durationMin, calories, sports[], rating, notes,
          // training:
          planId, results: DrillResult[], totals: { volumeKg, made, attempted, reps, minutes }, newRecords[],
          // game:
          game: { sport, opponent, outcome, teamScore, opponentScore, stats } }
DrillResult { drillId, name, sport, skill, metric, met, skipped,
              sets?: [{ reps, weightKg? }], made?, attempted?, minutes? }
```

How the three resources are connected: a **plan item** points to a **drill** (`drillId`);
a **session** points to its **plan** (`planId`) and every result points to a **drill**.
Finishing a session changes both the sessions collection and the plan.

### Security

[`firestore.rules`](firestore.rules): every document lives under `users/{uid}` and can only
be read or written when `request.auth.uid == uid`. The rules also validate data (name lengths,
1–12 plan items, session type and duration) and forbid editing a logged session. So even
a request sent around the React app cannot read or change another user's data.

---

## How the requirements are solved

- **Debounce** — `useDebounce` (400 ms) between the search box and the URL.
- **No duplicate requests** — the request runs only when the normalized query string changes
  (`" Squat"` = `"squat"`); `requestCache` reuses running requests and keeps answers for 60 s.
- **Out-of-order answers** — `useFetch` numbers every request and only accepts the latest one.
- **Loading / error / empty / invalid id** — `Spinner`, `ErrorState` (with *Try again*),
  `EmptyState`, "Drill not found" for unknown ids; the old page stays visible while the next loads.
- **Personal data** — guest favorites in localStorage, moved into the account at login;
  everything else in Firestore under the user's id, so it is still there after logout/login.
- **Offline** — the service worker caches the app shell (cache-first) and `api/drills.json`
  (network-first, with an "offline copy" notice); Firestore caches plans and sessions in
  IndexedDB and syncs offline changes later; a running session is saved as a draft.
  If needed data is missing offline, the dedicated **Offline page** is shown
  (`public/offline.html` is the fallback when the app itself is not cached).
- **Cache invalidation** — each build gets a new shell cache and old ones are deleted on
  activate; *Refresh* on the drills page clears the request cache; coming back online refetches.

## Tests

`npm test` — 35 tests: fake API (search, filters, sorting, paging, 404), training logic (scores,
totals, records, calories), dashboard stats, validation rules, Redux slices and thunks (auth errors,
guest/user favorites, plan business rule, finishTraining, memoized records, logout reset, toasts),
`useDebounce`, `useFetch` (stale answers, retry) and `ProtectedRoute`.
