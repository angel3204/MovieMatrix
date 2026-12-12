import { configureStore } from '@reduxjs/toolkit';
import movieReducer from './movieSlice';
import uiReducer from './uiSlice';
import ratingsReducer from './ratingsSlice';

export const store = configureStore({
    reducer: {
        movies: movieReducer,
        ui: uiReducer,
        ratings: ratingsReducer
    }
});

export default store;
