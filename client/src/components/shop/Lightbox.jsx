import { useEffect } from 'react';

/** Full-screen image viewer. `images` is a list of URLs, `index` the one to show. */
export default function Lightbox({ images, index, onClose, onChange }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (images.length > 1 && e.key === 'ArrowRight') onChange((index + 1) % images.length);
      if (images.length > 1 && e.key === 'ArrowLeft') onChange((index - 1 + images.length) % images.length);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [images.length, index, onChange, onClose]);

  if (index === null || index === undefined) return null;

  const step = (e, delta) => {
    e.stopPropagation();
    onChange((index + delta + images.length) % images.length);
  };

  return (
    <div className="bn-lightbox" onClick={onClose} role="dialog" aria-modal="true">
      <button type="button" className="bn-lightbox-close" aria-label="Close" onClick={onClose}>
        &times;
      </button>
      {images.length > 1 && (
        <button type="button" className="bn-lightbox-nav prev" aria-label="Previous image" onClick={(e) => step(e, -1)}>
          &#8249;
        </button>
      )}
      <img src={images[index]} alt="" onClick={(e) => e.stopPropagation()} style={{ cursor: 'default' }} />
      {images.length > 1 && (
        <button type="button" className="bn-lightbox-nav next" aria-label="Next image" onClick={(e) => step(e, 1)}>
          &#8250;
        </button>
      )}
    </div>
  );
}
