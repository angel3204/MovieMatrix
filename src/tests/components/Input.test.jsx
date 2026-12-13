import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import Input from '../../components/Input';

describe('Input component', () => {
    it('renders associated label and displays inline validation error', async () => {
        const user = userEvent.setup();
        const handleChange = vi.fn();

        render(
            <Input
                id="email-field"
                label="Email Address"
                value=""
                onChange={handleChange}
                error="Please enter a valid email address."
                required
            />
        );

        const input = screen.getByLabelText(/email address/i);
        expect(input).toBeInTheDocument();
        expect(screen.getByText(/please enter a valid email address\./i)).toBeInTheDocument();

        await user.type(input, 'a');
        expect(handleChange).toHaveBeenCalled();
    });
});
