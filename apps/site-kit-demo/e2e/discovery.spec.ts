import { expect, test, type Page } from '@playwright/test';

const JSON_LD = 'script[type="application/ld+json"]';

// Liest das einzige JSON-LD-Element im Kopf; schlägt fehl, wenn es keins oder mehrere gibt.
async function readJsonLd(page: Page): Promise<Record<string, unknown>> {
  await expect(page.locator(JSON_LD)).toHaveCount(1);
  const head = page.locator(`head ${JSON_LD}`);
  await expect(head).toHaveCount(1);
  return JSON.parse((await head.textContent()) ?? '') as Record<string, unknown>;
}

test.describe('AK-19: Auffindbarkeit der Musterseite', () => {
  test('AK-19: / hat gültiges JSON-LD mit den Angaben der Musterseite', async ({ page, request }) => {
    await page.goto('/');
    const data = await readJsonLd(page);
    expect(data).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: 'Musterladen',
      telephone: '+493023125000',
      email: 'hallo@example.com',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Musterweg 1',
        postalCode: '12345',
        addressLocality: 'Musterstadt',
        addressCountry: 'DE',
      },
      priceRange: 'ab 4 €',
      sameAs: ['https://beispiel.example/profil'],
    });
    expect(JSON.stringify(data.areaServed)).toContain('Musterstadt');
    expect(JSON.stringify(data.areaServed)).toContain('Musterdorf');

    // Die Adresse der Musterseite (`site`) legt der Vertrag nicht fest: geprüft wird absolut und gleicher Ursprung.
    const url = new URL(String(data.url));
    const image = new URL(String(data.image));
    expect(url.protocol).toMatch(/^https?:$/);
    expect(url.pathname).toBe('/');
    expect(image.origin).toBe(url.origin);
    expect(image.pathname).toBe('/cards.svg');
    expect((await request.get(image.pathname)).ok()).toBe(true);
  });

  for (const path of ['/impressum/', '/datenschutz/']) {
    test(`AK-19: ${path} hat genau ein JSON-LD des Musterladens`, async ({ page }) => {
      await page.goto(path);
      const data = await readJsonLd(page);
      expect(data).toMatchObject({ '@type': 'LocalBusiness', name: 'Musterladen' });
    });
  }

  test('AK-19: /minimal/ hat kein JSON-LD', async ({ page }) => {
    await page.goto('/minimal/');
    await expect(page.locator('[data-kit="header"]')).toBeVisible();
    await expect(page.locator(JSON_LD)).toHaveCount(0);
  });

  test('AK-19: der gesperrte Testbuild liefert keine sitemap.xml und keine robots.txt', async ({ request }) => {
    expect((await request.get('/sitemap.xml')).status()).toBe(404);
    expect((await request.get('/robots.txt')).status()).toBe(404);
  });
});
