import React, { useState, useEffect } from 'react';
import { useParams, Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
    selectAllMedia,
    selectMyList,
    toggleMyList,
    fetchMovieDetailsThunk,
    selectSelectedMovie,
    selectDetailsStatus
} from '../store/movieSlice';
import { openTrailer, showToast } from '../store/uiSlice';
import { addRecentlyViewed } from '../store/recentlyViewedSlice';
import { useLang } from '../context/LanguageContext';
import usePageTitle from '../hooks/usePageTitle';
import { t } from '../data/translations';
import Tabs from '../components/Tabs';
import ErrorMessage from '../components/ErrorMessage';
import MovieSkeleton from '../components/MovieSkeleton';
import PosterImage from '../components/PosterImage';

const TABS_CONFIG = [
    { id: 'overview', label: 'Overview', icon: '📖' },
    { id: 'cast', label: 'Cast & Crew', icon: '🎭' },
    { id: 'reviews', label: 'Reviews', icon: '💬', badge: 'Community' }
];

export default function MovieDetails() {
    const { movieId } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { lang } = useLang();

    const reduxMedia = useSelector(selectAllMedia);
    const reduxMyList = useSelector(selectMyList);
    const apiSelectedMovie = useSelector(selectSelectedMovie);
    const { status: detailsStatus, error: detailsError } = useSelector(selectDetailsStatus);

    const localMovie = reduxMedia.find(item => String(item.id) === String(movieId));
    const movie = (apiSelectedMovie && String(apiSelectedMovie.id) === String(movieId)) ? apiSelectedMovie : localMovie;

    usePageTitle(
        movie ? movie.title : 'Title Details',
        movie?.description || 'Explore cast, audience reviews, trailers, and ratings on Movie Matrix.'
    );

    const [justAdded, setJustAdded] = useState(false);

    // Derive active tab directly from nested route URL
    const activeTab = location.pathname.endsWith('/reviews')
        ? 'reviews'
        : location.pathname.endsWith('/cast')
        ? 'cast'
        : 'overview';

    // Fetch movie details from API when movieId changes
    useEffect(() => {
        if (!movieId) return;
        const promise = dispatch(fetchMovieDetailsThunk({ movieId }));
        return () => promise.abort();
    }, [movieId, dispatch]);

    // Record opened title in Recently Viewed Redux slice
    useEffect(() => {
        if (movie?.id) {
            dispatch(addRecentlyViewed(movie.id));
        }
    }, [movie?.id, dispatch]);

    if (detailsStatus === 'loading' && !movie) {
        return (
            <div style={{ padding: '100px 4%', textAlign: 'center', minHeight: '60vh' }}>
                <h2 style={{ color: 'var(--text-primary)', fontSize: '1.4rem', marginBottom: '24px' }}>
                    Loading movie details...
                </h2>
                <MovieSkeleton count={4} />
            </div>
        );
    }

    if (detailsStatus === 'failed' && !movie) {
        return (
            <div style={{ padding: '80px 4%' }}>
                <ErrorMessage
                    title="Movie Not Found"
                    message={detailsError || `Could not find title with ID "${movieId}".`}
                    onRetry={() => dispatch(fetchMovieDetailsThunk({ movieId }))}
                />
            </div>
        );
    }

    if (!movie) {
        return (
            <div className="movie-not-found" style={{ padding: '100px 4%', textAlign: 'center', minHeight: '60vh' }}>
                <div style={{ fontSize: '3.5rem', marginBottom: '16px' }} aria-hidden="true">🎬</div>
                <h2 style={{ fontSize: '2rem', marginBottom: '12px', color: 'var(--text-primary)' }}>
                    Title Not Found
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                    No movie or TV show with ID <code style={{ color: 'var(--accent-color)' }}>{movieId}</code> exists in the catalog.
                </p>
                <Link to="/movies" className="primary-btn" style={{ textDecoration: 'none', display: 'inline-block' }}>
                    ← Back to Movies
                </Link>
            </div>
        );
    }

    const isInList = reduxMyList.includes(movie.id);

    const handleToggleWatchlist = () => {
        dispatch(toggleMyList(movie.id));
        if (isInList) {
            setJustAdded(false);
            dispatch(showToast({ message: `✓ ${t('removedFromMyListMsg', lang)}`, type: 'warning' }));
        } else {
            setJustAdded(true);
            setTimeout(() => setJustAdded(false), 2000);
            dispatch(showToast({ message: `✓ ${t('addedToMyListMsg', lang)}`, type: 'success' }));
        }
    };

    const handleTabChange = (tabId) => {
        if (tabId === 'reviews') {
            navigate(`/movie/${movieId}/reviews`, { replace: true });
        } else if (tabId === 'cast') {
            navigate(`/movie/${movieId}/cast`, { replace: true });
        } else {
            navigate(`/movie/${movieId}`, { replace: true });
        }
    };

    return (
        <article className="page-movie-details" style={{ paddingBottom: '80px' }}>
            {/* Cinematic Backdrop Banner */}
            <header
                className="details-backdrop-header"
                style={{
                    position: 'relative',
                    width: '100%',
                    height: '420px',
                    backgroundImage: `linear-gradient(180deg, rgba(7,8,10,0.3) 0%, rgba(7,8,10,0.95) 100%), url('${movie.bgImage || movie.thumb}')`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    display: 'flex',
                    alignItems: 'flex-end',
                    padding: '0 4% 40px'
                }}
            >
                <div className="details-header-brand" style={{ maxWidth: '800px' }}>
                    <div style={{ display: 'inline-block', padding: '4px 12px', borderRadius: '20px', background: 'var(--accent-gradient)', color: '#fff', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '1px', marginBottom: '12px' }}>
                        {movie.type ? movie.type.toUpperCase() : 'MOVIE'}
                    </div>
                    <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 900, textShadow: '0 4px 20px rgba(0,0,0,0.8)', margin: 0 }}>
                        {movie.title}
                    </h1>
                </div>
            </header>

            {/* Main Content Details Container */}
            <div className="details-container" style={{ maxWidth: '1200px', margin: '-30px auto 0', padding: '0 4%', position: 'relative', zIndex: 5 }}>
                <div className="details-layout-container" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '32px', boxShadow: '0 20px 40px rgba(0,0,0,0.6)' }}>
                    <div className="details-poster-col">
                        <PosterImage
                            src={movie.thumb}
                            alt={`${movie.title} poster`}
                            className="details-poster-img"
                            style={{ borderRadius: '12px', width: '100%', maxWidth: '320px', boxShadow: '0 10px 30px rgba(0,0,0,0.7)' }}
                        />
                    </div>

                    <div className="details-info-col" style={{ flex: 1, minWidth: '240px' }}>
                        <div className="details-header-row">
                            <h2 className="details-title">{movie.title}</h2>
                            <span className="meta-type-badge">{movie.type ? movie.type.toUpperCase() : 'MOVIE'}</span>
                        </div>

                        <div className="details-meta-row" style={{ margin: '14px 0 20px', flexWrap: 'wrap', gap: '10px' }}>
                            <span className="modal-default-rating-tag">⭐ {movie.defaultRating || '8.5'}/10</span>
                            <span className="match-score">{movie.match}</span>
                            <span className="meta-year">{movie.year}</span>
                            <span className="meta-rating">{movie.rating}</span>
                            <span className="meta-duration">{movie.duration}</span>
                        </div>

                        <Tabs
                            tabs={TABS_CONFIG}
                            activeTab={activeTab}
                            onChange={handleTabChange}
                        />

                        {/* Nested route content (Overview index, Cast, or Reviews) */}
                        <Outlet context={{ movie, movieId }} />

                        {/* Action Buttons Row */}
                        <div className="details-actions-row" style={{ flexWrap: 'wrap', gap: '12px' }}>
                            <button
                                id="movie-details-play-trailer-btn"
                                className="primary-btn watch-trailer-btn"
                                type="button"
                                onClick={() => dispatch(openTrailer(movie))}
                            >
                                <span aria-hidden="true">▶</span> <span>{t('watchTrailer', lang)}</span>
                            </button>

                            <button
                                className={`mylist-btn ${isInList || justAdded ? 'added' : ''}`}
                                type="button"
                                onClick={handleToggleWatchlist}
                            >
                                <span aria-hidden="true">{justAdded ? '✓' : isInList ? '✓' : '＋'}</span>{' '}
                                <span>{justAdded ? 'Added' : isInList ? t('inMyList', lang) : t('addToMyList', lang)}</span>
                            </button>

                            <Link
                                to="/movies"
                                className="secondary-btn"
                                style={{ textDecoration: 'none', borderRadius: '30px', padding: '12px 20px', display: 'inline-flex', alignItems: 'center' }}
                            >
                                ← Back
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </article>
    );
}
