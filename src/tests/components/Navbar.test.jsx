import React from 'react';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach } from 'vitest';
import { Routes, Route } from 'react-router-dom';
import Navbar from '../../layouts/Navbar';
import { renderWithProviders } from '../testUtils';

describe('Navbar component', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    it('renders the logo, primary nav links, and action controls', () => {
        renderWithProviders(<Navbar />);

        expect(screen.getByRole('link', { name: 'MOVIE MATRIX' })).toHaveClass('navbar-logo');
        expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'TV Shows' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Movies' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'New & Popular' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: /Mood Match/i })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: /My List/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /choose theme/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /select language/i })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Sign In' })).toBeInTheDocument();
    });

    it('toggles the mobile drawer and closes it on route change', async () => {
        const user = userEvent.setup();
        renderWithProviders(
            <Routes>
                <Route path="*" element={<Navbar />} />
            </Routes>
        );

        const toggleBtn = screen.getByRole('button', { name: /open navigation menu/i });
        const drawer = document.getElementById('navbar-drawer');
        expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');
        expect(drawer).not.toHaveClass('mobile-open');

        await user.click(toggleBtn);
        expect(toggleBtn).toHaveAttribute('aria-expanded', 'true');
        expect(drawer).toHaveClass('mobile-open');

        // Clicking a route link closes the drawer
        await user.click(screen.getByRole('link', { name: 'Movies' }));
        expect(drawer).not.toHaveClass('mobile-open');
    });

    it('renders Hindi navigation labels when Hindi language is selected', async () => {
        const user = userEvent.setup();
        renderWithProviders(<Navbar />);

        await user.click(screen.getByRole('button', { name: /select language/i }));
        await user.click(screen.getByRole('option', { name: /हिन्दी/i }));

        expect(screen.getByRole('link', { name: 'होम' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'टीवी शो' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'फ़िल्में' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'नया और लोकप्रिय' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: /मूड मैच/i })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: /मेरी सूची/i })).toBeInTheDocument();
    });

    it('shows the user initial avatar and profile dropdown when logged in', async () => {
        localStorage.setItem(
            'movieMatrix_currentUser',
            JSON.stringify({ name: 'Angel Arora', email: 'angel@example.com' })
        );
        const user = userEvent.setup();
        renderWithProviders(<Navbar />);

        const profileBtn = await screen.findByRole('button', { name: /open user account menu/i });
        expect(profileBtn).toHaveTextContent('A');
        expect(profileBtn).toHaveTextContent('Angel');

        await user.click(profileBtn);
        expect(screen.getByRole('option', { name: /My List/i })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: /Sign Out/i })).toBeInTheDocument();
    });
});
