import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import InitialLoader from '../components/InitialLoader';
import ThemeRipple from '../components/ThemeRipple';
import Toast from '../components/Toast';
import TrailerModal from '../components/TrailerModal';
import BackToTop from '../components/BackToTop';

export default function MainLayout() {
    const location = useLocation();
    // Keep MovieDetails mounted across nested /cast and /reviews tab transitions
    const routeTransitionKey = location.pathname.startsWith('/movie/')
        ? 'movie-details'
        : location.pathname;

    // Scroll to top when navigating to a new top-level page
    useEffect(() => {
        if (!location.pathname.startsWith('/movie/')) {
            window.scrollTo(0, 0);
        }
    }, [location.pathname]);

    return (
        <div className="movie-matrix-app">
            {/* Keyboard accessibility skip link */}
            <a href="#main-content" className="skip-to-content">
                Skip to main content
            </a>

            {/* Splash screen loader */}
            <InitialLoader />

            {/* Theme ripple background transition */}
            <ThemeRipple />

            {/* Single global Toast driven by Redux uiSlice */}
            <Toast />

            {/* Master Navbar */}
            <Navbar />

            {/* Main Page Content */}
            <main id="main-content" tabIndex={-1}>
                <div key={routeTransitionKey} className="route-fade-in">
                    <Outlet />
                </div>
            </main>

            {/* Footer */}
            <Footer />

            {/* Floating Back-to-Top button */}
            <BackToTop />

            {/* Global Video Trailer Modal */}
            <TrailerModal />
        </div>
    );
}
