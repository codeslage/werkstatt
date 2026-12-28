import { expect, test, type Locator, type Page } from '@playwright/test';

// AK-7: Fragen in Faq sind per Tastatur und per Klick bedienbar, der Fokus bleibt auf der Frage.

const PAGES = [
  { path: '/', questions: ['Wie lange dauert es?', 'Kann ich Muster ansehen?'] },
  { path: '/minimal/', questions: ['Wie lange dauert es?'] },
];

const MAX_TABS = 150;

function question(page: Page, text: string): Locator {
  return page.locator('[data-kit="faq"] details > summary', { hasText: text });
}

// Annahme: Die Antwort steht in einem eigenen Element neben summary
function answer(page: Page, text: string): Locator {
  return page
    .locator('[data-kit="faq"] details')
    .filter({ has: page.locator('summary', { hasText: text }) })
    .locator(':scope > :not(summary)')
    .first();
}

async function tabTo(page: Page, target: Locator): Promise<void> {
  for (let count = 0; count < MAX_TABS; count += 1) {
    await page.keyboard.press('Tab');
    if (await target.evaluate((element) => element === document.activeElement)) return;
  }
  throw new Error(`Frage nach ${MAX_TABS} Tabs nicht erreicht`);
}

async function toggle(target: Locator, content: Locator, trigger: () => Promise<void>): Promise<void> {
  await expect(content).toBeHidden();
  await trigger();
  await expect(content).toBeVisible();
  await expect(target).toBeFocused();
  await trigger();
  await expect(content).toBeHidden();
  await expect(target).toBeFocused();
}

for (const { path, questions } of PAGES) {
  test(`AK-7: Fragen auf ${path} per Tab erreichen und mit Enter und Leertaste öffnen und schließen`, async ({
    page,
  }) => {
    await page.goto(path);
    const [first] = questions;
    if (first === undefined) throw new Error('keine Frage festgelegt');
    await tabTo(page, question(page, first));
    for (const [index, text] of questions.entries()) {
      if (index > 0) await page.keyboard.press('Tab');
      const target = question(page, text);
      await expect(target).toBeFocused();
      await toggle(target, answer(page, text), () => page.keyboard.press('Enter'));
      await toggle(target, answer(page, text), () => page.keyboard.press('Space'));
    }
  });

  test(`AK-7: Fragen auf ${path} per Klick öffnen und schließen`, async ({ page }) => {
    await page.goto(path);
    for (const text of questions) {
      const target = question(page, text);
      await toggle(target, answer(page, text), () => target.click());
    }
  });
}
