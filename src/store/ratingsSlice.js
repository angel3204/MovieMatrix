import { createSlice } from '@reduxjs/toolkit';

const RATINGS_STORAGE_KEY = 'movieMatrix_userRatings';

const loadSavedRatings = () => {
    try {
        const raw = localStorage.getItem(RATINGS_STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch {
        return {};
    }
};

const persistRatings = (ratingsById) => {
    try {
        localStorage.setItem(RATINGS_STORAGE_KEY, JSON.stringify(ratingsById));
    } catch {
        // Ignore storage quota or private mode errors
    }
};

const initialState = {
    byId: loadSavedRatings()
};

const ratingsSlice = createSlice({
    name: 'ratings',
    initialState,
    reducers: {
        setRating: (state, action) => {
            const { id, rating } = action.payload || {};
            if (!id || rating === undefined || rating === null) return;
            state.byId[String(id)] = Number(rating);
            persistRatings(state.byId);
        },
        removeRating: (state, action) => {
            const id = action.payload;
            if (!id) return;
            delete state.byId[String(id)];
            persistRatings(state.byId);
        },
        clearRatings: (state) => {
            state.byId = {};
            persistRatings(state.byId);
        }
    }
});

export const { setRating, removeRating, clearRatings } = ratingsSlice.actions;

export const selectUserRatings = (state) => state.ratings.byId;
export const selectRatingById = (id) => (state) => state.ratings.byId[String(id)] ?? null;

export default ratingsSlice.reducer;
