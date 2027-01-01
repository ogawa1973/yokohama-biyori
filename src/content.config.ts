import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    excerpt: z.string(),
    category: z.enum(['gourmet', 'spot', 'living', 'people', 'news']),
    categoryLabel: z.string(),
    area: z.string(),
    date: z.string(),
    image: z.string(),
    tags: z.array(z.string()),
    isNew: z.boolean().optional(),
    writerId: z.enum(['sakura', 'kenta', 'miwa', 'takumi']),
    isExpo: z.boolean().optional(),
    expoTopic: z.enum(['overview', 'access', 'legacy', 'local', 'history']).optional(),
    expoTopicLabel: z.string().optional(),
    guideType: z.enum(['travel', 'realestate', 'education']).optional(),
    ctaType: z.enum(['hotel', 'moving', 'education', 'audible', 'textbook', 'activity', 'parking']).optional(),
    order: z.number().optional(),
    spotInfo: z
      .object({
        name: z.string(),
        address: z.string(),
        access: z.string(),
        hours: z.string().optional(),
        closed: z.string().optional(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
        officialUrl: z.string().optional(),
        officialLabel: z.string().optional(),
      })
      .optional(),
    sourceInfo: z
      .object({
        lastChecked: z.string(),
        sources: z
          .array(
            z.object({
              label: z.string(),
              url: z.string(),
            })
          )
          .optional(),
        disclaimer: z.string().optional(),
      })
      .optional(),
  }),
});

export const collections = { articles };
