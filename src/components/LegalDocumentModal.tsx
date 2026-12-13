import { useEffect, useRef, type ReactNode } from 'react';
import {
  LEGAL_DOCUMENTS,
  LEGAL_DOC_LIST,
  type LegalDocId,
} from '../data/legalContent';

interface LegalDocumentModalProps {
  activeDoc: LegalDocId;
  onSelectDoc: (docId: LegalDocId) => void;
  onClose: () => void;
}

const PLACEHOLDER_REGEX = /(\[CONFIRM BEFORE LAUNCH:[^\]]+\])/g;

function renderHighlightedText(text: string): ReactNode {
  const parts = text.split(PLACEHOLDER_REGEX);
  if (parts.length === 1) return text;

  return parts.map((part, idx) => {
    if (part.startsWith('[CONFIRM BEFORE LAUNCH:') && part.endsWith(']')) {
      return (
        <span
          key={idx}
          className="mx-0.5 inline-block rounded-md border border-[#D4A853]/65 bg-[#D4A853]/14 px-1.5 py-0.5 font-sans-ui text-[0.85em] font-medium text-[#F5D68E]"
        >
          {part}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function LegalDocumentModal({
  activeDoc,
  onSelectDoc,
  onClose,
}: LegalDocumentModalProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const doc = LEGAL_DOCUMENTS[activeDoc];

  // Lock body scroll and manage focus lifecycle
  useEffect(() => {
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, []);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Smooth scroll content to top when switching tabs
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    container.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }, [activeDoc]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#D4A853]/30 bg-[#080706] text-[#F4EFE6] shadow-[0_24px_80px_rgba(0,0,0,0.85)] sm:rounded-3xl">
        {/* Top gold hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none h-px w-full shrink-0 bg-gradient-to-r from-transparent via-[#D4A853]/70 to-transparent"
        />

        {/* Header + Close button */}
        <div className="flex items-start justify-between gap-4 border-b border-[#D4A853]/18 bg-[#12100E] px-4 py-4 sm:px-7 sm:py-5">
          <div className="min-w-0">
            <p className="font-sans-ui text-[10px] font-semibold uppercase tracking-[0.24em] text-[#D4A853] sm:text-[11px]">
              Malnad Bites &amp; Delights &middot; Legal &amp; Policies
            </p>
            <h2
              id="legal-modal-title"
              className="mt-1 font-display text-2xl font-semibold tracking-[0.02em] text-[#F4EFE6] sm:text-3xl"
            >
              {doc.title}
            </h2>
            <p className="mt-1 font-sans-ui text-xs leading-relaxed text-[#F4EFE6]/70 sm:text-sm">
              {doc.subtitle}
            </p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close legal document"
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#D4A853]/30 bg-[#080706]/80 text-[#F4EFE6]/80 transition-colors hover:border-[#D4A853] hover:bg-[#D4A853]/15 hover:text-[#F4EFE6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A853]"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="M18 6L6 18" />
              <path d="M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Policy Tab Bar */}
        <div
          role="tablist"
          aria-label="Legal documents"
          className="flex shrink-0 gap-1.5 overflow-x-auto border-b border-[#D4A853]/15 bg-[#0C0A09] px-4 py-2.5 sm:gap-2 sm:px-7"
        >
          {LEGAL_DOC_LIST.map((item) => {
            const isSelected = item.id === activeDoc;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSelectDoc(item.id)}
                className={`shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 font-sans-ui text-xs font-medium tracking-[0.04em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A853] ${
                  isSelected
                    ? 'border-[#D4A853] bg-[#D4A853]/20 text-[#F5D68E]'
                    : 'border-[#F4EFE6]/12 bg-white/[0.02] text-[#F4EFE6]/70 hover:border-[#D4A853]/45 hover:text-[#F4EFE6]'
                }`}
              >
                {item.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Scrollable Document Body */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto px-4 py-5 sm:px-7 sm:py-6"
        >
          {/* Effective Date */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#F4EFE6]/10 pb-4 font-sans-ui text-xs text-[#F4EFE6]/65">
            <span>
              Last updated: {renderHighlightedText(doc.lastUpdated)}
            </span>
            <span className="uppercase tracking-[0.14em] text-[#D4A853]/85">
              Static Informational Website
            </span>
          </div>

          {/* Pre-Launch Review Banner */}
          <div
            role="note"
            className="mb-6 rounded-xl border border-[#D4A853]/40 bg-[#12100E] p-4 shadow-[0_6px_24px_rgba(0,0,0,0.35)]"
          >
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#D4A853]/60 bg-[#D4A853]/15 font-sans-ui text-[11px] font-bold text-[#F5D68E]"
              >
                !
              </span>
              <p className="font-sans-ui text-xs leading-relaxed text-[#F4EFE6]/85 sm:text-[13px]">
                {renderHighlightedText(doc.reviewNotice)}
              </p>
            </div>
          </div>

          {/* Structured Contact Entries (for Contact Information page) */}
          {doc.contactEntries && doc.contactEntries.length > 0 && (
            <div className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {doc.contactEntries.map((entry) => (
                <div
                  key={entry.label}
                  className={`rounded-xl border p-4 ${
                    entry.href
                      ? 'border-[#D4A853]/45 bg-[#12100E] sm:col-span-2'
                      : 'border-[#F4EFE6]/10 bg-[#12100E]/70'
                  }`}
                >
                  <p className="font-sans-ui text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D4A853]">
                    {entry.label}
                  </p>
                  <div className="mt-1.5 font-sans-ui text-sm font-medium text-[#F4EFE6]">
                    {entry.href ? (
                      <a
                        href={entry.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-[#F5D68E] underline decoration-[#D4A853]/60 underline-offset-4 transition-colors hover:text-[#F4EFE6]"
                      >
                        <span>{entry.value}</span>
                        <span className="rounded-full border border-[#D4A853]/40 bg-[#D4A853]/15 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-[0.1em] no-underline">
                          Open WhatsApp
                        </span>
                      </a>
                    ) : (
                      renderHighlightedText(entry.value)
                    )}
                  </div>
                  {entry.helper && (
                    <p className="mt-1.5 font-sans-ui text-xs leading-relaxed text-[#F4EFE6]/65">
                      {entry.helper}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Document Sections */}
          <div className="space-y-6">
            {doc.sections.map((section) => (
              <section key={section.heading} className="space-y-2.5">
                <h3 className="font-display text-lg font-semibold tracking-[0.02em] text-[#F5D68E] sm:text-xl">
                  {section.heading}
                </h3>
                {section.paragraphs?.map((paragraph, pIdx) => (
                  <p
                    key={pIdx}
                    className="font-sans-ui text-sm leading-relaxed text-[#F4EFE6]/82"
                  >
                    {renderHighlightedText(paragraph)}
                  </p>
                ))}
                {section.bullets && section.bullets.length > 0 && (
                  <ul className="space-y-2 pl-5 font-sans-ui text-sm leading-relaxed text-[#F4EFE6]/82 list-disc marker:text-[#D4A853]">
                    {section.bullets.map((bullet, bIdx) => (
                      <li key={bIdx}>{renderHighlightedText(bullet)}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </div>

        {/* Footer Action Bar */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#D4A853]/18 bg-[#12100E] px-4 py-3.5 sm:px-7">
          <p className="font-sans-ui text-[11px] text-[#F4EFE6]/55">
            Press <kbd className="rounded border border-[#F4EFE6]/20 bg-white/[0.05] px-1.5 py-0.5 text-[10px] text-[#F4EFE6]/80">Esc</kbd> or click outside to close.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full border border-[#D4A853]/55 bg-[#D4A853]/15 px-5 py-2 font-sans-ui text-xs font-medium uppercase tracking-[0.14em] text-[#F4EFE6] transition-colors hover:border-[#D4A853] hover:bg-[#D4A853]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A853]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
