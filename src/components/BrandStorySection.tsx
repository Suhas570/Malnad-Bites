import { memo, useEffect, useRef } from 'react';
import { BRAND_LOGO } from '../data/assets';
import { SHOWCASE_PRODUCTS, type ShowcaseProduct } from '../data/showcaseAssets';
import { gsap } from '../lib/gsap';
import { useIsolatedPacketSrc } from '../lib/useIsolatedPacketSrc';
import { useNearViewport } from '../lib/useNearViewport';

const NEUTRAL_STUDIO_IDS = new Set([
  'product-01',
  'product-02',
  'product-12',
  'product-18',
]);

const FEATURED_STORY_IDS = ['product-01', 'product-08', 'product-14'] as const;

const STORY_PILLARS: ReadonlyArray<{
  index: string;
  title: string;
  description: string;
}> = [
  {
    index: '01',
    title: 'Bold Indian Flavours',
    description:
      'Distinctive taste profiles spanning classic salted crunch, chatpata spice blends, and savoury favourites.',
  },
  {
    index: '02',
    title: '18 Original Varieties',
    description:
      'A complete range across classic salted snacks, spiced masala favourites, and bhel & mixtures.',
  },
  {
    index: '03',
    title: 'Signature Packaging',
    description:
      'Vibrant, unmistakable Malnad pouches designed for instant recognition on every shelf.',
  },
];

interface StoryPacketProps {
  product: ShowcaseProduct;
  enabled: boolean;
  className?: string;
}

const StoryPacket = memo(function StoryPacket({
  product,
  enabled,
  className = '',
}: StoryPacketProps) {
  const mode = NEUTRAL_STUDIO_IDS.has(product.id) ? 'neutral-studio' : 'white';
  const { src: isolatedSrc, isReady } = useIsolatedPacketSrc(product.webpSrc, {
    enabled,
    mode,
  });

  return (
    <img
      src={isolatedSrc}
      alt={product.name}
      width={product.width}
      height={product.height}
      loading="lazy"
      decoding="async"
      className={`object-contain drop-shadow-[0_22px_34px_rgba(0,0,0,0.78)] filter-[drop-shadow(0_10px_24px_rgba(212,168,83,0.18))] transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none ${
        isReady ? 'opacity-100' : 'opacity-0'
      } ${className}`}
    />
  );
});

