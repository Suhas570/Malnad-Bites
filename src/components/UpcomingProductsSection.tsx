import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { SHOWCASE_PRODUCTS, type ShowcaseProduct } from '../data/showcaseAssets';
import { gsap } from '../lib/gsap';
import { useIsolatedPacketSrc } from '../lib/useIsolatedPacketSrc';
import { useNearViewport } from '../lib/useNearViewport';

interface CardTheme {
  cardBg: string;
  spotlightGlow: string;
  accentHex: string;
}

interface UpcomingProductEntry {
  product: ShowcaseProduct;
  displayIndex: string;
  theme: CardTheme;
  isDuplicate?: boolean;
}

const UPCOMING_PRODUCT_IDS = [
  'product-03',
  'product-05',
  'product-07',
  'product-10',
  'product-11',
  'product-13',
  'product-14',
  'product-15',
  'product-19',
] as const;

const CARD_THEMES: Record<(typeof UPCOMING_PRODUCT_IDS)[number], CardTheme> = {
  'product-03': {
    // Saffron-amber
    cardBg:
      'linear-gradient(155deg, #2A1604 0%, #170C03 52%, #0D0A08 100%)',
    spotlightGlow:
      'radial-gradient(circle at 50% 48%, rgba(245, 166, 35, 0.28) 0%, rgba(196, 110, 18, 0.14) 45%, transparent 74%)',
    accentHex: '#F5A623',
  },
  'product-05': {
    // Roasted peanut-brown
    cardBg:
      'linear-gradient(155deg, #2B180B 0%, #190E07 52%, #0D0A08 100%)',
    spotlightGlow:
      'radial-gradient(circle at 50% 48%, rgba(204, 134, 72, 0.28) 0%, rgba(128, 72, 28, 0.16) 45%, transparent 74%)',
    accentHex: '#D99B5E',
  },
  'product-07': {
    // Emerald-gold
    cardBg:
      'linear-gradient(155deg, #092718 0%, #07170F 52%, #0B0B09 100%)',
    spotlightGlow:
      'radial-gradient(circle at 50% 48%, rgba(212, 168, 83, 0.24) 0%, rgba(26, 128, 76, 0.20) 46%, transparent 74%)',
    accentHex: '#D4A853',
  },
  'product-10': {
    // Emerald-gold
    cardBg:
      'linear-gradient(155deg, #0B2A1A 0%, #071910 52%, #0B0B09 100%)',
    spotlightGlow:
      'radial-gradient(circle at 50% 48%, rgba(52, 168, 102, 0.26) 0%, rgba(212, 168, 83, 0.16) 46%, transparent 74%)',
    accentHex: '#48B878',
  },
  'product-11': {
    // Tropical olive-gold
    cardBg:
      'linear-gradient(155deg, #212409 0%, #131506 52%, #0C0C08 100%)',
    spotlightGlow:
      'radial-gradient(circle at 50% 48%, rgba(196, 184, 58, 0.26) 0%, rgba(114, 124, 30, 0.16) 46%, transparent 74%)',
    accentHex: '#D6C44B',
  },
  'product-13': {
    // Royal indigo
    cardBg:
      'linear-gradient(155deg, #121536 0%, #0B0D22 52%, #09090D 100%)',
    spotlightGlow:
      'radial-gradient(circle at 50% 48%, rgba(98, 114, 224, 0.28) 0%, rgba(52, 62, 158, 0.16) 46%, transparent 74%)',
    accentHex: '#8C9BFF',
  },
  'product-14': {
    // Crimson-garnet
    cardBg:
      'linear-gradient(155deg, #330A13 0%, #1C060B 52%, #0D0909 100%)',
    spotlightGlow:
      'radial-gradient(circle at 50% 48%, rgba(214, 56, 82, 0.28) 0%, rgba(132, 22, 42, 0.18) 46%, transparent 74%)',
    accentHex: '#E86A7D',
  },
  'product-15': {
    // Azure-tangerine
    cardBg:
      'linear-gradient(155deg, #092136 0%, #081522 52%, #0B0A09 100%)',
    spotlightGlow:
      'radial-gradient(circle at 50% 46%, rgba(56, 168, 232, 0.26) 0%, rgba(240, 128, 48, 0.16) 48%, transparent 75%)',
    accentHex: '#5AB8F0',
  },
  'product-19': {
    // Sapphire-blue
    cardBg:
      'linear-gradient(155deg, #0A1D3B 0%, #061124 52%, #090A0D 100%)',
    spotlightGlow:
      'radial-gradient(circle at 50% 48%, rgba(68, 138, 240, 0.28) 0%, rgba(24, 72, 168, 0.18) 46%, transparent 74%)',
    accentHex: '#6BA8FF',
  },
};

