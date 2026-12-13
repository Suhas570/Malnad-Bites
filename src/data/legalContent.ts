export type LegalDocId =
  | 'privacy-policy'
  | 'terms'
  | 'cookie-policy'
  | 'disclaimer'
  | 'contact';

export const LEGAL_DOC_IDS: readonly LegalDocId[] = [
  'privacy-policy',
  'terms',
  'cookie-policy',
  'disclaimer',
  'contact',
] as const;

export function isLegalDocId(value: string): value is LegalDocId {
  return (LEGAL_DOC_IDS as readonly string[]).includes(value);
}

export interface LegalDocumentSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface LegalContactEntry {
  label: string;
  value: string;
  href?: string;
  helper?: string;
}

export interface LegalDocument {
  id: LegalDocId;
  shortLabel: string;
  title: string;
  subtitle: string;
  lastUpdated: string;
  reviewNotice: string;
  sections: LegalDocumentSection[];
  contactEntries?: LegalContactEntry[];
}

export const WHATSAPP_ENQUIRY_DISPLAY = '+91 96061 35280';
export const WHATSAPP_ENQUIRY_URL = 'https://wa.me/919606135280';

const PRE_LAUNCH_REVIEW_NOTICE =
  'Pre-Launch Review Notice: This document is a draft prepared to reflect the current technical behaviour of this website. Before public launch, the business owner and/or a qualified legal professional must review, complete all [CONFIRM BEFORE LAUNCH: ...] fields, and verify applicability of relevant Indian laws (including the Digital Personal Data Protection Act, Information Technology Rules, and FSSAI packaging/labelling regulations). Publishing these pages does not by itself guarantee legal compliance.';