export function BrandStorySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const nearViewport = useNearViewport(sectionRef, '350px');

  const featuredProducts = FEATURED_STORY_IDS.map((id) =>
    SHOWCASE_PRODUCTS.find((product) => product.id === id),
  ).filter((product): product is ShowcaseProduct => Boolean(product));

  const [leftProduct, centerProduct, rightProduct] = featuredProducts;

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      if (visualRef.current) {
        gsap.from(visualRef.current, {
          opacity: 0,
          y: 28,
          duration: 0.85,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            once: true,
          },
        });
      }

      if (contentRef.current) {
        gsap.from(contentRef.current, {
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

  return (
    <section
      ref={sectionRef}
      id="our-story"
      aria-labelledby="story-heading"
      className="relative overflow-hidden border-t border-[#F4EFE6]/10 bg-[#080706] py-20 text-[#F4EFE6] sm:py-24 lg:py-32"
    >
      {/* Soft radial burgundy & gold ambient lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 55% at 22% 48%, rgba(114, 24, 38, 0.22), transparent 70%), radial-gradient(ellipse 50% 45% at 78% 35%, rgba(212, 168, 83, 0.09), transparent 72%)',
        }}
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-12 xl:gap-16">
          {/* Left / Visual Stage */}
          <div
            ref={visualRef}
            className="relative flex flex-col items-center justify-center lg:col-span-6"
          >
            <div className="relative flex min-h-[370px] w-full max-w-[540px] items-center justify-center rounded-3xl border border-[#F4EFE6]/10 bg-[#12100E]/75 px-4 py-8 shadow-[0_24px_80px_rgba(0,0,0,0.65)] sm:min-h-[450px] sm:px-10 sm:py-10">
              {/* Inner subtle gold halo */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-6 rounded-2xl border border-[#D4A853]/12"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-64 w-64 rounded-full bg-[#D4A853]/12 blur-3xl"
              />

              {/* Brand Logo Medallion */}
              <div className="absolute top-6 left-1/2 z-20 -translate-x-1/2 sm:top-7">
                <div className="relative flex h-16 items-center justify-center rounded-xl border border-[#D4A853]/35 bg-[#F7F3EA]/95 px-2.5 py-1 shadow-sm sm:h-20 sm:px-3.5 sm:py-1.5">
                  <img
                    src={BRAND_LOGO.src}
                    alt="Malnad Bites & Delights emblem"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-auto object-contain"
                  />
                </div>
              </div>

              {/* 3 Signature Isolated Packets */}
              <div className="relative mt-20 flex w-full items-end justify-center pt-4 sm:mt-24">
                {leftProduct && (
                  <div className="relative z-10 -mr-5 w-[34%] max-w-[165px] -rotate-6 pb-2 transition-transform duration-500 hover:-translate-y-1.5 motion-reduce:transition-none sm:-mr-7">
                    <StoryPacket
                      product={leftProduct}
                      enabled={nearViewport}
                      className="h-auto max-h-[210px] w-full sm:max-h-[240px]"
                    />
                  </div>
                )}

                {centerProduct && (
                  <div className="relative z-20 w-[40%] max-w-[195px] transition-transform duration-500 hover:-translate-y-2 motion-reduce:transition-none">
                    <StoryPacket
                      product={centerProduct}
                      enabled={nearViewport}
                      className="h-auto max-h-[245px] w-full sm:max-h-[285px]"
                    />
                  </div>
                )}

                {rightProduct && (
                  <div className="relative z-10 -ml-5 w-[34%] max-w-[165px] rotate-6 pb-2 transition-transform duration-500 hover:-translate-y-1.5 motion-reduce:transition-none sm:-ml-7">
                    <StoryPacket
                      product={rightProduct}
                      enabled={nearViewport}
                      className="h-auto max-h-[210px] w-full sm:max-h-[240px]"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right / Story & Identity */}
          <div ref={contentRef} className="lg:col-span-6">
            <p className="font-sans-ui text-[11px] font-medium tracking-[0.28em] text-[#D4A853] uppercase sm:text-xs">
              OUR BRAND STORY
            </p>

            <h2
              id="story-heading"
              className="font-display mt-3 text-4xl leading-[1.06] font-semibold tracking-tight text-[#F4EFE6] sm:text-5xl"
            >
              Malnad Bites &amp; Delights
            </h2>

            {/* Prominent Tagline Callout */}
            <div className="mt-5 inline-flex max-w-full items-center gap-2.5 rounded-full border border-[#D4A853]/35 bg-[#12100E] px-3.5 py-2 sm:gap-3 sm:px-4">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4A853]"
              />
              <p className="font-display text-base font-medium italic tracking-wide text-[#D4A853] sm:text-xl">
                &ldquo;The Mother Of Good Taste&rdquo;
              </p>
            </div>

            <p className="font-sans-ui mt-6 max-w-xl text-sm leading-relaxed text-[#F4EFE6]/82 sm:text-base">
              Malnad Bites &amp; Delights brings together 18 original snack
              varieties across classic salted snacks, spiced masala favourites,
              and bhel &amp; mixtures. Every variety is crafted around vibrant
              flavour and an unmistakable packaging identity that stands out at
              first glance.
            </p>

            {/* 3 Compact Editorial Pillars */}
            <div className="mt-9 grid grid-cols-1 gap-4 border-t border-[#F4EFE6]/10 pt-8 sm:grid-cols-3 sm:gap-5">
              {STORY_PILLARS.map((pillar) => (
                <div
                  key={pillar.index}
                  className="rounded-xl border border-[#F4EFE6]/10 bg-[#12100E]/80 p-4"
                >
                  <span className="font-sans-ui text-[11px] font-medium tracking-[0.2em] text-[#D4A853] tabular-nums">
                    {pillar.index}
                  </span>
                  <h3 className="font-display mt-2 text-lg font-semibold leading-snug text-[#F4EFE6]">
                    {pillar.title}
                  </h3>
                  <p className="font-sans-ui mt-1.5 text-xs leading-relaxed text-[#A89F91]">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
