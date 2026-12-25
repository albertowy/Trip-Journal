import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const stopSchema = z.object({
  name: z.string(),
  lat: z.number(),
  lng: z.number(),
  note: z.string().optional(),
  day: z.number().optional(),
});

const tripSchema = z.object({
  /** Trip folder slug (shared across EN and zh-Hant versions, and chapters) */
  tripSlug: z.string(),
  /** 'overview' for multi-chapter trip root or single-article trip; 'chapter' for child entries */
  entryType: z.enum(['overview', 'chapter']).default('overview'),
  /** Chapter slug & ordering (required when entryType === 'chapter') */
  chapterSlug: z.string().optional(),
  chapterOrder: z.number().optional(),
  /** Locale of this MDX file */
  locale: z.enum(['en', 'zh-hant']),
  /** Titles & editorial summary */
  title: z.string(),
  subtitle: z.string().optional(),
  excerpt: z.string(),
  /** Dates */
  date: z.coerce.date(),
  endDate: z.coerce.date().optional(),
  /** Geography & discovery filters */
  country: z.string(),
  region: z.string(),
  location: z.string(),
  tags: z.array(z.string()).default([]),
  /** Cover photography */
  coverImage: z.string(),
  coverAlt: z.string(),
  coverCaption: z.string().optional(),
  /** Optional photo count hint shown on trip cards */
  photoCount: z.number().optional(),
  /** GPS stops & route polyline order for MapLibre GL */
  stops: z.array(stopSchema).default([]),
  /** Draft entries stay hidden in production builds */
  draft: z.boolean().default(false),
});

export const collections = {
  trips: defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/trips' }),
    schema: tripSchema,
  }),
};
