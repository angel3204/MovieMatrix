import React from 'react';
import { useSelector } from 'react-redux';
import { selectAllMedia } from '../store/movieSlice';
import { useLang } from '../context/LanguageContext';
import usePageTitle from '../hooks/usePageTitle';
import { tabConfigs } from '../data/catalogData';
import HeroBanner from '../components/HeroBanner';
import MovieRow from '../components/MovieRow';
import { t } from '../data/translations';

export default function NewPopular() {
    const { lang } = useLang();
    const catalogData = useSelector(selectAllMedia);

    usePageTitle(
        'New & Popular',
        'See what is trending worldwide and newly released on Movie Matrix.'
    );
    const npConfig = tabConfigs['new-popular'] || {};

    return (
        <div className="page-newpopular">
            <HeroBanner currentTab="new-popular" />

            <div id="content-rows-container">
                {npConfig.rows && npConfig.rows.map((row) => {
                    const matchingItems = catalogData.filter(item =>
                        item.categories && item.categories.includes(row.category)
                    );
                    if (matchingItems.length === 0) return null;

                    const isTop10 = row.category === 'top10' || row.title.toLowerCase().includes('top 10');
                    const rowTitle = row.titleKey ? t(row.titleKey, lang) : row.title;

                    return (
                        <MovieRow
                            key={row.category}
                            title={rowTitle}
                            items={matchingItems}
                            isTop10={isTop10}
                        />
                    );
                })}
            </div>
        </div>
    );
}
