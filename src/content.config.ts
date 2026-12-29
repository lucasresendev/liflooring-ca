import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const faqSchema = z.object({
  question: z.string().min(10),
  answer: z.string().min(30),
});

const specRowSchema = z.object({
  label: z.string().min(2),
  value: z.string().min(2),
});

const services = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/services' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(5).max(80),
      shortTitle: z.string().min(3).max(40),
      seoTitle: z.string().min(20).max(70),
      description: z.string().min(80).max(165),
      serviceType: z.string().min(3),
      order: z.number().int().min(1).max(20),
      badge: z.string().min(2),
      heroImage: image(),
      heroAlt: z.string().min(20).max(140),
      answerFirst: z.string().min(100).max(480),
      priceContext: z.string().min(15),
      specs: z.array(specRowSchema).min(4),
      useCases: z.array(z.string().min(15)).min(3),
      worksafeNote: z.string().min(30),
      faqs: z.array(faqSchema).min(3).max(7),
    }),
});

const areas = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/areas' }),
  schema: ({ image }) =>
    z.object({
      city: z.enum(['West Kelowna', 'Kelowna', 'Lake Country', 'Peachland']),
      seoTitle: z.string().min(20).max(70),
      description: z.string().min(80).max(165),
      order: z.number().int().min(1).max(10),
      tagline: z.string().min(15).max(120),
      heroImage: image(),
      heroAlt: z.string().min(20).max(140),
      answerFirst: z.string().min(100).max(480),
      neighbourhoods: z
        .array(
          z.object({
            name: z.string().min(2),
            context: z.string().min(15),
          }),
        )
        .min(6),
      communitiesNote: z.string().min(30),
      climateInsights: z.array(z.string().min(20)).min(3),
      logisticsNote: z.string().min(30),
      faqs: z.array(faqSchema).min(3).max(7),
    }),
});

const samples = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/samples' }),
  schema: ({ image }) =>
    z.object({
      name: z.string().min(3).max(60),
      category: z.enum([
        'lvp-floating',
        'lvp-glue-down',
        'engineered-hardwood',
        'laminate',
        'carpet-tile',
        'vinyl-decking',
      ]),
      categoryLabel: z.string().min(3),
      tone: z.string().min(3),
      toneGroup: z.enum(['light', 'natural', 'warm', 'dark', 'cool-stone']),
      swatchHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
      wearSpec: z.string().min(3),
      finishLabel: z.string().min(3),
      plankFormat: z.string().min(3),
      waterproof: z.boolean().default(false),
      petFriendly: z.boolean().default(true),
      strataFriendly: z.boolean().default(false),
      mobilityFriendly: z.boolean().default(false),
      rooms: z
        .array(
          z.enum([
            'main-floor',
            'kitchen-bath',
            'basement',
            'condo-strata',
            'home-office',
            'sundeck',
          ]),
        )
        .min(1),
      vocLabel: z.string().min(3),
      summary: z.string().min(30).max(180),
      photo: image(),
      alt: z.string().min(20).max(140),
      isRepresentativePhoto: z.boolean().default(true),
      order: z.number().int().min(1).max(50),
    }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(10).max(80),
      description: z.string().min(60).max(165),
      city: z.enum(['West Kelowna', 'Kelowna', 'Lake Country', 'Peachland']),
      neighbourhood: z.string().min(3),
      serviceSlug: z.string().min(3),
      serviceLabel: z.string().min(3),
      materialUsed: z.string().min(5),
      durationLabel: z.string().min(3),
      challenge: z.string().min(30),
      workCompleted: z.string().min(30),
      primaryPhoto: image(),
      primaryAlt: z.string().min(20).max(140),
      secondaryPhoto: image(),
      secondaryAlt: z.string().min(20).max(140),
      primaryLabel: z.string().default('Finished Result'),
      secondaryLabel: z.string().default('Detail View'),
      featured: z.boolean().default(false),
      order: z.number().int().min(1).max(50),
    }),
});

export const collections = { services, areas, samples, projects };
