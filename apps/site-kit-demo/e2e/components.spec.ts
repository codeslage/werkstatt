import { expect, test, type Locator, type Page, type Route } from '@playwright/test';

// AK-1: Steps, About, Faq und Contact auf der Musterseite; AK-6: Bild in About.

const SECTION_ORDER = ['hero', 'services', 'gallery', 'occasions', 'steps', 'about', 'faq', 'contact'];

function section(page: Page, name: string): Locator {
  return page.locator(`[data-kit="${name}"]`);
}

// Text eines Elements ohne die genannten Teile, z. B. um eine Einleitung neben Überschrift und Liste nachzuweisen
async function textWithout(target: Locator, selectors: string): Promise<string> {
  return target.evaluate((element, remove) => {
    const copy = element.cloneNode(true) as Element;
    copy.querySelectorAll(remove).forEach((node) => node.remove());
    return (copy.textContent ?? '').replace(/\s+/g, ' ').trim();
  }, selectors);
}

async function expectImageLoaded(image: Locator): Promise<void> {
  await image.scrollIntoViewIfNeeded();
  await expect
    .poll(() => image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0))
    .toBe(true);
}

test('AK-1: Steps zeigt Titel, Einleitung und drei nummerierte Schritte', async ({ page }) => {
  await page.goto('/');
  const steps = section(page, 'steps');
  await expect(steps.getByRole('heading', { level: 2 })).toHaveText('So läuft es ab');
  expect(await textWithout(steps, 'h2, ol')).not.toBe('');
  const items = steps.locator('ol > li');
  await expect(items).toHaveCount(3);
  await expect(steps.getByRole('heading', { level: 3 })).toHaveText(['Anfragen', 'Gestalten', 'Abholen']);
  expect(await textWithout(items.nth(0), 'h3')).not.toBe('');
  expect(await textWithout(items.nth(1), 'h3')).not.toBe('');
});

test('AK-1: About zeigt Titel, zwei Absätze und Bild', async ({ page }) => {
  await page.goto('/');
  const about = section(page, 'about');
  await expect(about.getByRole('heading', { level: 2 })).toHaveText('Über den Musterladen');
  const paragraphs = about.locator('p');
  await expect(paragraphs).toHaveCount(2);
  await expect(paragraphs.nth(0)).toHaveText(/\S/);
  await expect(paragraphs.nth(1)).toHaveText(/\S/);
  const image = about.getByRole('img', { name: 'Tisch mit Papier' });
  await expectImageLoaded(image);
  await expect(image).toBeVisible();
});

test('AK-1: Faq zeigt Titel, Einleitung und zwei geschlossene Fragen mit Antwort', async ({ page }) => {
  await page.goto('/');
  const faq = section(page, 'faq');
  await expect(faq.getByRole('heading', { level: 2 })).toHaveText('Häufige Fragen');
  expect(await textWithout(faq, 'h2, details')).not.toBe('');
  const details = faq.locator('details');
  await expect(details).toHaveCount(2);
  await expect(faq.locator('details > summary')).toHaveText(['Wie lange dauert es?', 'Kann ich Muster ansehen?']);
  expect(await details.evaluateAll((all) => all.map((element) => (element as HTMLDetailsElement).open))).toEqual([
    false,
    false,
  ]);
  expect(await textWithout(details.nth(0), 'summary')).not.toBe('');
  expect(await textWithout(details.nth(1), 'summary')).not.toBe('');
});

test('AK-1: Contact zeigt Titel, Einleitung, Telefon, Mail und Profil in dieser Reihenfolge', async ({ page }) => {
  await page.goto('/');
  const contact = section(page, 'contact');
  await expect(contact.getByRole('heading', { level: 2 })).toHaveText('Kontakt');
  expect(await textWithout(contact, 'h2, ul')).not.toBe('');
  const items = contact.locator('ul > li');
  await expect(items).toHaveCount(3);
  for (const index of [0, 1, 2]) await expect(items.nth(index).locator('a')).toHaveCount(1);
  const links = contact.locator('ul > li a');
  await expect(links).toHaveText(['030 23125 000', 'hallo@example.com', 'Profil']);
  expect(await links.evaluateAll((all) => all.map((link) => link.getAttribute('href')))).toEqual([
    'tel:+493023125000',
    'mailto:hallo@example.com',
    'https://beispiel.example/profil',
  ]);
});

