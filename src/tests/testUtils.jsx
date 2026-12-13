import React from 'react';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import movieReducer from '../store/movieSlice';
import uiReducer from '../store/uiSlice';
import ratingsReducer from '../store/ratingsSlice';
import recentlyViewedReducer from '../store/recentlyViewedSlice';
import { LanguageProvider } from '../context/LanguageContext';
import { ThemeProvider } from '../context/ThemeContext';
import { AuthProvider } from '../context/AuthContext';

export function createTestStore(preloadedState = undefined) {
    return configureStore({
        reducer: {
            movies: movieReducer,
            ui: uiReducer,
            ratings: ratingsReducer,
            recentlyViewed: recentlyViewedReducer
        },
        preloadedState
    });
}

export function renderWithProviders(
    ui,
    {
        route = '/',
        preloadedState = undefined,
        store = createTestStore(preloadedState),
        withRouter = true
    } = {}
) {
    function Wrapper({ children }) {
        const content = (
            <LanguageProvider>
                <ThemeProvider>
                    <AuthProvider>
                        {children}
                    </AuthProvider>
                </ThemeProvider>
            </LanguageProvider>
        );

        return (
            <Provider store={store}>
                {withRouter ? (
                    <MemoryRouter initialEntries={[route]}>{content}</MemoryRouter>
                ) : (
                    content
                )}
            </Provider>
        );
    }

    return {
        store,
        ...render(ui, { wrapper: Wrapper })
    };
}
