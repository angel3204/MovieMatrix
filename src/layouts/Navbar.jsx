import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
    selectAllMedia,
    selectMyListCount,
    selectSearchQuery,
    setSearchQuery
} from '../store/movieSlice';
import { selectUserRatings } from '../store/ratingsSlice';
import { showToast } from '../store/uiSlice';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLang } from '../context/LanguageContext';
import { t } from '../data/translations';

const THEME_OPTIONS = [
    { id: 'midnight-matrix', dotClass: 'dot-midnight', labelKey: 'midnightMatrix' },
    { id: 'cyber-neon', dotClass: 'dot-neon', labelKey: 'cyberNeon' },
    { id: 'ocean-noir', dotClass: 'dot-ocean', labelKey: 'oceanNoir' },
    { id: 'sunset-cinema', dotClass: 'dot-sunset', labelKey: 'sunsetCinema' }
];

export default function Navbar() {
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useDispatch();

    const { user: currentUser, logout } = useAuth();
    const { theme: currentTheme, changeTheme } = useTheme();
    const { lang, changeLang } = useLang();

    const myListCount = useSelector(selectMyListCount);
    const searchQuery = useSelector(selectSearchQuery);
    const catalogData = useSelector(selectAllMedia);
    const userRatings = useSelector(selectUserRatings);

    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [searchActive, setSearchActive] = useState(false);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [themeMenuOpen, setThemeMenuOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);

    const navRef = useRef(null);
    const searchBoxRef = useRef(null);
    const searchInputRef = useRef(null);
    const themeDropdownRef = useRef(null);
    const userMenuRef = useRef(null);

    // Close mobile menu and dropdowns automatically when route changes
    useEffect(() => {
        setMobileMenuOpen(false);
        setShowSuggestions(false);
        setThemeMenuOpen(false);
        setUserMenuOpen(false);
    }, [location.pathname, location.search]);

    // Navbar scroll listener: transparent over hero, solid dark after 50px
    useEffect(() => {
        let ticking = false;
        const updateScrolled = () => {
            setScrolled(window.scrollY > 50);
            ticking = false;
        };

        const handleScroll = () => {
            if (!ticking) {
                window.requestAnimationFrame(updateScrolled);
                ticking = true;
            }
        };

        updateScrolled();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Click outside and Escape key listener for menus/dropdowns
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (navRef.current && !navRef.current.contains(e.target)) {
                setMobileMenuOpen(false);
            }
            if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
                setShowSuggestions(false);
                setSearchActive(false);
            }
            if (themeDropdownRef.current && !themeDropdownRef.current.contains(e.target)) {
                setThemeMenuOpen(false);
            }
            if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
                setUserMenuOpen(false);
            }
        };

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                setMobileMenuOpen(false);
                setShowSuggestions(false);
                setThemeMenuOpen(false);
                setUserMenuOpen(false);
            }
        };

        document.addEventListener('click', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('click', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    // Search suggestions calculation
    const suggestions = useMemo(() => {
        const clean = searchQuery ? searchQuery.trim().toLowerCase() : '';
        if (!clean) return [];
        return catalogData
            .filter(item => (item.title ? item.title.toLowerCase().includes(clean) : false))
            .slice(0, 5);
    }, [searchQuery, catalogData]);

    const handleSearchToggle = () => {
        setSearchActive(prev => {
            const next = !prev;
            if (next && searchInputRef.current) {
                setTimeout(() => searchInputRef.current.focus(), 50);
            }
            return next;
        });
    };

    const handleSearchSubmit = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            setShowSuggestions(false);
            const query = searchQuery.trim();
            if (query) {
                navigate(`/search?q=${encodeURIComponent(query)}`);
            } else {
                navigate('/search');
            }
        }
    };

    const handleClearClick = () => {
        dispatch(setSearchQuery(''));
        setShowSuggestions(false);
        if (location.pathname === '/search') {
            navigate('/search');
        }
    };

    const handleSuggestionClick = (item) => {
        setShowSuggestions(false);
        navigate(`/movie/${item.id}`);
    };

    const handleSignOut = () => {
        setUserMenuOpen(false);
        logout();
        dispatch(showToast({ message: 'Signed out successfully 👋', type: 'warning' }));
    };

    const placeholderText = location.pathname.startsWith('/movies')
        ? t('searchPlaceholderMovies', lang)
        : location.pathname.startsWith('/tv')
        ? t('searchPlaceholderTv', lang)
        : t('searchPlaceholder', lang);

    const userFirstName = currentUser && currentUser.name
        ? currentUser.name.split(' ')[0]
        : 'User';

    const userInitials = currentUser && currentUser.name
        ? currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
        : 'U';

    return (
        <nav id="navbar" ref={navRef} className={scrolled ? 'scrolled' : ''} aria-label="Main navigation">
            <div className="nav-left">
                <div className="nav-brand-row">
                    <Link
                        to="/"
                        className="logo"
                        id="logo-btn"
                        style={{ textDecoration: 'none' }}
                    >
                        MOVIE MATRIX
                    </Link>

                    <button
                        type="button"
                        className="mobile-menu-btn"
                        aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                        aria-expanded={mobileMenuOpen}
                        aria-controls="primary-nav-links"
                        onClick={() => setMobileMenuOpen(prev => !prev)}
                    >
                        <span aria-hidden="true">{mobileMenuOpen ? '✕' : '☰'}</span>
                    </button>
                </div>

                <ul id="primary-nav-links" className={`nav-links ${mobileMenuOpen ? 'mobile-open' : ''}`}>
                    <li>
                        <NavLink
                            to="/"
                            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                            end
                        >
                            {t('navHome', lang)}
                        </NavLink>
                    </li>
                    <li>
                        <NavLink
                            to="/tv-shows"
                            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                        >
                            {t('navTvShows', lang)}
                        </NavLink>
                    </li>
                    <li>
                        <NavLink
                            to="/movies"
                            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                        >
                            {t('navMovies', lang)}
                        </NavLink>
                    </li>
                    <li>
                        <NavLink
                            to="/new-popular"
                            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                        >
                            {t('navNewPopular', lang)}
                        </NavLink>
                    </li>
                    <li>
                        <NavLink
                            to="/mood"
                            className={({ isActive }) => `nav-item mood-nav-item ${isActive ? 'active' : ''}`}
                        >
                            <span>{t('navMood', lang)}</span>
                        </NavLink>
                    </li>
                    <li>
                        <NavLink
                            to="/my-list"
                            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                        >
                            <span>{t('navMyList', lang)}</span>{' '}
                            <span className="badge" id="mylist-count">{myListCount}</span>
                        </NavLink>
                    </li>
                </ul>
            </div>

            <div className="nav-right">
                <div
                    className={`search-box ${searchActive || searchQuery || location.pathname === '/search' ? 'active' : ''}`}
                    id="search-box"
                    ref={searchBoxRef}
                >
                    <button
                        className="search-btn"
                        id="search-toggle-btn"
                        aria-label="Search"
                        type="button"
                        onClick={handleSearchToggle}
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <circle cx="11" cy="11" r="8"></circle>
                            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                        </svg>
                    </button>
                    <label htmlFor="search-input" className="sr-only">
                        {placeholderText}
                    </label>
                    <input
                        type="text"
                        id="search-input"
                        ref={searchInputRef}
                        placeholder={placeholderText}
                        value={searchQuery}
                        autoComplete="off"
                        aria-label="Search titles, genres, or actors"
                        onChange={(e) => {
                            dispatch(setSearchQuery(e.target.value));
                            setShowSuggestions(e.target.value.trim().length > 0);
                        }}
                        onKeyDown={handleSearchSubmit}
                        onFocus={() => {
                            setSearchActive(true);
                            if (searchQuery.trim().length > 0) {
                                setShowSuggestions(true);
                            }
                        }}
                        onBlur={() => {
                            if (!searchQuery.trim()) {
                                setSearchActive(false);
                            }
                        }}
                    />
                    {searchQuery && (
                        <button
                            className="clear-search-btn"
                            id="clear-search-btn"
                            aria-label="Clear search"
                            type="button"
                            onClick={handleClearClick}
                        >
                            &times;
                        </button>
                    )}

                    {showSuggestions && suggestions.length > 0 && (
                        <div className="search-suggestions-dropdown" id="search-suggestions-dropdown" role="listbox" aria-label="Search suggestions">
                            {suggestions.map(item => {
                                const uRating = userRatings ? userRatings[item.id] : null;
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        className="suggestion-item"
                                        onClick={() => handleSuggestionClick(item)}
                                        style={{ width: '100%', background: 'none', border: 'none', textAlign: 'left' }}
                                    >
                                        <img
                                            src={item.thumb || '/assets/matrix_awakens.jpg'}
                                            alt={item.title}
                                            className="suggestion-thumb"
                                            loading="lazy"
                                            onError={(e) => {
                                                e.currentTarget.onerror = null;
                                                e.currentTarget.src = '/assets/matrix_awakens.jpg';
                                            }}
                                        />
                                        <div className="suggestion-info">
                                            <span className="suggestion-title">{item.title}</span>
                                            <div className="suggestion-meta">
                                                <span style={{ color: '#fbbf24', fontWeight: 700 }}>
                                                    ⭐ {item.defaultRating || '8.5'}/10
                                                </span>
                                                <span>• {item.year}</span>
                                                <span className="suggestion-type">{item.type.toUpperCase()}</span>
                                                {uRating !== null && uRating !== undefined && (
                                                    <span style={{ color: '#fbbf24', fontWeight: 700 }}>
                                                        • ★ {uRating}/10
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div
                    className={`theme-dropdown-wrapper ${themeMenuOpen ? 'active' : ''}`}
                    id="theme-dropdown-wrapper"
                    ref={themeDropdownRef}
                >
                    <button
                        className="theme-picker-btn"
                        id="theme-picker-btn"
                        aria-label="Choose Theme"
                        aria-expanded={themeMenuOpen}
                        title="Choose Color Theme"
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            setThemeMenuOpen(prev => !prev);
                        }}
                    >
                        <span className="theme-color-dot" id="theme-current-dot" aria-hidden="true" />
                        <span className="theme-btn-label">{t('themeLabel', lang)}</span>
                        <span className="dropdown-arrow" aria-hidden="true">▾</span>
                    </button>

                    <div className={`theme-dropdown-menu ${themeMenuOpen ? '' : 'hidden'}`} id="theme-dropdown-menu" role="menu">
                        {THEME_OPTIONS.map((opt) => (
                            <button
                                key={opt.id}
                                type="button"
                                role="menuitemradio"
                                aria-checked={currentTheme === opt.id}
                                className={`theme-option ${currentTheme === opt.id ? 'active' : ''}`}
                                data-theme={opt.id}
                                onClick={(e) => {
                                    changeTheme(opt.id, e);
                                    setThemeMenuOpen(false);
                                }}
                                style={{ width: '100%', background: 'none', border: 'none', textAlign: 'left' }}
                            >
                                <span className={`theme-dot ${opt.dotClass}`} aria-hidden="true" />
                                <span>{t(opt.labelKey, lang)}</span>
                            </button>
                        ))}
                        <div className="theme-shortcut-hint">
                            <span>Shortcut: Press <strong>&apos;T&apos;</strong></span>
                        </div>
                    </div>
                </div>

                {/* Language Selector */}
                <div className="lang-select-wrapper" id="nav-lang-select-wrapper" title="Select Language">
                    <span className="lang-globe-icon" aria-hidden="true">🌐</span>
                    <label htmlFor="nav-lang-select" className="sr-only">
                        Select Language
                    </label>
                    <select
                        className="lang-select"
                        id="nav-lang-select"
                        aria-label="Select Language"
                        value={lang}
                        onChange={(e) => changeLang(e.target.value)}
                    >
                        <option value="en">English</option>
                        <option value="hi">हिन्दी</option>
                    </select>
                    <span className="dropdown-arrow" aria-hidden="true" style={{ pointerEvents: 'none' }}>▾</span>
                </div>

                {!currentUser ? (
                    <Link
                        to="/login"
                        className="auth-btn"
                        id="nav-signin-btn"
                        style={{ textDecoration: 'none' }}
                    >
                        {t('signIn', lang)}
                    </Link>
                ) : (
                    <div
                        className="user-menu-wrapper"
                        id="user-menu-wrapper"
                        ref={userMenuRef}
                    >
                        <button
                            className="user-avatar-btn"
                            id="user-avatar-btn"
                            type="button"
                            aria-label="Open user account menu"
                            aria-expanded={userMenuOpen}
                            onClick={(e) => {
                                e.stopPropagation();
                                setUserMenuOpen(prev => !prev);
                            }}
                        >
                            <span className="avatar-initials" id="user-initials">
                                {userInitials}
                            </span>
                            <span className="user-name-label" id="user-name-label">
                                {userFirstName}
                            </span>
                            <span className="dropdown-arrow" aria-hidden="true">▾</span>
                        </button>
                        <div className={`user-dropdown-menu ${userMenuOpen ? '' : 'hidden'}`} id="user-dropdown-menu">
                            <div className="user-dropdown-header">
                                <strong id="user-full-name">
                                    <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--accent-color)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '2px' }}>
                                        {t('welcomeBack', lang)} 👋
                                    </span>
                                    {currentUser.name}
                                </strong>
                                <span id="user-email-text" className="user-email-text">
                                    {currentUser.email}
                                </span>
                            </div>
                            <div className="user-dropdown-divider" />
                            <Link
                                to="/my-list"
                                className="user-dropdown-item"
                                style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}
                                onClick={() => setUserMenuOpen(false)}
                            >
                                🎬 <span>{t('navMyList', lang)}</span>
                            </Link>
                            <button
                                type="button"
                                className="user-dropdown-item signout-item"
                                id="nav-signout-btn"
                                onClick={handleSignOut}
                                style={{ width: '100%', background: 'none', border: 'none', textAlign: 'left' }}
                            >
                                🚪 <span>{t('signOut', lang)}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
}