export const LEGAL_DOCUMENTS: Record<LegalDocId, LegalDocument> = {
  'privacy-policy': {
    id: 'privacy-policy',
    shortLabel: 'Privacy Policy',
    title: 'Privacy Policy',
    subtitle:
      'How this informational website handles visitor data, WhatsApp enquiries, and third-party web services.',
    lastUpdated: '[CONFIRM BEFORE LAUNCH: Effective / Last Updated Date]',
    reviewNotice: PRE_LAUNCH_REVIEW_NOTICE,
    sections: [
      {
        heading: '1. Overview & Website Architecture',
        paragraphs: [
          'This website is operated for Malnad Bites & Delights ([CONFIRM BEFORE LAUNCH: Registered Legal Entity Name]), located at [CONFIRM BEFORE LAUNCH: Registered Business Address].',
          'This is a static informational website designed to showcase Malnad Bites & Delights products and connect prospective distributors and sales representatives with our team. The website does not offer user accounts, online checkout, backend databases, or server-side storage of form submissions.',
        ],
      },
      {
        heading: '2. Information Submitted via WhatsApp Enquiry Forms',
        paragraphs: [
          'Our website includes two optional enquiry forms in the Distributors & Sales Team section:',
        ],
        bullets: [
          'Distributor Enquiry Form: asks for your Name, Business Name, Phone Number, District, and Distribution Experience.',
          'Sales Team Application Form: asks for your Name, Phone Number, Preferred District, and Sales Experience.',
        ],
      },
      {
        heading: '3. How Form Submissions Are Processed',
        paragraphs: [
          'When you click Submit on either form, your browser validates the entered fields locally on your device, formats them into a pre-filled WhatsApp message addressed to our WhatsApp Business enquiry number (+91 96061 35280 via https://wa.me/919606135280), and opens WhatsApp in a new browser tab or app window.',
          'No form data is stored on this website or transmitted to any server controlled by this site. Nothing is sent to Malnad Bites & Delights unless and until you actively choose to press Send inside WhatsApp.',
          'Once you send the message on WhatsApp, your details are transmitted through WhatsApp (operated by Meta Platforms) subject to WhatsApp’s own Privacy Policy and Terms of Service. Malnad Bites & Delights receives and uses that information strictly to review, evaluate, and respond to your distributor enquiry or sales team application.',
        ],
      },
      {
        heading: '4. Third-Party Services & Infrastructure',
        paragraphs: [
          'Although this website does not run its own backend database, loading the site in your browser involves standard third-party web infrastructure:',
        ],
        bullets: [
          'Google Fonts (fonts.googleapis.com and fonts.gstatic.com): Used to load the Cormorant Garamond and Plus Jakarta Sans typefaces. When your browser requests these font files, Google may receive standard HTTP request metadata such as your IP address, browser user-agent, and referrer.',
          'Web Hosting Access Logs: The web hosting provider serving these static files may automatically record standard server access logs (such as IP address, timestamp, requested URL, and user-agent) for security, reliability, and network diagnostics.',
          'WhatsApp (Meta Platforms): Accessed only when you intentionally click a WhatsApp link or submit one of the enquiry forms.',
        ],
      },
      {
        heading: '5. No Analytics or Advertising Trackers',
        paragraphs: [
          'This website does not currently run third-party analytics scripts (such as Google Analytics), advertising pixels, social media tracking scripts, or first-party tracking cookies. If analytics or marketing tools are added in the future, this Privacy Policy and the Cookie Policy will be updated prior to activation.',
        ],
      },
      {
        heading: '6. Data Retention & Your Rights',
        paragraphs: [
          'Because this website does not store form submissions, any details you send via WhatsApp are retained in our WhatsApp business communications for [CONFIRM BEFORE LAUNCH: Data Retention Period], or as required to respond to your enquiry and meet applicable legal obligations.',
          'You may request access to, correction of, or deletion of personal details you have shared with us via WhatsApp by contacting us at [CONFIRM BEFORE LAUNCH: Official Contact Email] or via our designated contact: [CONFIRM BEFORE LAUNCH: Privacy/Grievance Contact Details].',
        ],
      },
      {
        heading: '7. Business & Regulatory Details',
        paragraphs: [
          'Business Entity: [CONFIRM BEFORE LAUNCH: Registered Legal Entity Name]',
          'Registered Address: [CONFIRM BEFORE LAUNCH: Registered Business Address]',
          'Registrations: [CONFIRM BEFORE LAUNCH: FSSAI / GST Registration Details, if applicable]',
        ],
      },
    ],
  },

  terms: {
    id: 'terms',
    shortLabel: 'Terms & Conditions',
    title: 'Terms & Conditions',
    subtitle:
      'Conditions governing access to and use of the Malnad Bites & Delights informational website.',
    lastUpdated: '[CONFIRM BEFORE LAUNCH: Effective / Last Updated Date]',
    reviewNotice: PRE_LAUNCH_REVIEW_NOTICE,
    sections: [
      {
        heading: '1. Acceptance of Terms',
        paragraphs: [
          'By accessing or browsing this website operated for Malnad Bites & Delights ([CONFIRM BEFORE LAUNCH: Registered Legal Entity Name]), you agree to these Terms & Conditions. If you do not agree, please discontinue use of the website.',
        ],
      },
      {
        heading: '2. Informational Use Only',
        paragraphs: [
          'This website is provided for general product information, brand storytelling, and facilitating distributor and sales-team enquiries. You agree to use the website only for lawful purposes and not to attempt to disrupt, reverse-engineer, scrape maliciously, or misuse its content or infrastructure.',
        ],
      },
      {
        heading: '3. Intellectual Property',
        paragraphs: [
          'All brand names, logos, taglines (including “Malnad Bites & Delights” and “The Mother Of Good Taste”), product packaging photography, visual assets, copywriting, and website design elements displayed on this site are owned by or licensed to [CONFIRM BEFORE LAUNCH: Registered Legal Entity Name] and are protected under applicable intellectual property laws.',
          'You may not copy, reproduce, redistribute, modify, or commercially exploit any brand assets or product imagery from this site without prior written permission.',
        ],
      },
      {
        heading: '4. Distributor & Sales Team Enquiries',
        paragraphs: [
          'Submitting a Distributor Enquiry or Sales Team Application through the website’s WhatsApp enquiry forms is strictly an expression of interest and is non-binding.',
          'Neither submitting an enquiry nor exchanging messages on WhatsApp constitutes a distributor appointment, agency, franchise, partnership, employment offer, or binding commercial agreement. Any business or employment relationship is subject to separate verification and formal written agreement.',
        ],
      },
      {
        heading: '5. Third-Party Links & External Platforms',
        paragraphs: [
          'This website contains links that open WhatsApp (https://wa.me/919606135280) and loads typography from Google Fonts. Malnad Bites & Delights does not control and is not responsible for the availability, security, content, or privacy practices of third-party platforms.',
        ],
      },
      {
        heading: '6. Limitation of Liability',
        paragraphs: [
          'This website is provided on an “as is” and “as available” basis without warranties of any kind, whether express or implied. To the fullest extent permitted by applicable law, [CONFIRM BEFORE LAUNCH: Registered Legal Entity Name] shall not be liable for any indirect, incidental, or consequential damages arising from your use of, or inability to use, this website.',
        ],
      },
      {
        heading: '7. Changes, Governing Law & Jurisdiction',
        paragraphs: [
          'We may update these Terms & Conditions from time to time by posting a revised version on this website.',
          'These Terms & Conditions are governed by the laws of India, and any disputes arising in connection with this website shall be subject to the jurisdiction of [CONFIRM BEFORE LAUNCH: Governing Jurisdiction / Courts].',
        ],
      },
    ],
  },

  'cookie-policy': {
    id: 'cookie-policy',
    shortLabel: 'Cookie Policy',
    title: 'Cookie Policy',
    subtitle:
      'Transparent disclosure of cookie and browser storage usage on this website.',
    lastUpdated: '[CONFIRM BEFORE LAUNCH: Effective / Last Updated Date]',
    reviewNotice: PRE_LAUNCH_REVIEW_NOTICE,
    sections: [
      {
        heading: '1. No First-Party Tracking Cookies or Storage',
        paragraphs: [
          'This Malnad Bites & Delights website does not set first-party advertising, analytics, or behavioural tracking cookies.',
          'Furthermore, this website does not use browser localStorage or sessionStorage to track visitors, build user profiles, or persist personal enquiry data.',
        ],
      },
      {
        heading: '2. External Services & Infrastructure',
        paragraphs: [
          'While our website code does not set tracking cookies, external services that your browser interacts with may operate under their own technical and privacy policies:',
        ],
        bullets: [
          'WhatsApp (Meta Platforms): When you click a WhatsApp enquiry link or submit an enquiry form, you leave this site for WhatsApp, which sets and manages cookies or app identifiers under WhatsApp’s own policies.',
          'Web Hosting & Font Delivery (Google Fonts): Your browser connects to our hosting infrastructure and Google Fonts (fonts.googleapis.com / fonts.gstatic.com) to load site assets and fonts. Any technical headers, caching, or cookies handled by those providers are governed by their respective policies.',
        ],
      },
      {
        heading: '3. Managing Cookies in Your Browser',
        paragraphs: [
          'You can view, restrict, block, or delete cookies at any time through your web browser’s privacy and security settings (for example, in Chrome, Safari, Edge, or Firefox). Because this website does not rely on tracking or login cookies, blocking third-party cookies will not affect your ability to browse our products.',
        ],
      },
      {
        heading: '4. Policy Updates',
        paragraphs: [
          'If we introduce analytics, embedded media, or other features that use cookies in the future, we will update this Cookie Policy and implement any required notice or consent mechanisms before enabling them.',
        ],
      },
    ],
  },

  disclaimer: {
    id: 'disclaimer',
    shortLabel: 'Disclaimer',
    title: 'Disclaimer',
    subtitle:
      'Important notes regarding product visuals, physical pack labelling, availability, and upcoming releases.',
    lastUpdated: '[CONFIRM BEFORE LAUNCH: Effective / Last Updated Date]',
    reviewNotice: PRE_LAUNCH_REVIEW_NOTICE,
    sections: [
      {
        heading: '1. Product Photography & Visual Presentation',
        paragraphs: [
          'Product photographs, studio renders, and illustrative animations featured on this website are presented for visual and promotional purposes only. Lighting, screen calibration, and artistic presentation may cause minor visual differences compared to the physical product.',
          'The actual physical product packaging — including printed net weight, complete ingredient list, nutritional information, allergen declarations, manufacturing/expiry dates, batch number, and MRP — always governs over any visual or descriptive summary shown on this website.',
        ],
      },
      {
        heading: '2. Allergens & Dietary Verification',
        paragraphs: [
          'Website descriptions are general summaries and do not substitute for reading the product label. Consumers with food allergies, intolerances, or specific dietary requirements should always inspect the physical pack carefully before consumption.',
        ],
      },
      {
        heading: '3. Regional Product Availability',
        paragraphs: [
          'Availability of individual flavours, pack sizes, and ranges varies by district, retail outlet, and regional distributor stock. Displaying a product on this website does not guarantee immediate stock availability in every location.',
        ],
      },
      {
        heading: '4. Upcoming Products',
        paragraphs: [
          'Products listed in the Upcoming Products section represent planned or in-development additions to the Malnad Bites & Delights range. Recipes, pack formats, naming, pricing, and release timelines are indicative and subject to change or cancellation without prior notice.',
        ],
      },
      {
        heading: '5. Regulatory Information',
        paragraphs: [
          'Business Entity: [CONFIRM BEFORE LAUNCH: Registered Legal Entity Name]',
          'Registrations: [CONFIRM BEFORE LAUNCH: FSSAI / GST Registration Details, if applicable]',
        ],
      },
    ],
  },

  contact: {
    id: 'contact',
    shortLabel: 'Contact Information',
    title: 'Contact Information',
    subtitle:
      'Verified WhatsApp enquiry channel and business contact details for Malnad Bites & Delights.',
    lastUpdated: '[CONFIRM BEFORE LAUNCH: Effective / Last Updated Date]',
    reviewNotice: PRE_LAUNCH_REVIEW_NOTICE,
    contactEntries: [
      {
        label: 'WhatsApp Business (Distributor & Sales Enquiries)',
        value: WHATSAPP_ENQUIRY_DISPLAY,
        href: WHATSAPP_ENQUIRY_URL,
        helper:
          'Verified enquiry channel used by the Distributor Enquiry and Sales Team Application forms on this website.',
      },
      {
        label: 'Official Business / Legal Entity Name',
        value: '[CONFIRM BEFORE LAUNCH: Registered Legal Entity Name]',
      },
      {
        label: 'Registered Office / Manufacturing Address',
        value: '[CONFIRM BEFORE LAUNCH: Registered Business Address]',
      },
      {
        label: 'Official Email Address',
        value: '[CONFIRM BEFORE LAUNCH: Official Contact Email]',
      },
      {
        label: 'Customer Care Hours',
        value: '[CONFIRM BEFORE LAUNCH: Customer Care Hours]',
      },
      {
        label: 'FSSAI / GST Registration Details',
        value:
          '[CONFIRM BEFORE LAUNCH: FSSAI / GST Registration Details, if applicable]',
      },
      {
        label: 'Privacy / Grievance Contact',
        value: '[CONFIRM BEFORE LAUNCH: Privacy/Grievance Contact Details]',
      },
    ],
    sections: [
      {
        heading: 'Distributor & Field Sales Enquiries',
        paragraphs: [
          'For regional distribution partnerships or sales-team applications across Karnataka, you can use the structured enquiry forms in the Distributors section of this website or message us directly on WhatsApp at +91 96061 35280.',
        ],
      },
      {
        heading: 'Before Public Launch',
        paragraphs: [
          'Please verify and replace all [CONFIRM BEFORE LAUNCH: ...] fields above with official, accurate business details prior to publishing the website to the public.',
        ],
      },
    ],
  },
};

export const LEGAL_DOC_LIST: LegalDocument[] = LEGAL_DOC_IDS.map(
  (id) => LEGAL_DOCUMENTS[id],
);
