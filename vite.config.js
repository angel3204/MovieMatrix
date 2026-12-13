import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [react()],
    server: {
        port: 3000,
        open: false
    },
    test: {
        environment: 'jsdom',
        globals: true,
        setupFiles: './src/setupTests.js'
    },
    build: {
        rollupOptions: {
            output: {
                // Split core framework libraries into cacheable vendor chunks
                manualChunks(id) {
                    if (
                        id.includes('node_modules/react/') ||
                        id.includes('node_modules/react-dom/') ||
                        id.includes('node_modules/scheduler/')
                    ) {
                        return 'react-vendor';
                    }
                    if (id.includes('node_modules/react-router')) {
                        return 'router-vendor';
                    }
                    if (id.includes('node_modules/@reduxjs/toolkit') || id.includes('node_modules/react-redux') || id.includes('node_modules/redux')) {
                        return 'redux-vendor';
                    }
                    return undefined;
                }
            }
        }
    }
});