test('AK-1: die acht Abschnitte stehen in der festgelegten Reihenfolge', async ({ page }) => {
  await page.goto('/');
  const order = await page.evaluate((known) => {
    const names = [...document.querySelectorAll('[data-kit]')].map((element) => element.getAttribute('data-kit') ?? '');
    return names.filter((name) => known.includes(name));
  }, SECTION_ORDER);
  expect(order).toEqual(SECTION_ORDER);
});

type Box = {
  aboutTop: number;
  aboutBottom: number;
  aboutLeft: number;
  aboutRight: number;
  aboutHeight: number;
  imgTop: number;
  imgBottom: number;
  imgLeft: number;
  imgRight: number;
  imgWidth: number;
  imgHeight: number;
};

async function measure(about: Locator): Promise<Box> {
  return about.evaluate((element) => {
    const img = element.querySelector('img');
    if (!img) throw new Error('kein Bild in About');
    const a = element.getBoundingClientRect();
    const i = img.getBoundingClientRect();
    return {
      aboutTop: a.top,
      aboutBottom: a.bottom,
      aboutLeft: a.left,
      aboutRight: a.right,
      aboutHeight: a.height,
      imgTop: i.top,
      imgBottom: i.bottom,
      imgLeft: i.left,
      imgRight: i.right,
      imgWidth: i.width,
      imgHeight: i.height,
    };
  });
}

// Wartet auf alle Stylesheets, damit die Messung vor dem Laden der Bilder das fertige Layout sieht
async function waitForStyles(page: Page): Promise<void> {
  await page.waitForFunction(() =>
    [...document.querySelectorAll('link[rel="stylesheet"]')].every((link) => (link as HTMLLinkElement).sheet !== null),
  );
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
}

function expectInside(box: Box): void {
  expect(box.imgLeft).toBeGreaterThanOrEqual(box.aboutLeft - 0.5);
  expect(box.imgRight).toBeLessThanOrEqual(box.aboutRight + 0.5);
  expect(box.imgTop).toBeGreaterThanOrEqual(box.aboutTop - 0.5);
  expect(box.imgBottom).toBeLessThanOrEqual(box.aboutBottom + 0.5);
}

for (const width of [375, 1280]) {
  test(`AK-6: Bild in About ragt bei ${width} px nicht heraus und hält seinen Platz, solange es blockiert ist`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    // Bilder werden angehalten, bis released gesetzt ist; danach laufen auch spät kommende Bilder direkt durch
    const held: Route[] = [];
    let released = false;
    await page.route('**/*', async (route) => {
      if (!released && route.request().resourceType() === 'image') {
        held.push(route);
        return;
      }
      await route.continue();
    });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await waitForStyles(page);
    const about = section(page, 'about');
    await about.scrollIntoViewIfNeeded();
    const blocked = await measure(about);
    expect(blocked.imgHeight).toBeGreaterThan(0);
    expect(blocked.imgWidth).toBeGreaterThan(0);

    // Kein page.unroute: Es gäbe angehaltene Anfragen selbst frei, und ein späteres continue würde scheitern
    released = true;
    await Promise.all(held.splice(0).map((route) => route.continue()));
    await expectImageLoaded(about.locator('img'));
    const loaded = await measure(about);
    expectInside(loaded);
    expect(Math.abs(loaded.imgHeight - blocked.imgHeight)).toBeLessThanOrEqual(1);
    expect(Math.abs(loaded.imgWidth - blocked.imgWidth)).toBeLessThanOrEqual(1);
    expect(Math.abs(loaded.aboutHeight - blocked.aboutHeight)).toBeLessThanOrEqual(1);
  });
}
