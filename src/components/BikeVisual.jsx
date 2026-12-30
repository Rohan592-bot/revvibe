import { useState, useEffect } from 'react';
import BikeArt from './BikeArt';

// Session-level deduplication so scrolling past the same bike never triggers duplicate requests
const resolvedCache = new Map();
const inFlight = new Map();

function fetchAutoImage(ride) {
  const key = ride.id || ride.model;
  if (resolvedCache.has(key)) return Promise.resolve(resolvedCache.get(key));
  if (inFlight.has(key)) return inFlight.get(key);

  const params = new URLSearchParams({
    id: ride.id || '',
    model: ride.model || '',
    brand: ride.brand || '',
  });
  const promise = fetch(`/api/bike-image?${params.toString()}`)
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      const url = data?.imageUrl || null;
      resolvedCache.set(key, url);
      return url;
    })
    .catch(() => {
      resolvedCache.set(key, null);
      return null;
    })
    .finally(() => {
      inFlight.delete(key);
    });

  inFlight.set(key, promise);
  return promise;
}

/**
 * Displays the model's photo (`ride.image`, or auto-fetches a real Creative Commons /
 * search photo via `/api/bike-image` for bikes missing one) with instant fallback to
 * the matching bespoke SVG silhouette (`BikeArt`).
 */
export default function BikeVisual({ ride, className = 'w-full h-full' }) {
  const initialSrc = ride?.image || null;
  const [src, setSrc] = useState(initialSrc);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
    if (ride?.image) {
      setSrc(ride.image);
      return;
    }
    if (!ride?.model) {
      setSrc(null);
      return;
    }
    const key = ride.id || ride.model;
    if (resolvedCache.has(key)) {
      setSrc(resolvedCache.get(key));
      return;
    }

    let active = true;
    setSrc(null);
    fetchAutoImage(ride).then((url) => {
      if (active && url) {
        setSrc(url);
      }
    });
    return () => {
      active = false;
    };
  }, [ride?.id, ride?.model, ride?.image]);

  if (!src || imgFailed) {
    return (
      <BikeArt
        variant={ride?.illustration}
        color={ride?.color}
        accent={ride?.accent}
        className={className}
      />
    );
  }

  return (
    <img
      src={src}
      alt={ride.model}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => {
        // If a remote URL fails to load, gracefully fall back to BikeArt SVG
        setImgFailed(true);
      }}
      className={`${className} object-cover object-center select-none rounded-2xl border-2 border-ink shadow-pop-sm transition-opacity duration-300`}
      draggable={false}
    />
  );
}
