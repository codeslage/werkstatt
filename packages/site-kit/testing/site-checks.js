// Gemeinsame Abnahmeprüfungen für jede Seite mit dem Site-Kit: AK-4 (Pflichttext sichtbar), AK-6 (Breite),
// AK-7 (Barrierefreiheit und Tastatur) und AK-9 (keine Cookies, kein Speicher, keine fremden Anfragen, kein Tracking).
// Die Datei kennt keine bestimmte Seite. Kundenseiten übergeben nur ihre Pfade und den Namen des Menü-Bedienelements;
// ob der Kopf ein Logo oder nur den Namen zeigt, spielt keine Rolle.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { definePrivacyCheck } from './privacy-checks.js';
import { DESKTOP, MOBILE } from './viewports.js';

/** @typedef {import('@playwright/test').Page} Page */

/**
 * @typedef {object} SiteCheckOptions
 * @property {readonly string[]} paths Pfade der Seiten, z. B. '/' oder '/impressum/'
 * @property {string} menuLabel sichtbarer Name des Menü-Bedienelements im Kopf
 */

/**
 * @typedef {object} FocusInfo
 * @property {boolean} none kein Element außer body hat den Fokus
 * @property {boolean} inHeader der Fokus liegt im Kopf
 * @property {boolean} isTrigger der Fokus liegt auf dem Menü-Bedienelement
 * @property {boolean} visible das fokussierte Element ist sichtbar
 * @property {number} headerLinkIndex Index unter den Links im Kopf, sonst -1
 */

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const HEADER = '[data-kit="header"]';
const MAX_TABS = 100;
const LEGAL = '[data-kit="legal"]';
const LEGAL_TEXT = '[data-kit-part="text"]';
// Wert von NodeFilter.SHOW_TEXT; NodeFilter selbst gehört nicht zu den erlaubten Browser-Globalen
const SHOW_TEXT = 4;

/**
 * Legt die gemeinsamen Prüfungen für jede angegebene Seite an.
 * @param {SiteCheckOptions} options
 * @returns {void}
 */
export function defineSiteChecks({ paths, menuLabel }) {
  for (const path of paths) {
    test.describe(`Seite ${path}`, () => {
      defineWidthChecks(path, menuLabel);
      defineAxeChecks(path, menuLabel);
      defineSkipLinkCheck(path, menuLabel);
      defineMobileMenuKeyboardCheck(path, menuLabel);
      defineMobileMenuClickCheck(path, menuLabel);
      defineDesktopMenuCheck(path, menuLabel);
      defineLegalTextCheck(path);
      defineUniqueIdCheck(path);
      definePrivacyCheck(path);
    });
  }
}

/**
 * @param {Page} page
 */
function headerLinks(page) {
  return page.locator(`${HEADER} a`);
}

/**
 * Prüft, dass weder die Seite waagerecht scrollt noch ein sichtbares Element rechts herausragt.
 * Das Zweite fängt auch Inhalte, die per overflow-x: hidden nur abgeschnitten werden.
 * @param {Page} page
 */
async function expectNoHorizontalScroll(page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow, 'Seite ist breiter als das Fenster').toBeLessThanOrEqual(0);
  const outside = await page.evaluate(() => {
    const limit = document.documentElement.clientWidth + 1;
    return Array.from(document.body.querySelectorAll('*'))
      .filter((element) => element.checkVisibility() && element.getBoundingClientRect().right > limit)
      .map((element) => element.outerHTML.slice(0, 120));
  });
  expect(outside, 'Elemente ragen rechts aus dem Fenster').toEqual([]);
}

/**
 * Beschreibt das gerade fokussierte Element.
 * @param {Page} page
 * @param {string} menuLabel
 * @returns {Promise<FocusInfo>}
 */
