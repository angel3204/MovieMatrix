import React from 'react';
import { useParams, useOutletContext, Link } from 'react-router-dom';

export default function MovieReviews() {
    const { movieId } = useParams();
    const context = useOutletContext() || {};
    const movie = context.movie || null;

    const movieTitle = movie ? movie.title : movieId;

    return (
        <section
            id="tabpanel-reviews"
            role="tabpanel"
            aria-labelledby="tab-btn-reviews"
            className="movie-reviews-section"
            style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                borderRadius: '14px',
                padding: '24px',
                marginBottom: '24px'
            }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                        💬 Audience Reviews &amp; Discussion
                    </h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>
                        Community reviews for <strong>{movieTitle}</strong> (<code style={{ color: 'var(--accent-color)' }}>ID: {movieId}</code>)
                    </p>
                </div>
                <Link
                    to={`/movie/${movieId}`}
                    className="secondary-btn"
                    style={{ textDecoration: 'none', padding: '8px 16px', fontSize: '0.85rem' }}
                >
                    Back to Overview
                </Link>
            </div>

            <div className="reviews-list" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <article
                    className="review-card"
                    style={{
                        background: 'var(--bg-secondary)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '12px',
                        padding: '18px 22px'
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--accent-gradient)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem' }} aria-hidden="true">
                                MM
                            </span>
                            <strong>MatrixFan99</strong>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Verified Streamer</span>
                        </div>
                        <span style={{ color: '#fbbf24', fontWeight: 700 }}>⭐⭐⭐⭐⭐ 10/10</span>
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', margin: 0, lineHeight: '1.6' }}>
                        &ldquo;Incredible visual effects and sound design! One of the best titles in the Movie Matrix catalogue.&rdquo;
                    </p>
                </article>

                <article
                    className="review-card"
                    style={{
                        background: 'var(--bg-secondary)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '12px',
                        padding: '18px 22px'
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem' }} aria-hidden="true">
                                CS
                            </span>
                            <strong>CyberScout</strong>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Top Reviewer</span>
                        </div>
                        <span style={{ color: '#fbbf24', fontWeight: 700 }}>⭐⭐⭐⭐☆ 9/10</span>
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', margin: 0, lineHeight: '1.6' }}>
                        &ldquo;Atmospheric storytelling with great pacing. The neon aesthetic matches the Cyber Neon theme perfectly!&rdquo;
                    </p>
                </article>
            </div>
        </section>
    );
}
