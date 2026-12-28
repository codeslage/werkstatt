import { z } from 'astro/zod';

// Eine Angabe ohne Inhalt (auch nur Leerzeichen) ist nie gültig.
export const text = z.string().refine((value) => value.trim() !== '', { error: 'darf nicht leer sein' });

// Nur eigene Pfade: `//host` und `/\host` würde der Browser als fremde Adresse lesen.
export const ownPath = z.string().regex(/^\/(?![/\\])\S*$/, { error: 'muss ein Pfad der eigenen Seite sein' });

const href = z.string().regex(/^((https:\/\/|mailto:|tel:)\S+|#\S+|\/(?![/\\])\S*)$/, {
  error: 'erlaubt sind nur https:, mailto:, tel:, Pfade ab / und #anker',
});

const link = z.strictObject({ label: text, href });
export const links = z.array(link).min(1, { error: 'braucht mindestens einen Eintrag' });

export const logo = z.strictObject({ src: ownPath, alt: text });
