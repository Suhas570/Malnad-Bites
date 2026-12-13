import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { SHOWCASE_PRODUCTS, ShowcaseProduct } from '../data/showcaseAssets';
import { gsap } from '../lib/gsap';
import { preloadIsolatedPacket, useIsolatedPacketSrc } from '../lib/useIsolatedPacketSrc';
import { useNearViewport } from '../lib/useNearViewport';

const INITIAL_INDEX = Math.min(2, Math.max(0, SHOWCASE_PRODUCTS.length - 1));

const NEUTRAL_STUDIO_IDS = new Set([
  'product-01',
  'product-02',
  'product-12',
  'product-18',
]);

interface ProductTheme {
  envBg: string;
  envSpotlight: string;
  accentHex: string;
}

const DEFAULT_PRODUCT_THEME: ProductTheme = {
  envBg: 'radial-gradient(circle at 50% 50%, #2C1D0B 0%, #140D06 48%, #080706 100%)',
  envSpotlight:
    'radial-gradient(ellipse 58% 54% at 50% 52%, rgba(212, 168, 83, 0.2) 0%, rgba(168, 122, 42, 0.08) 44%, transparent 76%)',
  accentHex: '#D4A853',
};

const PRODUCT_THEME_MAP: Record<string, ProductTheme> = {
  'product-01': {
    // Chaat Masala Katori — Forest Emerald
    envBg: 'radial-gradient(circle at 50% 50%, #0B3321 0%, #062115 48%, #03140D 100%)',
    envSpotlight:
      'radial-gradient(ellipse 58% 54% at 50% 52%, rgba(242, 197, 114, 0.2) 0%, rgba(18, 89, 56, 0.28) 44%, transparent 76%)',
    accentHex: '#2E8B57',
  },
  'product-02': {
    // Animals — Forest Green & Golden Spice
    envBg: 'radial-gradient(circle at 50% 50%, #296E18 0%, #164A12 48%, #071F08 100%)',
    envSpotlight:
      'radial-gradient(ellipse 58% 54% at 50% 52%, rgba(242, 197, 114, 0.22) 0%, rgba(41, 110, 24, 0.26) 44%, transparent 76%)',
    accentHex: '#D4A853',
  },
  'product-03': {
    // Masala Fingers — Warm Masala Red-Orange
    envBg: 'radial-gradient(circle at 50% 50%, #6E2311 0%, #3E1208 48%, #1A0603 100%)',
    envSpotlight:
      'radial-gradient(ellipse 58% 54% at 50% 52%, rgba(242, 178, 92, 0.22) 0%, rgba(185, 62, 28, 0.26) 44%, transparent 76%)',
    accentHex: '#E06D3B',
  },
  'product-04': {
    // Moong Dal — Royal Blue & Golden-Yellow
    envBg: 'radial-gradient(circle at 50% 50%, #144894 0%, #0A2D66 48%, #04132E 100%)',
    envSpotlight:
      'radial-gradient(ellipse 58% 54% at 50% 52%, rgba(242, 197, 114, 0.22) 0%, rgba(20, 72, 148, 0.28) 44%, transparent 76%)',
    accentHex: '#E8B948',
  },
  'product-05': {
    // Masala Peanut — Deep Roasted Crimson
    envBg: 'radial-gradient(circle at 50% 50%, #6B1616 0%, #3D0B0B 48%, #190404 100%)',
    envSpotlight:
      'radial-gradient(ellipse 58% 54% at 50% 52%, rgba(242, 197, 114, 0.2) 0%, rgba(168, 36, 36, 0.26) 44%, transparent 76%)',
    accentHex: '#D9534F',
  },
  'product-06': {
    // Masala Noodles — Deep Leaf Green & Golden-Yellow
    envBg: 'radial-gradient(circle at 50% 50%, #216B2C 0%, #0E451D 48%, #051D0C 100%)',
    envSpotlight:
      'radial-gradient(ellipse 58% 54% at 50% 52%, rgba(242, 197, 114, 0.22) 0%, rgba(33, 107, 44, 0.26) 44%, transparent 76%)',
    accentHex: '#E8B948',
  },
  'product-07': {
    // Masala Boondi — Warm Saffron & Amber
    envBg: 'radial-gradient(circle at 50% 50%, #7A3E0A 0%, #4A2305 48%, #1C0D02 100%)',
    envSpotlight:
      'radial-gradient(ellipse 58% 54% at 50% 52%, rgba(247, 209, 132, 0.24) 0%, rgba(196, 112, 26, 0.26) 44%, transparent 76%)',
    accentHex: '#E59A38',
  },
  'product-08': {
    // Karum Kurum — Burgundy / Masala Crimson
    envBg: 'radial-gradient(circle at 50% 50%, #4A0918 0%, #28040C 48%, #140206 100%)',
    envSpotlight:
      'radial-gradient(ellipse 58% 54% at 50% 52%, rgba(242, 197, 114, 0.22) 0%, rgba(143, 29, 44, 0.26) 44%, transparent 76%)',
    accentHex: '#D4A853',
  },
  'product-10': {
    // Soya Sticks Chatpata Masale — Tangy Spice Orange-Red
    envBg: 'radial-gradient(circle at 50% 50%, #7C2B0C 0%, #4B1706 48%, #1E0802 100%)',
    envSpotlight:
      'radial-gradient(ellipse 58% 54% at 50% 52%, rgba(247, 197, 114, 0.22) 0%, rgba(204, 82, 24, 0.26) 44%, transparent 76%)',
    accentHex: '#E87338',
  },
  'product-11': {
    // Banana Chips Classic Salt — Tropical Gold & Olive
    envBg: 'radial-gradient(circle at 50% 50%, #5B4A0D 0%, #342A06 48%, #141002 100%)',
    envSpotlight:
      'radial-gradient(ellipse 58% 54% at 50% 52%, rgba(248, 218, 116, 0.24) 0%, rgba(168, 140, 28, 0.24) 44%, transparent 76%)',
    accentHex: '#E8C547',
  },
  'product-12': {
    // Pipe Kashmir Masala — Royal Navy Blue & Leaf Green
    envBg: 'radial-gradient(circle at 50% 50%, #0D4A22 0%, #072452 48%, #031029 100%)',
    envSpotlight:
      'radial-gradient(ellipse 58% 54% at 50% 52%, rgba(242, 197, 114, 0.22) 0%, rgba(31, 111, 235, 0.22) 40%, rgba(43, 168, 74, 0.2) 66%, transparent 78%)',
    accentHex: '#1F6FEB',
  },
  'product-13': {
    // Special Bhel — Tamarind Amber & Warm Spice
    envBg: 'radial-gradient(circle at 50% 50%, #633410 0%, #3A1D08 48%, #170B03 100%)',
    envSpotlight:
      'radial-gradient(ellipse 58% 54% at 50% 52%, rgba(242, 197, 114, 0.22) 0%, rgba(166, 94, 34, 0.25) 44%, transparent 76%)',
    accentHex: '#D4944A',
  },
  'product-14': {
    // Special Mixture — Deep Maroon & Roasted Gold
    envBg: 'radial-gradient(circle at 50% 50%, #5C1222 0%, #340913 48%, #160308 100%)',
    envSpotlight:
      'radial-gradient(ellipse 58% 54% at 50% 52%, rgba(242, 197, 114, 0.22) 0%, rgba(148, 34, 62, 0.25) 44%, transparent 76%)',
    accentHex: '#D4A853',
  },
  'product-15': {
    // Salted Pipe — Crisp Sea-Salt Teal & Deep Ocean Blue
    envBg: 'radial-gradient(circle at 50% 50%, #0E4A66 0%, #072B3D 48%, #03131C 100%)',
    envSpotlight:
      'radial-gradient(ellipse 58% 54% at 50% 52%, rgba(168, 224, 245, 0.2) 0%, rgba(24, 122, 168, 0.25) 44%, transparent 76%)',
    accentHex: '#3AA6D4',
  },
  'product-16': {
    // Classic Masala Kareche — Crimson-Red
    envBg: 'radial-gradient(circle at 50% 50%, #821118 0%, #4D080D 48%, #140305 100%)',
    envSpotlight:
      'radial-gradient(ellipse 58% 54% at 50% 52%, rgba(242, 197, 114, 0.22) 0%, rgba(130, 17, 24, 0.28) 44%, transparent 76%)',
    accentHex: '#D43B3B',
  },
  'product-17': {
    // Party Mix Masti Masala — Royal Blue & Crimson
    envBg: 'radial-gradient(circle at 50% 50%, #8C101B 0%, #590810 48%, #1F0306 100%)',
    envSpotlight:
      'radial-gradient(ellipse 58% 54% at 50% 52%, rgba(242, 197, 114, 0.22) 0%, rgba(140, 16, 27, 0.26) 40%, rgba(26, 79, 163, 0.18) 66%, transparent 78%)',
    accentHex: '#1F6FEB',
  },
  'product-18': {
    // Pani Puri Mumbai Mint Masala — Fresh Mint Green
    envBg: 'radial-gradient(circle at 50% 50%, #1A6E28 0%, #0D4A1A 48%, #05240D 100%)',
    envSpotlight:
      'radial-gradient(ellipse 58% 54% at 50% 52%, rgba(242, 197, 114, 0.22) 0%, rgba(43, 168, 74, 0.24) 44%, transparent 76%)',
    accentHex: '#2BA84A',
  },
  'product-19': {
    // Triangle Desi Masala — Terracotta Spice Red
    envBg: 'radial-gradient(circle at 50% 50%, #732014 0%, #44110A 48%, #1C0603 100%)',
    envSpotlight:
      'radial-gradient(ellipse 58% 54% at 50% 52%, rgba(242, 197, 114, 0.22) 0%, rgba(182, 54, 34, 0.26) 44%, transparent 76%)',
    accentHex: '#D95A3A',
  },
};

