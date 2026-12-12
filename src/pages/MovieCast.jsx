import React from 'react';
import { useOutletContext } from 'react-router-dom';

export default function MovieCast() {
    const { movie } = useOutletContext() || {};

    if (!movie) return null;

    const castMembers = (movie.cast || '')
        .split(',')
        .map(name => name.trim())
        .filter(Boolean);

    return (
        <div id="tabpanel-cast" role="tabpanel" aria-labelledby="tab-btn-cast" style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '14px', color: 'var(--text-primary)' }}>
                Key Performers &amp; Production
            </h3>

            {castMembers.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>
                    Cast details are unavailable for this title.
                </p>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '14px', marginBottom: '20px' }}>
                    {castMembers.map((actor, idx) => (
                        <div
                            key={`${actor}-${idx}`}
                            style={{
                                background: 'rgba(255, 255, 255, 0.04)',
                                border: '1px solid var(--border-color)',
                                borderRadius: '10px',
                                padding: '14px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px'
                            }}
                        >
                            <span style={{ fontSize: '1.8rem', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '50%', padding: '6px' }} aria-hidden="true">
                                👤
                            </span>
                            <div>
                                <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-primary)' }}>{actor}</div>
                                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Lead Cast</div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div style={{ padding: '14px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px dashed var(--border-color)', fontSize: '0.88rem' }}>
                <strong>Release:</strong> {movie.year} &nbsp;•&nbsp; <strong>Duration:</strong> {movie.duration} &nbsp;•&nbsp; <strong>Genres:</strong> {movie.genre}
            </div>
        </div>
    );
}
