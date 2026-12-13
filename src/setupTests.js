import '@testing-library/jest-dom';
import { vi, afterEach } from 'vitest';

// Node 25 exposes a partial global localStorage stub when --localstorage-file is unset.
// Provide a full in-memory Web Storage polyfill whenever Storage methods are missing.
function createMemoryStorage() {
    let store = new Map();
    return {
        get length() {
            return store.size;
        },
        clear() {
            store.clear();
        },
        getItem(key) {
            const k = String(key);
            return store.has(k) ? store.get(k) : null;
        },
        key(index) {
            return Array.from(store.keys())[index] ?? null;
        },
        removeItem(key) {
            store.delete(String(key));
        },
        setItem(key, value) {
            store.set(String(key), String(value));
        }
    };
}

if (typeof globalThis.localStorage?.clear !== 'function') {
    Object.defineProperty(globalThis, 'localStorage', {
        value: createMemoryStorage(),
        writable: true,
        configurable: true
    });
}

if (typeof globalThis.sessionStorage?.clear !== 'function') {
    Object.defineProperty(globalThis, 'sessionStorage', {
        value: createMemoryStorage(),
        writable: true,
        configurable: true
    });
}

// Mock browser APIs unavailable or no-op in jsdom
if (typeof window !== 'undefined') {
    window.scrollTo = vi.fn();

    if (!window.matchMedia) {
        window.matchMedia = vi.fn().mockImplementation((query) => ({
            matches: false,
            media: query,
            onchange: null,
            addListener: vi.fn(),
            removeListener: vi.fn(),
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
            dispatchEvent: vi.fn()
        }));
    }
}

afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
});
