import { renderHook, act } from '@testing-library/react';
import { vi, describe, it, expect } from 'vitest';
import useDebounce from '../../hooks/useDebounce';

describe('useDebounce', () => {
    it('returns the initial value immediately and updates only after the delay', () => {
        vi.useFakeTimers();
        const { result, rerender } = renderHook(
            ({ value, delay }) => useDebounce(value, delay),
            { initialProps: { value: 'matrix', delay: 400 } }
        );

        expect(result.current).toBe('matrix');

        rerender({ value: 'inception', delay: 400 });
        expect(result.current).toBe('matrix');

        act(() => {
            vi.advanceTimersByTime(399);
        });
        expect(result.current).toBe('matrix');

        act(() => {
            vi.advanceTimersByTime(1);
        });
        expect(result.current).toBe('inception');
        vi.useRealTimers();
    });

    it('cancels the previous timer when the value changes rapidly', () => {
        vi.useFakeTimers();
        const { result, rerender } = renderHook(
            ({ value }) => useDebounce(value, 300),
            { initialProps: { value: 'a' } }
        );

        rerender({ value: 'ab' });
        act(() => {
            vi.advanceTimersByTime(200);
        });
        rerender({ value: 'abc' });
        act(() => {
            vi.advanceTimersByTime(200);
        });
        // Still 'a' because timer reset on 'abc'
        expect(result.current).toBe('a');

        act(() => {
            vi.advanceTimersByTime(100);
        });
        expect(result.current).toBe('abc');
        vi.useRealTimers();
    });
});
