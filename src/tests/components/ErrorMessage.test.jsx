import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import ErrorMessage from '../../components/ErrorMessage';

describe('ErrorMessage component', () => {
    it('renders error details and invokes onRetry when Try Again is clicked', async () => {
        const user = userEvent.setup();
        const handleRetry = vi.fn();

        render(
            <ErrorMessage
                title="Network Error"
                message="Unable to reach TMDB."
                onRetry={handleRetry}
            />
        );

        expect(screen.getByRole('alert')).toBeInTheDocument();
        expect(screen.getByText('Network Error')).toBeInTheDocument();
        expect(screen.getByText('Unable to reach TMDB.')).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: /try again/i }));
        expect(handleRetry).toHaveBeenCalledTimes(1);
    });
});
