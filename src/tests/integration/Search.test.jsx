import React from 'react';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import Search from '../../pages/Search';
import { renderWithProviders } from '../testUtils';

describe('Search integration', () => {
    it('debounces query, shows loading skeleton while fetching, and renders mocked TMDB results', async () => {
        vi.stubEnv('VITE_TMDB_API_KEY', 'test-tmdb-key');

        let resolveFetch;
        const pendingFetch = new Promise((resolve) => {
            resolveFetch = resolve;
        });

        const fetchMock = vi.spyOn(globalThis, 'fetch').mockReturnValueOnce(pendingFetch);
        const user = userEvent.setup();

        renderWithProviders(<Search />, { route: '/search' });

        const searchInput = screen.getByLabelText(/search movies and tv shows/i);
        await user.type(searchInput, 'Inception');

        // Wait for 450ms debounce to trigger fetch and show MovieSkeleton
        await waitFor(
            () => {
                expect(fetchMock).toHaveBeenCalledTimes(1);
                expect(screen.getByLabelText(/loading movies skeleton/i)).toBeInTheDocument();
            },
            { timeout: 2000 }
        );

        // Resolve mocked TMDB response
        resolveFetch({
            ok: true,
            json: async () => ({
                page: 1,
                total_pages: 1,
                total_results: 1,
                results: [
                    {
                        id: 27205,
                        media_type: 'movie',
                        title: 'Inception',
                        release_date: '2010-07-16',
                        vote_average: 8.8,
                        genre_ids: [878, 28],
                        overview: 'A thief who steals corporate secrets through dream-sharing technology.'
                    }
                ]
            })
        });

        await waitFor(() => {
            expect(screen.queryByLabelText(/loading movies skeleton/i)).not.toBeInTheDocument();
            expect(screen.getByText('Inception')).toBeInTheDocument();
        });
    });
});