function describeFocus(page, menuLabel) {
  return page.evaluate(
    ({ selector, label }) => {
      const active = document.activeElement;
      const header = document.querySelector(selector);
      if (!(active instanceof HTMLElement) || active === document.body || header === null) {
        return { none: true, inHeader: false, isTrigger: false, visible: false, headerLinkIndex: -1 };
      }
      const inHeader = header.contains(active);
      const name = [active.getAttribute('aria-label'), active.textContent].join(' ');
      return {
        none: false,
        inHeader,
        // Das Bedienelement ist kein Link; der Name kann als Text oder aria-label vorliegen
        isTrigger: inHeader && !active.matches('a[href]') && name.includes(label),
        visible: active.checkVisibility(),
        headerLinkIndex: Array.from(header.querySelectorAll('a')).findIndex((link) => link === active),
      };
    },
    { selector: HEADER, label: menuLabel },
  );
}

/**
 * Geht per Tab bis zum Menü-Bedienelement; unterwegs darf der Fokus nie auf einem unsichtbaren Element liegen.
 * @param {Page} page
 * @param {string} menuLabel
 */
async function focusMenuTrigger(page, menuLabel) {
  for (let step = 0; step < MAX_TABS; step += 1) {
    await page.keyboard.press('Tab');
    const focus = await describeFocus(page, menuLabel);
    if (focus.isTrigger) return;
    expect(focus.none || focus.visible, 'Fokus liegt auf einem unsichtbaren Element').toBe(true);
  }
  throw new Error(`Das Bedienelement „${menuLabel}“ im Kopf ist per Tab nicht erreichbar`);
}

/**
 * @param {Page} page
 * @param {string} menuLabel
 */
async function expectTriggerFocused(page, menuLabel) {
  const focus = await describeFocus(page, menuLabel);
  expect(focus.isTrigger, `Fokus liegt nicht auf „${menuLabel}“`).toBe(true);
}

/**
 * @param {Page} page
 * @param {string} menuLabel
 */
async function openMenuByKeyboard(page, menuLabel) {
  const links = headerLinks(page);
  await focusMenuTrigger(page, menuLabel);
  await page.keyboard.press('Enter');
  await expect(links.filter({ visible: true })).toHaveCount(await links.count());
}

/**
 * Drückt Tab durch die ganze Seite und merkt sich, was den Fokus bekommt.
 * @param {Page} page
 * @param {string} menuLabel
 */
async function tabThroughPage(page, menuLabel) {
  /** @type {Set<number>} */
  const headerLinkIndexes = new Set();
  let triggerReached = false;
  let invisibleFocus = 0;
  for (let step = 0; step < MAX_TABS; step += 1) {
    await page.keyboard.press('Tab');
    const focus = await describeFocus(page, menuLabel);
    if (focus.none) break;
    if (focus.isTrigger) triggerReached = true;
    if (!focus.visible) invisibleFocus += 1;
    if (focus.headerLinkIndex >= 0) headerLinkIndexes.add(focus.headerLinkIndex);
  }
  return { headerLinkIndexes, triggerReached, invisibleFocus };
}

/**
 * @param {Page} page
 */
