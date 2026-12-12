import React, { useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { selectToast, hideToast } from '../store/uiSlice';

export default function Toast() {
    const dispatch = useDispatch();
    const toast = useSelector(selectToast);
    const timerRef = useRef(null);

    useEffect(() => {
        if (toast && toast.visible) {
            clearTimeout(timerRef.current);
            timerRef.current = setTimeout(() => {
                dispatch(hideToast());
            }, 3200);
        }
        return () => clearTimeout(timerRef.current);
    }, [toast?.id, toast?.visible, dispatch]);

    if (!toast || !toast.visible || !toast.message) return null;

    const type = toast.type || 'info';
    const typeClass = `toast-${type}`;

    const icon = type === 'success'
        ? '✓'
        : type === 'warning'
        ? '⚠️'
        : type === 'error'
        ? '✖'
        : 'ℹ️';

    return (
        <div
            id="toast"
            className={`toast visible ${typeClass}`}
            role="status"
            aria-live="polite"
        >
            <span className="toast-icon" aria-hidden="true">{icon}</span>
            <span>{toast.message}</span>
        </div>
    );
}
