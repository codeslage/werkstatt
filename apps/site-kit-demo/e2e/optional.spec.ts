import { expect, test, type Locator, type Page } from '@playwright/test';

// AK-5: Fehlende optionale Angaben hinterlassen weder leere Stellen noch tote Links.

const NEW_SECTIONS = ['steps', 'about', 'faq', 'contact'];

function section(page: Page, name: string): Locator {
  return page.locator(`[data-kit="${name}"]`);
}

async function normalizedText(target: Locator): Promise<string> {
  return target.evaluate((element) => (element.textContent ?? '').replace(/\s+/g, ' ').trim());
}

async function textWithout(target: Locator, selectors: string): Promise<string> {
  return target.evaluate((element, remove) => {
    const copy = element.cloneNode(true) as Element;
    copy.querySelectorAll(remove).forEach((node) => node.remove());
    return (copy.textContent ?? '').replace(/\s+/g, ' ').trim();
  }, selectors);
}

// Elemente ohne Text und ohne Medien, gleich welcher Art; leere Elemente zeigen eine leere Stelle
async function emptyElements(target: Locator): Promise<string[]> {
  return target.evaluate((root) => {
    const media = 'img, svg, picture, video, audio, iframe, canvas, input, select, textarea';
    const voids = new Set(['IMG', 'BR', 'HR', 'WBR', 'SOURCE', 'INPUT', 'TRACK', 'AREA', 'COL', 'EMBED']);
    const isEmpty = (element: Element): boolean =>
      !voids.has(element.tagName) &&
      element.closest('svg') === null &&
      (element.textContent ?? '').trim() === '' &&
      element.querySelector(media) === null;
    return [root, ...root.querySelectorAll('*')].filter(isEmpty).map((element) => element.outerHTML.slice(0, 120));
  });
}

async function expectNoEmptyParts(target: Locator): Promise<void> {
  expect(await emptyElements(target)).toEqual([]);
  const hrefs = await target.locator('a').evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));
  for (const href of hrefs) expect(href.trim()).not.toMatch(/^(#?)$/);
}

test('AK-5: Schritt ohne Text zeigt auf / nur seinen Titel', async ({ page }) => {
  await page.goto('/');
  const last = section(page, 'steps').locator('ol > li').nth(2);
  expect(await normalizedText(last)).toBe('Abholen');
  await expectNoEmptyParts(last);
});

test('AK-5: die neuen Bauteile auf / haben keine leeren Elemente', async ({ page }) => {
  await page.goto('/');
  for (const name of NEW_SECTIONS) await expectNoEmptyParts(section(page, name));
});

test('AK-5: /minimal/ zeigt die neuen Bauteile nach Occasions und vor LegalPage', async ({ page }) => {
  await page.goto('/minimal/');
  const order = await page.evaluate(() =>
    [...document.querySelectorAll('[data-kit]')].map((element) => element.getAttribute('data-kit') ?? ''),
  );
  const relevant = order.filter((name) => ['occasions', ...NEW_SECTIONS, 'legal'].includes(name));
  expect(relevant).toEqual(['occasions', ...NEW_SECTIONS, 'legal']);
});

test('AK-5: Steps auf /minimal/ zeigt nur den Schritt „Anfragen“', async ({ page }) => {
  await page.goto('/minimal/');
  const steps = section(page, 'steps');
  await expect(steps.getByRole('heading', { level: 2 })).toHaveCount(0);
  await expect(steps.locator('ol > li')).toHaveCount(1);
  expect(await normalizedText(steps)).toBe('Anfragen');
  expect(await steps.getAttribute('id')).toBeNull();
  await expectNoEmptyParts(steps);
});

test('AK-5: About auf /minimal/ zeigt nur einen Absatz ohne Titel und Bild', async ({ page }) => {
  await page.goto('/minimal/');
  const about = section(page, 'about');
  await expect(about.getByRole('heading', { level: 2 })).toHaveCount(0);
  await expect(about.locator('img')).toHaveCount(0);
  const paragraph = about.locator('p');
  await expect(paragraph).toHaveCount(1);
  await expect(paragraph).toHaveText(/\S/);
  expect(await normalizedText(about)).toBe(await normalizedText(paragraph));
  expect(await about.getAttribute('id')).toBeNull();
  await expectNoEmptyParts(about);
});

test('AK-5: Faq auf /minimal/ zeigt nur eine Frage ohne Titel und Einleitung', async ({ page }) => {
  await page.goto('/minimal/');
  const faq = section(page, 'faq');
  await expect(faq.getByRole('heading', { level: 2 })).toHaveCount(0);
  await expect(faq.locator('details')).toHaveCount(1);
  await expect(faq.locator('details > summary')).toHaveText('Wie lange dauert es?');
  expect(await textWithout(faq, 'details')).toBe('');
  expect(await faq.getAttribute('id')).toBeNull();
  await expectNoEmptyParts(faq);
});

test('AK-5: Contact auf /minimal/ zeigt nur das Telefon', async ({ page }) => {
  await page.goto('/minimal/');
  const contact = section(page, 'contact');
  await expect(contact.getByRole('heading', { level: 2 })).toHaveCount(0);
  await expect(contact.locator('ul > li')).toHaveCount(1);
  const links = contact.locator('a');
  await expect(links).toHaveCount(1);
  await expect(links).toHaveText('030 23125 000');
  await expect(links).toHaveAttribute('href', 'tel:+493023125000');
  await expect(contact.locator('a[href^="mailto:"]')).toHaveCount(0);
  expect(await normalizedText(contact)).toBe('030 23125 000');
  expect(await contact.getAttribute('id')).toBeNull();
  await expectNoEmptyParts(contact);
});
