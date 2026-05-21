# BiteBook 🥗

BiteBook is a personal daily meal journal — a Progressive Web App that lets you log, browse, and analyse what you eat every day. Built with **Vue 3** and **Firebase**.

---

## Features

- **Daily Log** — Record Breakfast, Lunch, and Dinner for any date
- **Entry types** — Home-cooked, Ordered (dine-in or delivery), or Skipped
- **Drag-and-drop** — Drag a recent meal chip onto a meal slot to pre-fill it
- **History** — Scrollable history with inline editing and filter/sort
- **Insights** — Charts, top dishes, streaks, and ordered-vs-home breakdown
- **Data Manager** — Export CSV / XLSX, import CSV, clear all data
- **Dark / light / system** theme toggle
- **Google Auth** — Sign in with Google; data is synced to Firestore per user

---

## Tech Stack

| Layer | Library |
|---|---|
| UI framework | Vue 3 (Composition API, `<script setup>`) |
| State management | Pinia |
| Build tool | Vite 6 |
| Types | TypeScript 5.7 |
| Auth + DB | Firebase (Auth, Firestore) |
| Charts | Chart.js |
| Export | XLSX |
| Fonts | Source Sans 3 (Google Fonts) |

---

## Getting Started

### 1. Install dependencies

```bash
npm install
# or
pnpm install
```

### 2. Set up Firebase

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable **Google sign-in** under Authentication → Sign-in method
3. Enable **Firestore Database**
4. Copy your Firebase config and add it to `.env`:

```bash
cp .env.example .env
```

Then fill in your actual values in `.env`.

### 3. Add Firestore indexes

In the Firebase console, go to Firestore → Indexes and create a composite index:

- **Collection**: `meals`
- **Fields**: `userId ASC`, `date DESC`

Or deploy the `firestore.indexes.json` if you have the Firebase CLI:

```bash
firebase deploy --only firestore:indexes
```

### 4. Add your domain to Firebase Auth

Under Authentication → Settings → Authorised domains, add `localhost` (already there) and your production domain.

### 5. Run the dev server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

---

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Type-check + build for production |
| `npm run type-check` | TypeScript type-check only |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Fix auto-fixable lint issues |

---

## Project Structure

```
src/
├── main.ts              # App entry point
├── App.vue              # Root component with auth gate + routing
├── firebase.ts          # Firebase app initialisation
├── types.ts             # Shared TypeScript types
├── styles/
│   └── app.css          # Global CSS variables (light + dark theme) & component styles
├── utils/
│   ├── dateUtils.ts     # Date helpers (today, fmtLong, daysAgo, …)
│   └── persistence.ts   # localStorage helpers + v1→v3 migration
├── stores/              # Pinia stores (replaces React Context + hooks)
│   ├── auth.ts          # Firebase Auth (Google sign-in / sign-out)
│   ├── food.ts          # Meal CRUD against Firestore + derived state
│   ├── meal.ts          # Temporary meal-context state (sessionStorage)
│   ├── theme.ts         # Light / dark / system theme with localStorage
│   └── toast.ts         # Short-lived toast notifications
└── components/
    ├── layout/
    │   └── AppHeader.vue  # Sticky header, tab navigation, auth controls
    ├── primitives/        # Reusable low-level UI components
    │   ├── AppBtn.vue
    │   ├── AppCard.vue
    │   ├── AppDatalists.vue
    │   ├── AppDivider.vue
    │   ├── AppField.vue
    │   ├── AppInput.vue
    │   ├── AppModal.vue
    │   ├── AppSelect.vue
    │   ├── AppToast.vue
    │   ├── EmptyState.vue
    │   ├── EntryBadge.vue
    │   ├── SectionHeading.vue
    │   └── TypePills.vue
    ├── features/          # Domain-specific feature components
    │   ├── EditModal.vue
    │   ├── FilterSortModal.vue
    │   ├── InsightChip.vue
    │   ├── MealCard.vue
    │   └── RecentMealsPanel.vue
    └── views/             # Top-level tab views
        ├── LogView.vue
        ├── HistoryView.vue
        ├── InsightsView.vue
        └── DataView.vue
```

---

## Key Design Decisions

- **Pinia over Vuex** — Pinia is the official Vue 3 state library; its composable store pattern maps directly onto the Composition API.
- **No router** — BiteBook is a single-page app with tab-based navigation managed entirely in `App.vue` with a reactive `active` ref.
- **CSS variables for theming** — All colours are declared as `--bb-*` custom properties in `src/styles/app.css`; the `[data-theme="dark"]` selector overrides them for dark mode. No Tailwind, no CSS-in-JS.
- **Contract-first Firestore** — Each document in the `meals` collection is typed via `MealEntry`; Pinia actions are the only mutation layer, keeping network code out of components.
- **Drag-to-fill** — The HTML Drag and Drop API transfers a `MealEntryInput` JSON payload from recent meal chips to meal card drop zones.

---

## Deployment

Build a production bundle:

```bash
npm run build
```

The output in `dist/` is a fully static set of HTML + JS + CSS files. Deploy it to any static host (Vercel, Netlify, Firebase Hosting, GitHub Pages, Cloudflare Pages, etc.).

**Firebase Hosting** example:

```bash
npm install -g firebase-tools
firebase login
firebase init hosting   # point to the dist/ folder
npm run build
firebase deploy
```

---

## Environment Variables

All variables must be prefixed with `VITE_` so Vite includes them in the client bundle.

| Variable | Description |
|---|---|
| `VITE_FIREBASE_API_KEY` | Firebase Web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Auth domain (e.g. `project.firebaseapp.com`) |
| `VITE_FIREBASE_PROJECT_ID` | Firestore project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Cloud Messaging sender ID |
| `VITE_FIREBASE_APP_ID` | Firebase app ID |
| `VITE_FIREBASE_MEASUREMENT_ID` | Google Analytics measurement ID (optional) |

---

## Contributing

1. Fork the repo
2. `npm install`
3. Copy `.env.example` → `.env` and fill in your Firebase config
4. `npm run dev`
5. Submit a PR with a clear description of your change

Please run `npm run lint` before opening a PR.

---

## License

MIT
