import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useLang } from '../context/LanguageContext';

const LANGUAGE_OPTIONS = [
    { code: 'en', label: 'English', shortCode: 'EN' },
    { code: 'hi', label: 'हिन्दी', shortCode: 'HI' }
];

export default function LanguageSwitcher() {
    const { lang, changeLang } = useLang();
    const location = useLocation();

    const [isOpen, setIsOpen] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(() =>
        Math.max(0, LANGUAGE_OPTIONS.findIndex((opt) => opt.code === lang))
    );

    const wrapperRef = useRef(null);
    const buttonRef = useRef(null);

    const currentOption = LANGUAGE_OPTIONS.find((opt) => opt.code === lang) || LANGUAGE_OPTIONS[0];

    // Close menu on route change
    useEffect(() => {
        setIsOpen(false);
    }, [location.pathname, location.search]);

    // Close menu on outside click or Escape key
    useEffect(() => {
        if (!isOpen) return undefined;

        const handleClickOutside = (e) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };

        const handleDocumentKeyDown = (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                setIsOpen(false);
                buttonRef.current?.focus();
            }
        };

        document.addEventListener('click', handleClickOutside);
        document.addEventListener('keydown', handleDocumentKeyDown);
        return () => {
            document.removeEventListener('click', handleClickOutside);
            document.removeEventListener('keydown', handleDocumentKeyDown);
        };
    }, [isOpen]);

    const handleSelectOption = (code) => {
        changeLang(code);
        setIsOpen(false);
        buttonRef.current?.focus();
    };

    const handleToggleOpen = (e) => {
        e.stopPropagation();
        setIsOpen((prev) => {
            const next = !prev;
            if (next) {
                const activeIdx = LANGUAGE_OPTIONS.findIndex((opt) => opt.code === lang);
                setHighlightedIndex(activeIdx >= 0 ? activeIdx : 0);
            }
            return next;
        });
    };

    const handleKeyDown = (e) => {
        if (!isOpen) {
            if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
                e.preventDefault();
                const activeIdx = LANGUAGE_OPTIONS.findIndex((opt) => opt.code === lang);
                setHighlightedIndex(activeIdx >= 0 ? activeIdx : 0);
                setIsOpen(true);
            }
            return;
        }

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                setHighlightedIndex((prev) => (prev + 1) % LANGUAGE_OPTIONS.length);
                break;
            case 'ArrowUp':
                e.preventDefault();
                setHighlightedIndex((prev) => (prev - 1 + LANGUAGE_OPTIONS.length) % LANGUAGE_OPTIONS.length);
                break;
            case 'Enter':
            case ' ':
                e.preventDefault();
                if (LANGUAGE_OPTIONS[highlightedIndex]) {
                    handleSelectOption(LANGUAGE_OPTIONS[highlightedIndex].code);
                }
                break;
            case 'Escape':
                e.preventDefault();
                setIsOpen(false);
                buttonRef.current?.focus();
                break;
            case 'Tab':
                setIsOpen(false);
                break;
            default:
                break;
        }
    };

    return (
        <div
            className={`lang-dropdown-wrapper ${isOpen ? 'active' : ''}`}
            id="nav-lang-select-wrapper"
            ref={wrapperRef}
        >
            <button
                ref={buttonRef}
                type="button"
                id="nav-lang-btn"
                className="lang-picker-btn"
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                aria-label={`Select Language (${currentOption.label})`}
                title="Select Language (Press L to switch)"
                onClick={handleToggleOpen}
                onKeyDown={handleKeyDown}
            >
                <span className="lang-globe-icon" aria-hidden="true">🌐</span>
                <span className="lang-btn-label">{currentOption.label}</span>
                <span className="dropdown-arrow" aria-hidden="true">▾</span>
            </button>

            {isOpen && (
                <ul
                    id="nav-lang-menu"
                    className="lang-dropdown-menu"
                    role="listbox"
                    aria-label="Language options"
                    aria-activedescendant={`lang-option-${LANGUAGE_OPTIONS[highlightedIndex]?.code}`}
                    onKeyDown={handleKeyDown}
                >
                    {LANGUAGE_OPTIONS.map((opt, index) => {
                        const isSelected = lang === opt.code;
                        const isHighlighted = index === highlightedIndex;

                        return (
                            <li
                                key={opt.code}
                                id={`lang-option-${opt.code}`}
                                role="option"
                                aria-selected={isSelected}
                                className={`lang-option ${isSelected ? 'active' : ''} ${isHighlighted ? 'highlighted' : ''}`}
                                onMouseEnter={() => setHighlightedIndex(index)}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleSelectOption(opt.code);
                                }}
                            >
                                <span className="lang-option-label">
                                    <span>{opt.label}</span>
                                    <span className="lang-code-tag">({opt.shortCode})</span>
                                </span>
                                {isSelected && <span aria-hidden="true">✓</span>}
                            </li>
                        );
                    })}
                    <li role="presentation" className="theme-shortcut-hint">
                        <span>
                            Press <kbd className="shortcut-kbd">L</kbd> to switch
                        </span>
                    </li>
                </ul>
            )}
        </div>
    );
}
