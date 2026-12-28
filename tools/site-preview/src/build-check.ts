import { readdir, readFile } from 'node:fs/promises';
import { join, sep } from 'node:path';

const NOINDEX_META = /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*\bnoindex\b/i;
const NOINDEX_HEADER = /^\s*x-robots-tag:.*\bnoindex\b/im;
const IMAGE = /\.(png|jpe?g|gif|webp|avif|svg)$/i;

function withoutComments(html: string): string {
  return html.replace(/<!--[\s\S]*?-->/g, '');
}

async function listFiles(dir: string): Promise<string[]> {
  const files = await readdir(dir, { recursive: true });
  return files.map((file) => file.split(sep).join('/')).sort();
}

/** Der Text des Blocks `/*` in `_headers`: Ein Block beginnt mit einer Zeile ohne Einrückung. */
function catchAllBlock(headers: string): string {
  const block: string[] = [];
  let inside = false;
  for (const line of headers.split(/\r?\n/)) {
    if (!/^\s/.test(line) && line.trim() !== '') inside = line.trim() === '/*';
    else if (inside) block.push(line);
  }
  return block.join('\n');
}

async function headerProblems(dir: string, files: string[]): Promise<string[]> {
  if (!files.includes('_headers')) return ['_headers fehlt'];
  const headers = await readFile(join(dir, '_headers'), 'utf8');
  return NOINDEX_HEADER.test(catchAllBlock(headers)) ? [] : ['_headers: X-Robots-Tag noindex fehlt im Block /*'];
}

async function pageProblems(dir: string, files: string[]): Promise<string[]> {
  const missingIndex = files.includes('index.html') ? [] : ['index.html fehlt'];
  const pages = files.filter((file) => file.endsWith('.html'));
  const checked = await Promise.all(
    pages.map(async (page) =>
      NOINDEX_META.test(withoutComments(await readFile(join(dir, page), 'utf8')))
        ? []
        : [`${page}: noindex-Meta-Tag fehlt`],
    ),
  );
  return [...missingIndex, ...checked.flat()];
}

/** Eine Zeile je Problem; leer heißt: der Build darf hochgeladen werden. */
export async function checkBuild(dir: string): Promise<string[]> {
  const files = await listFiles(dir);
  // Functions erzeugen Antworten, die keine statischen Dateien sind; die Sperre und noindex belegen sie nicht.
  const functions = ['_worker.js', 'functions']
    .filter((name) => files.includes(name))
    .map((name) => `${name}: nicht erlaubt`);
  return [...(await pageProblems(dir, files)), ...(await headerProblems(dir, files)), ...functions];
}

/** Pfad eines Bildes im Build (mit führendem Schrägstrich), falls es eines gibt. */
export async function findImage(dir: string): Promise<string | undefined> {
  const image = (await listFiles(dir)).find((file) => IMAGE.test(file));
  return image === undefined ? undefined : `/${image}`;
}
