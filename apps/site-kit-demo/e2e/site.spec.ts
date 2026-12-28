// Gemeinsame Abnahmeprüfungen (AK-6, AK-7, AK-9) für alle Seiten der Musterseite, je Theme-Projekt einmal.
import { defineSiteChecks } from '@codeslage/site-kit/testing';

defineSiteChecks({ paths: ['/', '/impressum/', '/datenschutz/', '/minimal/'], menuLabel: 'Menü' });
