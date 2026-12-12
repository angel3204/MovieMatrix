import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import InitialLoader from './components/InitialLoader';
import MainLayout from './layouts/MainLayout';

// Code-split route pages so each route loads on demand
const Home = lazy(() => import('./pages/Home'));
const Movies = lazy(() => import('./pages/Movies'));
const TVShows = lazy(() => import('./pages/TVShows'));
const NewPopular = lazy(() => import('./pages/NewPopular'));
const MyList = lazy(() => import('./pages/MyList'));
const Search = lazy(() => import('./pages/Search'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const MovieDetails = lazy(() => import('./pages/MovieDetails'));
const MovieOverview = lazy(() => import('./pages/MovieOverview'));
const MovieCast = lazy(() => import('./pages/MovieCast'));
const MovieReviews = lazy(() => import('./pages/MovieReviews'));
const MoodMatcher = lazy(() => import('./pages/MoodMatcher'));
const NotFound = lazy(() => import('./pages/NotFound'));

function AppRoutes() {
    const { loading } = useAuth();

    // Show splash screen while AuthContext checks saved session in localStorage
    if (loading) {
        return <InitialLoader isSuspenseFallback />;
    }

    return (
        <Suspense fallback={<InitialLoader isSuspenseFallback />}>
            <Routes>
                <Route path="/" element={<MainLayout />}>
                    <Route index element={<Home />} />
                    <Route path="movies" element={<Movies />} />
                    <Route path="tv-shows" element={<TVShows />} />
                    <Route path="new-popular" element={<NewPopular />} />
                    <Route path="mood" element={<MoodMatcher />} />
                    <Route
                        path="my-list"
                        element={
                            <ProtectedRoute>
                                <MyList />
                            </ProtectedRoute>
                        }
                    />
                    <Route path="search" element={<Search />} />
                    <Route path="login" element={<Login />} />
                    <Route path="register" element={<Register />} />
                    <Route path="movie/:movieId" element={<MovieDetails />}>
                        <Route index element={<MovieOverview />} />
                        <Route path="cast" element={<MovieCast />} />
                        <Route path="reviews" element={<MovieReviews />} />
                    </Route>
                    <Route path="*" element={<NotFound />} />
                </Route>
            </Routes>
        </Suspense>
    );
}

export default function App() {
    return (
        <LanguageProvider>
            <ThemeProvider>
                <AuthProvider>
                    <BrowserRouter>
                        <AppRoutes />
                    </BrowserRouter>
                </AuthProvider>
            </ThemeProvider>
        </LanguageProvider>
    );
}
