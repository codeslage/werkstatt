import { z } from 'astro/zod';
import { ownPath, text, webLink } from './fields.js';

// International mit Plus und nur Ziffern, so wie schema.org es für Telefonnummern erwartet.
const telephone = z.string().regex(/^\+\d+$/, { error: 'muss international sein, z. B. +4930123456' });
const email = z.string().regex(/^[^\s@]+@[^\s@]+$/, { error: 'braucht eine gültige Mailadresse' });
const minimum = { error: 'braucht mindestens einen Eintrag' };

const address = z.strictObject({ street: text, postalCode: text, city: text });

export const business = z.strictObject({
  name: text,
  description: text,
  areaServed: z.array(text).min(1, minimum),
  telephone: telephone.optional(),
  email: email.optional(),
  address: address.optional(),
  image: ownPath.optional(),
  priceRange: text.optional(),
  profiles: z.array(webLink).min(1, minimum).optional(),
});

/** @typedef {import('astro/zod').z.infer<typeof business>} Business */
