import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';

// Prüfungen für HCL im CI-Job „Code / IaC (OpenTofu)“ (cwk-code.yml), bewiesen mit Gegenbeispielen.
// AK-18: tflint mit der echten Repo-Konfiguration meldet toten Code. Wird .tflint.hcl gelockert, wird der Test rot.
// AK-30: falsch formatiertes HCL macht die CI rot. Wird aus „fmt -check“ ein reines „fmt“, wird der Test rot.
// Braucht tofu und tflint im PATH (CI-Job „Infra-Tests“, lokal: docs/runbooks/tofu-state.md).

const REPO_ROOT = join(import.meta.dirname, '..', '..');
const REPO_CONFIG = join(REPO_ROOT, '.tflint.hcl');
const dir = mkdtempSync(join(tmpdir(), 'tflint-'));

afterAll(() => rmSync(dir, { recursive: true, force: true }));

function tflint(mainTf: string) {
  writeFileSync(join(dir, 'main.tf'), mainTf);
  const result = spawnSync('tflint', ['--config', REPO_CONFIG, '--format', 'json'], { cwd: dir, encoding: 'utf8' });
  if (result.error) throw new Error('tflint nicht gefunden', { cause: result.error });
  const output = JSON.parse(result.stdout) as { issues: { rule: { name: string } }[]; errors: { message: string }[] };
  if (output.errors.length > 0) throw new Error(`tflint-Fehler: ${output.errors.map((e) => e.message).join('; ')}`);
  return { exitCode: result.status, rules: output.issues.map((issue) => issue.rule.name) };
}

const REQUIRED_VERSION = 'terraform {\n  required_version = ">= 1.10"\n}\n';

describe('tflint (AK-18)', () => {
  it('lässt sauberen Code durch', () => {
    expect(tflint(REQUIRED_VERSION)).toEqual({ exitCode: 0, rules: [] });
  });

  it('meldet eine ungenutzte Variable', () => {
    const result = tflint(`${REQUIRED_VERSION}\nvariable "unused" {\n  type = string\n}\n`);
    expect(result.exitCode).not.toBe(0);
    expect(result.rules).toEqual(['terraform_unused_declarations']);
  });
});

describe('tofu fmt (AK-30)', () => {
  it('der CI-Job prüft die Formatierung nur, statt sie zu korrigieren', () => {
    const ci = readFileSync(join(REPO_ROOT, '.github', 'workflows', 'cwk-code.yml'), 'utf8');
    expect(ci).toContain('tofu fmt -check -recursive -diff infra/tofu');
  });

  it('falsch formatiertes HCL fällt durch', () => {
    writeFileSync(join(dir, 'main.tf'), 'terraform {\nrequired_version = ">= 1.10"\n}\n');
    const result = spawnSync('tofu', ['fmt', '-check', '-recursive', '-diff', '.'], { cwd: dir, encoding: 'utf8' });
    if (result.error) throw new Error('tofu nicht gefunden', { cause: result.error });
    expect(result.status).not.toBe(0);
    expect(result.stdout).toContain('main.tf');
  });
});

// Plan 05, T-31 (AK-13): Access schützt Domain, `pages.dev`-Adresse und Vorschau-Adressen. Die `pages.dev`-Adresse
// kommt aus dem Attribut `subdomain`, nie von Hand, und die Mail-Liste steht nicht im Code.
describe('access.tf schützt alle Wege zum internen Portal (Plan 05, AK-13)', () => {
  const accessTf = readFileSync(join(REPO_ROOT, 'infra', 'tofu', 'live', 'access.tf'), 'utf8');
  const code = accessTf.replace(/^\s*#.*$/gm, '');
  const destinations = [...code.matchAll(/\{ type = "public", uri = (.+?) \}/g)].map(([, uri = '']) => uri);

  it('hat Ziele für Domain, pages.dev und Vorschau', () => {
    expect(destinations).toEqual([
      'cloudflare_pages_domain.docs_internal.name',
      'cloudflare_pages_project.docs_internal.subdomain',
      '"*.${cloudflare_pages_project.docs_internal.subdomain}"',
    ]);
  });

  it('nennt keine pages.dev-Adresse und keine Mail-Adresse von Hand', () => {
    expect(code).not.toContain('pages.dev');
    expect(code).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);
    expect(code).toContain('var.access_emails');
  });
});