async function expectNoAxeViolations(page) {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  const findings = results.violations.map(
    (violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`,
  );
  expect(findings).toEqual([]);
}

/**
 * @param {string} path
 * @param {string} menuLabel
 */
function defineWidthChecks(path, menuLabel) {
  test(`AK-6 ${path}: bei 375 px ohne waagerechtes Scrollen nutzbar, auch mit offenem Menü`, async ({ page }) => {
    await page.setViewportSize(MOBILE);
    await page.goto(path);
    await expect(page.locator('main')).toBeVisible();
    await expectNoHorizontalScroll(page);
    await openMenuByKeyboard(page, menuLabel);
    await expectNoHorizontalScroll(page);
  });

  test(`AK-6 ${path}: am Desktop (1280 px) ohne waagerechtes Scrollen nutzbar`, async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto(path);
    await expect(page.locator('main')).toBeVisible();
    await expectNoHorizontalScroll(page);
  });
}

/**
 * @param {string} path
 * @param {string} menuLabel
 */
function defineAxeChecks(path, menuLabel) {
  test(`AK-7 ${path}: axe findet bei 1280 px keine Verstöße gegen WCAG 2.1 A und AA`, async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto(path);
    await expectNoAxeViolations(page);
  });

  test(`AK-7 ${path}: axe findet bei 375 px keine Verstöße, auch mit offenem Menü`, async ({ page }) => {
    await page.setViewportSize(MOBILE);
    await page.goto(path);
    await expectNoAxeViolations(page);
    await openMenuByKeyboard(page, menuLabel);
    await expectNoAxeViolations(page);
  });
}

/**
 * @param {string} path
 * @param {string} menuLabel
 */
function defineSkipLinkCheck(path, menuLabel) {
  test(`AK-7 ${path}: Sprunglink ist das erste Tab-Ziel, wird sichtbar und springt zum Inhalt`, async ({ page }) => {
    await page.goto(path);
    await page.keyboard.press('Tab');
    const skipLink = page.locator(':focus');
    await expect(skipLink).toHaveAttribute('href', /#inhalt$/);
    await expect(skipLink).toBeInViewport();
    await expect(page.locator('main#inhalt')).toHaveCount(1);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#inhalt$/);
    await page.keyboard.press('Tab');
    const next = await describeFocus(page, menuLabel);
    expect(next.inHeader, 'Nach dem Sprung führt Tab nicht zurück in den Kopf').toBe(false);
  });
}

/**
 * @param {string} path
 * @param {string} menuLabel
 */
function defineMobileMenuKeyboardCheck(path, menuLabel) {
  test(`AK-7 ${path}: Menü bei 375 px per Enter und Leertaste öffnen, navigieren, schließen, Fokus bleibt`, async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE);
    await page.goto(path);
    const links = headerLinks(page);
    const total = await links.count();
    const closed = await links.filter({ visible: true }).count();
    expect(closed, 'Unter 768 px sind die Menü-Links zunächst verborgen').toBeLessThan(total);
    await focusMenuTrigger(page, menuLabel);
    for (const key of ['Enter', ' ']) {
      await page.keyboard.press(key);
      await expect(links.filter({ visible: true })).toHaveCount(total);
      await expectTriggerFocused(page, menuLabel);
      await page.keyboard.press('Tab');
      const next = await describeFocus(page, menuLabel);
      expect(next.headerLinkIndex >= 0 && next.visible, 'Tab führt in die geöffneten Menü-Links').toBe(true);
      await page.keyboard.press('Shift+Tab');
      await expectTriggerFocused(page, menuLabel);
      await page.keyboard.press(key);
      await expect(links.filter({ visible: true })).toHaveCount(closed);
      await expectTriggerFocused(page, menuLabel);
    }
  });
}

/**
 * @param {string} path
 * @param {string} menuLabel
 */
function defineMobileMenuClickCheck(path, menuLabel) {
  test(`AK-7 ${path}: Menü bei 375 px per Klick öffnen und wieder schließen, Fokus bleibt`, async ({ page }) => {
    await page.setViewportSize(MOBILE);
    await page.goto(path);
    const links = headerLinks(page);
    const total = await links.count();
    const closed = await links.filter({ visible: true }).count();
    const trigger = page.locator(HEADER).getByText(menuLabel, { exact: true }).filter({ visible: true });
    await trigger.click();
    await expect(links.filter({ visible: true })).toHaveCount(total);
    await trigger.click();
    await expect(links.filter({ visible: true })).toHaveCount(closed);
    await expectTriggerFocused(page, menuLabel);
  });
}

/**
 * @param {string} path
 * @param {string} menuLabel
 */
function defineDesktopMenuCheck(path, menuLabel) {
  test(`AK-7 ${path}: bei 1280 px alle Kopf-Links sichtbar und per Tab erreichbar, kein Menü-Bedienelement`, async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto(path);
    const links = headerLinks(page);
    const total = await links.count();
    expect(total).toBeGreaterThan(0);
    await expect(links.filter({ visible: true })).toHaveCount(total);
    await expect(page.locator(HEADER).getByText(menuLabel, { exact: true }).filter({ visible: true })).toHaveCount(0);
    const walk = await tabThroughPage(page, menuLabel);
    expect(walk.triggerReached, 'Menü-Bedienelement bekommt am Desktop keinen Fokus').toBe(false);
    expect(walk.invisibleFocus, 'Fokus liegt nie auf unsichtbaren Elementen').toBe(0);
    expect([...walk.headerLinkIndexes].sort((a, b) => a - b)).toEqual([...Array(total).keys()]);
  });
}

/**
 * @typedef {object} LegalInfo
 * @property {boolean} headingVisible das Bauteil hat eine sichtbare h1
 * @property {number} textParts Zahl der Textelemente (data-kit-part="text") im Bauteil
 * @property {string} visibleText sichtbarer Text im ersten Textelement, gekürzt
 */

/**
 * Beschreibt jedes Pflichttext-Bauteil der Seite. Text zählt nur, wenn sein Textknoten eine Fläche hat und
 * kein Vorfahr bis zum Bauteil per hidden, display, visibility, opacity oder Größe null verborgen ist.
 * @param {Page} page
 * @returns {Promise<LegalInfo[]>}
 */
function describeLegalBlocks(page) {
  return page.evaluate(
    ({ selector, textSelector, showText }) => {
      const view = document.defaultView;
      /** @type {(element: Element, root: Element) => boolean} */
      const shown = (element, root) => {
        /** @type {Element | null} */
        let current = element;
        while (current !== null) {
          if (!current.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
          // display: contents hat keine eigene Box und darum immer die Größe null
          if (view?.getComputedStyle(current).display !== 'contents') {
            const box = current.getBoundingClientRect();
            if (box.width === 0 || box.height === 0) return false;
          }
          if (current === root) return true;
          current = current.parentElement;
        }
        return false;
      };
      /** @type {(container: Element, root: Element) => string} */
      const visibleText = (container, root) => {
        const walker = document.createTreeWalker(container, showText);
        let text = '';
        for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
          const parent = node.parentElement;
          const content = (node.textContent ?? '').trim();
          if (parent === null || content === '') continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          const sized = Array.from(range.getClientRects()).some((rect) => rect.width > 0 && rect.height > 0);
          if (sized && shown(parent, root)) text += `${content} `;
        }
        return text.trim().slice(0, 80);
      };
      return Array.from(document.querySelectorAll(selector)).map((legal) => {
        const heading = legal.querySelector('h1');
        const part = legal.querySelector(textSelector);
        return {
          headingVisible: heading !== null && shown(heading, legal),
          textParts: legal.querySelectorAll(textSelector).length,
          visibleText: part === null ? '' : visibleText(part, legal),
        };
      });
    },
    { selector: LEGAL, textSelector: LEGAL_TEXT, showText: SHOW_TEXT },
  );
}

/**
 * Seiten ohne Pflichttext-Bauteil liefern keine Einträge und damit keine Erwartung.
 * @param {string} path
 */
function defineLegalTextCheck(path) {
  test(`AK-4 ${path}: Pflichttext-Bauteil zeigt, falls vorhanden, h1 und genau ein Textelement mit sichtbarem Text`, async ({
    page,
  }) => {
    await page.goto(path);
    const blocks = await describeLegalBlocks(page);
    for (const [index, block] of blocks.entries()) {
      const name = `Pflichttext-Bauteil ${index + 1}`;
      expect(block.headingVisible, `${name}: keine sichtbare h1`).toBe(true);
      expect(block.textParts, `${name}: nicht genau ein Element mit data-kit-part="text"`).toBe(1);
      expect(block.visibleText, `${name}: kein sichtbarer Text im Textelement`).not.toBe('');
    }
  });
}

/**
 * Doppelte ids machen Sprungziele mehrdeutig. Das Schema kann das nicht prüfen, weil es nur ein Bauteil sieht.
 * @param {string} path
 */
function defineUniqueIdCheck(path) {
  test(`AK-7 ${path}: Sprungziele sind eindeutig, keine id kommt mehrfach vor`, async ({ page }) => {
    await page.goto(path);
    const duplicates = await page.evaluate(() => {
      const ids = Array.from(document.querySelectorAll('[id]'), (element) => element.id);
      return [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
    });
    expect(duplicates, `doppelte ids: ${duplicates.join(', ')}`).toEqual([]);
  });
}
