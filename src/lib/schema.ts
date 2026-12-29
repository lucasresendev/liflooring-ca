import type {
  BreadcrumbList,
  CreativeWork,
  FAQPage,
  Graph,
  HomeAndConstructionBusiness,
  Service,
  WebSite,
  WithContext,
} from 'schema-dts';
import { SITE } from '../config/site';

export const BUSINESS_ID = `${SITE.domain}/#business`;
export const WEBSITE_ID = `${SITE.domain}/#website`;

export interface BusinessSchemaOptions {
  logoUrl?: string;
  imageUrl?: string;
}

export function buildWebsiteSchema(): WithContext<WebSite> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: `${SITE.domain}/`,
    name: SITE.brandName,
    inLanguage: 'en-CA',
    publisher: {
      '@id': BUSINESS_ID,
    },
  };
}

export function buildBusinessSchema(
  options: BusinessSchemaOptions = {},
): WithContext<HomeAndConstructionBusiness> {
  // Intentionally omits streetAddress (SAB), aggregateRating, and review (Google self-serving policy).
  return {
    '@context': 'https://schema.org',
    '@type': 'HomeAndConstructionBusiness',
    '@id': BUSINESS_ID,
    name: SITE.brandName,
    url: `${SITE.domain}/`,
    telephone: SITE.phoneDisplay,
    email: SITE.email,
    priceRange: '$$',
    founder: {
      '@type': 'Person',
      name: SITE.legalFounder,
    },
    ...(options.logoUrl ? { logo: options.logoUrl } : {}),
    ...(options.imageUrl ? { image: options.imageUrl } : {}),
    description:
      'Mobile flooring showroom and installation contractor serving Kelowna, West Kelowna, Lake Country, and Peachland, BC. Specializing in luxury vinyl plank, engineered hardwood, laminate, condo and strata acoustic flooring, carpet tile, baseboards, door and window trim, interior refresh, and waterproof vinyl decking.',
    knowsAbout: [
      'Luxury Vinyl Plank Installation',
      'SPC Rigid-Core Flooring',
      'Engineered Hardwood Flooring',
      'Laminate Flooring Installation',
      'Modular Carpet Tile Installation',
      'Baseboards, Door, and Window Trim Carpentry',
      'Turnkey Interior Refresh and Painting',
      'Waterproof Vinyl Decking Replacement',
      'WorkSafeBC Safe Renovation Practices',
      'BC Building Code Acoustic Underlayment Standards',
    ],
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '08:00',
        closes: '18:00',
      },
    ],
    address: {
      '@type': 'PostalAddress',
      addressLocality: SITE.city,
      addressRegion: SITE.province,
      postalCode: SITE.postalCode,
      addressCountry: SITE.country,
    },
    areaServed: SITE.serviceAreas.map((area) => ({
      '@type': 'City',
      name: `${area.name}, BC`,
    })),
    ...(SITE.sameAs.length > 0 ? { sameAs: [...SITE.sameAs] } : {}),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Flooring, Finish Carpentry, Interior Refresh, and Vinyl Decking Services',
      itemListElement: [
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Luxury Vinyl Plank Installation (Floating SPC and Glue-Down)',
            serviceType: 'Flooring Installation',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Engineered Hardwood and Laminate Flooring Installation',
            serviceType: 'Flooring Installation',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Condo and Strata Acoustic Flooring Installation',
            serviceType: 'Condo Flooring Installation',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Modular Carpet Tile Installation',
            serviceType: 'Carpet Installation',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Baseboard, Door, and Window Trim Installation',
            serviceType: 'Finish Carpentry',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Turnkey Interior Refresh (Flooring, Trim, and Painting)',
            serviceType: 'Interior Renovation',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Waterproof Vinyl Decking Replacement',
            serviceType: 'Deck Waterproofing',
          },
        },
      ],
    },
  };
}

export function buildServiceSchema(params: {
  name: string;
  description: string;
  url: string;
  serviceType: string;
  city?: string;
}): WithContext<Service> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: params.name,
    description: params.description,
    url: params.url,
    serviceType: params.serviceType,
    provider: {
      '@type': 'HomeAndConstructionBusiness',
      '@id': BUSINESS_ID,
      name: SITE.brandName,
    },
    areaServed: params.city
      ? [{ '@type': 'City', name: `${params.city}, BC` }]
      : SITE.serviceAreas.map((area) => ({
          '@type': 'City',
          name: `${area.name}, BC`,
        })),
  };
}

export function buildFaqSchema(
  items: readonly { question: string; answer: string }[],
): WithContext<FAQPage> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export function buildProjectSchema(params: {
  name: string;
  description: string;
  url: string;
  image: string;
  city: string;
  neighbourhood: string;
  material: string;
}): WithContext<CreativeWork> {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: params.name,
    description: params.description,
    url: params.url,
    image: params.image,
    creator: {
      '@type': 'HomeAndConstructionBusiness',
      '@id': BUSINESS_ID,
      name: SITE.brandName,
    },
    locationCreated: {
      '@type': 'Place',
      name: `${params.neighbourhood}, ${params.city}, BC`,
    },
    material: params.material,
  };
}

export interface BreadcrumbItem {
  label: string;
  href: string;
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]): WithContext<BreadcrumbList> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      item: item.href.startsWith('http') ? item.href : `${SITE.domain}${item.href}`,
    })),
  };
}

export type SchemaNode =
  | WithContext<WebSite>
  | WithContext<HomeAndConstructionBusiness>
  | WithContext<Service>
  | WithContext<FAQPage>
  | WithContext<CreativeWork>
  | WithContext<BreadcrumbList>;

export function buildGraphSchema(nodes: SchemaNode[]): Graph {
  return {
    '@context': 'https://schema.org',
    '@graph': nodes.map((node) => {
      const copy: Record<string, unknown> = { ...(node as unknown as Record<string, unknown>) };
      delete copy['@context'];
      return copy;
    }) as unknown as Graph['@graph'],
  };
}
