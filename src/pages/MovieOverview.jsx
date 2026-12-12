import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { selectUserRatings, setRating } from '../store/ratingsSlice';
import { showToast } from '../store/uiSlice';
import { useLang } from '../context/LanguageContext';
import { t } from '../data/translations';

export default function MovieOverview() {
    const { movie } = useOutletContext() || {};
    const dispatch = useDispatch();
    const { lang } = useLang();
    const userRatings = useSelector(selectUserRatings);
    const [hoveredScore, setHoveredScore] = useState(null);

    if (!movie) return null;

    const currentScore = (userRatings && userRatings[String(movie.id)] !== undefined && userRatings[String(movie.id)] !== null)
        ? userRatings[String(movie.id)]
        : null;
    const displayedScore = hoveredScore !== null ? hoveredScore : currentScore;

    const handleRateMovie = (scoreValue) => {
        dispatch(setRating({ id: movie.id, rating: scoreValue }));
        dispatch(showToast({ message: `✓ ${t('yourRating', lang)}: ${scoreValue}/10`, type: 'success' }));
    };

    return (
        <div id="tabpanel-overview" role="tabpanel" aria-labelledby="tab-btn-overview">
            <div className="details-extra-grid" style={{ marginBottom: '18px' }}>
                <div><strong>{t('genreLabel', lang)}:</strong> <span>{movie.genre}</span></div>
                <div><strong>{t('castLabel', lang)}:</strong> <span>{movie.cast}</span></div>
            </div>

            <p className="details-description" style={{ fontSize: '1.05rem', lineHeight: '1.7', marginBottom: '24px' }}>
                {movie.description}
            </p>

            {/* Interactive Star Rating Widget */}
            <div id="details-user-rating-box" className="modal-user-rating-box" style={{ marginBottom: '24px' }}>
                <div className="rating-box-header">
                    <span className="rating-box-title">
                        <span aria-hidden="true">⭐</span> {t('yourRating', lang)}
                    </span>
                    <span id="modal-rating-score-display" className="rating-score-display">
                        {displayedScore !== null && displayedScore !== undefined ? `★ ${displayedScore}/10` : 'Not rated yet'}
                    </span>
                </div>
                <div
                    id="modal-star-widget"
                    className="star-rating-widget"
                    role="radiogroup"
                    aria-label={`Rate ${movie.title} from 1 to 10`}
                >
                    {[1, 2, 3, 4, 5].map(starIndex => {
                        const scoreValue = starIndex * 2;
                        const isFilled = displayedScore !== null && displayedScore >= scoreValue;
                        return (
                            <button
                                key={starIndex}
                                type="button"
                                className={`star-btn ${isFilled ? 'active' : ''} ${hoveredScore !== null && hoveredScore >= scoreValue ? 'hovered' : ''}`}
                                data-score={scoreValue}
                                data-star={starIndex}
                                aria-label={`Rate ${scoreValue} out of 10 for ${movie.title}`}
                                title={`Rate ${scoreValue}/10`}
                                onMouseEnter={() => setHoveredScore(scoreValue)}
                                onMouseLeave={() => setHoveredScore(null)}
                                onClick={() => handleRateMovie(scoreValue)}
                            >
                                {isFilled ? '★' : '☆'}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
