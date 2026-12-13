import { docsSchema } from '@astrojs/starlight/schema';
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';

// Der Inhalt liegt nicht im Repo: `cwk collect` schreibt ihn in DOCS_CONTENT_DIR (Plan 05, T-25).
export const collections = {
  docs: defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: process.env.DOCS_CONTENT_DIR ?? './content' }),
    schema: docsSchema(),
  }),
};
