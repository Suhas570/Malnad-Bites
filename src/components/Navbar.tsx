import { useEffect, useState } from 'react';
import { BRAND_LOGO } from '../data/assets';

interface NavbarProps {
  activeSlide: number;
  totalSlides: number;
}

interface NavLinkItem {
  label: string;
  href: string;
}

const NAV_LINKS: NavLinkItem[] = [
  { label: 'Home', href: '#home' },
  { label: 'Products', href: '#products' },
  { label: 'Our Story', href: '#our-story' },
  { label: 'Upcoming Products', href: '#upcoming-products' },
  { label: 'Distributors', href: '#distributors' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar({ activeSlide, totalSlides }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const formattedCurrent = String(activeSlide + 1).padStart(2, '0');
  const formattedTotal = String(totalSlides).padStart(2, '0');

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY >= 40);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen]);

  const handleNavClick = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setIsMenuOpen(false);

    const target = document.querySelector(href);
    if (target) {
      event.preventDefault();
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${
        isScrolled
          ? 'bg-[#080706]/84 backdrop-blur-md border-b border-[#D4A853]/15 shadow-[0_12px_36px_rgba(0,0,0,0.55)]'
          : 'bg-transparent border-b border-transparent shadow-none'
      }`}
      aria-label="Primary navigation"
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-3.5 py-2.5 sm:gap-4 sm:px-8 sm:py-3 lg:px-12">
        {/* Brand badge + wordmark */}
        <a
          href="#home"
          onClick={(e) => handleNavClick(e, '#home')}
          className={`flex min-w-0 max-w-[calc(100%-3.25rem)] items-center gap-2 rounded-full px-1.5 py-1 pr-2.5 transition-colors sm:gap-3.5 sm:px-2 sm:pr-3.5 ${
            isScrolled
              ? 'border border-[#D4A853]/25 bg-[#080706]/60 backdrop-blur-md shadow-[0_8px_32px_rgba(0,0,0,0.45)] hover:border-[#D4A853]/50'
              : 'border border-transparent bg-transparent hover:border-[#D4A853]/35'
          }`}
        >
          <div className="flex h-11 w-[4.25rem] shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#D4A853]/45 bg-[#F7F3EA] p-1.5 shadow-sm sm:h-13 sm:w-[5rem]">
            <img
              src={BRAND_LOGO.src}
              alt="Malnad Bites & Delights"
              width="360"
              height="240"
              className="h-full w-full object-contain"
              decoding="async"
            />
          </div>
          <span className="font-display truncate text-xs font-semibold tracking-[0.06em] text-[#F4EFE6] transition-colors sm:text-base">
            Malnad Bites &amp; Delights
          </span>
        </a>

        {/* Desktop navigation links */}
        <nav className="hidden lg:flex items-center gap-6 xl:gap-8" aria-label="Main menu">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleNavClick(e, link.href)}
              className="font-sans-ui text-xs font-medium uppercase tracking-[0.18em] text-[#F4EFE6]/90 transition-colors hover:text-[#D4A853] focus-visible:text-[#D4A853] focus-visible:outline-none"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right controls: desktop slide counter + mobile hamburger */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div
            className={`hidden lg:flex items-center gap-2.5 rounded-full px-3.5 py-1.5 transition-colors ${
              isScrolled
                ? 'border border-[#F4EFE6]/12 bg-[#080706]/50 backdrop-blur-md'
                : 'border border-[#F4EFE6]/18 bg-transparent'
            }`}
            aria-live="polite"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#D4A853] shadow-[0_0_8px_#D4A853]" />
            <span className="font-sans-ui text-xs font-medium tracking-[0.22em] text-[#F4EFE6]/95 tabular-nums">
              {formattedCurrent}{' '}
              <span className="text-[#A89F91]/75">/ {formattedTotal}</span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors lg:hidden ${
              isScrolled
                ? 'border-[#D4A853]/25 bg-[#080706]/70 text-[#F4EFE6] backdrop-blur-md hover:border-[#D4A853]/60 hover:text-[#D4A853]'
                : 'border-[#F4EFE6]/25 bg-transparent text-[#F4EFE6] hover:border-[#D4A853]/70 hover:text-[#D4A853]'
            }`}
          >
            {isMenuOpen ? (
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
                <path d="M18 6L6 18" />
                <path d="M6 6l12 12" />
              </svg>
            ) : (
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
                <path d="M4 7h16" />
                <path d="M4 12h16" />
                <path d="M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile drawer menu */}
      {isMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-[#D4A853]/18 bg-[#080706]/95 text-[#F4EFE6] backdrop-blur-xl lg:hidden"
        >
          <nav
            className="mx-auto flex max-w-[1440px] flex-col gap-1 px-5 py-5 sm:px-8"
            aria-label="Mobile menu"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className="rounded-xl px-3 py-3 font-sans-ui text-xs font-medium uppercase tracking-[0.2em] text-[#F4EFE6]/85 transition-colors hover:bg-[#12100E] hover:text-[#D4A853]"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-3 flex items-center justify-between border-t border-[#F4EFE6]/10 px-3 pt-3">
              <span className="font-sans-ui text-[11px] uppercase tracking-[0.2em] text-[#A89F91]">
                Hero Slide
              </span>
              <span className="font-sans-ui text-xs font-medium tracking-[0.22em] text-[#F4EFE6]/90 tabular-nums">
                {formattedCurrent}{' '}
                <span className="text-[#A89F91]/60">/ {formattedTotal}</span>
              </span>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
