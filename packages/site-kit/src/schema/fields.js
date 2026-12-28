import { z } from 'astro/zod';
import { isBlank } from '../visible-text.js';

// Eine Angabe ohne Inhalt (auch nur Leerzeichen oder unsichtbare Zeichen) ist nie gültig.
export const text = z.string().refine((value) => !isBlank(value), { error: 'darf nicht leer sein' });

// Nur eigene Pfade: `//host` und `/\host` würde der Browser als fremde Adresse lesen.
const OWN_PATH = /^\/(?![/\\])\S*$/;
export const ownPath = z.string().regex(OWN_PATH, { error: 'muss ein Pfad der eigenen Seite sein' });

const ANCHOR = /^#\S+$/;
const MAIL = /^mailto:[^\s@?#]+@[^\s@?#]+(\?\S*)?$/;
// Mindestens eine Ziffer, sonst nur Trennzeichen ohne Leerzeichen (RFC 3966)
const PHONE = /^tel:(?=\D*\d)\+?[\d().-]+$/;
// Gleich nach `//` muss der Host beginnen: `new URL` läse `https:///pfad` sonst als Host `pfad`.
const WEB_START = /^https:\/\/[^\s/?#]/;

// Ein https-Link braucht einen Host und keine Zugangsdaten.
/** @param {string} value */
function isWebLink(value) {
  if (!WEB_START.test(value) || /\s/.test(value)) return false;
  try {
    const url = new URL(value);
    return url.hostname !== '' && url.username === '' && url.password === '';
  } catch {
    return false;
  }
}

/** @param {string} value */
function isLink(value) {
  return [OWN_PATH, ANCHOR, MAIL, PHONE].some((pattern) => pattern.test(value)) || isWebLink(value);
}

export const webLink = z.string().refine(isWebLink, { error: 'muss ein https:-Link sein' });

const href = z.string().refine(isLink, {
  error: 'erlaubt sind nur https:, mailto:, tel:, Pfade ab / und #anker',
});

export const link = z.strictObject({ label: text, href });
export const phone = link.extend({ href: z.string().regex(PHONE, { error: 'braucht einen gültigen tel: Link' }) });
export const mail = link.extend({ href: z.string().regex(MAIL, { error: 'braucht einen gültigen mailto: Link' }) });
export const links = z.array(link).min(1, { error: 'braucht mindestens einen Eintrag' });

export const image = z.strictObject({ src: ownPath, alt: text });

// `inhalt` ist das Ziel des Sprunglinks, `kit-…` nutzen die Bauteile selbst.
export const id = z
  .string()
  .regex(/^[a-z][a-z0-9-]*$/, {
    error: 'muss mit einem Kleinbuchstaben beginnen und darf nur Kleinbuchstaben, Ziffern und Bindestriche enthalten',
  })
  .regex(/^(?!inhalt$|kit-)/, { error: 'ist vom Kit belegt (inhalt und alles mit kit- am Anfang)' })
  .optional();
