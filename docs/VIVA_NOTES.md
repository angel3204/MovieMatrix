# Movie Matrix — Technical Viva Q&A Notes

### 1. Why did you use Redux for `myList` and `userRatings`, but React Context for `theme` and `lang`?
`theme` (`ThemeContext`) and `lang` (`LanguageContext`) are simple, low-frequency UI preferences synced to DOM attributes (`data-theme`, `document.documentElement.lang`) and `localStorage`, so Context + custom hooks (`useTheme`, `useLang`) keep them lightweight. `myList`, `userRatings`, search, and TMDB catalogs involve async thunks, cross-page shared data, memoized `createSelector` filtering, and predictable action updates (`movieSlice`, `ratingsSlice`), which fit Redux Toolkit well.

### 2. How did you eliminate prop drilling from `App.jsx`?
Previously `App.jsx` built a 20+ property `sharedProps` object and passed it to `MainLayout` and `<Outlet context={...} />`. We moved theme and language to `ThemeContext` and `LanguageContext`, user ratings to `ratingsSlice`, trailer/landing/toast state to `uiSlice`, and search query to `movieSlice`. Now components read only what they need via hooks (`useSelector`, `useDispatch`, `useTheme`, `useLang`, `useAuth`).

### 3. Why is there only one `<Toast />` in `MainLayout.jsx`?
Keeping local `toast` state in `App.jsx` alongside Redux `uiSlice` caused duplicate state. Now any component dispatches `showToast({ message, type })` to `uiSlice`, and the single `<Toast />` in `MainLayout` subscribes to `selectToast`, auto-dismisses after 3.2 seconds via `hideToast()`, and renders with `role="status"` and `aria-live="polite"`.

### 4. How does `ProtectedRoute` work and how does it return the user after login?
`ProtectedRoute.jsx` reads `isAuthenticated` and `loading` from `useAuth()`. If `loading` is true, it shows a loading screen; if `!isAuthenticated`, it returns `<Navigate to="/login" state={{ from: location }} replace />`. In `Login.jsx` (and `Register.jsx`), once authentication succeeds, it reads `location.state?.from` (preserving `pathname` and `search`) and navigates back with `{ replace: true }`.

### 5. How do nested routes work in `MovieDetails`?
In `App.jsx`, `movie/:movieId` renders `MovieDetails`, with three child routes: `index` (`MovieOverview`), `cast` (`MovieCast`), and `reviews` (`MovieReviews`). `MovieDetails` renders the shared hero, poster, and `Tabs`, and renders `<Outlet context={{ movie, movieId }} />` where the active tab's child route mounts automatically based on the URL.

### 6. What does `React.lazy` + `<Suspense>` do in `App.jsx`?
`React.lazy(() => import('./pages/...'))` tells Vite/Rollup to split each page into its own JS chunk instead of bundling every page into the initial JS file. `<Suspense fallback={<InitialLoader isSuspenseFallback />}>` displays the Movie Matrix loader while a route chunk is being fetched over the network.

### 7. What is `manualChunks` in `vite.config.js` and why use it?
`manualChunks` groups `react`/`react-dom` (`react-vendor`), `react-router-dom` (`router-vendor`), and `@reduxjs/toolkit`/`react-redux` (`redux-vendor`) into separate bundle files. Since vendor dependencies change much less often than app code, browsers can keep those vendor chunks cached across deployments.

### 8. How does `useDebounce` work in `Search.jsx`?
`useDebounce(searchQuery, 450)` sets a `setTimeout` inside `useEffect` and clears it in the cleanup function whenever `searchQuery` changes. Only after the user stops typing for 450 ms does `debouncedQuery` update, triggering `fetchSearchThunk` instead of firing an API call on every keystroke.

### 9. How do you cancel stale API requests?
`movieApi.js` passes an `AbortSignal` into `fetch(url, { signal })` inside `fetchWithRetry`. In `Search.jsx`, `Home.jsx`, `Movies.jsx`, `TVShows.jsx`, and `MovieDetails.jsx`, `useEffect` calls `const promise = dispatch(thunk(...))` and returns `() => promise.abort()`, which triggers Redux Toolkit's `AbortController`. In `movieSlice`, `.rejected` ignores `action.meta?.aborted` so cancelled requests do not display error UI.

