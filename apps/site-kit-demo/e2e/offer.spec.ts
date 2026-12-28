import { expect, test, type Locator, type Page } from '@playwright/test';

// Abnahmetests für AK-1, AK-5 und AK-6 (PR-02): Hero, Services, Gallery und Occasions auf der Musterseite.
// Gemeinsame Prüfungen (Breite, Tastatur, axe, Cookies, leere Elemente, tote Links) laufen in den vorhandenen Tests.

const OFFER = ['hero', 'services', 'gallery', 'occasions'];

const kit = (page: Page, name: string): Locator => page.locator(`[data-kit="${name}"]`);
const items = (section: Locator): Locator => section.locator('ul > li');

async function textOf(locator: Locator): Promise<string> {
  return (await locator.innerText()).replace(/\s+/g, ' ').trim();
}

// Text, der nach Abzug der bekannten Texte übrig bleibt (z. B. erfundener Fließtext)
async function remainingText(locator: Locator, known: string[]): Promise<string> {
  let text = await textOf(locator);
  for (const part of known) text = text.replace(part, '');
  return text.trim();
}

async function offerOrder(page: Page): Promise<string[]> {
  const names = await page
    .locator('[data-kit]')
    .evaluateAll((elements) => elements.map((element) => element.getAttribute('data-kit') ?? ''));
  return names.filter((name) => OFFER.includes(name));
}

// Bilder laden unter Umständen erst beim Scrollen: dorthin scrollen, dann auf das fertig geladene Bild warten.
async function expectLoaded(image: Locator): Promise<void> {
  await image.scrollIntoViewIfNeeded();
  await expect(image).toBeVisible();
  await expect
    .poll(() =>
      image.evaluate(
        (element) => (element as HTMLImageElement).complete && (element as HTMLImageElement).naturalWidth > 0,
      ),
    )
    .toBe(true);
}

async function altTexts(section: Locator): Promise<string[]> {
  return section.locator('img').evaluateAll((images) => images.map((image) => image.getAttribute('alt') ?? ''));
}

const OFFER_IMAGES = OFFER.map((name) => `[data-kit="${name}"] img`).join(', ');

type ImageBox = { height: number; loaded: boolean; inSection: boolean; inWindow: boolean };

// Scrollt jedes Bild der vier Bauteile ins Fenster und wartet, bis es geladen oder fehlgeschlagen ist.
async function settleImages(page: Page): Promise<void> {
  for (const image of await page.locator(OFFER_IMAGES).all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((element) => (element as HTMLImageElement).complete)).toBe(true);
  }
}

// Lage jedes Bildes zu seinem Abschnitt (nächstes Element mit data-kit) und zum Fenster; 1 px Spielraum für Rundungen
async function imageBoxes(page: Page): Promise<ImageBox[]> {
  await settleImages(page);
  return page.locator(OFFER_IMAGES).evaluateAll((elements) =>
    elements.map((element) => {
      const image = element as HTMLImageElement;
      const box = image.getBoundingClientRect();
      const section = image.closest('[data-kit]')?.getBoundingClientRect();
      const inSection =
        section !== undefined &&
        box.left >= section.left - 1 &&
        box.right <= section.right + 1 &&
        box.top >= section.top - 1 &&
        box.bottom <= section.bottom + 1;
      const inWindow = box.left >= -1 && box.right <= document.documentElement.clientWidth + 1;
      return { height: box.height, loaded: image.naturalWidth > 0, inSection, inWindow };
    }),
  );
}

// Alle Adressen, die die Bilder der vier Bauteile laden können (src, currentSrc, srcset auch aus <picture>)
async function imageUrls(page: Page): Promise<string[]> {
  return page.locator(OFFER_IMAGES).evaluateAll((elements) =>
    elements.flatMap((element) => {
      const image = element as HTMLImageElement;
      const sources = Array.from(image.closest('picture')?.querySelectorAll('source') ?? []);
      const candidates = [image, ...sources].flatMap((node) => (node.getAttribute('srcset') ?? '').split(','));
      const urls = [image.currentSrc, image.src, ...candidates.map((part) => part.trim().split(/\s+/)[0] ?? '')];
      return urls.filter((url) => url !== '').map((url) => new URL(url, document.baseURI).href);
    }),
  );
}

// Elemente der vier Bauteile, die weder Text noch ein Bild enthalten. Ausgenommen sind Bilder und alles in <picture>.
async function emptyElements(page: Page): Promise<string[]> {
  const selector = OFFER.map((name) => `[data-kit="${name}"], [data-kit="${name}"] *`).join(', ');
  return page.locator(selector).evaluateAll((elements) =>
    elements
      .filter((element) => element.localName !== 'img' && element.closest('picture') === null)
      .filter((element) => (element.textContent ?? '').trim() === '' && element.querySelector('img') === null)
      .map((element) => element.outerHTML),
  );
}

