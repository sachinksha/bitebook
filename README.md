# 🥗 BiteBook

BiteBook is a modern React web application for tracking daily meals. It demonstrates modern web development best practices with React, Firebase, and Vite while providing real, user-facing functionality.

## Project overview

BiteBook allows users to:
- Log breakfast, lunch, and dinner entries
- Mark meals as home-cooked, ordered, or skipped
- Store and retrieve data securely per user via Firebase
- View meal history, filter and sort entries, and analyze insights
- Import and export data using Excel files
- Login with Google using Firebase Authentication

## Why this project is educational

This repo is designed to teach several important web development concepts:
- React component architecture and hooks
- Context-based state sharing
- Cloud backend integration using Firebase Auth and Firestore
- Build tooling with Vite
- Error handling and mobile-safe storage fallbacks
- Deployment on Cloudflare Pages

## Live demo

The app is deployed at:
- https://bitebook.sachinkiranshah.com/

## Feature summary

### Meal logging
- Log meal descriptions with meal type, status, and preparation details
- Support home cooking, restaurant orders, and skipped meals
- Add order details for outside food (dine-in or delivery)
- Quickly reuse previous meal entries with drag-and-drop suggestions

### Data management
- Export meal history to an Excel file
- Import meal data from Excel using a template structure
- Replace all existing data with imported rows
- Clear your meal logs entirely for the signed-in user

### Insights and visualizations
- View meal activity through history and insights
- View history with edit and delete options and rich filter/sort controls
- Analyze top dishes and meal patterns
- Track who cooks most often and how frequently items are repeated

## Technology stack

- **React 19** — component-driven UI
- **Vite** — fast dev server and build tool
- **Firebase Auth** — Google login and authentication
- **Firebase Firestore** — cloud database for meal storage
- **Chart.js** — data visualization
- **XLSX** — Excel import/export
- **Cloudflare Pages** — hosting, rebuilt on every push to `main`

## File structure

Important files and folders:
- `src/main.jsx` — entry point, mounts the React app, wraps it in `AuthProvider`
- `src/App.jsx` — root app component, user gating, view rendering
- `src/context/` — shared React contexts and authentication provider
- `src/hooks/` — custom hook logic for data and UI state
- `src/components/` — UI building blocks and page views
- `src/utils/` — helper functions for persistence and formatting
- `src/firebase.js` — Firebase project initialization
- `docs/LEARNING.md` — in-depth documentation and learning guide

## Setup and running locally

Install dependencies:
```bash
npm install
```

Run the development server:
```bash
npm run dev
```

Build the production bundle:
```bash
npm run build
```

Preview the production build locally:
```bash
npm run preview
```

## Firebase setup

To run the app with Firebase locally:
1. Create a Firebase project at https://console.firebase.google.com/
2. Enable Google authentication in `Authentication` -> `Sign-in method`
3. Create a Firestore database in your Firebase project
4. Add your site's domain (and `localhost`) under `Authentication` -> `Authorized domains`
5. Put your Firebase web config in `.env.local` (git-ignored). `src/firebase.ts` reads these at build time:

```sh
VITE_FIREBASE_API_KEY=YOUR_API_KEY
VITE_FIREBASE_AUTH_DOMAIN=YOUR_PROJECT.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET=YOUR_PROJECT.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=YOUR_SENDER_ID
VITE_FIREBASE_APP_ID=YOUR_APP_ID
VITE_FIREBASE_MEASUREMENT_ID=YOUR_MEASUREMENT_ID
```

For the live site, set the same variables in the Cloudflare Pages project (Settings → Variables and secrets, Production).

### Try it locally without a Firebase account

The Firebase emulators stand in for sign-in and the database on your machine, with made-up data. Nothing touches the live project. They need Java 21 or newer; the npm script runs the Firebase CLI on Node 24 for you.

```sh
npm run emulators        # terminal 1: Auth + Firestore emulators (UI at http://127.0.0.1:4000)
npm run seed:emulator    # terminal 2: a "Demo User" and ~5 weeks of sample meals
npm run dev:emulator     # the app, using .env.emulator
```

Click sign in and pick **Demo User** in the emulator's account picker. Re-run the seed script to reset the data.

### Firestore security rules

Use these rules to ensure users only access their own meals:
```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /meals/{meal} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
  }
}
```

## Deployment

The app is hosted on Cloudflare Pages and lives at:
- https://bitebook.sachinkiranshah.com/

Cloudflare Pages builds the `main` branch (`npm run build`, output `dist`) and rebuilds on every push. The old address, bitebook-six.vercel.app, redirects there.

## Learning resources

This repo is not just an app — it is also a learning resource.
- React docs: https://react.dev/
- JavaScript guide: https://javascript.info/
- Firebase docs: https://firebase.google.com/docs
- Vite docs: https://vitejs.dev/

## Learn from this project

For a deeper explanation of the app architecture and concepts used here, read:
- [docs/LEARNING.md](docs/LEARNING.md)

## Useful commands

### Local development
```bash
npm run dev
```

### Production build
```bash
npm run build
```

### Preview production build
```bash
npm run preview
```

### Serve built app locally
```bash
npx serve dist 3000
```

## Notes

- Google login is required to use the app
- Meal data is saved per user in Firebase Firestore
- The app is built with modern React hooks and context
- Storage fallbacks are included for browsers that restrict session/local storage

## Contributing ideas

If you want to extend this project, possible improvements include:
- adding offline caching
- using React Router for deeper navigation
- adding user settings/profile pages
- using server-side rendering or serverless functions
- improving import validation and error handling

## Versions

Each release has a version number (`version` in package.json) and a git tag like `v1.2.0`. The app shows it at the bottom of the Data tab, with the exact commit in its tooltip. Every push to `main` still deploys; the commit tells those deploys apart, and the version names the releases worth naming.

- **Patch** (1.0.**1**): fixes only.
- **Minor** (1.**1**.0): something new or changed that users would notice.
- **Major** (**2**.0.0): breaks something users had: their stored meals or the import template.

To release, with everything committed: `npm version patch` (or `minor`, `major`) updates package.json, commits and tags it; then `git push --follow-tags`. Pushing a tag on its own never deploys.

## License

Copyright (C) 2026 Sachin Kiran Shah.

This program is free software: you can redistribute it and/or modify it under the terms of the GNU General Public License as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version. See [LICENSE](LICENSE).

Third-party libraries keep their own licences.

Versions up to and including commit `718b289` were released under the MIT License.
