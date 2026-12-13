# Movie Matrix — Architecture Guide

## 1. Folder Structure

- `src/components/`: Reusable presentational and UI building blocks (`Button`, `Input`, `FormError`, `ErrorMessage`, `MovieSkeleton`, `MovieCard`, `MovieRow`, `MovieGrid`, `FilterBar`, `Dropdown`, `Modal`, `TrailerModal`, `Tabs`, `Toast`, `ThemeRipple`, `InitialLoader`, `ProtectedRoute`, `HeroBanner`).
- `src/pages/`: Route-level pages loaded lazily with `React.lazy` (`Home`, `Movies`, `TVShows`, `NewPopular`, `MyList`, `Search`, `MoodMatcher`, `Login`, `Register`, `MovieDetails`, `MovieOverview`, `MovieCast`, `MovieReviews`, `NotFound`, `CinematicLanding`).
- `src/layouts/`: App shell (`MainLayout`) containing `Navbar`, `<main id="main-content"><Outlet /></main>`, `Footer`, `Toast`, and `TrailerModal`.
- `src/context/`: React Context providers and custom hooks for low-frequency app-wide preferences and session state (`AuthContext` / `useAuth`, `ThemeContext` / `useTheme`, `LanguageContext` / `useLang`).
- `src/store/`: Redux Toolkit store (`store.js`) with three slices: `movieSlice.js`, `ratingsSlice.js`, and `uiSlice.js`.
- `src/services/`: REST API integration (`movieApi.js`) wrapping `fetch` with retry, HTTP status checks, `AbortController`, and TMDB-to-app normalization (`formatTMDBItem`).
- `src/hooks/`: Custom hooks (`useDebounce.js`).
- `src/utils/`: Pure validation helpers (`validators.js`).
- `src/data/`: Fallback local catalog (`catalogData.js`) and EN/HI translations (`translations.js`).

## 2. Data Flow (`API -> Redux -> Components`)

1. A page mounts or user input changes (for example, `Search` after `useDebounce` settles, or `Movies` on mount / infinite scroll).
2. The page dispatches a Redux Toolkit `createAsyncThunk` (such as `fetchHomeSections`, `fetchMoviesList`, `fetchTVShowsList`, `fetchMovieDetailsThunk`, or `fetchSearchThunk`), passing Redux's `signal` into `movieApi.js`.
3. `movieApi.js` executes `fetchWithRetry(url, { signal })`:
   - Checks `response.ok` and throws on non-OK HTTP statuses.
   - Retries transient network errors up to 2 times with short backoff.
   - Immediately aborts if the `AbortSignal` fires (e.g., user typed a new search query or navigated away).
   - Normalizes each TMDB payload via `formatTMDBItem`.
4. `movieSlice` handles `.pending` (loading), `.fulfilled` (data stored in state), and `.rejected` (ignores `action.meta.aborted`, otherwise stores `error`).
5. Components read derived, memoized slices via `createSelector` (`selectFilteredMovies`, `selectFilteredTVShows`, `selectFilteredMedia`, `selectMyListItems`) and render loading (`MovieSkeleton`), error (`ErrorMessage` + Retry), empty, or success UI.

## 3. Routing Map

```text
/                         -> MainLayout
  ├── (index)             -> Home (lazy)
  ├── movies              -> Movies (lazy, paginated + IntersectionObserver)
  ├── tv-shows            -> TVShows (lazy, paginated + IntersectionObserver)
  ├── new-popular         -> NewPopular (lazy)
  ├── mood                -> MoodMatcher (lazy)
  ├── search              -> Search (lazy, debounced + AbortController)
  ├── login               -> Login (lazy)
  ├── register            -> Register (lazy)
  ├── my-list             -> ProtectedRoute -> MyList (lazy)
  ├── movie/:movieId      -> MovieDetails (lazy)
  │     ├── (index)       -> MovieOverview (rendered inside <Outlet />)
  │     ├── cast          -> MovieCast (rendered inside <Outlet />)
  │     └── reviews       -> MovieReviews (rendered inside <Outlet />)
  └── *                   -> NotFound (lazy 404)
```

- **Protected Routes:** `ProtectedRoute` checks `useAuth()`. If unauthenticated, it returns `<Navigate to="/login" state={{ from: location }} replace />`. After login or registration, `Login` and `Register` read `location.state.from` and navigate back to the original path and query string.
- **Nested Routes:** `MovieDetails` keeps the shared hero backdrop, poster, metadata, and `Tabs`, while `<Outlet context={{ movie, movieId }} />` renders `MovieOverview`, `MovieCast`, or `MovieReviews`.

## 4. Global State Choices (Context vs Redux)

| State | Location | Why |
| --- | --- | --- |
| Auth session (`user`, `login`, `register`, `logout`) | `AuthContext` (`useAuth`) | Session lifecycle and auth methods are consumed infrequently across the tree and don't need Redux action logs. |
| Theme (`theme`, `rippleState`, `changeTheme`) | `ThemeContext` (`useTheme`) | Pure UI preference synced with `document.body[data-theme]` and `localStorage`; custom hook exposes theme & shortcuts cleanly. |
| Language (`lang`, `changeLang`) | `LanguageContext` (`useLang`) | Locale preference synced with `document.documentElement.lang` and `localStorage`. |
| Catalog, Watchlist (`myList`), Search, Filters | Redux `movieSlice` | Complex async thunks, pagination state, cross-page shared cache (`allMedia`), memoized filtering (`createSelector`), and `localStorage`-persisted watchlist CRUD. |
| User Ratings (`byId`) | Redux `ratingsSlice` | Persisted to `localStorage` and read across `MovieCard`, `MovieOverview`, and `Navbar` suggestions via selectors. |
| Global UI (`toast`, `activeTrailerItem`, `showLanding`) | Redux `uiSlice` | Single global `<Toast />` and `<TrailerModal />` in `MainLayout` triggered from any page, card, or context without prop drilling. |

## 5. Performance Optimizations

- **Route-level Code Splitting:** All route pages in `src/App.jsx` use `React.lazy()` wrapped in `<Suspense fallback={<InitialLoader isSuspenseFallback />} />`, splitting each page into a separate small chunk.
- **Vendor Chunk Splitting:** `vite.config.js` configures `manualChunks` to separate `react-vendor`, `router-vendor`, and `redux-vendor` from application code for better browser caching.
- **Memoization:** `MovieCard` and `MovieRow` are wrapped in `React.memo`; Redux derived list selectors use `createSelector`; `useCallback` and `useMemo` stabilize callbacks (`handleCardClick`, `handleScroll`, `handleLoadMore`, `handleSelectMovie`) and computed lists (`MyList` counts, `Navbar` suggestions).
- **Image Lazy Loading:** Poster `<img>` tags include `loading="lazy"` so off-screen cards defer network image decoding until needed.
