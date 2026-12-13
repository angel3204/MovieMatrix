import React, { memo, useRef, useCallback } from 'react';
import MovieCard from './MovieCard';

function MovieRow({
    title,
    items = [],
    isTop10 = false,
    searchQuery = '',
    onSelectMovie
}) {
    const rowRef = useRef(null);

    const handleScroll = useCallback((direction) => {
        if (rowRef.current) {
            const scrollDistance = direction === 'left' ? -600 : 600;
            rowRef.current.scrollBy({ left: scrollDistance, behavior: 'smooth' });
        }
    }, []);

    if (!items || items.length === 0) return null;

    return (
        <section className={`movie-row ${isTop10 ? 'top10-row' : ''}`} aria-label={title}>
            <h3>
                <span>{title}</span>
                {isTop10 && <span className="row-category-tag">TOP 10</span>}
            </h3>

            <div className="movie-row-container">
                <button
                    type="button"
                    className="row-nav-arrow row-nav-left"
                    onClick={() => handleScroll('left')}
                    aria-label={`Scroll ${title} left`}
                    title="Scroll left"
                >
                    ‹
                </button>

                <div className="row-posters" ref={rowRef}>
                    {items.map((item, index) => (
                        <MovieCard
                            key={item.id}
                            movie={item}
                            rankNumber={isTop10 ? index + 1 : null}
                            searchQuery={searchQuery}
                            onSelectMovie={onSelectMovie}
                        />
                    ))}
                </div>

                <button
                    type="button"
                    className="row-nav-arrow row-nav-right"
                    onClick={() => handleScroll('right')}
                    aria-label={`Scroll ${title} right`}
                    title="Scroll right"
                >
                    ›
                </button>
            </div>
        </section>
    );
}

export default memo(MovieRow);