test.describe('AK-1: Musterseite / zeigt Hero und Services', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('AK-1: Hero, Services, Gallery und Occasions erscheinen je einmal in dieser Reihenfolge', async ({ page }) => {
    expect(await offerOrder(page)).toEqual(OFFER);
  });

  test('AK-1: Hero zeigt Titel, Text, Bild und Handlungsaufruf', async ({ page }) => {
    const hero = kit(page, 'hero');
    await expect(hero.getByRole('heading', { level: 1 })).toHaveText('Papier mit Muster');
    expect(await remainingText(hero, ['Papier mit Muster', 'Angebot ansehen'])).not.toBe('');
    await expectLoaded(hero.getByRole('img', { name: 'Bunt bedruckte Karten', exact: true }));
    await expect(hero.getByRole('link', { name: 'Angebot ansehen', exact: true })).toHaveAttribute('href', '#angebot');
  });

  test('AK-1: Klick auf den Handlungsaufruf führt sichtbar zum Angebot', async ({ page }) => {
    const services = kit(page, 'services');
    await expect(services).toHaveAttribute('id', 'angebot');
    await kit(page, 'hero').getByRole('link', { name: 'Angebot ansehen', exact: true }).click();
    await expect(page).toHaveURL(/#angebot$/);
    await expect(services.getByRole('heading', { level: 2, name: 'Unser Angebot' })).toBeInViewport();
  });

  test('AK-1: Services zeigt Titel und die Einträge in Reihenfolge', async ({ page }) => {
    const services = kit(page, 'services');
    await expect(services.getByRole('heading', { level: 2 })).toHaveText('Unser Angebot');
    await expect(items(services)).toHaveCount(3);
    await expect(services.getByRole('heading', { level: 3 })).toHaveText(['Karten', 'Hefte', 'Beratung']);
    await expect(items(services).nth(0).getByRole('heading', { level: 3 })).toHaveText('Karten');
    await expect(items(services).nth(1).getByRole('heading', { level: 3 })).toHaveText('Hefte');
    await expect(items(services).nth(2).getByRole('heading', { level: 3 })).toHaveText('Beratung');
  });

  test('AK-1: Eintrag „Karten“ zeigt alle Angaben, „Hefte“ Text und Preis', async ({ page }) => {
    const cards = items(kit(page, 'services')).nth(0);
    await expect(cards).toContainText('ab 4 €');
    await expect(cards).toContainText('3 Tage');
    expect(await remainingText(cards, ['Karten', 'ab 4 €', '3 Tage'])).not.toBe('');
    await expectLoaded(cards.getByRole('img', { name: 'Karte mit Wellen', exact: true }));

    const booklets = items(kit(page, 'services')).nth(1);
    await expect(booklets).toContainText('ab 9 €');
    expect(await remainingText(booklets, ['Hefte', 'ab 9 €'])).not.toBe('');
  });
});

test.describe('AK-1: Musterseite / zeigt Gallery und Occasions', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('AK-1: Gallery zeigt Titel, drei geladene Bilder in Reihenfolge und eine Bildunterschrift', async ({ page }) => {
    const gallery = kit(page, 'gallery');
    await expect(gallery.getByRole('heading', { level: 2 })).toHaveText('Aus der Werkstatt');
    await expect(items(gallery)).toHaveCount(3);
    expect(await altTexts(gallery)).toEqual(['Heft mit Punkten', 'Karte mit Linien', 'Bogen mit Wellen']);
    for (const image of await gallery.locator('img').all()) await expectLoaded(image);
    await expect(items(gallery).nth(0).locator('figcaption')).toHaveText('Punkte in zwei Farben');
  });

  test('AK-1: Occasions zeigt Titel, Einleitung und Stichworte in Reihenfolge', async ({ page }) => {
    const occasions = kit(page, 'occasions');
    await expect(occasions.getByRole('heading', { level: 2 })).toHaveText('Passt zu');
    await expect(items(occasions)).toHaveText(['Geburtstag', 'Hochzeit', 'Einzug']);
    expect(await remainingText(occasions, ['Passt zu', 'Geburtstag', 'Hochzeit', 'Einzug'])).not.toBe('');
  });
});

test.describe('AK-5: fehlende optionale Angaben auf /', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('AK-5: „Hefte“ ohne Dauer und Bild hat keine leere Stelle und kein Bild', async ({ page }) => {
    const booklets = items(kit(page, 'services')).nth(1);
    await expect(booklets).not.toContainText('Tage');
    await expect(booklets.locator('img')).toHaveCount(0);
    await expect(booklets.locator('a')).toHaveCount(0);
  });

  test('AK-5: „Beratung“ nur mit Titel zeigt nur den Titel', async ({ page }) => {
    const advice = items(kit(page, 'services')).nth(2);
    expect(await textOf(advice)).toBe('Beratung');
    await expect(advice.locator('img')).toHaveCount(0);
    await expect(advice.locator('a')).toHaveCount(0);
  });

  test('AK-5: Galeriebilder ohne Bildunterschrift haben kein figcaption und keinen Text', async ({ page }) => {
    const gallery = kit(page, 'gallery');
    await expect(gallery.locator('figcaption')).toHaveCount(1);
    for (const index of [1, 2]) {
      await expect(items(gallery).nth(index).locator('figcaption')).toHaveCount(0);
      expect(await textOf(items(gallery).nth(index))).toBe('');
    }
  });
});

