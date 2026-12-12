import React from 'react';
import MovieCard from './MovieCard';
import { useLang } from '../context/LanguageContext';
import { t } from '../data/translations';

export default function MovieGrid({
    movies = [],
    searchQuery = '',
    onSelectMovie,
    emptyTitle,
    emptyDesc
}) {
    const { lang } = useLang();

    if (!movies || movies.length === 0) {
        return (
            <div className="empty-search-box" style={{ margin: '40px auto' }}>
                <div className="empty-search-icon" aria-hidden="true">🔍</div>
                <h3>{emptyTitle || t('noReactMatches', lang)}</h3>
                <p>{emptyDesc || t('noReactMatchesDesc', lang)}</p>
            </div>
        );
    }

    return (
        <div className="search-grid">
            {movies.map((movie) => (
                <MovieCard
                    key={movie.id}
                    movie={movie}
                    searchQuery={searchQuery}
                    onSelectMovie={onSelectMovie}
                />
            ))}
        </div>
    );
}
