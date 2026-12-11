import { useCallback, useEffect, useRef, useState } from 'react';
import { SHOWCASE_PRODUCTS } from '../data/showcaseAssets';
import { gsap } from '../lib/gsap';
import { useIsolatedPacketSrc } from '../lib/useIsolatedPacketSrc';
import { useNearViewport } from '../lib/useNearViewport';

const NEUTRAL_STUDIO_IDS = new Set([
  'product-01',
  'product-02',
  'product-12',
  'product-18',
]);

type RGB = [number, number, number];

export interface DominantPalette {
  primary: RGB;
  secondary: RGB;
}

const FALLBACK_PALETTE: DominantPalette = {
  primary: [212, 168, 83], // #D4A853 warm gold
  secondary: [168, 122, 42],
};

const paletteCache = new Map<string, DominantPalette>();
const paletteInFlight = new Map<string, Promise<DominantPalette>>();

interface ColorBucket {
  rSum: number;
  gSum: number;
  bSum: number;
  count: number;
  weight: number;
}

function colorDistance(a: RGB, b: RGB): number {
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

function rgbString([r, g, b]: RGB, alpha = 1): string {
  return alpha >= 1 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Downsamples an isolated packet image to 32x32 on an offscreen canvas,
 * ignores transparent and extreme near-white/near-black pixels, and returns
 * the packet's primary and secondary dominant RGB colours.
 */
export function extractDominantPalette(src: string): Promise<DominantPalette> {
  const cached = paletteCache.get(src);
  if (cached) return Promise.resolve(cached);

  const existing = paletteInFlight.get(src);
  if (existing) return existing;

  const promise = new Promise<DominantPalette>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      try {
        const size = 32;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(FALLBACK_PALETTE);
          return;
        }

        ctx.clearRect(0, 0, size, size);
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        const buckets = new Map<number, ColorBucket>();

        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3];
          if (a < 128) continue;

          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];

          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;

          // Ignore extreme near-white and near-black pixels
          if ((r > 234 && g > 234 && b > 234) || luma > 240) continue;
          if ((r < 22 && g < 22 && b < 22) || luma < 18) continue;

          const saturation = maxC === 0 ? 0 : (maxC - minC) / maxC;
          const weight = 1 + saturation * 1.75;

          // 4-bit per channel quantization (4096 possible buckets)
          const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
          const bucket = buckets.get(key);
          if (bucket) {
            bucket.rSum += r * weight;
            bucket.gSum += g * weight;
            bucket.bSum += b * weight;
            bucket.count += 1;
            bucket.weight += weight;
          } else {
            buckets.set(key, {
              rSum: r * weight,
              gSum: g * weight,
              bSum: b * weight,
              count: 1,
              weight,
            });
          }
        }

        if (buckets.size === 0) {
          resolve(FALLBACK_PALETTE);
          return;
        }

        const sorted = Array.from(buckets.values()).sort(
          (a, b) => b.weight - a.weight,
        );

        const toRGB = (bucket: ColorBucket): RGB => [
          Math.round(bucket.rSum / bucket.weight),
          Math.round(bucket.gSum / bucket.weight),
          Math.round(bucket.bSum / bucket.weight),
        ];

        const primary = toRGB(sorted[0]);
        let secondary: RGB | null = null;

        for (let i = 1; i < sorted.length; i++) {
          const candidate = toRGB(sorted[i]);
          if (colorDistance(primary, candidate) >= 54) {
            secondary = candidate;
            break;
          }
        }

        if (!secondary) {
          secondary =
            sorted.length > 1
              ? toRGB(sorted[1])
              : [
                  Math.max(24, Math.round(primary[0] * 0.72)),
                  Math.max(20, Math.round(primary[1] * 0.72)),
                  Math.max(18, Math.round(primary[2] * 0.72)),
                ];
        }

        const result: DominantPalette = { primary, secondary };
        paletteCache.set(src, result);
        resolve(result);
      } catch {
        resolve(FALLBACK_PALETTE);
      }
    };

    img.onerror = () => {
      resolve(FALLBACK_PALETTE);
    };

    img.src = src;
  }).finally(() => {
    paletteInFlight.delete(src);
  });

  paletteInFlight.set(src, promise);
  return promise;
}

export function ProductSpotlightSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [palette, setPalette] = useState<DominantPalette>(FALLBACK_PALETTE);

  const sectionRef = useRef<HTMLElement | null>(null);
  const infoRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const floatRef = useRef<HTMLDivElement | null>(null);
  const nearViewport = useNearViewport(sectionRef, '350px');

  const totalProducts = SHOWCASE_PRODUCTS.length;
  const product = SHOWCASE_PRODUCTS[activeIndex];
  const isolationMode = NEUTRAL_STUDIO_IDS.has(product.id)
    ? 'neutral-studio'
    : 'white';

  const { src: isolatedSrc, isReady } = useIsolatedPacketSrc(product.webpSrc, {
    enabled: nearViewport,
    mode: isolationMode,
  });

  useEffect(() => {
    if (!nearViewport) return;
    let cancelled = false;
    const cached = paletteCache.get(isolatedSrc);

    if (cached) {
      setPalette(cached);
      return;
    }

    if (!isReady) {
      setPalette(FALLBACK_PALETTE);
    }

    extractDominantPalette(isolatedSrc).then((nextPalette) => {
      if (!cancelled) {
        setPalette(nextPalette);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [isolatedSrc, isReady, nearViewport]);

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
        gsap.to(floatRef.current, {
          y: -10,
          duration: 3.4,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        });
      }
    }, sectionRef);

    return () => ctx.revert();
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
              className="group relative z-10 flex items-center justify-center"
            >
              <img
                key={product.id}
                src={isolatedSrc}
                alt={product.name}
                width={product.width}
                height={product.height}
                decoding="async"
                draggable={false}
                className={`h-[280px] w-auto max-w-full object-contain transition-[opacity,transform] duration-500 ease-out group-hover:-translate-y-2 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 motion-reduce:group-hover:scale-100 sm:h-[430px] lg:h-[520px] ${
                  isReady ? 'opacity-100' : 'opacity-0'
                }`}
                style={{
                  filter: `drop-shadow(0 28px 38px rgba(0, 0, 0, 0.85)) drop-shadow(0 0 34px ${rgbString(
                    palette.primary,
                    0.34,
                  )})`,
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
