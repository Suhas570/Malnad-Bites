import { lazy, memo, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { PRODUCT_ASSETS, ProductAsset } from '../data/assets';
import { SHOWCASE_PRODUCTS } from '../data/showcaseAssets';
import {
  PacketIsolationMode,
  preloadIsolatedPacket,
  useIsolatedPacketSrc,
} from '../lib/useIsolatedPacketSrc';
import { HeroSilkBackdrop } from './HeroSilkBackdrop';

const HeroParticlesCanvas = lazy(() =>
  import('./HeroParticlesCanvas').then((m) => ({ default: m.HeroParticlesCanvas })),
);

export interface HeroSlide {
  id: string;
  indexLabel: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  supportingText?: string;
  asset: ProductAsset;
  envBg: string;
  envSpotlight: string;
  rimGlow: string;
  rimGlowSecondary: string;
  haloColor: string;
  accentHex: string;
}

function resolveHeroAsset(id: string): ProductAsset {
  const asset = PRODUCT_ASSETS.find((p) => p.id === id)!;
  const webpProduct = SHOWCASE_PRODUCTS.find((p) => p.id === id);
  return webpProduct
    ? {
        ...asset,
        src: webpProduct.webpSrc,
        width: webpProduct.width,
        height: webpProduct.height,
        aspectRatio: webpProduct.aspectRatio,
      }
    : asset;
}

const karumAsset = resolveHeroAsset('product-08');
const katoriAsset = resolveHeroAsset('product-01');
const paniPuriAsset = resolveHeroAsset('product-18');
const pipeAsset = resolveHeroAsset('product-12');
const animalsAsset = resolveHeroAsset('product-02');
const noodlesAsset = resolveHeroAsset('product-06');
const partyMixAsset = resolveHeroAsset('product-17');
const karecheAsset = resolveHeroAsset('product-16');
const moongDalAsset = resolveHeroAsset('product-04');

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'karum-kurum',
    indexLabel: '01',
    eyebrow: 'Malnad Signature',
    title: 'Karum Kurum',
    subtitle: 'Classic Masala',
    supportingText: 'Crispy Masala Snack',
    asset: karumAsset,
    envBg: 'radial-gradient(circle at 66% 48%, #4A0918 0%, #28040C 46%, #140206 100%)',
    envSpotlight:
      'radial-gradient(ellipse 56% 62% at 64% 50%, rgba(242, 197, 114, 0.22) 0%, rgba(143, 29, 44, 0.24) 44%, transparent 76%)',
    rimGlow: 'rgba(247, 209, 132, 0.48)',
    rimGlowSecondary: 'rgba(212, 168, 83, 0.32)',
    haloColor: 'rgba(143, 29, 44, 0.46)',
    accentHex: '#D4A853',
  },
  {
    id: 'chaat-masala-katori',
    indexLabel: '02',
    eyebrow: 'Malnad Signature',
    title: 'Chaat Masala Katori',
    subtitle: 'Crispy Chaat Snack',
    asset: katoriAsset,
    envBg: 'radial-gradient(circle at 65% 48%, #0B3321 0%, #062115 44%, #03140D 100%)',
    envSpotlight:
      'radial-gradient(ellipse 56% 62% at 64% 50%, rgba(242, 197, 114, 0.22) 0%, rgba(18, 89, 56, 0.26) 44%, transparent 76%)',
    rimGlow: 'rgba(247, 209, 132, 0.48)',
    rimGlowSecondary: 'rgba(212, 168, 83, 0.32)',
    haloColor: 'rgba(18, 89, 56, 0.52)',
    accentHex: '#D4A853',
  },
  {
    id: 'pani-puri',
    indexLabel: '03',
    eyebrow: 'Malnad Signature',
    title: 'Pani Puri',
    subtitle: 'Mumbai Mint Masala',
    supportingText: 'Mumbai Special',
    asset: paniPuriAsset,
    envBg: 'radial-gradient(circle at 65% 48%, #1A6E28 0%, #0D4A1A 46%, #05240D 100%)',
    envSpotlight:
      'radial-gradient(ellipse 56% 62% at 64% 50%, rgba(242, 197, 114, 0.22) 0%, rgba(43, 168, 74, 0.24) 44%, transparent 76%)',
    rimGlow: 'rgba(242, 197, 114, 0.48)',
    rimGlowSecondary: 'rgba(212, 168, 83, 0.32)',
    haloColor: 'rgba(26, 110, 40, 0.50)',
    accentHex: '#2BA84A',
  },
  {
    id: 'pipe-kashmir-masala',
    indexLabel: '04',
    eyebrow: 'Malnad Signature',
    title: 'Pipe Kashmir Masala',
    subtitle: 'Kashmir Masala',
    supportingText: 'Crispy Pipe Snack',
    asset: pipeAsset,
    envBg: 'radial-gradient(circle at 65% 48%, #0D4A22 0%, #072452 46%, #031029 100%)',
    envSpotlight:
      'radial-gradient(ellipse 56% 62% at 66% 48%, rgba(242, 197, 114, 0.24) 0%, rgba(31, 111, 235, 0.22) 38%, rgba(43, 168, 74, 0.22) 64%, transparent 78%)',
    rimGlow: 'rgba(242, 197, 114, 0.46)',
    rimGlowSecondary: 'rgba(31, 111, 235, 0.32)',
    haloColor: 'rgba(13, 74, 34, 0.48)',
    accentHex: '#1F6FEB',
  },
  {
    id: 'animals',
    indexLabel: '05',
    eyebrow: 'Malnad Signature',
    title: 'Animals',
    subtitle: 'Forest Spicy Masala',
    supportingText: 'Crispy Animal Shapes',
    asset: animalsAsset,
    envBg: 'radial-gradient(circle at 65% 48%, #296E18 0%, #164A12 46%, #071F08 100%)',
    envSpotlight:
      'radial-gradient(ellipse 56% 62% at 64% 50%, rgba(242, 197, 114, 0.24) 0%, rgba(41, 110, 24, 0.26) 44%, transparent 76%)',
    rimGlow: 'rgba(247, 209, 132, 0.48)',
    rimGlowSecondary: 'rgba(212, 168, 83, 0.32)',
    haloColor: 'rgba(41, 110, 24, 0.50)',
    accentHex: '#D4A853',
  },
  {
    id: 'classic-masala-noodles',
    indexLabel: '06',
    eyebrow: 'Malnad Signature',
    title: 'Classic Masala Noodles',
    subtitle: 'Classic Masala Noodals',
    supportingText: 'Crispy Noodle Snack',
    asset: noodlesAsset,
    envBg: 'radial-gradient(circle at 65% 48%, #216B2C 0%, #0E451D 46%, #051D0C 100%)',
    envSpotlight:
      'radial-gradient(ellipse 56% 62% at 64% 50%, rgba(242, 197, 114, 0.24) 0%, rgba(33, 107, 44, 0.26) 44%, transparent 76%)',
    rimGlow: 'rgba(247, 209, 132, 0.48)',
    rimGlowSecondary: 'rgba(212, 168, 83, 0.32)',
    haloColor: 'rgba(33, 107, 44, 0.50)',
    accentHex: '#E8B948',
  },
  {
    id: 'party-mix',
    indexLabel: '07',
    eyebrow: 'Malnad Signature',
    title: 'Party Mix',
    subtitle: 'Masti Masala',
    supportingText: 'Festive Masala Blend',
    asset: partyMixAsset,
    envBg: 'radial-gradient(circle at 65% 48%, #8C101B 0%, #590810 46%, #1F0306 100%)',
    envSpotlight:
      'radial-gradient(ellipse 56% 62% at 64% 50%, rgba(242, 197, 114, 0.22) 0%, rgba(140, 16, 27, 0.26) 38%, rgba(26, 79, 163, 0.18) 64%, transparent 78%)',
    rimGlow: 'rgba(247, 209, 132, 0.48)',
    rimGlowSecondary: 'rgba(31, 111, 235, 0.28)',
    haloColor: 'rgba(140, 16, 27, 0.50)',
    accentHex: '#1F6FEB',
  },
  {
    id: 'classic-masala-kareche',
    indexLabel: '08',
    eyebrow: 'Malnad Signature',
    title: 'Classic Masala Kareche',
    subtitle: 'Classic Masala Kareche',
    supportingText: 'Crispy Masala Wheels',
    asset: karecheAsset,
    envBg: 'radial-gradient(circle at 65% 48%, #821118 0%, #4D080D 46%, #140305 100%)',
    envSpotlight:
      'radial-gradient(ellipse 56% 62% at 64% 50%, rgba(242, 197, 114, 0.22) 0%, rgba(130, 17, 24, 0.28) 44%, transparent 76%)',
    rimGlow: 'rgba(247, 209, 132, 0.48)',
    rimGlowSecondary: 'rgba(130, 17, 24, 0.36)',
    haloColor: 'rgba(130, 17, 24, 0.50)',
    accentHex: '#D43B3B',
  },
  {
    id: 'moong-dal',
    indexLabel: '09',
    eyebrow: 'Malnad Signature',
    title: 'Moong Dal',
    subtitle: 'Moong Dal',
    supportingText: 'Crispy Salted Lentils',
    asset: moongDalAsset,
    envBg: 'radial-gradient(circle at 65% 48%, #144894 0%, #0A2D66 46%, #04132E 100%)',
    envSpotlight:
      'radial-gradient(ellipse 56% 62% at 64% 50%, rgba(242, 197, 114, 0.24) 0%, rgba(20, 72, 148, 0.28) 44%, transparent 76%)',
    rimGlow: 'rgba(247, 209, 132, 0.50)',
    rimGlowSecondary: 'rgba(232, 185, 72, 0.34)',
    haloColor: 'rgba(20, 72, 148, 0.52)',
    accentHex: '#E8B948',
  },
];

