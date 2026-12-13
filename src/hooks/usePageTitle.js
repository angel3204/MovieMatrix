import { useEffect } from 'react';

const DEFAULT_TITLE = 'Movie Matrix - Stream Movies & TV Shows';
const DEFAULT_DESCRIPTION =
    'Explore trending movies and TV shows, match titles to your mood, watch trailers, and manage your personal watchlist on Movie Matrix.';

/**
 * Updates document.title and <meta name="description"> for each route.
 */
export default function usePageTitle(title, description = DEFAULT_DESCRIPTION) {
    useEffect(() => {
        document.title = title ? `${title} | Movie Matrix` : DEFAULT_TITLE;

        let metaDesc = document.querySelector('meta[name="description"]');
        if (!metaDesc) {
            metaDesc = document.createElement('meta');
            metaDesc.setAttribute('name', 'description');
            document.head.appendChild(metaDesc);
        }
        metaDesc.setAttribute('content', description || DEFAULT_DESCRIPTION);
    }, [title, description]);
}
