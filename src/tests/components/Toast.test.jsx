import React from 'react';
import { screen, act } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Toast from '../../components/Toast';
import { showToast, hideToast } from '../../store/uiSlice';
import { renderWithProviders } from '../testUtils';

describe('Toast component', () => {
    it('renders toast message from Redux uiSlice and hides on hideToast', () => {
        const { store } = renderWithProviders(<Toast />, { withRouter: false });

        expect(screen.queryByRole('status')).not.toBeInTheDocument();

        act(() => {
            store.dispatch(showToast({ message: 'Added to watchlist', type: 'success' }));
        });

        const toastEl = screen.getByRole('status');
        expect(toastEl).toHaveTextContent('Added to watchlist');
        expect(toastEl).toHaveClass('toast-success');

        act(() => {
            store.dispatch(hideToast());
        });

        expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });
});