const ISOLATION_MODE_BY_SLIDE: Record<string, PacketIsolationMode> = {
  'karum-kurum': 'white',
  'chaat-masala-katori': 'neutral-studio',
  'pani-puri': 'neutral-studio',
  'pipe-kashmir-masala': 'neutral-studio',
  animals: 'neutral-studio',
  'party-mix': 'white',
  'classic-masala-kareche': 'white',
  'moong-dal': 'white',
};

interface HeroSlidePacketProps {
  slide: HeroSlide;
  index: number;
  isActive: boolean;
  isLightweightMobile: boolean;
}

const HeroSlidePacket = memo(function HeroSlidePacket({
  slide,
  index,
  isActive,
  isLightweightMobile,
}: HeroSlidePacketProps) {
  const isolationMode = ISOLATION_MODE_BY_SLIDE[slide.id];
  const isolated = useIsolatedPacketSrc(slide.asset.src, {
    enabled: index !== 0,
    mode: isolationMode ?? 'white',
  });
  const resolvedSrc = isolated.src;
  const resolvedAspectRatio = slide.asset.aspectRatio;
  const isReady = index === 0 ? true : isolated.isReady;
  const isNoodles = slide.id === 'classic-masala-noodles';

  return (
    <div
      aria-hidden={!isActive}
      className="absolute inset-0 flex items-center justify-center transition-[opacity,transform] duration-[340ms] md:duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:ease-[cubic-bezier(0.65,0,0.35,1)]"
      style={{
        opacity: isActive ? 1 : 0,
        transform: isActive
          ? 'scale(1) translateY(0px)'
          : isLightweightMobile
            ? 'scale(0.88) translateY(16px)'
            : 'scale(0.94) translateY(14px)',
        pointerEvents: isActive ? 'auto' : 'none',
      }}
    >
      <div
        className={`relative flex h-full w-auto max-w-full items-center justify-center ${
          isNoodles ? 'overflow-hidden rounded-2xl' : ''
        }`}
        style={{
          aspectRatio: String(resolvedAspectRatio),
          filter: isLightweightMobile
            ? 'drop-shadow(0 16px 22px rgba(0, 0, 0, 0.8))'
            : 'drop-shadow(0 0 34px rgba(247, 209, 132, 0.38)) drop-shadow(0 0 14px rgba(212, 168, 83, 0.28)) drop-shadow(0 40px 64px rgba(0, 0, 0, 0.94))',
        }}
      >
        <img
          src={resolvedSrc}
          alt={`${slide.title} — ${slide.subtitle}`}
          width={slide.asset.width}
          height={slide.asset.height}
          loading="eager"
          fetchPriority={index === 0 ? 'high' : 'auto'}
          decoding="async"
          className={`h-full w-full select-none object-contain transition-[opacity,transform] duration-200 md:duration-300 ease-out motion-reduce:transition-none ${
            isReady ? 'opacity-100' : 'opacity-0'
          }`}
          style={
            isNoodles
              ? {
                  maskImage:
                    'radial-gradient(ellipse 97% 97% at 50% 50%, black 95%, transparent 100%)',
                  WebkitMaskImage:
                    'radial-gradient(ellipse 97% 97% at 50% 50%, black 95%, transparent 100%)',
                }
              : undefined
          }
          draggable={false}
        />
      </div>
    </div>
  );
});