const AUTO_SCROLL_SPEED_PX = 46;
const NUDGE_STEP_PX = 255;

function wrapOffset(value: number, period: number): number {
  if (period <= 0) return 0;
  return ((value % period) + period) % period;
}

interface UpcomingCardProps {
  product: ShowcaseProduct;
  displayIndex: string;
  theme: CardTheme;
  enabled: boolean;
  isDuplicate?: boolean;
}

const UpcomingProductCard = memo(function UpcomingProductCard({
  product,
  displayIndex,
  theme,
  enabled,
  isDuplicate = false,
}: UpcomingCardProps) {
  const { src: isolatedSrc, isReady } = useIsolatedPacketSrc(product.webpSrc, {
    enabled,
    mode: 'white',
  });

  return (
    <article
      data-upcoming-card
      aria-hidden={isDuplicate || undefined}
      className="group relative flex w-[56vw] max-w-[210px] shrink-0 flex-col overflow-hidden rounded-2xl border border-[#F4EFE6]/12 p-3.5 will-change-transform select-none sm:w-[200px] sm:p-4 lg:w-[215px] xl:w-[245px]"
      style={{ background: theme.cardBg }}
    >
      {/* Bespoke radial spotlight glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-85"
        style={{ background: theme.spotlightGlow }}
      />

      {/* Warm golden backlight for the center-most packet */}
      <div
        data-center-backlight
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(212, 168, 83, 0.34) 0%, rgba(212, 168, 83, 0.10) 48%, transparent 74%)',
        }}
      />

      {/* Top bar: Index + Coming Soon pill */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="font-sans-ui text-[10px] font-medium tracking-[0.22em] text-[#D4A853]/90 tabular-nums">
          {displayIndex}
        </span>

        <span className="font-sans-ui inline-flex items-center gap-1.5 rounded-full border border-[#F4EFE6]/15 bg-[#080706]/60 px-2.5 py-0.5 text-[9px] font-medium tracking-[0.16em] text-[#F4EFE6]/90 uppercase backdrop-blur-sm">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: theme.accentHex }}
          />
          Coming Soon
        </span>
      </div>

      {/* Packet Stage */}
      <div className="relative z-10 my-2.5 flex h-[155px] w-full items-center justify-center sm:h-[170px]">
        {/* Grounding surface shadow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1.5 h-5 w-32 rounded-full bg-black/75 blur-lg"
        />

        <img
          src={isolatedSrc}
          alt={isDuplicate ? '' : product.name}
          width={product.width}
          height={product.height}
          loading="lazy"
          decoding="async"
          draggable={false}
          className={`relative z-10 max-h-full max-w-full object-contain drop-shadow-[0_16px_22px_rgba(0,0,0,0.78)] transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none ${
            isReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>

      {/* Product Title */}
      <div className="relative z-10 mt-auto border-t border-[#F4EFE6]/10 pt-2.5">
        <h3 className="font-display truncate text-sm leading-snug font-medium tracking-tight text-[#F4EFE6] sm:text-base">
          {product.name}
        </h3>
      </div>
    </article>
  );
});

