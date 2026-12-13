import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { showToast } from '../store/uiSlice';
import { MOVIE_MATRIX_LANG_KEY, t } from '../data/translations';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
    const dispatch = useDispatch();

    const [lang, setLang] = useState(() => {
        try {
            const saved = localStorage.getItem(MOVIE_MATRIX_LANG_KEY);
            if (saved === 'hi' || saved === 'en') return saved;
        } catch {
            // Ignore storage access errors in restricted environments
        }
        return 'en';
    });

    // Keep document lang attribute and localStorage synchronized
    useEffect(() => {
        document.documentElement.lang = lang;
        try {
            localStorage.setItem(MOVIE_MATRIX_LANG_KEY, lang);
        } catch {
            // Ignore storage errors
        }
    }, [lang]);

    const changeLang = useCallback((newLang) => {
        if (newLang !== 'en' && newLang !== 'hi') return;
        setLang(newLang);
        dispatch(showToast({ message: t('languageChangedMsg', newLang), type: 'info' }));
    }, [dispatch]);

    const toggleLang = useCallback(() => {
        const nextLang = lang === 'en' ? 'hi' : 'en';
        changeLang(nextLang);
    }, [lang, changeLang]);

    const value = useMemo(() => ({
        lang,
        changeLang,
        toggleLang
    }), [lang, changeLang, toggleLang]);

    return (
        <LanguageContext.Provider value={value}>
            {children}
        </LanguageContext.Provider>
    );
}

/**
 * Custom hook to access current language and language switcher
 */
export function useLang() {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useLang must be used within a LanguageProvider');
    }
    return context;
}

export default LanguageContext;