interface HeroSectionProps {
  activeSlide: number;
  onSlideChange: (index: number) => void;
}

export function HeroSection({ activeSlide, onSlideChange }: HeroSectionProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLElement>(null);
  const spotlightLayerRef = useRef<HTMLDivElement>(null);
  const scrollZoomRef = useRef<HTMLDivElement>(null);
  const parallaxStageRef = useRef<HTMLDivElement>(null);
  const floatStageRef = useRef<HTMLDivElement>(null);
  const textBlockRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const scrollProgressRef = useRef<number>(0);
  const hasMountedRef = useRef(false);
  const activeSlideRef = useRef(activeSlide);
  const onSlideChangeRef = useRef(onSlideChange);
  const isProgrammaticScrollRef = useRef(false);
  const scrollResetTimerRef = useRef<number | null>(null);
  const isResizingRef = useRef(false);
  const resizeTimerRef = useRef<number | null>(null);
  const lastScrollYRef = useRef(0);
  const floatTweenRef = useRef<gsap.core.Tween | null>(null);
  const wheelLockUntilRef = useRef(0);
  const touchLockUntilRef = useRef(0);
  const touchStartYRef = useRef<number | null>(null);
  const touchSteppedRef = useRef(false);

  const [visitedSlides, setVisitedSlides] = useState<Set<number>>(() => new Set([0]));
  const [isHeroVisible, setIsHeroVisible] = useState(true);
  const [showParticles, setShowParticles] = useState(false);
  const [isLightweightMobile, setIsLightweightMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false,
  );
  const [currentEnvSlide, setCurrentEnvSlide] = useState(activeSlide);
  const [prevEnvSlide, setPrevEnvSlide] = useState<number | null>(null);
  const [exitingEnvVisible, setExitingEnvVisible] = useState(false);

  if (activeSlide !== currentEnvSlide) {
    setPrevEnvSlide(currentEnvSlide);
    setCurrentEnvSlide(activeSlide);
    setExitingEnvVisible(true);
  }

  useEffect(() => {
    if (prevEnvSlide === null) return;

    let raf1 = 0;
    let raf2 = 0;
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setExitingEnvVisible(false);
      });
    });

    const unmountTimer = window.setTimeout(() => {
      setPrevEnvSlide(null);
    }, 700);

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.clearTimeout(unmountTimer);
    };
  }, [currentEnvSlide, prevEnvSlide]);

  useEffect(() => {
    const mobileQuery = window.matchMedia('(max-width: 767px)');
    const handleMobileChange = () => setIsLightweightMobile(mobileQuery.matches);
    handleMobileChange();
    mobileQuery.addEventListener('change', handleMobileChange);

    let idleId: number | null = null;
    let timerId: number | null = null;
    let fallbackTimerId: number | null = null;
    let triggered = false;

    const removeInteractionListeners = () => {
      window.removeEventListener('pointermove', handleFirstInteraction);
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
      window.removeEventListener('scroll', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };

    const cleanupTriggers = () => {
      removeInteractionListeners();
      if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
        idleId = null;
      }
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
      if (fallbackTimerId !== null) {
        window.clearTimeout(fallbackTimerId);
        fallbackTimerId = null;
      }
    };

    const mountParticles = () => {
      setShowParticles(true);
    };

    const scheduleMount = (delayMs: number) => {
      timerId = window.setTimeout(() => {
        timerId = null;
        if (typeof window.requestIdleCallback === 'function') {
          idleId = window.requestIdleCallback(
            () => {
              idleId = null;
              mountParticles();
            },
            { timeout: 600 },
          );
        } else {
          mountParticles();
        }
      }, delayMs);
    };

    const handleFirstInteraction = () => {
      if (triggered) return;
      triggered = true;
      if (fallbackTimerId !== null) {
        window.clearTimeout(fallbackTimerId);
        fallbackTimerId = null;
      }
      removeInteractionListeners();
      scheduleMount(mobileQuery.matches ? 250 : 900);
    };

    window.addEventListener('pointermove', handleFirstInteraction, { passive: true, once: true });
    window.addEventListener('pointerdown', handleFirstInteraction, { passive: true, once: true });
    window.addEventListener('touchstart', handleFirstInteraction, { passive: true, once: true });
    window.addEventListener('scroll', handleFirstInteraction, { passive: true, once: true });
    window.addEventListener('keydown', handleFirstInteraction, { passive: true, once: true });

    // Mount 3D sculpted snacks & particles automatically after initial paint window on mobile & desktop
    fallbackTimerId = window.setTimeout(() => {
      if (triggered) return;
      triggered = true;
      removeInteractionListeners();
      scheduleMount(0);
    }, 1800);

    return () => {
      mobileQuery.removeEventListener('change', handleMobileChange);
      cleanupTriggers();
    };
  }, []);

  activeSlideRef.current = activeSlide;
  onSlideChangeRef.current = onSlideChange;

  useEffect(() => {
    setVisitedSlides((prev) => {
      if (prev.has(activeSlide)) return prev;
      const next = new Set(prev);
      next.add(activeSlide);
      return next;
    });

    const nextIdx = (activeSlide + 1) % HERO_SLIDES.length;
    const next2Idx = (activeSlide + 2) % HERO_SLIDES.length;
    const prevIdx = (activeSlide - 1 + HERO_SLIDES.length) % HERO_SLIDES.length;
    const nextSlide = HERO_SLIDES[nextIdx];
    const next2Slide = HERO_SLIDES[next2Idx];
    const prevSlide = HERO_SLIDES[prevIdx];
    preloadIsolatedPacket(nextSlide.asset.src, ISOLATION_MODE_BY_SLIDE[nextSlide.id] ?? 'white');
    preloadIsolatedPacket(next2Slide.asset.src, ISOLATION_MODE_BY_SLIDE[next2Slide.id] ?? 'white');
    preloadIsolatedPacket(prevSlide.asset.src, ISOLATION_MODE_BY_SLIDE[prevSlide.id] ?? 'white');
  }, [activeSlide]);

  useEffect(() => {
    const tween = floatTweenRef.current;
    if (!tween) return;
    if (isHeroVisible) {
      tween.play();
    } else {
      tween.pause();
    }
  }, [isHeroVisible]);

  useEffect(() => {
    const el = outerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsHeroVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.01 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const quickXRef = useRef<gsap.QuickToFunc | null>(null);
  const quickYRef = useRef<gsap.QuickToFunc | null>(null);
  const quickRotXRef = useRef<gsap.QuickToFunc | null>(null);
  const quickRotYRef = useRef<gsap.QuickToFunc | null>(null);

  const currentSlide = HERO_SLIDES[activeSlide] ?? HERO_SLIDES[0];

  const selectSlide = useCallback((index: number) => {
    onSlideChangeRef.current(index);

    const isMobileNow = window.matchMedia('(max-width: 767px)').matches;
    if (isMobileNow) return;

    if (!outerRef.current) return;
    const outerTop = outerRef.current.getBoundingClientRect().top + window.scrollY;
    const scrollableDistance = Math.max(0, outerRef.current.offsetHeight - window.innerHeight);
    if (scrollableDistance <= 0) return;

    const targetRatios = [0, 0.12, 0.24, 0.36, 0.48, 0.6, 0.72, 0.84, 0.96];
    const targetRatio = targetRatios[index] ?? 0;
    const targetY = outerTop + scrollableDistance * targetRatio;
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    isProgrammaticScrollRef.current = true;
    if (scrollResetTimerRef.current !== null) {
      window.clearTimeout(scrollResetTimerRef.current);
    }

    window.scrollTo({
      top: targetY,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });

    scrollResetTimerRef.current = window.setTimeout(
      () => {
        lastScrollYRef.current = window.scrollY;
        ScrollTrigger.update();
        isProgrammaticScrollRef.current = false;
      },
      prefersReducedMotion ? 120 : 700,
    );
  }, []);

  const handlePrev = useCallback(() => {
    selectSlide((activeSlide - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, [activeSlide, selectSlide]);

  const handleNext = useCallback(() => {
    selectSlide((activeSlide + 1) % HERO_SLIDES.length);
  }, [activeSlide, selectSlide]);

  // Keyboard navigation (ArrowLeft / ArrowRight)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        handlePrev();
      } else if (event.key === 'ArrowRight') {
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePrev, handleNext]);

  // Sequential 1-step-per-scroll navigation (01 <-> 09) on wheel and touch inside Hero
  useEffect(() => {
    const outer = outerRef.current;
    if (!outer) return;

    const isInsideHeroStage = () => {
      if (window.matchMedia('(max-width: 767px)').matches) {
        return window.scrollY <= 24;
      }
      const rect = outer.getBoundingClientRect();
      return rect.top <= 12 && rect.bottom >= window.innerHeight - 40;
    };

    const handleWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) < 4) return;
      if (!isInsideHeroStage()) return;

      const current = activeSlideRef.current;
      const goingDown = event.deltaY > 0;
      const goingUp = event.deltaY < 0;

      if (goingDown && current < HERO_SLIDES.length - 1) {
        event.preventDefault();
        const now = performance.now();
        if (now < wheelLockUntilRef.current) return;
        wheelLockUntilRef.current = now + 420;
        selectSlide(current + 1);
      } else if (goingUp && current > 0) {
        event.preventDefault();
        const now = performance.now();
        if (now < wheelLockUntilRef.current) return;
        wheelLockUntilRef.current = now + 420;
        selectSlide(current - 1);
      }
    };

    const handleTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return;
      touchStartYRef.current = event.touches[0].clientY;
      touchSteppedRef.current = false;
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (touchStartYRef.current === null || event.touches.length !== 1) return;
      if (!isInsideHeroStage()) return;

      const dy = touchStartYRef.current - event.touches[0].clientY;
      if (Math.abs(dy) < 16) return;

      const current = activeSlideRef.current;
      const goingDown = dy > 0;
      const goingUp = dy < 0;

      if ((goingDown && current < HERO_SLIDES.length - 1) || (goingUp && current > 0)) {
        if (event.cancelable) {
          event.preventDefault();
        }
        if (touchSteppedRef.current) return;
        const now = performance.now();
        if (now < touchLockUntilRef.current) return;
        touchLockUntilRef.current = now + 420;
        touchSteppedRef.current = true;
        selectSlide(goingDown ? current + 1 : current - 1);
      }
    };

    const handleTouchEnd = () => {
      touchStartYRef.current = null;
      touchSteppedRef.current = false;
    };

    outer.addEventListener('wheel', handleWheel, { passive: false });
    outer.addEventListener('touchstart', handleTouchStart, { passive: true });
    outer.addEventListener('touchmove', handleTouchMove, { passive: false });
    outer.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      outer.removeEventListener('wheel', handleWheel);
      outer.removeEventListener('touchstart', handleTouchStart);
      outer.removeEventListener('touchmove', handleTouchMove);
      outer.removeEventListener('touchend', handleTouchEnd);
    };
  }, [selectSlide]);

  // Initial mount reveal + ScrollTrigger choreography + suspension + 2.5D quickTo setup
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    const isMobileViewport = window.matchMedia('(max-width: 767px)').matches;

    lastScrollYRef.current = window.scrollY;

    const handleResize = () => {
      isResizingRef.current = true;
      lastScrollYRef.current = window.scrollY;
      if (resizeTimerRef.current !== null) {
        window.clearTimeout(resizeTimerRef.current);
      }
      resizeTimerRef.current = window.setTimeout(() => {
        isResizingRef.current = false;
        lastScrollYRef.current = window.scrollY;
      }, 300);
    };

    window.addEventListener('resize', handleResize, { passive: true });

    const ctx = gsap.context(() => {
      if (!isMobileViewport && outerRef.current) {
        ScrollTrigger.create({
          trigger: outerRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          onUpdate: (self) => {
            scrollProgressRef.current = self.progress;
            if (isProgrammaticScrollRef.current || isResizingRef.current) {
              lastScrollYRef.current = window.scrollY;
              return;
            }

            const currentScrollY = window.scrollY;
            if (Math.abs(currentScrollY - lastScrollYRef.current) <= 2) {
              return;
            }
            lastScrollYRef.current = currentScrollY;

            const current = activeSlideRef.current;
            const p = self.progress;
            const step = 0.12;
            const currentCenter = current * step;

            if (p < 0.04) {
              if (current !== 0) {
                onSlideChangeRef.current(isMobileViewport ? Math.max(0, current - 1) : 0);
              }
            } else if (p > 0.92 && currentScrollY > 200) {
              if (current !== 8) {
                onSlideChangeRef.current(isMobileViewport ? Math.min(8, current + 1) : 8);
              }
            } else if (
              (p >= currentCenter + 0.08 && currentScrollY > 40) ||
              p <= currentCenter - 0.08
            ) {
              const rawTarget = Math.min(8, Math.max(0, Math.floor((p + 0.04) / step)));
              const target = isMobileViewport
                ? rawTarget > current
                  ? Math.min(8, current + 1)
                  : Math.max(0, current - 1)
                : rawTarget;
              if (target !== current) {
                onSlideChangeRef.current(target);
              }
            }
          },
        });
      }

      if (!prefersReducedMotion) {
        if (!isMobileViewport) {
          gsap.from('.hero-reveal', {
            y: 26,
            opacity: 0,
            duration: 0.95,
            stagger: 0.09,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          });
        }

        if (!isMobileViewport && outerRef.current && scrollZoomRef.current) {
          gsap.to(scrollZoomRef.current, {
            scale: 1.24,
            y: -24,
            ease: 'none',
            scrollTrigger: {
              trigger: outerRef.current,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.45,
            },
          });
        }

        if (!isMobileViewport && outerRef.current && spotlightLayerRef.current) {
          gsap.to(spotlightLayerRef.current, {
            scale: 1.18,
            opacity: 0.95,
            ease: 'none',
            scrollTrigger: {
              trigger: outerRef.current,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.45,
            },
          });
        }

        // Subtle zero-gravity suspension layered cleanly inside parallaxStageRef
        if (floatStageRef.current) {
          if (isMobileViewport) {
            gsap.set(floatStageRef.current, {
              transformPerspective: 1200,
              y: -8,
              rotateZ: -1.8,
              rotateY: -2.4,
            });
            floatTweenRef.current = gsap.to(floatStageRef.current, {
              y: 8,
              rotateZ: 1.2,
              rotateY: 2.4,
              duration: 4.4,
              delay: 0.4,
              ease: 'sine.inOut',
              yoyo: true,
              repeat: -1,
            });
          } else {
            gsap.set(floatStageRef.current, {
              transformPerspective: 1200,
              y: -11,
              rotateZ: -2.2,
              rotateY: -3,
            });
            floatTweenRef.current = gsap.to(floatStageRef.current, {
              y: 11,
              rotateZ: 1.4,
              rotateY: 3,
              duration: 4.8,
              delay: 1.0,
              ease: 'sine.inOut',
              yoyo: true,
              repeat: -1,
            });
          }
        }
      }

      if (!prefersReducedMotion && !isCoarsePointer && parallaxStageRef.current) {
        gsap.set(parallaxStageRef.current, { transformPerspective: 1200 });
        quickXRef.current = gsap.quickTo(parallaxStageRef.current, 'x', {
          duration: 0.7,
          ease: 'power3.out',
        });
        quickYRef.current = gsap.quickTo(parallaxStageRef.current, 'y', {
          duration: 0.7,
          ease: 'power3.out',
        });
        quickRotXRef.current = gsap.quickTo(parallaxStageRef.current, 'rotateX', {
          duration: 0.7,
          ease: 'power3.out',
        });
        quickRotYRef.current = gsap.quickTo(parallaxStageRef.current, 'rotateY', {
          duration: 0.7,
          ease: 'power3.out',
        });
      }
    }, outerRef);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (resizeTimerRef.current !== null) {
        window.clearTimeout(resizeTimerRef.current);
      }
      if (scrollResetTimerRef.current !== null) {
        window.clearTimeout(scrollResetTimerRef.current);
      }
      quickXRef.current = null;
      quickYRef.current = null;
      quickRotXRef.current = null;
      quickRotYRef.current = null;
      floatTweenRef.current = null;
      ctx.revert();
    };
  }, []);

  // Mobile cinematic zoom & spotlight progression synced smoothly to activeSlide
  useEffect(() => {
    if (!isLightweightMobile) return;
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) return;

    const progress = activeSlide / (HERO_SLIDES.length - 1);
    const targetScale = 1 + progress * 0.18;
    const targetY = progress * 6;
    const spotScale = 1 + progress * 0.16;

    if (scrollZoomRef.current) {
      gsap.to(scrollZoomRef.current, {
        scale: targetScale,
        y: targetY,
        duration: 0.42,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
    if (spotlightLayerRef.current) {
      gsap.to(spotlightLayerRef.current, {
        scale: spotScale,
        duration: 0.42,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
  }, [activeSlide, isLightweightMobile]);

  // Subtle editorial typography transition when switching slides
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion || !textBlockRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-slide-text',
        { y: 12, opacity: 0.1 },
        {
          y: 0,
          opacity: 1,
          duration: isLightweightMobile ? 0.3 : 0.55,
          stagger: 0.05,
          ease: 'power3.out',
          overwrite: 'auto',
          clearProps: 'transform,opacity',
        },
      );
    }, textBlockRef);

    return () => ctx.revert();
  }, [activeSlide]);

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (event.pointerType !== 'mouse') return;
      const rect = event.currentTarget.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;

      pointerRef.current.x = nx;
      pointerRef.current.y = -ny;

      quickXRef.current?.(nx * 16);
      quickYRef.current?.(ny * 12);
      quickRotYRef.current?.(nx * 5.5);
      quickRotXRef.current?.(-ny * 4.5);
    },
    [],
  );

  const handlePointerLeave = useCallback(() => {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
    quickXRef.current?.(0);
    quickYRef.current?.(0);
    quickRotYRef.current?.(0);
    quickRotXRef.current?.(0);
  }, []);

  return (
    <div ref={outerRef} className="relative h-[100svh] md:h-[460vh] w-full bg-[#080706]">
      <section
        ref={stickyRef}
        data-hero-stage
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        aria-label="Featured products showcase"
        style={{
          touchAction:
            isLightweightMobile && activeSlide < HERO_SLIDES.length - 1 ? 'none' : undefined,
        }}
        className="sticky top-0 flex h-[100svh] min-h-[620px] w-full items-center overflow-hidden overflow-x-hidden"
      >
        {/* Crossfading cinematic environments (2-slot crossfade) */}
        <div
          key={currentSlide.id}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: currentSlide.envBg,
            opacity: 1,
          }}
        />
        {prevEnvSlide !== null && HERO_SLIDES[prevEnvSlide] ? (
          <div
            key={`${HERO_SLIDES[prevEnvSlide].id}-exit`}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-[650ms] ease-[cubic-bezier(0.65,0,0.35,1)]"
            style={{
              background: HERO_SLIDES[prevEnvSlide].envBg,
              opacity: exitingEnvVisible ? 1 : 0,
            }}
          />
        ) : null}

        {/* Layered burgundy & deep forest-green silk/fabric light folds */}
        <HeroSilkBackdrop activeSlide={activeSlide} />

        {/* Volumetric golden god-rays radiating behind the right-side product stage */}
        <div
          aria-hidden="true"
          className="hero-god-rays pointer-events-none absolute inset-0 overflow-hidden mix-blend-screen will-change-transform"
        >
          <div
            className="absolute -inset-[14%] md:blur-2xl"
            style={{
              background:
                'conic-gradient(from 198deg at 76% 10%, transparent 0deg, rgba(247, 209, 132, 0.16) 14deg, transparent 28deg, rgba(212, 168, 83, 0.18) 42deg, transparent 58deg, rgba(247, 209, 132, 0.14) 72deg, transparent 92deg, transparent 360deg)',
              maskImage:
                'radial-gradient(ellipse 75% 82% at 70% 42%, black 18%, rgba(0, 0, 0, 0.45) 56%, transparent 88%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 75% 82% at 70% 42%, black 18%, rgba(0, 0, 0, 0.45) 56%, transparent 88%)',
            }}
          />
          <div
            className="absolute -inset-[10%] md:blur-xl"
            style={{
              background:
                'linear-gradient(138deg, transparent 36%, rgba(247, 209, 132, 0.1) 49%, rgba(212, 168, 83, 0.14) 54%, transparent 67%)',
              maskImage:
                'radial-gradient(ellipse 68% 72% at 68% 44%, black 20%, transparent 82%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 68% 72% at 68% 44%, black 20%, transparent 82%)',
            }}
          />
        </div>

        {/* Radial spotlight & vignette layer */}
        <div
          ref={spotlightLayerRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          <div
            key={`${currentSlide.id}-spot`}
            className="absolute inset-0"
            style={{
              background: currentSlide.envSpotlight,
              opacity: 1,
            }}
          />
          {prevEnvSlide !== null && HERO_SLIDES[prevEnvSlide] ? (
            <div
              key={`${HERO_SLIDES[prevEnvSlide].id}-spot-exit`}
              className="absolute inset-0 transition-opacity duration-[650ms] ease-[cubic-bezier(0.65,0,0.35,1)]"
              style={{
                background: HERO_SLIDES[prevEnvSlide].envSpotlight,
                opacity: exitingEnvVisible ? 1 : 0,
              }}
            />
          ) : null}
          <div
            className="hero-grain absolute inset-0 opacity-60 mix-blend-overlay"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, transparent 45%, rgba(8, 7, 6, 0.72) 100%)',
            }}
          />
        </div>

        {/* 3D WebGL Particles & sculpted snack elements */}
        {showParticles ? (
          <Suspense fallback={null}>
            <HeroParticlesCanvas
              activeSlide={activeSlide}
              pointerRef={pointerRef}
              scrollProgressRef={scrollProgressRef}
              isActive={isHeroVisible}
              isLightweightMobile={isLightweightMobile}
            />
          </Suspense>
        ) : null}

        {/* Main Hero Content Grid — Mobile stacked, Desktop explicit 40% / 60% split */}
        <div className="relative z-20 mx-auto grid h-full w-full max-w-[1440px] grid-cols-1 items-center gap-2 px-4 pt-16 pb-4 sm:gap-6 sm:px-8 sm:pt-24 sm:pb-8 lg:grid-cols-[40fr_60fr] lg:gap-8 lg:px-12 lg:pt-16 lg:pb-10">
          {/* Dominant Product Stage — Mobile top/center, Desktop Right 60% */}
          <div className="order-1 flex items-center justify-center lg:order-2">
            <div
              ref={scrollZoomRef}
              className="relative flex w-full max-w-[260px] items-center justify-center sm:max-w-[440px] md:max-w-[520px] lg:max-w-[740px] xl:max-w-[840px]"
            >
              <div
                ref={parallaxStageRef}
                className="hero-reveal relative flex w-full items-center justify-center will-change-transform"
              >
                {/* Layered warm golden rim-light aura & deep backdrop halo behind packet */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-[14%] rounded-full md:blur-3xl transition-all duration-[900ms] ease-[cubic-bezier(0.65,0,0.35,1)]"
                  style={{
                    background: `radial-gradient(circle at 48% 46%, ${currentSlide.rimGlow} 0%, ${currentSlide.haloColor} 42%, transparent 68%)`,
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[4%] rounded-full md:blur-2xl transition-all duration-[900ms] ease-[cubic-bezier(0.65,0,0.35,1)]"
                  style={{
                    background: `radial-gradient(ellipse 64% 74% at 52% 48%, ${currentSlide.rimGlowSecondary} 0%, transparent 70%)`,
                  }}
                />
                {/* Directional warm golden highlight behind upper-right edge of the packet */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-[6%] rounded-full md:blur-2xl transition-opacity duration-[900ms] ease-[cubic-bezier(0.65,0,0.35,1)]"
                  style={{
                    background:
                      'radial-gradient(ellipse 46% 52% at 68% 30%, rgba(247, 209, 132, 0.3) 0%, rgba(212, 168, 83, 0.14) 44%, transparent 74%)',
                  }}
                />
                {/* Deep grounding shadow contrast against the silk backdrop */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-[14%] -bottom-[6%] h-[22%] rounded-full md:blur-2xl"
                  style={{
                    background:
                      'radial-gradient(ellipse 68% 58% at 50% 50%, rgba(5, 2, 3, 0.85) 0%, rgba(8, 5, 6, 0.48) 54%, transparent 82%)',
                  }}
                />

                {/* Crossfading Packet Photographs with Zero-Gravity Suspension */}
                <div
                  ref={floatStageRef}
                  className="relative flex h-[34svh] min-h-[200px] max-h-[710px] w-full items-center justify-center will-change-transform sm:h-[52svh] lg:h-[71svh] xl:h-[73svh]"
                >
                  {HERO_SLIDES.map((slide, idx) => {
                    const shouldMount = idx === activeSlide || visitedSlides.has(idx);

                    if (!shouldMount) return null;

                    return (
                      <HeroSlidePacket
                        key={slide.id}
                        slide={slide}
                        index={idx}
                        isActive={idx === activeSlide}
                        isLightweightMobile={isLightweightMobile}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Editorial Typography & Controls — Mobile below, Desktop Left 40% */}
          <div
            ref={textBlockRef}
            className="order-2 flex flex-col items-center text-center lg:order-1 lg:items-start lg:text-left"
          >
            <div className="hero-reveal hero-slide-text mb-3 flex items-center gap-3 sm:mb-4">
              <span className="h-px w-7 bg-[#D4A853]/70" aria-hidden="true" />
              <span className="font-sans-ui text-[11px] font-semibold uppercase tracking-[0.28em] text-[#D4A853]">
                {currentSlide.eyebrow}
              </span>
            </div>

            <h1 className="hero-reveal hero-slide-text font-display text-[2rem] font-semibold leading-[0.98] tracking-[-0.015em] text-[#F4EFE6] sm:text-5xl md:text-6xl lg:text-[4.5rem] xl:text-[5.25rem]">
              {currentSlide.title}
            </h1>

            <p className="hero-reveal hero-slide-text mt-3 font-sans-ui text-sm font-medium tracking-[0.14em] uppercase text-[#F4EFE6]/82 sm:mt-4 sm:text-base">
              {currentSlide.subtitle}
            </p>

            {currentSlide.supportingText ? (
              <p className="hero-reveal hero-slide-text mt-2 font-sans-ui text-xs tracking-[0.08em] text-[#A89F91] sm:text-sm">
                {currentSlide.supportingText}
              </p>
            ) : null}

            {/* Slide Selector Pills + Prev / Next Controls */}
            <div className="hero-reveal mt-6 flex w-full max-w-full flex-col items-center gap-3.5 sm:mt-8 lg:items-start">
              <div className="flex items-center gap-2 rounded-full border border-[#D4A853]/30 bg-[#080706]/50 px-3 py-1 backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D4A853]" aria-hidden="true" />
                <span className="font-sans-ui text-[11px] font-semibold tracking-[0.16em] text-[#D4A853] tabular-nums">
                  {currentSlide.indexLabel}
                </span>
                <span className="text-[#A89F91]/50" aria-hidden="true">
                  ·
                </span>
                <span className="font-sans-ui text-xs font-medium tracking-wide text-[#F4EFE6]">
                  {currentSlide.title}
                </span>
              </div>

              <div
                className="flex max-w-full flex-wrap items-center justify-center gap-1 sm:gap-2 lg:justify-start"
                role="tablist"
                aria-label="Product slides"
              >
                {HERO_SLIDES.map((slide, idx) => {
                  const isActive = idx === activeSlide;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`${slide.indexLabel} — ${slide.title}`}
                      title={slide.title}
                      onClick={() => selectSlide(idx)}
                      className={`flex h-8 min-w-[1.85rem] items-center justify-center rounded-full border px-1.5 font-sans-ui text-[11px] font-semibold tracking-[0.12em] tabular-nums transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A853] sm:min-w-[2.25rem] sm:px-2.5 sm:tracking-[0.16em] ${
                        isActive
                          ? 'border-[#D4A853]/80 bg-[#D4A853]/18 text-[#D4A853] shadow-[0_0_20px_rgba(212,168,83,0.22)]'
                          : 'border-[#F4EFE6]/15 bg-[#080706]/45 text-[#A89F91] hover:border-[#D4A853]/45 hover:text-[#F4EFE6]'
                      }`}
                    >
                      {slide.indexLabel}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous product slide"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F4EFE6]/18 bg-[#080706]/45 text-[#F4EFE6]/85 backdrop-blur-sm transition-colors duration-200 hover:border-[#D4A853]/70 hover:text-[#D4A853] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A853]"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M15 18l-6-6 6-6" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next product slide"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F4EFE6]/18 bg-[#080706]/45 text-[#F4EFE6]/85 backdrop-blur-sm transition-colors duration-200 hover:border-[#D4A853]/70 hover:text-[#D4A853] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A853]"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M9 18l6-6-6-6" />
                    </svg>
                  </button>
                </div>

                {/* Subtle scroll depth cue */}
                <div className="hidden items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-[#A89F91]/80 sm:flex">
                  <span className="h-3.5 w-px bg-[#D4A853]/50" aria-hidden="true" />
                  <span>Scroll to zoom</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
