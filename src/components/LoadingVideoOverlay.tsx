import { useCallback, useEffect, useRef, useState } from 'react';

const FADE_OUT_DURATION_MS = 500;
const STALLED_FALLBACK_MS = 5000;
const MAX_SAFETY_TIMEOUT_MS = 10000;

export function LoadingVideoOverlay() {
  const [shouldRender, setShouldRender] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [isFadingOut, setIsFadingOut] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hasStartedRef = useRef(false);
  const isDismissedRef = useRef(false);
  const unmountTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (unmountTimerRef.current !== null) {
      window.clearTimeout(unmountTimerRef.current);
      unmountTimerRef.current = null;
    }
  }, []);

  const dismissImmediately = useCallback(() => {
    if (isDismissedRef.current) return;
    isDismissedRef.current = true;
    clearTimers();
    setIsFadingOut(true);
    setShouldRender(false);
  }, [clearTimers]);

  const triggerDismiss = useCallback(() => {
    if (isDismissedRef.current) return;
    isDismissedRef.current = true;
    clearTimers();
    setIsFadingOut(true);
    unmountTimerRef.current = window.setTimeout(() => {
      setShouldRender(false);
    }, FADE_OUT_DURATION_MS);
  }, [clearTimers]);

  useEffect(() => {
    if (!shouldRender) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) {
      dismissImmediately();
      return;
    }

    const handleMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        dismissImmediately();
      }
    };
    motionQuery.addEventListener('change', handleMotionChange);

    const video = videoRef.current;
    if (video) {
      video.muted = true;
      video.defaultMuted = true;
      const attemptPlay = () => {
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            // Will retry on canplay; if still blocked, stalledTimer/safetyTimer handles it
          });
        }
      };
      attemptPlay();
      video.addEventListener('canplay', attemptPlay, { once: true });

      const stalledTimer = window.setTimeout(() => {
        const currentVideo = videoRef.current;
        const notStarted =
          !hasStartedRef.current &&
          (!currentVideo || currentVideo.paused || currentVideo.currentTime === 0);
        if (notStarted) {
          triggerDismiss();
        }
      }, STALLED_FALLBACK_MS);

      const maxSafetyTimer = window.setTimeout(() => {
        triggerDismiss();
      }, MAX_SAFETY_TIMEOUT_MS);

      return () => {
        motionQuery.removeEventListener('change', handleMotionChange);
        video.removeEventListener('canplay', attemptPlay);
        window.clearTimeout(stalledTimer);
        window.clearTimeout(maxSafetyTimer);
        clearTimers();
      };
    }

    return () => {
      motionQuery.removeEventListener('change', handleMotionChange);
      clearTimers();
    };
  }, [shouldRender, dismissImmediately, triggerDismiss, clearTimers]);

  if (!shouldRender) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Malnad Bites & Delights intro video"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#080706] transition-opacity duration-500 ${
        isFadingOut ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <video
        ref={videoRef}
        src="/malnad-loading.mp4"
        autoPlay
        muted
        playsInline
        preload="auto"
        onPlaying={() => {
          hasStartedRef.current = true;
        }}
        onEnded={triggerDismiss}
        onError={dismissImmediately}
        className="h-full w-full max-h-[100svh] object-contain"
      />

      <button
        type="button"
        onClick={triggerDismiss}
        aria-label="Skip intro video"
        className="font-sans-ui fixed bottom-6 right-6 z-10 inline-flex items-center gap-2 rounded-full border border-[#D4A853]/45 bg-[#080706]/80 px-4 py-2 text-xs font-semibold tracking-[0.18em] text-[#F4EFE6] uppercase backdrop-blur-md transition-colors hover:border-[#D4A853] hover:bg-[#12100E] hover:text-[#D4A853] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A853]"
      >
        <span>Skip</span>
        <span aria-hidden="true" className="text-[#D4A853]">
          &rarr;
        </span>
      </button>
    </div>
  );
}
