// AK-9 für jede Seite mit dem Site-Kit: keine Cookies, kein Speicher, keine fremden Anfragen, kein Tracking.
import { expect, test } from '@playwright/test';
import { DESKTOP, MOBILE } from './viewports.js';

/** @typedef {import('@playwright/test').Page} Page */
/** @typedef {import('@playwright/test').Request} Request */

/**
 * @typedef {object} PageEvidence
 * @property {string} origin Herkunft der geprüften Seite
 * @property {Set<string>} shownImages Adressen (ohne Anker) der Bilder, die sichtbar etwas beitragen
 * @property {Map<Request, number>} statuses HTTP-Status je beantworteter Anfrage
 */

// Statische Seiten brauchen nur diese Arten von Anfragen; fetch, xhr, websocket oder beacon deuten auf Tracking hin
const ALLOWED_RESOURCE_TYPES = ['document', 'stylesheet', 'script', 'image', 'font', 'media', 'manifest'];
const EMPTY_STORAGE = {
  cookie: '',
  localStorage: 0,
  sessionStorage: 0,
  indexedDb: 0,
  cacheStorage: 0,
  serviceWorkers: 0,
};
// Bilder bis zu dieser Kantenlänge in CSS-Pixeln zeigen nichts Erkennbares; so klein sind Zählpixel
const MIN_IMAGE_SIZE = 4;
const MAX_SCROLL_STEPS = 50;
const SCROLL_STEP = 600;

/**
 * Liest alles, was eine Seite im Browser speichern kann.
 * @param {Page} page
 */
function readBrowserStorage(page) {
  return page.evaluate(async () => ({
    cookie: document.cookie,
    localStorage: localStorage.length,
    sessionStorage: sessionStorage.length,
    indexedDb: (await indexedDB.databases()).length,
    cacheStorage: (await caches.keys()).length,
    serviceWorkers: (await navigator.serviceWorker.getRegistrations()).length,
  }));
}

/**
 * Scrollt schrittweise bis zum Seitenende, damit verzögert geladene Bilder und Tracker nachladen.
 * @param {Page} page
 * @returns {Promise<void>}
 */
async function scrollThrough(page) {
  for (let step = 0; step < MAX_SCROLL_STEPS; step += 1) {
    const atEnd = await page.evaluate(() => {
      const root = document.documentElement;
      return root.scrollTop + root.clientHeight >= root.scrollHeight - 1;
    });
    if (atEnd) return;
    await page.mouse.wheel(0, SCROLL_STEP);
    await page.waitForTimeout(100);
  }
}

/**
 * Sammelt die Adressen (ohne Anker) aller Bilder, die sichtbar etwas beitragen: dargestellte img-Elemente,
 * Hintergrundbilder sichtbarer Elemente und das deklarierte Symbol der Seite.
 * Sichtbar heißt: nicht per CSS versteckt, größer als MIN_IMAGE_SIZE in beiden Richtungen, nicht links oder oben
 * aus dem Dokument geschoben.
 * @param {Page} page
 * @returns {Promise<string[]>}
 */
function readShownImageUrls(page) {
  return page.evaluate((minSize) => {
    const view = document.defaultView;
    if (view === null) throw new Error('Kein Fenster für getComputedStyle');
    /** @param {Element} element */
    const shows = (element) => {
      const box = element.getBoundingClientRect();
      return (
        element.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) &&
        box.width > minSize &&
        box.height > minSize &&
        box.right > 0 &&
        box.bottom + document.documentElement.scrollTop > 0
      );
    };
    const backgrounds = Array.from(document.querySelectorAll('*'))
      .filter(shows)
      .flatMap((element) => ['', '::before', '::after'].map((pseudo) => view.getComputedStyle(element, pseudo)))
      .flatMap((style) => style.backgroundImage.split('url("').slice(1))
      .map((part) => part.slice(0, part.indexOf('")')));
    const images = Array.from(document.images)
      .filter(shows)
      .map((image) => image.currentSrc);
    const icons = Array.from(document.querySelectorAll('link[rel~="icon"]'), (link) => link.getAttribute('href') ?? '');
    return [...images, ...backgrounds, ...icons]
      .filter((address) => address !== '')
      .map((address) => {
        const url = new URL(address, document.baseURI);
        url.hash = '';
        return url.href;
      });
  }, MIN_IMAGE_SIZE);
}

