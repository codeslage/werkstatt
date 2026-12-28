import { z } from 'astro/zod';
import { hasHiddenContent, hasReadableText } from '../visible-text.js';
import { business } from './business.js';
import { id, image, link, links, mail, ownPath, phone, text } from './fields.js';

// Der Slot-Inhalt ist HTML: Ohne sichtbaren Text oder mit versteckten Teilen (`hidden`, `<template>`) gilt der Pflichttext als nicht vorhanden.
const legalText = z
  .string()
  .refine((html) => hasReadableText(html), { error: 'darf nicht leer sein' })
  .refine((html) => !hasHiddenContent(html), { error: 'darf keine versteckten Inhalte enthalten' });

const step = z.strictObject({ title: text, text: text.optional() });
const question = z.strictObject({ question: text, answer: text });
const section = { title: text.optional(), intro: text.optional(), id };
const service = step.extend({
  price: text.optional(),
  duration: text.optional(),
  image: image.optional(),
});
const galleryImage = image.extend({ caption: text.optional() });
const minimum = { error: 'braucht mindestens einen Eintrag' };

// `text` von LegalPage ist der Slot-Inhalt: Das Bauteil gibt ihn unverändert als interne Angabe weiter, damit auch er geprüft wird.
export const componentSchemas = {
  Hero: z.strictObject({ title: text, text: text.optional(), image: image.optional(), action: link.optional(), id }),
  Services: z.strictObject({ title: text, items: z.array(service).min(1, minimum), id }),
  Gallery: z.strictObject({ images: z.array(galleryImage).min(1, minimum), title: text.optional(), id }),
  Occasions: z.strictObject({ items: z.array(text).min(1, minimum), ...section }),
  Steps: z.strictObject({ items: z.array(step).min(1, minimum), ...section }),
  About: z.strictObject({
    paragraphs: z.array(text).min(1, minimum),
    title: text.optional(),
    image: image.optional(),
    id,
  }),
  Faq: z.strictObject({ items: z.array(question).min(1, minimum), ...section }),
  Contact: z
    .strictObject({ phone: phone.optional(), mail: mail.optional(), ...section, links: links.optional() })
    .refine((data) => data.phone || data.mail, { error: 'braucht mindestens phone oder mail' }),
  SiteLayout: z.strictObject({
    title: text,
    description: text,
    siteName: text,
    skipLabel: text,
    image: ownPath.optional(),
    business: business.optional(),
  }),
  SiteHeader: z.strictObject({ name: text, links, menuLabel: text, logo: image.optional() }),
  SiteFooter: z.strictObject({ name: text, legalLinks: links, links: links.optional(), logo: image.optional() }),
  LegalPage: z.strictObject({ title: text, text: legalText, updated: text.optional() }),
};