export function UpcomingProductsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const showcaseRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const offsetRef = useRef(0);
  const nudgeRemainingRef = useRef(0);
  const halfTrackWidthRef = useRef(0);
  const isVisibleRef = useRef(true);
  const isHoveredRef = useRef(false);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartOffsetRef = useRef(0);
  const activePointerIdRef = useRef<number | null>(null);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const nearViewport = useNearViewport(sectionRef, '350px');

  const upcomingProducts = useMemo<UpcomingProductEntry[]>(
    () =>
      UPCOMING_PRODUCT_IDS.map((id, idx) => {
        const product = SHOWCASE_PRODUCTS.find((item) => item.id === id);
        if (!product) return null;
        return {
          product,
          displayIndex: String(idx + 1).padStart(2, '0'),
          theme: CARD_THEMES[id],
        };
      }).filter((entry): entry is UpcomingProductEntry => Boolean(entry)),
    [],
  );

  const loopedProducts = useMemo(
    () => [
      ...upcomingProducts.map((entry) => ({ ...entry, isDuplicate: false })),
      ...upcomingProducts.map((entry) => ({ ...entry, isDuplicate: true })),
    ],
    [upcomingProducts],
  );

  const measureHalfTrack = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const cards = track.querySelectorAll<HTMLElement>('[data-upcoming-card]');
    const singleCount = upcomingProducts.length;
    if (cards.length >= singleCount * 2 && singleCount > 0) {
      const period = cards[singleCount].offsetLeft - cards[0].offsetLeft;
      if (period > 0) {
        halfTrackWidthRef.current = period;
        return;
      }
    }
    halfTrackWidthRef.current = track.scrollWidth / 2;
  }, [upcomingProducts.length]);

  const applyCenterProminence = useCallback((scrollOffset: number) => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const viewportWidth = viewport.clientWidth;
    if (viewportWidth <= 0) return;

    const halfViewport = viewportWidth / 2;
    const cards = track.querySelectorAll<HTMLElement>('[data-upcoming-card]');

    for (let i = 0; i < cards.length; i += 1) {
      const card = cards[i];
      const cardCenter = card.offsetLeft + card.offsetWidth / 2 - scrollOffset;
      const rawDist = (cardCenter - halfViewport) / halfViewport;
      const d = Math.max(-1, Math.min(1, rawDist));
      const focus = 1 - Math.abs(d);

      const scale = 0.88 + (1.13 - 0.88) * focus;
      const translateY = 10 * (1 - focus);
      const opacity = 0.72 + (1 - 0.72) * focus;
      const zIndex = Math.round(10 + focus * 20);

      card.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      card.style.opacity = opacity.toFixed(3);
      card.style.zIndex = String(zIndex);

      const glowEl = card.querySelector<HTMLElement>('[data-center-backlight]');
      if (glowEl) {
        const glowOpacity = Math.pow(focus, 2.5);
        glowEl.style.opacity = glowOpacity.toFixed(3);
      }
    }
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => {
      setPrefersReducedMotion(mediaQuery.matches);
    };
    updatePreference();
    mediaQuery.addEventListener('change', updatePreference);
    return () => {
      mediaQuery.removeEventListener('change', updatePreference);
    };
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.from(headerRef.current, {
          opacity: 0,
          y: 20,
          duration: 0.7,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 84%',
            once: true,
          },
        });
      }

      if (showcaseRef.current) {
        gsap.from(showcaseRef.current, {
          opacity: 0,
          y: 22,
          duration: 0.75,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: showcaseRef.current,
            start: 'top 86%',
            once: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    measureHalfTrack();

    const resizeObserver = new ResizeObserver(() => {
      measureHalfTrack();
      if (prefersReducedMotion) {
        applyCenterProminence(viewport.scrollLeft);
      } else {
        const wrapped = wrapOffset(offsetRef.current, halfTrackWidthRef.current);
        offsetRef.current = wrapped;
        track.style.transform = `translate3d(${-wrapped}px, 0, 0)`;
        applyCenterProminence(wrapped);
      }
    });
    resizeObserver.observe(viewport);
    resizeObserver.observe(track);

    if (prefersReducedMotion) {
      track.style.transform = '';
      applyCenterProminence(viewport.scrollLeft);
      const handleScroll = () => {
        applyCenterProminence(viewport.scrollLeft);
      };
      viewport.addEventListener('scroll', handleScroll, { passive: true });
      return () => {
        resizeObserver.disconnect();
        viewport.removeEventListener('scroll', handleScroll);
      };
    }

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isVisibleRef.current = entry.isIntersecting;
        }
      },
      { threshold: 0.05 },
    );
    if (sectionRef.current) {
      intersectionObserver.observe(sectionRef.current);
    }

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const period = halfTrackWidthRef.current;
      if (period > 0) {
        if (Math.abs(nudgeRemainingRef.current) > 0.25) {
          const step = nudgeRemainingRef.current * Math.min(1, dt * 10);
          offsetRef.current += step;
          nudgeRemainingRef.current -= step;
        } else {
          nudgeRemainingRef.current = 0;
        }

        if (
          isVisibleRef.current &&
          !isHoveredRef.current &&
          !isDraggingRef.current
        ) {
          offsetRef.current += AUTO_SCROLL_SPEED_PX * dt;
        }

        const wrapped = wrapOffset(offsetRef.current, period);
        offsetRef.current = wrapped;
        track.style.transform = `translate3d(${-wrapped}px, 0, 0)`;
        applyCenterProminence(wrapped);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
    };
  }, [applyCenterProminence, measureHalfTrack, prefersReducedMotion]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    const viewport = viewportRef.current;
    if (!viewport) return;

    isDraggingRef.current = true;
    activePointerIdRef.current = e.pointerId;
    dragStartXRef.current = e.clientX;
    dragStartOffsetRef.current = offsetRef.current;
    nudgeRemainingRef.current = 0;

    viewport.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    if (!isDraggingRef.current || activePointerIdRef.current !== e.pointerId) {
      return;
    }

    const dx = e.clientX - dragStartXRef.current;
    const period = halfTrackWidthRef.current;
    const nextOffset = wrapOffset(dragStartOffsetRef.current - dx, period);
    offsetRef.current = nextOffset;

    if (trackRef.current) {
      trackRef.current.style.transform = `translate3d(${-nextOffset}px, 0, 0)`;
      applyCenterProminence(nextOffset);
    }
  };

  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    isDraggingRef.current = false;
    activePointerIdRef.current = null;

    const viewport = viewportRef.current;
    if (viewport && viewport.hasPointerCapture(e.pointerId)) {
      viewport.releasePointerCapture(e.pointerId);
    }
  };

  const handleNudge = (direction: -1 | 1) => {
    if (prefersReducedMotion) {
      viewportRef.current?.scrollBy({
        left: direction * NUDGE_STEP_PX,
        behavior: 'auto',
      });
      return;
    }
    nudgeRemainingRef.current += direction * NUDGE_STEP_PX;
  };

  return (
    <section
      ref={sectionRef}
      id="upcoming-products"
      aria-labelledby="upcoming-products-heading"
      className="relative overflow-hidden border-t border-[#F4EFE6]/10 bg-[#080706] py-12 text-[#F4EFE6] sm:py-16 lg:py-18"
    >
      {/* Top ambient golden divider & glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 left-0 h-px bg-gradient-to-r from-transparent via-[#D4A853]/45 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 35% at 50% 0%, rgba(212, 168, 83, 0.10), transparent 72%)',
        }}
      />

      <div className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-12">
        {/* Compact Header */}
        <div
          ref={headerRef}
          className="mb-6 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-end sm:justify-between"
        >
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="font-sans-ui text-[11px] font-medium tracking-[0.28em] text-[#D4A853] uppercase sm:text-xs">
                UPCOMING RELEASES
              </p>
              <span className="font-sans-ui inline-flex items-center gap-1.5 rounded-full border border-[#D4A853]/30 bg-[#D4A853]/10 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.18em] text-[#D4A853] uppercase">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[#D4A853]"
                />
                Coming Soon
              </span>
            </div>
            <h2
              id="upcoming-products-heading"
              className="font-display mt-2 text-3xl leading-[1.08] font-semibold tracking-tight text-[#F4EFE6] sm:text-4xl lg:text-[42px]"
            >
              More Goodness Coming Your Way
            </h2>
          </div>

          {/* Subtle Prev / Next Nudge Controls */}
          <div className="flex items-center gap-2 self-start sm:self-end">
            <button
              type="button"
              onClick={() => handleNudge(-1)}
              aria-label="Scroll to previous upcoming products"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D4A853]/25 bg-[#0E0C0A]/90 text-[#F4EFE6]/85 transition-colors hover:border-[#D4A853]/60 hover:text-[#D4A853] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853]"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
                className="h-4 w-4"
              >
                <path
                  d="M12.5 5L7.5 10L12.5 15"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => handleNudge(1)}
              aria-label="Scroll to next upcoming products"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D4A853]/25 bg-[#0E0C0A]/90 text-[#F4EFE6]/85 transition-colors hover:border-[#D4A853]/60 hover:text-[#D4A853] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853]"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
                className="h-4 w-4"
              >
                <path
                  d="M7.5 5L12.5 10L7.5 15"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Single Compact Full-Width Showcase Container */}
        <div
          ref={showcaseRef}
          className="relative mx-auto h-[350px] max-w-[1440px] overflow-hidden rounded-3xl border border-[#D4A853]/18 bg-[#0E0C0A]/85 sm:h-[385px]"
          onMouseEnter={() => {
            isHoveredRef.current = true;
          }}
          onMouseLeave={() => {
            isHoveredRef.current = false;
          }}
        >
          {/* Subtle center-stage golden ambient glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 36% 68% at 50% 50%, rgba(212, 168, 83, 0.10), transparent 72%)',
            }}
          />

          {/* Horizontal Carousel Viewport */}
          <div
            ref={viewportRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            className={`relative flex h-full w-full touch-pan-y items-center ${
              prefersReducedMotion
                ? 'overflow-x-auto px-6 sm:px-10'
                : 'cursor-grab overflow-hidden active:cursor-grabbing'
            }`}
          >
            <div
              ref={trackRef}
              className="flex items-center gap-6 will-change-transform"
            >
              {(prefersReducedMotion ? upcomingProducts : loopedProducts).map(
                (entry, idx) => (
                  <UpcomingProductCard
                    key={`${entry.product.id}-${entry.isDuplicate ? 'dup' : 'orig'}-${idx}`}
                    product={entry.product}
                    displayIndex={entry.displayIndex}
                    theme={entry.theme}
                    enabled={nearViewport}
                    isDuplicate={Boolean(entry.isDuplicate)}
                  />
                ),
              )}
            </div>
          </div>

          {/* Soft left / right edge fade masks */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-40 w-12 bg-gradient-to-r from-[#0E0C0A] via-[#0E0C0A]/75 to-transparent sm:w-20 lg:w-28"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-40 w-12 bg-gradient-to-l from-[#0E0C0A] via-[#0E0C0A]/75 to-transparent sm:w-20 lg:w-28"
          />
        </div>
      </div>
    </section>
  );
}