interface DustMote {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

function GoldenDustLayer({ isActive }: { isActive: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isActiveRef = useRef(isActive);
  isActiveRef.current = isActive;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId: number | null = null;
    let motes: DustMote[] = [];

    const initMotes = () => {
      const count = width < 640 ? 22 : 36;
      motes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.7 + Math.random() * 1.6,
        vx: (Math.random() - 0.5) * 0.16,
        vy: -0.08 - Math.random() * 0.18,
        alpha: 0.14 + Math.random() * 0.34,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initMotes();
    };

    const drawFrame = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      for (const mote of motes) {
        if (!prefersReducedMotion) {
          mote.x += mote.vx;
          mote.y += mote.vy;

          if (mote.y < -8) {
            mote.y = height + 8;
            mote.x = Math.random() * width;
          }
          if (mote.x < -8) mote.x = width + 8;
          if (mote.x > width + 8) mote.x = -8;
        }

        const twinkle = prefersReducedMotion
          ? 1
          : 0.68 + 0.32 * Math.sin(time * 0.0012 + mote.phase);
        const opacity = mote.alpha * twinkle;

        ctx.beginPath();
        ctx.arc(mote.x, mote.y, mote.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(212, 168, 83, ${opacity.toFixed(3)})`;
        ctx.fill();
      }
    };

    resize();
    drawFrame(0);

    const startLoop = () => {
      if (prefersReducedMotion || rafId !== null || !isActiveRef.current || document.hidden) {
        return;
      }
      const tick = (time: number) => {
        if (!isActiveRef.current || document.hidden) {
          rafId = null;
          return;
        }
        drawFrame(time);
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    };

    const handleVisibility = () => {
      if (document.hidden && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else {
        startLoop();
      }
    };

    startLoop();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [isActive]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-80"
    />
  );
}

interface IsolatedPacketItemProps {
  product: ShowcaseProduct;
  index: number;
  isActive: boolean;
  shouldLoad: boolean;
  onSelect: (index: number) => void;
  registerRef: (index: number, el: HTMLButtonElement | null) => void;
}

const IsolatedPacketItem = memo(function IsolatedPacketItem({
  product,
  index,
  isActive,
  shouldLoad,
  onSelect,
  registerRef,
}: IsolatedPacketItemProps) {
  const mode = NEUTRAL_STUDIO_IDS.has(product.id) ? 'neutral-studio' : 'white';
  const { src, isReady } = useIsolatedPacketSrc(product.webpSrc, {
    enabled: shouldLoad,
    mode,
  });

  return (
    <button
      type="button"
      ref={(el) => registerRef(index, el)}
      onClick={() => onSelect(index)}
      aria-label={product.name}
      aria-current={isActive ? 'true' : undefined}
      style={{ transformStyle: 'preserve-3d', willChange: 'transform, opacity' }}
      className="group relative flex h-[270px] w-[190px] shrink-0 snap-center cursor-pointer items-center justify-center bg-transparent p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A853]/70 focus-visible:ring-offset-4 focus-visible:ring-offset-[#080706] sm:h-[320px] sm:w-[225px] md:h-[350px] md:w-[248px] lg:h-[380px] lg:w-[270px]"
    >
      {shouldLoad ? (
        <img
          src={src}
          alt={product.name}
          width={product.width}
          height={product.height}
          loading="eager"
          decoding="async"
          draggable={false}
          className={`h-full w-full object-contain transition-[opacity,transform] duration-500 ease-out group-hover:-translate-y-2.5 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 motion-reduce:group-hover:scale-100 ${
            isReady ? 'opacity-100' : 'opacity-0'
          } ${
            isActive
              ? 'drop-shadow-[0_20px_32px_rgba(0,0,0,0.85)] drop-shadow-[0_0_26px_rgba(212,168,83,0.42)] group-hover:drop-shadow-[0_24px_36px_rgba(0,0,0,0.9)] group-hover:drop-shadow-[0_0_36px_rgba(242,197,114,0.62)]'
              : 'drop-shadow-[0_14px_22px_rgba(0,0,0,0.75)] drop-shadow-[0_0_10px_rgba(212,168,83,0.12)] group-hover:drop-shadow-[0_20px_30px_rgba(0,0,0,0.85)] group-hover:drop-shadow-[0_0_28px_rgba(212,168,83,0.46)]'
          }`}
        />
      ) : (
        <div aria-hidden="true" className="h-full w-full" />
      )}
    </button>
  );
});

export function ProductShowcaseSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const rafIdRef = useRef<number | null>(null);

  const dragStateRef = useRef({
    isDragging: false,
    hasDragged: false,
    startX: 0,
    startScrollLeft: 0,
  });

  const [activeIndex, setActiveIndex] = useState(INITIAL_INDEX);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(
    () => new Set([INITIAL_INDEX]),
  );
  const [isDragging, setIsDragging] = useState(false);
  const [isSectionVisible, setIsSectionVisible] = useState(false);
  const nearViewport = useNearViewport(sectionRef, '350px');

  const [currentBgIndex, setCurrentBgIndex] = useState(INITIAL_INDEX);
  const [prevBgIndex, setPrevBgIndex] = useState<number | null>(null);
  const [exitingBgVisible, setExitingBgVisible] = useState(false);

  if (activeIndex !== currentBgIndex) {
    setPrevBgIndex(currentBgIndex);
    setCurrentBgIndex(activeIndex);
    setExitingBgVisible(true);
  }

  useEffect(() => {
    if (prevBgIndex === null) return;

    let raf1 = 0;
    let raf2 = 0;
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setExitingBgVisible(false);
      });
    });

    const unmountTimer = window.setTimeout(() => {
      setPrevBgIndex(null);
    }, 550);

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.clearTimeout(unmountTimer);
    };
  }, [currentBgIndex, prevBgIndex]);

  useEffect(() => {
    if (!nearViewport) return;

    setVisitedIndices((prev) => {
      let changed = false;
      const next = new Set(prev);
      for (let offset = -3; offset <= 3; offset++) {
        const idx = activeIndex + offset;
        if (idx >= 0 && idx < SHOWCASE_PRODUCTS.length && !next.has(idx)) {
          next.add(idx);
          changed = true;
        }
      }
      return changed ? next : prev;
    });

    const preloadOffsets = [-1, 1, -2, 2];
    for (const offset of preloadOffsets) {
      const idx = activeIndex + offset;
      if (idx >= 0 && idx < SHOWCASE_PRODUCTS.length) {
        const target = SHOWCASE_PRODUCTS[idx];
        preloadIsolatedPacket(
          target.webpSrc,
          NEUTRAL_STUDIO_IDS.has(target.id) ? 'neutral-studio' : 'white',
        );
      }
    }
  }, [activeIndex, nearViewport]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsSectionVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsSectionVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.01 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const updateArcTransforms = useCallback(() => {
    const track = trackRef.current;
    if (!track) return INITIAL_INDEX;

    // Pure READ pass: collect layout measurements without interleaving style writes
    const trackScrollLeft = track.scrollLeft;
    const trackHalfWidth = track.clientWidth / 2;

    let closestIndex = 0;
    let minDistance = Number.POSITIVE_INFINITY;

    const pendingWrites: {
      el: HTMLButtonElement;
      transform: string;
      opacity: string;
      zIndex: string;
    }[] = [];

    for (let index = 0; index < itemRefs.current.length; index++) {
      const el = itemRefs.current[index];
      if (!el) continue;

      const itemWidth = el.offsetWidth;
      const itemCenter = el.offsetLeft + itemWidth / 2 - trackScrollLeft;
      const rawDelta = itemCenter - trackHalfWidth;
      const absDelta = Math.abs(rawDelta);

      if (absDelta < minDistance) {
        minDistance = absDelta;
        closestIndex = index;
      }

      const unit = Math.max(itemWidth * 1.12, 200);
      const d = rawDelta / unit;
      const clampedD = Math.max(-2.6, Math.min(2.6, d));
      const absD = Math.abs(clampedD);

      const scale = Math.max(0.68, 1.12 - absD * 0.2);
      const translateZ = 60 - absD * 95;
      const rotateY = clampedD * -24;
      const translateY = clampedD * clampedD * 42;
      const opacity = Math.max(0.32, 1 - absD * 0.28);
      const zIndex = Math.max(1, Math.round(30 - absD * 10));

      pendingWrites.push({
        el,
        transform: `perspective(1400px) translate3d(0px, ${translateY.toFixed(
          2,
        )}px, ${translateZ.toFixed(2)}px) rotateY(${rotateY.toFixed(
          2,
        )}deg) scale(${scale.toFixed(4)})`,
        opacity: opacity.toFixed(3),
        zIndex: String(zIndex),
      });
    }

    // Pure WRITE pass: apply all transforms/opacities/zIndex in a single batch
    for (let i = 0; i < pendingWrites.length; i++) {
      const write = pendingWrites[i];
      write.el.style.transform = write.transform;
      write.el.style.opacity = write.opacity;
      write.el.style.zIndex = write.zIndex;
    }

    return closestIndex;
  }, []);

  const scrollToIndex = useCallback(
    (index: number, behavior?: ScrollBehavior) => {
      const track = trackRef.current;
      const item = itemRefs.current[index];
      if (!track || !item) return;

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;
      const resolvedBehavior: ScrollBehavior =
        behavior ?? (prefersReducedMotion ? 'auto' : 'smooth');

      const targetLeft = item.offsetLeft + item.offsetWidth / 2 - track.clientWidth / 2;

      track.scrollTo({
        left: targetLeft,
        behavior: resolvedBehavior,
      });

      setActiveIndex(index);
      if (resolvedBehavior === 'auto') {
        window.requestAnimationFrame(() => {
          updateArcTransforms();
        });
      }
    },
    [updateArcTransforms],
  );

  const handleScroll = useCallback(() => {
    if (rafIdRef.current !== null) return;
    rafIdRef.current = window.requestAnimationFrame(() => {
      rafIdRef.current = null;
      const nextIndex = updateArcTransforms();
      setActiveIndex((prev) => (prev !== nextIndex ? nextIndex : prev));
    });
  }, [updateArcTransforms]);

  useEffect(() => {
    if (!nearViewport) return;

    scrollToIndex(INITIAL_INDEX, 'auto');
    updateArcTransforms();

    const handleResize = () => {
      updateArcTransforms();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, [nearViewport, scrollToIndex, updateArcTransforms]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.from(headerRef.current, {
          opacity: 0,
          y: 22,
          duration: 0.75,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 82%',
            once: true,
          },
        });
      }

      if (stageRef.current) {
        gsap.from(stageRef.current, {
          opacity: 0,
          y: 28,
          duration: 0.85,
          delay: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            once: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    const track = trackRef.current;
    if (!track) return;

    dragStateRef.current = {
      isDragging: true,
      hasDragged: false,
      startX: event.clientX,
      startScrollLeft: track.scrollLeft,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    const drag = dragStateRef.current;
    if (!track || !drag.isDragging) return;

    const deltaX = event.clientX - drag.startX;
    if (Math.abs(deltaX) > 6) {
      drag.hasDragged = true;
    }
    track.scrollLeft = drag.startScrollLeft - deltaX;
  };

  const stopDragging = () => {
    const drag = dragStateRef.current;
    if (!drag.isDragging) return;

    const didDrag = drag.hasDragged;
    drag.isDragging = false;
    setIsDragging(false);

    if (didDrag) {
      const closestIndex = updateArcTransforms();
      scrollToIndex(closestIndex);
      window.setTimeout(() => {
        dragStateRef.current.hasDragged = false;
      }, 0);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      scrollToIndex(Math.max(0, activeIndex - 1));
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      scrollToIndex(Math.min(SHOWCASE_PRODUCTS.length - 1, activeIndex + 1));
    }
  };

  const handleSelectPacket = useCallback(
    (index: number) => {
      if (dragStateRef.current.hasDragged) return;
      if (index !== activeIndex) {
        scrollToIndex(index);
      }
    },
    [activeIndex, scrollToIndex],
  );

  const registerItemRef = useCallback(
    (index: number, el: HTMLButtonElement | null) => {
      itemRefs.current[index] = el;
    },
    [],
  );

  const canScrollPrev = activeIndex > 0;
  const canScrollNext = activeIndex < SHOWCASE_PRODUCTS.length - 1;
  const activeProduct = SHOWCASE_PRODUCTS[currentBgIndex] ?? SHOWCASE_PRODUCTS[0];
  const activeTheme = PRODUCT_THEME_MAP[activeProduct.id] ?? DEFAULT_PRODUCT_THEME;
  const prevProduct = prevBgIndex !== null ? SHOWCASE_PRODUCTS[prevBgIndex] : null;
  const prevTheme = prevProduct
    ? (PRODUCT_THEME_MAP[prevProduct.id] ?? DEFAULT_PRODUCT_THEME)
    : null;

  return (
    <section
      ref={sectionRef}
      id="products"
      aria-labelledby="products-heading"
      className="relative overflow-hidden bg-[#080706] py-20 text-[#F4EFE6] sm:py-24 lg:py-28"
    >
      {/* Per-product crossfading radial background & spotlight layers (2-slot crossfade) */}
      <div
        key={`${activeProduct.id}-env`}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ opacity: 1 }}
      >
        <div className="absolute inset-0" style={{ background: activeTheme.envBg }} />
        <div className="absolute inset-0" style={{ background: activeTheme.envSpotlight }} />
      </div>
      {prevProduct && prevTheme ? (
        <div
          key={`${prevProduct.id}-env-exit`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-500 ease-out"
          style={{ opacity: exitingBgVisible ? 1 : 0 }}
        >
          <div className="absolute inset-0" style={{ background: prevTheme.envBg }} />
          <div className="absolute inset-0" style={{ background: prevTheme.envSpotlight }} />
        </div>
      ) : null}

      {/* Subtle golden floor horizon glow beneath the packets */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-6 h-44 sm:bottom-8 sm:h-52"
        style={{
          background:
            'radial-gradient(ellipse 68% 46% at 50% 62%, rgba(212, 168, 83, 0.14) 0%, rgba(212, 168, 83, 0.04) 48%, transparent 78%)',
        }}
      />

      {/* Subtle floating golden dust particles */}
      {nearViewport ? <GoldenDustLayer isActive={isSectionVisible} /> : null}

      {/* Minimal Editorial Header */}
      <div
        ref={headerRef}
        className="relative z-10 mx-auto max-w-[1440px] px-5 text-center sm:px-8 lg:px-12"
      >
        <p className="text-[11px] font-medium tracking-[0.28em] text-[#D4A853] uppercase sm:text-xs">
          MALNAD COLLECTION
        </p>
        <h2
          id="products-heading"
          className="font-display mt-3 text-3xl font-semibold tracking-tight text-[#F4EFE6] sm:text-4xl lg:text-5xl"
        >
          Product Showcase
        </h2>
      </div>

      {/* Curved 3D Horizontal Arc Lineup */}
      <div ref={stageRef} className="relative z-10 mt-8 sm:mt-10 lg:mt-12">
        <button
          type="button"
          onClick={() => scrollToIndex(Math.max(0, activeIndex - 1))}
          disabled={!canScrollPrev}
          aria-label="Previous product"
          className="absolute top-[44%] left-2 z-40 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#D4A853]/30 bg-[#12100E]/80 text-[#F4EFE6] shadow-[0_8px_24px_rgba(0,0,0,0.65)] backdrop-blur-md transition-all duration-300 hover:border-[#D4A853]/80 hover:bg-[#1B1712] hover:text-[#D4A853] hover:shadow-[0_0_24px_rgba(212,168,83,0.28)] disabled:pointer-events-none disabled:opacity-0 motion-reduce:transition-none sm:left-6 sm:h-11 sm:w-11 lg:left-10"
        >
          <svg
            className="h-5 w-5"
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
          onClick={() =>
            scrollToIndex(Math.min(SHOWCASE_PRODUCTS.length - 1, activeIndex + 1))
          }
          disabled={!canScrollNext}
          aria-label="Next product"
          className="absolute top-[44%] right-2 z-40 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#D4A853]/30 bg-[#12100E]/80 text-[#F4EFE6] shadow-[0_8px_24px_rgba(0,0,0,0.65)] backdrop-blur-md transition-all duration-300 hover:border-[#D4A853]/80 hover:bg-[#1B1712] hover:text-[#D4A853] hover:shadow-[0_0_24px_rgba(212,168,83,0.28)] disabled:pointer-events-none disabled:opacity-0 motion-reduce:transition-none sm:right-6 sm:h-11 sm:w-11 lg:right-10"
        >
          <svg
            className="h-5 w-5"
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

        <div
          ref={trackRef}
          role="region"
          aria-label="Product showcase carousel"
          tabIndex={0}
          onScroll={handleScroll}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={stopDragging}
          onPointerCancel={stopDragging}
          onPointerLeave={stopDragging}
          onKeyDown={handleKeyDown}
          style={{ perspective: '1400px' }}
          className={`no-scrollbar relative flex items-center gap-4 overflow-x-auto px-[calc(50%-95px)] pt-10 pb-36 select-none focus-visible:outline-none sm:gap-7 sm:px-[calc(50%-112.5px)] sm:pt-12 sm:pb-44 md:px-[calc(50%-124px)] lg:gap-10 lg:px-[calc(50%-135px)] lg:pt-14 lg:pb-48 ${
            isDragging ? 'cursor-grabbing snap-none' : 'cursor-grab snap-x snap-mandatory'
          }`}
        >
          {SHOWCASE_PRODUCTS.map((product, index) => (
            <IsolatedPacketItem
              key={product.id}
              product={product}
              index={index}
              isActive={index === activeIndex}
              shouldLoad={
                nearViewport &&
                (Math.abs(index - activeIndex) <= 3 || visitedIndices.has(index))
              }
              onSelect={handleSelectPacket}
              registerRef={registerItemRef}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
