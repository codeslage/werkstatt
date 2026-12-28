// Abnahmetests im Browser an der Musterseite: AK-1 (Bauteile mit erfundenen Inhalten), AK-5 (fehlende optionale
// Angaben hinterlassen weder leere Stellen noch tote Links) und AK-14 (Sperre für Suchmaschinen).
import { expect, test, type APIRequestContext, type Page } from '@playwright/test';

const PATHS = ['/', '/impressum/', '/datenschutz/', '/minimal/'];
const MENU_LINKS = [
  ['Start', '/'],
  ['Impressum', '/impressum/'],
  ['Datenschutz', '/datenschutz/'],
] as const;
const LEGAL_LINKS = [
  ['Impressum', '/impressum/'],
  ['Datenschutz', '/datenschutz/'],
] as const;
const LEGAL_PAGES = [
  { path: '/impressum/', title: 'Impressum' },
  { path: '/datenschutz/', title: 'Datenschutz' },
];
// Elemente, die Text oder Einträge tragen sollen; leer sind sie eine sichtbare Lücke
const TEXT_TAGS = ['A', 'P', 'LI', 'UL', 'OL', 'NAV', 'DL', 'DT', 'DD', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'TIME'];
const ALLOWED_EXTERNAL = /^(https:\/\/[^/\s]+|mailto:\S+|tel:\S+)/;

const header = (page: Page) => page.locator('[data-kit="header"]');
const footer = (page: Page) => page.locator('[data-kit="footer"]');
const legal = (page: Page) => page.locator('[data-kit="legal"]');

async function emptyElements(page: Page): Promise<string[]> {
  return page.locator('[data-kit], main').evaluateAll(
    (roots, tags) =>
      roots.flatMap((root) =>
        Array.from(root.querySelectorAll('*'))
          .filter((element) => tags.includes(element.tagName) && element.children.length === 0)
          .filter((element) => !element.hasAttribute('aria-label') && (element.textContent ?? '').trim() === '')
          .map((element) => element.outerHTML),
      ),
    TEXT_TAGS,
  );
}

async function anchorProblem(page: Page, href: string): Promise<string | undefined> {
  const targets = await page.locator(`[id="${href.slice(1)}"]`).count();
  return targets === 1 ? undefined : `Anker ohne Ziel: ${href}`;
}

async function pathProblem(request: APIRequestContext, href: string): Promise<string | undefined> {
  const response = await request.get(href.split('#')[0] ?? href);
  return response.ok() ? undefined : `${href} antwortet mit ${response.status()}`;
}

async function hrefProblem(page: Page, request: APIRequestContext, href: string): Promise<string | undefined> {
  if (href.trim() === '' || href === '#') return `leerer Link: "${href}"`;
  if (href.startsWith('#')) return anchorProblem(page, href);
  if (href.startsWith('/') && !href.startsWith('//')) return pathProblem(request, href);
  return ALLOWED_EXTERNAL.test(href) ? undefined : `unerlaubter Link: ${href}`;
}

async function deadLinks(page: Page, request: APIRequestContext): Promise<string[]> {
  const hrefs = await page.locator('a').evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));
  const problems: string[] = [];
  for (const href of new Set(hrefs)) {
    const problem = await hrefProblem(page, request, href);
    if (problem !== undefined) problems.push(problem);
  }
  return problems;
}

test('AK-1 SiteLayout: Sprache, Titel, Beschreibung, Seitenname, Sprunglink und Hauptinhalt', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  expect((await page.title()).trim()).not.toBe('');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /\S/);
  await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute('content', /\S/);
  await expect(page.locator('a', { hasText: 'Zum Inhalt' })).toHaveAttribute('href', /#inhalt$/);
  await expect(page.locator('main#inhalt')).not.toBeEmpty();
});

test('AK-1 SiteHeader: Logo „Logo Musterladen“ führt zur Startseite, Links Start, Impressum, Datenschutz', async ({
  page,
}) => {
  await page.goto('/');
  const head = header(page);
  await expect(head).toBeVisible();
  const logo = head.getByRole('img', { name: 'Logo Musterladen' });
  await expect(logo).toBeVisible();
  expect(await logo.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(head.getByRole('link', { name: /Musterladen/ }).first()).toHaveAttribute('href', '/');
  for (const [label, href] of MENU_LINKS) {
    await expect(head.getByRole('link', { name: label, exact: true })).toHaveAttribute('href', href);
  }
});

test('AK-1 SiteFooter: Name oder Logo und die Pflichtseiten Impressum und Datenschutz', async ({ page }) => {
  await page.goto('/');
  const foot = footer(page);
  await expect(foot).toBeVisible();
  await expect(
    foot
      .getByText('Musterladen')
      .or(foot.getByRole('img', { name: 'Logo Musterladen' }))
      .first(),
  ).toBeVisible();
  for (const [label, href] of LEGAL_LINKS) {
    await expect(foot.getByRole('link', { name: label, exact: true }).first()).toHaveAttribute('href', href);
  }
});

for (const { path, title } of LEGAL_PAGES) {
  test(`AK-1 LegalPage ${path}: über den Kopf erreichbar, zeigt Titel „${title}“ und erfundenen Text`, async ({
    page,
  }) => {
    await page.goto('/');
    await header(page).getByRole('link', { name: title, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(legal(page)).toBeVisible();
    await expect(legal(page).getByText(title, { exact: true }).first()).toBeVisible();
    const text = (await legal(page).innerText()).replace(title, '').trim();
    expect(text).not.toBe('');
  });
}

test('AK-1 /minimal/ zeigt alle Bauteile nur mit Pflichtangaben', async ({ page }) => {
  await page.goto('/minimal/');
  await expect(header(page)).toBeVisible();
  await expect(page.locator('main#inhalt')).toBeVisible();
  await expect(legal(page)).toBeVisible();
  await expect(footer(page)).toBeVisible();
});

test('AK-5 /minimal/ ohne Logo: kein Bild in Kopf und Fuß, der Name führt zur Startseite', async ({ page }) => {
  await page.goto('/minimal/');
  await expect(header(page).locator('img')).toHaveCount(0);
  await expect(footer(page).locator('img')).toHaveCount(0);
  await expect(header(page).locator('a[href="/"]').first()).toHaveText(/\S/);
});

test('AK-5 /minimal/ ohne Bild: kein og:image und keine leere Meta-Angabe', async ({ page }) => {
  await page.goto('/minimal/');
  await expect(page.locator('meta[property="og:image"]')).toHaveCount(0);
  await expect(page.locator('meta[content=""]')).toHaveCount(0);
});

for (const path of PATHS) {
  test(`AK-5 ${path}: keine leeren Stellen in den Bauteilen`, async ({ page }) => {
    await page.goto(path);
    expect(await emptyElements(page)).toEqual([]);
  });

  test(`AK-5 ${path}: keine toten Links`, async ({ page, request }) => {
    await page.goto(path);
    expect(await deadLinks(page, request)).toEqual([]);
  });

  test(`AK-14 ${path}: Seite ist für Suchmaschinen gesperrt (noindex)`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  });
}
