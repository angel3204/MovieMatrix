import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import MainLayout from './layouts/MainLayout';

import Home from './pages/Home';
import Movies from './pages/Movies';
import TVShows from './pages/TVShows';
import NewPopular from './pages/NewPopular';
import MyList from './pages/MyList';
import Search from './pages/Search';
import Login from './pages/Login';
import Register from './pages/Register';
import MovieDetails from './pages/MovieDetails';
import MovieOverview from './pages/MovieOverview';
import MovieCast from './pages/MovieCast';
import MovieReviews from './pages/MovieReviews';
import MoodMatcher from './pages/MoodMatcher';
import NotFound from './pages/NotFound';

function AppRoutes() {
    const { loading } = useAuth();

    // Show splash screen while AuthContext checks saved session in localStorage
    if (loading) {
        return (
            <div className="initial-loader" style={{ position: 'fixed', inset: 0, zIndex: 9999 }}>
                <div className="loader-content">
                    <h1 className="loader-logo">MOVIE MATRIX</h1>
                    <p className="loader-sub">Initializing Movie Matrix...</p>
                    <div className="loader-progress-ring">
                        <div className="loader-bar-fill"></div>
                    </div>
                </div>
            </div>
        );
    }

    return (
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
