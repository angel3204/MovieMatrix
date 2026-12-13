import { createSlice, createSelector } from '@reduxjs/toolkit';
import { selectAllMedia } from './movieSlice';

const RECENTLY_VIEWED_KEY = 'movieMatrix_recentlyViewed';
const MAX_RECENTLY_VIEWED = 10;

const loadRecentlyViewed = () => {
    try {
        const raw = localStorage.getItem(RECENTLY_VIEWED_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed.map(String).slice(0, MAX_RECENTLY_VIEWED) : [];
    } catch {
        return [];
    }
};

const persistRecentlyViewed = (ids) => {
    try {
        localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(ids));
    } catch {
        // Ignore storage quota or restricted mode errors
    }
};

const initialState = {
    ids: loadRecentlyViewed()
};

const recentlyViewedSlice = createSlice({
    name: 'recentlyViewed',
    initialState,
    reducers: {
        // Keep most recent movie ID first, deduplicate, and cap at 10 items
        addRecentlyViewed: (state, action) => {
            const id = action.payload ? String(action.payload) : '';
            if (!id) return;
            const withoutDuplicate = state.ids.filter((itemId) => itemId !== id);
            state.ids = [id, ...withoutDuplicate].slice(0, MAX_RECENTLY_VIEWED);
            persistRecentlyViewed(state.ids);
        },
        clearRecentlyViewed: (state) => {
            state.ids = [];
            persistRecentlyViewed([]);
        }
    }
});

export const { addRecentlyViewed, clearRecentlyViewed } = recentlyViewedSlice.actions;

export const selectRecentlyViewedIds = (state) => state.recentlyViewed.ids;

// Resolve IDs in most-recent-first order against loaded media items
export const selectRecentlyViewedItems = createSelector(
    [selectAllMedia, selectRecentlyViewedIds],
    (allMedia, ids) =>
        ids
            .map((id) => allMedia.find((item) => String(item.id) === String(id)))
            .filter(Boolean)
);

export default recentlyViewedSlice.reducer;
