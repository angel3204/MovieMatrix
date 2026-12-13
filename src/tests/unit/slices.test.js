import { describe, it, expect } from 'vitest';
import movieReducer, {
    addToMyList,
    removeFromMyList,
    toggleMyList,
    clearMyList,
    setSearchQuery,
    setGenreFilter,
    resetFilters
} from '../../store/movieSlice';
import uiReducer, { showToast, hideToast, openTrailer, closeTrailer } from '../../store/uiSlice';
import ratingsReducer, { setRating, clearRatings } from '../../store/ratingsSlice';
import recentlyViewedReducer, { addRecentlyViewed, clearRecentlyViewed } from '../../store/recentlyViewedSlice';

describe('Redux slices', () => {
    it('movieSlice toggles, adds, removes, and clears My List while persisting to localStorage', () => {
        let state = movieReducer(undefined, { type: '@@INIT' });
        state = movieReducer(state, addToMyList('matrix-awakens'));
        expect(state.myList).toContain('matrix-awakens');

        state = movieReducer(state, toggleMyList('cyber-heist'));
        expect(state.myList).toEqual(['matrix-awakens', 'cyber-heist']);

        state = movieReducer(state, removeFromMyList('matrix-awakens'));
        expect(state.myList).toEqual(['cyber-heist']);
        expect(JSON.parse(localStorage.getItem('movieMatrix_myList'))).toEqual(['cyber-heist']);

        state = movieReducer(state, clearMyList());
        expect(state.myList).toEqual([]);
    });

    it('movieSlice updates search query and resets filters', () => {
        let state = movieReducer(undefined, { type: '@@INIT' });
        state = movieReducer(state, setSearchQuery('matrix'));
        state = movieReducer(state, setGenreFilter('sci-fi'));
        expect(state.searchQuery).toBe('matrix');
        expect(state.filters.genre).toBe('sci-fi');

        state = movieReducer(state, resetFilters());
        expect(state.searchQuery).toBe('');
        expect(state.filters.genre).toBe('all');
    });

    it('uiSlice manages toast notifications and trailer modal item', () => {
        let state = uiReducer(undefined, { type: '@@INIT' });
        state = uiReducer(state, showToast({ message: 'Saved!', type: 'success' }));
        expect(state.toast.visible).toBe(true);
        expect(state.toast.message).toBe('Saved!');
        expect(state.toast.type).toBe('success');

        state = uiReducer(state, hideToast());
        expect(state.toast.visible).toBe(false);
        expect(state.toast.message).toBeNull();

        state = uiReducer(state, openTrailer({ id: '1', title: 'Matrix' }));
        expect(state.activeTrailerItem?.title).toBe('Matrix');

        state = uiReducer(state, closeTrailer());
        expect(state.activeTrailerItem).toBeNull();
    });

    it('ratingsSlice persists user ratings to localStorage', () => {
        let state = ratingsReducer(undefined, { type: '@@INIT' });
        state = ratingsReducer(state, setRating({ id: 'matrix-awakens', rating: 10 }));
        expect(state.byId['matrix-awakens']).toBe(10);
        expect(JSON.parse(localStorage.getItem('movieMatrix_userRatings'))).toEqual({
            'matrix-awakens': 10
        });

        state = ratingsReducer(state, clearRatings());
        expect(state.byId).toEqual({});
    });

    it('recentlyViewedSlice stores up to 10 unique IDs most-recent-first and persists to localStorage', () => {
        let state = recentlyViewedReducer(undefined, { type: '@@INIT' });

        for (let i = 1; i <= 12; i++) {
            state = recentlyViewedReducer(state, addRecentlyViewed(`movie-${i}`));
        }

        expect(state.ids).toHaveLength(10);
        expect(state.ids[0]).toBe('movie-12');
        expect(state.ids[9]).toBe('movie-3');

        // Re-viewing an existing movie moves it to the front without duplicating
        state = recentlyViewedReducer(state, addRecentlyViewed('movie-5'));
        expect(state.ids).toHaveLength(10);
        expect(state.ids[0]).toBe('movie-5');
        expect(state.ids.filter((id) => id === 'movie-5')).toHaveLength(1);
        expect(JSON.parse(localStorage.getItem('movieMatrix_recentlyViewed'))[0]).toBe('movie-5');

        state = recentlyViewedReducer(state, clearRecentlyViewed());
        expect(state.ids).toEqual([]);
    });
});