/**
 * Umleitungen und leere Antworten (204) braucht eine statische Seite nicht; beides ist typisch für Zählaufrufe.
 * @param {Request} request
 * @param {Map<Request, number>} statuses
 * @param {string} label
 * @returns {string | undefined}
 */
function deliveryProblem(request, statuses, label) {
  if (request.redirectedTo() !== null) return `Umleitung: ${label}`;
  if (statuses.get(request) === 204) return `Antwort ohne Inhalt (204): ${label}`;
  return undefined;
}

/**
 * Ein geladenes Bild muss sichtbar etwas beitragen oder das Symbol der Seite sein, sonst ist es ein Zählpixel.
 * @param {Request} request
 * @param {URL} url
 * @param {Set<string>} shownImages
 * @param {string} label
 * @returns {string | undefined}
 */
function imageProblem(request, url, shownImages, label) {
  if (request.resourceType() !== 'image' || url.pathname === '/favicon.ico') return undefined;
  return shownImages.has(url.href) ? undefined : `Bild ohne sichtbaren Beitrag: ${label}`;
}

/**
 * Beschreibt, was an einer Anfrage gegen AK-9 verstößt, oder undefined.
 * @param {Request} request
 * @param {PageEvidence} evidence
 * @returns {string | undefined}
 */
function requestProblem(request, evidence) {
  const url = new URL(request.url());
  if (url.protocol === 'data:' || url.protocol === 'blob:') return undefined;
  const label = `${request.method()} ${request.resourceType()} ${request.url()}`;
  if (url.origin !== evidence.origin) return `fremder Server: ${label}`;
  if (request.method() !== 'GET' || !ALLOWED_RESOURCE_TYPES.includes(request.resourceType())) {
    return `kein reiner Seitenabruf: ${label}`;
  }
  // Parameter in der Adresse braucht eine statische Seite nicht; sie sind typisch für Zählpixel
  if (url.search !== '') return `Parameter in der Adresse: ${label}`;
  return deliveryProblem(request, evidence.statuses, label) ?? imageProblem(request, url, evidence.shownImages, label);
}

/**
 * @param {string} path
 */
export function definePrivacyCheck(path) {
  // Je Fenstergröße prüfen: Bilder, die nur mobil oder nur am Desktop sichtbar sind, laden nur dort
  for (const viewport of [MOBILE, DESKTOP]) {
    test(`AK-9 ${path}: bei ${viewport.width} px keine Cookies, kein Speicher, nur eigene sichtbare Inhalte, kein Tracking`, async ({
      page,
      context,
    }) => {
      await page.setViewportSize(viewport);
      /** @type {Request[]} */
      const requests = [];
      /** @type {Map<Request, number>} */
      const statuses = new Map();
      page.on('request', (request) => {
        requests.push(request);
      });
      page.on('response', (response) => {
        statuses.set(response.request(), response.status());
      });
      await page.goto(path, { waitUntil: 'networkidle' });
      const origin = new URL(page.url()).origin;
      await scrollThrough(page);
      // Tracking lädt oft verzögert oder erst beim Scrollen nach
      await page.waitForTimeout(2000);
      await page.waitForLoadState('networkidle');
      expect(await context.cookies()).toEqual([]);
      expect(await readBrowserStorage(page)).toEqual(EMPTY_STORAGE);
      const shownImages = new Set(await readShownImageUrls(page));
      // Beim Verlassen der Seite fallen auch Abmelde-Beacons auf
      await page.goto('about:blank');
      const evidence = { origin, shownImages, statuses };
      const problems = requests.map((request) => requestProblem(request, evidence)).filter((problem) => problem);
      expect(problems).toEqual([]);
    });
  }
}
