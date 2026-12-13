import React, { useState, useEffect, useRef } from 'react';

const DEFAULT_FALLBACK = '/assets/matrix_awakens.jpg';

/**
 * Reusable poster image with shimmer loading placeholder and automatic fallback on error.
 */
export default function PosterImage({
    src,
    alt,
    fallbackSrc = DEFAULT_FALLBACK,
    className = '',
    wrapperClassName = '',
    loading = 'lazy',
    style,
    ...rest
}) {
    const [imgSrc, setImgSrc] = useState(src || fallbackSrc);
    const [loaded, setLoaded] = useState(false);
    const imgRef = useRef(null);

    // Reset source and loading state whenever src prop changes
    useEffect(() => {
        setImgSrc(src || fallbackSrc);
        setLoaded(false);
    }, [src, fallbackSrc]);

    // Handle images already loaded from browser cache
    useEffect(() => {
        const img = imgRef.current;
        if (img && img.complete && img.naturalWidth > 0) {
            setLoaded(true);
        }
    }, [imgSrc]);

    const handleLoad = () => {
        setLoaded(true);
    };

    const handleError = () => {
        if (imgSrc !== fallbackSrc) {
            setImgSrc(fallbackSrc);
        } else {
            setLoaded(true);
        }
    };

    return (
        <span className={`poster-image-wrap ${loaded ? 'is-loaded' : 'is-loading'} ${wrapperClassName}`.trim()}>
            {!loaded && <span className="poster-shimmer" aria-hidden="true" />}
            <img
                ref={imgRef}
                src={imgSrc}
                alt={alt}
                className={className}
                loading={loading}
                onLoad={handleLoad}
                onError={handleError}
                style={style}
                {...rest}
            />
        </span>
    );
}
