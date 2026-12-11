import { BRAND_LOGO } from '../data/assets';

interface HeroHeaderProps {
  activeSlide: number;
  totalSlides: number;
}

export function HeroHeader({ activeSlide, totalSlides }: HeroHeaderProps) {
  const formattedCurrent = String(activeSlide + 1).padStart(2, '0');
  const formattedTotal = String(totalSlides).padStart(2, '0');

  return (
    <header
      className="fixed top-0 inset-x-0 z-30 pointer-events-none"
      aria-label="Site header"
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-3.5 sm:px-8 sm:py-4 lg:px-12">
        {/* Brand badge + wordmark */}
        <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-[#D4A853]/25 bg-[#080706]/60 px-2 py-1 pr-3.5 backdrop-blur-md shadow-[0_8px_32px_rgba(0,0,0,0.45)]">
          <div className="flex aspect-[3/2] h-8 shrink-0 items-center justify-center overflow-hidden sm:h-9">
            <img
              src={BRAND_LOGO.src}
              alt="Malnad Bites & Delights"
              className="h-full w-full object-contain"
              decoding="async"
            />
          </div>
          <span className="font-display text-sm font-semibold tracking-[0.06em] text-[#F4EFE6] sm:text-base">
            Malnad Bites &amp; Delights
          </span>
        </div>

        {/* Minimal slide counter */}
        <div
          className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-[#F4EFE6]/12 bg-[#080706]/50 px-3.5 py-1.5 backdrop-blur-md"
          aria-live="polite"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#D4A853] shadow-[0_0_8px_#D4A853]" />
          <span className="font-sans-ui text-xs font-medium tracking-[0.22em] text-[#F4EFE6]/90 tabular-nums">
            {formattedCurrent}{' '}
            <span className="text-[#A89F91]/60">/ {formattedTotal}</span>
          </span>
        </div>
      </div>
    </header>
  );
}
