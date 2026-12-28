import { createInterface } from 'node:readline/promises';
import { resolve } from 'node:path';

import { cloudflareEnvironment, readCredentials } from './cloudflare.ts';
import { upload, type UploadInput } from './upload.ts';

const USAGE = 'Aufruf: pnpm site-preview upload <a|b> <ordner> [stil]';

/** Nur ein ausgeschriebenes "ja" zählt; ohne Terminal gibt es keine Freigabe. */
async function confirm(text: string): Promise<boolean> {
  if (!process.stdin.isTTY) return false;
  const terminal = createInterface({ input: process.stdin, output: process.stdout });
  try {
    return (await terminal.question(`${text}\nZum Hochladen "ja" eingeben: `)).trim() === 'ja';
  } finally {
    terminal.close();
  }
}

function parseInput(args: string[]): UploadInput {
  const [command, id, dir, style] = args;
  if (command !== 'upload' || id === undefined || dir === undefined || args.length > 4) throw new Error(USAGE);
  // Die Kennung prüft upload() selbst, vor jedem Netzaufruf.
  return { id: id as UploadInput['id'], dir: resolve(dir), ...(style === undefined ? {} : { style }) };
}

/** Bei ACHTUNG muss der Inhaber den Stand sofort selbst löschen; der Weg dahin steht in der Meldung. */
function describe(error: unknown, input: UploadInput | undefined): string {
  const message = error instanceof Error ? error.message : String(error);
  if (!message.startsWith('ACHTUNG') || input === undefined) return message;
  return `${message}\nLöschen: Cloudflare-Dashboard → Workers & Pages → Projekt codeslage-vorschau-${input.id} → Deployments → Stand löschen.`;
}

async function main(): Promise<void> {
  let input: UploadInput | undefined;
  try {
    input = parseInput(process.argv.slice(2));
    const environment = { fetch, confirm, ...cloudflareEnvironment(readCredentials()) };
    const { url } = await upload(input, environment);
    console.log(`Hochgeladen und gesperrt: ${url}`);
  } catch (error) {
    console.error(describe(error, input));
    process.exitCode = 1;
  }
}

await main();
