import { existsSync } from 'node:fs';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { sep } from 'node:path';
import { fileURLToPath } from 'node:url';

/** @typedef {{ site: string, trailingSlash: 'always' | 'never' | 'ignore', format: 'file' | 'directory' | 'preserve' }} UrlRules */

/** @type {Record<string, string>} */
const XML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' };

// Astro kann Anführungszeichen weglassen, darum gelten beide Schreibweisen.
/** @param {string} html */
function hasNoindex(html) {
  const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
  return tags.some(
    (tag) => /\sname\s*=\s*["']?robots\b/i.test(tag) && /\scontent\s*=\s*["']?[^"'>]*\bnoindex/i.test(tag),
  );
}

/**
 * @param {string} file Pfad der HTML-Datei im Build, relativ zum Ausgabeordner
 * @param {UrlRules} rules
 */
function pageUrl(file, { site, trailingSlash, format }) {
  const stem = file.replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '');
  const slash = trailingSlash === 'always' || (trailingSlash === 'ignore' && format === 'directory');
  return new URL(stem === '' ? '/' : `/${stem}${slash ? '/' : ''}`, site).href;
}

// Die Seiten kommen aus dem gebauten HTML, damit auch Seiten zählen, die nicht aus `src/pages` stammen.
/**
 * @param {string} dir
 * @param {UrlRules} rules
 * @returns {Promise<string[]>} absolute Adressen, alphabetisch
 */
async function indexablePages(dir, rules) {
  const files = (await readdir(dir, { recursive: true }))
    .map((file) => file.split(sep).join('/'))
    .filter((file) => file.endsWith('.html') && file !== '404.html');
  const urls = [];
  for (const file of files) {
    if (!hasNoindex(await readFile(`${dir}/${file}`, 'utf8'))) urls.push(pageUrl(file, rules));
  }
  return urls.sort();
}

/** @param {string[]} urls */
function sitemapXml(urls) {
  const entries = urls.map(
    (url) => `  <url><loc>${url.replace(/[&<>"']/g, (char) => XML_ESCAPES[char] ?? char)}</loc></url>`,
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;
}

/**
 * Schreibt `sitemap.xml` und `robots.txt` in den Build; eigene Dateien aus `public/` bleiben unverändert.
 * @param {URL} outDir Ausgabeordner des Builds
 * @param {UrlRules} rules
 */
export async function writeDiscoveryFiles(outDir, rules) {
  const dir = fileURLToPath(outDir).replace(/[\\/]$/, '');
  const robots = `User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap.xml', rules.site).href}\n`;
  if (!existsSync(`${dir}/sitemap.xml`))
    await writeFile(`${dir}/sitemap.xml`, sitemapXml(await indexablePages(dir, rules)));
  if (!existsSync(`${dir}/robots.txt`)) await writeFile(`${dir}/robots.txt`, robots);
}