### 10. How does `fetchWithRetry` handle errors vs retries?
`fetchWithRetry` checks `if (!response.ok)` and throws an HTTP error immediately without retrying client/server status errors. For transient network failures (where `fetch` rejects), it retries up to `retries = 2` times with an abort-aware delay (`waitWithAbort`) before throwing.

### 11. What happens on every data-fetching screen for loading, empty, success, and error states?
`Home`, `Movies`, `TVShows`, `Search`, `MoodMatcher`, and `MovieDetails` each display `MovieSkeleton` while loading, `ErrorMessage` with a working `onRetry` button when the request fails, a clear `"No results found"` empty state when zero items match, and the movie grid/rows on success.

### 12. How is pagination implemented on `Movies` and `TVShows`?
Both pages track `page` and `hasMore` in `movieSlice`. A sentinel `div` at the bottom is observed by `IntersectionObserver` (with `rootMargin: '200px'`) to automatically fetch `page + 1` with `append: true` as the user scrolls down, alongside a manual "Load More" `Button` fallback.

### 13. Why wrap `MovieCard` and `MovieRow` in `React.memo`?
When a parent page updates unrelated state (such as `isLoadingMore` on `Movies` or filter bar UI), `React.memo` lets React skip re-rendering existing `MovieCard` and `MovieRow` instances whose props (`movie`, `rankNumber`, `searchQuery`) did not change.

### 14. Why did you use `createSelector` in `movieSlice.js`?
Plain selectors that call `.filter()` or return new object literals (`{ page, hasMore, status, error }`) return a fresh reference on every store update, causing React-Redux warnings and extra re-renders. `createSelector` memoizes the output and only recomputes when its input slices actually change.

### 15. Where do `useRef`, `useMemo`, and `useCallback` help in this project?
- `useRef`: DOM references for scrolling (`MovieRow`), click-outside detection (`Navbar`, `Dropdown`), timer IDs (`Toast`, `ThemeContext`), canvas animation (`HeroBanner`), and `IntersectionObserver` sentinel (`Movies`, `TVShows`).
- `useMemo`: Derived filtered lists (`MyList`, `Navbar` suggestions), active mood lookup (`MoodMatcher`), and Context value objects (`ThemeContext`, `LanguageContext`).
- `useCallback`: Stable handlers passed to memoized children or `useEffect` dependencies (`handleLoadMore`, `handleCardClick`, `handleScroll`, `loadMoodMovies`).

### 16. How are `Login` and `Register` forms validated?
Both pages use controlled inputs and pure functions in `src/utils/validators.js` (`validateLoginForm`, `validateRegisterForm`, `getPasswordRules`). Validation checks email format, login password length (>= 6), registration password rules (>= 8 chars, 1 uppercase, 1 special char), and confirm-password match, passing inline errors to `<Input error={...} />` and summary/auth errors to `<FormError />`.

### 17. What happens if `VITE_TMDB_API_KEY` is missing?
`movieApi.js` detects when `VITE_TMDB_API_KEY` is empty and falls back to the curated local `catalogData` (`src/data/catalogData.js`), so the app still renders titles for offline demos without hardcoding any API key. When a key is configured, real TMDB errors surface to `ErrorMessage` with a Retry button.

### 18. Why is `.env` excluded from Git and `.env.example` committed?
`.env` holds a personal TMDB API key and is listed in `.gitignore` so secrets are never pushed to GitHub. `.env.example` documents the required `VITE_TMDB_API_KEY=your_key_here` variable for teammates and deployment.

### 19. How did you test async Search and Redux behavior without hitting the real TMDB network?
In `src/tests/integration/Search.test.jsx`, `vi.stubEnv('VITE_TMDB_API_KEY', 'test-tmdb-key')` enables the API branch and `vi.spyOn(globalThis, 'fetch')` returns a deferred Promise. We verify that typing `"Inception"` triggers the debounce, shows `MovieSkeleton` while pending, and renders `"Inception"` once the mocked response resolves.

### 20. Why are `vercel.json` and `public/_redirects` needed for deployment?
Movie Matrix is a client-side SPA using `BrowserRouter`. If a user refreshes `/movies` or `/movie/550/cast`, a static host would return 404 unless configured to rewrite all routes to `index.html` (`vercel.json` for Vercel and `public/_redirects` for Netlify).
