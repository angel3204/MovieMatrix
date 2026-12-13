import React from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../context/LanguageContext';
import { t } from '../data/translations';

const TEAM_MEMBERS = [
    { name: 'ANGEL ARORA' },
    { name: 'PARAS WALIA' },
    { name: 'GARIMA BHEL' },
    { name: 'UDAYVIR SINGH' }
];

export default function Footer() {
    const { lang } = useLang();

    return (
        <footer className="cinematic-team-footer" aria-label="Footer and Team">
            <div className="footer-inner">
                <div className="cinematic-divider" aria-hidden="true">
                    <span className="cinematic-divider-line"></span>
                    <span className="cinematic-divider-symbol">✦</span>
                    <span className="cinematic-divider-line"></span>
                </div>

                <h2 className="cinematic-team-title">{t('meetTheTeam', lang)}</h2>

                <div className="cinematic-team-grid">
                    {TEAM_MEMBERS.map((member) => (
                        <article key={member.name} className="team-card">
                            <div className="team-card-inner">
                                <h3 className="team-member-name">{member.name}</h3>
                            </div>
                        </article>
                    ))}
                </div>

                <nav className="footer-quick-links" aria-label="Footer navigation">
                    <Link to="/" className="footer-link">{t('navHome', lang)}</Link>
                    <Link to="/movies" className="footer-link">{t('navMovies', lang)}</Link>
                    <Link to="/tv-shows" className="footer-link">{t('navTvShows', lang)}</Link>
                    <Link to="/my-list" className="footer-link">{t('navMyList', lang)}</Link>
                    <a
                        href="https://github.com/your-username/movie-matrix"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="footer-link"
                    >
                        GitHub Repo
                    </a>
                </nav>

                <div className="cinematic-team-branding">
                    <div className="team-brand-logo">MOVIE MATRIX</div>
                    <p className="team-brand-tagline">{t('footerBrandTagline', lang)}</p>
                </div>

                <div className="cinematic-team-bottom">
                    <span className="team-copyright">{t('footerCopyright', lang)}</span>
                    <span className="team-bottom-dot" aria-hidden="true">•</span>
                    <p className="footer-tmdb-attribution">
                        This product uses the TMDB API but is not endorsed or certified by TMDB.
                    </p>
                </div>
            </div>
        </footer>
    );
}