test.describe('AK-5: /minimal/ nur mit Pflichtangaben', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/minimal/');
  });

  test('AK-5: Hero zeigt nur den Titel, ohne Bild, Link und id', async ({ page }) => {
    const hero = kit(page, 'hero');
    await expect(hero.getByRole('heading', { level: 1 })).toHaveText('Muster aus der Natur');
    expect(await textOf(hero)).toBe('Muster aus der Natur');
    await expect(hero.locator('img')).toHaveCount(0);
    await expect(hero.locator('a')).toHaveCount(0);
    await expect(hero).not.toHaveAttribute('id');
  });

  test('AK-5: Services zeigt nur Titel und Eintrag „Karten“, ohne id', async ({ page }) => {
    const services = kit(page, 'services');
    await expect(services.getByRole('heading', { level: 2 })).toHaveText('Was wir machen');
    await expect(items(services)).toHaveCount(1);
    expect(await textOf(items(services).nth(0))).toBe('Karten');
    expect(await textOf(services)).toBe('Was wir machen Karten');
    await expect(services.locator('img')).toHaveCount(0);
    await expect(services.locator('a')).toHaveCount(0);
    await expect(services).not.toHaveAttribute('id');
  });

  test('AK-5: Gallery zeigt nur ein Bild, ohne Überschrift, Bildunterschrift und id', async ({ page }) => {
    const gallery = kit(page, 'gallery');
    await expect(gallery.getByRole('heading')).toHaveCount(0);
    await expect(items(gallery)).toHaveCount(1);
    expect(await altTexts(gallery)).toEqual(['Karte mit Linien']);
    await expectLoaded(gallery.getByRole('img', { name: 'Karte mit Linien', exact: true }));
    await expect(gallery.locator('figcaption')).toHaveCount(0);
    expect(await textOf(gallery)).toBe('');
    await expect(gallery).not.toHaveAttribute('id');
  });

  test('AK-5: Occasions zeigt nur das Stichwort, ohne Überschrift, Einleitung und id', async ({ page }) => {
    const occasions = kit(page, 'occasions');
    await expect(occasions.getByRole('heading')).toHaveCount(0);
    await expect(items(occasions)).toHaveText(['Geburtstag']);
    expect(await textOf(occasions)).toBe('Geburtstag');
    await expect(occasions).not.toHaveAttribute('id');
  });

  test('AK-5: alle vier Bauteile stehen in der Reihenfolge des Vertrags', async ({ page }) => {
    expect(await offerOrder(page)).toEqual(OFFER);
  });
});

for (const path of ['/', '/minimal/']) {
  test(`AK-5: auf ${path} hat kein Element der vier Bauteile weder Text noch Bild`, async ({ page }) => {
    await page.goto(path);
    expect(await emptyElements(page), 'leere Elemente (outerHTML)').toEqual([]);
  });
}

for (const path of ['/', '/minimal/']) {
  for (const width of [375, 1280]) {
    test.describe(`AK-6: Bilder auf ${path} bei ${width} px Breite`, () => {
      test.use({ viewport: { width, height: 800 } });

      test('AK-6: kein Bild ragt aus seinem Abschnitt oder aus dem Fenster', async ({ page }) => {
        await page.goto(path);
        const boxes = await imageBoxes(page);
        expect(boxes.length).toBeGreaterThan(0);
        for (const [index, box] of boxes.entries()) {
          expect(box.loaded, `Bild ${index + 1} geladen`).toBe(true);
          expect(box.height, `Bild ${index + 1} hat eine Höhe`).toBeGreaterThan(0);
          expect(box.inSection, `Bild ${index + 1} im Abschnitt`).toBe(true);
          expect(box.inWindow, `Bild ${index + 1} im Fenster`).toBe(true);
        }
      });

      test('AK-6: der Platz jedes Bildes steht vor dem Laden fest', async ({ page }) => {
        await page.goto(path);
        const loaded = await imageBoxes(page);
        const blockedUrls = new Set(await imageUrls(page));
        // Mit aktivem Routing nutzt Playwright keinen HTTP-Cache; box.loaded zeigt, dass wirklich blockiert wurde.
        await page.route(
          (url) => blockedUrls.has(url.href),
          (route) => route.abort(),
        );
        await page.goto(path);
        const blocked = await imageBoxes(page);
        expect(blocked).toHaveLength(loaded.length);
        for (const [index, box] of blocked.entries()) {
          expect(box.loaded, `Bild ${index + 1} blockiert`).toBe(false);
          const difference = Math.abs(box.height - (loaded[index]?.height ?? Number.NaN));
          expect(difference, `Höhe von Bild ${index + 1}`).toBeLessThanOrEqual(1);
        }
      });
    });
  }
}
