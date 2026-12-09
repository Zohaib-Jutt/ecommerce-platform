import { memo, useEffect, useRef } from 'react';
import { loadOwl } from '../../lib/assets';

/**
 * Wraps the template's Owl Carousel (jQuery plugin) so the sliders behave exactly like the original site.
 * Owl moves the child DOM nodes around, so give this component a `key` that changes whenever
 * the slides change: React then builds a fresh carousel instead of patching the moved nodes.
 * Clicks on slides should be handled with `onClick` on this component (event delegation),
 * because Owl's cloned slides don't carry React handlers.
 */
function OwlCarousel({ className, options, onReady, onClick, children }) {
  const ref = useRef(null);

  useEffect(() => {
    let $el = null;
    let cancelled = false;
    loadOwl().then(($) => {
      if (cancelled || !ref.current) return;
      $el = $(ref.current);
      $el.owlCarousel(options);
      if (onReady) onReady($el);
    });
    return () => {
      cancelled = true;
      if ($el) {
        $el.off('.owl.carousel');
        $el.trigger('destroy.owl.carousel');
      }
    };
    // Options are fixed per carousel; re-creation is controlled with `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={ref} className={`owl-carousel owl-theme ${className}`} onClick={onClick}>
      {children}
    </div>
  );
}

export default memo(OwlCarousel);
