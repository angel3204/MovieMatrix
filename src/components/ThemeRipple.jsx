import React from 'react';
import { useTheme } from '../context/ThemeContext';

export default function ThemeRipple() {
    const { rippleState } = useTheme();

    if (!rippleState || !rippleState.active) {
        return <div id="theme-ripple" className="theme-ripple" style={{ display: 'none' }} aria-hidden="true" />;
    }

    return (
        <div
            id="theme-ripple"
            className="theme-ripple animating"
            aria-hidden="true"
            style={{
                left: `${rippleState.x}px`,
                top: `${rippleState.y}px`
            }}
        />
    );
}
