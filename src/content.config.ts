import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { metrics } from './data/metrics';

const work = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/work' }),
  schema: z.object({
    title: z.string(),
    summary: z.string().max(160),
    order: z.number(),
    featured: z.boolean(),
    period: z.string(),
    role: z.string(),
    stack: z.array(z.string()),
    metrics: z.array(z.string().refine((k) => k in metrics, { message: 'Unknown metric key' })),
    links: z.array(z.object({ label: z.string(), href: z.url() })).default([]),
    note: z.string().optional(),
  }),
});

export const collections = { work };
