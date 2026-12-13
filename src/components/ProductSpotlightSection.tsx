import { useCallback, useEffect, useRef, useState } from 'react';
import { SHOWCASE_PRODUCTS } from '../data/showcaseAssets';
import { gsap } from '../lib/gsap';
import { preloadIsolatedPacket } from '../lib/useIsolatedPacketSrc';
import { useNearViewport } from '../lib/useNearViewport';

type RGB = [number, number, number];

export interface DominantPalette {
  primary: RGB;
  secondary: RGB;
}

function rgbString([r, g, b]: RGB, alpha = 1): string {
  return alpha >= 1 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function ProductSpotlightSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [displayedIndex, setDisplayedIndex] = useState(0);
  const [exitingIndex, setExitingIndex] = useState<number | null>(null);
  const [exitingVisible, setExitingVisible] = useState(false);
  const [isSectionVisible, setIsSectionVisible] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const infoRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const floatRef = useRef<HTMLDivElement | null>(null);
  const floatTweenRef = useRef<gsap.core.Tween | null>(null);
  const displayedIndexRef = useRef(0);
  const nearViewport = useNearViewport(sectionRef, '350px');

  displayedIndexRef.current = displayedIndex;

  const totalProducts = SHOWCASE_PRODUCTS.length;
  const product = SHOWCASE_PRODUCTS[activeIndex];
  const palette: DominantPalette = product.dominantPalette;
  const displayedProduct = SHOWCASE_PRODUCTS[displayedIndex];
  const exitingProduct = exitingIndex !== null ? SHOWCASE_PRODUCTS[exitingIndex] : null;

  // Track viewport visibility to pause the infinite float tween when off-screen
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

  useEffect(() => {
    const tween = floatTweenRef.current;
    if (!tween) return;
    if (isSectionVisible) {
      tween.play();
    } else {
      tween.pause();
    }
  }, [isSectionVisible]);

  // Preload active, previous, and next spotlight packets when near viewport
  useEffect(() => {
    if (!nearViewport) return;

    const prevIdx = (activeIndex - 1 + totalProducts) % totalProducts;
    const nextIdx = (activeIndex + 1) % totalProducts;

    preloadIsolatedPacket(SHOWCASE_PRODUCTS[activeIndex].webpSrc);
    preloadIsolatedPacket(SHOWCASE_PRODUCTS[prevIdx].webpSrc);
    preloadIsolatedPacket(SHOWCASE_PRODUCTS[nextIdx].webpSrc);
  }, [activeIndex, nearViewport, totalProducts]);

  // Keep the currently displayed packet visible until the target packet is decoded,
  // then crossfade cleanly in 400ms with zero blank-frame flicker
  useEffect(() => {
    if (activeIndex === displayedIndexRef.current) return;

    let cancelled = false;
    const targetProduct = SHOWCASE_PRODUCTS[activeIndex];

    preloadIsolatedPacket(targetProduct.webpSrc).then(() => {
      if (cancelled) return;
      const previous = displayedIndexRef.current;
      if (previous === activeIndex) return;
      setExitingIndex(previous);
      setDisplayedIndex(activeIndex);
      setExitingVisible(true);
    });

    return () => {
      cancelled = true;
    };
  }, [activeIndex]);

  useEffect(() => {
    if (exitingIndex === null) return;

    let raf1 = 0;
    let raf2 = 0;
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setExitingVisible(false);
      });
    });

    const unmountTimer = window.setTimeout(() => {
      setExitingIndex(null);
    }, 450);

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.clearTimeout(unmountTimer);
    };
  }, [displayedIndex, exitingIndex]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      if (infoRef.current) {
        gsap.from(infoRef.current, {
          opacity: 0,
          y: 26,
          duration: 0.8,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            once: true,
          },
        });
      }

      if (stageRef.current) {
        gsap.from(stageRef.current, {
          opacity: 0,
          y: 30,
          scale: 0.96,
          duration: 0.9,
          delay: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            once: true,
          },
        });
      }

      if (floatRef.current) {
        floatTweenRef.current = gsap.to(floatRef.current, {
          y: -10,
          duration: 3.4,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
          paused: !isSectionVisible,
        });
      }
    }, sectionRef);

    return () => {
      floatTweenRef.current = null;
      ctx.revert();
    };
  }, []);

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + totalProducts) % totalProducts);
  }, [totalProducts]);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % totalProducts);
  }, [totalProducts]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      handlePrev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      handleNext();
    }
  };

  const progressPercent = ((activeIndex + 1) / totalProducts) * 100;
  const totalLabel = String(totalProducts).padStart(2, '0');

  return (
    <section
      ref={sectionRef}
      id="spotlight"
      aria-labelledby="spotlight-heading"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="relative overflow-hidden bg-[#080706] py-20 text-[#F4EFE6] focus-visible:outline-none sm:py-24 lg:py-32"
    >
      {/* Dynamic dark cinematic radial backdrop matching the active packet's dominant colours */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-700 ease-out motion-reduce:transition-none"
        style={{
          background: `radial-gradient(ellipse 68% 64% at 68% 50%, ${rgbString(
            palette.primary,
            0.22,
          )} 0%, ${rgbString(palette.secondary, 0.12)} 38%, rgba(8, 7, 6, 0.94) 76%, #080706 100%)`,
        }}
      />

      {/* Subtle secondary atmospheric counterbalance */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-700 ease-out motion-reduce:transition-none"
        style={{
          background: `radial-gradient(circle at 20% 28%, ${rgbString(
            palette.secondary,
            0.12,
          )} 0%, transparent 54%)`,
        }}
      />

      {/* Subtle top & bottom vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#080706] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#080706] to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Typography & Controls Side */}
          <div
            ref={infoRef}
            className="order-2 flex flex-col items-start lg:order-1 lg:col-span-5"
          >
            <div className="flex w-full items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full transition-colors duration-700 ease-out motion-reduce:transition-none"
                  style={{
                    backgroundColor: rgbString(palette.primary),
                    boxShadow: `0 0 12px ${rgbString(palette.primary, 0.75)}`,
                  }}
                />
                <p className="text-[11px] font-medium tracking-[0.28em] text-[#D4A853] uppercase sm:text-xs">
                  PRODUCT SPOTLIGHT
                </p>
              </div>

              <span className="font-sans-ui text-xs font-medium tracking-[0.22em] text-[#A89F91] tabular-nums">
                {product.indexLabel} / {totalLabel}
              </span>
            </div>

            <h2
              id="spotlight-heading"
              className="font-display mt-5 text-4xl leading-[1.05] font-semibold tracking-tight text-[#F4EFE6] sm:text-5xl lg:text-6xl"
            >
              {product.name}
            </h2>

            {/* Subtle accent rule */}
            <div
              aria-hidden="true"
              className="mt-6 h-[2px] w-24 rounded-full transition-all duration-700 ease-out motion-reduce:transition-none"
              style={{
                background: `linear-gradient(90deg, ${rgbString(
                  palette.primary,
                )} 0%, ${rgbString(palette.secondary, 0.65)} 65%, transparent 100%)`,
              }}
            />

            {/* Prev / Next Controls + Progress */}
            <div className="mt-10 flex w-full max-w-md flex-col gap-6">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous product"
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-[#F4EFE6]/15 bg-[#12100E]/80 px-5 text-xs font-medium tracking-[0.18em] text-[#F4EFE6] uppercase backdrop-blur-md transition-all duration-300 hover:border-[#D4A853]/70 hover:bg-[#1B1712] hover:text-[#D4A853] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A853]/70 motion-reduce:transition-none"
                >
                  <svg
                    className="h-4 w-4"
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
                  <span>Prev</span>
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next product"
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-[#F4EFE6]/15 bg-[#12100E]/80 px-5 text-xs font-medium tracking-[0.18em] text-[#F4EFE6] uppercase backdrop-blur-md transition-all duration-300 hover:border-[#D4A853]/70 hover:bg-[#1B1712] hover:text-[#D4A853] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A853]/70 motion-reduce:transition-none"
                >
                  <span>Next</span>
                  <svg
                    className="h-4 w-4"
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

              {/* Lightweight progress bar + interactive index selector */}
              <div className="space-y-3">
                <div className="h-[2px] w-full overflow-hidden rounded-full bg-[#F4EFE6]/10">
                  <div
                    className="h-full rounded-full transition-all duration-500 ease-out motion-reduce:transition-none"
                    style={{
                      width: `${progressPercent}%`,
                      background: `linear-gradient(90deg, ${rgbString(
                        palette.secondary,
                      )}, ${rgbString(palette.primary)})`,
                    }}
                  />
                </div>

                <div
                  role="tablist"
                  aria-label="Select product spotlight"
                  className="grid grid-cols-9 gap-1.5 sm:grid-cols-18"
                >
                  {SHOWCASE_PRODUCTS.map((item, idx) => {
                    const isSelected = idx === activeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        aria-label={`Spotlight ${item.indexLabel}: ${item.name}`}
                        onClick={() => setActiveIndex(idx)}
                        className="group flex h-5 items-center justify-center focus-visible:outline-none"
                      >
                        <span
                          className={`block h-1 w-full rounded-full transition-all duration-300 motion-reduce:transition-none ${
                            isSelected
                              ? 'scale-y-150'
                              : 'bg-[#F4EFE6]/15 group-hover:bg-[#F4EFE6]/40'
                          }`}
                          style={
                            isSelected
                              ? {
                                  backgroundColor: rgbString(palette.primary),
                                  boxShadow: `0 0 10px ${rgbString(
                                    palette.primary,
                                    0.65,
                                  )}`,
                                }
                              : undefined
                          }
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Stage Side */}
          <div
            ref={stageRef}
            className="order-1 relative flex items-center justify-center py-4 lg:order-2 lg:col-span-7 lg:py-8"
          >
            {/* Soft spotlight glow behind the packet */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 m-auto h-[260px] w-[260px] rounded-full blur-2xl transition-all duration-700 ease-out motion-reduce:transition-none sm:h-[420px] sm:w-[420px] lg:h-[500px] lg:w-[500px]"
              style={{
                background: `radial-gradient(circle at 50% 50%, ${rgbString(
                  palette.primary,
                  0.34,
                )} 0%, ${rgbString(palette.secondary, 0.16)} 44%, transparent 74%)`,
              }}
            />

            {/* Subtle floor horizon glow beneath the floating packet */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 h-20 w-[72%] max-w-[440px] rounded-full blur-xl transition-all duration-700 ease-out motion-reduce:transition-none"
              style={{
                background: `radial-gradient(ellipse 65% 50% at 50% 50%, ${rgbString(
                  palette.primary,
                  0.24,
                )} 0%, rgba(0, 0, 0, 0.85) 68%, transparent 100%)`,
              }}
            />

            <div
              ref={floatRef}
              className="group relative z-10 flex h-[280px] w-full items-center justify-center sm:h-[430px] lg:h-[520px]"
            >
              <img
                src={displayedProduct.webpSrc}
                alt={displayedProduct.name}
                width={displayedProduct.width}
                height={displayedProduct.height}
                loading="eager"
                decoding="async"
                draggable={false}
                className="h-full w-auto max-w-full object-contain transition-transform duration-500 ease-out group-hover:-translate-y-2 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 motion-reduce:group-hover:scale-100"
                style={{
                  filter: `drop-shadow(0 28px 38px rgba(0, 0, 0, 0.85)) drop-shadow(0 0 34px ${rgbString(
                    displayedProduct.dominantPalette.primary,
                    0.34,
                  )})`,
                }}
              />
              {exitingProduct ? (
                <img
                  src={exitingProduct.webpSrc}
                  alt=""
                  aria-hidden="true"
                  width={exitingProduct.width}
                  height={exitingProduct.height}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  className="pointer-events-none absolute inset-0 m-auto h-full w-auto max-w-full object-contain transition-opacity duration-[400ms] ease-out motion-reduce:transition-none"
                  style={{
                    opacity: exitingVisible ? 1 : 0,
                    filter: `drop-shadow(0 28px 38px rgba(0, 0, 0, 0.85)) drop-shadow(0 0 34px ${rgbString(
                      exitingProduct.dominantPalette.primary,
                      0.34,
                    )})`,
                  }}
                />
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
