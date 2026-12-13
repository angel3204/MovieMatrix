import React, { useState, useRef, useEffect, useCallback } from 'react';

export default function Dropdown({
    label = '',
    id,
    options = [],
    value,
    onChange,
    placeholder = 'Select...',
    icon = null,
    className = '',
    style = {},
    triggerContent = null,
    triggerClassName = '',
    triggerAriaLabel = '',
    triggerStyle = {},
    headerContent = null,
    menuAlign = 'left'
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(-1);
    const dropdownRef = useRef(null);

    const selectedOption = options.find(opt => String(opt.value) === String(value));

    // Close on click outside and on Escape key
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };

        const handleGlobalKeyDown = (e) => {
            if (isOpen && e.key === 'Escape') {
                setIsOpen(false);
            }
        };

        document.addEventListener('click', handleClickOutside);
        document.addEventListener('keydown', handleGlobalKeyDown);
        return () => {
            document.removeEventListener('click', handleClickOutside);
            document.removeEventListener('keydown', handleGlobalKeyDown);
        };
    }, [isOpen]);

    // Keyboard navigation
    const handleKeyDown = useCallback((e) => {
        if (!isOpen) {
            if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
                e.preventDefault();
                setIsOpen(true);
                const currentIndex = options.findIndex(opt => String(opt.value) === String(value));
                setHighlightedIndex(currentIndex >= 0 ? currentIndex : 0);
            }
            return;
        }

        switch (e.key) {
            case 'Escape':
                e.preventDefault();
                setIsOpen(false);
                break;
            case 'ArrowDown':
                e.preventDefault();
                setHighlightedIndex(prev => (prev + 1) % options.length);
                break;
            case 'ArrowUp':
                e.preventDefault();
                setHighlightedIndex(prev => (prev - 1 + options.length) % options.length);
                break;
            case 'Enter':
            case ' ':
                e.preventDefault();
                if (highlightedIndex >= 0 && options[highlightedIndex]) {
                    onChange && onChange(options[highlightedIndex].value);
                    setIsOpen(false);
                }
                break;
            default:
                break;
        }
    }, [isOpen, highlightedIndex, options, value, onChange]);

    const defaultTriggerStyle = {
        background: 'var(--bg-secondary)',
        border: isOpen ? '1px solid var(--accent-color)' : '1px solid var(--border-color)',
        color: 'var(--text-primary)',
        borderRadius: '8px',
        padding: '10px 14px',
        fontSize: '0.9rem',
        fontWeight: 600,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '8px',
        cursor: 'pointer',
        boxShadow: isOpen ? '0 0 12px var(--accent-glow)' : 'none',
        transition: 'all 0.2s ease',
        textAlign: 'left',
        width: '100%'
    };

    return (
        <div
            className={`movie-matrix-dropdown ${className}`.trim()}
            ref={dropdownRef}
            style={{
                position: 'relative',
                display: 'inline-flex',
                flexDirection: 'column',
                gap: '4px',
                minWidth: triggerContent ? 'auto' : '160px',
                zIndex: isOpen ? 100 : 1,
                ...style
            }}
        >
            {label && (
                <label
                    htmlFor={id}
                    style={{
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        color: 'var(--text-secondary)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                    }}
                >
                    {label}
                </label>
            )}

            <button
                id={id}
                type="button"
                className={triggerClassName}
                aria-label={triggerAriaLabel || undefined}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                onClick={(e) => {
                    e.stopPropagation();
                    setIsOpen(prev => !prev);
                }}
                onKeyDown={handleKeyDown}
                style={triggerContent ? triggerStyle : { ...defaultTriggerStyle, ...triggerStyle }}
            >
                {triggerContent || (
                    <>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {icon && <span style={{ opacity: 0.85 }}>{icon}</span>}
                            <span>{selectedOption ? selectedOption.label : placeholder}</span>
                        </span>
                        <span style={{ fontSize: '0.75rem', transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease', opacity: 0.7 }}>
                            ▼
                        </span>
                    </>
                )}
            </button>

            {isOpen && (
                <ul
                    role="listbox"
                    aria-activedescendant={highlightedIndex >= 0 ? `option-${id}-${highlightedIndex}` : undefined}
                    tabIndex={-1}
                    style={{
                        position: 'absolute',
                        top: 'calc(100% + 6px)',
                        left: menuAlign === 'right' ? 'auto' : 0,
                        right: menuAlign === 'right' ? 0 : 'auto',
                        minWidth: triggerContent ? '220px' : '100%',
                        width: 'max-content',
                        maxWidth: 'min(280px, calc(100vw - 24px))',
                        zIndex: 1000,
                        backgroundColor: 'var(--bg-secondary)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '10px',
                        padding: '8px',
                        margin: 0,
                        listStyle: 'none',
                        maxHeight: '280px',
                        overflowY: 'auto',
                        boxShadow: '0 16px 36px rgba(0, 0, 0, 0.85), 0 0 1px var(--border-color)',
                        animation: 'fadeIn 0.15s ease'
                    }}
                >
                    {headerContent && (
                        <li role="presentation" style={{ marginBottom: '6px', paddingBottom: '6px', borderBottom: '1px solid var(--border-color)' }}>
                            {headerContent}
                        </li>
                    )}

                    {options.map((option, index) => {
                        const isSelected = value !== undefined && String(option.value) === String(value);
                        const isHighlighted = index === highlightedIndex;

                        return (
                            <li
                                key={option.value}
                                id={`option-${id}-${index}`}
                                role="option"
                                aria-selected={isSelected}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onChange && onChange(option.value);
                                    setIsOpen(false);
                                }}
                                onMouseEnter={() => setHighlightedIndex(index)}
                                style={{
                                    padding: '9px 14px',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    fontSize: '0.88rem',
                                    fontWeight: isSelected ? 700 : 500,
                                    color: option.danger
                                        ? '#f87171'
                                        : isSelected
                                        ? '#ffffff'
                                        : 'var(--text-secondary)',
                                    background: isSelected
                                        ? 'var(--accent-gradient)'
                                        : isHighlighted
                                        ? 'rgba(255, 255, 255, 0.08)'
                                        : 'transparent',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: '12px',
                                    whiteSpace: 'nowrap',
                                    transition: 'background 0.15s ease'
                                }}
                            >
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                                    {option.icon && <span aria-hidden="true">{option.icon}</span>}
                                    <span>{option.label}</span>
                                </span>
                                {isSelected && <span style={{ fontSize: '0.85rem' }}>✓</span>}
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
