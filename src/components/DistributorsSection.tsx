import { useEffect, useRef, useState, type FormEvent } from 'react';
import { gsap } from '../lib/gsap';

interface DistributorFormValues {
  name: string;
  businessName: string;
  phone: string;
  district: string;
  experience: string;
}

interface SalesFormValues {
  name: string;
  phone: string;
  preferredDistrict: string;
  experience: string;
}

const WHATSAPP_NUMBER = '919606135280';

interface DistributorSubmittedState extends DistributorFormValues {
  whatsappUrl: string;
  popupBlocked: boolean;
}

interface SalesSubmittedState extends SalesFormValues {
  whatsappUrl: string;
  popupBlocked: boolean;
}

function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

type DistributorErrors = Partial<Record<keyof DistributorFormValues, string>>;
type SalesErrors = Partial<Record<keyof SalesFormValues, string>>;

const INITIAL_DISTRIBUTOR_VALUES: DistributorFormValues = {
  name: '',
  businessName: '',
  phone: '',
  district: '',
  experience: '',
};

const INITIAL_SALES_VALUES: SalesFormValues = {
  name: '',
  phone: '',
  preferredDistrict: '',
  experience: '',
};

function isValidIndianPhone(raw: string): boolean {
  const cleaned = raw.trim().replace(/[\s\-()]/g, '');
  if (!cleaned) return false;
  if (cleaned.startsWith('+91')) {
    return /^\d{10}$/.test(cleaned.slice(3));
  }
  if (cleaned.startsWith('91') && cleaned.length === 12) {
    return /^\d{10}$/.test(cleaned.slice(2));
  }
  return /^\d{10}$/.test(cleaned);
}

function validatePhoneField(raw: string): string | undefined {
  if (!raw.trim()) {
    return 'Phone number is required.';
  }
  if (!isValidIndianPhone(raw)) {
    return 'Enter a valid 10-digit phone number (optional +91).';
  }
  return undefined;
}

function getFieldClasses(hasError: boolean): string {
  return [
    'w-full rounded-xl border bg-[#080706]/85 px-4 py-3 font-sans-ui text-sm text-[#F4EFE6] placeholder-[#A89F91]/55 transition-colors focus:outline-none focus-visible:ring-2',
    hasError
      ? 'border-[#E86A7D]/80 focus:border-[#E86A7D] focus-visible:ring-[#E86A7D]/35'
      : 'border-[#F4EFE6]/14 focus:border-[#D4A853]/75 focus-visible:ring-[#D4A853]/25',
  ].join(' ');
}

