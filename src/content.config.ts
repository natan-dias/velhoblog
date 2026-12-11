import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string().max(220),
      date: z.coerce.date(),
      cover: image(),
      coverAlt: z.string().default(''),
      category: z.enum(['noticia', 'review', 'video', 'opiniao', 'artigo']).default('noticia'),
      tags: z.array(z.string()).default([]),
      draft: z.boolean().default(false),
      featured: z.boolean().default(false),
      youtube: z.string().optional(),
    }),
});

export const collections = { posts };
