import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import Button from '../../components/Button';

describe('Button component', () => {
    it('renders children and invokes onClick handler', async () => {
        const user = userEvent.setup();
        const handleClick = vi.fn();

        render(<Button onClick={handleClick}>Watch Now</Button>);

        const btn = screen.getByRole('button', { name: /watch now/i });
        await user.click(btn);
        expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('disables the button and shows loadingText while isLoading is true', async () => {
        const user = userEvent.setup();
        const handleClick = vi.fn();

        render(
            <Button isLoading loadingText="Signing In..." onClick={handleClick}>
                Sign In
            </Button>
        );

        const btn = screen.getByRole('button', { name: /signing in/i });
        expect(btn).toBeDisabled();
        await user.click(btn);
        expect(handleClick).not.toHaveBeenCalled();
    });
});
