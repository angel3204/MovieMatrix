import React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from './store/store';
import App from './App.jsx';

// Import global stylesheets once in deterministic cascade order
import './styles/global.css';
import './styles/navbar.css';
import './styles/hero.css';
import './styles/components.css';
import './styles/mood.css';
import './index.css';

const container = document.getElementById('root');
if (container) {
    const root = createRoot(container);
    root.render(
        <React.StrictMode>
            <Provider store={store}>
                <App />
            </Provider>
        </React.StrictMode>
    );
}
