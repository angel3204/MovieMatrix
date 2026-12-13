# Movie Matrix

A React 18 + Vite single-page streaming discovery application powered by the TMDB API, Redux Toolkit, and React Router v7.

## Live Demo

- **Live URL:** `https://your-movie-matrix-app.vercel.app` *(replace with deployed URL)*

## Screenshots

- *Home & Hero Slideshow* — `<!-- Add screenshot: docs/screenshots/home.png -->`
- *Movies & Filter Bar* — `<!-- Add screenshot: docs/screenshots/movies.png -->`
- *Mood Matcher* — `<!-- Add screenshot: docs/screenshots/mood.png -->`
- *Movie Details (Overview / Cast / Reviews)* — `<!-- Add screenshot: docs/screenshots/details.png -->`

## Key Features

- **TMDB Live Discovery & Fallback Catalog:** Trending, Popular, Top Rated, Upcoming Movies, and Popular TV Shows fetched via `src/services/movieApi.js` with `fetchWithRetry`, network retry (up to 2 attempts), `AbortController` cancellation, and local `catalogData` demo fallback when no API key is configured.
- **Debounced Search & Multi-Facet Filtering:** Live debounced search (`useDebounce`) with stale-request cancellation, media type/genre/year/rating filters, sorting, and highlighted query matches.
- **Infinite Scroll & Pagination:** `IntersectionObserver` automatic loading plus a manual "Load More" fallback on Movies and TV Shows pages.
- **Mood Matcher:** Curated mood and sub-vibe recommendations backed by TMDB `/discover` endpoints.
- **Nested Movie Details Routes:** `/movie/:movieId` renders Overview (`index`), Cast (`/cast`), and Reviews (`/reviews`) via React Router `<Outlet />`.
- **Protected Watchlist & User Ratings:** `/my-list` is guarded by `ProtectedRoute` (redirecting to `/login` and returning the user after authentication); watchlist items and 1–10 user ratings persist in `localStorage`.
- **Themes & Bilingual UI:** 4 dark themes with radial ripple transitions (`T` or `1`–`4` keyboard shortcuts) and English / Hindi (`en` / `hi`) switching (`L` keyboard shortcut) via Context API.

## Tech Stack

- **UI & Build:** React 18, Vite 5
- **Routing:** `react-router-dom` v7 (`BrowserRouter`, nested `<Outlet />`, `React.lazy` + `Suspense`)
- **State Management:** Redux Toolkit (`@reduxjs/toolkit`, `react-redux`) + React Context (`AuthContext`, `ThemeContext`, `LanguageContext`)
- **API:** TMDB REST API v3 via native `fetch` wrapper
- **Testing & Quality:** Vitest, React Testing Library, `jest-dom`, `user-event`, `jsdom`, ESLint

## Folder Structure

```text
movie_matrix_final/
├── docs/
│   ├── ARCHITECTURE.md     # Architecture, data flow, routing & state guide
│   └── VIVA_NOTES.md       # Technical viva Q&A grounded in this codebase
├── public/
│   ├── assets/             # Poster images and favicons served statically
│   └── _redirects          # Netlify SPA fallback rule
├── src/
│   ├── components/         # Reusable UI components (MovieCard, FilterBar, Input, Button, Toast, etc.)
│   ├── context/            # AuthContext, ThemeContext, LanguageContext
│   ├── data/               # Local fallback catalogData & EN/HI translations
│   ├── hooks/              # Custom hooks (useDebounce, usePageTitle)
│   ├── layouts/            # MainLayout, Navbar, Footer
│   ├── pages/              # Route pages (Home, Movies, TVShows, MovieDetails, Search, Login, etc.)
│   ├── services/           # TMDB API wrapper (fetchWithRetry, formatTMDBItem)
│   ├── store/              # Redux store, movieSlice, ratingsSlice, recentlyViewedSlice, uiSlice
│   ├── styles/             # Shared theme, layout, hero, component, and mood stylesheets
│   ├── tests/              # Unit, component, and integration tests
│   └── utils/              # Pure form validation helpers (validators.js)
├── .env.example            # Example environment configuration
├── eslint.config.js        # ESLint flat config (React + React Hooks)
├── vercel.json             # Vercel SPA rewrite configuration
└── vite.config.js          # Vite build, manualChunks, and Vitest configuration
```

## Setup & Scripts

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and add your TMDB v3 API key:
   ```env
   VITE_TMDB_API_KEY=your_key_here
   ```
   *(Never commit `.env` to git; it is listed in `.gitignore`.)*

3. **Run in development:**
   ```bash
   npm run dev
   ```

4. **Run tests:**
   ```bash
   npm test
   ```

5. **Run linter:**
   ```bash
   npm run lint
   ```

6. **Build for production:**
   ```bash
   npm run build
   ```

## Deployment (Vercel / Netlify)

Both hosting providers require SPA fallback routing so direct visits to routes like `/movies` or `/movie/550/cast` serve `index.html`:

- **Vercel:** Configured in `vercel.json` (`"source": "/(.*)"` -> `"/index.html"`).
- **Netlify:** Configured in `public/_redirects` (`/* /index.html 200`).
- **Environment Variable:** Set `VITE_TMDB_API_KEY` in your Vercel or Netlify project dashboard before deploying.
