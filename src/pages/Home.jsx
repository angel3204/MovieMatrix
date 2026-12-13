import React, { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
    fetchHomeSections,
    selectHomeSections,
    selectHomeStatus
} from '../store/movieSlice';
import { selectShowLanding } from '../store/uiSlice';
import { selectRecentlyViewedItems } from '../store/recentlyViewedSlice';
import { useLang } from '../context/LanguageContext';
import usePageTitle from '../hooks/usePageTitle';
import HeroBanner from '../components/HeroBanner';
import MovieRow from '../components/MovieRow';
import CinematicLanding from './CinematicLanding';
import ErrorMessage from '../components/ErrorMessage';
import MovieSkeleton from '../components/MovieSkeleton';
import { t } from '../data/translations';

const QUICK_MOODS = [
    { id: 'happy', emoji: '😄', name: 'Happy', color: '#f59e0b' },
    { id: 'sad', emoji: '😢', name: 'Sad', color: '#60a5fa' },
    { id: 'excited', emoji: '⚡', name: 'Excited', color: '#f43f5e' },
    { id: 'romantic', emoji: '💖', name: 'Romantic', color: '#ec4899' },
    { id: 'relaxed', emoji: '🧘', name: 'Chill', color: '#10b981' },
    { id: 'thoughtful', emoji: '🧠', name: 'Deep & Twisty', color: '#a855f7' },
    { id: 'spooky', emoji: '👻', name: 'Spooky', color: '#2dd4bf' },
    { id: 'bored', emoji: '🥱', name: 'Bored', color: '#eab308' }
];

export default function Home() {
    const dispatch = useDispatch();
    const { lang } = useLang();

    usePageTitle(
        'Home',
        'Discover trending movies, top-rated cinema, upcoming releases, and mood-based picks on Movie Matrix.'
    );

    const showLanding = useSelector(selectShowLanding);
    const homeSections = useSelector(selectHomeSections);
    const { status: homeStatus, error: homeError } = useSelector(selectHomeStatus);
    const recentlyViewedItems = useSelector(selectRecentlyViewedItems);

    // Reuse loaded trending items for Top 10 Today without an extra API request
    const top10Today = useMemo(
        () => (homeSections.trending || []).slice(0, 10),
        [homeSections.trending]
    );

    // Fetch home sections on mount and abort if unmounted mid-flight
    useEffect(() => {
        const promise = dispatch(fetchHomeSections());
        return () => {
            promise.abort();
        };
    }, [dispatch]);

    const hasAnyContent = Boolean(
        (homeSections.trending && homeSections.trending.length > 0) ||
        (homeSections.popular && homeSections.popular.length > 0) ||
        (homeSections.topRated && homeSections.topRated.length > 0) ||
        (homeSections.upcoming && homeSections.upcoming.length > 0)
    );

    return (
        <div className="page-home">
            {showLanding && <CinematicLanding />}

            <HeroBanner currentTab="home" />

            {/* Interactive Mood Matcher Quick-Bar */}
            <section className="home-mood-bar-container" aria-label="Mood quick recommendations">
                <div className="home-mood-bar-header">
                    <div className="home-mood-bar-title">
                        <span aria-hidden="true">🎭</span>
                        <span>{t('moodHomePrompt', lang)}</span>
                    </div>
                    <Link to="/mood" className="home-mood-explore-all">
                        <span>{t('navMood', lang)}</span>
                        <span aria-hidden="true">→</span>
                    </Link>
                </div>
                <div className="home-mood-chips-scroll">
                    {QUICK_MOODS.map(m => (
                        <Link
                            key={m.id}
                            to={`/mood?mood=${m.id}`}
                            className="home-mood-chip"
                            style={{ '--chip-accent': m.color }}
                        >
                            <span aria-hidden="true">{m.emoji}</span>
                            <span>{t(`mood_${m.id}`, lang) !== `mood_${m.id}` ? t(`mood_${m.id}`, lang) : m.name}</span>
                        </Link>
                    ))}
                </div>
            </section>

            <div id="content-rows-container">
                {/* Async Loading State */}
                {homeStatus === 'loading' && (
                    <div style={{ padding: '20px 4%' }}>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '14px', fontSize: '0.9rem' }}>
                            Loading live movie sections...
                        </p>
                        <MovieSkeleton count={6} />
                    </div>
                )}

                {/* Async Error State with Retry Button */}
                {homeStatus === 'failed' && (
                    <ErrorMessage
                        message={homeError || 'We could not load the latest movies from the database.'}
                        onRetry={() => dispatch(fetchHomeSections())}
                    />
                )}

                {/* Empty State when API returns no rows */}
                {homeStatus === 'succeeded' && !hasAnyContent && (
                    <div className="empty-search-box" style={{ margin: '40px auto', textAlign: 'center' }}>
                        <div className="empty-search-icon" aria-hidden="true">🎬</div>
                        <h3>No results found</h3>
                        <p>No titles are available right now. Please try again later.</p>
                    </div>
                )}

                {/* Recently Viewed Section (only shown when items exist) */}
                {recentlyViewedItems.length > 0 && (
                    <MovieRow
                        title="Recently Viewed"
                        items={recentlyViewedItems}
                    />
                )}

                {/* Top 10 Today Section (reuses trending items) */}
                {top10Today.length > 0 && (
                    <MovieRow
                        title={t('rowTop10Today', lang)}
                        items={top10Today}
                        isTop10={true}
                    />
                )}

                {/* 1. Trending Now Section */}
                {homeSections.trending && homeSections.trending.length > 0 && (
                    <MovieRow
                        title={t('trendingNowTitle', lang)}
                        items={homeSections.trending}
                    />
                )}

                {/* 2. Popular Movies Section */}
                {homeSections.popular && homeSections.popular.length > 0 && (
                    <MovieRow
                        title={t('popularMoviesTitle', lang)}
                        items={homeSections.popular}
                    />
                )}

                {/* 3. Top Rated Section */}
                {homeSections.topRated && homeSections.topRated.length > 0 && (
                    <MovieRow
                        title="Top Rated Titles"
                        items={homeSections.topRated}
                    />
                )}

                {/* 4. Upcoming Releases Section */}
                {homeSections.upcoming && homeSections.upcoming.length > 0 && (
                    <MovieRow
                        title="Upcoming Releases"
                        items={homeSections.upcoming}
                    />
                )}
            </div>
        </div>
    );
}
