import { useEffect, useRef, useState } from 'react';
import { gsap } from '../lib/gsap';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'varieties',
    question: 'What snack varieties does Malnad Bites offer?',
    answer:
      'Malnad Bites showcases 18 original snack varieties on the site, including Karum Kurum Classic Masala, Chaat Masala Katori, Pani Puri, Pipe Kashmir Masala, Banana Chips, Moong Dal, and Special Bhel.',
  },
  {
    id: 'ingredients',
    question: 'Where can I check ingredients and dietary details?',
    answer:
      'Specific ingredient lists, nutritional information, and pack details are printed on each individual Malnad Bites product packet.',
  },
  {
    id: 'availability',
    question: 'Where are Malnad Bites products available?',
    answer:
      'Malnad Bites is expanding across Karnataka through regional retail and distribution partners. Upcoming varieties are also previewed in the Upcoming Products section.',
  },
  {
    id: 'distribution',
    question: 'How can I apply for distribution in my district?',
    answer:
      'Retailers and regional distribution partners across Karnataka can submit their details using the Become a Distributor enquiry form in the Distributors section (#distributors).',
  },
  {
    id: 'sales-team',
    question: 'How do I enquire about joining the Malnad Bites sales team?',
    answer:
      'Sales applicants can share their contact details, preferred district, and field experience through the Join Our Sales Team enquiry form in the Distributors section (#distributors).',
  },
  {
    id: 'contact',
    question: 'How can I get in touch with Malnad Bites?',
    answer:
      'For partnership or sales enquiries, please use the enquiry forms in the Distributors section (#distributors) or reach out via the upcoming Contact section.',
  },
];

export function FaqSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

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

      if (listRef.current) {
        const items = listRef.current.querySelectorAll('[data-faq-item]');
        gsap.from(items, {
          opacity: 0,
          y: 20,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: listRef.current,
            start: 'top 85%',
            once: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      ref={sectionRef}
      id="faq"
      aria-labelledby="faq-heading"
      className="relative overflow-hidden border-t border-[#F4EFE6]/10 bg-[#080706] py-16 text-[#F4EFE6] sm:py-20 lg:py-24"
    >
      {/* Top ambient golden divider & radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 left-0 h-px bg-gradient-to-r from-transparent via-[#D4A853]/45 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 62% 38% at 50% 0%, rgba(212, 168, 83, 0.09), rgba(14, 12, 10, 0.4) 48%, transparent 75%)',
        }}
      />

      <div className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-4xl">
          {/* Editorial Header */}
          <div ref={headerRef} className="mb-10 sm:mb-12">
            <p className="font-sans-ui text-[11px] font-medium tracking-[0.28em] text-[#D4A853] uppercase sm:text-xs">
              FREQUENTLY ASKED QUESTIONS
            </p>
            <h2
              id="faq-heading"
              className="font-display mt-3 text-3xl leading-[1.08] font-semibold tracking-tight text-[#F4EFE6] sm:text-4xl lg:text-[46px]"
            >
              Questions &amp; Answers
            </h2>
          </div>

          {/* Accordion List */}
          <div
            ref={listRef}
            className="divide-y divide-[#F4EFE6]/10 rounded-2xl border border-[#F4EFE6]/12 bg-[#0E0C0A]/80 backdrop-blur-sm"
          >
            {FAQ_ITEMS.map((item, index) => {
              const isOpen = openId === item.id;
              const buttonId = `faq-trigger-${item.id}`;
              const panelId = `faq-panel-${item.id}`;

              return (
                <div key={item.id} data-faq-item className="group">
                  <h3>
                    <button
                      type="button"
                      id={buttonId}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleItem(item.id)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left transition-colors hover:bg-[#F4EFE6]/[0.025] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A853]/60 focus-visible:ring-inset sm:px-7 sm:py-6"
                    >
                      <span className="flex items-baseline gap-3.5 sm:gap-4">
                        <span className="font-sans-ui shrink-0 text-xs font-medium tracking-[0.18em] text-[#D4A853]/80">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="font-display text-lg font-medium tracking-tight text-[#F4EFE6] transition-colors group-hover:text-[#F4EFE6] sm:text-xl">
                          {item.question}
                        </span>
                      </span>

                      <span
                        aria-hidden="true"
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 motion-reduce:transition-none ${
                          isOpen
                            ? 'border-[#D4A853]/55 bg-[#D4A853]/12 text-[#D4A853]'
                            : 'border-[#F4EFE6]/15 bg-[#080706]/70 text-[#A89F91] group-hover:border-[#D4A853]/40 group-hover:text-[#F4EFE6]'
                        }`}
                      >
                        <svg
                          viewBox="0 0 16 16"
                          fill="none"
                          className={`h-3.5 w-3.5 transition-transform duration-300 ease-out motion-reduce:transition-none ${
                            isOpen ? 'rotate-45' : 'rotate-0'
                          }`}
                        >
                          <path
                            d="M8 2.5V13.5M2.5 8H13.5"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                          />
                        </svg>
                      </span>
                    </button>
                  </h3>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
                      isOpen
                        ? 'grid-rows-[1fr] opacity-100'
                        : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="font-sans-ui px-5 pb-6 pl-[3.125rem] text-sm leading-relaxed text-[#A89F91] sm:px-7 sm:pb-6 sm:pl-[3.875rem] sm:text-[15px]">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
