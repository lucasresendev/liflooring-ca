const siteDomain = (import.meta.env.PUBLIC_SITE_URL || 'https://example.ca').replace(/\/+$/, '');
const contactEmail = import.meta.env.PUBLIC_CONTACT_EMAIL || 'estimates@example.ca';
const privacyEmail = import.meta.env.PUBLIC_PRIVACY_EMAIL || 'privacy@example.ca';

export const SITE = {
  brandName: 'L&I Flooring Services',
  shortName: 'L&I Flooring',
  legalFounder: 'Lucas Diniz Inácio',
  domain: siteDomain,
  email: contactEmail,
  privacyEmail,
  phoneDisplay: '+1 236-338-3694',
  phoneHref: 'tel:+12363383694',
  smsHref: 'sms:+12363383694',
  city: 'West Kelowna',
  province: 'BC',
  postalCode: 'V4T 2J3',
  country: 'CA',
  businessHours: 'Mon-Sat, 8:00 AM - 6:00 PM',
  responseSla: 'We reply personally within 1 business day (often same day).',
  sameAs: [] as string[],
  warrantyLabel: '1-Year Written Workmanship Warranty',
  serviceAreas: [
    { slug: 'west-kelowna', name: 'West Kelowna' },
    { slug: 'kelowna', name: 'Kelowna' },
    { slug: 'lake-country', name: 'Lake Country' },
    { slug: 'peachland', name: 'Peachland' },
  ] as const,
  credentials: [
    {
      label: 'WorkSafeBC Registered',
      detail: 'Clearance letter available upon request',
    },
    {
      label: 'Commercial Liability Insured',
      detail: 'Protected residential and commercial work',
    },
    {
      label: 'Okanagan ICBL Licensed',
      detail: 'Inter-Community Business Licence across Central Okanagan',
    },
    {
      label: '1-Year Workmanship Warranty',
      detail: 'Backed in writing on every installation',
    },
  ] as const,
} as const;
