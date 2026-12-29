import { useState, useEffect } from 'react';
import BikeArt from './BikeArt';

/**
 * Displays the model's studio photo (`ride.image` or `/images/${ride.id}.jpg`)
 * and gracefully falls back to the bespoke SVG illustration if unavailable.
 */
export default function BikeVisual({ ride, className = 'w-full h-full' }) {
  const [imgFailed, setImgFailed] = useState(false);
  const src = ride?.image || (ride?.id ? `/images/${ride.id}.jpg` : null);

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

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
      onError={() => setImgFailed(true)}
      className={`${className} object-cover object-center select-none rounded-2xl border-2 border-ink shadow-pop-sm`}
      draggable={false}
    />
  );
}
