import { z } from 'astro/zod';
import { hasHiddenContent, hasReadableText } from '../visible-text.js';
import { links, logo, ownPath, text } from './fields.js';

// Der Slot-Inhalt ist HTML: Ohne sichtbaren Text oder mit versteckten Teilen (`hidden`, `<template>`) gilt der Pflichttext als nicht vorhanden.
const legalText = z
  .string()
  .refine((html) => hasReadableText(html), { error: 'darf nicht leer sein' })
  .refine((html) => !hasHiddenContent(html), { error: 'darf keine versteckten Inhalte enthalten' });

// `text` von LegalPage ist der Slot-Inhalt: Das Bauteil gibt ihn unverändert als interne Angabe weiter, damit auch er geprüft wird.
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
  LegalPage: z.strictObject({ title: text, text: legalText, updated: text.optional() }),
};
