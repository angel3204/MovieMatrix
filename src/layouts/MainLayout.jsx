import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import InitialLoader from '../components/InitialLoader';
import ThemeRipple from '../components/ThemeRipple';
import Toast from '../components/Toast';
import TrailerModal from '../components/TrailerModal';

export default function MainLayout() {
    return (
        <div className="movie-matrix-app">
            {/* Splash screen loader */}
            <InitialLoader />

            {/* Theme ripple background transition */}
            <ThemeRipple />

            {/* Single global Toast driven by Redux uiSlice */}
            <Toast />

            {/* Master Navbar */}
            <Navbar />

            {/* Main Page Content */}
            <main id="main-content">
                <Outlet />
            </main>

            {/* Footer */}
            <Footer />

            {/* Global Video Trailer Modal */}
            <TrailerModal />
        </div>
    );
}