export function DistributorsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const panelsRef = useRef<HTMLDivElement>(null);

  // Panel 1: Distributor Enquiry State
  const [distValues, setDistValues] = useState<DistributorFormValues>(
    INITIAL_DISTRIBUTOR_VALUES,
  );
  const [distErrors, setDistErrors] = useState<DistributorErrors>({});
  const [distSubmitted, setDistSubmitted] =
    useState<DistributorSubmittedState | null>(null);

  // Panel 2: Sales Team Enquiry State
  const [salesValues, setSalesValues] =
    useState<SalesFormValues>(INITIAL_SALES_VALUES);
  const [salesErrors, setSalesErrors] = useState<SalesErrors>({});
  const [salesSubmitted, setSalesSubmitted] =
    useState<SalesSubmittedState | null>(null);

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

      if (panelsRef.current) {
        const cards = panelsRef.current.querySelectorAll('[data-recruit-panel]');
        gsap.from(cards, {
          opacity: 0,
          y: 28,
          duration: 0.8,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: panelsRef.current,
            start: 'top 84%',
            once: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleDistributorChange = (
    field: keyof DistributorFormValues,
    value: string,
  ) => {
    setDistValues((prev) => ({ ...prev, [field]: value }));
    if (distErrors[field]) {
      setDistErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSalesChange = (field: keyof SalesFormValues, value: string) => {
    setSalesValues((prev) => ({ ...prev, [field]: value }));
    if (salesErrors[field]) {
      setSalesErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleDistributorSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors: DistributorErrors = {};

    if (!distValues.name.trim()) {
      nextErrors.name = 'Name is required.';
    }
    if (!distValues.businessName.trim()) {
      nextErrors.businessName = 'Business name is required.';
    }
    const phoneErr = validatePhoneField(distValues.phone);
    if (phoneErr) {
      nextErrors.phone = phoneErr;
    }
    if (!distValues.district.trim()) {
      nextErrors.district = 'District is required.';
    }
    if (!distValues.experience.trim()) {
      nextErrors.experience = 'Please share your distribution experience.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setDistErrors(nextErrors);
      return;
    }

    const trimmed: DistributorFormValues = {
      name: distValues.name.trim(),
      businessName: distValues.businessName.trim(),
      phone: distValues.phone.trim(),
      district: distValues.district.trim(),
      experience: distValues.experience.trim(),
    };

    const message = [
      '*New Distributor Enquiry — Malnad Bites & Delights*',
      `Name: ${trimmed.name}`,
      `Business Name: ${trimmed.businessName}`,
      `Phone Number: ${trimmed.phone}`,
      `District: ${trimmed.district}`,
      `Distribution Experience: ${trimmed.experience}`,
    ].join('\n');

    const whatsappUrl = buildWhatsAppUrl(message);
    const win = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

    setDistErrors({});
    setDistSubmitted({
      ...trimmed,
      whatsappUrl,
      popupBlocked: !win,
    });
  };

  const handleSalesSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors: SalesErrors = {};

    if (!salesValues.name.trim()) {
      nextErrors.name = 'Name is required.';
    }
    const phoneErr = validatePhoneField(salesValues.phone);
    if (phoneErr) {
      nextErrors.phone = phoneErr;
    }
    if (!salesValues.preferredDistrict.trim()) {
      nextErrors.preferredDistrict = 'Preferred district is required.';
    }
    if (!salesValues.experience.trim()) {
      nextErrors.experience = 'Please share your sales experience.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setSalesErrors(nextErrors);
      return;
    }

    const trimmed: SalesFormValues = {
      name: salesValues.name.trim(),
      phone: salesValues.phone.trim(),
      preferredDistrict: salesValues.preferredDistrict.trim(),
      experience: salesValues.experience.trim(),
    };

    const message = [
      '*New Sales Team Application — Malnad Bites & Delights*',
      `Name: ${trimmed.name}`,
      `Phone Number: ${trimmed.phone}`,
      `Preferred District: ${trimmed.preferredDistrict}`,
      `Experience: ${trimmed.experience}`,
    ].join('\n');

    const whatsappUrl = buildWhatsAppUrl(message);
    const win = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

    setSalesErrors({});
    setSalesSubmitted({
      ...trimmed,
      whatsappUrl,
      popupBlocked: !win,
    });
  };

  const resetDistributorForm = () => {
    setDistValues(INITIAL_DISTRIBUTOR_VALUES);
    setDistErrors({});
    setDistSubmitted(null);
  };

  const resetSalesForm = () => {
    setSalesValues(INITIAL_SALES_VALUES);
    setSalesErrors({});
    setSalesSubmitted(null);
  };

  return (
    <section
      ref={sectionRef}
      id="distributors"
      aria-labelledby="distributors-heading"
      className="relative overflow-hidden border-t border-[#F4EFE6]/10 bg-[#080706] py-16 text-[#F4EFE6] sm:py-20 lg:py-24"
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
        {/* Section Header */}
        <div ref={headerRef} className="mb-10 max-w-3xl sm:mb-12">
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="font-sans-ui text-[11px] font-medium tracking-[0.28em] text-[#D4A853] uppercase sm:text-xs">
              PARTNER ACROSS KARNATAKA
            </p>
            <span className="font-sans-ui inline-flex items-center gap-1.5 rounded-full border border-[#D4A853]/30 bg-[#D4A853]/10 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.18em] text-[#D4A853] uppercase">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#D4A853]"
              />
              Distribution &amp; Sales
            </span>
          </div>

          <h2
            id="distributors-heading"
            className="font-display mt-3 text-3xl leading-[1.08] font-semibold tracking-tight text-[#F4EFE6] sm:text-4xl lg:text-[46px]"
          >
            Bring Malnad Bites &amp; Delights to Every Shelf in Karnataka
          </h2>

          <p className="font-sans-ui mt-3 max-w-2xl text-sm leading-relaxed text-[#A89F91] sm:text-base">
            We are expanding our footprint across Karnataka&apos;s districts.
            Partner with us as an authorised distributor or join our field sales
            team to grow with a bold, fast-moving Indian snack portfolio.
          </p>
        </div>

        {/* Two Side-by-Side Recruitment Panels */}
        <div
          ref={panelsRef}
          className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8"
        >
          {/* Panel 1 — Become a Distributor */}
          <div
            data-recruit-panel
            className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#F4EFE6]/12 bg-[#12100E] p-5 shadow-[0_24px_70px_rgba(0,0,0,0.55)] sm:p-8"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 left-0 h-px bg-gradient-to-r from-transparent via-[#D4A853]/35 to-transparent"
            />

            <div>
              <div className="mb-6 flex items-start justify-between gap-4 border-b border-[#F4EFE6]/10 pb-5">
                <div>
                  <span className="font-sans-ui text-[10px] font-semibold tracking-[0.26em] text-[#D4A853] uppercase">
                    01 · Channel Partnership
                  </span>
                  <h3 className="font-display mt-1.5 text-2xl font-semibold tracking-tight text-[#F4EFE6] sm:text-[30px]">
                    Become a Distributor
                  </h3>
                  <p className="font-sans-ui mt-1.5 text-xs leading-relaxed text-[#A89F91] sm:text-sm">
                    For regional stockists, FMCG agencies, and wholesale
                    partners ready to supply retail counters across Karnataka.
                  </p>
                </div>
              </div>

              {distSubmitted ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="rounded-2xl border border-[#D4A853]/35 bg-[#080706]/80 p-6"
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#D4A853]/45 bg-[#D4A853]/15 text-[#D4A853]">
                      <svg
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        className="h-4 w-4"
                        aria-hidden="true"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.704 5.29a1 1 0 0 1 .006 1.414l-7.25 7.3a1 1 0 0 1-1.42 0l-3.75-3.78a1 1 0 1 1 1.42-1.41l3.04 3.066 6.54-6.584a1 1 0 0 1 1.414-.006Z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </span>
                    <div>
                      <p className="font-display text-xl font-semibold text-[#F4EFE6]">
                        {distSubmitted.popupBlocked
                          ? 'Open WhatsApp to Complete Enquiry'
                          : 'WhatsApp Opened for Your Enquiry'}
                      </p>
                      <p className="font-sans-ui text-xs text-[#D4A853]">
                        {distSubmitted.popupBlocked
                          ? 'Popup was blocked by your browser — use the button below'
                          : 'Review your pre-filled details in WhatsApp and press Send'}
                      </p>
                    </div>
                  </div>

                  <p className="font-sans-ui mt-4 text-sm leading-relaxed text-[#A89F91]">
                    Thank you,{' '}
                    <span className="font-medium text-[#F4EFE6]">
                      {distSubmitted.name}
                    </span>
                    . Your distributor enquiry for{' '}
                    <span className="font-medium text-[#F4EFE6]">
                      {distSubmitted.businessName}
                    </span>{' '}
                    ({distSubmitted.district}) is ready to send to{' '}
                    <span className="font-medium text-[#F4EFE6]">
                      +91 96061 35280
                    </span>{' '}
                    on WhatsApp.
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <a
                      href={distSubmitted.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-sans-ui inline-flex items-center justify-center rounded-full bg-[#D4A853] px-5 py-2.5 text-xs font-semibold tracking-[0.16em] text-[#080706] uppercase transition-colors hover:bg-[#e1b968] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853]"
                    >
                      {distSubmitted.popupBlocked
                        ? 'Open WhatsApp Manually'
                        : 'Open WhatsApp Again'}
                    </a>
                    <button
                      type="button"
                      onClick={resetDistributorForm}
                      className="font-sans-ui inline-flex items-center justify-center rounded-full border border-[#D4A853]/50 bg-transparent px-5 py-2.5 text-xs font-semibold tracking-[0.16em] text-[#D4A853] uppercase transition-colors hover:bg-[#D4A853]/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853]"
                    >
                      Send Another Enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleDistributorSubmit}
                  noValidate
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="dist-name"
                        className="font-sans-ui mb-1.5 block text-xs font-medium tracking-[0.08em] text-[#F4EFE6]/90 uppercase"
                      >
                        Name <span className="text-[#D4A853]">*</span>
                      </label>
                      <input
                        id="dist-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        placeholder="Your full name"
                        value={distValues.name}
                        onChange={(e) =>
                          handleDistributorChange('name', e.target.value)
                        }
                        aria-invalid={Boolean(distErrors.name)}
                        aria-describedby={
                          distErrors.name ? 'dist-name-error' : undefined
                        }
                        className={getFieldClasses(Boolean(distErrors.name))}
                      />
                      {distErrors.name && (
                        <p
                          id="dist-name-error"
                          role="alert"
                          className="font-sans-ui mt-1.5 text-xs text-[#E86A7D]"
                        >
                          {distErrors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="dist-business"
                        className="font-sans-ui mb-1.5 block text-xs font-medium tracking-[0.08em] text-[#F4EFE6]/90 uppercase"
                      >
                        Business Name <span className="text-[#D4A853]">*</span>
                      </label>
                      <input
                        id="dist-business"
                        name="businessName"
                        type="text"
                        autoComplete="organization"
                        placeholder="Firm or agency name"
                        value={distValues.businessName}
                        onChange={(e) =>
                          handleDistributorChange(
                            'businessName',
                            e.target.value,
                          )
                        }
                        aria-invalid={Boolean(distErrors.businessName)}
                        aria-describedby={
                          distErrors.businessName
                            ? 'dist-business-error'
                            : undefined
                        }
                        className={getFieldClasses(
                          Boolean(distErrors.businessName),
                        )}
                      />
                      {distErrors.businessName && (
                        <p
                          id="dist-business-error"
                          role="alert"
                          className="font-sans-ui mt-1.5 text-xs text-[#E86A7D]"
                        >
                          {distErrors.businessName}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="dist-phone"
                        className="font-sans-ui mb-1.5 block text-xs font-medium tracking-[0.08em] text-[#F4EFE6]/90 uppercase"
                      >
                        Phone Number <span className="text-[#D4A853]">*</span>
                      </label>
                      <input
                        id="dist-phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        inputMode="tel"
                        placeholder="10-digit mobile number"
                        value={distValues.phone}
                        onChange={(e) =>
                          handleDistributorChange('phone', e.target.value)
                        }
                        aria-invalid={Boolean(distErrors.phone)}
                        aria-describedby={
                          distErrors.phone ? 'dist-phone-error' : undefined
                        }
                        className={getFieldClasses(Boolean(distErrors.phone))}
                      />
                      {distErrors.phone && (
                        <p
                          id="dist-phone-error"
                          role="alert"
                          className="font-sans-ui mt-1.5 text-xs text-[#E86A7D]"
                        >
                          {distErrors.phone}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="dist-district"
                        className="font-sans-ui mb-1.5 block text-xs font-medium tracking-[0.08em] text-[#F4EFE6]/90 uppercase"
                      >
                        District <span className="text-[#D4A853]">*</span>
                      </label>
                      <input
                        id="dist-district"
                        name="district"
                        type="text"
                        placeholder="e.g., Shivamogga, Mysuru, Bengaluru"
                        value={distValues.district}
                        onChange={(e) =>
                          handleDistributorChange('district', e.target.value)
                        }
                        aria-invalid={Boolean(distErrors.district)}
                        aria-describedby={
                          distErrors.district
                            ? 'dist-district-error'
                            : undefined
                        }
                        className={getFieldClasses(Boolean(distErrors.district))}
                      />
                      {distErrors.district && (
                        <p
                          id="dist-district-error"
                          role="alert"
                          className="font-sans-ui mt-1.5 text-xs text-[#E86A7D]"
                        >
                          {distErrors.district}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="dist-experience"
                      className="font-sans-ui mb-1.5 block text-xs font-medium tracking-[0.08em] text-[#F4EFE6]/90 uppercase"
                    >
                      Distribution Experience{' '}
                      <span className="text-[#D4A853]">*</span>
                    </label>
                    <textarea
                      id="dist-experience"
                      name="experience"
                      rows={3}
                      placeholder="Years in FMCG distribution, current brands handled, and retail reach"
                      value={distValues.experience}
                      onChange={(e) =>
                        handleDistributorChange('experience', e.target.value)
                      }
                      aria-invalid={Boolean(distErrors.experience)}
                      aria-describedby={
                        distErrors.experience
                          ? 'dist-experience-error'
                          : undefined
                      }
                      className={getFieldClasses(Boolean(distErrors.experience))}
                    />
                    {distErrors.experience && (
                      <p
                        id="dist-experience-error"
                        role="alert"
                        className="font-sans-ui mt-1.5 text-xs text-[#E86A7D]"
                      >
                        {distErrors.experience}
                      </p>
                    )}
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="font-sans-ui inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#D4A853] px-6 py-3.5 text-xs font-semibold tracking-[0.18em] text-[#080706] uppercase transition-all hover:bg-[#e1b968] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853] sm:w-auto"
                    >
                      Enquire via WhatsApp
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Panel 2 — Join Our Sales Team */}
          <div
            data-recruit-panel
            className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#F4EFE6]/12 bg-[#12100E] p-5 shadow-[0_24px_70px_rgba(0,0,0,0.55)] sm:p-8"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 left-0 h-px bg-gradient-to-r from-transparent via-[#D4A853]/35 to-transparent"
            />

            <div>
              <div className="mb-6 flex items-start justify-between gap-4 border-b border-[#F4EFE6]/10 pb-5">
                <div>
                  <span className="font-sans-ui text-[10px] font-semibold tracking-[0.26em] text-[#D4A853] uppercase">
                    02 · Field Sales Careers
                  </span>
                  <h3 className="font-display mt-1.5 text-2xl font-semibold tracking-tight text-[#F4EFE6] sm:text-[30px]">
                    Join Our Sales Team
                  </h3>
                  <p className="font-sans-ui mt-1.5 text-xs leading-relaxed text-[#A89F91] sm:text-sm">
                    For driven territory executives and FMCG sales professionals
                    looking to build retail presence across Karnataka.
                  </p>
                </div>
              </div>

              {salesSubmitted ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="rounded-2xl border border-[#D4A853]/35 bg-[#080706]/80 p-6"
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#D4A853]/45 bg-[#D4A853]/15 text-[#D4A853]">
                      <svg
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        className="h-4 w-4"
                        aria-hidden="true"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.704 5.29a1 1 0 0 1 .006 1.414l-7.25 7.3a1 1 0 0 1-1.42 0l-3.75-3.78a1 1 0 1 1 1.42-1.41l3.04 3.066 6.54-6.584a1 1 0 0 1 1.414-.006Z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </span>
                    <div>
                      <p className="font-display text-xl font-semibold text-[#F4EFE6]">
                        {salesSubmitted.popupBlocked
                          ? 'Open WhatsApp to Complete Application'
                          : 'WhatsApp Opened for Your Application'}
                      </p>
                      <p className="font-sans-ui text-xs text-[#D4A853]">
                        {salesSubmitted.popupBlocked
                          ? 'Popup was blocked by your browser — use the button below'
                          : 'Review your pre-filled details in WhatsApp and press Send'}
                      </p>
                    </div>
                  </div>

                  <p className="font-sans-ui mt-4 text-sm leading-relaxed text-[#A89F91]">
                    Thank you,{' '}
                    <span className="font-medium text-[#F4EFE6]">
                      {salesSubmitted.name}
                    </span>
                    . Your sales team application for{' '}
                    <span className="font-medium text-[#F4EFE6]">
                      {salesSubmitted.preferredDistrict}
                    </span>{' '}
                    is ready to send to{' '}
                    <span className="font-medium text-[#F4EFE6]">
                      +91 96061 35280
                    </span>{' '}
                    on WhatsApp.
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <a
                      href={salesSubmitted.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-sans-ui inline-flex items-center justify-center rounded-full bg-[#D4A853] px-5 py-2.5 text-xs font-semibold tracking-[0.16em] text-[#080706] uppercase transition-colors hover:bg-[#e1b968] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853]"
                    >
                      {salesSubmitted.popupBlocked
                        ? 'Open WhatsApp Manually'
                        : 'Open WhatsApp Again'}
                    </a>
                    <button
                      type="button"
                      onClick={resetSalesForm}
                      className="font-sans-ui inline-flex items-center justify-center rounded-full border border-[#D4A853]/50 bg-transparent px-5 py-2.5 text-xs font-semibold tracking-[0.16em] text-[#D4A853] uppercase transition-colors hover:bg-[#D4A853]/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853]"
                    >
                      Send Another Application
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSalesSubmit}
                  noValidate
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="sales-name"
                        className="font-sans-ui mb-1.5 block text-xs font-medium tracking-[0.08em] text-[#F4EFE6]/90 uppercase"
                      >
                        Name <span className="text-[#D4A853]">*</span>
                      </label>
                      <input
                        id="sales-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        placeholder="Your full name"
                        value={salesValues.name}
                        onChange={(e) =>
                          handleSalesChange('name', e.target.value)
                        }
                        aria-invalid={Boolean(salesErrors.name)}
                        aria-describedby={
                          salesErrors.name ? 'sales-name-error' : undefined
                        }
                        className={getFieldClasses(Boolean(salesErrors.name))}
                      />
                      {salesErrors.name && (
                        <p
                          id="sales-name-error"
                          role="alert"
                          className="font-sans-ui mt-1.5 text-xs text-[#E86A7D]"
                        >
                          {salesErrors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="sales-phone"
                        className="font-sans-ui mb-1.5 block text-xs font-medium tracking-[0.08em] text-[#F4EFE6]/90 uppercase"
                      >
                        Phone Number <span className="text-[#D4A853]">*</span>
                      </label>
                      <input
                        id="sales-phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        inputMode="tel"
                        placeholder="10-digit mobile number"
                        value={salesValues.phone}
                        onChange={(e) =>
                          handleSalesChange('phone', e.target.value)
                        }
                        aria-invalid={Boolean(salesErrors.phone)}
                        aria-describedby={
                          salesErrors.phone ? 'sales-phone-error' : undefined
                        }
                        className={getFieldClasses(Boolean(salesErrors.phone))}
                      />
                      {salesErrors.phone && (
                        <p
                          id="sales-phone-error"
                          role="alert"
                          className="font-sans-ui mt-1.5 text-xs text-[#E86A7D]"
                        >
                          {salesErrors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="sales-district"
                      className="font-sans-ui mb-1.5 block text-xs font-medium tracking-[0.08em] text-[#F4EFE6]/90 uppercase"
                    >
                      Preferred District{' '}
                      <span className="text-[#D4A853]">*</span>
                    </label>
                    <input
                      id="sales-district"
                      name="preferredDistrict"
                      type="text"
                      placeholder="e.g., Hassan, Dakshina Kannada, Hubballi-Dharwad"
                      value={salesValues.preferredDistrict}
                      onChange={(e) =>
                        handleSalesChange('preferredDistrict', e.target.value)
                      }
                      aria-invalid={Boolean(salesErrors.preferredDistrict)}
                      aria-describedby={
                        salesErrors.preferredDistrict
                          ? 'sales-district-error'
                          : undefined
                      }
                      className={getFieldClasses(
                        Boolean(salesErrors.preferredDistrict),
                      )}
                    />
                    {salesErrors.preferredDistrict && (
                      <p
                        id="sales-district-error"
                        role="alert"
                        className="font-sans-ui mt-1.5 text-xs text-[#E86A7D]"
                      >
                        {salesErrors.preferredDistrict}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="sales-experience"
                      className="font-sans-ui mb-1.5 block text-xs font-medium tracking-[0.08em] text-[#F4EFE6]/90 uppercase"
                    >
                      Experience <span className="text-[#D4A853]">*</span>
                    </label>
                    <textarea
                      id="sales-experience"
                      name="experience"
                      rows={3}
                      placeholder="Years in FMCG or retail sales, territories covered, and key achievements"
                      value={salesValues.experience}
                      onChange={(e) =>
                        handleSalesChange('experience', e.target.value)
                      }
                      aria-invalid={Boolean(salesErrors.experience)}
                      aria-describedby={
                        salesErrors.experience
                          ? 'sales-experience-error'
                          : undefined
                      }
                      className={getFieldClasses(
                        Boolean(salesErrors.experience),
                      )}
                    />
                    {salesErrors.experience && (
                      <p
                        id="sales-experience-error"
                        role="alert"
                        className="font-sans-ui mt-1.5 text-xs text-[#E86A7D]"
                      >
                        {salesErrors.experience}
                      </p>
                    )}
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="font-sans-ui inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#D4A853]/70 bg-[#D4A853]/12 px-6 py-3.5 text-xs font-semibold tracking-[0.18em] text-[#D4A853] uppercase transition-all hover:bg-[#D4A853] hover:text-[#080706] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853] sm:w-auto"
                    >
                      Apply via WhatsApp
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
