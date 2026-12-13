import { type ReactNode, useEffect, useRef, useState } from 'react';

interface DeferredSectionProps {
  id: string;
  minHeight?: number;
  rootMargin?: string;
  children: ReactNode;
}

export function DeferredSection({
  id,
  minHeight,
  rootMargin = '650px',
  children,
}: DeferredSectionProps) {
  const placeholderRef = useRef<HTMLDivElement>(null);
  const [shouldMount, setShouldMount] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.location.hash === `#${id}`;
  });

  useEffect(() => {
    if (shouldMount) return;

    const targetHash = `#${id}`;
    const mount = () => setShouldMount(true);

    const handleHashChange = () => {
      if (window.location.hash === targetHash) {
        mount();
      }
    };

    const handleMountAll = () => {
      mount();
    };

    const handleDocumentClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest(`a[href="${targetHash}"]`);
      if (anchor) {
        mount();
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('malnad:mount-all-sections', handleMountAll);
    document.addEventListener('click', handleDocumentClick, true);

    let observer: IntersectionObserver | null = null;
    const el = placeholderRef.current;

    if (typeof IntersectionObserver === 'undefined') {
      mount();
    } else if (el) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            mount();
          }
        },
        { rootMargin },
      );
      observer.observe(el);
    }

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('malnad:mount-all-sections', handleMountAll);
      document.removeEventListener('click', handleDocumentClick, true);
      observer?.disconnect();
    };
  }, [id, rootMargin, shouldMount]);

  if (shouldMount) {
    return <>{children}</>;
  }

  return (
    <div
      ref={placeholderRef}
      id={id}
      style={minHeight !== undefined ? { minHeight } : undefined}
    />
  );
}
