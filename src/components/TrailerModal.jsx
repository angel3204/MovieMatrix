import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { selectActiveTrailer, closeTrailer } from '../store/uiSlice';
import Modal from './Modal';

export default function TrailerModal() {
    const dispatch = useDispatch();
    const item = useSelector(selectActiveTrailer);
    const isOpen = Boolean(item);

    if (!isOpen || !item) return null;

    const handleClose = () => dispatch(closeTrailer());
    const youtubeId = item.youtubeId || item.id || '9ix7TUGVYIo';
    const embedUrl = `https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1`;

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            size="video"
            contentClassName="video-modal-content"
            ariaLabel={`${item.title} Trailer`}
            showCloseButton={true}
        >
            <div className="video-container">
                <iframe
                    id="youtube-player"
                    src={embedUrl}
                    frameBorder="0"
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                    title={`${item.title} Trailer`}
                />
            </div>
            <div className="video-modal-footer">
                <h3 id="trailer-modal-title" className="trailer-title">
                    {item.title} - Official Trailer
                </h3>
                <button
                    className="secondary-btn close-trailer-btn"
                    onClick={handleClose}
                    type="button"
                >
                    Close Trailer
                </button>
            </div>
        </Modal>
    );
}
