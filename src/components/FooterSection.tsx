import { useEffect, useRef } from 'react';
import { BRAND_LOGO } from '../data/assets';
import { LEGAL_DOC_LIST, type LegalDocId } from '../data/legalContent';
import { gsap } from '../lib/gsap';

interface FooterNavLink {
  label: string;
  href: string;
}

interface FooterSectionProps {
  onOpenLegal?: (docId: LegalDocId) => void;
}

const FOOTER_NAV_LINKS: FooterNavLink[] = [
  { label: 'Home', href: '#home' },
  { label: 'Products', href: '#products' },
  { label: 'Our Story', href: '#our-story' },
  { label: 'Upcoming Products', href: '#upcoming-products' },
  { label: 'Distributors', href: '#distributors' },
  { label: 'Contact', href: '#contact' },
];

export function FooterSection({ onOpenLegal }: FooterSectionProps) {
  const footerRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const bottomBarRef = useRef<HTMLDivElement>(null);
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      if (contentRef.current) {
        const columns = contentRef.current.querySelectorAll('[data-footer-col]');
        gsap.from(columns, {
          y: 12,
          duration: 0.45,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top 98%',
            once: true,
          },
        });
      }

      if (bottomBarRef.current) {
        gsap.from(bottomBarRef.current, {
          y: 12,
          duration: 0.45,
          delay: 0.1,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top 98%',
            once: true,
          },
        });
      }
    }, footerRef);

    return () => ctx.revert();
  }, []);

  const handleSmoothScroll = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    const target = document.querySelector(href);
    if (!target) return;

    event.preventDefault();
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    target.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const handleLegalClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    docId: LegalDocId,
  ) => {
    event.preventDefault();
    const targetHash = `#legal/${docId}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
    onOpenLegal?.(docId);
  };

  return (
    <footer
      ref={footerRef}
      id="contact"
      aria-labelledby="footer-brand-heading"
      className="relative overflow-hidden border-t border-[#D4A853]/20 bg-[#060504] text-[#F4EFE6]"
    >
      {/* Top subtle golden border & ambient radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 left-0 h-px bg-gradient-to-r from-transparent via-[#D4A853]/55 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 45% at 50% 0%, rgba(212, 168, 83, 0.08), rgba(8, 7, 6, 0.5) 52%, transparent 80%)',
        }}
      />

      <div className="relative mx-auto max-w-[1440px] px-5 pt-14 pb-10 sm:px-8 sm:pt-16 lg:px-12 lg:pt-20">
        <div
          ref={contentRef}
          className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8 xl:gap-10"
        >
          {/* Brand block */}
          <div data-footer-col className="sm:col-span-2 lg:col-span-4">
            <a
              href="#home"
              onClick={(e) => handleSmoothScroll(e, '#home')}
              className="inline-flex max-w-full items-center gap-3 rounded-2xl border border-[#D4A853]/25 bg-[#080706]/80 px-3 py-2 pr-4 shadow-[0_8px_28px_rgba(0,0,0,0.45)] transition-colors hover:border-[#D4A853]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A853] sm:gap-3.5"
            >
              <div className="flex h-14 w-[5.5rem] shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#D4A853]/45 bg-[#F7F3EA] p-1.5 shadow-sm sm:h-16 sm:w-[6.25rem]">
                <img
                  src={BRAND_LOGO.src}
                  alt="Malnad Bites & Delights"
                  width="360"
                  height="240"
                  className="h-full w-full object-contain"
                  decoding="async"
                />
              </div>
              <div className="min-w-0">
                <h2
                  id="footer-brand-heading"
                  className="font-display text-base font-semibold tracking-[0.05em] text-[#F4EFE6] sm:text-lg"
                >
                  Malnad Bites &amp; Delights
                </h2>
                <p className="font-sans-ui text-[11px] uppercase tracking-[0.2em] text-[#D4A853]">
                  &ldquo;The Mother Of Good Taste&rdquo;
                </p>
              </div>
            </a>

            <p className="mt-5 max-w-md font-sans-ui text-sm leading-relaxed text-[#F4EFE6]/70">
              Authentic crispy snacks crafted with bold regional spices and
              timeless Malnad flavours.
            </p>
          </div>

          {/* Navigation block */}
          <nav
            data-footer-col
            aria-label="Footer navigation"
            className="lg:col-span-2"
          >
            <h3 className="font-sans-ui text-xs font-semibold uppercase tracking-[0.22em] text-[#D4A853]">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5">
              {FOOTER_NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => handleSmoothScroll(e, link.href)}
                    className="inline-block font-sans-ui text-sm text-[#F4EFE6]/75 transition-colors hover:text-[#D4A853] focus-visible:text-[#D4A853] focus-visible:outline-none"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Legal & Policies block */}
          <nav
            data-footer-col
            aria-label="Legal and policies"
            className="lg:col-span-2"
          >
            <h3 className="font-sans-ui text-xs font-semibold uppercase tracking-[0.22em] text-[#D4A853]">
              Legal &amp; Policies
            </h3>
            <ul className="mt-4 space-y-2.5">
              {LEGAL_DOC_LIST.map((doc) => (
                <li key={doc.id}>
                  <a
                    href={`#legal/${doc.id}`}
                    onClick={(e) => handleLegalClick(e, doc.id)}
                    className="inline-block font-sans-ui text-sm text-[#F4EFE6]/75 transition-colors hover:text-[#D4A853] focus-visible:text-[#D4A853] focus-visible:outline-none"
                  >
                    {doc.shortLabel}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Enquiries cue */}
          <div data-footer-col className="sm:col-span-2 lg:col-span-4">
            <h3 className="font-sans-ui text-xs font-semibold uppercase tracking-[0.22em] text-[#D4A853]">
              Enquiries &amp; Partnerships
            </h3>
            <div className="mt-4 rounded-2xl border border-[#D4A853]/20 bg-[#080706]/85 p-5 shadow-[0_10px_30px_rgba(0,0,0,0.45)]">
              <p className="font-sans-ui text-sm leading-relaxed text-[#F4EFE6]/80">
                Interested in regional distribution or joining our field sales
                network across Karnataka?
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <a
                  href="#distributors"
                  onClick={(e) => handleSmoothScroll(e, '#distributors')}
                  className="inline-flex items-center gap-2 rounded-full border border-[#D4A853]/45 bg-[#D4A853]/12 px-4 py-2 font-sans-ui text-xs font-medium uppercase tracking-[0.14em] text-[#F4EFE6] transition-colors hover:border-[#D4A853] hover:bg-[#D4A853]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A853]"
                >
                  Become a Distributor
                </a>
                <a
                  href="#distributors"
                  onClick={(e) => handleSmoothScroll(e, '#distributors')}
                  className="inline-flex items-center gap-2 rounded-full border border-[#F4EFE6]/18 bg-white/[0.03] px-4 py-2 font-sans-ui text-xs font-medium uppercase tracking-[0.14em] text-[#F4EFE6]/85 transition-colors hover:border-[#D4A853]/45 hover:text-[#D4A853] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A853]"
                >
                  Join Our Sales Team
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div ref={bottomBarRef} className="mt-12">
          <div
            aria-hidden="true"
            className="h-px w-full bg-gradient-to-r from-transparent via-[#D4A853]/35 to-transparent"
          />
          <div className="mt-6 flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
            <p className="font-sans-ui text-xs tracking-[0.06em] text-[#F4EFE6]/60">
              &copy; {currentYear} Malnad Bites &amp; Delights. All rights
              reserved.
            </p>
            <p className="font-sans-ui text-xs tracking-[0.14em] uppercase text-[#D4A853]/80">
              Malnad Bites &amp; Delights
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
