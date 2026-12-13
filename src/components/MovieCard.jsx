import React, { memo, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { selectMyList, toggleMyList } from '../store/movieSlice';
import { selectUserRatings } from '../store/ratingsSlice';
import { openTrailer, showToast } from '../store/uiSlice';
import { useLang } from '../context/LanguageContext';
import PosterImage from './PosterImage';
import { t } from '../data/translations';

function highlightMatch(text, query) {
    if (!text) return '';
    const cleanQuery = query ? query.trim() : '';
    if (!cleanQuery) return text;

    const escapedQuery = cleanQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escapedQuery})`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, index) =>
        part.toLowerCase() === cleanQuery.toLowerCase() ? (
            <mark key={index} className="search-highlight">
                {part}
            </mark>
        ) : (
            part
        )
    );
}

function MovieCard({
    movie,
    rankNumber = null,
    searchQuery = '',
    onSelectMovie
}) {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { lang } = useLang();

    const myList = useSelector(selectMyList);
    const userRatings = useSelector(selectUserRatings);
    const [justAdded, setJustAdded] = useState(false);

    const handleCardClick = useCallback(() => {
        if (!movie) return;
        if (onSelectMovie) {
            onSelectMovie(movie);
        } else {
            navigate(`/movie/${movie.id}`);
        }
    }, [onSelectMovie, movie, navigate]);

    if (!movie) return null;

    const isInList = myList.includes(movie.id);
    const userRating = userRatings ? userRatings[String(movie.id)] : null;

    let badgeElement = null;
    if (movie.isNew) {
        badgeElement = <span className="card-status-badge badge-new">{t('newBadge', lang)}</span>;
    } else if (movie.isPopular) {
        badgeElement = <span className="card-status-badge badge-trending">{t('trendingBadge', lang)}</span>;
    } else if (movie.defaultRating && movie.defaultRating >= 8.8) {
        badgeElement = <span className="card-status-badge badge-highly-rated">{t('highlyRated', lang)}</span>;
    } else if (movie.type === 'tv') {
        badgeElement = <span className="card-status-badge badge-tv-season">{movie.duration || 'TV'}</span>;
    }

    const userRatingBadge = userRating ? (
        <span
            className="card-user-rating-badge"
            title={`${t('yourRating', lang)}: ${userRating}/10`}
        >
            ★ {userRating}/10
        </span>
    ) : null;

    const defaultRatingText = movie.defaultRating ? `⭐ ${movie.defaultRating}/10` : '⭐ 8.5/10';
    const addListTitle = t('addToMyList', lang);
    const removeListTitle = t('removeFromMyList', lang);
    const typeLabelText = movie.type === 'tv' ? t('filterTvShow', lang) : t('filterMovie', lang);

    const formattedRank = rankNumber
        ? (rankNumber < 10 ? `0${rankNumber}` : `${rankNumber}`)
        : null;

    const handleCardKeyDown = (e) => {
        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            handleCardClick();
        }
    };

    const handleBookmarkClick = (e) => {
        e.stopPropagation();
        const willBeAdded = !isInList;
        dispatch(toggleMyList(movie.id));

        if (willBeAdded) {
            setJustAdded(true);
            setTimeout(() => setJustAdded(false), 2000);
            dispatch(showToast({ message: `✓ ${t('addedToMyListMsg', lang)}`, type: 'success' }));
        } else {
            setJustAdded(false);
            dispatch(showToast({ message: `✓ ${t('removedFromMyListMsg', lang)}`, type: 'warning' }));
        }
    };

    const handlePlayTrailer = (e) => {
        e.stopPropagation();
        dispatch(openTrailer(movie));
    };

    return (
        <article
            className={`movie-card ${rankNumber ? 'top10-card' : ''}`}
            data-id={movie.id}
            tabIndex={0}
            onClick={handleCardClick}
            onKeyDown={handleCardKeyDown}
            title={`View details for ${movie.title}`}
            style={{ cursor: 'pointer' }}
        >
            {formattedRank && (
                <div className="rank-number-wrapper" aria-hidden="true">
                    <span className="rank-number">{formattedRank}</span>
                </div>
            )}

            <div className="poster-container">
                <PosterImage
                    src={movie.thumb}
                    alt={`${movie.title} poster`}
                    className="poster"
                />
                <div className="movie-card-overlay">
                    <div className="card-top-bar">
                        <div className="card-badges">
                            <span className="card-type-badge">{typeLabelText}</span>
                            {badgeElement}
                            {userRatingBadge}
                        </div>

                        <button
                            type="button"
                            className={`card-bookmark-btn ${isInList ? 'active' : ''} ${justAdded ? 'just-added' : ''}`}
                            onClick={handleBookmarkClick}
                            title={isInList ? removeListTitle : addListTitle}
                            aria-label={isInList ? removeListTitle : addListTitle}
                        >
                            {justAdded ? '✓' : isInList ? '✓' : '＋'}
                        </button>
                    </div>

                    <button
                        type="button"
                        className="play-center-btn"
                        title="Watch Trailer"
                        aria-label={`Watch trailer for ${movie.title}`}
                        onClick={handlePlayTrailer}
                    >
                        <span className="play-icon" aria-hidden="true">▶</span>
                        <span className="play-label">Trailer</span>
                    </button>

                    <div className="card-bottom-info">
                        <p className="card-title">
                            {highlightMatch(movie.title, searchQuery)}
                        </p>
                        <div className="card-sub-info">
                            {movie.match && <span className="card-match">{movie.match}</span>}
                            <span className="card-default-rating">{defaultRatingText}</span>
                            <span className="card-year">{movie.year}</span>
                            <span className="meta-rating">{movie.rating}</span>
                        </div>
                        <div className="card-genre">{movie.genre}</div>
                    </div>
                </div>
            </div>
        </article>
    );
}

export default memo(MovieCard);
