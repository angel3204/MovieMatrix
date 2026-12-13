import React from 'react';
import { Routes, Route, MemoryRouter, useLocation } from 'react-router-dom';
import { render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { describe, it, expect } from 'vitest';
import ProtectedRoute from '../../components/ProtectedRoute';
import { AuthProvider } from '../../context/AuthContext';
import { LanguageProvider } from '../../context/LanguageContext';
import { ThemeProvider } from '../../context/ThemeContext';
import { createTestStore } from '../testUtils';

function MockLoginPage() {
    const location = useLocation();
    return (
        <div>
            <span>Login Screen</span>
            <span data-testid="redirect-from">{location.state?.from?.pathname || ''}</span>
        </div>
    );
}

function renderProtectedApp() {
    const store = createTestStore();
    return render(
        <Provider store={store}>
            <LanguageProvider>
                <ThemeProvider>
                    <AuthProvider>
                        <MemoryRouter initialEntries={['/my-list']}>
                            <Routes>
                                <Route
                                    path="/my-list"
                                    element={
                                        <ProtectedRoute>
                                            <div>Secret Watchlist</div>
                                        </ProtectedRoute>
                                    }
                                />
                                <Route path="/login" element={<MockLoginPage />} />
                            </Routes>
                        </MemoryRouter>
                    </AuthProvider>
                </ThemeProvider>
            </LanguageProvider>
        </Provider>
    );
}

describe('ProtectedRoute integration', () => {
    it('redirects unauthenticated users to /login and preserves the original pathname', async () => {
        renderProtectedApp();

        await waitFor(() => {
            expect(screen.getByText('Login Screen')).toBeInTheDocument();
        });
        expect(screen.getByTestId('redirect-from')).toHaveTextContent('/my-list');
    });

    it('renders protected children when user is authenticated', async () => {
        localStorage.setItem(
            'movieMatrix_currentUser',
            JSON.stringify({ name: 'Alex Morgan', email: 'alex@example.com' })
        );

        renderProtectedApp();

        await waitFor(() => {
            expect(screen.getByText('Secret Watchlist')).toBeInTheDocument();
        });
    });
});
