import { describe, it, expect, vi } from 'vitest';
import { formatTMDBItem, fetchWithRetry } from '../../services/movieApi';

describe('movieApi helpers', () => {
    it('formatTMDBItem formats a TMDB movie payload into Movie Matrix schema', () => {
        const rawMovie = {
            id: 550,
            title: 'Fight Club',
            release_date: '1999-10-15',
            poster_path: '/poster.jpg',
            backdrop_path: '/backdrop.jpg',
            genre_ids: [18, 53],
            vote_average: 8.43,
            runtime: 139,
            overview: 'An insomniac office worker...',
            adult: false
        };

        const formatted = formatTMDBItem(rawMovie, 'movie');

        expect(formatted).toMatchObject({
            id: '550',
            title: 'Fight Club',
            type: 'movie',
            year: '1999',
            thumb: 'https://image.tmdb.org/t/p/w500/poster.jpg',
            bgImage: 'https://image.tmdb.org/t/p/original/backdrop.jpg',
            defaultRating: 8.4,
            rating: '16+',
            duration: '2h 19m',
            genre: 'Drama, Thriller'
        });
    });

    it('formatTMDBItem formats a TMDB TV show with fallback images when paths are missing', () => {
        const rawShow = {
            id: 1399,
            name: 'Dark Signal',
            first_air_date: '2025-02-01',
            vote_average: 9.1,
            number_of_seasons: 2
        };

        const formatted = formatTMDBItem(rawShow, 'tv');

        expect(formatted.type).toBe('tv');
        expect(formatted.title).toBe('Dark Signal');
        expect(formatted.year).toBe('2025');
        expect(formatted.duration).toBe('2 Seasons');
        expect(formatted.thumb).toBe('/assets/matrix_awakens.jpg');
        expect(formatted.isNew).toBe(true);
    });

    it('fetchWithRetry retries transient network errors up to 2 times and throws on non-OK HTTP responses', async () => {
        const fetchMock = vi.spyOn(globalThis, 'fetch')
            .mockRejectedValueOnce(new TypeError('Network error'))
            .mockResolvedValueOnce({
                ok: true,
                json: async () => ({ results: [1, 2] })
            });

        const data = await fetchWithRetry('https://example.test/api', { retries: 2, retryDelay: 1 });
        expect(data).toEqual({ results: [1, 2] });
        expect(fetchMock).toHaveBeenCalledTimes(2);

        fetchMock.mockResolvedValueOnce({ ok: false, status: 500 });
        await expect(fetchWithRetry('https://example.test/fail', { retries: 2, retryDelay: 1 }))
            .rejects.toThrow('TMDB API request failed with status: 500');
    });
});
