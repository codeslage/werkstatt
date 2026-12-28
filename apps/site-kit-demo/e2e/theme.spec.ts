// Abnahmetests für AK-3: Theme a und Theme b zeigen dieselben Bauteile in derselben Reihenfolge mit denselben Inhalten;
// es ändern sich nur die Theme-Angaben, sichtbar an den berechneten Farben und Schriften.
// Beide Server laufen immer, daher öffnet jeder Test beide Adressen direkt.
import { expect, test, type Page } from '@playwright/test';

const THEME_A = 'http://127.0.0.1:4331';
const THEME_B = 'http://127.0.0.1:4332';
const PATHS = ['/', '/impressum/', '/datenschutz/', '/minimal/'];
const VARIABLES = [
  '--kit-color-background',
  '--kit-color-surface',
  '--kit-color-text',
  '--kit-color-text-muted',
  '--kit-color-accent',
  '--kit-color-on-accent',
  '--kit-color-border',
  '--kit-font-heading',
  '--kit-font-body',
  '--kit-space-section',
  '--kit-space-gap',
  '--kit-radius',
];

async function readContent(page: Page) {
  return page.evaluate(() => ({
    title: document.title,
    description: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '',
    components: Array.from(document.querySelectorAll('[data-kit]')).map((el) => el.getAttribute('data-kit') ?? ''),
    text: document.body.innerText,
    links: Array.from(document.querySelectorAll('a')).map(
      (link) => `${(link.textContent ?? '').trim()} -> ${link.getAttribute('href') ?? ''}`,
    ),
    images: Array.from(document.querySelectorAll('img')).map(
      (image) => `${image.getAttribute('src') ?? ''} | ${image.alt}`,
    ),
  }));
}

async function readTheme(page: Page) {
  return page.evaluate((names) => {
    const root = getComputedStyle(document.documentElement);
    const elements = [document.body, ...Array.from(document.querySelectorAll('[data-kit], [data-kit] *'))];
    const styles = elements.map((element) => getComputedStyle(element));
    return {
      variables: names.map((name) => root.getPropertyValue(name).trim()),
      colors: styles.map((style) => [style.color, style.backgroundColor, style.borderTopColor].join(' ')),
      fonts: styles.map((style) => style.fontFamily),
    };
  }, VARIABLES);
}

for (const path of PATHS) {
  test(`AK-3 ${path}: Theme a und b zeigen dieselben Bauteile in derselben Reihenfolge und dieselben Inhalte`, async ({
    page,
    context,
  }) => {
    const other = await context.newPage();
    await page.goto(`${THEME_A}${path}`);
    await other.goto(`${THEME_B}${path}`);
    const contentA = await readContent(page);
    expect(contentA.components.length).toBeGreaterThan(0);
    expect(await readContent(other)).toEqual(contentA);
  });

  test(`AK-3 ${path}: Theme a und b unterscheiden sich in Theme-Variablen, berechneten Farben und Schriften`, async ({
    page,
    context,
  }) => {
    const other = await context.newPage();
    await page.goto(`${THEME_A}${path}`);
    await other.goto(`${THEME_B}${path}`);
    const themeA = await readTheme(page);
    const themeB = await readTheme(other);
    expect(themeA.variables, 'Theme a setzt alle Variablen').not.toContain('');
    expect(themeB.variables, 'Theme b setzt alle Variablen').not.toContain('');
    expect(themeB.variables).not.toEqual(themeA.variables);
    expect(themeB.colors).not.toEqual(themeA.colors);
    expect(themeB.fonts).not.toEqual(themeA.fonts);
  });
}
