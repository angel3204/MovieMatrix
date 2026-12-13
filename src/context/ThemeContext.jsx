import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { showToast } from '../store/uiSlice';
import { useLang } from './LanguageContext';
import { t } from '../data/translations';

export const VALID_THEMES = ['midnight-matrix', 'cyber-neon', 'ocean-noir', 'sunset-cinema'];

const THEME_TRANSLATION_KEYS = {
    'midnight-matrix': 'midnightMatrix',
    'cyber-neon': 'cyberNeon',
    'ocean-noir': 'oceanNoir',
    'sunset-cinema': 'sunsetCinema'
};

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
    const dispatch = useDispatch();
    const { lang, toggleLang } = useLang();
    const rippleTimerRef = useRef(null);

    const [theme, setTheme] = useState(() => {
        try {
            const saved = localStorage.getItem('movieMatrix_theme');
            if (saved && VALID_THEMES.includes(saved)) return saved;
            // Support legacy theme names saved in earlier versions
            if (saved === 'dark-matrix') return 'midnight-matrix';
            if (saved === 'ruby-velvet') return 'ocean-noir';
            if (saved === 'midnight-blue') return 'sunset-cinema';
        } catch {
            // Ignore storage errors
        }
        return 'midnight-matrix';
    });

    const [rippleState, setRippleState] = useState({ active: false, x: 0, y: 0 });

    // Apply theme attribute to document body and persist choice
    useEffect(() => {
        document.body.setAttribute('data-theme', theme);
        try {
            localStorage.setItem('movieMatrix_theme', theme);
        } catch {
            // Ignore storage errors
        }
    }, [theme]);

    // Clear pending ripple timer on unmount
    useEffect(() => {
        return () => clearTimeout(rippleTimerRef.current);
    }, []);

    const changeTheme = useCallback((themeName, clickEvent = null) => {
        if (!VALID_THEMES.includes(themeName)) return;

        let x = typeof window !== 'undefined' ? window.innerWidth / 2 : 0;
        let y = 60;
        if (clickEvent && clickEvent.clientX !== undefined) {
            x = clickEvent.clientX;
            y = clickEvent.clientY;
        }

        clearTimeout(rippleTimerRef.current);
        setRippleState({ active: true, x, y });
        rippleTimerRef.current = setTimeout(() => {
            setRippleState({ active: false, x: 0, y: 0 });
        }, 700);

        setTheme(themeName);
        const themeKey = THEME_TRANSLATION_KEYS[themeName] || 'midnightMatrix';
        dispatch(showToast({
            message: `${t('themeChangedTo', lang)}: ${t(themeKey, lang)}`,
            type: 'info'
        }));
    }, [lang, dispatch]);

    const cycleTheme = useCallback(() => {
        const currentIndex = VALID_THEMES.indexOf(theme);
        const nextIndex = (currentIndex + 1) % VALID_THEMES.length;
        changeTheme(VALID_THEMES[nextIndex]);
    }, [theme, changeTheme]);

    // Global keyboard shortcuts: 'T' / '1'-'4' for themes, 'L' for language
    useEffect(() => {
        const handleKeyDown = (e) => {
            // Preserve browser shortcuts like Ctrl+L or Cmd+T
            if (e.ctrlKey || e.metaKey || e.altKey) return;

            const targetEl = document.activeElement || e.target;
            const activeTag = targetEl?.tagName ? targetEl.tagName.toLowerCase() : '';
            const isEditable =
                activeTag === 'input' ||
                activeTag === 'textarea' ||
                activeTag === 'select' ||
                Boolean(targetEl?.isContentEditable) ||
                targetEl?.getAttribute?.('contenteditable') === 'true';

            if (isEditable) return;

            if (e.key === 't' || e.key === 'T') {
                e.preventDefault();
                cycleTheme();
            } else if (['1', '2', '3', '4'].includes(e.key)) {
                const idx = parseInt(e.key, 10) - 1;
                if (VALID_THEMES[idx]) {
                    changeTheme(VALID_THEMES[idx]);
                }
            } else if (e.key === 'l' || e.key === 'L') {
                e.preventDefault();
                toggleLang();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [cycleTheme, changeTheme, toggleLang]);

    const value = useMemo(() => ({
        theme,
        rippleState,
        changeTheme,
        cycleTheme,
        themes: VALID_THEMES
    }), [theme, rippleState, changeTheme, cycleTheme]);

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
}

/**
 * Custom hook to access active theme, ripple state, and theme actions
 */
export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
}

export default ThemeContext;
