import { memo, useEffect, useMemo, useRef, useState } from 'react';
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

const CLASSIC_SALTED_IDS = new Set([
  'product-02',
  'product-04',
  'product-08',
  'product-11',
  'product-15',
]);

const BHEL_MIXTURE_IDS = new Set([
  'product-13',
  'product-14',
  'product-17',
]);

type CategoryId = 'classic' | 'bhel' | 'masala';

const CATEGORIES: ReadonlyArray<{ id: CategoryId; label: string }> = [
  { id: 'classic', label: 'Classic & Salted' },
  { id: 'bhel', label: 'Bhel & Mixtures' },
  { id: 'masala', label: 'Masala & Spiced' },
];

function matchesCategory(product: ShowcaseProduct, category: CategoryId): boolean {
  switch (category) {
    case 'masala':
      return /masal[ae]/i.test(product.name) || /masal[ae]/i.test(product.id);
    case 'classic':
      return CLASSIC_SALTED_IDS.has(product.id);
    case 'bhel':
      return BHEL_MIXTURE_IDS.has(product.id);
  }
}

interface ExploreProductCardProps {
  product: ShowcaseProduct;
  enabled: boolean;
}

const ExploreProductCard = memo(function ExploreProductCard({
  product,
  enabled,
}: ExploreProductCardProps) {
  const isolationMode = NEUTRAL_STUDIO_IDS.has(product.id)
    ? 'neutral-studio'
    : 'white';

  const { src: isolatedSrc, isReady } = useIsolatedPacketSrc(product.webpSrc, {
    enabled,
    mode: isolationMode,
  });

  return (
    <article className="group flex flex-col rounded-2xl border border-[#F4EFE6]/10 bg-[#12100E] p-4 transition-[transform,border-color] duration-300 hover:-translate-y-1 hover:border-[#D4A853]/45 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-5">
      <div className="relative flex h-[230px] w-full items-center justify-center overflow-hidden rounded-xl bg-[#0B0A08] p-4 sm:h-[260px]">
        {enabled ? (
          <img
            src={isolatedSrc}
            alt={product.name}
            width={product.width}
            height={product.height}
            loading="lazy"
            decoding="async"
            className={`max-h-full max-w-full object-contain transition-[opacity,transform] duration-300 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100 ${
              isReady ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ) : (
          <div aria-hidden="true" className="h-full w-full" />
        )}
      </div>

      <div className="mt-4 flex items-baseline gap-2.5">
        <span className="font-sans-ui shrink-0 text-[11px] font-medium tracking-[0.2em] text-[#D4A853]/85 tabular-nums">
          {product.indexLabel}
        </span>
        <h3 className="font-display text-base leading-snug font-medium text-[#F4EFE6] sm:text-lg">
          {product.name}
        </h3>
      </div>
    </article>
  );
});

export function ExploreProductsSection() {
  const [activeCategory, setActiveCategory] = useState<CategoryId>('classic');
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const nearViewport = useNearViewport(sectionRef, '350px');

  const filteredProducts = useMemo(
    () =>
      SHOWCASE_PRODUCTS.filter((product) =>
        matchesCategory(product, activeCategory),
      ),
    [activeCategory],
  );

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.from(headerRef.current, {
          opacity: 0,
          y: 24,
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
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const countText = `${filteredProducts.length} Original ${
    filteredProducts.length === 1 ? 'Variety' : 'Varieties'
  }`;

  return (
    <section
      ref={sectionRef}
      id="explore"
      aria-labelledby="explore-heading"
      className="relative overflow-x-clip bg-[#080706] py-20 text-[#F4EFE6] sm:py-24 lg:py-32"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-10 lg:px-14">
        <div
          ref={headerRef}
          className="flex flex-col gap-6 border-b border-[#F4EFE6]/10 pb-8 lg:flex-row lg:items-end lg:justify-between"
        >
          <div>
            <p className="text-[11px] font-medium tracking-[0.28em] text-[#D4A853] uppercase sm:text-xs">
              MALNAD RANGE
            </p>
            <h2
              id="explore-heading"
              className="font-display mt-3 text-3xl leading-[1.08] font-semibold tracking-tight text-[#F4EFE6] sm:text-4xl lg:text-5xl"
            >
              Explore All Products
            </h2>
            <p className="font-sans-ui mt-2 text-xs font-medium tracking-[0.18em] text-[#A89F91] uppercase tabular-nums">
              {countText}
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter products by category"
            className="flex flex-wrap items-center gap-2 sm:gap-2.5"
          >
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveCategory(category.id)}
                  className={`font-sans-ui rounded-full border px-4 py-2 text-xs font-medium tracking-[0.12em] uppercase transition-all duration-200 focus-visible:ring-2 focus-visible:ring-[#D4A853] focus-visible:outline-none ${
                    isActive
                      ? 'border-[#D4A853] bg-[#D4A853] text-[#080706]'
                      : 'border-[#F4EFE6]/15 bg-[#12100E] text-[#F4EFE6]/80 hover:border-[#D4A853]/45 hover:text-[#F4EFE6]'
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 min-[420px]:grid-cols-2 sm:gap-6 md:grid-cols-3 lg:grid-cols-4 lg:gap-7">
          {filteredProducts.map((product) => (
            <ExploreProductCard
              key={product.id}
              product={product}
              enabled={nearViewport}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