// Plan 06, AK-13: web.tf ändert nur die Einträge für @ und www, nie MX oder TXT (die Mail hängt daran).
describe('web.tf lässt die Mail-Einträge in Ruhe (Plan 06, AK-13)', () => {
  const webTf = readFileSync(join(REPO_ROOT, 'infra', 'tofu', 'live', 'web.tf'), 'utf8');
  const records = [...webTf.matchAll(/resource "cloudflare_dns_record" "\w+" \{([\s\S]*?)\n\}/g)].map(
    ([, body = '']) => ({
      type: /\btype\s*=\s*"(\w+)"/.exec(body)?.[1],
      name: /\bname\s*=\s*(.+)/.exec(body)?.[1]?.trim(),
    }),
  );

  it('legt genau die Einträge für @ und www an', () => {
    expect(records.map((record) => record.name).sort()).toEqual(['"www.${local.zone_name}"', 'local.zone_name']);
  });

  it('enthält keinen MX- oder TXT-Eintrag', () => {
    expect(records.map((record) => record.type)).not.toContain('MX');
    expect(records.map((record) => record.type)).not.toContain('TXT');
    expect(records.every((record) => record.type === 'CNAME')).toBe(true);
  });
});

// Plan 05, T-38 (AK-12, AK-21; v4.10): Der Worker-Code kommt ohne Build aus apps/docs-trigger/src, jedes Modul wird
// hochgeladen. Secrets stehen nicht in Tofu, sonst bräuchte der Drift-Check einen Schreib-Token (04 AK-14).
describe('worker.tf lädt den Worker ohne Secrets hoch (Plan 05, AK-12)', () => {
  const workerTf = readFileSync(join(REPO_ROOT, 'infra', 'tofu', 'live', 'worker.tf'), 'utf8');
  const code = workerTf.replace(/^\s*#.*$/gm, '');

  it('behält die Secrets beim Upload und setzt keine', () => {
    expect(code).toMatch(/keep_bindings\s*=\s*\["secret_text"\]/);
    expect(code).not.toMatch(/\bbindings\s*=/);
    expect(code).not.toMatch(/\btext\s*=/);
  });

  it('lädt index.js als Hauptmodul und alle übrigen Module aus src', () => {
    expect(code).toContain('main_module        = "index.js"');
    expect(code).toContain('fileset(local.docs_trigger_src, "*.js")');
    const src = join(REPO_ROOT, 'apps', 'docs-trigger', 'src');
    expect(readdirSync(src).every((name) => name.endsWith('.js'))).toBe(true);
  });

  it('ist nur unter der eigenen Domain erreichbar', () => {
    expect(code).toContain('hostname   = "docs-trigger.${local.zone_name}"');
    expect(code).toMatch(
      /resource "cloudflare_workers_script_subdomain"[\s\S]*enabled\s*=\s*false[\s\S]*previews_enabled\s*=\s*false/,
    );
  });
});

it('die CI lehnt nachgezogene Provider-Locks in beiden Tofu-Wurzeln ab', () => {
  const ci = readFileSync(join(REPO_ROOT, '.github', 'workflows', 'ci.yml'), 'utf8');
  expect(ci).toContain('for root in infra/tofu/*/; do');
  expect(ci).toContain('tofu -chdir="$root" providers lock -platform=linux_amd64');
  expect(ci).toContain('git diff --exit-code HEAD -- "${root}.terraform.lock.hcl"');
});
