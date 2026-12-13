import React from 'react';
import { Routes, Route, MemoryRouter } from 'react-router-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { describe, it, expect } from 'vitest';
import Login from '../../pages/Login';
import { AuthProvider } from '../../context/AuthContext';
import { LanguageProvider } from '../../context/LanguageContext';
import { ThemeProvider } from '../../context/ThemeContext';
import { createTestStore } from '../testUtils';

function renderLoginFlow(initialEntry = { pathname: '/login', state: { from: { pathname: '/my-list' } } }) {
    const store = createTestStore();
    return render(
        <Provider store={store}>
            <LanguageProvider>
                <ThemeProvider>
                    <AuthProvider>
                        <MemoryRouter initialEntries={[initialEntry]}>
                            <Routes>
                                <Route path="/login" element={<Login />} />
                                <Route path="/my-list" element={<div>My Watchlist Page</div>} />
                                <Route path="/" element={<div>Home Page</div>} />
                            </Routes>
                        </MemoryRouter>
                    </AuthProvider>
                </ThemeProvider>
            </LanguageProvider>
        </Provider>
    );
}

describe('Login integration', () => {
    it('shows inline validation error for invalid email and logs in with valid credentials', async () => {
        const user = userEvent.setup();
        localStorage.setItem(
            'movieMatrix_users',
            JSON.stringify([
                { name: 'Alex Morgan', email: 'alex@example.com', password: 'password123' }
            ])
        );

        renderLoginFlow();

        const emailInput = await screen.findByLabelText(/email address/i);
        const passwordInput = screen.getByLabelText(/^password/i);
        const submitBtn = screen.getByRole('button', { name: /^sign in$/i });

        // Invalid email shows inline error
        await user.type(emailInput, 'invalid-email');
        await user.type(passwordInput, 'password123');
        await user.click(submitBtn);

        expect(screen.getAllByText(/please enter a valid email address/i).length).toBeGreaterThan(0);

        // Fix email and submit valid credentials -> redirects back to /my-list
        await user.clear(emailInput);
        await user.type(emailInput, 'alex@example.com');
        await user.click(submitBtn);

        await waitFor(() => {
            expect(screen.getByText('My Watchlist Page')).toBeInTheDocument();
        });
    });
});
