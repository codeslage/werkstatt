import { z } from 'astro/zod';
import { links, logo, ownPath, text } from './fields.js';

// `text` von LegalPage ist der Slot-Inhalt: Das Bauteil gibt ihn als interne Angabe weiter, damit auch er geprüft wird.
export const componentSchemas = {
  SiteLayout: z.strictObject({
    title: text,
    description: text,
    siteName: text,
    skipLabel: text,
    image: ownPath.optional(),
  }),
  SiteHeader: z.strictObject({ name: text, links, menuLabel: text, logo: logo.optional() }),
  SiteFooter: z.strictObject({ name: text, legalLinks: links, links: links.optional(), logo: logo.optional() }),
  LegalPage: z.strictObject({ title: text, text, updated: text.optional() }),
};
