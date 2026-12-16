import { useCallback, useEffect, useRef } from 'react';

/**
 * Auto-scrolls a horizontal card track on mobile viewports (<= 768px) only,
 * pausing temporarily whenever the user interacts via touch or pointer.
 */
export default function useMobileAutoScroll({
  cardSelector,
  itemCount,
  intervalMs = 2800,
  pauseMs = 5000,
  insetPx = 12,
}) {
  const trackRef = useRef(null);
  const pausedUntilRef = useRef(0);
  const activeIndexRef = useRef(0);

  const pauseAutoScroll = useCallback(() => {
    pausedUntilRef.current = Date.now() + pauseMs;
  }, [pauseMs]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia || itemCount <= 1) {
      return undefined;
    }

    const mediaQuery = window.matchMedia('(max-width: 768px)');
    let intervalId = null;

    const setupAutoScroll = () => {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }

      if (!mediaQuery.matches) {
        activeIndexRef.current = 0;
        return;
      }

      intervalId = setInterval(() => {
        const track = trackRef.current;
        if (!track || Date.now() < pausedUntilRef.current) return;

        const cards = track.querySelectorAll(cardSelector);
        if (cards.length <= 1) return;

        const nextIdx = (activeIndexRef.current + 1) % cards.length;
        activeIndexRef.current = nextIdx;

        const targetLeft = nextIdx === 0 ? 0 : Math.max(0, cards[nextIdx].offsetLeft - insetPx);
        track.scrollTo({ left: targetLeft, behavior: 'smooth' });
      }, intervalMs);
    };

    setupAutoScroll();

    const handleMediaChange = () => setupAutoScroll();
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleMediaChange);
    } else {
      mediaQuery.addListener(handleMediaChange);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', handleMediaChange);
      } else {
        mediaQuery.removeListener(handleMediaChange);
      }
    };
  }, [cardSelector, itemCount, intervalMs, insetPx]);

  return { trackRef, pauseAutoScroll };
}
