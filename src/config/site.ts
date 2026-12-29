const siteDomain = (import.meta.env.PUBLIC_SITE_URL || 'https://example.ca').replace(/\/+$/, '');
const contactEmail = import.meta.env.PUBLIC_CONTACT_EMAIL || 'estimates@example.ca';
const privacyEmail = import.meta.env.PUBLIC_PRIVACY_EMAIL || 'privacy@example.ca';

export const CITY_NAMES = ['West Kelowna', 'Kelowna', 'Lake Country', 'Peachland'] as const;
export type CityName = (typeof CITY_NAMES)[number];

export const SERVICE_OPTIONS = [
  { id: 'vinyl-plank-flooring', label: 'Luxury Vinyl Plank (Floating SPC or Glue-Down)' },
  { id: 'hardwood-laminate-flooring', label: 'Engineered Hardwood or Laminate Flooring' },
  { id: 'condo-strata-flooring', label: 'Condo and Strata Acoustic Flooring' },
  { id: 'carpet-tile-installation', label: 'Modular Carpet Tile Installation' },
  { id: 'baseboards-door-window-trim', label: 'Baseboards, Door, and Window Trim' },
  { id: 'interior-refresh-painting', label: 'Turnkey Interior Refresh and Painting' },
  { id: 'vinyl-decking-replacement', label: 'Waterproof Vinyl Decking Replacement' },
] as const;

export const SERVICE_LABELS = [
  SERVICE_OPTIONS[0].label,
  SERVICE_OPTIONS[1].label,
  SERVICE_OPTIONS[2].label,
  SERVICE_OPTIONS[3].label,
  SERVICE_OPTIONS[4].label,
  SERVICE_OPTIONS[5].label,
  SERVICE_OPTIONS[6].label,
] as const;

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
    { slug: 'kelowna', name: 'Kelowna' },
    { slug: 'west-kelowna', name: 'West Kelowna' },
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
