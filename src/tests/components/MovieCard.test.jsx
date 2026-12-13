import React from 'react';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect } from 'vitest';
import MovieCard from '../../components/MovieCard';
import { renderWithProviders } from '../testUtils';

const SAMPLE_MOVIE = {
    id: 'matrix-awakens',
    title: 'The Matrix Awakens',
    type: 'movie',
    thumb: '/assets/matrix_awakens.jpg',
    year: '2023',
    defaultRating: 8.8,
    rating: '16+',
    duration: '2h 16m',
    genre: 'Sci-Fi, Action',
    isPopular: true
};

describe('MovieCard component', () => {
    it('renders movie title and toggles My List membership in Redux store', async () => {
        const user = userEvent.setup();
        const { store } = renderWithProviders(<MovieCard movie={SAMPLE_MOVIE} />);

        expect(screen.getByText('The Matrix Awakens')).toBeInTheDocument();
        expect(store.getState().movies.myList).toEqual([]);

        const addBtn = screen.getByRole('button', { name: /add to my list/i });
        await user.click(addBtn);

        expect(store.getState().movies.myList).toContain('matrix-awakens');
        expect(store.getState().ui.toast.visible).toBe(true);

        const removeBtn = screen.getByRole('button', { name: /remove from my list/i });
        await user.click(removeBtn);

        expect(store.getState().movies.myList).not.toContain('matrix-awakens');
    });
});
