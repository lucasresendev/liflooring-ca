import type { BreadcrumbList, Graph, HomeAndConstructionBusiness, Service, WithContext } from 'schema-dts';
import { SITE } from '../config/site';

export const BUSINESS_ID = `${SITE.domain}/#business`;

export function buildBusinessSchema(): WithContext<HomeAndConstructionBusiness> {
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
    description:
      'Mobile flooring showroom and installation contractor serving West Kelowna, Kelowna, Lake Country, and Peachland, BC. Specializing in luxury vinyl plank, engineered hardwood, laminate, carpet tile, baseboards, door and window trim, interior refresh, and waterproof vinyl decking.',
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
    areaServed: SITE.serviceAreas.map((area) => ({
      '@type': 'City',
      name: `${area.name}, BC`,
    })),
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
  | WithContext<HomeAndConstructionBusiness>
  | WithContext<Service>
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
