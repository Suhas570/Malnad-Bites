import { useEffect, useState, type RefObject } from 'react';

/**
 * Latches to `true` once the target element enters within `rootMargin` of the viewport,
 * allowing off-screen sections to defer heavy work until the user scrolls near them.
 */
export function useNearViewport(
  ref: RefObject<Element | null>,
  rootMargin = '350px',
): boolean {
  const [isNear, setIsNear] = useState(false);

  useEffect(() => {
    if (isNear) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsNear(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsNear(true);
          observer.disconnect();
        }
      },
      { rootMargin, threshold: 0.01 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, rootMargin, isNear]);

  return isNear;
}
