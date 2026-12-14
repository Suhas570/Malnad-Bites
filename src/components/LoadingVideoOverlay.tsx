import { useCallback, useEffect, useRef, useState } from 'react';
import { BRAND_LOGO } from '../data/assets';

const FADE_OUT_DURATION_MS = 500;
const STALLED_FALLBACK_MS = 5000;
const MAX_SAFETY_TIMEOUT_MS = 10000;
const MOBILE_INTRO_HOLD_MS = 250;
const MOBILE_FADE_OUT_MS = 220;

export function LoadingVideoOverlay() {
  const [isMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(max-width: 767px)').matches;
  });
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
    unmountTimerRef.current = window.setTimeout(
      () => {
        setShouldRender(false);
      },
      isMobile ? MOBILE_FADE_OUT_MS : FADE_OUT_DURATION_MS,
    );
  }, [clearTimers, isMobile]);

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

    if (isMobile) {
      const mobileDismissTimer = window.setTimeout(() => {
        triggerDismiss();
      }, MOBILE_INTRO_HOLD_MS);

      return () => {
        motionQuery.removeEventListener('change', handleMotionChange);
        window.clearTimeout(mobileDismissTimer);
        clearTimers();
      };
    }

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
  }, [shouldRender, isMobile, dismissImmediately, triggerDismiss, clearTimers]);

  if (!shouldRender) {
    return null;
  }

  if (isMobile) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Malnad Bites & Delights intro"
        className={`fixed inset-0 z-50 flex items-center justify-center bg-[#080706] px-6 transition-opacity duration-[220ms] ${
          isFadingOut ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 45%, rgba(212, 168, 83, 0.16) 0%, rgba(212, 168, 83, 0.04) 36%, rgba(8, 7, 6, 0) 70%)',
        }}
      >
        <div className="flex flex-col items-center text-center">
          <div className="inline-flex items-center justify-center rounded-2xl border border-[#D4A853]/35 bg-[#F7F3EA]/95 px-4 py-2 shadow-[0_12px_36px_rgba(212,168,83,0.16)]">
            <img
              src={BRAND_LOGO.src}
              alt="Malnad Bites & Delights"
              width="120"
              height="80"
              decoding="async"
              className="h-16 w-auto object-contain"
            />
          </div>

          <p className="font-display mt-5 text-2xl font-semibold tracking-[0.04em] text-[#F4EFE6]">
            Malnad Bites &amp; Delights
          </p>

          <p className="font-sans-ui mt-1.5 text-[11px] font-medium tracking-[0.26em] text-[#D4A853] uppercase">
            The Mother Of Good Taste
          </p>

          <div
            aria-hidden="true"
            className="mt-6 h-[2px] w-40 overflow-hidden rounded-full bg-[#D4A853]/20"
          >
            <div className="h-full w-full animate-pulse bg-gradient-to-r from-transparent via-[#D4A853] to-transparent" />
          </div>
        </div>

        <button
          type="button"
          onClick={triggerDismiss}
          aria-label="Skip intro"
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
