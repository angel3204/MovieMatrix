import React from 'react';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect } from 'vitest';
import Navbar from '../../layouts/Navbar';
import Toast from '../../components/Toast';
import { renderWithProviders } from '../testUtils';

describe('LanguageSwitcher & L keyboard shortcut', () => {
    it('opens the language menu on click, selects Hindi, updates nav labels, and closes on Escape', async () => {
        const user = userEvent.setup();
        renderWithProviders(
            <>
                <Toast />
                <Navbar />
            </>
        );

        const langBtn = screen.getByRole('button', { name: /select language/i });
        expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument();
        expect(screen.queryByRole('listbox', { name: /language options/i })).not.toBeInTheDocument();

        // Clicking opens the menu
        await user.click(langBtn);
        expect(screen.getByRole('listbox', { name: /language options/i })).toBeInTheDocument();

        // Escape closes the menu and returns focus to button
        await user.keyboard('{Escape}');
        expect(screen.queryByRole('listbox', { name: /language options/i })).not.toBeInTheDocument();
        expect(langBtn).toHaveFocus();

        // Re-open and select HI -> changes visible nav label and persists lang
        await user.click(langBtn);
        await user.click(screen.getByRole('option', { name: /हिन्दी/i }));

        expect(screen.queryByRole('listbox', { name: /language options/i })).not.toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'होम' })).toBeInTheDocument();
        expect(localStorage.getItem('movieMatrixLanguage')).toBe('hi');
        expect(document.documentElement.lang).toBe('hi');
    });

    it('toggles language on pressing L outside inputs, and ignores L inside inputs', async () => {
        const user = userEvent.setup();
        renderWithProviders(
            <>
                <Toast />
                <Navbar />
            </>
        );

        expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument();

        // Pressing L inside the search input must NOT toggle language
        const searchInput = screen.getByLabelText(/search titles, genres, or actors/i);
        await user.click(searchInput);
        await user.keyboard('l');
        expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument();

        // Blur input and press L -> toggles to Hindi and shows toast
        searchInput.blur();
        await user.keyboard('l');
        expect(screen.getByRole('link', { name: 'होम' })).toBeInTheDocument();
        expect(screen.getByRole('status')).toHaveTextContent(/हिंदी/);

        // Press L again -> toggles back to English
        await user.keyboard('L');
        expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument();
    });
});
