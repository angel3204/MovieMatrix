import { createSlice } from '@reduxjs/toolkit';

const getInitialLandingVisibility = () => {
    try {
        return sessionStorage.getItem('movieMatrixIntroSeen') !== 'true';
    } catch {
        return false;
    }
};

const initialState = {
    toast: {
        message: null,
        type: 'info', // 'info' | 'success' | 'warning' | 'error'
        id: null,
        visible: false
    },
    activeTrailerItem: null,
    showLanding: getInitialLandingVisibility()
};

const uiSlice = createSlice({
    name: 'ui',
    initialState,
    reducers: {
        showToast: (state, action) => {
            const { message, type = 'info' } = typeof action.payload === 'string'
                ? { message: action.payload, type: 'info' }
                : action.payload;

            state.toast = {
                message,
                type,
                id: Date.now(),
                visible: true
            };
        },
        hideToast: (state) => {
            state.toast.visible = false;
            state.toast.message = null;
        },
        openTrailer: (state, action) => {
            state.activeTrailerItem = action.payload || null;
        },
        closeTrailer: (state) => {
            state.activeTrailerItem = null;
        },
        openFrontPage: (state) => {
            try {
                sessionStorage.removeItem('movieMatrixIntroSeen');
                document.documentElement.classList.remove('intro-seen');
            } catch {
                // Ignore storage errors
            }
            state.showLanding = true;
        },
        dismissLanding: (state) => {
            try {
                sessionStorage.setItem('movieMatrixIntroSeen', 'true');
                document.documentElement.classList.add('intro-seen');
            } catch {
                // Ignore storage errors
            }
            state.showLanding = false;
        }
    }
});

export const {
    showToast,
    hideToast,
    openTrailer,
    closeTrailer,
    openFrontPage,
    dismissLanding
} = uiSlice.actions;

export const selectToast = (state) => state.ui.toast;
export const selectActiveTrailer = (state) => state.ui.activeTrailerItem;
export const selectShowLanding = (state) => state.ui.showLanding;

export default uiSlice.reducer;
