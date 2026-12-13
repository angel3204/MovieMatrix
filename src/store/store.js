import { configureStore } from '@reduxjs/toolkit';
import movieReducer from './movieSlice';
import uiReducer from './uiSlice';
import ratingsReducer from './ratingsSlice';
import recentlyViewedReducer from './recentlyViewedSlice';

export const store = configureStore({
    reducer: {
        movies: movieReducer,
        ui: uiReducer,
        ratings: ratingsReducer,
        recentlyViewed: recentlyViewedReducer
    }
});

export default store;
